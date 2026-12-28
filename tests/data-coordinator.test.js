import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { setupAttrObserver } from './_attr-observer-env.js';

import {
	normalizeDataQuery,
	selectDataSource,
	composeQuery
} from '../components/data-coordinator/src/data-read-policy.js';
import { MutationReceipts } from '../components/data-coordinator/src/mutation-receipts.js';

test('normalizeDataQuery extracts canonical query fields from detail payload', () => {
	assert.deepEqual(normalizeDataQuery(null), {
		sort: undefined,
		filters: undefined,
		search: undefined,
		offset: undefined,
		limit: undefined,
		queryGen: undefined
	});

	const detail = {
		table: 'docs',
		sort: { field: 'title', direction: 'asc' },
		filters: { status: ['Approved'] },
		search: 'policy',
		offset: 200,
		limit: 200,
		queryGen: 3
	};

	assert.deepEqual(normalizeDataQuery(detail), {
		sort: { field: 'title', direction: 'asc' },
		filters: { status: ['Approved'] },
		search: 'policy',
		offset: 200,
		limit: 200,
		queryGen: 3
	});
});

test('selectDataSource selects remote, store, or none according to topology and readiness', () => {
	const connector = {};

	// Transport-only topology (no store)
	assert.equal(selectDataSource(null, connector), 'remote');

	// Store with initialization error falls back to remote connector
	assert.equal(selectDataSource({ initializationError: new Error('IDB failed'), canServe: true }, connector), 'remote');

	// Store not yet ready to serve reads falls back to remote connector
	assert.equal(selectDataSource({ initializationError: null, canServe: false }, connector), 'remote');

	// Store with noLocalQuery opts out of local reads and routes to remote connector
	assert.equal(selectDataSource({ initializationError: null, canServe: true, noLocalQuery: true }, connector), 'remote');

	// Ready local store serves reads locally
	assert.equal(selectDataSource({ initializationError: null, canServe: true, noLocalQuery: false }, connector), 'store');

	// Local-only topology (store without connector)
	assert.equal(selectDataSource({ initializationError: null, canServe: false }, null), 'store');

	// Neither available
	assert.equal(selectDataSource(null, null), 'none');
});

test('composeQuery merges view pagination/query with coordinator query without wiping view sort/search when coordinator query is empty', () => {
	const viewQuery = {
		offset: 400,
		limit: 200,
		queryGen: 2,
		sort: { field: 'updated_at', direction: 'desc' },
		search: 'report',
		filters: { department: ['IT'] }
	};
	const emptyCoordQuery = {
		sort: null,
		search: '',
		filters: {}
	};

	// View-level sort/search/filters survive when coordinator attributes are empty
	assert.deepEqual(composeQuery(viewQuery, emptyCoordQuery), {
		offset: 400,
		limit: 200,
		queryGen: 2,
		sort: { field: 'updated_at', direction: 'desc' },
		search: 'report',
		filters: { department: ['IT'] }
	});

	// Coordinator query attributes override/merge with view query when present
	const activeCoordQuery = {
		sort: { field: 'title', direction: 'asc' },
		search: 'security',
		filters: { status: ['Approved'] }
	};
	assert.deepEqual(composeQuery(viewQuery, activeCoordQuery), {
		offset: 400,
		limit: 200,
		queryGen: 2,
		sort: { field: 'title', direction: 'asc' },
		search: 'security',
		filters: { department: ['IT'], status: ['Approved'] }
	});
});

test('MutationReceipts correlates wait, resolve, reject, and close lifecycle', async () => {
	const receipts = new MutationReceipts();

	// Resolve matching requestId
	const p1 = receipts.wait('req-1');
	assert.equal(receipts.resolve({ requestId: 'unknown' }), false);
	assert.equal(receipts.resolve({ requestId: 'req-1', record: { id: 10 } }), true);
	const res1 = await p1;
	assert.deepEqual(res1, { requestId: 'req-1', record: { id: 10 } });

	// Reject matching requestId
	const p2 = receipts.wait('req-2');
	assert.equal(receipts.reject({ requestId: 'req-2', error: new Error('Write conflict') }), true);
	await assert.rejects(p2, /Write conflict/);

	// Close rejects all remaining pending receipts
	const p3 = receipts.wait('req-3');
	receipts.close(new Error('Coordinator destroyed'));
	await assert.rejects(p3, /Coordinator destroyed/);
});

// ─── Coordinator instance ──────────────────────────────

// The source uses bundler-style specifiers that Node does not resolve on its own.
registerHooks({
	resolve(specifier, context, nextResolve) {
		if (specifier === '../../core') return nextResolve('../../core/index.js', context);
		if (specifier === './data-read-policy' || specifier === './mutation-receipts') return nextResolve(specifier + '.js', context);
		return nextResolve(specifier, context);
	}
});

setupAttrObserver();
Object.assign(globalThis.document, { removeEventListener: () => {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null });
await import('../components/data-coordinator/src/data-coordinator.js');

const STORE_SELECTOR = '[data-ashlar-data-store]';
const QUEUE_SELECTOR = '[data-ashlar-api-queue]';
const CONNECTOR_SELECTOR = '[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]';
const flush = () => new Promise(resolve => setImmediate(resolve));

function makeNode(attrs = {}, children = {}) {
	return Object.assign(new EventTarget(), {
		nodeType: 1,
		id: attrs.id || '',
		attributes: Object.keys(attrs).map(name => ({ name })),
		getAttribute: name => (name in attrs ? attrs[name] : null),
		hasAttribute: name => name in attrs,
		matches: selector => selector.slice(1, -1) in attrs,
		querySelector: selector => children[selector] || null,
		querySelectorAll: () => [],
		closest: () => null,
		ownerDocument: globalThis.document
	});
}

function record(target, type) {
	const seen = [];
	target.addEventListener(type, e => seen.push(e.detail));
	return seen;
}

function mount({ attrs = {}, store = {}, storeAttrs = {}, queue = false } = {}) {
	const storeEl = makeNode({ 'data-ashlar-data-store': '', ...storeAttrs });
	storeEl.ashlarDataStore = { ready: Promise.resolve(), hasCache: true, isSyncing: false, initializationError: null, lastSyncedAt: Math.floor(Date.now() / 1000), getById: async id => ({ id }), ...store };
	const connectorEl = makeNode({ 'data-ashlar-api-connector': '' });
	connectorEl.ashlarConnector = {};
	const children = { [STORE_SELECTOR]: storeEl, [CONNECTOR_SELECTOR]: connectorEl };
	const queueEl = queue ? makeNode({ 'data-ashlar-api-queue': '' }) : null;
	if (queueEl) {
		queueEl.ashlarApiQueue = {};
		children[QUEUE_SELECTOR] = queueEl;
	}
	const host = makeNode({ 'data-ashlar-data-coordinator': 'people', ...attrs }, children);
	const forced = record(storeEl, 'ashlar-data-store:request-force-sync');
	window.Ashlar.ashlarDataCoordinator(host);
	return { host, storeEl, connectorEl, queueEl, forced, coordinator: host.ashlarDataCoordinator };
}

window.Ashlar.registerDataMapper('mapped', {
	egress: local => ({ server_name: local.name })
});

async function write(view, action, detail) {
	view.host.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-' + action, { detail }));
	await flush();
}

for (const queue of [false, true]) {
	test(`with a mapper, the store gets the local shape and the ${queue ? 'queue' : 'connector'} gets the egress shape`, async () => {
		const view = mount({ attrs: { 'data-ashlar-data-coordinator-mapper': 'mapped' }, queue });
		const created = record(view.storeEl, 'ashlar-data-store:request-create');
		const updated = record(view.storeEl, 'ashlar-data-store:request-update');
		const sentCreate = queue
			? record(view.queueEl, 'ashlar-api-queue:request-enqueue')
			: record(view.connectorEl, 'ashlar-api-connector:request-create');
		const sentUpdate = queue ? sentCreate : record(view.connectorEl, 'ashlar-api-connector:request-update');
		const field = queue ? 'payload' : 'data';

		await write(view, 'create', { data: { name: 'Ana' } });
		await write(view, 'update', { id: 5, data: { name: 'Bo' } });

		assert.deepEqual(created[0].data, { name: 'Ana' });
		assert.deepEqual(updated[0].data, { name: 'Bo' });
		assert.deepEqual(sentCreate[0][field], { server_name: 'Ana' });
		assert.deepEqual(sentUpdate.at(-1)[field], { server_name: 'Bo' });
		view.coordinator.destroy();
	});
}

const NOW = 1_000_000_000;
const STALE_CASES = [
	['coordinator 0 within the sync second', { 'data-ashlar-data-coordinator-stale': '0' }, {}, 0, 1],
	['coordinator 0 with a server clock ahead', { 'data-ashlar-data-coordinator-stale': '0' }, {}, -5, 1],
	['store 0', {}, { 'data-ashlar-data-store-stale': '0' }, 0, 1],
	['missing, 299s old', {}, {}, 299, 0],
	['missing, 301s old', {}, {}, 301, 1],
	['non-numeric, 299s old', { 'data-ashlar-data-coordinator-stale': 'soon' }, {}, 299, 0],
	['non-numeric, 301s old', { 'data-ashlar-data-coordinator-stale': 'soon' }, {}, 301, 1],
	['never', { 'data-ashlar-data-coordinator-stale': 'never' }, {}, 100000, 0],
	['-1', { 'data-ashlar-data-coordinator-stale': '-1' }, {}, 100000, 0]
];

for (const [name, attrs, storeAttrs, age, expected] of STALE_CASES) {
	test(`initial sync by staleness: ${name}`, async t => {
		t.mock.method(Date, 'now', () => NOW * 1000);
		const view = mount({ attrs, storeAttrs, store: { lastSyncedAt: NOW - age } });
		await flush();
		assert.equal(view.forced.length, expected);
		view.coordinator.destroy();
	});
}

test('no initial sync is requested when the store failed to initialize', async () => {
	const failed = mount({ store: { hasCache: false, lastSyncedAt: null, initializationError: new Error('IDB failed'), ready: Promise.resolve({ ok: false }) } });
	const healthy = mount({ store: { hasCache: false, lastSyncedAt: null } });
	await flush();
	assert.equal(failed.forced.length, 0);
	assert.equal(healthy.forced.length, 1);
	failed.coordinator.destroy();
	healthy.coordinator.destroy();
});
