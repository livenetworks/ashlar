import { readFileSync } from 'node:fs';

// The real library on a plain http origin (IndexedDB needs one), answered from memory.
const BUNDLE = readFileSync(new URL('../../demo/dist/ashlar.iife.js', import.meta.url), 'utf8').replace(/<\/script/g, '<\\/script');

const PAGE_URL = 'http://localhost/ashlar-store-probe.html';
const BLANK_URL = 'http://localhost/ashlar-store-blank.html';

// Page-side helpers. No template literals inside: this is a plain string.
const HELPERS = `
window.__log = [];
window.__unhandled = [];
window.addEventListener('unhandledrejection', e => window.__unhandled.push(String(e.reason)));
['ready', 'created', 'updated', 'deleted', 'mutation-error', 'sync-error', 'request-remote-sync'].forEach(name => {
	document.addEventListener('ashlar-data-store:' + name, e => window.__log.push({ name, store: e.target.id, source: e.detail && e.detail.source }));
});
window.logged = name => window.__log.filter(entry => entry.name === name).length;
window.storeOf = id => document.getElementById(id).ashlarDataStore;
window.write = (id, action, detail) => document.getElementById(id).dispatchEvent(new CustomEvent('ashlar-data-store:request-' + action, { detail }));
window.until = async (test, ms = 5000) => {
	const start = Date.now();
	while (!(await test())) {
		if (Date.now() - start > ms) throw new Error('until: timed out');
		await new Promise(resolve => setTimeout(resolve, 10));
	}
};
// Everything in IndexedDB, bypassing the component.
window.raw = name => new Promise((resolve, reject) => {
	const open = indexedDB.open('ashlar_data_store');
	open.onerror = () => reject(open.error);
	open.onsuccess = () => {
		const db = open.result;
		// The component adds its store by upgrading the database; until then there is nothing stored.
		if (!db.objectStoreNames.contains(name)) { db.close(); return resolve([]); }
		const request = db.transaction(name, 'readonly').objectStore(name).getAll();
		request.onsuccess = () => { db.close(); resolve(request.result); };
		request.onerror = () => { db.close(); reject(request.error); };
	};
});
// What the four reads answer. getById is asked for every id in probe.
window.reads = async (id, probe) => {
	const store = storeOf(id);
	const all = (await store.getAll()).data;
	const byId = {};
	for (const key of probe) {
		const record = await store.getById(key);
		byId[key] = record && record.name;
	}
	return { names: all.map(r => r.name).sort(), count: await store.count(), byId, sum: await store.aggregate('price', 'sum') };
};
`;

let current = null;

// Call once per page.
export async function serve(page) {
	await page.setRequestInterception(true);
	page.on('request', request => {
		const url = request.url();
		if (url === PAGE_URL) {
			const { markup, before, script } = current;
			return request.respond({
				contentType: 'text/html',
				body: '<!doctype html><html lang="en"><body>' + markup
					+ '<script>' + before + HELPERS + '</script><script>' + BUNDLE + '</script><script>' + script + '</script></body></html>'
			});
		}
		if (url === BLANK_URL) return request.respond({ contentType: 'text/html', body: '<!doctype html><title>blank</title>' });
		return request.respond({ status: 204 });
	});
}

// Loads a fresh page on an empty database. `before` runs before the library, `script` right after it
// (before DOMContentLoaded, so a DOMContentLoaded listener registered there runs after the components start).
export async function open(page, { markup, before = '', script = '' }) {
	current = { markup, before, script };
	await page.goto(BLANK_URL, { waitUntil: 'load' });
	await page.evaluate(() => new Promise(resolve => {
		const request = indexedDB.deleteDatabase('ashlar_data_store');
		request.onsuccess = request.onerror = request.onblocked = () => resolve();
	}));
	await page.goto(PAGE_URL, { waitUntil: 'load' });
}
