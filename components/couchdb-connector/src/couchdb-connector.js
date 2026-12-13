import { registerComponent, dispatch, buildUrl, getHeaders, parseHeaders, defineAttrs, attrSpec, attrStr } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-couchdb-connector';
	const DOM_ATTRIBUTE = 'ashlarCouchDbConnector';
	const DOM_ALIAS = 'ashlarConnector';
	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	function _syncAttribute(el) {
		const instance = el[DOM_ATTRIBUTE];
		if (!instance) return;
		instance.refreshConfig();
	}

	const ATTRIBUTES = {
		'data-ashlar-couchdb-connector': { type: 'marker', description: 'Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators' },
		'data-ashlar-couchdb-url':       { prop: 'url',  read: attrStr, type: 'string', fallback: '', effect: _syncAttribute, description: 'CouchDB server base endpoint URL' },
		'data-ashlar-couchdb-db':        { prop: 'db',   read: attrStr, type: 'string', fallback: '', effect: _syncAttribute, description: 'Target CouchDB database name' },
		'data-ashlar-couchdb-auth':      { prop: 'auth', read: attrStr, type: 'string', fallback: '', effect: _syncAttribute, description: 'Authentication credentials for CouchDB requests' },
		'data-ashlar-couchdb-headers':   { effect: _syncAttribute, type: 'json', fallback: null, description: 'Custom HTTP headers in JSON or semicolon-separated format' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// ─── Response Envelope Unwrap (presence-checked `{message, content}`) ──
	// Raw CouchDB never sends this envelope (content=body, message=null — no-op).
	// A proxy/gateway in front of CouchDB may wrap responses; this makes that
	// transparent without requiring it. Mirrors ashlar-api-connector.js's unwrap.
	function _unwrapEnvelope(body) {
		const content = (body && body.content !== undefined) ? body.content : body;
		const message = (body && body.message) ? body.message : null;
		return { content: content, message: message };
	}

	// ─── Component Constructor ─────────────────────────────

	function AshlarCouchDbConnector(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		dom[DOM_ATTRIBUTE] = this;
		dom[DOM_ALIAS] = this; // Alias for 3-tier compatibility
		this.namespace = 'ashlar-couchdb-connector';

		this.refreshConfig();
		this._deltaController = null;
		this._handlers = null;
		_bindEvents(this);

		return this;
	}

	// ─── Refresh Config from DOM Attributes ─────────────────

	AshlarCouchDbConnector.prototype.refreshConfig = function () {
		const dom = this.dom;

		this.credentials = 'same-origin';

		const rawHeaders = dom.getAttribute('data-ashlar-couchdb-headers') || '';
		this.headers = parseHeaders(rawHeaders, 'ashlar-couchdb-connector');

		if (this.auth) {
			console.warn('[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead.');
		}
		if (rawHeaders.toLowerCase().includes('authorization')) {
			console.warn('[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead.');
		}

		dispatch(dom, 'ashlar-couchdb-connector:config-changed', {
			url: this.url,
			db: this.db,
			auth: this.auth ? '[REDACTED]' : '',
			headers: this.headers
		});
	};

	// ─── CouchDB REST API Methods (Promises) ────────────────

	/**
	 * Fetch changed records since a sequence.
	 * Calls CouchDB /{db}/_changes?include_docs=true&since={since}
	 */
	function _mutationHeaders(self, idempotencyKey, extra) {
		const headers = Object.assign({}, getHeaders(self.headers, self.auth), extra || {});
		if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
		return headers;
	}

	AshlarCouchDbConnector.prototype.fetchDelta = function (since) {
		const self = this;
		if (this._deltaController) {
			this._deltaController.abort();
		}
		this._deltaController = new AbortController();
		const signal = this._deltaController.signal;

		const params = ['include_docs=true', 'feed=normal'];
		if (since) params.push('since=' + encodeURIComponent(since));
		const url = buildUrl(self.url, self.db, '_changes') + '?' + params.join('&');

		return window.fetch(url, { method: 'GET', headers: getHeaders(self.headers, self.auth), credentials: self.credentials, signal: signal })
			.then(res => {
				if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + res.statusText);
				return res.json();
			})
			.then(data => {
				const results = data.results || [];
				return {
					data: results.filter(r => !r.deleted && r.doc).map(r => Object.assign({}, r.doc, { id: r.doc._id })),
					deleted: results.filter(r => r.deleted).map(r => r.id),
					synced_at: data.last_seq || since || ''
				};
			})
			.finally(() => {
				if (self._deltaController && self._deltaController.signal === signal) {
					self._deltaController = null;
				}
			});
	};

	/**
	 * Create a document in CouchDB.
	 * Sends POST /{db}
	 */
	function _rawCreate(self, payload, idempotencyKey) {
		const doc = Object.assign({ _id: payload.id }, payload);
		if (!doc._id) delete doc._id;

		return window.fetch(buildUrl(self.url, self.db), {
			method: 'POST',
			headers: _mutationHeaders(self, idempotencyKey),
			credentials: self.credentials,
			body: JSON.stringify(doc)
		})
		.then(res => {
			if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + res.statusText);
			return res.json();
		})
		.then(body => {
			const unwrapped = _unwrapEnvelope(body);
			const resData = unwrapped.content;
			const record = Object.assign({}, doc, { id: resData.id, _id: resData.id, _rev: resData.rev });
			return { record: record, message: unwrapped.message };
		});
	}

	AshlarCouchDbConnector.prototype.create = function (payload, idempotencyKey) {
		return _rawCreate(this, payload, idempotencyKey).then(r => r.record);
	};

	/**
	 * Update a document in CouchDB.
	 * Sends PUT /{db}/{id}
	 * Handles revision checks and automatic revision fetching if rev is missing.
	 */
	function _rawUpdate(self, id, payload, idempotencyKey) {
		const doc = Object.assign({ id: String(id), _id: String(id) }, payload);
		const rev = doc._rev || doc.rev;

		const getRevPromise = rev ? Promise.resolve(rev) :
			window.fetch(buildUrl(self.url, self.db, null, id), { method: 'GET', headers: getHeaders(self.headers, self.auth), credentials: self.credentials })
				.then(res => {
					if (!res.ok) throw new Error('Could not retrieve document for revision mapping');
					return res.json().then(d => d._rev);
				});

		return getRevPromise.then(activeRev => {
			const finalDoc = Object.assign({}, doc, { _rev: activeRev });
			delete finalDoc.rev;

			const headers = _mutationHeaders(self, idempotencyKey, { 'If-Match': activeRev });
			return window.fetch(buildUrl(self.url, self.db, null, id), {
				method: 'PUT',
				headers: headers,
				credentials: self.credentials,
				body: JSON.stringify(finalDoc)
			})
			.then(res => {
				if (res.ok) return res.json().then(body => {
					const unwrapped = _unwrapEnvelope(body);
					const record = Object.assign({}, finalDoc, { _rev: unwrapped.content.rev });
					return { record: record, message: unwrapped.message };
				});
				if (res.status === 409) return res.json().then(data => {
					const err = new Error('Conflict');
					err.status = 409;
					err.data = data;
					throw err;
				});
				throw new Error('HTTP ' + res.status + ': ' + res.statusText);
			});
		});
	}

	AshlarCouchDbConnector.prototype.update = function (id, payload, idempotencyKey) {
		return _rawUpdate(this, id, payload, idempotencyKey).then(r => r.record);
	};

	/**
	 * Delete a document in CouchDB.
	 * Sends DELETE /{db}/{id}?rev={rev}
	 */
	function _rawDelete(self, id, rev, idempotencyKey) {
		const getRevPromise = rev ? Promise.resolve(rev) :
			window.fetch(buildUrl(self.url, self.db, null, id), { method: 'GET', headers: getHeaders(self.headers, self.auth), credentials: self.credentials })
				.then(res => {
					if (!res.ok) throw new Error('Could not retrieve document for revision delete');
					return res.json().then(d => d._rev);
				});

		return getRevPromise.then(activeRev => {
			const deleteUrl = buildUrl(self.url, self.db, null, id) + '?rev=' + encodeURIComponent(activeRev);
			return window.fetch(deleteUrl, { method: 'DELETE', headers: _mutationHeaders(self, idempotencyKey), credentials: self.credentials })
				.then(res => {
					if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + res.statusText);
					return res.json();
				})
				.then(body => {
					const unwrapped = _unwrapEnvelope(body);
					return { response: unwrapped.content, message: unwrapped.message };
				});
		});
	}

	AshlarCouchDbConnector.prototype.delete = function (id, rev, idempotencyKey) {
		return _rawDelete(this, id, rev, idempotencyKey).then(r => r.response);
	};

	/**
	 * Bulk delete documents in CouchDB.
	 * Sends POST /{db}/_bulk_docs with {"docs": [{"_id": "...", "_rev": "...", "_deleted": true}]}
	 */
	function _rawBulkDelete(self, ids, idempotencyKey) {
		if (!ids || ids.length === 0) return Promise.resolve({ response: { ok: true, deletedCount: 0 }, message: null });

		return window.fetch(buildUrl(self.url, self.db, '_all_docs'), {
			method: 'POST',
			headers: getHeaders(self.headers, self.auth),
			credentials: self.credentials,
			body: JSON.stringify({ keys: ids })
		})
		.then(res => {
			if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + res.statusText);
			return res.json();
		})
		.then(data => {
			const rows = data.rows || [];
			const docsToDelete = rows
				.filter(r => !r.error && r.value && r.value.rev)
				.map(r => ({ _id: r.id, _rev: r.value.rev, _deleted: true }));

			if (docsToDelete.length === 0) return { response: { ok: true, deletedCount: 0 }, message: null };

			return window.fetch(buildUrl(self.url, self.db, '_bulk_docs'), {
				method: 'POST',
				headers: _mutationHeaders(self, idempotencyKey),
				credentials: self.credentials,
				body: JSON.stringify({ docs: docsToDelete })
			})
			.then(res => {
				if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + res.statusText);
				return res.json();
			})
			.then(body => {
				const unwrapped = _unwrapEnvelope(body);
				return { response: { ok: true, results: unwrapped.content, deletedCount: docsToDelete.length }, message: unwrapped.message };
			});
		});
	}

	AshlarCouchDbConnector.prototype.bulkDelete = function (ids, idempotencyKey) {
		return _rawBulkDelete(this, ids, idempotencyKey).then(r => r.response);
	};

	// ─── DOM Event Routing ────────────────────────────────────

	function _bindEvents(self) {
		self._handlers = {
			sync: function (e) {
				const detail = e.detail || {};
				self.fetchDelta(detail.since)
					.then(function (data) {
						dispatch(self.dom, 'ashlar-couchdb-connector:fetched', { data: data, since: detail.since, meta: detail.meta || null });
					})
					.catch(function (err) {
						if (err && err.name === 'AbortError') return;
						dispatch(self.dom, 'ashlar-couchdb-connector:error', {
							action: 'sync',
							error: err.message,
							status: err.status || 0,
							since: detail.since,
							meta: detail.meta || null
						});
					});
			},
			create: function (e) {
				const detail = e.detail || {};
				_rawCreate(self, detail.data, detail.idempotencyKey)
					.then(function (r) {
						dispatch(self.dom, 'ashlar-couchdb-connector:created', { record: r.record, tempId: detail.tempId, message: r.message, meta: detail.meta || null });
					})
					.catch(function (err) {
						dispatch(self.dom, 'ashlar-couchdb-connector:error', {
							action: 'create',
							error: err.message,
							status: err.status || 0,
							tempId: detail.tempId,
							meta: detail.meta || null
						});
					});
			},
			update: function (e) {
				const detail = e.detail || {};
				const payload = Object.assign({}, detail.data);

				// Handle expected revision details
				if (detail.expected_version !== undefined) {
					payload._rev = detail.expected_version;
				}

				_rawUpdate(self, detail.id, payload, detail.idempotencyKey)
					.then(function (r) {
						dispatch(self.dom, 'ashlar-couchdb-connector:updated', { record: r.record, id: detail.id, message: r.message, meta: detail.meta || null });
					})
					.catch(function (err) {
						dispatch(self.dom, 'ashlar-couchdb-connector:error', {
							action: 'update',
							error: err.message,
							status: err.status || 0,
							id: detail.id,
							data: err.status === 409 ? err.data : null,
							conflictData: err.status === 409 ? err.data : null,
							meta: detail.meta || null
						});
					});
			},
			delete: function (e) {
				const detail = e.detail || {};
				_rawDelete(self, detail.id, detail.rev, detail.idempotencyKey)
					.then(function (r) {
						dispatch(self.dom, 'ashlar-couchdb-connector:deleted', { response: r.response, id: detail.id, message: r.message, meta: detail.meta || null });
					})
					.catch(function (err) {
						dispatch(self.dom, 'ashlar-couchdb-connector:error', {
							action: 'delete',
							error: err.message,
							status: err.status || 0,
							id: detail.id,
							meta: detail.meta || null
						});
					});
			},
			bulkDelete: function (e) {
				const detail = e.detail || {};
				_rawBulkDelete(self, detail.ids, detail.idempotencyKey)
					.then(function (r) {
						dispatch(self.dom, 'ashlar-couchdb-connector:bulk-deleted', { response: r.response, ids: detail.ids, message: r.message, meta: detail.meta || null });
					})
					.catch(function (err) {
						dispatch(self.dom, 'ashlar-couchdb-connector:error', {
							action: 'bulk-delete',
							error: err.message,
							status: err.status || 0,
							ids: detail.ids,
							meta: detail.meta || null
						});
					});
			}
		};

		self.dom.addEventListener('ashlar-couchdb-connector:request-sync', self._handlers.sync);
		self.dom.addEventListener('ashlar-couchdb-connector:request-create', self._handlers.create);
		self.dom.addEventListener('ashlar-couchdb-connector:request-update', self._handlers.update);
		self.dom.addEventListener('ashlar-couchdb-connector:request-delete', self._handlers.delete);
		self.dom.addEventListener('ashlar-couchdb-connector:request-bulk-delete', self._handlers.bulkDelete);
	}

	AshlarCouchDbConnector.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;

		const self = this;
		if (self._deltaController) {
			self._deltaController.abort();
			self._deltaController = null;
		}
		if (self._handlers) {
			self.dom.removeEventListener('ashlar-couchdb-connector:request-sync', self._handlers.sync);
			self.dom.removeEventListener('ashlar-couchdb-connector:request-create', self._handlers.create);
			self.dom.removeEventListener('ashlar-couchdb-connector:request-update', self._handlers.update);
			self.dom.removeEventListener('ashlar-couchdb-connector:request-delete', self._handlers.delete);
			self.dom.removeEventListener('ashlar-couchdb-connector:request-bulk-delete', self._handlers.bulkDelete);
			self._handlers = null;
		}

		delete this.dom[DOM_ATTRIBUTE];
		delete this.dom[DOM_ALIAS];
	};

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarCouchDbConnector, 'ashlar-couchdb-connector', {
		attributes: ATTRIBUTES
	});
})();
