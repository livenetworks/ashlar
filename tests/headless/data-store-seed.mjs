import { run, assert, sleep } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

const SEED = [{ id: 1, name: 'one', price: 10 }, { id: 2, name: 'two', price: 20 }, { id: 3, name: 'three', price: 30 }];
const PROBE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const json = value => JSON.stringify(value);
const copy = records => records.map(record => ({ ...record }));
const named = id => ({ id, name: 'n' + id, price: id * 10 });

const store = (id, seed) => '<ul hidden><li id="' + id + '" data-ashlar-data-store>'
	+ (seed === undefined ? '' : '<script type="application/json">' + seed + '</script>') + '</li></ul>';

// Reads asked in the same task as the construction: the seed is not in IndexedDB yet.
const early = (id, extra = '') => "document.addEventListener('DOMContentLoaded', () => {"
	+ "window.__early = storeOf('" + id + "') ? reads('" + id + "', " + json(PROBE) + ") : Promise.resolve({ error: 'store not constructed' });"
	+ extra + '});';

const expectation = (records, probe = PROBE) => ({
	names: records.map(r => r.name).sort(),
	count: records.length,
	byId: Object.fromEntries(probe.map(id => [id, (records.find(r => r.id === id) || { name: null }).name])),
	sum: records.reduce((total, r) => total + r.price, 0)
});

const wait = (page, name, n) => page.evaluate((nm, count) => until(() => logged(nm) >= count), name, n);

async function agrees(page, id, records, label) {
	const seen = await page.evaluate((i, probe) => reads(i, probe), id, PROBE);
	assert(json(seen) === json(expectation(records)), label + ': getAll, count, getById and aggregate agree with the model ' + json(seen));
}

async function inIndexedDb(page, id, records, label) {
	const stored = await page.evaluate(i => raw(i), id);
	assert(json(stored.map(r => r.name).sort()) === json(records.map(r => r.name).sort()), label + ': IndexedDB holds the same records');
}

run('ashlar-data-store: reads and writes on seeded and unseeded stores (real component)', async ({ page }) => {
	await serve(page);
	const failures = [];

	async function section(title, fn) {
		console.log('\n--- ' + title + ' ---');
		try { await fn(); } catch (err) { failures.push(title + ': ' + err.message); console.error('  x Section failed: ' + title); }
	}

	await section('Unseeded store: reads follow writes', async () => {
		await open(page, { markup: store('u') });
		await page.evaluate(() => storeOf('u').ready);
		await page.evaluate(() => { for (const id of [1, 2, 3]) write('u', 'create', { tempId: id, data: { name: ['', 'one', 'two', 'three'][id], price: id * 10 } }); });
		let records = copy(SEED);
		await wait(page, 'created', 3);
		await agrees(page, 'u', records, 'after three creates');
		await page.evaluate(() => write('u', 'update', { id: 2, data: { price: 25 } }));
		records[1].price = 25;
		await wait(page, 'updated', 1);
		await agrees(page, 'u', records, 'after update');
		await page.evaluate(() => write('u', 'delete', { id: 1 }));
		records = records.filter(r => r.id !== 1);
		await wait(page, 'deleted', 1);
		await agrees(page, 'u', records, 'after delete');
		await inIndexedDb(page, 'u', records, 'unseeded');
	});

	await section('Seeded store: a write in the same task as the construction', async () => {
		const script = early('s', "write('s', 'create', { tempId: 4, data: { name: 'four', price: 40 } });"
			+ "window.__coerced = storeOf('s').getById('3').then(r => r && r.name);");
		await open(page, { markup: store('s', json(SEED)), script });
		const first = await page.evaluate(() => window.__early);
		assert(json(first) === json(expectation(SEED)), 'before the seed is stored, the four reads answer from the seed ' + json(first));
		assert(await page.evaluate(() => window.__coerced) === 'three', "getById('3') finds the record with id 3 in the seed");
		await wait(page, 'created', 1);
		let records = [...copy(SEED), { id: 4, name: 'four', price: 40 }];
		await agrees(page, 's', records, 'after the early create');
		await inIndexedDb(page, 's', records, 'seeded, after the early create');
		assert(await page.evaluate(() => storeOf('s').getById('3').then(r => r && r.name)) === 'three', "getById('3') still finds it once IndexedDB answers");

		await page.evaluate(() => { for (let id = 5; id <= 9; id++) write('s', 'create', { tempId: id, data: { name: 'n' + id, price: id * 10 } }); });
		records.push(...[5, 6, 7, 8, 9].map(named));
		await wait(page, 'created', 6);
		await agrees(page, 's', records, 'after five more creates');
		await page.evaluate(() => write('s', 'update', { id: 1, data: { price: 11 } }));
		records[0].price = 11;
		await wait(page, 'updated', 1);
		await agrees(page, 's', records, 'after update');
		await page.evaluate(() => write('s', 'delete', { id: 2 }));
		records = records.filter(r => r.id !== 2);
		await wait(page, 'deleted', 1);
		await agrees(page, 's', records, 'after delete');
		await inIndexedDb(page, 's', records, 'seeded, at the end');
	});

	await section('Seeded store: string and number keys', async () => {
		const seed = json([{ id: 'a', name: 'a', price: 1 }, { id: '7', name: 'seven', price: 7 }]);
		const names = "Promise.all([storeOf('k').getById(7), storeOf('k').getById('a'), storeOf('k').getById('zzz')]).then(r => r.map(x => x && x.name))";
		await open(page, { markup: store('k', seed), script: "document.addEventListener('DOMContentLoaded', () => { window.__keys = " + names + '; });' });
		assert(json(await page.evaluate(() => window.__keys)) === json(['seven', 'a', null]), 'from the seed: number 7 finds "7", "a" finds "a", unknown finds nothing');
		await page.evaluate(() => until(async () => (await raw('k')).length === 2));
		assert(json(await page.evaluate(n => eval(n), names)) === json(['seven', 'a', null]), 'from IndexedDB: the same answers');
	});

	await section('Typed deletes remove only the resolved key, including sync tombstones', async () => {
		await open(page, { markup: store('typed', '[]') });
		const left = await page.evaluate(async () => {
			const s = storeOf('typed');
			const results = [];
			for (const kind of ['delete', 'bulk-delete', 'sync']) {
				for (const id of [7, '7']) {
					await s.applySync([{ id: 7 }, { id: '7' }], [], 1);
					const remove = () => {
						if (kind === 'sync') return s.applySync([], [id], 2);
						write('typed', kind, { id, ids: [id] });
						return s.settled;
					};
					await remove();
					results.push((await raw('typed')).map(r => r.id));
					await remove();
					results.push((await raw('typed')).length);
				}
			}
			return results;
		});
		assert(json(left) === json(Array(3).fill([['7'], 0, [7], 0]).flat()), 'exact match wins, second deletion falls back to the remaining type');
	});

	await section('Seed pagination is stable across the IndexedDB handoff', async () => {
		const seed = json([{ id: 3 }, { id: 1 }, { id: 2 }, { id: 1, name: 'last' }]);
		const script = "document.addEventListener('DOMContentLoaded', () => { window.__first = storeOf('p').getAll({ limit: 1 }); });";
		await open(page, { markup: store('p', seed), script });
		const pages = await page.evaluate(async () => {
			const s = storeOf('p');
			await until(async () => (await raw('p')).length === 3);
			return [await __first, await s.getAll({ limit: 1 }), s.totalCount];
		});
		assert(json(pages[0]) === json(pages[1]) && pages[0].data[0].name === 'last' && pages[2] === 3, 'same first record and unique-key count');
	});

	await section('Empty seed is a valid seed', async () => {
		await open(page, { markup: store('e', '[]'), script: early('e') });
		assert(json(await page.evaluate(() => window.__early)) === json(expectation([])), 'an empty seed reads as empty');
		await wait(page, 'ready', 1);
		assert(await page.evaluate(() => __log.find(l => l.name === 'ready').source) === 'seed', 'ready reports source "seed"');
		await page.evaluate(() => write('e', 'create', { tempId: 1, data: { name: 'one', price: 10 } }));
		await wait(page, 'created', 1);
		await agrees(page, 'e', [SEED[0]], 'after the first create');
		await inIndexedDb(page, 'e', [SEED[0]], 'empty seed');
	});

	await section('Malformed seed: the store starts unseeded', async () => {
		await open(page, { markup: store('m1', 'not json') + store('m2', '{"a": 1}') });
		await page.evaluate(() => Promise.all([storeOf('m1').ready, storeOf('m2').ready]));
		assert(await page.evaluate(() => logged('ready')) === 0, 'no ready event with source "seed"');
		assert(await page.evaluate(() => !storeOf('m1').hasCache && !storeOf('m2').hasCache), 'neither store claims a cache');
		await page.evaluate(() => write('m1', 'create', { tempId: 1, data: { name: 'one', price: 10 } }));
		await wait(page, 'created', 1);
		await agrees(page, 'm1', [SEED[0]], 'after create');
		await inIndexedDb(page, 'm1', [SEED[0]], 'malformed seed');
	});

	await section('Seed cannot be stored: IndexedDB refuses', async () => {
		const before = "window.__clear = IDBObjectStore.prototype.clear; IDBObjectStore.prototype.clear = function () { throw new DOMException('refused', 'QuotaExceededError'); };";
		await open(page, { markup: store('f', json(SEED)), before, script: early('f') });
		await sleep(300);
		await agrees(page, 'f', SEED, 'the seed keeps answering');
		await page.evaluate(() => write('f', 'create', { tempId: 4, data: { name: 'four', price: 40 } }));
		await wait(page, 'mutation-error', 1);
		assert(await page.evaluate(() => logged('created')) === 0, 'the refused write reports no created event');
		await agrees(page, 'f', SEED, 'after the refused write');
		assert(await page.evaluate(() => storeOf('f').totalCount) === 3, 'totalCount is not zeroed');
		const result = await page.evaluate(() => storeOf('f').applySync([{ id: 9, name: 'nine', price: 90 }], [], 1, {}));
		assert(result.ok === false, 'applySync is refused: { ok: false }');
		await wait(page, 'sync-error', 1);
		await agrees(page, 'f', SEED, 'after the refused sync');
		const queried = await page.evaluate(() => storeOf('f').applyQuery([{ id: 99, name: 'x', price: 1 }]));
		assert(queried.length === 1 && queried[0].name === 'x', 'applyQuery still returns the fetched records');
		assert(await page.evaluate(async () => storeOf('f').totalCount === 3 && (await raw('f')).length === 0), 'applyQuery preserves the seed total and leaves storage alone');
		await page.evaluate(() => { IDBObjectStore.prototype.clear = window.__clear; return window.Ashlar.ashlarDataStore.clearAll(); });
		await agrees(page, 'f', [], 'clearAll discards the seed');
		await page.evaluate(() => write('f', 'create', { tempId: 1, data: { name: 'one', price: 10 } }));
		await wait(page, 'created', 1);
		await agrees(page, 'f', [SEED[0]], 'writes work again after clearAll');
	});

	await section('Seed cannot be stored: no IndexedDB', async () => {
		const before = "Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true });";
		await open(page, { markup: store('n', json(SEED)), before, script: early('n') });
		await sleep(300);
		await agrees(page, 'n', SEED, 'the seed keeps answering');
		await page.evaluate(() => write('n', 'create', { tempId: 4, data: { name: 'four', price: 40 } }));
		await wait(page, 'mutation-error', 1);
		assert(await page.evaluate(() => logged('created')) === 0, 'the refused write reports no created event');
		assert(await page.evaluate(() => storeOf('n').totalCount) === 3, 'totalCount is not zeroed');
		assert((await page.evaluate(() => storeOf('n').applySync([], [], 1, {}))).ok === false, 'applySync is refused');
	});

	await section('fullReload on a seeded store', async () => {
		const script = "document.addEventListener('DOMContentLoaded', () => { window.__reload = storeOf('r').fullReload(); });";
		await open(page, { markup: store('r', json(SEED)) + store('r2', json(SEED)), script });
		await page.evaluate(() => window.__reload);
		await agrees(page, 'r', [], 'fullReload while the seed is being stored');
		await sleep(300);
		await inIndexedDb(page, 'r', [], 'the seed did not land after the clear');
		assert(await page.evaluate(() => logged('request-remote-sync')) === 1, 'one remote sync was requested');
		await page.evaluate(() => until(async () => (await raw('r2')).length === 3));
		await page.evaluate(() => storeOf('r2').fullReload());
		await agrees(page, 'r2', [], 'fullReload after the seed was stored');
		await inIndexedDb(page, 'r2', [], 'second store');
	});

	await section('clearAll on a seeded store', async () => {
		await open(page, { markup: store('c', json(SEED)), script: "document.addEventListener('DOMContentLoaded', () => { window.__clearAll = window.Ashlar.ashlarDataStore.clearAll(); });" });
		await page.evaluate(() => window.__clearAll);
		await agrees(page, 'c', [], 'clearAll while the seed is being stored');
		assert(await page.evaluate(() => storeOf('c').isInitialized && __log.length === 0), 'clearAll cancels pending seed ready timer and keeps store initialized');
		await sleep(300);
		await inIndexedDb(page, 'c', [], 'the seed did not land after the clear');
		await page.evaluate(() => write('c', 'create', { tempId: 1, data: { name: 'one', price: 10 } }));
		await wait(page, 'created', 1);
		await agrees(page, 'c', [SEED[0]], 'a write after clearAll');
	});

	await section('Failed seed put rolls back clear and metadata', async () => {
		await open(page, { markup: store('replace', json(SEED)) });
		const retained = await page.evaluate(async () => {
			const el = document.getElementById('replace');
			await until(async () => (await raw('replace')).length === 3);
			el.ashlarDataStore.destroy();
			const template = el.cloneNode(true);
			template.querySelector('script').textContent = '[{"id":4},{"id":5}]';
			const put = IDBObjectStore.prototype.put;
			IDBObjectStore.prototype.put = function (record) {
				if (this.name === 'replace' && record.id === 5) throw new DOMException('refused', 'DataError');
				return put.apply(this, arguments);
			};
			el.replaceWith(template);
			await until(() => template.ashlarDataStore);
			write('replace', 'create', { tempId: 6 });
			await template.ashlarDataStore.settled;
			IDBObjectStore.prototype.put = put;
			return [(await raw('replace')).map(r => r.id), (await raw('_meta')).find(r => r.key === 'replace').record_count];
		});
		assert(json(retained) === '[[1,2,3],3]', 'the previous snapshot and its count survived');
	});

	for (const reset of ['fullReload', 'clearAll']) {
		await section(reset + ' orders writes on both sides of the reset', async () => {
			await open(page, { markup: store('fifo', json(SEED)) + store('peer', '[]') });
			const result = await page.evaluate(async reset => {
				const s = storeOf('fifo'), peer = storeOf('peer');
				for (let id = 4; id <= 8; id++) write('fifo', 'create', { tempId: id });
				const query = s.applyQuery([{ id: 9 }]);
				const sync = s.applySync([{ id: 10 }], [], 12);
				write('peer', 'create', { tempId: 1 });
				const cleared = reset === 'fullReload' ? s.fullReload() : window.Ashlar.ashlarDataStore.clearAll();
				write('fifo', 'create', { tempId: 11 });
				write('peer', 'create', { tempId: 2 });
				await Promise.all([query, sync, cleared, s.settled, peer.settled]);
				return [(await raw('fifo')).map(r => r.id), s.totalCount, (await raw('peer')).map(r => r.id)];
			}, reset);
			assert(json(result) === json([[11], 1, reset === 'fullReload' ? [1, 2] : [2]]), 'only subsequent writes survive in each cleared store');
		});
	}

	await section('Destroy during population', async () => {
		await open(page, { markup: store('d', json(SEED)), script: "document.addEventListener('DOMContentLoaded', () => { write('d', 'create', { tempId: 9 }); storeOf('d').fullReload(); storeOf('d').destroy(); });" });
		await sleep(500);
		assert(await page.evaluate(async () => __log.length === 0 && (await raw('d')).length === 0), 'no late writes or events after destroy');
		assert(json(await page.evaluate(() => window.__unhandled)) === '[]', 'no unhandled rejection after destroy');
	});

	await section('Connected consumers receive current data', async () => {
		const markup = '<ul id="cm" data-ashlar-data-coordinator="cs" hidden><li id="cs-store" data-ashlar-data-store><script type="application/json">' + json(SEED) + '</script></li></ul>'
			+ '<section data-ashlar-list="cl" data-ashlar-list-source="cs"><ul data-ashlar-list-body></ul><template data-ashlar-template="cl-row"><li data-ashlar-item><span data-ashlar-field="name"></span></li></template></section>'
			+ '<select data-ashlar-options="cs" data-ashlar-options-value="id" data-ashlar-options-label="name"><option value="">choose</option></select>'
			+ '<strong data-ashlar-stat="cs"></strong>'
			+ '<section data-ashlar-table="ct" data-ashlar-table-source="cs"><table><thead><tr><th data-ashlar-table-col="name">Name</th></tr></thead><tbody data-ashlar-table-body></tbody></table>'
			+ '<template data-ashlar-template="ct-row"><tr data-ashlar-table-row><td>{{ name }}</td></tr></template></section>';
		const script = "window.__last = {};"
			+ "for (const type of ['ashlar-list:set-data', 'ashlar-table:set-data', 'ashlar-options:set-data', 'ashlar-stat:set-count']) document.addEventListener(type, e => { window.__last[type] = e.detail; }, true);"
			+ "window.ask = (action, detail) => document.getElementById('cm').dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-' + action, { bubbles: true, detail }));";
		await open(page, { markup, script });

		async function show(names, label) {
			const sorted = names.slice().sort().join();
			const ok = await page.evaluate((expected, count) => until(() => {
				const list = d => d && d.data ? d.data.map(r => r.name).sort().join() : null;
				const last = window.__last;
				return ['ashlar-list:set-data', 'ashlar-table:set-data', 'ashlar-options:set-data'].every(type => list(last[type]) === expected)
					&& last['ashlar-stat:set-count'] && last['ashlar-stat:set-count'].count === count;
			}), sorted, names.length).then(() => true, () => false);
			assert(ok, label + ': list, table, options and counter show ' + names.join(', '));
		}

		await show(['one', 'two', 'three'], 'from the seed');
		await page.evaluate(() => ask('create', { data: { name: 'four', price: 40 } }));
		await show(['one', 'two', 'three', 'four'], 'after create');
		await page.evaluate(() => ask('update', { id: 1, data: { name: 'uno' } }));
		await show(['uno', 'two', 'three', 'four'], 'after update');
		await page.evaluate(() => ask('delete', { id: 2 }));
		await show(['uno', 'three', 'four'], 'after delete');
	});

	if (failures.length) throw new Error(failures.length + ' section(s) failed:\n  - ' + failures.join('\n  - '));
});
