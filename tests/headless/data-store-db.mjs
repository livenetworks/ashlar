import { readFileSync } from 'node:fs';
import { run, assert } from './_harness.mjs';

const BUNDLE = readFileSync(new URL('../../demo/dist/ashlar.iife.js', import.meta.url), 'utf8').replace(/<\/script/g, '<\\/script');

const PAGE_URL = 'http://localhost/ashlar-store-db-probe.html';
const BLANK_URL = 'http://localhost/ashlar-store-db-blank.html';
const DBS_TO_CLEAN = ['ashlar_data_store', 'app_a', 'app_b', 'app_trim'];

let current = null;

async function serve(page) {
	await page.setRequestInterception(true);
	page.on('request', request => {
		const url = request.url();
		if (url === PAGE_URL) {
			const { markup, before = '', script = '' } = current;
			return request.respond({
				contentType: 'text/html',
				body: '<!doctype html><html lang="en"><body>' + markup
					+ '<script>' + before + '</script><script>' + BUNDLE + '</script><script>' + script + '</script></body></html>'
			});
		}
		if (url === BLANK_URL) {
			return request.respond({ contentType: 'text/html', body: '<!doctype html><title>blank</title>' });
		}
		return request.respond({ status: 204 });
	});
}

async function open(page, { markup, before = '', script = '' }) {
	current = { markup, before, script };
	await page.goto(BLANK_URL, { waitUntil: 'load' });
	await page.evaluate(names => Promise.all(names.map(name => new Promise(resolve => {
		const req = indexedDB.deleteDatabase(name);
		req.onsuccess = req.onerror = req.onblocked = () => resolve();
	}))), DBS_TO_CLEAN);
	await page.goto(PAGE_URL, { waitUntil: 'load' });
}

run('ashlar-data-store: configurable IndexedDB namespace (P1.3)', async ({ page }) => {
	await serve(page);

	const warnings = [];
	page.on('console', msg => {
		if (msg.type() === 'warning' || msg.type() === 'warn') warnings.push(msg.text());
	});

	// 1. Custom namespace isolates from default ashlar_data_store and clearAll() operates on it
	console.log('\n--- Custom DB namespace + clearAll ---');
	warnings.length = 0;
	await open(page, {
		markup: '<ul hidden><li id="docs" data-ashlar-data-store data-ashlar-data-store-db="app_a"><script type="application/json">[{"id":1,"name":"Alpha"}]</script></li></ul>'
	});
	const customResult = await page.evaluate(async () => {
		const el = document.getElementById('docs');
		await el.ashlarDataStore.ready;
		// Wait deterministically for initial seed population to open/commit app_a
		const start = Date.now();
		while (Date.now() - start < 3000) {
			const dbs = (await indexedDB.databases()).map(d => d.name);
			if (dbs.includes('app_a')) break;
			await new Promise(r => setTimeout(r, 15));
		}
		const dbsBefore = (await indexedDB.databases()).map(d => d.name);
		const allBefore = await el.ashlarDataStore.getAll();
		await window.Ashlar.ashlarDataStore.clearAll();
		const allAfter = await el.ashlarDataStore.getAll();
		return { dbsBefore, countBefore: allBefore.total, countAfter: allAfter.total };
	});
	assert(customResult.dbsBefore.includes('app_a'), 'indexedDB.databases() contains "app_a"');
	assert(!customResult.dbsBefore.includes('ashlar_data_store'), 'default "ashlar_data_store" was NOT created');
	assert(customResult.countBefore === 1 && customResult.countAfter === 0, 'clearAll() operates on configured "app_a" DB');
	assert(warnings.length === 0, 'no warnings for valid custom DB name');

	// 2. Whitespace trimming
	console.log('\n--- Trims whitespace around DB name ---');
	warnings.length = 0;
	await open(page, {
		markup: '<div data-ashlar-debug hidden><ul hidden><li id="trimmed" data-ashlar-data-store data-ashlar-data-store-db="  app_trim  "></li></ul></div>'
	});
	const trimDbs = await page.evaluate(async () => {
		await document.getElementById('trimmed').ashlarDataStore.ready;
		return (await indexedDB.databases()).map(d => d.name);
	});
	assert(trimDbs.includes('app_trim'), 'trimmed "app_trim" DB created');
	assert(!trimDbs.includes('  app_trim  '), 'untrimmed name not created');
	assert(warnings.length === 0, 'no warnings when DB name trims cleanly');

	// 3. Conflicting second store warns in dev mode and uses already-open DB
	console.log('\n--- Conflicting second store warns and shares first DB ---');
	warnings.length = 0;
	await open(page, {
		markup: '<div data-ashlar-debug><ul hidden>'
			+ '<li id="s1" data-ashlar-data-store data-ashlar-data-store-db="app_a"></li>'
			+ '<li id="s2" data-ashlar-data-store data-ashlar-data-store-db="app_b"></li>'
			+ '</ul></div>'
	});
	const conflictResult = await page.evaluate(async () => {
		const s1 = document.getElementById('s1').ashlarDataStore;
		const s2 = document.getElementById('s2').ashlarDataStore;
		await Promise.all([s1.ready, s2.ready]);
		const dbs = (await indexedDB.databases()).map(d => d.name);
		const storeNames = await new Promise((resolve, reject) => {
			const req = indexedDB.open('app_a');
			req.onsuccess = () => {
				const names = Array.from(req.result.objectStoreNames);
				req.result.close();
				resolve(names);
			};
			req.onerror = () => reject(req.error);
		});
		return { dbs, storeNames };
	});
	assert(conflictResult.dbs.includes('app_a'), '"app_a" DB opened');
	assert(!conflictResult.dbs.includes('app_b'), 'conflicting "app_b" DB was NOT created');
	assert(conflictResult.storeNames.includes('s1') && conflictResult.storeNames.includes('s2'), 'both stores live in "app_a"');
	assert(warnings.some(w => w.includes('Conflicting data-ashlar-data-store-db="app_b"') && w.includes('using "app_a"')),
		'dev-mode warning emitted for conflicting DB name');

	// 4. Empty / whitespace-only DB attribute warns and falls back to ashlar_data_store
	console.log('\n--- Empty DB attribute warns and falls back to default ---');
	warnings.length = 0;
	await open(page, {
		markup: '<div data-ashlar-debug><ul hidden><li id="empty" data-ashlar-data-store data-ashlar-data-store-db="   "></li></ul></div>'
	});
	const emptyDbs = await page.evaluate(async () => {
		await document.getElementById('empty').ashlarDataStore.ready;
		return (await indexedDB.databases()).map(d => d.name);
	});
	assert(emptyDbs.includes('ashlar_data_store'), 'falls back to "ashlar_data_store" on empty attribute');
	assert(warnings.some(w => w.includes('Empty data-ashlar-data-store-db')), 'dev-mode warning emitted for empty DB name');

	// 5. ashlar-data-store:blocked event detail.db reports configured DB name
	console.log('\n--- ashlar-data-store:blocked reports configured db name ---');
	warnings.length = 0;
	await open(page, {
		markup: '<div id="mount"></div>',
		before: `
			window.__blockedEvents = [];
			document.addEventListener('ashlar-data-store:blocked', e => window.__blockedEvents.push(e.detail));
		`
	});
	await page.evaluate(async () => {
		const blocker = await new Promise((resolve, reject) => {
			const req = indexedDB.open('app_a', 1);
			req.onupgradeneeded = () => {};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => reject(req.error);
		});
		const mount = document.getElementById('mount');
		mount.innerHTML = '<ul hidden><li id="blocked-store" data-ashlar-data-store data-ashlar-data-store-db="app_a"></li></ul>';
		const start = Date.now();
		while (window.__blockedEvents.length === 0 && Date.now() - start < 3000) {
			await new Promise(r => setTimeout(r, 15));
		}
		blocker.close();
		await document.getElementById('blocked-store').ashlarDataStore.ready;
	});
	const blockedEvents = await page.evaluate(() => window.__blockedEvents);
	assert(blockedEvents.length >= 1 && blockedEvents[0].db === 'app_a', 'blocked event detail reports db: "app_a"');
});
