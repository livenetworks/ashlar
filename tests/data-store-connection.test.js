import test from 'node:test';
import assert from 'node:assert/strict';
import { indexedDB } from 'fake-indexeddb';

import { createDbConnection, DEFAULT_DB_NAME } from '../components/data-store/src/db-connection.js';

let seq = 0;

function uniqueName() {
	return `ashlar-conn-test-${process.pid}-${++seq}`;
}

function openRaw(name, version) {
	return new Promise((resolve, reject) => {
		const req = version === undefined ? indexedDB.open(name) : indexedDB.open(name, version);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

function deleteDb(name) {
	return new Promise((resolve, reject) => {
		const req = indexedDB.deleteDatabase(name);
		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error);
	});
}

function setup({
	name = uniqueName(),
	stores = { items: { indexes: ['status'] } },
	failFirst = 0,
	idbAvailable = true,
	onBlockedHook = null
} = {}) {
	let opens = 0;
	let failures = failFirst;
	let available = idbAvailable;
	let currentStores = stores;
	const warnings = [];
	const tracked = new Set();
	let blockedCount = 0;

	const spyIdb = {
		open(...args) {
			opens++;
			if (failures-- > 0) {
				const req = {};
				setTimeout(() => {
					if (req.onerror) req.onerror();
				}, 0);
				return req;
			}
			const req = indexedDB.open(...args);
			req.addEventListener?.('success', () => {
				if (req.result) tracked.add(req.result);
			});
			return req;
		}
	};

	const conn = createDbConnection({
		name,
		getIdb: () => (available ? spyIdb : null),
		getRequiredStores: () => currentStores,
		metaStore: '_meta',
		onBlocked: () => {
			blockedCount++;
			if (onBlockedHook) onBlockedHook();
		},
		warn: msg => warnings.push(msg)
	});

	async function cleanup(extraConns = []) {
		for (const c of [...tracked, ...extraConns]) {
			try {
				c.close();
			} catch {
				// already closed
			}
		}
		await deleteDb(name);
	}

	return {
		name,
		conn,
		warnings,
		track: c => tracked.add(c),
		get opens() { return opens; },
		get blockedCount() { return blockedCount; },
		setAvailable: val => { available = val; },
		setStores: val => { currentStores = val; },
		cleanup
	};
}

test('concurrent calls with upgrade share one probe + one upgrade open', async () => {
	const ctx = setup();
	try {
		const results = await Promise.all([
			ctx.conn.get(),
			ctx.conn.get(),
			ctx.conn.get(),
			ctx.conn.get(),
			ctx.conn.get()
		]);

		const db = results[0];
		assert.ok(db, 'expected an IDBDatabase instance');
		for (const r of results) {
			assert.strictEqual(r, db);
		}
		assert.equal(ctx.opens, 2);
		assert.equal(db.version, 2);
		assert.ok(db.objectStoreNames.contains('_meta'));
		assert.ok(db.objectStoreNames.contains('items'));
	} finally {
		await ctx.cleanup();
	}
});

test('concurrent calls with no upgrade needed share a single open', async () => {
	const name = uniqueName();
	const primer = setup({ name });
	let firstDb;
	try {
		firstDb = await primer.conn.get();
		assert.ok(firstDb);
		firstDb.close();

		const second = setup({ name });
		try {
			const results = await Promise.all([
				second.conn.get(),
				second.conn.get(),
				second.conn.get(),
				second.conn.get(),
				second.conn.get()
			]);
			const db = results[0];
			assert.ok(db);
			for (const r of results) {
				assert.strictEqual(r, db);
			}
			assert.equal(second.opens, 1);
		} finally {
			await second.cleanup();
		}
	} finally {
		if (firstDb) {
			try { firstDb.close(); } catch {}
		}
		await deleteDb(name);
	}
});

test('normal reuse returns cached connection without extra opens', async () => {
	const ctx = setup();
	try {
		const db1 = await ctx.conn.get();
		const opensAfterInit = ctx.opens;
		const r1 = await ctx.conn.get();
		const r2 = await ctx.conn.get();
		const r3 = await ctx.conn.get();

		assert.strictEqual(r1, db1);
		assert.strictEqual(r2, db1);
		assert.strictEqual(r3, db1);
		assert.equal(ctx.opens, opensAfterInit);
	} finally {
		await ctx.cleanup();
	}
});

test('failure clears pending cache and allows retry', async () => {
	const ctx = setup({ failFirst: 1 });
	try {
		const first = await ctx.conn.get();
		assert.equal(first, null);
		assert.ok(ctx.warnings.some(w => w.includes('IndexedDB open failed')));

		const second = await ctx.conn.get();
		assert.ok(second);
		assert.equal(ctx.opens, 3); // 1 failed + probe + upgrade
	} finally {
		await ctx.cleanup();
	}
});

test('unavailable indexedDB is not cached and recovers when available', async () => {
	const ctx = setup({ idbAvailable: false });
	try {
		const first = await ctx.conn.get();
		assert.equal(first, null);
		assert.ok(ctx.warnings.some(w => w.includes('not available')));

		ctx.setAvailable(true);
		const second = await ctx.conn.get();
		assert.ok(second);
		assert.equal(ctx.opens, 2);
	} finally {
		await ctx.cleanup();
	}
});

test('onversionchange closes cached connection and next get() reopens', async () => {
	const ctx = setup();
	let raw;
	try {
		const db1 = await ctx.conn.get();
		ctx.track(db1);
		const opensBefore = ctx.opens;

		raw = await openRaw(ctx.name, db1.version + 1);
		raw.close();

		const db2 = await ctx.conn.get();
		ctx.track(db2);
		assert.ok(db2);
		assert.notStrictEqual(db2, db1);
		assert.ok(ctx.opens > opensBefore);
	} finally {
		await ctx.cleanup(raw ? [raw] : []);
	}
});

test('onclose clears cached connection and next get() reopens', async () => {
	const ctx = setup();
	try {
		const db1 = await ctx.conn.get();
		ctx.track(db1);
		const opensBefore = ctx.opens;

		assert.equal(typeof db1.onclose, 'function');
		db1.onclose();
		db1.close();

		const db2 = await ctx.conn.get();
		ctx.track(db2);
		assert.ok(db2);
		assert.notStrictEqual(db2, db1);
		assert.ok(ctx.opens > opensBefore);
	} finally {
		await ctx.cleanup();
	}
});

test('stale onclose guard prevents old connection from clearing newer one', async () => {
	const ctx = setup();
	try {
		const db1 = await ctx.conn.get();
		ctx.track(db1);

		const oldOnClose = db1.onclose;
		oldOnClose();
		db1.close();

		const db2 = await ctx.conn.get();
		ctx.track(db2);
		const opensAfterDb2 = ctx.opens;

		// Fire stale onclose handler from db1 while db2 is active
		oldOnClose();

		const db3 = await ctx.conn.get();
		assert.strictEqual(db3, db2);
		assert.equal(ctx.opens, opensAfterDb2);
	} finally {
		await ctx.cleanup();
	}
});

test('blocked upgrade invokes onBlocked once and resolves once blocker closes', async () => {
	const name = uniqueName();
	const primer = setup({ name, stores: { items: { indexes: ['status'] } } });
	let blocker;
	try {
		const seeded = await primer.conn.get();
		seeded.close();

		// Hold a raw connection with no onversionchange handler so upgrade blocks
		blocker = await openRaw(name);

		let resolveBlocked;
		const blockedSeen = new Promise(resolve => { resolveBlocked = resolve; });

		const upgraded = setup({
			name,
			stores: { items: { indexes: ['status'] }, other: { indexes: [] } },
			onBlockedHook: resolveBlocked
		});

		try {
			const pendingGet = upgraded.conn.get();
			await blockedSeen;
			assert.equal(upgraded.blockedCount, 1);

			blocker.close();
			const db = await pendingGet;
			assert.ok(db);
			assert.ok(db.objectStoreNames.contains('other'));
		} finally {
			await upgraded.cleanup([blocker]);
		}
	} finally {
		if (blocker) {
			try { blocker.close(); } catch {}
		}
		await deleteDb(name);
	}
});

test('connection with explicit name creates that DB and not the default', async () => {
	const customName = uniqueName();
	await deleteDb(DEFAULT_DB_NAME);
	const ctx = setup({ name: customName });
	try {
		const db = await ctx.conn.get();
		assert.ok(db);
		assert.equal(db.name, customName);
		const dbs = await indexedDB.databases();
		assert.ok(dbs.some(d => d.name === customName));
		assert.equal(dbs.some(d => d.name === DEFAULT_DB_NAME), false);
	} finally {
		await ctx.cleanup();
	}
});

test('connection defaults to DEFAULT_DB_NAME when name is omitted or blank', async () => {
	for (const omitted of [undefined, '   ']) {
		await deleteDb(DEFAULT_DB_NAME);
		const warnings = [];
		const conn = createDbConnection({
			name: omitted,
			getIdb: () => indexedDB,
			getRequiredStores: () => ({ items: { indexes: [] } }),
			metaStore: '_meta',
			onBlocked: () => {},
			warn: msg => warnings.push(msg)
		});
		let db;
		try {
			db = await conn.get();
			assert.ok(db);
			assert.equal(db.name, DEFAULT_DB_NAME);
			const dbs = await indexedDB.databases();
			assert.ok(dbs.some(d => d.name === DEFAULT_DB_NAME));
			assert.equal(dbs.some(d => d.name === 'undefined'), false);
			assert.deepEqual(warnings, []);
		} finally {
			if (db) db.close();
			await deleteDb(DEFAULT_DB_NAME);
		}
	}
});

test('synchronous throw during upgrade open resolves null and allows retry', async () => {
	const name = uniqueName();
	let upgradeCalls = 0;
	const warnings = [];
	const tracked = new Set();

	const spyIdb = {
		open(...args) {
			if (args.length === 2) {
				upgradeCalls++;
				if (upgradeCalls === 1) {
					throw new Error('Synthetic sync upgrade failure');
				}
			}
			const req = indexedDB.open(...args);
			req.addEventListener?.('success', () => {
				if (req.result) tracked.add(req.result);
			});
			return req;
		}
	};

	const conn = createDbConnection({
		name,
		getIdb: () => spyIdb,
		getRequiredStores: () => ({ items: { indexes: ['status'] } }),
		metaStore: '_meta',
		onBlocked: () => {},
		warn: msg => warnings.push(msg)
	});

	try {
		const first = await conn.get();
		assert.equal(first, null);
		assert.equal(upgradeCalls, 1);
		assert.ok(warnings.some(w => w.includes('Database upgrade failed')));

		const second = await conn.get();
		assert.ok(second, 'retry after sync upgrade throw should succeed');
		assert.equal(upgradeCalls, 2);
		assert.ok(second.objectStoreNames.contains('items'));
	} finally {
		for (const c of tracked) {
			try { c.close(); } catch {}
		}
		await deleteDb(name);
	}
});
