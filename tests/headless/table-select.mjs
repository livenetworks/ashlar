import { run, assert, sleep } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

// Every fact below is read from the fixture markup below.

const FIXTURE_CSS = '<style>body{margin:0} .box{height:286px;overflow:auto} table{border-collapse:collapse;width:100%} td,th{padding:4px 8px;font:16px/22.59px sans-serif}</style>';

function ssrMarkup(hostAttrs, allCell, checkedRowId = null) {
	const row = (id, name) => {
		const checked = checkedRowId === id ? ' checked' : '';
		return `<tr data-ashlar-table-row data-ashlar-table-row-id="${id}"><td><input type="checkbox" data-ashlar-table-select-row aria-label="Select"${checked}></td><td>${name}</td></tr>`;
	};
	return FIXTURE_CSS
		+ `<section id="v" data-ashlar-table="v" ${hostAttrs}>`
		+ `<table><thead><tr>${allCell}<th data-ashlar-table-col="name">Name</th></tr></thead>`
		+ '<tbody>'
		+ row('1', 'Charlie')
		+ row('2', 'Alpha')
		+ row('3', 'Bravo')
		+ '</tbody></table>'
		+ '<footer><p>Selected: <span data-ashlar-table-select-count></span></p></footer>'
		+ '</section>';
}

function ssrMarkupWithoutTable(hostAttrs, allCell, checkedRowId = null) {
	const row = (id, name) => {
		const checked = checkedRowId === id ? ' checked' : '';
		return `<tr data-ashlar-table-row data-ashlar-table-row-id="${id}"><td><input type="checkbox" data-ashlar-table-select-row aria-label="Select"${checked}></td><td>${name}</td></tr>`;
	};
	return FIXTURE_CSS
		+ `<section id="v" ${hostAttrs}>`
		+ `<table><thead><tr>${allCell}<th data-ashlar-table-col="name">Name</th></tr></thead>`
		+ '<tbody>'
		+ row('1', 'Charlie')
		+ row('2', 'Alpha')
		+ row('3', 'Bravo')
		+ '</tbody></table>'
		+ '<footer><p>Selected: <span data-ashlar-table-select-count></span></p></footer>'
		+ '</section>';
}

function dataMarkup(extra = '') {
	return FIXTURE_CSS
		+ `<section id="v" class="box" data-ashlar-table="v" data-ashlar-table-source="v" data-ashlar-table-select${extra}>`
		+ '<table><thead><tr><th data-ashlar-table-select-all></th><th data-ashlar-table-col="name">Name</th></tr></thead>'
		+ '<tbody></tbody></table>'
		+ '<footer><p>Selected: <span data-ashlar-table-select-count></span></p></footer>'
		+ '<template data-ashlar-template="v-row"><tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}"><td><input type="checkbox" data-ashlar-table-select-row aria-label="Select"></td><td>{{ name }}</td></tr></template>'
		+ '</section>';
}

function longMarkup(hostAttrs, total = 300) {
	let rows = '';
	for (let i = 1; i <= total; i++) {
		const checked = i === 3 || i === 251 ? ' checked' : '';
		rows += `<tr data-ashlar-table-row data-ashlar-table-row-id="${i}"><td><input type="checkbox" data-ashlar-table-select-row aria-label="Select"${checked}></td><td>Row ${i} ${i % 2 ? 'odd' : 'even'}</td></tr>`;
	}
	return FIXTURE_CSS
		+ `<section id="v" class="box" ${hostAttrs}>`
		+ '<table><thead><tr><th data-ashlar-table-select-all></th><th data-ashlar-table-col="name">Name</th></tr></thead>'
		+ `<tbody>${rows}</tbody></table>`
		+ '<footer><p>Selected: <span data-ashlar-table-select-count></span></p></footer>'
		+ '</section>';
}

function fixtureBefore() {
	return (
		'window.__changes = [];' +
		'window.__alls = [];' +
		'window.__collects = 0;' +
		'document.addEventListener("ashlar-table:collect-rows", function () { window.__collects++; });' +
		'window.__records = Array.from({ length: 1000 }, function (_, i) {' +
		' return { id: "r" + i, name: "Record " + String(i).padStart(5, "0") };' +
		'});' +
		'document.addEventListener("ashlar-table-select:change", function (e) { window.__changes.push(e.detail.count); });' +
		'document.addEventListener("ashlar-table-select:all", function (e) { window.__alls.push(e.detail.selected); });' +
		'document.addEventListener("ashlar-table:request-data", function (e) {' +
		' const d = e.detail || {};' +
		' const offset = d.offset || 0;' +
		' const limit = d.limit;' +
		' const target = e.target;' +
		' const data = limit ? window.__records.slice(offset, offset + limit) : window.__records;' +
		' setTimeout(function () {' +
		' target.dispatchEvent(new CustomEvent("ashlar-table:set-data", {' +
		' detail: { data: data, total: 1000, filtered: 1000, offset: d.offset, queryGen: d.queryGen }' +
		' }));' +
		' }, 5);' +
		'});'
	);
}

run('table-select sub-component', async ({ page }) => {
	await serve(page);

	const failures = [];

	async function section(title, fn) {
		console.log(`\n--- ${title} ---`);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
			console.error(`  [SECTION FAILED] ${title}`);
		}
	}

	const nextFrames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

	const waitBoth = () => page.waitForFunction(() => {
		const el = document.getElementById('v');
		return !!(el && el.ashlarTable && el.ashlarTableSelect);
	}, { timeout: 10000 });

	const invariant = (sel = '#v') => page.evaluate((s) => {
		const host = document.querySelector(s);
		const ids = host.ashlarTableSelect.selectedIds;
		const trs = Array.from(host.querySelectorAll('tbody tr[data-ashlar-table-row][data-ashlar-table-row-id]'));
		let marked = 0;
		let bad = 0;
		for (const tr of trs) {
			const id = tr.getAttribute('data-ashlar-table-row-id');
			const attr = tr.hasAttribute('data-ashlar-table-select-checked');
			const box = tr.querySelector('[data-ashlar-table-select-row]');
			if (attr) marked++;
			if (attr !== ids.has(id) || (box && box.checked !== attr)) bad++;
		}
		return { rows: trs.length, marked, bad };
	}, sel);

	const scrollToFar = async () => {
		await page.evaluate(() => {
			const host = document.getElementById('v');
			host.scrollTop = 250 * host.querySelector('tbody tr[data-ashlar-table-row]').offsetHeight;
		});
		await page.waitForFunction(() => !!document.querySelector('#v tbody tr[data-ashlar-table-row-id="251"]'), { timeout: 5000 });
		await nextFrames(page);
	};

	const state = () => page.evaluate(() => {
		const host = document.getElementById('v');
		const far = host.querySelector('tbody tr[data-ashlar-table-row-id="251"]');
		return {
			ids: Array.from(host.ashlarTableSelect.selectedIds).sort(),
			footer: host.querySelector('[data-ashlar-table-select-count]').textContent,
			farInDom: !!far,
			farChecked: far ? far.querySelector('[data-ashlar-table-select-row]').checked : null,
			farMarked: far ? far.hasAttribute('data-ashlar-table-select-checked') : null
		};
	});

	const header = () => page.evaluate(() => {
		const host = document.getElementById('v');
		const all = host.querySelector('thead input');
		return {
			checked: all.checked,
			some: all.indeterminate,
			size: host.ashlarTableSelect.selectedIds.size,
			footer: host.querySelector('[data-ashlar-table-select-count]').textContent,
			collects: window.__collects
		};
	});
	const clickAll = () => page.evaluate(() => document.querySelector('#v thead input').click());
	const search = (term) => page.evaluate((t) => {
		document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-table:set-search', { bubbles: true, detail: { term: t } }));
	}, term);
	const deliver = (count) => page.evaluate((n) => {
		document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-table:set-data', {
			detail: { data: window.__records.slice(0, n), total: 1000, filtered: n }
		}));
	}, count);

	const CREATED_ALL = '<th data-ashlar-table-select-all></th>';
	const AUTHORED_ALL = '<th data-ashlar-table-select-all><input type="checkbox" checked hidden="until-found"></th>';

	await section('1. select one row (SSR)', async () => {
		await open(page, { markup: ssrMarkup('data-ashlar-table-select', CREATED_ALL), before: fixtureBefore() });
		await waitBoth();
		await page.evaluate(() => document.querySelector('#v tbody tr[data-ashlar-table-row-id="1"] input[data-ashlar-table-select-row]').click());
		await nextFrames(page);
		const out = await page.evaluate(() => {
			const host = document.getElementById('v');
			const all = host.querySelector('thead input');
			const countSpan = host.querySelector('[data-ashlar-table-select-count]');
			const trs = Array.from(host.querySelectorAll('tbody tr[data-ashlar-table-row]'));
			return {
				markedIds: trs.filter(tr => tr.hasAttribute('data-ashlar-table-select-checked')).map(tr => tr.getAttribute('data-ashlar-table-row-id')),
				legacyClass: trs.filter(tr => tr.classList.contains('ashlar-row-selected')).length,
				selectedIds: Array.from(host.ashlarTableSelect.selectedIds),
				lastChange: window.__changes[window.__changes.length - 1],
				indeterminate: all.indeterminate,
				countText: countSpan.textContent,
				wrapHidden: countSpan.parentElement.hidden
			};
		});
		assert(JSON.stringify(out.markedIds) === '["1"]', `only row 1 marked (${JSON.stringify(out.markedIds)})`);
		assert(JSON.stringify(out.selectedIds) === '["1"]', `selectedIds is {"1"} (${JSON.stringify(out.selectedIds)})`);
		assert(out.lastChange === 1, `last change count is 1 (got ${out.lastChange})`);
		assert(out.indeterminate === true, 'select-all input is indeterminate');
		assert(out.countText === '1' && out.wrapHidden === false, `footer shows 1 and wrap visible (${out.countText}, hidden=${out.wrapHidden})`);
		assert(out.legacyClass === 0, `no ashlar-row-selected class on any row (got ${out.legacyClass})`);
	});

	await section('2. select-all / unselect-all (SSR)', async () => {
		await open(page, { markup: ssrMarkup('data-ashlar-table-select', CREATED_ALL), before: fixtureBefore() });
		await waitBoth();
		await page.evaluate(() => document.querySelector('#v thead input').click());
		await nextFrames(page);
		const on = await page.evaluate(() => {
			const host = document.getElementById('v');
			const countSpan = host.querySelector('[data-ashlar-table-select-count]');
			const trs = Array.from(host.querySelectorAll('tbody tr[data-ashlar-table-row]'));
			return {
				marked: trs.filter(tr => tr.hasAttribute('data-ashlar-table-select-checked')).length,
				checked: trs.filter(tr => tr.querySelector('input').checked).length,
				lastAll: window.__alls[window.__alls.length - 1],
				lastChange: window.__changes[window.__changes.length - 1],
				countText: countSpan.textContent
			};
		});
		assert(on.marked === 3 && on.checked === 3, `all 3 rows marked and checked (${on.marked}/${on.checked})`);
		assert(on.lastAll === true && on.lastChange === 3, `events all=true, change=3 (${on.lastAll}, ${on.lastChange})`);
		assert(on.countText === '3', `footer count is 3 (got ${on.countText})`);

		await page.evaluate(() => document.querySelector('#v thead input').click());
		await nextFrames(page);
		const off = await page.evaluate(() => {
			const host = document.getElementById('v');
			const countSpan = host.querySelector('[data-ashlar-table-select-count]');
			const trs = Array.from(host.querySelectorAll('tbody tr[data-ashlar-table-row]'));
			return {
				marked: trs.filter(tr => tr.hasAttribute('data-ashlar-table-select-checked')).length,
				lastAll: window.__alls[window.__alls.length - 1],
				lastChange: window.__changes[window.__changes.length - 1],
				wrapHidden: countSpan.parentElement.hidden
			};
		});
		assert(off.marked === 0, `no row marked (got ${off.marked})`);
		assert(off.lastAll === false && off.lastChange === 0, `events all=false, change=0 (${off.lastAll}, ${off.lastChange})`);
		assert(off.wrapHidden === true, 'footer wrap hidden');
	});

	await section('3. request-clear (SSR)', async () => {
		await open(page, { markup: ssrMarkup('data-ashlar-table-select', CREATED_ALL), before: fixtureBefore() });
		await waitBoth();
		await page.evaluate(() => {
			document.querySelector('#v tbody tr[data-ashlar-table-row-id="1"] input').click();
			document.querySelector('#v tbody tr[data-ashlar-table-row-id="2"] input').click();
			document.querySelector('#v tbody tr[data-ashlar-table-row-id="1"]').dispatchEvent(new CustomEvent('ashlar-table-select:request-clear', { bubbles: true }));
		});
		await nextFrames(page);
		const guarded = await page.evaluate(() => document.getElementById('v').ashlarTableSelect.selectedIds.size);
		assert(guarded === 2, `descendant request-clear ignored (size=${guarded})`);

		await page.evaluate(() => {
			document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-table-select:request-clear', { bubbles: true }));
		});
		await nextFrames(page);
		const cleared = await page.evaluate(() => {
			const host = document.getElementById('v');
			const countSpan = host.querySelector('[data-ashlar-table-select-count]');
			return {
				marked: host.querySelectorAll('tbody tr[data-ashlar-table-select-checked]').length,
				size: host.ashlarTableSelect.selectedIds.size,
				lastChange: window.__changes[window.__changes.length - 1],
				allChecked: host.querySelector('thead input').checked,
				wrapHidden: countSpan.parentElement.hidden
			};
		});
		assert(cleared.marked === 0 && cleared.size === 0, `all cleared (marked=${cleared.marked}, size=${cleared.size})`);
		assert(cleared.lastChange === 0, `last change count is 0 (got ${cleared.lastChange})`);
		assert(cleared.allChecked === false && cleared.wrapHidden === true, 'select-all unchecked and footer wrap hidden');
	});

	await section('4. rows rendered later (SSR)', async () => {
		await open(page, { markup: ssrMarkup('data-ashlar-table-select', CREATED_ALL), before: fixtureBefore() });
		await waitBoth();
		await page.evaluate(() => {
			document.querySelector('#v tbody tr[data-ashlar-table-row-id="2"] input').click();
			const host = document.getElementById('v');
			host.dispatchEvent(new CustomEvent('ashlar-table:set-search', { bubbles: true, detail: { term: 'zzz' } }));
			host.dispatchEvent(new CustomEvent('ashlar-table:set-search', { bubbles: true, detail: { term: '' } }));
		});
		await nextFrames(page);
		const inv = await invariant();
		const row2 = await page.evaluate(() => {
			const tr = document.querySelector('#v tbody tr[data-ashlar-table-row-id="2"]');
			return { attr: tr.hasAttribute('data-ashlar-table-select-checked'), checked: tr.querySelector('input').checked };
		});
		assert(row2.attr && row2.checked, `row 2 still marked and checked (${JSON.stringify(row2)})`);
		assert(inv.rows === 3 && inv.marked === 1 && inv.bad === 0, `invariant holds (${JSON.stringify(inv)})`);
	});

	await section('5. virtual rows rendered later (data fixture)', async () => {
		await open(page, { markup: dataMarkup(), before: fixtureBefore() });
		await waitBoth();
		await page.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
		await nextFrames(page);
		await page.evaluate(() => document.querySelector('#v tbody tr[data-ashlar-table-row] input[data-ashlar-table-select-row]').click());
		await nextFrames(page);

		await page.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
		await sleep(500);
		await page.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
		await sleep(500);
		const bottom = await invariant();
		assert(bottom.rows > 0 && bottom.bad === 0 && bottom.marked === 0, `bottom invariant and unmarked (${JSON.stringify(bottom)})`);

		await page.evaluate(() => { document.getElementById('v').scrollTop = 0; });
		await sleep(500);
		await page.evaluate(() => { document.getElementById('v').scrollTop = 0; });
		await sleep(500);
		const top = await invariant();
		const count = await page.evaluate(() => document.getElementById('v').ashlarTableSelect.selectedIds.size);
		assert(top.marked === 1 && top.bad === 0 && count === 1, `top row marked again (${JSON.stringify(top)}, size=${count})`);
	});

	await section('6. windowed hides select-all (data fixture, windowed)', async () => {
		await open(page, { markup: dataMarkup(' data-ashlar-table-window="600" data-ashlar-table-window-page="200"'), before: fixtureBefore() });
		await waitBoth();
		await page.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
		await nextFrames(page);
		const initial = await page.evaluate(() => document.querySelector('#v thead input').hidden);
		assert(initial === true, 'select-all hidden in windowed mode');

		await page.evaluate(() => document.getElementById('v').removeAttribute('data-ashlar-table-window'));
		await page.waitForFunction(() => document.querySelector('#v thead input').hidden === false, { timeout: 5000 });

		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-window', '600'));
		await page.waitForFunction(() => document.querySelector('#v thead input').hidden === true, { timeout: 5000 });
	});

	await section('7. source change clears (data fixture)', async () => {
		await open(page, { markup: dataMarkup(), before: fixtureBefore() });
		await waitBoth();
		await page.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
		await nextFrames(page);
		await page.evaluate(() => document.querySelector('#v tbody tr[data-ashlar-table-row] input[data-ashlar-table-select-row]').click());
		await nextFrames(page);
		const before = await page.evaluate(() => ({
			selectedCount: document.getElementById('v').ashlarTableSelect.selectedCount,
			footer: document.querySelector('#v [data-ashlar-table-select-count]').textContent,
			events: window.__changes.length
		}));
		assert(before.selectedCount === 1 && before.footer === '1', `selected before source change (${JSON.stringify(before)})`);

		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-source', 'w'));
		await page.waitForFunction(() => document.getElementById('v').ashlarTableSelect.selectedIds.size === 0, { timeout: 5000 });
		await page.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
		await nextFrames(page);
		const after = await page.evaluate(() => ({
			footer: document.querySelector('#v [data-ashlar-table-select-count]').textContent,
			events: window.__changes.length
		}));
		const inv = await invariant();
		assert(after.footer === '', `footer cleared (got "${after.footer}")`);
		assert(after.events === before.events, `no change event emitted (${before.events} -> ${after.events})`);
		assert(inv.rows > 0 && inv.marked === 0 && inv.bad === 0, `rows unmarked and invariant holds (${JSON.stringify(inv)})`);
	});

	await section('8. self-destroy restores authored state (SSR, authored select-all)', async () => {
		await open(page, { markup: ssrMarkup('data-ashlar-table-select', AUTHORED_ALL), before: fixtureBefore() });
		await waitBoth();
		await page.evaluate(() => document.querySelector('#v tbody tr[data-ashlar-table-row-id="1"] input').click());
		await nextFrames(page);
		const counts = await page.evaluate(() => ({ changes: window.__changes.length, alls: window.__alls.length }));

		await page.evaluate(() => document.getElementById('v').removeAttribute('data-ashlar-table-select'));
		await page.waitForFunction(() => !document.getElementById('v').ashlarTableSelect, { timeout: 5000 });
		const after = await page.evaluate(() => {
			const host = document.getElementById('v');
			const all = host.querySelector('thead input');
			const span = host.querySelector('[data-ashlar-table-select-count]');
			return {
				marked: host.querySelectorAll('tbody tr[data-ashlar-table-select-checked]').length,
				checked: host.querySelectorAll('tbody tr input:checked').length,
				allPresent: !!all,
				allChecked: all ? all.checked : null,
				allHidden: all ? all.getAttribute('hidden') : null,
				spanText: span.textContent,
				spanVal: span.hasAttribute('data-ashlar-value'),
				wrapHidden: span.parentElement.hidden,
				changes: window.__changes.length,
				alls: window.__alls.length
			};
		});
		assert(after.marked === 0 && after.checked === 0, `rows reset (${after.marked}/${after.checked})`);
		assert(after.allPresent && after.allChecked === true && after.allHidden === 'until-found', `authored select-all restored (${JSON.stringify(after)})`);
		assert(after.spanText === '' && after.spanVal === false && after.wrapHidden === false, `footer counter cleared and wrap restored (${JSON.stringify(after)})`);
		assert(after.changes === counts.changes && after.alls === counts.alls, `nothing dispatched on destroy (${after.changes} vs ${counts.changes}, ${after.alls} vs ${counts.alls})`);

		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-select', ''));
		await page.waitForFunction(() => !!document.getElementById('v').ashlarTableSelect, { timeout: 5000 });
		await page.evaluate(() => document.querySelector('#v tbody tr[data-ashlar-table-row-id="3"] input').click());
		await nextFrames(page);
		const inv = await invariant();
		assert(inv.marked === 1 && inv.bad === 0, `re-mounted component works (${JSON.stringify(inv)})`);
	});

	await section('9. self-destroy removes the created checkbox (SSR, created select-all)', async () => {
		await open(page, { markup: ssrMarkup('data-ashlar-table-select', CREATED_ALL), before: fixtureBefore() });
		await waitBoth();
		const before = await page.evaluate(() => !!document.querySelector('#v th[data-ashlar-table-select-all] input'));
		assert(before === true, 'created input present while alive');
		await page.evaluate(() => document.getElementById('v').removeAttribute('data-ashlar-table-select'));
		await page.waitForFunction(() => !document.getElementById('v').ashlarTableSelect, { timeout: 5000 });
		const after = await page.evaluate(() => !!document.querySelector('#v th[data-ashlar-table-select-all] input'));
		assert(after === false, 'created input removed after destroy');
	});

	await section('10. load order, table first', async () => {
		await open(page, { markup: ssrMarkup('', CREATED_ALL, '2'), before: fixtureBefore() });
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTable, { timeout: 5000 });
		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-select', ''));
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTableSelect, { timeout: 5000 });
		await nextFrames(page);
		const out = await page.evaluate(() => {
			const host = document.getElementById('v');
			return {
				ids: Array.from(host.ashlarTableSelect.selectedIds),
				marked: host.querySelector('tbody tr[data-ashlar-table-row-id="2"]').hasAttribute('data-ashlar-table-select-checked'),
				footer: host.querySelector('[data-ashlar-table-select-count]').textContent
			};
		});
		const inv = await invariant();
		assert(JSON.stringify(out.ids) === '["2"]' && out.marked && out.footer === '1', `authored row 2 picked up (${JSON.stringify(out)})`);
		assert(inv.bad === 0, `invariant holds (${JSON.stringify(inv)})`);
	});

	await section('11. load order, component first', async () => {
		await open(page, { markup: ssrMarkupWithoutTable('data-ashlar-table-select', CREATED_ALL, '2'), before: fixtureBefore() });
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTableSelect, { timeout: 5000 });
		const before = await page.evaluate(() => {
			const host = document.getElementById('v');
			return {
				ids: Array.from(host.ashlarTableSelect.selectedIds),
				marked: host.querySelector('tbody tr[data-ashlar-table-row-id="2"]').hasAttribute('data-ashlar-table-select-checked')
			};
		});
		assert(JSON.stringify(before.ids) === '["2"]' && before.marked, `authored row 2 selected before table mounts (${JSON.stringify(before)})`);

		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table', ''));
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTable, { timeout: 5000 });
		await nextFrames(page);
		const after = await page.evaluate(() => {
			const host = document.getElementById('v');
			return {
				ids: Array.from(host.ashlarTableSelect.selectedIds),
				footer: host.querySelector('[data-ashlar-table-select-count]').textContent
			};
		});
		const inv = await invariant();
		assert(JSON.stringify(after.ids) === '["2"]' && after.footer === '1' && inv.bad === 0, `selection preserved after table mounts (${JSON.stringify(after)}, ${JSON.stringify(inv)})`);
	});

	await section('12. long SSR table, table first', async () => {
		await open(page, { markup: longMarkup('data-ashlar-table="v"'), before: fixtureBefore() });
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTable, { timeout: 5000 });
		await nextFrames(page);
		const inDom = await page.evaluate(() => !!document.querySelector('#v tbody tr[data-ashlar-table-row-id="251"]'));
		assert(inDom === false, 'row 251 is out of the DOM');

		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-select', ''));
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTableSelect, { timeout: 5000 });
		const picked = await state();
		assert(JSON.stringify(picked.ids) === '["251","3"]' && picked.footer === '2', `authored rows picked up (${JSON.stringify(picked)})`);

		await scrollToFar();
		const far = await state();
		const inv = await invariant();
		assert(far.farChecked === true && far.farMarked === true && inv.bad === 0, `far row checked and marked (${JSON.stringify(far)}, ${JSON.stringify(inv)})`);

		await page.evaluate(() => { document.getElementById('v').scrollTop = 0; });
		await page.waitForFunction(() => !document.querySelector('#v tbody tr[data-ashlar-table-row-id="251"]'), { timeout: 5000 });
		await page.evaluate(() => document.getElementById('v').removeAttribute('data-ashlar-table-select'));
		await page.waitForFunction(() => !document.getElementById('v').ashlarTableSelect, { timeout: 5000 });
		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-select', ''));
		await page.waitForFunction(() => !!document.getElementById('v').ashlarTableSelect, { timeout: 5000 });
		const again = await state();
		assert(JSON.stringify(again.ids) === '[]' && again.footer === '', `nothing selected after re-mount (${JSON.stringify(again)})`);

		await scrollToFar();
		const reset = await state();
		assert(reset.farChecked === false && reset.farMarked === false, `far row reset (${JSON.stringify(reset)})`);
	});

	await section('13. long SSR table, component first', async () => {
		await open(page, { markup: longMarkup('data-ashlar-table-select'), before: fixtureBefore() });
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTableSelect, { timeout: 5000 });
		const first = await state();
		assert(JSON.stringify(first.ids) === '["251","3"]' && first.footer === '2', `authored rows selected before table mounts (${JSON.stringify(first)})`);

		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table', 'v'));
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTable, { timeout: 5000 });
		await nextFrames(page);
		const mounted = await state();
		assert(mounted.farInDom === false && JSON.stringify(mounted.ids) === '["251","3"]' && mounted.footer === '2', `selection preserved after table mounts (${JSON.stringify(mounted)})`);

		await scrollToFar();
		const far = await state();
		const inv = await invariant();
		assert(far.farChecked === true && far.farMarked === true && inv.bad === 0, `far row checked and marked (${JSON.stringify(far)}, ${JSON.stringify(inv)})`);
	});

	await section('14. select-all covers rows outside the DOM (SSR, 300 rows, table first)', async () => {
		await open(page, { markup: longMarkup('data-ashlar-table="v"'), before: fixtureBefore() });
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTable, { timeout: 5000 });
		await nextFrames(page);
		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-select', ''));
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTableSelect, { timeout: 5000 });
		const start = await header();
		assert(!start.checked && start.some && start.size === 2, `two authored rows: indeterminate (${JSON.stringify(start)})`);

		await clickAll();
		const all = await header();
		const events = await page.evaluate(() => ({ all: window.__alls.at(-1), change: window.__changes.at(-1) }));
		assert(all.checked && !all.some && all.size === 300 && all.footer === '300', `all 300 rows selected (${JSON.stringify(all)})`);
		assert(events.all === true && events.change === 300, `events all=true, change=300 (${JSON.stringify(events)})`);

		await scrollToFar();
		const scrolled = await header();
		const inv = await invariant();
		assert(scrolled.checked && !scrolled.some, 'header stays checked after a scroll');
		assert(scrolled.collects === all.collects, `a scroll asks the table for nothing (${all.collects} -> ${scrolled.collects})`);
		assert(inv.rows > 0 && inv.marked === inv.rows && inv.bad === 0, `rows brought in by the scroll are marked (${JSON.stringify(inv)})`);

		await page.evaluate(() => document.querySelector('#v tbody tr[data-ashlar-table-row-id="251"] input').click());
		await page.evaluate(() => { document.getElementById('v').scrollTop = 0; });
		await page.waitForFunction(() => !document.querySelector('#v tbody tr[data-ashlar-table-row-id="251"]'), { timeout: 5000 });
		const partial = await header();
		assert(!partial.checked && partial.some && partial.size === 299, `indeterminate while the unselected row is out of the DOM (${JSON.stringify(partial)})`);

		await clickAll();
		await clickAll();
		const none = await header();
		assert(!none.checked && !none.some && none.size === 0, `select-all, then none (${JSON.stringify(none)})`);
	});

	await section('15. select-all follows the filter (SSR, 600 rows)', async () => {
		await open(page, { markup: longMarkup('data-ashlar-table="v" data-ashlar-table-select', 600), before: fixtureBefore() });
		await waitBoth();
		await nextFrames(page);

		// 300 rows pass, still virtual; the two authored rows (3, 251) are odd.
		await search('even');
		const filtered = await header();
		assert(!filtered.checked && !filtered.some && filtered.size === 2, `no passing row is selected (${JSON.stringify(filtered)})`);
		await clickAll();
		const on = await header();
		assert(on.checked && !on.some && on.size === 302, `300 passing rows added to the 2 filtered out (${JSON.stringify(on)})`);
		await page.evaluate(() => { document.getElementById('v').scrollTop = 3000; });
		await page.waitForFunction(() => !document.querySelector('#v tbody tr[data-ashlar-table-row-id="2"]'), { timeout: 5000 });
		const scrolled = await header();
		assert(scrolled.checked && !scrolled.some, 'header stays checked after a scroll');
		await clickAll();
		const off = await header();
		const kept = await state();
		assert(!off.checked && !off.some && JSON.stringify(kept.ids) === '["251","3"]', `filtered-out ids stay selected (${JSON.stringify(kept.ids)})`);

		// 16 rows pass, not virtual: 25, 125, 225, 250-259, 325, 425, 525.
		await search('25');
		const small = await header();
		assert(!small.checked && small.some, `row 251 passes: indeterminate (${JSON.stringify(small)})`);
		await clickAll();
		const smallOn = await header();
		assert(smallOn.checked && smallOn.size === 17, `16 passing rows plus row 3 (${JSON.stringify(smallOn)})`);
		await clickAll();
		const last = await state();
		assert(JSON.stringify(last.ids) === '["3"]', `only the filtered-out row stays selected (${JSON.stringify(last.ids)})`);

		await search('zzzz');
		const noneMatch = await header();
		assert(!noneMatch.checked && !noneMatch.some && noneMatch.size === 1, `no match: unchecked (${JSON.stringify(noneMatch)})`);
		await clickAll();
		const noneClick = await header();
		assert(!noneClick.checked && !noneClick.some && noneClick.size === 1, `click select-all with no match stays unchecked (${JSON.stringify(noneClick)})`);

		await search('');
		const cleared = await header();
		assert(!cleared.checked && cleared.some && cleared.size === 1, `filter cleared: indeterminate (${JSON.stringify(cleared)})`);
	});

	await section('16. select-all covers delivered rows outside the DOM (data fixture, 1000 rows)', async () => {
		await open(page, { markup: dataMarkup(), before: fixtureBefore() });
		await waitBoth();
		await page.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
		await nextFrames(page);
		await clickAll();
		const all = await header();
		assert(all.checked && !all.some && all.size === 1000, `all 1000 rows selected (${JSON.stringify(all)})`);

		await page.waitForFunction(() => {
			const host = document.getElementById('v');
			host.scrollTop = host.scrollHeight;
			return !!host.querySelector('tbody tr[data-ashlar-table-row-id="r999"]');
		}, { timeout: 5000 });
		const bottom = await header();
		const inv = await invariant();
		assert(bottom.checked && !bottom.some && bottom.collects === all.collects, `header kept, nothing asked (${JSON.stringify(bottom)})`);
		assert(inv.rows > 0 && inv.marked === inv.rows && inv.bad === 0, `rows at the bottom are marked (${JSON.stringify(inv)})`);

		// The source answers a filter with fewer records.
		await deliver(300);
		const filtered = await header();
		assert(filtered.checked && filtered.size === 1000, `the 300 passing rows are all selected (${JSON.stringify(filtered)})`);
		await clickAll();
		const off = await header();
		const kept = await page.evaluate(() => {
			const ids = document.getElementById('v').ashlarTableSelect.selectedIds;
			return { r0: ids.has('r0'), r299: ids.has('r299'), r300: ids.has('r300'), r999: ids.has('r999') };
		});
		assert(!off.checked && !off.some && off.size === 700, `only the 300 passing rows removed (${JSON.stringify(off)})`);
		assert(!kept.r0 && !kept.r299 && kept.r300 && kept.r999, `filtered-out ids stay selected (${JSON.stringify(kept)})`);

		await deliver(1000);
		const back = await header();
		assert(!back.checked && back.some, `all rows again: indeterminate (${JSON.stringify(back)})`);
	});

	await section('17. a windowed table does not answer (data fixture, windowed)', async () => {
		await open(page, { markup: dataMarkup(' data-ashlar-table-window="600" data-ashlar-table-window-page="200"'), before: fixtureBefore() });
		await waitBoth();
		await page.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
		await nextFrames(page);
		const answer = await page.evaluate(() => {
			const host = document.getElementById('v');
			const detail = { rows: null, filteredIds: null };
			host.dispatchEvent(new CustomEvent('ashlar-table:collect-rows', { bubbles: true, detail: detail }));
			return { rows: detail.rows, filteredIds: detail.filteredIds, hidden: host.querySelector('thead input').hidden };
		});
		assert(answer.rows === null && answer.filteredIds === null && answer.hidden === true, `unanswered, select-all hidden (${JSON.stringify(answer)})`);
		await clickAll();
		const all = await header();
		const inv = await invariant();
		assert(all.size === inv.rows && inv.bad === 0, `a scripted click covers the rows in the DOM, as before (${all.size}/${inv.rows})`);
	});

	await section('18. select-all before and after the table mounts (SSR, 300 rows, component first)', async () => {
		await open(page, { markup: longMarkup('data-ashlar-table-select'), before: fixtureBefore() });
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTableSelect, { timeout: 5000 });
		await clickAll();
		const before = await header();
		assert(before.checked && before.size === 300, `no table yet: the tbody is read (${JSON.stringify(before)})`);

		await page.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table', 'v'));
		await page.waitForFunction(() => !!document.getElementById('v')?.ashlarTable
			&& !document.querySelector('#v tbody tr[data-ashlar-table-row-id="251"]'), { timeout: 5000 });
		const mounted = await header();
		assert(mounted.checked && !mounted.some && mounted.size === 300, `header kept after the table mounts (${JSON.stringify(mounted)})`);
		await clickAll();
		const off = await header();
		assert(!off.checked && !off.some && off.size === 0, `rows outside the DOM are unselected too (${JSON.stringify(off)})`);
	});

	if (failures.length > 0) {
		console.error(`\n${failures.length} section(s) failed:`);
		for (const f of failures) console.error('  - ' + f);
		throw new Error(`${failures.length} section(s) failed`);
	}
});
