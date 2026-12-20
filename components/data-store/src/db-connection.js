import { checkNeedsUpgrade } from './data-store-model.js';

export const DEFAULT_DB_NAME = 'ashlar_data_store';

// One shared IndexedDB connection. A pending open is reused by every caller;
// a failed open or a closed connection clears the cache so the next get() retries.
export function createDbConnection({ name = DEFAULT_DB_NAME, getIdb, getRequiredStores, metaStore, onBlocked, warn }) {
	const dbName = (typeof name === 'string' && name.trim()) ? name.trim() : DEFAULT_DB_NAME;
	let db = null;
	let pending = null;

	function track(conn) {
		const release = () => {
			if (db !== conn) return; // a stale connection never clears a newer one
			db = null;
			pending = null;
		};
		conn.onversionchange = () => {
			conn.close();
			release();
		};
		conn.onclose = release;
		db = conn;
		pending = null;
	}

	function get() {
		if (db) return Promise.resolve(db);
		if (pending) return pending;

		const idb = getIdb();
		if (!idb) {
			warn('[ashlar-data-store] IndexedDB is not available in this environment');
			return Promise.resolve(null); // not cached -> next call retries
		}

		let probe;
		try {
			probe = idb.open(dbName);
		} catch (err) {
			warn('[ashlar-data-store] IndexedDB open failed');
			return Promise.resolve(null);
		}

		const attempt = new Promise(resolve => {
			const fail = message => {
				if (pending === attempt) pending = null;
				warn(message);
				resolve(null);
			};

			const required = getRequiredStores();
			const requiredNames = Object.keys(required);

			probe.onerror = () => fail('[ashlar-data-store] IndexedDB open failed');

			probe.onsuccess = e => {
				const conn = e.target.result;
				try {
					const existing = Array.from(conn.objectStoreNames);
					const existingRequired = requiredNames.filter(storeName => existing.includes(storeName));

					let existingIndexMap = {};
					if (existingRequired.length > 0) {
						const tx = conn.transaction(existingRequired, 'readonly');
						for (const storeName of existingRequired) {
							existingIndexMap[storeName] = Array.from(tx.objectStore(storeName).indexNames);
						}
					}

					const needsUpgrade = checkNeedsUpgrade(existing, required, existingIndexMap, metaStore);

					if (!needsUpgrade) {
						track(conn);
						return resolve(conn);
					}

					const currentVersion = conn.version;
					conn.close();

					const upgrade = idb.open(dbName, currentVersion + 1);
					let settled = false;
					let blockedTimeout = null;

					upgrade.onblocked = () => {
						warn('[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection');
						onBlocked();
						if (!blockedTimeout) {
							blockedTimeout = setTimeout(() => {
								if (settled) return;
								settled = true;
								fail('[ashlar-data-store] Database upgrade timed out while blocked');
							}, 5000);
						}
					};

					upgrade.onerror = () => {
						if (settled) return;
						if (blockedTimeout) clearTimeout(blockedTimeout);
						settled = true;
						fail('[ashlar-data-store] Database upgrade failed');
					};

					upgrade.onupgradeneeded = e => {
						const upgraded = e.target.result;
						const tx = e.target.transaction;
						if (!upgraded.objectStoreNames.contains(metaStore)) {
							upgraded.createObjectStore(metaStore, { keyPath: 'key' });
						}
						for (const storeName of requiredNames) {
							if (!upgraded.objectStoreNames.contains(storeName)) {
								const store = upgraded.createObjectStore(storeName, { keyPath: 'id' });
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
						const upgraded = e.target.result;
						track(upgraded);
						resolve(upgraded);
					};
				} catch (err) {
					try { if (conn) conn.close(); } catch (_) {}
					fail('[ashlar-data-store] Database upgrade failed');
				}
			};
		});

		pending = attempt;
		return attempt;
	}

	return { get };
}
