import { run, assert } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

const json = value => JSON.stringify(value);
const canon = value => json(Object.fromEntries(Object.entries(value).sort()));
const ONE = { 'v-list': 1, 'v-table': 1, 'v-options': 1, 'v-stat': 1 };
const NONE = { 'v-list': 0, 'v-table': 0, 'v-options': 0, 'v-stat': 0 };

const LATE = '<section id="v-late" data-ashlar-list="late" data-ashlar-list-source="cs"><ul data-ashlar-list-body></ul>'
	+ '<template data-ashlar-template="late-row"><li data-ashlar-item><span data-ashlar-field="name"></span></li></template></section>';

const markup = '<ul id="cm" data-ashlar-data-coordinator="cs" hidden><li id="cm-store" data-ashlar-data-store></li></ul>'
	+ '<section id="v-list" data-ashlar-list="cl" data-ashlar-list-source="cs"><ul data-ashlar-list-body></ul><template data-ashlar-template="cl-row"><li data-ashlar-item><span data-ashlar-field="name"></span></li></template></section>'
	+ '<select id="v-options" data-ashlar-options="cs" data-ashlar-options-value="id" data-ashlar-options-label="name"><option value="">choose</option></select>'
	+ '<strong id="v-stat" data-ashlar-stat="cs"></strong>'
	+ '<section id="v-table" data-ashlar-table="ct" data-ashlar-table-source="cs"><table><thead><tr><th data-ashlar-table-col="name">Name</th></tr></thead><tbody data-ashlar-table-body></tbody></table>'
	+ '<template data-ashlar-template="ct-row"><tr data-ashlar-table-row><td>{{ name }}</td></tr></template></section>';

// Page side: counts what each view receives, and measures one block of requests.
const script = `
window.__late = ${json(LATE)};
window.__seen = {};
window.__last = {};
for (const type of ['ashlar-list:set-data', 'ashlar-table:set-data', 'ashlar-options:set-data', 'ashlar-stat:set-count']) {
	document.addEventListener(type, e => {
		const id = e.target.id;
		window.__seen[id] = (window.__seen[id] || 0) + 1;
		window.__last[id] = e.detail;
	}, true);
}
window.ask = (action, detail) => document.getElementById('cm').dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-' + action, { bubbles: true, detail }));
window.landed = () => ['created', 'updated', 'deleted', 'mutation-error'].reduce((total, name) => total + logged(name), 0);
window.quiet = async () => {
	let before;
	do {
		before = JSON.stringify(window.__seen);
		await new Promise(resolve => setTimeout(resolve, 150));
	} while (before !== JSON.stringify(window.__seen));
};
// Runs act(), waits for 'expected' store answers and for the views to go quiet, returns deliveries per view.
window.measure = async (expected, act) => {
	const before = { ...window.__seen };
	const mark = landed();
	await act();
	await until(() => landed() >= mark + expected);
	await quiet();
	return Object.fromEntries([...new Set(['v-list', 'v-table', 'v-options', 'v-stat', ...Object.keys(window.__seen)])].map(id => [id, (window.__seen[id] || 0) - (before[id] || 0)]));
};
`;

const created = (name, status = 'open') => ({ data: { name, status } });

run('ashlar-data-coordinator: a block of store writes is delivered once (real components)', async ({ page }) => {
	await serve(page);
	const failures = [];

	async function section(title, fn) {
		console.log('\n--- ' + title + ' ---');
		try { await fn(); } catch (err) { failures.push(title + ': ' + err.message); console.error('  x Section failed: ' + title); }
	}

	// Fresh page; `count` records r1..rN written straight to the store; the views are quiet afterwards.
	async function fresh(count) {
		await open(page, { markup, script });
		await page.evaluate(() => storeOf('cm-store').ready);
		await page.evaluate(n => measure(n, () => {
			for (let i = 1; i <= n; i++) write('cm-store', 'create', { tempId: 'r' + i, data: { name: 'r' + i, status: 'open' } });
		}), count);
	}

	const block = (expected, body) => page.evaluate(`measure(${expected}, () => { ${body} })`);

	async function deliveredOnce(seen, label) {
		assert(canon(seen) === canon(ONE), label + ': every view got exactly 1 delivery ' + json(seen));
	}

	// The store, the list, the table, the options and the counter all show `names`.
	async function viewsShow(names, label) {
		const expected = names.slice().sort().join();
		const ok = await page.evaluate((exp, count) => until(async () => {
			const stored = (await storeOf('cm-store').getAll()).data.map(r => r.name).sort().join();
			const shown = id => { const d = __last[id]; return d && d.data ? d.data.map(r => r.name).sort().join() : null; };
			return stored === exp && ['v-list', 'v-table', 'v-options'].every(id => shown(id) === exp)
				&& __last['v-stat'] && __last['v-stat'].count === count;
		}), expected, names.length).then(() => true, () => false);
		assert(ok, label + ': store and views show [' + names.join(', ') + ']');
	}

	await section('One write', async () => {
		await fresh(0);
		await deliveredOnce(await block(1, "ask('create', " + json(created('solo')) + ');'), 'one create');
		await viewsShow(['solo'], 'one create');
	});

	await section('Ten synchronous creates', async () => {
		await fresh(0);
		await deliveredOnce(await block(10, "for (let i = 0; i < 10; i++) ask('create', { data: { name: 'c' + i, status: 'open' } });"), 'ten creates');
		await viewsShow(Array.from({ length: 10 }, (_, i) => 'c' + i), 'ten creates');
	});

	await section('Ten synchronous updates of different records', async () => {
		await fresh(10);
		await deliveredOnce(await block(10, "for (let i = 1; i <= 10; i++) ask('update', { id: 'r' + i, data: { name: 'u' + i } });"), 'ten updates');
		await viewsShow(Array.from({ length: 10 }, (_, i) => 'u' + (i + 1)), 'ten updates');
	});

	await section('Ten updates of the same record', async () => {
		await fresh(1);
		await deliveredOnce(await block(10, "for (let i = 1; i <= 10; i++) ask('update', { id: 'r1', data: { name: 'u' + i } });"), 'same record');
		await viewsShow(['u10'], 'same record');
	});

	await section('Create then update', async () => {
		await fresh(0);
		await deliveredOnce(await block(2, "write('cm-store', 'create', { tempId: 'e1', data: { name: 'e1', status: 'open' } }); ask('update', { id: 'e1', data: { name: 'e1b' } });"), 'create then update');
		await viewsShow(['e1b'], 'create then update');
	});

	await section('Create then delete', async () => {
		await fresh(0);
		await deliveredOnce(await block(2, "write('cm-store', 'create', { tempId: 'e2', data: { name: 'e2', status: 'open' } }); ask('delete', { id: 'e2' });"), 'create then delete');
		await viewsShow([], 'create then delete');
	});

	await section('Writes from two sources in one block', async () => {
		await fresh(2);
		await deliveredOnce(await block(6, "for (let i = 0; i < 3; i++) { ask('create', { data: { name: 'a' + i, status: 'open' } }); write('cm-store', 'create', { tempId: 'w' + i, data: { name: 'w' + i, status: 'open' } }); }"), 'two sources');
		await viewsShow(['r1', 'r2', 'a0', 'a1', 'a2', 'w0', 'w1', 'w2'], 'two sources');
	});

	await section('A failing write in the middle', async () => {
		await fresh(0);
		await deliveredOnce(await block(4, "ask('create', { data: { name: 'a', status: 'open' } }); ask('create', { data: { name: 'b', status: 'open' } }); ask('update', { id: 'missing', data: { name: 'x' } }); ask('create', { data: { name: 'c', status: 'open' } });"), 'failure in the middle');
		assert(await page.evaluate(() => logged('mutation-error')) === 1, 'exactly one mutation-error');
		await viewsShow(['a', 'b', 'c'], 'failure in the middle');
	});

	await section('A failing write at the end', async () => {
		await fresh(0);
		await deliveredOnce(await block(3, "ask('create', { data: { name: 'a', status: 'open' } }); ask('create', { data: { name: 'b', status: 'open' } }); ask('update', { id: 'missing', data: { name: 'x' } });"), 'failure at the end');
		assert(await page.evaluate(() => logged('mutation-error')) === 1, 'exactly one mutation-error');
		await viewsShow(['a', 'b'], 'failure at the end');
	});

	await section('Only a failing write delivers nothing', async () => {
		await fresh(1);
		const seen = await block(1, "ask('update', { id: 'missing', data: { name: 'x' } });");
		assert(canon(seen) === canon(NONE), 'no delivery ' + json(seen));
		assert(await page.evaluate(() => logged('mutation-error')) === 1, 'one mutation-error');
		await viewsShow(['r1'], 'only a failing write');
	});

	await section('A second block after the first delivery', async () => {
		await fresh(0);
		await deliveredOnce(await block(3, "for (let i = 0; i < 3; i++) ask('create', { data: { name: 'first' + i, status: 'open' } });"), 'first block');
		await deliveredOnce(await block(3, "for (let i = 0; i < 3; i++) ask('create', { data: { name: 'second' + i, status: 'open' } });"), 'second block');
		await viewsShow(['first0', 'first1', 'first2', 'second0', 'second1', 'second2'], 'two blocks');
	});

	await section('A view added and a view removed while a delivery is pending', async () => {
		await fresh(0);
		const seen = await page.evaluate(() => {
			document.addEventListener('ashlar-data-store:created', function once() {
				document.removeEventListener('ashlar-data-store:created', once);
				document.getElementById('v-table').remove();
				document.body.insertAdjacentHTML('beforeend', window.__late);
			});
			return measure(5, () => { for (let i = 0; i < 5; i++) ask('create', { data: { name: 'p' + i, status: 'open' } }); });
		});
		assert(seen['v-list'] === 1 && seen['v-options'] === 1 && seen['v-stat'] === 1, 'the views that stayed got exactly 1 delivery ' + json(seen));
		assert(seen['v-table'] === 0, 'the removed view got nothing');
		assert(seen['v-late'] >= 1, 'the added view got data (' + seen['v-late'] + ' deliveries)');
		const late = await page.evaluate(() => __last['v-late'].data.map(r => r.name).sort().join());
		assert(late === 'p0,p1,p2,p3,p4', 'the added view shows the final data');
	});

	await section('Destroy while a delivery is pending', async () => {
		await fresh(0);
		const seen = await page.evaluate(() => {
			document.addEventListener('ashlar-data-store:created', function once() {
				document.removeEventListener('ashlar-data-store:created', once);
				document.getElementById('cm').ashlarDataCoordinator.destroy();
			});
			return measure(5, () => { for (let i = 0; i < 5; i++) ask('create', { data: { name: 'd' + i, status: 'open' } }); });
		});
		assert(canon(seen) === canon(NONE), 'a destroyed coordinator delivers nothing ' + json(seen));
		assert(json(await page.evaluate(() => window.__unhandled)) === '[]', 'no unhandled rejection');
	});

	await section('Receipts settle per write, before the one delivery', async () => {
		await fresh(0);
		const order = await page.evaluate(async () => {
			const coordinator = document.getElementById('cm').ashlarDataCoordinator;
			const order = [];
			document.getElementById('v-list').addEventListener('ashlar-list:set-data', () => order.push('delivery'));
			// No public trigger exists for a receipt; the private method is the only way to observe the contract.
			for (let i = 0; i < 5; i++) {
				coordinator._requestStoreMutation(coordinator.findChildren(), 'create', { tempId: 'q' + i, data: { name: 'q' + i, status: 'open' } }).then(() => order.push('receipt'));
			}
			await until(() => landed() >= 5);
			await quiet();
			return order;
		});
		assert(json(order) === json(['receipt', 'receipt', 'receipt', 'receipt', 'receipt', 'delivery']), 'five receipts, then one delivery ' + json(order));
	});

	await section('Malformed commands are ignored, zero is a valid record id', async () => {
		await fresh(0);
		const result = await page.evaluate(async () => {
			for (const op of ['create', 'update', 'delete', 'bulk-delete']) {
				ask(op, null);
				ask(op, { ids: 'wrong type' });
			}
			write('cm-store', 'create', { tempId: 0, data: { name: 'zero' } });
			await storeOf('cm-store').settled;
			ask('update', { id: 0, data: { name: 'changed' } });
			await until(() => logged('updated') > 0);
			return [landed(), (await storeOf('cm-store').getById(0)).name];
		});
		assert(json(result) === '[2,"changed"]', 'only the two valid mutations ran');
	});

	await section('Remote reads respect coordinator changes, window pages and teardown', async () => {
		await open(page, { markup: '<div id="c" data-ashlar-data-coordinator="apps"><div id="conn" data-ashlar-connector="ashlar-test"></div></div><div id="target" data-ashlar-table-source="apps"></div>' });
		const result = await page.evaluate(async () => {
			const c = document.getElementById('c'), conn = document.getElementById('conn'), target = document.getElementById('target');
			conn.ashlarConnector = { namespace: 'ashlar-test' };
			const requests = [], events = [];
			conn.addEventListener('ashlar-test:request-query', e => requests.push(e.detail.meta));
			target.addEventListener('ashlar-table:set-data', e => events.push(e.detail.data[0].name));
			target.addEventListener('ashlar-table:set-loading', e => events.push(e.detail.loading));
			target.addEventListener('ashlar-table:page-failed', () => events.push('released'));
			c.addEventListener('ashlar-data-coordinator:error', () => events.push('error'));
			const ask = detail => Ashlar.dispatch(target, 'ashlar-table:request-data', detail);
			const answer = (meta, name) => Ashlar.dispatch(conn, 'ashlar-test:fetched', { data: [{ name }], meta });
			ask({ queryGen: 0 });
			await until(() => requests.length === 1);
			c.setAttribute('data-ashlar-data-coordinator-search', 'new');
			await until(() => requests.length === 2);
			events.length = 0;
			answer(requests[0], 'stale');
			Ashlar.dispatch(conn, 'ashlar-test:error', { meta: requests[0] });
			answer(requests[1], 'new');
			await Promise.resolve();
			ask({ queryGen: 2, offset: 0, limit: 20 });
			ask({ queryGen: 2, offset: 20, limit: 20 });
			await until(() => requests.length === 4);
			answer(requests[3], 'second page');
			answer(requests[2], 'first page');
			await Promise.resolve();
			answer(requests[3], 'too late');
			c.ashlarDataCoordinator.destroy();
			await new Promise(resolve => setTimeout(resolve, 50));
			return [events, __unhandled];
		});
		assert(json(result) === json([[false, 'new', true, true, 'second page', 'first page'], []]), 'late data and errors have no effects ' + json(result));
	});

	await section('Plain views accept newer and untagged data but ignore stale deliveries', async () => {
		await fresh(0);
		const names = await page.evaluate(async () => {
			const direct = ['list', 'table'].map(kind => {
				const el = document.getElementById('v-' + kind);
				const send = (name, queryGen) => Ashlar.dispatch(el, 'ashlar-' + kind + ':set-data', { data: [{ id: 1, name }], queryGen });
				send('current', 2);
				send('stale', 1);
				const node = el.querySelector(kind === 'list' ? '[data-ashlar-item]' : 'tbody tr');
				const kept = node.textContent;
				send('direct');
				return [kept, node.textContent];
			});
			await measure(1, () => write('cm-store', 'create', { tempId: 'after-gen', data: { name: 'from-store', status: 'open' } }));
			const refreshed = ['list', 'table'].map(kind => {
				const el = document.getElementById('v-' + kind);
				return el.querySelector(kind === 'list' ? '[data-ashlar-item]' : 'tbody tr').textContent;
			});
			return [...direct, refreshed];
		});
		assert(json(names) === json([['current', 'direct'], ['current', 'direct'], ['from-store', 'from-store']]), 'plain view generation checks and subsequent coordinator refresh ' + json(names));
	});

	await section('synced keeps its own delivery with its meta', async () => {
		await fresh(1);
		const seen = await page.evaluate(() => measure(0, () => storeOf('cm-store').applySync([{ id: 's1', name: 's1', status: 'open' }], [], 2, { total: 77, filtered: 77 })));
		await deliveredOnce(seen, 'applySync');
		assert(await page.evaluate(() => __last['v-list'].total) === 77, 'the delivery carries meta.total');
	});

	if (failures.length) throw new Error(failures.length + ' section(s) failed:\n  - ' + failures.join('\n  - '));
});
