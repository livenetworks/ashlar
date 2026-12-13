import { run, assert } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

// Runs inside the page, before the library. `cfg`: { kind: 'list' | 'table', mode: 'plain' | 'virtual' | 'windowed' | 'coord', n }.
function pageDriver(cfg) {
	const kind = cfg.kind;
	const EVT = 'ln-' + kind;
	const NAME = kind === 'list' ? 'lnList' : 'lnTable';
	const ROW = kind === 'list' ? '[data-ln-item]' : 'tbody tr[data-ln-table-row]';
	const ID = kind === 'list' ? 'data-ln-item-id' : 'data-ln-table-row-id';
	const SETTLE = cfg.mode === 'windowed' ? 600 : cfg.mode === 'coord' ? 400 : 80;
	const view = document.getElementById('v');
	const pristine = view.cloneNode(true);
	const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
	const frame = () => new Promise(resolve => requestAnimationFrame(() => resolve()));
	const clone = value => JSON.parse(JSON.stringify(value));
	const make = n => Array.from({ length: n }, (_, i) => {
		const id = i + 1;
		return { id, name: 'name ' + id, note: 'note ' + id, qty: id * 1000, due: 1700000000 + id * 86400, due_label: 'D' + id, tag: 't' + (id % 3), flag: 'x' + id, hot: id % 2 === 0 };
	});
	const to = (type, detail) => view.dispatchEvent(new CustomEvent(EVT + ':' + type, { detail }));
	let data = make(cfg.n);

	// scroll and resize listeners on the window and on #scroll, to prove destroy() releases them
	const regs = [];
	const add = EventTarget.prototype.addEventListener;
	const remove = EventTarget.prototype.removeEventListener;
	const watched = (target, type) => (type === 'scroll' || type === 'resize') && (target === window || target.id === 'scroll');
	const capture = options => (typeof options === 'object' && options !== null) ? !!options.capture : !!options;
	const same = (r, target, type, fn, options) => r.t === target && r.type === type && r.fn === fn && r.c === capture(options);
	EventTarget.prototype.addEventListener = function (type, fn, options) {
		if (watched(this, type) && !regs.some(r => same(r, this, type, fn, options))) regs.push({ t: this, type, fn, c: capture(options) });
		return add.call(this, type, fn, options);
	};
	EventTarget.prototype.removeEventListener = function (type, fn, options) {
		const at = regs.findIndex(r => same(r, this, type, fn, options));
		if (at !== -1) regs.splice(at, 1);
		return remove.call(this, type, fn, options);
	};
	const baseline = regs.length;

	const warns = [];
	const warn = console.warn;
	console.warn = function () {
		warns.push(Array.prototype.map.call(arguments, a => typeof a === 'string' ? a : '').join(' '));
		return warn.apply(console, arguments);
	};

	if (cfg.mode === 'windowed') {
		view.addEventListener(EVT + ':request-data', e => {
			const d = e.detail;
			const offset = d.offset || 0;
			const limit = d.limit || data.length;
			setTimeout(() => to('set-data', { data: clone(data.slice(offset, offset + limit)), offset, total: data.length, filtered: data.length, queryGen: d.queryGen }), 0);
		});
	} else if (cfg.mode !== 'coord') {
		document.addEventListener('DOMContentLoaded', async () => {
			while (!view[NAME]) await wait(10);
			to('set-data', { data: clone(data), total: data.length, filtered: data.length });
		});
	}

	const rr = { kind, ROW, ID, view, make, wait, clone, pristine, baseline };
	rr.inst = () => view[NAME];
	rr.settle = async () => { await wait(SETTLE); await frame(); await wait(30); };
	rr.ready = async () => { while (!rr.inst()) await wait(10); await rr.settle(); };
	rr.rows = () => Array.from(view.querySelectorAll(ROW)).filter(row => row.style.display !== 'none');
	rr.ids = () => rr.rows().map(row => row.getAttribute(ID));
	rr.row = id => rr.rows().find(row => row.getAttribute(ID) === String(id));
	rr.val = (id, selector) => { const row = rr.row(id); return row ? row.querySelector(selector).value : null; };
	// fill() does not process the row element itself, so the list template carries data-tag on a child
	rr.tagEl = row => kind === 'list' ? row.querySelector('.fl') : row;
	rr.data = () => clone(data);
	rr.warns = () => warns.slice();
	rr.listeners = () => regs.length;
	rr.push = async records => {
		data = clone(records);
		const started = performance.now();
		if (cfg.mode === 'windowed') to('request-revalidate', {});
		else to('set-data', { data: clone(data), total: data.length, filtered: data.length });
		rr.lastMs = performance.now() - started;
		await rr.settle();
	};
	rr.edit = (id, patch, drop) => rr.push(data.map(r => {
		if (String(r.id) !== String(id)) return r;
		const out = Object.assign({}, r, patch);
		(drop || []).forEach(key => delete out[key]);
		return out;
	}));
	rr.watch = els => {
		const log = [];
		const observer = new MutationObserver(list => list.forEach(m => log.push(m)));
		els.forEach(el => observer.observe(el, { subtree: true, childList: true, attributes: true, characterData: true }));
		return {
			stop() {
				observer.takeRecords().forEach(m => log.push(m));
				observer.disconnect();
				const m = log[0];
				return { count: log.length, first: m ? m.type + ' ' + (m.attributeName || '') + ' on ' + m.target.nodeName : '' };
			}
		};
	};
	rr.type = (row, selector, text, start, end) => {
		const input = row.querySelector(selector);
		input.focus();
		input.value = text;
		input.setSelectionRange(start, end);
	};
	rr.active = () => {
		const a = document.activeElement;
		if (!a || a.tagName !== 'INPUT') return null;
		const row = a.closest(ROW);
		return { cls: a.className, row: row && row.getAttribute(ID), value: a.value, start: a.selectionStart, end: a.selectionEnd };
	};
	// A second, plain component built afterwards from the same records: the reference for "a fresh row".
	rr.compare = async records => {
		const host = pristine.cloneNode(true);
		host.id = 'v2';
		host.removeAttribute('data-ln-' + kind + '-window');
		host.removeAttribute('data-ln-' + kind + '-window-page');
		const box = document.createElement('div');
		box.id = 'scroll2';
		box.appendChild(host);
		document.body.appendChild(box);
		while (!host[NAME]) await wait(10);
		host.dispatchEvent(new CustomEvent(EVT + ':set-data', { detail: { data: clone(records), total: records.length, filtered: records.length } }));
		await rr.settle();
		const fresh = Array.from(host.querySelectorAll(ROW)).filter(row => row.style.display !== 'none');
		const mine = rr.rows();
		const n = Math.min(mine.length, fresh.length);
		const diffs = [];
		for (let i = 0; i < n; i++) {
			if (mine[i].outerHTML !== fresh[i].outerHTML) diffs.push({ i, mine: mine[i].outerHTML, fresh: fresh[i].outerHTML });
		}
		box.remove();
		return { n, diffs: diffs.slice(0, 2) };
	};
	window.rr = rr;
}

const driver = cfg => '(' + pageDriver.toString() + ')(' + JSON.stringify(cfg) + ');';

// Fixed row height: the window and the scroll cases need rows tall enough that a viewport plus the render buffer fits inside one window and a 1500px jump still overlaps the old range.
const CSS = '<style>#v [data-ln-item], #v tbody tr { height: 70px; box-sizing: border-box; } #scroll, #scroll2, #scroll3 { height: 320px; overflow: auto; }</style>';

const LIST_ROW = '<li data-ln-item>'
	+ '<input class="sel" type="checkbox" data-ln-item-select aria-label="select">'
	+ '<input class="nm" type="text" data-ln-attr="value:name" aria-label="name">'
	+ '<input class="nt" type="text" value="{{ note }}" aria-label="note">'
	+ '<span class="idx">{{ id }}</span>'
	+ '<span class="qty"><data class="n" value="{{ qty }}" data-ln-value="{{ qty }}" data-ln-number>{{ qty }}</data></span>'
	+ '<time class="due" datetime="{{ due }}" data-ln-date="short">{{ due_label }}</time>'
	+ '<b class="hot" data-ln-show="hot">hot</b>'
	+ '<i class="warm" data-ln-class="warm:hot"></i>'
	+ '<i class="fl" data-ln-attr="data-flag:flag, data-tag:tag" data-flag="none"></i>'
	+ '<span class="bar" data-ln-progress="{{ qty }}"></span>'
	+ '</li>';

const TABLE_ROW = '<tr data-ln-table-row data-ln-table-row-id="{{ id }}" data-ln-table-cell-attr="tag:data-tag">'
	+ '<td><input class="sel" type="checkbox" data-ln-table-row-select aria-label="select"></td>'
	+ '<td><input class="nm" type="text" value="{{ name }}" aria-label="name"></td>'
	+ '<td><input class="nt" type="text" value="{{ note }}" aria-label="note"></td>'
	+ '<td class="idx">{{ id }}</td>'
	+ '<td class="qty"><data class="n" value="{{ qty }}" data-ln-value="{{ qty }}" data-ln-number>{{ qty }}</data></td>'
	+ '<td><time class="due" datetime="{{ due }}" data-ln-date="short">{{ due_label }}</time></td>'
	+ '<td class="fl" data-ln-table-cell-attr="flag:data-flag" data-flag="none"><span class="bar" data-ln-progress="{{ qty }}"></span></td>'
	+ '</tr>';

function listMarkup(mode) {
	const win = mode === 'windowed' ? ' data-ln-list-window="120" data-ln-list-window-page="60"' : '';
	return CSS + '<div id="scroll"><section id="v" data-ln-list="rr" data-ln-list-source="rr" data-ln-list-selectable' + win + '>'
		+ '<ul data-ln-list-body></ul>'
		+ '<template data-ln-template="rr-row">' + LIST_ROW + '</template>'
		+ '<template data-ln-template="rr-empty"><li>nothing</li></template>'
		+ '</section></div>';
}

function tableMarkup(mode) {
	const win = mode === 'windowed' ? ' data-ln-table-window="120" data-ln-table-window-page="60"' : '';
	return CSS + '<div id="scroll"><section id="v" data-ln-table="rr" data-ln-table-source="rr" data-ln-table-selectable' + win + '>'
		+ '<table><thead><tr><th data-ln-table-col-select></th><th data-ln-table-col="name">name</th><th data-ln-table-col="note">note</th>'
		+ '<th data-ln-table-col="id">id</th><th data-ln-table-col="qty">qty</th><th data-ln-table-col="due">due</th><th data-ln-table-col="flag">flag</th></tr></thead><tbody></tbody></table>'
		+ '<template data-ln-template="rr-row">' + TABLE_ROW + '</template>'
		+ '<template data-ln-template="rr-empty"><tr><td colspan="7">nothing</td></tr></template>'
		+ '</section></div>';
}

const markupOf = (kind, mode) => kind === 'list' ? listMarkup(mode) : tableMarkup(mode);

const failures = [];
async function section(title, fn) {
	console.log('\n--- ' + title + ' ---');
	try { await fn(); } catch (err) { failures.push(title + ': ' + err.message); console.error('  x Section failed: ' + title); }
}

// Everything one kind in one mode must do. Each case ends with the page in a state the next one can start from.
async function matrix(page, kind, mode) {
	const N = mode === 'plain' ? 50 : 10000;
	const SEL = kind === 'list' ? 'ln-item-selected' : 'ln-row-selected';
	await open(page, { markup: markupOf(kind, mode), script: driver({ kind, mode, n: N }) });
	await page.evaluate(() => rr.ready());

	const start = await page.evaluate(() => ({ ids: rr.ids(), bars: rr.rows().every(r => !!r.querySelector('.bar').lnProgress) }));
	assert(mode === 'plain' ? start.ids.length === 50 : start.ids.length >= 8 && start.ids.length < 120, 'rendered ' + start.ids.length + ' rows of ' + N);
	assert(start.ids[0] === '1' && start.bars, 'first row is record 1 and the nested ln-progress instances exist');

	// 1. update one record: the other rows keep their element and get no mutation; nested instances survive
	const one = await page.evaluate(async () => {
		const rows = rr.rows();
		const target = rows[3].getAttribute(rr.ID);
		const bars = rows.map(r => r.querySelector('.bar').lnProgress);
		const watch = rr.watch(rows.filter((r, i) => i !== 3));
		await rr.edit(target, { name: 'renamed' });
		const after = rr.rows();
		const stopped = watch.stop();
		return {
			same: after.length === rows.length && after.every((r, i) => r === rows[i]),
			count: stopped.count, first: stopped.first,
			name: rr.val(target, '.nm'),
			bars: after.every((r, i) => r.querySelector('.bar').lnProgress === bars[i])
		};
	});
	assert(one.same, 'update one record: every row is still the same element');
	assert(one.count === 0, 'update one record: no mutation inside the other rows (' + one.count + ' ' + one.first + ')');
	assert(one.name === 'renamed', 'the changed row shows the new value in its input');
	assert(one.bars, 'nested component instances are the same objects');

	// 2. focus, typed text and caret
	const typed = await page.evaluate(async () => {
		const ids = rr.ids();
		const a = ids[1];
		const b = ids[3];
		rr.type(rr.row(a), '.nt', 'typed A', 2, 5);
		rr.type(rr.row(b), '.nt', 'typed B', 3, 6);
		await rr.edit(b, { name: 'renamed again' });
		const s1 = { active: rr.active(), a: rr.val(a, '.nt'), b: rr.val(b, '.nt'), name: rr.val(b, '.nm') };
		rr.type(rr.row(a), '.nt', 'typed A', 1, 4);
		await rr.edit(b, { note: 'new note' });
		const s2 = { active: rr.active(), a: rr.val(a, '.nt'), b: rr.val(b, '.nt') };
		return { s1, s2, a, b };
	});
	assert(typed.s1.active && typed.s1.active.row === typed.b && typed.s1.active.cls === 'nt', 'focus stays in the changed row\'s other input');
	assert(typed.s1.active.value === 'typed B' && typed.s1.active.start === 3 && typed.s1.active.end === 6, 'typed text and caret survive in the changed row');
	assert(typed.s1.a === 'typed A' && typed.s1.b === 'typed B' && typed.s1.name === 'renamed again', 'typed text survives in the unaffected row; the changed bound value shows');
	assert(typed.s2.active && typed.s2.active.row === typed.a && typed.s2.active.value === 'typed A' && typed.s2.active.start === 1 && typed.s2.active.end === 4, 'focus and caret survive in an unaffected row');
	assert(typed.s2.b === 'new note', 'a changed bound value replaces typed text');

	// 3. reorder keeps identity
	const moved = await page.evaluate(async () => {
		const before = new Map(rr.rows().map(r => [r.getAttribute(rr.ID), r]));
		const d = rr.data();
		const [item] = d.splice(5, 1);
		d.unshift(item);
		await rr.push(d);
		const after = rr.rows();
		const common = after.filter(r => before.has(r.getAttribute(rr.ID)));
		return { order: rr.ids().slice(0, 6), common: common.length, same: common.every(r => before.get(r.getAttribute(rr.ID)) === r) };
	});
	assert(moved.order.join() === '6,1,2,3,4,5', 'reorder: document order follows the data (' + moved.order.join() + ')');
	assert(moved.common >= 8 && moved.same, 'reorder: every row that is still shown is the same element');

	// 4. delete one
	const del = await page.evaluate(async () => {
		const rows = rr.rows();
		const before = new Map(rows.map(r => [r.getAttribute(rr.ID), r]));
		const target = rows[3].getAttribute(rr.ID);
		await rr.push(rr.data().filter(r => String(r.id) !== target));
		const after = rr.rows();
		const common = after.filter(r => before.has(r.getAttribute(rr.ID)));
		return {
			gone: !rr.ids().includes(target), detached: !before.get(target).isConnected,
			target, heldBy: before.get(target).isConnected ? before.get(target).getAttribute(rr.ID) : null,
			common: common.length, same: common.every(r => before.get(r.getAttribute(rr.ID)) === r),
			count: after.length - rows.length
		};
	});
	// The virtual table pool has a fixed size: the row a delete frees is recycled for the record that enters the view.
	if (kind === 'table' && mode === 'virtual') assert(del.gone && (del.detached || del.heldBy !== del.target), 'delete: the row of the deleted record left the page or now shows another record (' + del.heldBy + ')');
	else assert(del.gone && del.detached, 'delete: the row of the deleted record left the page');
	assert(del.common >= 8 && del.same, 'delete: the other rows are the same elements');
	assert(mode !== 'plain' || del.count === -1, 'delete: one row fewer in the plain path');

	// 5. insert one
	const ins = await page.evaluate(async () => {
		const before = new Map(rr.rows().map(r => [r.getAttribute(rr.ID), r]));
		const d = rr.data();
		d.splice(2, 0, Object.assign({}, d[0], { id: 90001, name: 'inserted' }));
		await rr.push(d);
		const after = rr.rows();
		const common = after.filter(r => before.has(r.getAttribute(rr.ID)));
		return { at: rr.ids().indexOf('90001'), fresh: !before.has('90001'), common: common.length, same: common.every(r => before.get(r.getAttribute(rr.ID)) === r) };
	});
	assert(ins.at === 2 && ins.fresh, 'insert: one new row at its place');
	assert(ins.common >= 8 && ins.same, 'insert: the other rows are the same elements');

	// 6. an updated row equals a freshly built one: null, lost key, formatted values, show/class, cell attributes
	const eq = await page.evaluate(async () => {
		const ids = rr.ids();
		const qtyBefore = rr.row(ids[2]).querySelector('.qty').textContent;
		await rr.edit(ids[0], { note: null });
		await rr.edit(ids[1], {}, ['flag', 'tag']);
		await rr.edit(ids[2], { qty: 7654321, due: 1800000000, due_label: 'X' });
		await rr.edit(ids[3], { hot: false });
		await rr.edit(ids[4], { flag: 'newflag', tag: 't9' });
		const lost = rr.row(ids[1]);
		const set = rr.row(ids[4]);
		const out = {
			noteValue: rr.val(ids[0], '.nt'), noteAttr: rr.row(ids[0]).querySelector('.nt').getAttribute('value'),
			lostFlag: lost.querySelector('.fl').getAttribute('data-flag'), lostTag: rr.tagEl(lost).hasAttribute('data-tag'),
			newFlag: set.querySelector('.fl').getAttribute('data-flag'), newTag: rr.tagEl(set).getAttribute('data-tag'),
			qtyBefore, qtyAfter: rr.row(ids[2]).querySelector('.qty').textContent, qtyAttr: rr.row(ids[2]).querySelector('.n').getAttribute('data-ln-value')
		};
		out.compared = await rr.compare(rr.data());
		return out;
	});
	assert(eq.noteValue === '' && eq.noteAttr === '', 'null prints an empty string (value and attribute)');
	assert(eq.lostFlag === 'none' && eq.lostTag === false, 'a lost key puts the template\'s original back (no stale value)');
	assert(eq.newFlag === 'newflag' && eq.newTag === 't9', 'a new value is written to the attribute');
	assert(eq.qtyAfter !== eq.qtyBefore && eq.qtyAttr === '7654321', 'a changed formatted value is formatted again (' + eq.qtyBefore + ' -> ' + eq.qtyAfter + ')');
	assert(eq.compared.n >= 8, 'compared ' + eq.compared.n + ' rows with a freshly built component');
	assert(eq.compared.diffs.length === 0, 'updated rows equal fresh rows' + (eq.compared.diffs.length ? '\n' + JSON.stringify(eq.compared.diffs[0]) : ''));

	// 7. an unchanged formatted cell is not written
	const fmt = await page.evaluate(async () => {
		const id = rr.ids()[5];
		const row = rr.row(id);
		const watch = rr.watch([row.querySelector('.qty'), row.querySelector('.due')]);
		await rr.edit(id, { name: 'only the name' });
		const quiet = watch.stop();
		return { quiet: quiet.count, first: quiet.first, same: rr.row(id) === row };
	});
	assert(fmt.same && fmt.quiet === 0, 'unchanged formatted cells get no mutation (' + fmt.quiet + ' ' + fmt.first + ')');

	// 8. selection, both directions
	const sel = await page.evaluate(async (SEL) => {
		const ids = rr.ids();
		const a = ids[2];
		const b = ids[4];
		const row = rr.row(a);
		row.querySelector('.sel').click();
		const s1 = { cls: row.classList.contains(SEL), set: rr.inst().selectedIds.has(a) };
		await rr.push(rr.data());
		const s2 = { cls: rr.row(a).classList.contains(SEL), cb: rr.row(a).querySelector('.sel').checked, same: rr.row(a) === row };
		rr.inst().selectedIds.clear();
		await rr.push(rr.data());
		const s3 = { cls: rr.row(a).classList.contains(SEL), cb: rr.row(a).querySelector('.sel').checked };
		rr.inst().selectedIds.add(b);
		await rr.push(rr.data());
		const s4 = { cls: rr.row(b).classList.contains(SEL), cb: rr.row(b).querySelector('.sel').checked };
		rr.inst().selectedIds.clear();
		await rr.push(rr.data());
		return { s1, s2, s3, s4 };
	}, SEL);
	assert(sel.s1.cls && sel.s1.set, 'selection: click selects the row');
	assert(sel.s2.cls && sel.s2.cb && sel.s2.same, 'selection survives a delivery on the same row');
	assert(!sel.s3.cls && !sel.s3.cb, 'selection: a row no longer in selectedIds is unselected');
	assert(sel.s4.cls && sel.s4.cb, 'selection: a row that became selected is shown selected');

	// 9. duplicate ids
	const dup = await page.evaluate(async () => {
		const orig = rr.data();
		const d = rr.ids()[6];
		const withDup = rr.data();
		const at = withDup.findIndex(r => String(r.id) === d);
		withDup.splice(at + 1, 0, Object.assign({}, withDup[at]));
		window.lnDebug = true;
		const base = rr.warns().length;
		await rr.push(withDup);
		const first = rr.rows().filter(r => r.getAttribute(rr.ID) === d);
		const warned = rr.warns().slice(base).filter(m => m.indexOf('duplicate keys') !== -1 && m.indexOf('"' + d + '"') !== -1);
		await rr.push(withDup);
		const second = rr.rows().filter(r => r.getAttribute(rr.ID) === d);
		window.lnDebug = false;
		const mark = rr.warns().length;
		await rr.push(withDup);
		const quiet = rr.warns().length === mark;
		await rr.push(orig);
		return { rows: first.length, warned: warned.length, stable: second.length === 2 && second[0] === first[0] && second[1] === first[1], quiet, after: rr.rows().filter(r => r.getAttribute(rr.ID) === d).length };
	});
	assert(dup.rows === 2, 'duplicate ids: every record gets a row');
	assert(dup.stable, 'duplicate ids: the n-th duplicate keeps the n-th row');
	assert(dup.warned >= 1, 'duplicate ids: one dev warning names the key with the debug gate on');
	assert(dup.quiet && dup.after === 1, 'duplicate ids: no warning without the gate, and the extra row is removed again');

	// 14. scrolling (virtual and windowed): rows that stay in the window keep their element
	if (mode !== 'plain') {
		await page.evaluate(() => rr.push(rr.make(10000)));
		const scrolled = await page.evaluate(async () => {
			const sc = document.getElementById('scroll');
			const before = new Map(rr.rows().map(r => [r.getAttribute(rr.ID), r]));
			// Two steps: scroll anchoring acts only when the rows move on from a scrolled position.
			sc.scrollTop = 1400;
			await rr.settle();
			sc.scrollTop = 1500;
			await rr.settle();
			const at = sc.scrollTop;
			const common = rr.rows().filter(r => before.has(r.getAttribute(rr.ID)));
			const same = common.every(r => before.get(r.getAttribute(rr.ID)) === r);
			const firstShown = rr.ids()[0];
			sc.scrollTop = 0;
			await rr.settle();
			return { at, common: common.length, same, firstShown, top: rr.ids()[0] };
		});
		assert(Math.abs(scrolled.at - 1500) <= 2 && Number(scrolled.firstShown) > 5, 'the position stays where it was set (' + scrolled.at + '), first row ' + scrolled.firstShown);
		assert(scrolled.common >= 3 && scrolled.same, 'scroll: ' + scrolled.common + ' rows stayed in the window and kept their element');
		assert(scrolled.top === '1', 'scrolled back to the first record');
	}

	// 10. state switches
	if (mode !== 'windowed') {
		const sw = await page.evaluate(async () => {
			const spacer = '.ln-' + rr.kind + '__spacer';
			const loading = 'ln-' + rr.kind + '--loading';
			const small = rr.make(50);
			const big = rr.make(300);
			const out = {};
			await rr.push(small);
			const first = rr.rows()[0];
			out.plain = rr.rows().length;
			await rr.push(big);
			out.virtual = { n: rr.rows().length, same: rr.rows()[0] === first, spacer: !!rr.view.querySelector(spacer) };
			await rr.push(small);
			out.back = { n: rr.rows().length, total: rr.view.querySelectorAll(rr.ROW).length, same: rr.rows()[0] === first, spacer: !!rr.view.querySelector(spacer) };
			await rr.push([]);
			out.empty = { n: rr.rows().length, text: rr.view.textContent.indexOf('nothing') !== -1 };
			await rr.push(small);
			out.refill = { n: rr.rows().length, text: rr.view.textContent.indexOf('nothing') !== -1 };
			rr.view.dispatchEvent(new CustomEvent('ln-' + rr.kind + ':set-loading', { detail: { loading: true } }));
			await rr.wait(30);
			out.loading = { n: rr.rows().length, cls: rr.view.classList.contains(loading) };
			await rr.push(small);
			out.done = { n: rr.rows().length, cls: rr.view.classList.contains(loading) };
			return out;
		});
		assert(sw.plain === 50, 'switch: plain shows 50 rows');
		assert(sw.virtual.n > 8 && sw.virtual.n < 120 && sw.virtual.spacer && sw.virtual.same, 'switch plain -> virtual: bounded rows, spacers, the first row kept its element');
		assert(sw.back.n === 50 && sw.back.total === 50 && !sw.back.spacer && sw.back.same, 'switch virtual -> plain: 50 rows, no spacer or surplus row left, same first element');
		assert(sw.empty.n === 0 && sw.empty.text, 'switch -> empty: no row, empty state shown');
		assert(sw.refill.n === 50 && !sw.refill.text, 'switch empty -> plain: 50 rows, empty state gone');
		assert(sw.loading.n === 50 && sw.loading.cls, 'loading keeps the rows and sets the loading class');
		assert(sw.done.n === 50 && !sw.done.cls, 'the next delivery clears the loading class');
	} else {
		const attr = 'data-ln-' + kind + '-window';
		const wt = await page.evaluate(async (attr) => {
			const out = {};
			const declared = rr.view.getAttribute(attr);
				rr.view.removeAttribute(attr);
			await rr.settle();
			out.off = { windowed: rr.inst()._windowed, n: rr.rows().length, first: rr.ids()[0] };
			rr.view.setAttribute(attr, declared);
			await rr.settle();
			out.on = { windowed: rr.inst()._windowed, n: rr.rows().length, first: rr.ids()[0] };
			return out;
		}, attr);
		assert(wt.off.windowed === false && wt.off.n > 8 && wt.off.n < 120 && wt.off.first === '1', 'switch windowed -> virtual: rows from record 1 (' + wt.off.n + ')');
		assert(wt.on.windowed === true && wt.on.n > 8 && wt.on.first === '1', 'switch virtual -> windowed: rows from record 1 (' + wt.on.n + ')');
	}

	// 13. timing, logged (not asserted)
	const timing = await page.evaluate(async () => {
		const d = rr.make(rr.inst()._windowed ? 10000 : 300);
		d[1].name = 'timed';
		await rr.push(d);
		return Math.round(rr.lastMs);
	});
	console.log('  timing: ' + kind + ' ' + mode + ', one record changed, dispatch took ' + timing + ' ms');

	// 12. destroy leaves nothing behind
	const gone = await page.evaluate(async () => {
		let rendered = 0;
		rr.view.addEventListener('ln-' + rr.kind + ':rendered', () => rendered++);
		const inst = rr.inst();
		rr.view.dispatchEvent(new CustomEvent('ln-' + rr.kind + ':set-data', { detail: { data: rr.make(20), offset: 0, total: 10000, filtered: 10000 } }));
		const queued = rendered;
		inst.destroy();
		await rr.wait(400);
		const afterDestroy = rendered - queued;
		const rowsNow = rr.rows().length;
		rr.view.dispatchEvent(new CustomEvent('ln-' + rr.kind + ':set-data', { detail: { data: rr.make(3), total: 3, filtered: 3 } }));
		await rr.wait(100);
		return { afterDestroy, instance: !!rr.inst(), listeners: rr.listeners(), baseline: rr.baseline, unchanged: rr.rows().length === rowsNow };
	});
	assert(gone.afterDestroy === 0, 'destroy: nothing is rendered or dispatched after it (' + gone.afterDestroy + ' ' + kind + ':rendered)');
	assert(!gone.instance && gone.unchanged, 'destroy: the instance is gone and a delivery changes nothing');
	assert(gone.listeners === gone.baseline, 'destroy: no scroll or resize listener is left (' + gone.listeners + ' vs ' + gone.baseline + ')');
}

// The coordinator path: a seeded store, query changes and a store write reach the view as set-data.
const NAMES = ['kilo', 'alpha', 'mike', 'echo', 'lima', 'bravo', 'delta', 'golf', 'hotel', 'india', 'juliet', 'foxtrot'];
const SEED = NAMES.map((name, i) => ({ id: i + 1, name, note: 'note ' + (i + 1), qty: (i + 1) * 100, due: 1700000000 + (i + 1) * 86400, due_label: 'D' + (i + 1), tag: 't' + ((i + 1) % 3), flag: 'x' + (i + 1), hot: (i + 1) % 2 === 0 }));
const names = (records, search, tag, dir) => records
	.filter(r => (!search || r.name.includes(search)) && (!tag || r.tag === tag))
	.sort((a, b) => dir === 'desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name))
	.map(r => r.name);

async function coordinator(page, kind) {
	const markup = '<ul id="co" data-ln-data-coordinator="rr" hidden><li id="st" data-ln-data-store data-ln-data-store-search-fields="name">'
		+ '<script type="application/json">' + JSON.stringify(SEED) + '</script></li></ul>' + markupOf(kind, 'plain');
	await open(page, { markup, script: driver({ kind, mode: 'coord', n: 0 }) });
	await page.evaluate(() => until(() => window.rr && rr.rows().length === 12));

	const send = (type, detail) => page.evaluate((t, d) => {
		document.getElementById('co').dispatchEvent(new CustomEvent(t, { detail: d }));
		return rr.settle();
	}, type, detail);
	const shown = () => page.evaluate(() => rr.rows().map(r => r.querySelector('.nm').value));

	assert((await shown()).join() === NAMES.join(), 'initial rows follow the store');
	await send('ln-sort:change', { field: 'name', direction: 'desc' });
	assert((await shown()).join() === names(SEED, '', '', 'desc').join(), 'sort through the coordinator');
	await page.evaluate(() => { window.__before = new Map(rr.rows().map(r => [r.getAttribute(rr.ID), r])); });
	await send('ln-search:change', { term: 'o' });
	assert((await shown()).join() === names(SEED, 'o', '', 'desc').join(), 'search through the coordinator keeps the sort');

	const kept = await page.evaluate(() => {
		const common = rr.rows().filter(r => __before.has(r.getAttribute(rr.ID)));
		return { n: common.length, same: common.every(r => __before.get(r.getAttribute(rr.ID)) === r) };
	});
	assert(kept.n === 6 && kept.same, 'the rows that stay after a query change are the same elements');

	await page.evaluate(() => { rr.type(rr.row(1), '.nt', 'typed X', 2, 4); window.__x = rr.row(1); window.__y = rr.row(6); });
	await send('ln-data-coordinator:request-update', { id: 6, data: { name: 'zulu-o' } });
	const written = await page.evaluate(() => ({ order: rr.rows().map(r => r.querySelector('.nm').value), typed: rr.val(1, '.nt'), sameX: rr.row(1) === __x, sameY: rr.row(6) === __y, active: rr.active() }));
	const afterWrite = SEED.map(r => r.id === 6 ? Object.assign({}, r, { name: 'zulu-o' }) : r);
	assert(written.order.join() === names(afterWrite, 'o', '', 'desc').join(), 'a store write reaches the view in the right place');
	assert(written.sameX && written.sameY, 'a store write keeps the elements of the unaffected row and of the written row');
	assert(written.typed === 'typed X' && written.active && written.active.row === '1' && written.active.start === 2 && written.active.end === 4, 'typed text, focus and caret in an unaffected row survive a store write');

	await send('ln-filter:change', { key: 'tag', values: ['t1'] });
	assert((await shown()).join() === names(afterWrite, 'o', 't1', 'desc').join(), 'filter through the coordinator');
	await send('ln-search:change', { term: '' });
	await send('ln-filter:change', { key: 'tag', values: [] });
	await send('ln-sort:change', { field: 'name', direction: 'none' });
	assert((await shown()).join() === afterWrite.map(r => r.name).join(), 'clearing search, filter and sort shows the store order again');
}

run('ln-list and ln-table update rows in place (real components, real bundle)', async ({ page }) => {
	await serve(page);

	for (const kind of ['list', 'table']) {
		for (const mode of ['plain', 'virtual', 'windowed']) {
			await section(kind + ' ' + mode, () => matrix(page, kind, mode));
		}
		await section(kind + ' through the coordinator and a seeded store', () => coordinator(page, kind));
	}

	await section('table destroyed in the task it was built in', async () => {
		await open(page, { markup: tableMarkup('plain'), script: driver({ kind: 'table', mode: 'plain', n: 5 }) });
		await page.evaluate(() => rr.ready());
		const timer = await page.evaluate(async () => {
			const host = rr.pristine.cloneNode(true);
			host.id = 'v3';
			let requests = 0;
			host.addEventListener('ln-table:request-data', () => requests++);
			const box = document.createElement('div');
			box.id = 'scroll3';
			box.appendChild(host);
			document.body.appendChild(box);
			for (let i = 0; i < 200 && !host.lnTable; i++) await Promise.resolve();
			const built = !!host.lnTable;
			if (built) host.lnTable.destroy();
			await rr.wait(150);
			return { built, requests };
		});
		assert(timer.built, 'the table was constructed within the microtask queue');
		assert(timer.requests === 0, 'a destroyed table does not dispatch ln-table:request-data from its start-up timer (' + timer.requests + ')');
	});

	if (failures.length) throw new Error(failures.length + ' section(s) failed:\n  - ' + failures.join('\n  - '));
});
