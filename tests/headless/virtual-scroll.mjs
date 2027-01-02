import { run, assert, sleep } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

// ashlar-list and ashlar-table with 1,000 records in every place a scrollbar can be. Each combination is scrolled
// with the mouse wheel: the content must move exactly as far as the wheel, and the visible area must be full of rows.

const CSS = '<style>body{margin:0} .box{height:286px;overflow:auto} .tall{height:420px;overflow:auto} .late{height:800px;overflow:auto}'
	+ ' .x{overflow-x:auto} .gap{height:600px} .after{height:60000px} .small{height:60px;overflow:auto}'
	+ ' dialog{width:900px;height:840px;max-height:none;padding:0;border:0;overflow:auto} ul{margin:0;padding:0;list-style:none}'
	+ ' li[data-ashlar-item]{padding:4px 8px;font:16px/22.59px sans-serif} li[data-ashlar-item]+li[data-ashlar-item]{border-top:1px solid #ccc}'
	+ ' table{border-collapse:collapse;width:100%} td,th{padding:4px 8px;font:16px/22.59px sans-serif;border-bottom:1px solid #ccc}</style>';

// `host` and `body` are classes of the component and of the element around its rows.
function component(kind, mode, { host = '', body = '' } = {}) {
	const window = mode === 'windowed' ? ` data-ashlar-${kind}-window="600" data-ashlar-${kind}-window-page="200"` : '';
	const open = `<section id="v" class="${host}" data-ashlar-${kind}="v" data-ashlar-${kind}-source="v"${window}>`;
	return kind === 'list'
		? open + `<ul data-ashlar-list-body class="${body}"></ul><template data-ashlar-template="v-row"><li data-ashlar-item><span data-ashlar-field="name"></span></li></template></section>`
		: open + `<div class="${body}"><table><thead><tr><th data-ashlar-table-col="name">Name</th></tr></thead><tbody></tbody></table></div><template data-ashlar-template="v-row"><tr data-ashlar-table-row><td>{{ name }}</td></tr></template></section>`;
}

const LAYOUTS = {
	'an ancestor scrolls': c => `<div class="box">${c()}</div>`,
	'the element around the rows scrolls': c => c({ body: 'box' }),
	'the component scrolls': c => c({ host: 'box' }),
	'the page scrolls': c => c(),
	'a scroller inside a scroller': c => `<div class="tall">${c({ body: 'box' })}</div>`,
	'the page scrolls, a wrapper has only overflow-x': c => `<div class="x">${c()}</div>`,
	'other content comes first': c => `<div class="box"><div class="gap"></div>${c()}</div>`,
	'long content follows': c => `${c()}<div class="after"></div>`,
	'shown after its data arrived': c => `<div id="panel" hidden><div class="late">${c()}</div></div>`,
	'in an open dialog inside a small scroller': c => `<div class="small"><dialog>${c()}</dialog></div>`
};

// Runs in the page before the library.
function pageDriver(kind) {
	const EVENT = 'ashlar-' + kind;
	const make = n => Array.from({ length: n }, (_, i) => ({ id: 'r' + i, name: 'Record ' + String(i).padStart(5, '0') }));
	const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
	const data = make(1000);
	const vs = { make, wait };
	vs.view = () => document.getElementById('v');
	vs.inst = () => vs.view()[kind === 'list' ? 'ashlarList' : 'ashlarTable'];
	vs.send = records => vs.view().dispatchEvent(new CustomEvent(EVENT + ':set-data', { detail: { data: records, total: records.length, filtered: records.length } }));
	document.addEventListener(EVENT + ':request-data', e => {
		if (vs.manual) return;
		const d = e.detail;
		const offset = d.offset || 0;
		setTimeout(() => e.target.dispatchEvent(new CustomEvent(EVENT + ':set-data', {
			detail: { data: d.limit ? data.slice(offset, offset + d.limit) : data, total: 1000, filtered: 1000, offset: d.offset, queryGen: d.queryGen }
		})), 5);
	});

	const rowsElement = () => vs.view().querySelector('ul, tbody');
	const rows = () => [...rowsElement().children].filter(row => /Record/.test(row.textContent));
	const clips = el => /auto|scroll/.test(getComputedStyle(el).overflowY);
	const ancestors = () => {
		const out = [];
		for (let el = rowsElement(); el && el !== document.body; el = el.parentElement) {
			out.push(el);
			if (el.tagName === 'DIALOG') break;
		}
		return out;
	};
	// The innermost element that has something to scroll, or the page.
	vs.scroller = () => ancestors().find(el => clips(el) && el.scrollHeight > el.clientHeight + 1) || document.documentElement;
	vs.look = () => {
		const scroller = vs.scroller();
		let top = 0;
		let bottom = innerHeight;
		for (const el of ancestors().filter(clips)) {
			const box = el.getBoundingClientRect();
			top = Math.max(top, box.top);
			bottom = Math.min(bottom, box.bottom);
		}
		const own = rowsElement().getBoundingClientRect();
		if (rowsElement() !== scroller) {
			top = Math.max(top, own.top);
			bottom = Math.min(bottom, own.bottom);
		}
		const shown = rows();
		const boxes = shown.map(row => row.getBoundingClientRect());
		let hole = 0;
		for (let y = top + 3; y < bottom - 3; y += 6) if (!boxes.some(box => box.top <= y && box.bottom >= y - 1)) hole += 6;
		const visible = shown.filter((row, i) => boxes[i].bottom > top + 1 && boxes[i].top < bottom - 1);
		return {
			at: scroller.scrollTop, range: scroller.scrollHeight - scroller.clientHeight, hole, area: Math.round(bottom - top), rows: shown.length,
			first: visible.length ? visible[0].textContent.trim() : null, last: visible.length ? visible[visible.length - 1].textContent.trim() : null
		};
	};
	window.vs = vs;
}

const driver = kind => '(' + pageDriver.toString() + ')(' + JSON.stringify(kind) + ');';
const show = (page, kind, markup) => open(page, { markup: CSS + markup, before: driver(kind) });

// A table of 300 rows from the server, as the browser writes such a row back.
const serverRow = i => `<tr data-ashlar-table-row="" data-ashlar-table-row-id="${i}" data-group="${i % 6 ? 'a' : 'b'}" aria-label="Row ${i}" class="${i % 2 ? 'odd' : 'even'}">`
	+ `<td><input type="checkbox" data-ashlar-table-select-row="" aria-label="Select"></td><td>Record ${String(i).padStart(5, '0')}</td></tr>`;
const SERVER_ROWS = Array.from({ length: 300 }, (_, i) => serverRow(i));
const serverTable = (host = '', template = '') => `<section id="v" class="box" data-ashlar-table="v" data-ashlar-table-select ${host}><table><thead><tr><th data-ashlar-table-select-all></th><th data-ashlar-table-col="name">Name</th></tr></thead>`
	+ `<tbody>${SERVER_ROWS.join('')}</tbody></table>${template}</section>`;

// The rows in the DOM that differ from what the server wrote, the selection aside.
const foreignRows = page => page.evaluate(written => [...document.querySelectorAll('#v tbody tr:not(.ashlar-table__spacer)')].filter(row => {
	const copy = row.cloneNode(true);
	copy.removeAttribute('data-ashlar-table-select-checked');
	return copy.outerHTML !== written[row.getAttribute('data-ashlar-table-row-id')];
}).length, SERVER_ROWS);

// Sends an event to the component the way ashlar-search, ashlar-sort and ashlar-filter do, and waits for the render.
async function tell(page, type, detail) {
	await page.evaluate((type, detail) => vs.view().dispatchEvent(new CustomEvent(type, { bubbles: true, cancelable: true, detail })), type, detail);
	await sleep(200);
}

async function scrollTo(page, top) {
	await page.evaluate(y => { vs.scroller().scrollTop = y; }, top);
	await sleep(200);
}

const failures = [];
async function section(title, fn) {
	console.log('\n--- ' + title + ' ---');
	try { await fn(); } catch (err) { failures.push(title + ': ' + err.message); console.error('  x Section failed: ' + title); }
}

const look = page => page.evaluate(() => vs.look());
const full = (s, where) => assert(s.area > 100 && s.hole <= 12, `${where}: the visible area is full of rows (${s.hole} of ${s.area}px empty)`);

async function wheel(page, distance) {
	await page.mouse.move(60, 150);
	for (let moved = 0; moved < distance; moved += 120) {
		await page.mouse.wheel({ deltaY: 120 });
		await sleep(25);
	}
	await sleep(600);
}

async function scrolls(page, startsWithRows, lastRecord = 'Record 00999') {
	const start = await look(page);
	if (startsWithRows) {
		full(start, 'at the start');
		assert(start.first === 'Record 00000', 'the first record is on top');
	}

	await wheel(page, 3000);
	const wheeled = await look(page);
	assert(Math.abs(wheeled.at - start.at - 3000) <= 20, `a wheel of 3000px moves the content 3000px (${Math.round(wheeled.at - start.at)})`);
	full(wheeled, 'after the wheel');
	assert(wheeled.rows < 300, `only the rows near the visible area are in the DOM (${wheeled.rows})`);

	// Twice: the height of the rows that were not in the DOM yet is an estimate.
	for (let i = 0; i < 2; i++) {
		await page.evaluate(() => { const s = vs.scroller(); s.scrollTop = s.scrollHeight; });
		await sleep(500);
	}
	const end = await look(page);
	full(end, 'at the end');
	assert(end.last === lastRecord, `the last record is on screen (${end.last})`);
}

async function scrollsPast(page) {
	const start = await look(page);
	full(start, 'at the start');
	for (const y of [45000, 80000]) {
		await page.evaluate(top => scrollTo(0, top), y);
		await sleep(500);
		const past = await look(page);
		assert(Math.abs(past.range - start.range) <= 700, `at ${y}px, past the last record, the page keeps its height (${start.range} -> ${past.range})`);
	}
	await page.evaluate(() => scrollTo(0, 6000));
	await sleep(500);
	full(await look(page), 'back at 6000px');
}

run('virtual scroll of ashlar-list and ashlar-table in every layout', async ({ page }) => {
	await page.setViewport({ width: 1000, height: 900 });
	await serve(page);

	for (const [name, layout] of Object.entries(LAYOUTS)) {
		for (const kind of ['list', 'table']) {
			for (const mode of ['plain', 'windowed']) {
				await section(`${name}: ${kind}, ${mode}`, async () => {
					await show(page, kind, layout(classes => component(kind, mode, classes)));
					if (name === 'in an open dialog inside a small scroller') await page.evaluate(() => document.querySelector('dialog').showModal());
					await sleep(450);
					if (name === 'shown after its data arrived') {
						await page.evaluate(() => { document.getElementById('panel').hidden = false; });
						await sleep(400);
					}
					await (name === 'long content follows' ? scrollsPast(page) : scrolls(page, name !== 'other content comes first'));
				});
			}
		}
	}

	for (const kind of ['list', 'table']) {
		await section(`${kind}: hidden and shown again`, async () => {
			await show(page, kind, `<div id="panel"><div class="late">${component(kind, 'plain')}</div></div>`);
			await sleep(300);
			await page.evaluate(() => { vs.scroller().scrollTop = 6000; });
			await sleep(200);
			const before = await look(page);
			await page.evaluate(async () => {
				const panel = document.getElementById('panel');
				panel.hidden = true;
				await vs.wait(100);
				window.dispatchEvent(new Event('resize'));
				await vs.wait(100);
				panel.hidden = false;
				await vs.wait(200);
			});
			const after = await look(page);
			full(after, 'shown again');
			assert(after.first === before.first, `the same record is on top (${before.first} -> ${after.first})`);
		});

		await section(`${kind}: destroy() leaves nothing behind`, async () => {
			await show(page, kind, component(kind, 'plain', { body: 'box' }));
			const result = await page.evaluate(async () => {
				await vs.wait(300);
				const view = vs.view();
				const box = vs.scroller();
				const anchors = () => [view.style.overflowAnchor, box.style.overflowAnchor];
				vs.send(vs.make(50));
				view.style.overflowAnchor = 'auto';

				const listeners = [];
				const observed = new Set();
				const frames = new Set();
				const { addEventListener, removeEventListener } = EventTarget.prototype;
				EventTarget.prototype.addEventListener = function (type, fn, options) {
					if (type === 'scroll' || type === 'resize') listeners.push([this, type, fn]);
					return addEventListener.call(this, type, fn, options);
				};
				EventTarget.prototype.removeEventListener = function (type, fn, options) {
					const at = listeners.findIndex(l => l[0] === this && l[1] === type && l[2] === fn);
					if (at !== -1) listeners.splice(at, 1);
					return removeEventListener.call(this, type, fn, options);
				};
				const { observe, disconnect } = ResizeObserver.prototype;
				ResizeObserver.prototype.observe = function (el) { observed.add(this); return observe.call(this, el); };
				ResizeObserver.prototype.disconnect = function () { observed.delete(this); return disconnect.call(this); };
				const request = window.requestAnimationFrame;
				const cancel = window.cancelAnimationFrame;
				window.requestAnimationFrame = fn => { const id = request(t => { frames.delete(id); fn(t); }); frames.add(id); return id; };
				window.cancelAnimationFrame = id => { frames.delete(id); cancel(id); };

				vs.send(vs.make(1000));
				await vs.wait(100);
				const active = { anchors: anchors(), listeners: listeners.length, observers: observed.size };
				box.scrollTop = 5000;
				window.dispatchEvent(new Event('resize'));
				const pending = frames.size;
				vs.inst().destroy();
				return { active, pending, after: { anchors: anchors(), listeners: listeners.length, observers: observed.size, frames: frames.size } };
			});
			assert(result.active.anchors.join() === 'none,none' && result.active.listeners >= 3 && result.active.observers === 1 && result.pending === 1,
				'while it scrolls: no scroll anchoring, its listeners, one observer, one frame (' + JSON.stringify(result.active) + ')');
			assert(result.after.anchors.join() === 'auto,', 'overflow-anchor has its former values again (' + result.after.anchors.join() + ')');
			assert(result.after.listeners === 0 && result.after.observers === 0 && result.after.frames === 0, 'no listener, observer or frame is left (' + JSON.stringify(result.after) + ')');
		});
	}

	await section('list: up to 200 records, the rows change places', async () => {
		await show(page, 'list', component('list', 'plain', { body: 'box' }));
		const at = await page.evaluate(async () => {
			await vs.wait(300);
			const records = vs.make(150);
			const box = document.querySelector('#v ul');
			const out = [];
			vs.manual = true;
			vs.send(records);
			box.scrollTop = 1500;
			await vs.wait(60);
			for (const next of [[{ id: 'n1', name: 'New' }, { id: 'n2', name: 'New' }].concat(records), records.slice().sort((a, b) => a.id.slice(-1).localeCompare(b.id.slice(-1)))]) {
				vs.send(next);
				await vs.wait(80);
				out.push(box.scrollTop);
			}
			return out;
		});
		assert(at.join() === '1500,1500', `the list stays at 1500px (${at.join()})`);
	});

	await section('list: 300 rows from the server, resized while scrolled', async () => {
		const rows = Array.from({ length: 300 }, (_, i) => `<li data-ashlar-item data-ashlar-item-id="${i}">Record ${i}</li>`).join('');
		await show(page, 'list', `<section id="v" data-ashlar-list="v"><ul data-ashlar-list-body>${rows}</ul></section>`);
		await sleep(200);
		await page.evaluate(() => scrollTo(0, 3000));
		await sleep(200);
		const before = await look(page);
		await page.setViewport({ width: 800, height: 900 });
		await sleep(300);
		const after = await look(page);
		full(after, 'after the resize');
		assert(Math.abs(after.range - before.range) <= 20, `the page keeps its height (${before.range} -> ${after.range})`);
	});

	await section('list: 300 rows from the server, destroy()', async () => {
		const rows = Array.from({ length: 300 }, (_, i) => `<li data-ashlar-item="" data-ashlar-item-id="${i}">Record ${i}</li>`).join('');
		await show(page, 'list', `<section id="v" data-ashlar-list="v"><ul data-ashlar-list-body>${rows}</ul></section>`);
		await sleep(200);
		await page.evaluate(() => scrollTo(0, 3000));
		await sleep(200);
		await page.evaluate(() => vs.inst().destroy());
		const left = await page.evaluate(() => ({ children: document.querySelector('#v ul').children.length, html: document.querySelector('#v ul').innerHTML, at: scrollY }));
		assert(left.children === 300 && left.html === rows, `the list has its ${left.children} items again, as the server wrote them`);
		assert(Math.abs(left.at - 3000) <= 2, `and stays where it was (${left.at})`);
	});

	await section('table: 300 rows from the server', async () => {
		await show(page, 'table', serverTable());
		await sleep(300);
		await scrolls(page, true, 'Record 00299');
		assert(await foreignRows(page) === 0, 'every row is the row the server wrote');
	});

	await section('table: 300 rows from the server, search, sort and filter', async () => {
		await show(page, 'table', serverTable());
		await sleep(300);
		const steps = [
			['a search that matches 111 rows', 'ashlar-search:change', { term: 'record 001' }, 111, 'Record 00001'],
			['the search cleared', 'ashlar-search:change', { term: '' }, 300, 'Record 00000'],
			['sorted downwards', 'ashlar-sort:change', { column: 1, direction: 'desc' }, 300, 'Record 00299'],
			['a filter that leaves 50 rows', 'ashlar-filter:change', { key: 'group', values: ['b'] }, 50, 'Record 00294'],
			['a filter that leaves 250 rows', 'ashlar-filter:change', { key: 'group', values: ['a'] }, 250, 'Record 00299'],
			['a search without a match', 'ashlar-search:change', { term: 'nothing' }, 0, null],
			['the search cleared again', 'ashlar-search:change', { term: '' }, 250, 'Record 00299'],
			['the filter cleared', 'ashlar-filter:change', { key: 'group', values: [] }, 300, 'Record 00299'],
			['the sort removed', 'ashlar-sort:change', { column: 1, direction: 'none' }, 300, 'Record 00000']
		];
		for (const [name, type, detail, count, first] of steps) {
			await scrollTo(page, 0);
			await tell(page, type, detail);
			const s = await look(page);
			const matched = await page.evaluate(() => vs.inst().visibleCount);
			assert(matched === count && s.first === first && (count ? s.hole <= 12 : s.rows === 0), `${name}: ${matched} rows, ${s.first} on top`);
			assert((count > 200 ? s.rows < 100 : s.rows === count) && await foreignRows(page) === 0, `${name}: ${s.rows} in the DOM, as the server wrote them`);
		}
	});

	await section('table: 300 rows from the server, selection', async () => {
		await show(page, 'table', serverTable());
		await sleep(300);
		const selection = () => page.evaluate(() => {
			const shown = [...document.querySelectorAll('#v tbody [data-ashlar-table-row]')];
			const all = document.querySelector('#v thead input');
			const on = shown.filter(row => row.querySelector('input').checked).map(row => row.getAttribute('data-ashlar-table-row-id'));
			const marked = shown.filter(row => row.hasAttribute('data-ashlar-table-select-checked')).map(row => row.getAttribute('data-ashlar-table-row-id'));
			return { on: on.join(), marked: marked.join(), shown: shown.length, count: document.getElementById('v').ashlarTableSelect.selectedCount, all: all.checked, some: all.indeterminate };
		});
		const click = selector => page.evaluate(s => document.querySelector(s).click(), selector);

		await click('#v [data-ashlar-table-row-id="3"] input');
		const one = await selection();
		assert(one.on === '3' && one.marked === '3' && one.count === 1 && one.some, 'one row is selected');
		const kept = await page.evaluate(async () => {
			const row = document.querySelector('#v [data-ashlar-table-row-id="12"]');
			vs.scroller().scrollTop = 640;
			await vs.wait(200);
			return { same: row === document.querySelector('#v [data-ashlar-table-row-id="12"]'), first: document.querySelector('#v [data-ashlar-table-row]').getAttribute('data-ashlar-table-row-id') };
		});
		assert(kept.same && Number(kept.first) > 0, 'a row that stays in the window keeps its element (first row ' + kept.first + ')');
		await scrollTo(page, 6000);
		const away = await selection();
		assert(away.on === '' && away.marked === '' && away.count === 1, 'it left the window and is still selected');
		await scrollTo(page, 0);
		const back = await selection();
		assert(back.on === '3' && back.marked === '3' && back.some, 'it came back selected');

		await click('#v thead input');
		const all = await selection();
		assert(all.count === 300 && all.on.split(',').length === all.shown && all.all, `select-all selects all 300 rows, ${all.shown} of them in the DOM`);
		await scrollTo(page, 6000);
		await scrollTo(page, 0);
		assert((await selection()).on === all.on, 'they came back selected');
		await click('#v thead input');
		const none = await selection();
		assert(none.on === '' && none.marked === '' && none.count === 0 && !none.all, 'select-all again: none is selected');
	});

	await section('table: 300 rows from the server, destroy()', async () => {
		await show(page, 'table', serverTable());
		await sleep(300);
		await scrollTo(page, 3000);
		await page.evaluate(() => vs.inst().destroy());
		const left = await page.evaluate(() => ({ rows: document.querySelectorAll('#v tbody tr').length, spacers: document.querySelectorAll('#v .ashlar-table__spacer').length, at: vs.scroller().scrollTop }));
		assert(left.rows === 300 && left.spacers === 0 && await foreignRows(page) === 0, `the table has its ${left.rows} rows again, as the server wrote them`);
		assert(Math.abs(left.at - 3000) <= 2, `and stays where it was (${left.at})`);
	});

	await section('table with a source: 300 rows from the server, then its data', async () => {
		const template = '<template data-ashlar-template="v-row"><tr data-ashlar-table-row><td></td><td>{{ name }}</td></tr></template>';
		await open(page, { markup: CSS + serverTable('data-ashlar-table-source="v"', template), before: driver('table') + 'vs.manual = true;' });
		const clicked = await page.evaluate(async () => {
			while (!vs.inst()) await vs.wait(10);
			const clicked = [];
			vs.view().addEventListener('ashlar-table:row-click', e => clicked.push(e.detail.id + ' ' + e.detail.record.name));
			vs.scroller().scrollTop = 3000;
			await vs.wait(200);
			document.querySelector('#v [data-ashlar-table-row-id="100"] td + td').click();
			return clicked.join();
		});
		assert(clicked === '100 Record 00100', `a click on a row gives its record (${clicked})`);
		assert(await foreignRows(page) === 0, 'until its data arrives every row is the row the server wrote');
		await page.evaluate(() => vs.send(Array.from({ length: 300 }, (_, i) => ({ id: String(i), name: 'Record 9' + String(i).padStart(4, '0') }))));
		await sleep(200);
		const s = await look(page);
		assert(s.hole <= 12 && /^Record 9/.test(s.first) && /^Record 9/.test(s.last), `then it shows its data (${s.first} to ${s.last})`);
	});

	if (failures.length) throw new Error(failures.length + ' section(s) failed:\n  - ' + failures.join('\n  - '));
});
