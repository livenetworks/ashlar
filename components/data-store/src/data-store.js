import { registerComponent, dispatch, setCryptoKey, getCryptoKey, encryptData, decryptData, defineAttrs, attrSpec, attrBool, attrList } from '../../core';
import { aggregateRecords, decorateRecords, filterRecords, queryRecords, checkNeedsUpgrade, normalizeSyncError, parseSeedRecords } from './data-store-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-data-store';
	const DOM_ATTRIBUTE = 'ashlarDataStore';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Custom Attribute Readers ───────────────────────────
	// 'never' / '-1' mean "no staleness", everything unparsable means the default.
	function _readStale(el, name, fallback) {
		const raw = el.getAttribute(name);
		if (raw === 'never' || raw === '-1') return -1;
		const parsed = parseInt(raw, 10);
		return isNaN(parsed) ? fallback : parsed;
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-data-store':                  { type: 'marker', effect: _markFrozen, description: 'Identifies the element as a data-store definition container' },
		'data-ashlar-data-store-indexes':          { type: 'list', effect: _markFrozen, description: 'Comma-separated index field names for the IndexedDB store' },
		'data-ashlar-data-store-seed':             { type: 'string', description: 'Selector or element ID of an external seed script block' },
		'data-ashlar-data-store-stale':            { prop: '_staleThreshold', type: 'integer', read: _readStale, fallback: 300, description: 'Cache staleness threshold in seconds, or -1/never' },
		'data-ashlar-data-store-search-fields':    { prop: '_searchFields', type: 'list', read: attrList, description: 'Record fields to index for client-side search' },
		'data-ashlar-data-store-no-local-query':   { prop: 'noLocalQuery', type: 'boolean', read: attrBool, description: 'Bypasses local IndexedDB query resolution, forcing remote fetching' },
		'data-ashlar-data-store-frozen':           { type: 'marker', description: 'Applied at runtime to indicate store schema is locked in IndexedDB' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	const DB_NAME = 'ashlar_data_store';
	const META_STORE = '_meta';
	const SCHEMA_VERSION = '1.0';

	let _db = null;
	let _dbReady = null;
	const _stores = Object.create(null);

	function _checkQuota(err) {
		if (err && err.name === 'QuotaExceededError') {
			dispatch(document, 'ashlar-data-store:quota-exceeded', { error: err });
		}
	}

	// ─── Database ──────────────────────────────────────────

	function _getRequiredStores() {
		const required = {};
		for (const el of document.querySelectorAll(`[${DOM_SELECTOR}]`)) {
			const name = el.id;
			if (name) {
				const indexAttr = el.getAttribute('data-ashlar-data-store-indexes') || '';
				required[name] = {
					indexes: indexAttr.split(',').map(s => s.trim()).filter(Boolean)
				};
			}
		}
		return required;
	}

	function _openDatabase() {
		if (_dbReady) return _dbReady;

		_dbReady = new Promise(resolve => {
			if (typeof indexedDB === 'undefined') {
				console.warn('[ashlar-data-store] IndexedDB is not available in this environment');
				return resolve(null);
			}

			const required = _getRequiredStores();
			const requiredNames = Object.keys(required);
			const probe = indexedDB.open(DB_NAME);

			probe.onerror = () => {
				console.warn('[ashlar-data-store] IndexedDB open failed');
				resolve(null);
			};

			probe.onsuccess = e => {
				const db = e.target.result;
				const existing = Array.from(db.objectStoreNames);
				const existingRequired = requiredNames.filter(name => existing.includes(name));

				let existingIndexMap = {};
				if (existingRequired.length > 0) {
					const tx = db.transaction(existingRequired, 'readonly');
					for (const name of existingRequired) {
						existingIndexMap[name] = Array.from(tx.objectStore(name).indexNames);
					}
				}

				const needsUpgrade = checkNeedsUpgrade(existing, required, existingIndexMap, META_STORE);

				if (!needsUpgrade) {
					_setupVersionChangeHandler(db);
					_db = db;
					return resolve(db);
				}

				const currentVersion = db.version;
				db.close();

				const upgrade = indexedDB.open(DB_NAME, currentVersion + 1);
				let settled = false;
				let blockedTimeout = null;

				upgrade.onblocked = () => {
					console.warn('[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection');
					dispatch(document, 'ashlar-data-store:blocked', { db: DB_NAME });
					if (!blockedTimeout) {
						blockedTimeout = setTimeout(() => {
							if (settled) return;
							console.warn('[ashlar-data-store] Database upgrade timed out while blocked');
							settled = true;
							_dbReady = null;
							resolve(null);
						}, 5000);
					}
				};

				upgrade.onerror = () => {
					if (settled) return;
					if (blockedTimeout) clearTimeout(blockedTimeout);
					settled = true;
					_dbReady = null;
					console.warn('[ashlar-data-store] Database upgrade failed');
					resolve(null);
				};

				upgrade.onupgradeneeded = e => {
					const db = e.target.result;
					const tx = e.target.transaction;
					if (!db.objectStoreNames.contains(META_STORE)) {
						db.createObjectStore(META_STORE, { keyPath: 'key' });
					}
					for (const storeName of requiredNames) {
						if (!db.objectStoreNames.contains(storeName)) {
							const store = db.createObjectStore(storeName, { keyPath: 'id' });
							for (const idx of required[storeName].indexes) {
								store.createIndex(idx, idx, { unique: false });
							}
						} else {
							const store = tx.objectStore(storeName);
							for (const idx of required[storeName].indexes) {
								if (!store.indexNames.contains(idx)) {
									store.createIndex(idx, idx, { unique: false });
								}
							}
						}
					}
				};

				upgrade.onsuccess = e => {
					if (settled) {
						if (e.target.result) e.target.result.close();
						return;
					}
					if (blockedTimeout) clearTimeout(blockedTimeout);
					settled = true;
					const db = e.target.result;
					_setupVersionChangeHandler(db);
					_db = db;
					resolve(db);
				};
			};
		});

		return _dbReady;
	}

	function _setupVersionChangeHandler(db) {
		db.onversionchange = () => {
			db.close();
			_db = null;
			_dbReady = null;
		};
	}

	function _getDb() {
		if (_db) return Promise.resolve(_db);
		_dbReady = null;
		return _openDatabase();
	}

	// ─── Cryptographic Wrappers (DRY using ashlar-core) ──────────

	async function _encryptRecord(record) {
		if (!getCryptoKey() || !record) return record;

		// Isolate ID and metadata we want in plain text for IndexedDB queries
		const plainRecord = { ...record };
		const recordId = plainRecord.id;

		// Encrypt payload using core helper
		const encryptedPayload = await encryptData(plainRecord);
		if (!encryptedPayload || !encryptedPayload.encrypted) return record;

		return {
			...encryptedPayload,
			id: recordId
		};
	}

	async function _decryptRecord(record) {
		if (!record || !record.encrypted || !getCryptoKey()) return record;
		return decryptData(record, { silent: true });
	}

	// ─── IndexedDB CRUD Helpers ────────────────────────────

	const _tx = (storeName, mode) => _getDb().then(db => db ? db.transaction(storeName, mode).objectStore(storeName) : null);

	function _idbRequest(request) {
		return new Promise((resolve, reject) => {
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
	}

	const _getAllRecords = storeName => _tx(storeName, 'readonly')
		.then(store => store ? _idbRequest(store.getAll()) : [])
		.then(records => getCryptoKey() ? Promise.all(records.map(r => _decryptRecord(r))) : records);

	// Keys are typed: 7 and '7' are different records. Returns the key of the other type, if any.
	const _otherKey = id => {
		if (typeof id === 'string' && id.trim() !== '') {
			const num = Number(id);
			return Number.isFinite(num) && String(num) === id.trim() ? num : undefined;
		}
		if (typeof id === 'number' && Number.isFinite(id)) return String(id);
		return undefined;
	};

	const _getRecord = (storeName, id) => _tx(storeName, 'readonly')
		.then(store => {
			if (!store) return null;
			return _idbRequest(store.get(id)).then(res => {
				if (res !== undefined) return res;
				const other = _otherKey(id);
				return other === undefined ? null : _idbRequest(store.get(other));
			});
		})
		.then(record => record ? _decryptRecord(record) : null);

	const _countRecords = storeName => _tx(storeName, 'readonly').then(store => store ? _idbRequest(store.count()) : 0);
	const _getMeta = storeName => _tx(META_STORE, 'readonly').then(store => store ? _idbRequest(store.get(storeName)) : null);

	function _checkAlive(self) {
		if (self._destroyed) throw new DOMException('Data store destroyed', 'AbortError');
	}

	// Every write owns one transaction, including its metadata. Prepare encrypted
	// payloads first: waiting for Web Crypto inside a transaction would close it.
	async function _commit(self, { records = [], ids = [], resolveIds = false, reset = false,
		snapshot = true, syncedAt = self.lastSyncedAt, total } = {}) {
		_checkAlive(self);
		const prepared = getCryptoKey() ? await Promise.all(records.map(_encryptRecord)) : records;
		const db = await _getDb();
		_checkAlive(self);
		if (!db) throw new Error('IndexedDB is unavailable');

		const tx = self._writing = db.transaction(snapshot ? [self._name, META_STORE] : self._name, 'readwrite');
		const done = new Promise((resolve, reject) => {
			tx.oncomplete = resolve;
			tx.onabort = () => reject(tx.error || new DOMException('Write aborted', 'AbortError'));
		});
		try {
			const store = tx.objectStore(self._name);
			if (reset) store.clear();
			for (const record of prepared) store.put(record);

			// Local commands already resolved the key. A sync can also carry
			// string ids for numeric records. Resolve all keys before deleting any.
			if (resolveIds && ids.length) {
				const keys = await Promise.all(ids.map(id => _idbRequest(store.getKey(id))));
				ids = ids.map((id, i) => keys[i] === undefined ? _otherKey(id) : id);
			}
			for (const id of ids) if (id !== undefined) store.delete(id);
			const count = total !== undefined ? total : await _idbRequest(store.count());
			if (snapshot) tx.objectStore(META_STORE).put({
				key: self._name, schema_version: SCHEMA_VERSION, last_synced_at: syncedAt,
				has_cache: !reset || syncedAt !== null, record_count: count
			});
			await done;
			_checkAlive(self);
			return count;
		} catch (error) {
			// A synchronous DataError (e.g. invalid key) does not implicitly
			// roll back a previously queued clear() or put().
			try { tx.abort(); } catch (_) { /* already finished */ }
			await done.catch(() => {});
			if (!self._destroyed) _checkQuota(tx.error || error);
			throw tx.error || error;
		} finally {
			self._writing = null;
		}
	}

	// ─── Component Constructor ─────────────────────────────

	function AshlarDataStore(dom) {
		this.dom = dom;
		this._name = dom.id;
		if (!this._name) console.warn('[ashlar-data-store] missing id — the store cannot be addressed', dom);

		defineAttrs(this, dom, ATTR_SPEC);

		this._handlers = null;

		this.isLoaded = false;
		// Two different questions that shared one flag until they were split.
		// isLoaded: a full sync has landed, so the cache is authoritative and sync
		// staleness may be judged against it. canServe: records are held that can
		// answer a read. A page fetch grants the second without granting the first.
		this.canServe = false;
		this.isInitialized = false;
		this.initializationError = null;
		this.hasCache = false;
		this.isSyncing = false;
		this.lastSyncedAt = null;
		// Opt out of answering reads from the cache: queries wait for the server.
		// Read live off the host — see the effects map at registration.
		this.totalCount = 0;
		this.presenters = null;
		this._destroyed = false;
		this._writing = null;
		this._mutationChain = Promise.resolve();

		_stores[this._name] = this;

		_bindEvents(this);
		this.ready = _initStore(this);
		return this;
	}

	// ─── DOM Mutation Requests Listeners ────────────────────

	function _bindEvents(self) {
		self._handlers = {
			'create': e => _queueMutation(self, 'create', e.detail, () => _handleCreateRequest(self, e.detail)),
			'update': e => _queueMutation(self, 'update', e.detail, () => _handleUpdateRequest(self, e.detail)),
			'delete': e => _queueMutation(self, 'delete', e.detail, () => _handleDeleteRequest(self, e.detail)),
			'bulk-delete': e => _queueMutation(self, 'bulk-delete', e.detail, () => _handleBulkDeleteRequest(self, e.detail)),
			'force-sync': () => self.forceSync(),
			'apply-query': e => {
				const d = e.detail;
				if (!Array.isArray(d?.records)) return;
				const result = self.applyQuery(d.records, d.meta);
				if (typeof d.respondWith === 'function') d.respondWith(result);
			},
			'apply-sync': e => {
				const d = e.detail;
				if (!Array.isArray(d?.records) || !Array.isArray(d.deletedIds)) return;
				const result = self.applySync(d.records, d.deletedIds, d.syncedAt, d.meta);
				if (typeof d.respondWith === 'function') d.respondWith(result);
			},
			'sync-failed': e => {
				self.isSyncing = false;
				dispatch(self.dom, 'ashlar-data-store:sync-error', {
					store: self._name,
					error: e.detail && e.detail.error,
					status: e.detail && e.detail.status
				});
			}
		};
		for (const [event, fn] of Object.entries(self._handlers)) {
			self.dom.addEventListener(`ashlar-data-store:request-${event}`, fn);
		}
	}

	// Reserve the slot synchronously, including for clear/reload. A failed
	// operation is visible to its caller without poisoning the next slot.
	function _enqueue(self, operation) {
		const result = self._mutationChain.then(async () => {
			_checkAlive(self);
			await self.ready;
			_checkAlive(self);
			return operation();
		});
		self._mutationChain = result.then(() => {}, () => {});
		return result;
	}

	function _queueMutation(self, action, detail, operation) {
		return _enqueue(self, async () => {
			await self._population;
			_checkAlive(self);
			if (self.initializationError) throw self.initializationError;
			return operation();
		}).catch(error => {
			if (self._destroyed) return;
			console.error('[ashlar-data-store] ' + action + ' failed:', error);
			dispatch(self.dom, 'ashlar-data-store:mutation-error', {
				store: self._name, action, requestId: detail && detail.requestId, error
			});
		});
	}

	async function _mutate(self, change) {
		const count = await _commit(self, change);
		_checkAlive(self);
		self.totalCount = count;
		self.hasCache = self.isLoaded = self.canServe = true;
	}

	// ─── Optimistic Writing Pipeline ─────────────────────────

	async function _handleCreateRequest(self, { tempId, data = {}, requestId } = {}) {
		const record = { ...data, id: tempId };
		await _mutate(self, { records: [record] });
		if (!self._destroyed) dispatch(self.dom, 'ashlar-data-store:created', { store: self._name, record, tempId, requestId });
	}

	async function _handleUpdateRequest(self, { id, data = {}, requestId } = {}) {
		const existing = await _getRecord(self._name, id);
		if (!existing) throw new Error(`Record not found: ${id}`);
		const record = { ...existing, ...data, id: data.id === undefined ? existing.id : data.id };
		await _mutate(self, { records: [record], ids: record.id !== existing.id ? [existing.id] : [] });
		if (!self._destroyed) dispatch(self.dom, 'ashlar-data-store:updated', { store: self._name, record, previous: existing, requestId });
	}

	async function _handleDeleteRequest(self, { id, requestId } = {}) {
		const existing = await _getRecord(self._name, id);
		if (existing) await _mutate(self, { ids: [existing.id] });
		if (!self._destroyed) dispatch(self.dom, 'ashlar-data-store:deleted', {
			store: self._name, id: existing ? existing.id : id, requestId, ...(!existing && { missing: true })
		});
	}

	async function _handleBulkDeleteRequest(self, { ids = [], requestId } = {}) {
		const records = await Promise.all(ids.map(id => _getRecord(self._name, id)));
		const savedIds = records.filter(Boolean).map(r => r.id);
		if (savedIds.length) await _mutate(self, { ids: savedIds });
		if (!self._destroyed) dispatch(self.dom, 'ashlar-data-store:deleted', { store: self._name, ids: savedIds, requestId });
	}

	// ─── Initialization ────────────────────────────────────

	function _readSeedRecords(self) {
		let scriptEl = null;
		const seedSelector = self.dom.getAttribute('data-ashlar-data-store-seed');
		if (seedSelector) {
			scriptEl = document.getElementById(seedSelector);
			if (!scriptEl) {
				try {
					scriptEl = document.querySelector(seedSelector);
				} catch (_) {}
			}
		}
		if (!scriptEl) {
			scriptEl = self.dom.querySelector('script[type="application/json"]') || self.dom.querySelector('script');
		}
		if (scriptEl && scriptEl.textContent) {
			return parseSeedRecords(scriptEl.textContent);
		}
		return null;
	}

	function _initStore(self) {
		const seedRecords = _readSeedRecords(self);
		self._seedRecords = seedRecords;
		self._population = Promise.resolve();

		if (seedRecords) {
			self.lastSyncedAt = Math.floor(Date.now() / 1000);
			self.totalCount = seedRecords.length;
			self.hasCache = true;
			self.isLoaded = true;
			self.canServe = true;
			self.isInitialized = true;
			self._readyTimer = setTimeout(() => {
				if (self._destroyed) return;
				dispatch(self.dom, 'ashlar-data-store:ready', { store: self._name, count: self.totalCount, source: 'seed' });
				if (!self._destroyed) dispatch(self.dom, 'ashlar-data-store:initialized', { store: self._name, hasCache: true, lastSyncedAt: self.lastSyncedAt, count: self.totalCount, source: 'seed' });
			}, 0);

			// Reads and the first paint use the seed at once; writes wait for it to be stored.
			self._population = _openDatabase().then(db => {
				if (!db) throw new Error('IndexedDB is unavailable');
				return _commit(self, { records: seedRecords, reset: true });
			}).then(() => { if (!self._destroyed) self._seedRecords = null; });
			// Handled here; writes see the rejection by awaiting _population.
			self._population.catch(() => {});

			return Promise.resolve({ ok: true, source: 'seed' });
		}

		return _openDatabase().then(db => {
			if (!db) throw new Error('IndexedDB is unavailable');
			return _getMeta(self._name);
		}).then(async meta => {
			if (self._destroyed) return;
			if (meta && meta.schema_version !== SCHEMA_VERSION) {
				await _commit(self, { reset: true });
				if (self._destroyed) return;
				meta = null;
			}
			self.lastSyncedAt = meta?.last_synced_at || null;
			self.totalCount = meta?.record_count || 0;
			self.hasCache = meta?.has_cache === true || self.totalCount > 0;
			if (self.hasCache) {
				self.isLoaded = self.canServe = true;
				dispatch(self.dom, 'ashlar-data-store:ready', { store: self._name, count: self.totalCount, source: 'cache' });
				if (self._destroyed) return;
			}
			self.isInitialized = true;
			dispatch(self.dom, 'ashlar-data-store:initialized', { store: self._name, hasCache: self.hasCache, lastSyncedAt: self.lastSyncedAt, count: self.totalCount });
		}).catch(error => {
			if (self._destroyed) return;
			self.isInitialized = true;
			self.isLoaded = false;
			self.canServe = false;
			self.hasCache = false;
			self.isSyncing = false;
			self.initializationError = error;
			dispatch(self.dom, 'ashlar-data-store:initialization-error', { store: self._name, error });
			return { ok: false, error };
		});
	}

	function _triggerRemoteSync(self) {
		self.isSyncing = true;
		dispatch(self.dom, 'ashlar-data-store:request-remote-sync', { since: self.lastSyncedAt });
	}

	const _collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

	function _aggregate(records, field, fn) {
		return aggregateRecords(records, field, fn);
	}

	function _decorate(self, records) {
		return decorateRecords(records, self.presenters && self.presenters.computed);
	}

	// ─── Public CRUD & Sync APIs ───────────────────────────

	function _queryLocal(self, records, options) {
		return queryRecords(records, options, self._searchFields, _collator);
	}

	// The seed answers reads until it is stored; then IndexedDB does. One source keeps the four reads in agreement.
	const _readAll = self => self._seedRecords ? Promise.resolve(self._seedRecords) : _getAllRecords(self._name);

	const _readOne = (self, id) => {
		if (!self._seedRecords) return _getRecord(self._name, id);
		const other = _otherKey(id);
		const found = self._seedRecords.find(r => r.id === id)
			|| (other === undefined ? null : self._seedRecords.find(r => r.id === other));
		return Promise.resolve(found || null);
	};

	// Drops the seed for good: nothing may be answered from it, or written under it.
	function _dropSeed(self) {
		self._seedRecords = null;
		self._population = Promise.resolve();
	}

	AshlarDataStore.prototype.getAll = function (options = {}) {
		const self = this;
		return _readAll(self).then(records => {
			const r = _queryLocal(self, records, options);
			return {
				data: _decorate(self, r.records),
				total: r.total,
				filtered: r.filtered
			};
		});
	};

	AshlarDataStore.prototype.getById = function (id) {
		return _readOne(this, id).then(record => record ? _decorate(this, [record])[0] : null);
	};

	AshlarDataStore.prototype.count = function (filters) {
		const hasFilters = filters && Object.keys(filters).length > 0;
		if (!hasFilters && !this._seedRecords) return _countRecords(this._name);
		return _readAll(this).then(records => filterRecords(records, filters).length);
	};

	AshlarDataStore.prototype.aggregate = function (field, fn) {
		return _readAll(this).then(records => _aggregate(records, field, fn));
	};

	AshlarDataStore.prototype.setPresenters = function (presenters) {
		this.presenters = presenters;
	};

	// All writes and resets queued so far. Never rejects. Read again for later operations.
	Object.defineProperty(AshlarDataStore.prototype, 'settled', {
		get: function () {
			return this._mutationChain;
		}
	});

	// ─── Public Remote Response Synchronization Methods ────

	AshlarDataStore.prototype.applySync = function (upsertedRecords, deletedIds, syncedAt, meta) {
		meta = meta || {};
		const self = this;

		return _enqueue(self, async () => {
			await self._population;
			const count = await _commit(self, { records: upsertedRecords, ids: deletedIds, resolveIds: true, syncedAt, total: meta.total });
			_checkAlive(self);
			self.totalCount = count;
			self.hasCache = true;
			const isInitialLoad = !self.isLoaded;
			self.isLoaded = true;
			self.canServe = true;
			self.isSyncing = false;
			self.lastSyncedAt = syncedAt;

			if (isInitialLoad) {
				dispatch(self.dom, 'ashlar-data-store:loaded', { store: self._name, count: self.totalCount, meta: meta });
				if (!self._destroyed) dispatch(self.dom, 'ashlar-data-store:ready', { store: self._name, count: self.totalCount, source: 'server', meta: meta });
			} else {
				dispatch(self.dom, 'ashlar-data-store:synced', {
					store: self._name,
					added: upsertedRecords.length,
					deleted: deletedIds.length,
					changed: true,
					meta: meta
				});
			}
			return { ok: true };
		}).catch(err => {
			if (self._destroyed) return normalizeSyncError(err);
			self.isSyncing = false;
			const errorMsg = (err && err.message) ? err.message : String(err);
			console.error('[ashlar-data-store] applySync failed:', err);
			dispatch(self.dom, 'ashlar-data-store:sync-error', {
				store: self._name,
				error: errorMsg
			});
			return normalizeSyncError(err);
		});
	};

	AshlarDataStore.prototype.applyQuery = function (upsertedRecords, meta) {
		meta = meta || {};
		const self = this;

		return _enqueue(self, async () => {
			// A failed seed stays authoritative. Remote pages can still be
			// displayed, but must not alter the cache or its counters.
			try { await self._population; }
			catch (_) { return self._destroyed ? [] : _decorate(self, upsertedRecords); }
			const count = await _commit(self, { records: upsertedRecords, snapshot: false, total: meta.total });
			_checkAlive(self);
			self.totalCount = count;
			// record_count/has_cache/isLoaded stay untouched — a page fetch is not an
			// authoritative cache; it would corrupt _isStale/storeInitialized sync gating.
			// It does leave records behind, so the store can serve reads from here on.
			if (upsertedRecords.length > 0) self.canServe = true;
			return _decorate(self, upsertedRecords);
		}).catch(err => {
			if (!self._destroyed) console.error('[ashlar-data-store] applyQuery failed:', err);
			return [];
		});
	};

	// ─── Manual Triggers & Cleanup ─────────────────────────

	AshlarDataStore.prototype.forceSync = function () {
		if (this._destroyed || this.isSyncing) return;
		_triggerRemoteSync(this);
	};

	AshlarDataStore.prototype.fullReload = function () {
		const self = this;
		return _enqueue(self, async () => {
			await self._population.catch(() => {});
			await _commit(self, { reset: true, syncedAt: null });
			_dropSeed(self);
			self.isLoaded = self.hasCache = self.canServe = false;
			self.lastSyncedAt = null;
			self.totalCount = 0;
			_triggerRemoteSync(self);
		}).catch(err => {
			if (!self._destroyed) throw err;
		});
	};

	AshlarDataStore.prototype.destroy = function () {
		if (this._destroyed) return;
		this._destroyed = true;
		clearTimeout(this._readyTimer);
		if (this._writing) {
			try { this._writing.abort(); } catch (_) { /* already committed */ }
		}
		if (this._handlers) {
			for (const [event, fn] of Object.entries(this._handlers)) {
				this.dom.removeEventListener(`ashlar-data-store:request-${event}`, fn);
			}
			this._handlers = null;
		}

		if (_stores[this._name] === this) delete _stores[this._name];

		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── clearAll (global) ─────────────────────────────────

	function _clearAll() {
		// Capture all tails before installing the barrier. Later operations
		// wait behind it, even when submitted in the same turn.
		const stores = Object.values(_stores);
		for (const inst of stores) clearTimeout(inst._readyTimer);
		const pending = stores.map(inst => Promise.all([inst.ready, inst._population.catch(() => {}), inst._mutationChain]));
		const cleared = Promise.all(pending).then(() => _getDb()).then(db => {
			if (!db) return false;
			const storeNames = Array.from(db.objectStoreNames);
			return new Promise((resolve, reject) => {
				const tx = db.transaction(storeNames, 'readwrite');
				storeNames.forEach(name => tx.objectStore(name).clear());
				tx.oncomplete = () => resolve(true);
				tx.onabort = () => reject(tx.error);
			});
		}).then(didClear => {
			if (!didClear) return;
			stores.forEach(inst => {
				if (inst._destroyed) return;
				_dropSeed(inst);
				inst.isLoaded = false;
				inst.canServe = false;
				inst.isInitialized = true;
				inst.initializationError = null;
				inst.hasCache = false;
				inst.isSyncing = false;
				inst.lastSyncedAt = null;
				inst.totalCount = 0;
			});
		});
		const barrier = cleared.catch(() => {});
		for (const inst of stores) inst._mutationChain = barrier;
		return cleared;
	}

	// ─── Registration ──────────────────────────────────────

	const FROZEN_ATTR = 'data-ashlar-data-store-frozen';

	// The IndexedDB schema and the store's registered name are fixed at open
	// time: createIndex is only legal inside a versionchange transaction
	// (see onupgradeneeded). A post-init edit is recorded on the host
	// for the dev stylesheet to surface; nothing is applied.
	function _markFrozen(el, attrName) {
		el.setAttribute(FROZEN_ATTR, attrName);
	}

	const _ctor = registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarDataStore, 'ashlar-data-store', {
		attributes: ATTRIBUTES
	});

	_ctor.clearAll = _clearAll;
	_ctor.init = _ctor;
	_ctor.setStorageKey = setCryptoKey;

	if (typeof window !== 'undefined') {
		window.Ashlar = window.Ashlar || {};
		window.Ashlar.setStorageKey = setCryptoKey;
	}
})();
