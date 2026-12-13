import { registerComponent, dispatch, serializeForm, resolveFormMethod, createBatcher, attrSpec, defineAttrs, uuid } from '../../ln-core';
import { normalizeDataQuery, selectDataSource, composeQuery } from './data-read-policy';
import { MutationReceipts } from './mutation-receipts';

(function () {
	const DOM_SELECTOR = 'data-ln-data-coordinator';
	const DOM_ATTRIBUTE = 'lnDataCoordinator';
	const SCOPE_ATTR = 'data-ln-data-coordinator-scope';

	if (window[DOM_ATTRIBUTE] !== undefined) return;

	const SEARCH_ATTR = 'data-ln-data-coordinator-search';
	const FILTERS_ATTR = 'data-ln-data-coordinator-filters';
	const SORT_FIELD_ATTR = 'data-ln-data-coordinator-sort-field';
	const SORT_DIR_ATTR = 'data-ln-data-coordinator-sort-direction';

	const ATTRIBUTES = {
		'data-ln-data-coordinator':                { prop: '_name', type: 'string', description: 'Coordinator name or identifier for data routing' },
		'data-ln-data-coordinator-scope':          { type: 'string', description: 'Scope name addressing the bound data store and connector' },
		'data-ln-data-coordinator-connector':      { type: 'string', description: 'Selector, identifier, or namespace of the bound connector' },
		'data-ln-data-coordinator-mapper':         { type: 'string', effect: _syncAttribute, description: 'Name of the registered data mapper transform' },
		'data-ln-data-coordinator-search':         { prop: '_searchAttr', type: 'string', effect: _syncAttribute, description: 'Active search query term' },
		'data-ln-data-coordinator-filters':        { prop: '_filtersAttr', type: 'string', effect: _syncAttribute, description: 'Active encoded filter parameters' },
		'data-ln-data-coordinator-sort-field':     { prop: '_sortFieldAttr', type: 'string', effect: _syncAttribute, description: 'Sort field name' },
		'data-ln-data-coordinator-sort-direction': { prop: '_sortDirAttr', type: 'enum', values: ['asc', 'desc'], fallback: 'asc', effect: _syncAttribute, description: 'Sort direction' },
		'data-ln-data-coordinator-stale':          { type: 'string', description: 'Staleness threshold in seconds, or never/-1' },
		'data-ln-data-coordinator-no-autosync':    { type: 'boolean', description: 'Disables automatic synchronization upon state changes' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);
	const VIEW_TARGETS = [
		['[data-ln-table-source]', 'data-ln-table-source', 'table'],
		['[data-ln-list-source]', 'data-ln-list-source', 'list'],
		['[data-ln-chart-source]', 'data-ln-chart-source', 'chart'],
		['[data-ln-options]', 'data-ln-options', 'options'],
		['[data-ln-stat]', 'data-ln-stat', 'stat']
	];

	function _findConnectorEl(dom) {
		const target = dom.getAttribute('data-ln-data-coordinator-connector');
		if (target) return dom.querySelector(target) || document.querySelector(target) || document.getElementById(target);
		const standard = dom.querySelector('[data-ln-connector], [data-ln-api-connector], [data-ln-couchdb-connector], [data-ln-websocket-connector]');
		if (standard) return standard;
		for (const el of dom.querySelectorAll('*')) {
			if (el.lnConnector) return el;
			for (const a of el.attributes) if (a.name.startsWith('data-ln-') && a.name.endsWith('-connector')) return el;
		}
		return null;
	}

	function _connNs(el) {
		if (!el) return 'ln-connector';
		if (el.lnConnector?.namespace) return el.lnConnector.namespace;
		const exp = el.getAttribute('data-ln-connector');
		if (exp && exp !== 'true') return exp.startsWith('ln-') ? exp : ('ln-' + exp + (exp.endsWith('-connector') ? '' : '-connector'));
		for (const a of el.attributes) if (a.name.startsWith('data-ln-') && a.name.endsWith('-connector')) return a.name.replace(/^data-/, '');
		return 'ln-connector';
	}

	// ─── Component Constructor ─────────────────────────────
	function _component(dom) {
		const self = this;
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		if (!this._name) console.warn('[ln-data-coordinator] missing id — the coordinator cannot be addressed', dom);
		dom[DOM_ATTRIBUTE] = this;

		this._destroyed = false;
		this.mapper = null;
		this._unsubs = [];
		this._boundQueries = new WeakMap();
		this._mutationReceipts = new MutationReceipts();
		this._delivering = false;

		this._queueQueryRefresh = createBatcher(() => { if (!self._destroyed) self._refreshAll(null, true); });
		this.refreshMapper();
		_bindEvents(this);
		this._checkInitialSync();
		return this;
	}

	_component.prototype._noAutosync = function (c) {
		return this.dom.hasAttribute('data-ln-data-coordinator-no-autosync') || !!(c.storeEl?.hasAttribute('data-ln-data-store-no-autosync'));
	};

	_component.prototype._isStale = function (c) {
		const s = this.dom.getAttribute('data-ln-data-coordinator-stale') || c.storeEl?.getAttribute('data-ln-data-store-stale');
		if (s === 'never' || s === '-1') return false;
		return !c.store?.lastSyncedAt || ((Date.now() / 1000) - c.store.lastSyncedAt) > (parseInt(s, 10) || 300);
	};

	_component.prototype._checkInitialSync = function () {
		const self = this, c = this.findChildren();
		if (!c.store) return;
		Promise.resolve(c.store.ready).then(() => {
			if (self._destroyed) return;
			const cur = self.findChildren();
			if (cur.store && cur.connector && !self._noAutosync(cur) && !cur.store.isSyncing && (!cur.store.hasCache || self._isStale(cur))) {
				dispatch(cur.storeEl, 'ln-data-store:request-force-sync');
			}
		}).catch(err => self._reportError('store-initialize', err, null));
	};

	_component.prototype.refreshMapper = function () {
		const name = this.dom.getAttribute('data-ln-data-coordinator-mapper') || this.dom.id;
		const m = (name && window.lnCore?.getDataMapper?.(name)) || null;
		this.mapper = { ingress: m?.ingress || (r => r), egress: m?.egress || (r => r) };
	};

	_component.prototype.findChildren = function () {
		const s = this.dom.querySelector('[data-ln-data-store]'), c = _findConnectorEl(this.dom), q = this.dom.querySelector('[data-ln-api-queue]');
		return { storeEl: s, connectorEl: c, queueEl: q, store: s?.lnDataStore || null, connector: c?.lnConnector || c?.lnApiConnector || c?.lnCouchDbConnector || c?.lnWebsocketConnector || null, queue: q?.lnApiQueue || null };
	};

	// ─── CRUD Intake & Fan-Out ───────────────────────────────
	_component.prototype._fanOutRemote = function (c, op, qPayload, cPayload) {
		if (this._destroyed) return;
		this.refreshMapper();
		if (c.queue) dispatch(c.queueEl, 'ln-api-queue:request-enqueue', qPayload);
		else if (c.connector) dispatch(c.connectorEl, _connNs(c.connectorEl) + ':request-' + op, cPayload);
	};

	_component.prototype._fanOutCreate = function (c, data, action) {
		const tempId = '_temp_' + uuid(), payload = this.mapper.egress(data);
		if (c.storeEl) dispatch(c.storeEl, 'ln-data-store:request-create', { tempId, data: payload });
		this._fanOutRemote(c, 'create', { chainKey: tempId, op: 'create', targetId: null, payload, expectedVersion: null, meta: { tempId, action } }, { data: payload, url: action, meta: { entryId: uuid(), queued: false, op: 'create', tempId } });
	};

	_component.prototype._fanOutUpdate = function (c, id, data, v, action) {
		const self = this;
		const apply = snapshot => {
			if (self._destroyed) return;
			const payload = self.mapper.egress(data);
			if (c.storeEl) dispatch(c.storeEl, 'ln-data-store:request-update', { id, data: payload });
			self._fanOutRemote(c, 'update', { chainKey: id, op: 'update', targetId: id, payload, expectedVersion: v, meta: { id, action, snapshot } }, { id, data: payload, expected_version: v, url: action, meta: { entryId: uuid(), queued: false, op: 'update', id, snapshot } });
		};
		if (c.store && typeof c.store.getById === 'function') {
			c.store.getById(id).then(rec => apply(rec ? Object.assign({}, rec) : null)).catch(() => apply(null));
		} else {
			apply(null);
		}
	};

	_component.prototype._fanOutDelete = function (c, id) {
		const self = this;
		const apply = snapshot => {
			if (self._destroyed) return;
			if (c.storeEl) dispatch(c.storeEl, 'ln-data-store:request-delete', { id });
			self._fanOutRemote(c, 'delete', { chainKey: id, op: 'delete', targetId: id, payload: null, expectedVersion: null, meta: { id, snapshot } }, { id, meta: { entryId: uuid(), queued: false, op: 'delete', id, snapshot } });
		};
		if (c.store && typeof c.store.getById === 'function') {
			c.store.getById(id).then(rec => apply(rec ? Object.assign({}, rec) : null)).catch(() => apply(null));
		} else {
			apply(null);
		}
	};

	_component.prototype._fanOutBulkDelete = function (c, ids) {
		const bulkKey = ids.join(',');
		if (c.storeEl) dispatch(c.storeEl, 'ln-data-store:request-bulk-delete', { ids });
		this._fanOutRemote(c, 'bulk-delete', { chainKey: bulkKey, op: 'bulk-delete', targetId: null, payload: { ids }, expectedVersion: null, meta: { bulkKey, ids } }, { ids, meta: { entryId: uuid(), queued: false, op: 'bulk-delete', bulkKey } });
	};

	_component.prototype._requestStoreMutation = function (c, action, detail) {
		if (!c.storeEl) return Promise.reject(new Error('Store element not found'));
		const requestId = uuid(), receipt = this._mutationReceipts.wait(requestId);
		dispatch(c.storeEl, 'ln-data-store:request-' + action, Object.assign({}, detail, { requestId }));
		return receipt;
	};

	_component.prototype._reportError = function (operation, error, meta) {
		if (!this._destroyed) dispatch(this.dom, 'ln-data-coordinator:error', { operation, error, meta: meta || null });
	};

	// ─── Query State & View Serving ──────────────────────────
	_component.prototype._owns = function (name) {
		const target = this._name || this.findChildren().storeEl?.id;
		return !!name && name === target;
	};

	_component.prototype._currentQuery = function () {
		const field = this.dom.getAttribute(SORT_FIELD_ATTR), direction = this.dom.getAttribute(SORT_DIR_ATTR);
		const params = new URLSearchParams(this.dom.getAttribute(FILTERS_ATTR) || ''), filters = {};
		for (const key of new Set(params.keys())) filters[key] = params.getAll(key);
		return { search: this.dom.getAttribute(SEARCH_ATTR) || '', filters, sort: (field && direction) ? { field, direction } : null };
	};

	_component.prototype._refreshAll = function (syncMeta, isQueryChange) {
		for (const [sel, attr, kind] of VIEW_TARGETS) {
			for (const el of this.dom.ownerDocument.querySelectorAll(sel)) {
				if (!this._owns(el.getAttribute(attr))) continue;
				if ((kind === 'table' || kind === 'list') && el.hasAttribute(kind === 'table' ? 'data-ln-table-window' : 'data-ln-list-window')) {
					dispatch(el, 'ln-' + kind + (isQueryChange ? ':request-invalidate' : ':request-revalidate'), { query: this._currentQuery() });
					continue;
				}
				this._serveElement(el, kind, null, syncMeta);
			}
		}
	};

	// The store applies writes one after another, so the events of one block arrive in separate tasks.
	// The first event takes the chain as it stands; when it settles, one refresh covers every write queued
	// up to then. A later write starts the next one, so a steady stream cannot starve the views.
	_component.prototype._deliverWrites = function () {
		if (this._delivering) return;
		this._delivering = true;
		const self = this;
		Promise.resolve(this.findChildren().store?.settled).then(() => {
			self._delivering = false;
			if (!self._destroyed) self._refreshAll(null, false);
		});
	};

	// A coordinator query can supersede a read without changing the view's
	// queryGen. Pages from the same window share the coordinator request id.
	_component.prototype._currentRead = function (meta) {
		if (this._destroyed || !meta.targetEl) return false;
		const active = this._boundQueries.get(meta.targetEl);
		if (active && !this._owns(meta.targetEl.getAttribute(active.attr))) return false;
		if (meta.requestId != null) return active?.requestId === meta.requestId;
		return meta.queryGen == null || active?.queryGen == null || active.queryGen === meta.queryGen;
	};

	_component.prototype._deliverRows = function (meta, data, total, filtered) {
		const { targetEl, kind, offset, queryGen } = meta;
		if (!this._currentRead(meta)) return;
		// A windowed view owns its loading state until the cache accepts a page.
		if (offset == null) dispatch(targetEl, 'ln-' + kind + ':set-loading', { loading: false, queryGen });
		if (this._currentRead(meta)) {
			const detail = { data, total, filtered, offset, queryGen };
			if ((kind === 'list' || kind === 'table') && typeof meta.search === 'string') detail.search = meta.search;
			dispatch(targetEl, 'ln-' + kind + ':set-data', detail);
		}
	};

	_component.prototype._serveElement = function (el, kind, reqQuery, syncMeta) {
		const c = this.findChildren(), store = c.store;
		const prev = this._boundQueries.get(el);
		const cached = reqQuery || prev || {};
		const queryGen = reqQuery ? reqQuery.queryGen : undefined;
		const sameWindow = cached.offset != null && prev?.offset != null && queryGen === prev.queryGen;
		const requestId = sameWindow ? prev.requestId : uuid();
		const attr = VIEW_TARGETS.find(([, , type]) => type === kind)[1];
		this._boundQueries.set(el, { ...cached, queryGen, attr, requestId });
		const effective = composeQuery(cached, this._currentQuery());
		const meta = { targetEl: el, kind, offset: cached.offset, limit: cached.limit, queryGen, requestId };
		if (kind === 'list' || kind === 'table') meta.search = effective.search;
		const current = () => this._currentRead(meta);

		const self = this;
		return Promise.resolve(store?.ready).then(() => {
			if (!current()) return;
			const source = selectDataSource(store, c.connector);
			if (kind === 'table' || kind === 'list' || kind === 'chart') {
				if (source === 'remote') {
					dispatch(el, 'ln-' + kind + ':set-loading', { loading: true, queryGen: meta.queryGen });
					if (current()) dispatch(c.connectorEl, _connNs(c.connectorEl) + ':request-query', { query: effective, meta });
					return;
				}
				if (source !== 'store') return dispatch(el, 'ln-' + kind + ':set-loading', { loading: false, queryGen: meta.queryGen });
				return store.getAll(effective).then(r => self._deliverRows(meta, r.data, syncMeta?.total ?? r.total, syncMeta?.filtered ?? r.filtered));
			}
			if (kind === 'options') {
				if (source === 'remote') return dispatch(c.connectorEl, _connNs(c.connectorEl) + ':request-query', { query: {}, meta });
				if (source === 'store') return store.getAll({}).then(r => current() && dispatch(el, 'ln-options:set-data', { data: r.data }));
			}
			if (kind === 'stat') {
				let filters = reqQuery?.filters;
				if (!filters) {
					const raw = el.getAttribute('data-ln-stat-filter');
					if (raw?.includes(':')) { const p = raw.split(':'); filters = { [p[0].trim()]: [p.slice(1).join(':').trim()] }; }
				}
				if (source === 'remote') return dispatch(c.connectorEl, _connNs(c.connectorEl) + ':request-query', { query: { filters }, meta });
				if (source === 'store') return store.count(filters).then(n => current() && dispatch(el, 'ln-stat:set-count', { count: n }));
			}
		}).catch(err => {
			if (!current()) return;
			_endFailedRead(meta);
			self._reportError(kind + '-query', err, { targetEl: el, kind });
		});
	};

	// ─── Event Binding & Handlers ─────────────────────────────
	function _bindEvents(self) {
		const unsubs = self._unsubs = [];
		const addEventListener = (target, type, fn) => { target.addEventListener(type, fn); unsubs.push(() => target.removeEventListener(type, fn)); };

		addEventListener(self.dom, 'ln-data-store:request-remote-sync', e => {
			self.refreshMapper();
			const c = self.findChildren();
			if (c.store && c.connector) dispatch(c.connectorEl, _connNs(c.connectorEl) + ':request-sync', { since: e.detail?.since, meta: { op: 'sync' } });
		});

		const validId = id => typeof id === 'string' || Number.isFinite(id);
		const validData = data => data && typeof data === 'object' && !Array.isArray(data);
		addEventListener(self.dom, 'ln-data-coordinator:request-create', ({ detail: d }) => {
			if (validData(d?.data)) self._fanOutCreate(self.findChildren(), d.data, d.action);
		});
		addEventListener(self.dom, 'ln-data-coordinator:request-update', ({ detail: d }) => {
			if (validId(d?.id) && validData(d.data)) self._fanOutUpdate(self.findChildren(), d.id, d.data, d.expected_version, d.action);
		});
		addEventListener(self.dom, 'ln-data-coordinator:request-delete', ({ detail: d }) => {
			if (validId(d?.id)) self._fanOutDelete(self.findChildren(), d.id);
		});
		addEventListener(self.dom, 'ln-data-coordinator:request-bulk-delete', ({ detail: d }) => {
			if (Array.isArray(d?.ids) && d.ids.length && d.ids.every(validId)) self._fanOutBulkDelete(self.findChildren(), d.ids);
		});
		addEventListener(self.dom, 'ln-api-queue:send', e => self._onQueueSend(e.detail || {}));
		addEventListener(self.dom, 'ln-api-queue:failed', e => self._reportError('queue-failed', e?.detail?.error || new Error('Queue failed'), e?.detail || null));

		addEventListener(self.dom, 'ln-data-store:initialized', e => {
			const c = self.findChildren();
			if (c.store && !c.store.initializationError && c.connector && !self._noAutosync(c) && !c.store.isSyncing && (!e.detail?.hasCache || self._isStale(c))) dispatch(c.storeEl, 'ln-data-store:request-force-sync');
		});

		const onConnected = () => {
			const c = self.findChildren();
			if (c.store && !c.store.initializationError && c.connector && !self._noAutosync(c) && c.store.isInitialized && !c.store.isSyncing) dispatch(c.storeEl, 'ln-data-store:request-force-sync');
		};
		addEventListener(self.dom, 'ln-websocket-connector:connected', onConnected);

		addEventListener(document, 'submit', e => self._onFormSubmit(e));
		const serve = (e, kind, attr) => {
			if (self._owns(e.target.getAttribute(attr))) self._serveElement(e.target, kind, kind === 'stat' ? { filters: e.detail?.filters || null } : (kind === 'options' ? null : normalizeDataQuery(e.detail || {})), null);
		};
		addEventListener(document, 'ln-table:request-data', e => serve(e, 'table', 'data-ln-table-source'));
		addEventListener(document, 'ln-list:request-data', e => serve(e, 'list', 'data-ln-list-source'));
		addEventListener(document, 'ln-chart:request-data', e => serve(e, 'chart', 'data-ln-chart-source'));
		addEventListener(document, 'ln-options:request-data', e => serve(e, 'options', 'data-ln-options'));
		addEventListener(document, 'ln-stat:request-count', e => serve(e, 'stat', 'data-ln-stat'));

		const refresh = e => { self._mutationReceipts.resolve(e.detail); self._refreshAll(null, false); };
		const written = e => { self._mutationReceipts.resolve(e.detail); self._deliverWrites(); };
		addEventListener(self.dom, 'ln-data-store:ready', refresh);
		addEventListener(self.dom, 'ln-data-store:created', written);
		addEventListener(self.dom, 'ln-data-store:updated', written);
		addEventListener(self.dom, 'ln-data-store:deleted', written);
		addEventListener(self.dom, 'ln-data-store:mutation-error', e => self._mutationReceipts.reject(e.detail));
		addEventListener(self.dom, 'ln-data-store:synced', e => { if (e.detail?.changed) self._refreshAll(e.detail.meta, false); });

		addEventListener(self.dom, 'ln-search:change', e => {
			e.preventDefault();
			const term = e.detail?.term != null ? e.detail.term : '';
			if (term !== (self.dom.getAttribute(SEARCH_ATTR) || '')) self.dom.setAttribute(SEARCH_ATTR, term);
		});

		addEventListener(self.dom, 'ln-filter:change', e => {
			e.preventDefault();
			const key = e.detail?.key;
			if (!key) return;
			const values = (e.detail.values || []).slice(), filters = self._currentQuery().filters, prev = filters[key];
			if (prev ? (prev.length === values.length && prev.every((v, i) => v === values[i])) : !values.length) return;
			if (values.length) filters[key] = values; else delete filters[key];
			const p = new URLSearchParams();
			Object.keys(filters).forEach(k => filters[k].forEach(v => p.append(k, v)));
			const next = p.toString();
			if (next) self.dom.setAttribute(FILTERS_ATTR, next); else self.dom.removeAttribute(FILTERS_ATTR);
		});

		addEventListener(self.dom, 'ln-sort:change', e => {
			e.preventDefault();
			const f = e.detail?.field, d = e.detail?.direction;
			const next = (f && d && d !== 'none') ? { field: f, direction: d } : null, prev = self._currentQuery().sort;
			if ((!prev && !next) || (prev && next && prev.field === next.field && prev.direction === next.direction)) return;
			if (next) { self.dom.setAttribute(SORT_FIELD_ATTR, next.field); self.dom.setAttribute(SORT_DIR_ATTR, next.direction); }
			else { self.dom.removeAttribute(SORT_FIELD_ATTR); self.dom.removeAttribute(SORT_DIR_ATTR); }
		});

		const connNamespaces = new Set(['ln-api-connector', 'ln-couchdb-connector', 'ln-websocket-connector', 'ln-connector']);
		const childConn = self.findChildren().connectorEl;
		if (childConn) { const customNs = _connNs(childConn); connNamespaces.add(customNs); addEventListener(self.dom, customNs + ':connected', onConnected); }
		const refreshWithoutStore = () => { const s = self.findChildren().store; if (!s || s.initializationError) self._refreshAll(null, false); };
		connNamespaces.forEach(ns => {
			addEventListener(self.dom, ns + ':fetched', e => self._reconcileServerFetch(e.detail).catch(error => {
				const meta = e.detail?.meta;
				if (meta?.kind) {
					if (!self._currentRead(meta)) return;
					_endFailedRead(meta);
				}
				self._reportError('connector-fetch', error, meta);
			}));
			addEventListener(self.dom, ns + ':created', e => self._reconcileServerMutation('create', e.detail));
			addEventListener(self.dom, ns + ':updated', e => self._reconcileServerMutation('update', e.detail));
			addEventListener(self.dom, ns + ':deleted', e => self._reconcileServerMutation('ack', e.detail));
			addEventListener(self.dom, ns + ':bulk-deleted', e => self._reconcileServerMutation('ack', e.detail));
			addEventListener(self.dom, ns + ':created', refreshWithoutStore);
			addEventListener(self.dom, ns + ':updated', refreshWithoutStore);
			addEventListener(self.dom, ns + ':deleted', refreshWithoutStore);
			addEventListener(self.dom, ns + ':bulk-deleted', refreshWithoutStore);
			addEventListener(self.dom, ns + ':error', e => self._reconcileServerMutation('error', e.detail));
		});
	}

	_component.prototype._onQueueSend = function (d) {
		this.refreshMapper();
		const c = this.findChildren();
		if (!c.connector || !c.queue) return;
		const m = d.meta || {}, ns = _connNs(c.connectorEl), key = d.idempotencyKey || d.entryId;
		const actions = {
			create: () => dispatch(c.connectorEl, ns + ':request-create', { data: d.payload, url: m.action || null, idempotencyKey: key, meta: { entryId: d.entryId, queued: true, op: 'create', tempId: m.tempId } }),
			update: () => dispatch(c.connectorEl, ns + ':request-update', { id: d.targetId, data: d.payload, expected_version: d.expectedVersion, url: m.action || null, idempotencyKey: key, meta: { entryId: d.entryId, queued: true, op: 'update', id: d.targetId } }),
			delete: () => dispatch(c.connectorEl, ns + ':request-delete', { id: d.targetId, idempotencyKey: key, meta: { entryId: d.entryId, queued: true, op: 'delete', id: d.targetId } }),
			'bulk-delete': () => dispatch(c.connectorEl, ns + ':request-bulk-delete', { ids: d.payload?.ids || [], idempotencyKey: key, meta: { entryId: d.entryId, queued: true, op: 'bulk-delete', bulkKey: m.bulkKey } })
		};
		if (actions[d.op]) actions[d.op]();
	};

	_component.prototype._onFormSubmit = function (e) {
		const form = e.target;
		if (e.defaultPrevented) return;
		const scope = form.hasAttribute(SCOPE_ATTR) ? form.getAttribute(SCOPE_ATTR) : null;
		if (scope === null || (scope ? !this._owns(scope) : form.closest('[' + DOM_SELECTOR + ']') !== this.dom)) return;
		const method = resolveFormMethod(form);
		if (method !== 'POST' && method !== 'PUT' && method !== 'PATCH') return;
		e.preventDefault();
		const raw = serializeForm(form);
		delete raw._method; delete raw._token;
		const id = raw.id, v = raw.expected_version, action = form.getAttribute('action') || '', c = this.findChildren();
		delete raw.id; delete raw.expected_version;
		if (method === 'POST') this._fanOutCreate(c, raw, action);
		else this._fanOutUpdate(c, id, raw, v, action);
	};

	function _endFailedRead({ targetEl, kind, offset, queryGen }) {
		if (kind !== 'table' && kind !== 'list' && kind !== 'chart') return;
		if (offset != null) dispatch(targetEl, 'ln-' + kind + ':page-failed', { offset, queryGen });
		dispatch(targetEl, 'ln-' + kind + ':set-loading', { loading: false, queryGen });
	}

	_component.prototype._reconcileServerFetch = async function (d) {
		if (!d) return;
		const meta = d.meta || {}, c = this.findChildren(), raw = d.data;
		if (meta.kind && !this._currentRead(meta)) return;
		this.refreshMapper();
		const fetched = Array.isArray(raw) ? raw : (raw?.data || []);
		if (!Array.isArray(fetched)) return;
		const deleted = Array.isArray(raw?.deleted) ? raw.deleted : [];
		const syncedAt = Array.isArray(raw) ? Math.floor(Date.now() / 1000) : (raw?.synced_at ?? raw?.since ?? Math.floor(Date.now() / 1000));
		const records = fetched.map(r => this.mapper.ingress(r));
		const noStore = !c.store || c.store.initializationError;
		if (noStore && !meta.kind) return;

		if (!meta.kind) return dispatch(c.storeEl, 'ln-data-store:request-apply-sync', {
			records, deletedIds: deleted, syncedAt, meta: { total: d.total, filtered: d.filtered }
		});
		const { targetEl, kind } = meta;
		let response = records;
		if (!noStore) dispatch(c.storeEl, 'ln-data-store:request-apply-query', {
			records, meta: { total: d.total }, respondWith: promise => { response = promise; }
		});
		const dec = await response;
		if (!this._currentRead(meta)) return;
		if (kind === 'table' || kind === 'list' || kind === 'chart') {
			this._deliverRows({ ...meta, offset: d.offset ?? meta.offset }, dec, d.total ?? dec.length, d.filtered ?? dec.length);
		} else if (kind === 'options') {
			const data = noStore ? dec : (await c.store.getAll({})).data;
			if (this._currentRead(meta)) dispatch(targetEl, 'ln-options:set-data', { data });
		} else if (kind === 'stat') {
			dispatch(targetEl, 'ln-stat:set-count', { count: d.filtered ?? d.total ?? records.length });
		}
	};

	_component.prototype._reconcileServerMutation = function (type, d) {
		if (!d) return;
		const c = this.findChildren(), meta = d.meta || {};
		if (type === 'create') {
			if (!d.record) return this._reportError('create-empty-response', new Error('Create response missing record payload'), meta);
			const rec = this.mapper.ingress(d.record);
			(c.storeEl ? this._requestStoreMutation(c, 'update', { id: meta.tempId, data: rec }) : Promise.resolve()).then(() => {
				if (!this._destroyed && meta.queued && c.queue) dispatch(c.queueEl, 'ln-api-queue:resolve-create', { entryId: meta.entryId, oldKey: meta.tempId, newId: rec.id });
			}).catch(err => this._reportError('create-reconcile', err, meta));
		} else if (type === 'update') {
			const rec = d.record ? this.mapper.ingress(d.record) : null;
			(c.storeEl && rec ? this._requestStoreMutation(c, 'update', { id: meta.id, data: rec }) : Promise.resolve()).then(() => {
				if (!this._destroyed && meta.queued && c.queue) dispatch(c.queueEl, 'ln-api-queue:ack', { entryId: meta.entryId });
			}).catch(err => this._reportError('update-reconcile', err, meta));
		} else if (type === 'ack') {
			if (meta.queued && c.queue) dispatch(c.queueEl, 'ln-api-queue:ack', { entryId: meta.entryId });
		} else if (type === 'error') {
			const status = d.status || d.error?.status || 0;
			if (meta.kind) {
				if (!this._currentRead(meta)) return;
				_endFailedRead(meta);
				return this._reportError('connector-error', d.error || d, meta);
			}
			if (meta.queued && c.queue) {
				dispatch(c.queueEl, 'ln-api-queue:nack', { entryId: meta.entryId, reason: (status === 401 || status === 419) ? 'auth' : ((status === 0 || status >= 500) ? 'retry' : 'drop') });
			}
			if (c.storeEl) {
				dispatch(c.storeEl, 'ln-data-store:request-sync-failed', { error: d.error || d, status });
				if (!meta.queued) {
					if (meta.op === 'update' && meta.snapshot) {
						dispatch(c.storeEl, 'ln-data-store:request-update', { id: meta.id, data: meta.snapshot });
					} else if (meta.op === 'create' && meta.tempId) {
						dispatch(c.storeEl, 'ln-data-store:request-delete', { id: meta.tempId });
					} else if (meta.op === 'delete' && meta.snapshot) {
						dispatch(c.storeEl, 'ln-data-store:request-create', { tempId: meta.id, data: meta.snapshot });
					}
				}
			}
			this._reportError('connector-error', d.error || d, meta);
		}
	};

	// ─── Destroy and Cleanup ──────────────────────────────────
	_component.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this._destroyed = true;
		while (this._unsubs?.length) this._unsubs.pop()();
		this._unsubs = this._boundQueries = this._queueQueryRefresh = null;
		this._mutationReceipts.close(new Error('Data coordinator destroyed'));
		this._mutationReceipts = null;
		delete this.dom[DOM_ATTRIBUTE];
	};

	function _syncAttribute(el, attrName) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst) return;
		if (attrName === 'data-ln-data-coordinator-mapper') inst.refreshMapper();
		else if (attrName === SEARCH_ATTR || attrName === FILTERS_ATTR || attrName === SORT_FIELD_ATTR || attrName === SORT_DIR_ATTR) {
			if (attrName === SEARCH_ATTR) {
				const term = el.getAttribute(SEARCH_ATTR) || '';
				if (el.hasAttribute('data-ln-search') && el.getAttribute('data-ln-search') !== term) {
					el.setAttribute('data-ln-search', term);
				}
			}
			inst._queueQueryRefresh();
		}
	}

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, _component, 'ln-data-coordinator', {
		attributes: ATTRIBUTES
	});

	window[DOM_ATTRIBUTE].init = window[DOM_ATTRIBUTE];
})();
