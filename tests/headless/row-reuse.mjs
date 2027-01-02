import { run, assert } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

// Runs inside the page, before the library. `cfg`: { kind: 'list' | 'table', mode: 'plain' | 'virtual' | 'windowed' | 'coord', n }.
function pageDriver(cfg) {
	const kind = cfg.kind;
	const EVT = 'ashlar-' + kind;
	const NAME = kind === 'list' ? 'ashlarList' : 'ashlarTable';
	const ROW = kind === 'list' ? '[data-ashlar-item]' : 'tbody tr[data-ashlar-table-row]';
	const ID = kind === 'list' ? 'data-ashlar-item-id' : 'data-ashlar-table-row-id';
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
	rr.sel = () => kind === 'list' ? view.ashlarList : view.ashlarTableSelect;
	rr.settle = async () => { await wait(SETTLE); await frame(); await wait(30); };
	rr.ready = async () => { while (!rr.inst() || !rr.sel()) await wait(10); await rr.settle(); };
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
		host.removeAttribute('data-ashlar-' + kind + '-window');
		host.removeAttribute('data-ashlar-' + kind + '-window-page');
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
const CSS = '<style>#v [data-ashlar-item], #v tbody tr { height: 70px; box-sizing: border-box; } #scroll, #scroll2, #scroll3 { height: 320px; overflow: auto; }</style>';

const LIST_ROW = '<li data-ashlar-item>'
	+ '<input class="sel" type="checkbox" data-ashlar-item-select aria-label="select">'
	+ '<input class="nm" type="text" data-ashlar-attr="value:name" aria-label="name">'
	+ '<input class="nt" type="text" value="{{ note }}" aria-label="note">'
	+ '<span class="idx">{{ id }}</span>'
	+ '<span class="qty"><data class="n" value="{{ qty }}" data-ashlar-value="{{ qty }}" data-ashlar-number>{{ qty }}</data></span>'
	+ '<time class="due" datetime="{{ due }}" data-ashlar-date="short">{{ due_label }}</time>'
	+ '<b class="hot" data-ashlar-show="hot">hot</b>'
	+ '<i class="warm" data-ashlar-class="warm:hot"></i>'
	+ '<i class="fl" data-ashlar-attr="data-flag:flag, data-tag:tag" data-flag="none"></i>'
	+ '<span class="bar" data-ashlar-progress="{{ qty }}"></span>'
	+ '</li>';

const TABLE_ROW = '<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}" data-ashlar-table-cell-attr="tag:data-tag">'
	+ '<td><input class="sel" type="checkbox" data-ashlar-table-select-row aria-label="select"></td>'
	+ '<td><input class="nm" type="text" value="{{ name }}" aria-label="name"></td>'
	+ '<td><input class="nt" type="text" value="{{ note }}" aria-label="note"></td>'
	+ '<td class="idx">{{ id }}</td>'
	+ '<td class="qty"><data class="n" value="{{ qty }}" data-ashlar-value="{{ qty }}" data-ashlar-number>{{ qty }}</data></td>'
	+ '<td><time class="due" datetime="{{ due }}" data-ashlar-date="short">{{ due_label }}</time></td>'
	+ '<td class="fl" data-ashlar-table-cell-attr="flag:data-flag" data-flag="none"><span class="bar" data-ashlar-progress="{{ qty }}"></span></td>'
	+ '</tr>';

function listMarkup(mode) {
	const win = mode === 'windowed' ? ' data-ashlar-list-window="120" data-ashlar-list-window-page="60"' : '';
	return CSS + '<div id="scroll"><section id="v" data-ashlar-list="rr" data-ashlar-list-source="rr" data-ashlar-list-selectable' + win + '>'
		+ '<ul data-ashlar-list-body></ul>'
		+ '<template data-ashlar-template="rr-row">' + LIST_ROW + '</template>'
		+ '<template data-ashlar-template="rr-empty"><li>nothing</li></template>'
		+ '</section></div>';
}

function tableMarkup(mode) {
	const win = mode === 'windowed' ? ' data-ashlar-table-window="120" data-ashlar-table-window-page="60"' : '';
	return CSS + '<div id="scroll"><section id="v" data-ashlar-table="rr" data-ashlar-table-source="rr" data-ashlar-table-select' + win + '>'
		+ '<table><thead><tr><th data-ashlar-table-select-all></th><th data-ashlar-table-col="name">name</th><th data-ashlar-table-col="note">note</th>'
		+ '<th data-ashlar-table-col="id">id</th><th data-ashlar-table-col="qty">qty</th><th data-ashlar-table-col="due">due</th><th data-ashlar-table-col="flag">flag</th></tr></thead><tbody></tbody></table>'
		+ '<template data-ashlar-template="rr-row">' + TABLE_ROW + '</template>'
		+ '<template data-ashlar-template="rr-empty"><tr><td colspan="7">nothing</td></tr></template>'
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
	await open(page, { markup: markupOf(kind, mode), script: driver({ kind, mode, n: N }) });
	await page.evaluate(() => rr.ready());

	const start = await page.evaluate(() => ({ ids: rr.ids(), bars: rr.rows().every(r => !!r.querySelector('.bar').ashlarProgress) }));
	assert(mode === 'plain' ? start.ids.length === 50 : start.ids.length >= 8 && start.ids.length < 120, 'rendered ' + start.ids.length + ' rows of ' + N);
	assert(start.ids[0] === '1' && start.bars, 'first row is record 1 and the nested ashlar-progress instances exist');

	// 1. update one record: the other rows keep their element and get no mutation; nested instances & listeners survive
	const one = await page.evaluate(async () => {
		const rows = rr.rows();
		const target = rows[3].getAttribute(rr.ID);
		let clicksOnRow1 = 0;
		rows[1].addEventListener('click', () => { clicksOnRow1++; });
		const bars = rows.map(r => r.querySelector('.bar').ashlarProgress);
		const watch = rr.watch(rows.filter((r, i) => i !== 3));
		await rr.edit(target, { name: 'renamed' });
		const after = rr.rows();
		const stopped = watch.stop();
		after[1].click();
		return {
			same: after.length === rows.length && after.every((r, i) => r === rows[i]),
			count: stopped.count, first: stopped.first,
			name: rr.val(target, '.nm'),
			bars: after.every((r, i) => r.querySelector('.bar').ashlarProgress === bars[i]),
			clicksOnRow1
		};
	});
	assert(one.same, 'update one record: every row is still the same element');
	assert(one.count === 0, 'update one record: no mutation inside the other rows (' + one.count + ' ' + one.first + ')');
	assert(one.name === 'renamed', 'the changed row shows the new value in its input');
	assert(one.bars, 'nested component instances are the same objects');
	assert(one.clicksOnRow1 === 1, 'attached row event listener fired once without duplication (' + one.clicksOnRow1 + ')');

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
			qtyBefore, qtyAfter: rr.row(ids[2]).querySelector('.qty').textContent, qtyAttr: rr.row(ids[2]).querySelector('.n').getAttribute('data-ashlar-value')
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
	const sel = await page.evaluate(async (kind) => {
		const isSel = (row) => kind === 'list' ? row.classList.contains('ashlar-item-selected') : row.hasAttribute('data-ashlar-table-select-checked');
		const ids = rr.ids();
		const a = ids[2];
		const b = ids[4];
		const row = rr.row(a);
		row.querySelector('.sel').click();
		const s1 = { cls: isSel(row), set: rr.sel().selectedIds.has(a) };
		await rr.push(rr.data());
		const s2 = { cls: isSel(rr.row(a)), cb: rr.row(a).querySelector('.sel').checked, same: rr.row(a) === row };
		rr.sel().selectedIds.clear();
		await rr.push(rr.data());
		const s3 = { cls: isSel(rr.row(a)), cb: rr.row(a).querySelector('.sel').checked };
		rr.sel().selectedIds.add(b);
		await rr.push(rr.data());
		const s4 = { cls: isSel(rr.row(b)), cb: rr.row(b).querySelector('.sel').checked };
		rr.sel().selectedIds.clear();
		await rr.push(rr.data());
		return { s1, s2, s3, s4 };
	}, kind);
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
		window.Ashlar.debug = true;
		const base = rr.warns().length;
		await rr.push(withDup);
		const first = rr.rows().filter(r => r.getAttribute(rr.ID) === d);
		const warned = rr.warns().slice(base).filter(m => m.indexOf('duplicate keys') !== -1 && m.indexOf('"' + d + '"') !== -1);
		await rr.push(withDup);
		const second = rr.rows().filter(r => r.getAttribute(rr.ID) === d);
		window.Ashlar.debug = false;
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
			const spacer = '.ashlar-' + rr.kind + '__spacer';
			const loading = 'ashlar-' + rr.kind + '--loading';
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
			rr.view.dispatchEvent(new CustomEvent('ashlar-' + rr.kind + ':set-loading', { detail: { loading: true } }));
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
		const attr = 'data-ashlar-' + kind + '-window';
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
		rr.view.addEventListener('ashlar-' + rr.kind + ':rendered', () => rendered++);
		const inst = rr.inst();
		rr.view.dispatchEvent(new CustomEvent('ashlar-' + rr.kind + ':set-data', { detail: { data: rr.make(20), offset: 0, total: 10000, filtered: 10000 } }));
		const queued = rendered;
		inst.destroy();
		await rr.wait(400);
		const afterDestroy = rendered - queued;
		const rowsNow = rr.rows().length;
		rr.view.dispatchEvent(new CustomEvent('ashlar-' + rr.kind + ':set-data', { detail: { data: rr.make(3), total: 3, filtered: 3 } }));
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
	const markup = '<ul id="co" data-ashlar-data-coordinator="rr" hidden><li id="st" data-ashlar-data-store data-ashlar-data-store-search-fields="name">'
		+ '<script type="application/json">' + JSON.stringify(SEED) + '</script></li></ul>' + markupOf(kind, 'plain');
	await open(page, { markup, script: driver({ kind, mode: 'coord', n: 0 }) });
	await page.evaluate(() => until(() => window.rr && rr.rows().length === 12));

	const send = (type, detail) => page.evaluate((t, d) => {
		document.getElementById('co').dispatchEvent(new CustomEvent(t, { detail: d }));
		return rr.settle();
	}, type, detail);
	const shown = () => page.evaluate(() => rr.rows().map(r => r.querySelector('.nm').value));

	assert((await shown()).join() === NAMES.join(), 'initial rows follow the store');
	await send('ashlar-sort:change', { field: 'name', direction: 'desc' });
	assert((await shown()).join() === names(SEED, '', '', 'desc').join(), 'sort through the coordinator');
	await page.evaluate(() => { window.__before = new Map(rr.rows().map(r => [r.getAttribute(rr.ID), r])); });
	await send('ashlar-search:change', { term: 'o' });
	assert((await shown()).join() === names(SEED, 'o', '', 'desc').join(), 'search through the coordinator keeps the sort');

	const kept = await page.evaluate(() => {
		const common = rr.rows().filter(r => __before.has(r.getAttribute(rr.ID)));
		return { n: common.length, same: common.every(r => __before.get(r.getAttribute(rr.ID)) === r) };
	});
	assert(kept.n === 6 && kept.same, 'the rows that stay after a query change are the same elements');

	await page.evaluate(() => { rr.type(rr.row(1), '.nt', 'typed X', 2, 4); window.__x = rr.row(1); window.__y = rr.row(6); });
	await send('ashlar-data-coordinator:request-update', { id: 6, data: { name: 'zulu-o' } });
	const written = await page.evaluate(() => ({ order: rr.rows().map(r => r.querySelector('.nm').value), typed: rr.val(1, '.nt'), sameX: rr.row(1) === __x, sameY: rr.row(6) === __y, active: rr.active() }));
	const afterWrite = SEED.map(r => r.id === 6 ? Object.assign({}, r, { name: 'zulu-o' }) : r);
	assert(written.order.join() === names(afterWrite, 'o', '', 'desc').join(), 'a store write reaches the view in the right place');
	assert(written.sameX && written.sameY, 'a store write keeps the elements of the unaffected row and of the written row');
	assert(written.typed === 'typed X' && written.active && written.active.row === '1' && written.active.start === 2 && written.active.end === 4, 'typed text, focus and caret in an unaffected row survive a store write');

	await send('ashlar-filter:change', { key: 'tag', values: ['t1'] });
	assert((await shown()).join() === names(afterWrite, 'o', 't1', 'desc').join(), 'filter through the coordinator');
	await send('ashlar-search:change', { term: '' });
	await send('ashlar-filter:change', { key: 'tag', values: [] });
	await send('ashlar-sort:change', { field: 'name', direction: 'none' });
	assert((await shown()).join() === afterWrite.map(r => r.name).join(), 'clearing search, filter and sort shows the store order again');
}

run('ashlar-list and ashlar-table update rows in place (real components, real bundle)', async ({ page }) => {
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
			host.addEventListener('ashlar-table:request-data', () => requests++);
			const box = document.createElement('div');
			box.id = 'scroll3';
			box.appendChild(host);
			document.body.appendChild(box);
			for (let i = 0; i < 200 && !host.ashlarTable; i++) await Promise.resolve();
			const built = !!host.ashlarTable;
			if (built) host.ashlarTable.destroy();
			await rr.wait(150);
			return { built, requests };
		});
		assert(timer.built, 'the table was constructed within the microtask queue');
		assert(timer.requests === 0, 'a destroyed table does not dispatch ashlar-table:request-data from its start-up timer (' + timer.requests + ')');
	});

	// Data-driven HTML-based rendering (`data[i].html`, no <template>) across plain, virtual, and windowed modes
	for (const kind of ['list', 'table']) {
		for (const mode of ['plain', 'virtual', 'windowed']) {
			await section(kind + ' data[i].html (' + mode + ')', async () => {
				const N = mode === 'plain' ? 30 : 300;
				const win = mode === 'windowed' ? ' data-ashlar-' + kind + '-window="120" data-ashlar-' + kind + '-window-page="60"' : '';
				const markup = kind === 'list'
					? CSS + '<div id="scroll"><section id="v" data-ashlar-list="hr" data-ashlar-list-source="hr" data-ashlar-list-selectable' + win + '><ul data-ashlar-list-body></ul></section></div>'
					: CSS + '<div id="scroll"><section id="v" data-ashlar-table="hr" data-ashlar-table-source="hr" data-ashlar-table-select' + win + '><table><thead><tr><th data-ashlar-table-select-all></th><th data-ashlar-table-col="name">Name</th></tr></thead><tbody></tbody></table></section></div>';
				await open(page, { markup });
				const res = await page.evaluate(async ({ kind, mode, N }) => {
					const EVT = 'ashlar-' + kind;
					const NAME = kind === 'list' ? 'ashlarList' : 'ashlarTable';
					const ROW = kind === 'list' ? '[data-ashlar-item]' : 'tbody tr[data-ashlar-table-row]';
					const ID = kind === 'list' ? 'data-ashlar-item-id' : 'data-ashlar-table-row-id';
					const isSel = (row) => kind === 'list' ? row.classList.contains('ashlar-item-selected') : row.hasAttribute('data-ashlar-table-select-checked');
					const view = document.getElementById('v');
					const wait = ms => new Promise(r => setTimeout(r, ms));
					const frame = () => new Promise(r => requestAnimationFrame(() => r()));
					const settle = async () => { await wait(mode === 'windowed' ? 450 : 80); await frame(); await wait(30); };
					const rowHtml = (id, label, embeddedOnly) => {
						const attr = embeddedOnly ? ' ' + ID + '="' + id + '"' : '';
						const inner = '<input class="sel" type="checkbox" ' + (kind === 'list' ? 'data-ashlar-item-select' : 'data-ashlar-table-select-row') + ' aria-label="sel">'
							+ '<span class="lbl">' + label + '</span>'
							+ '<input class="nt" type="text" value="init ' + id + '" aria-label="note">'
							+ '<span class="bar" data-ashlar-progress="' + (Number(id) * 10) + '"></span>';
						const rec = { html: kind === 'list' ? '<li data-ashlar-item' + attr + '>' + inner + '</li>' : '<tr data-ashlar-table-row' + attr + '><td>' + inner + '</td><td>' + label + '</td></tr>' };
						if (!embeddedOnly) rec.id = id;
						return rec;
					};
					let dataset = Array.from({ length: N }, (_, i) => rowHtml(i + 1, 'Item ' + (i + 1), i % 2 === 1));
					if (mode === 'windowed') {
						view.addEventListener(EVT + ':request-data', e => {
							const d = e.detail;
							const offset = d.offset || 0;
							const limit = d.limit || dataset.length;
							setTimeout(() => view.dispatchEvent(new CustomEvent(EVT + ':set-data', {
								detail: { data: dataset.slice(offset, offset + limit), offset, total: dataset.length, filtered: dataset.length, queryGen: d.queryGen }
							})), 0);
						});
					}
					while (!view[NAME]) await wait(10);
					const push = async next => {
						dataset = next;
						if (mode === 'windowed') view.dispatchEvent(new CustomEvent(EVT + ':request-revalidate', { detail: {} }));
						else view.dispatchEvent(new CustomEvent(EVT + ':set-data', { detail: { data: dataset.slice(), total: dataset.length, filtered: dataset.length } }));
						await settle();
					};
					await push(dataset);

					const rows = () => Array.from(view.querySelectorAll(ROW));
					const rowOf = id => rows().find(r => r.getAttribute(ID) === String(id));

					// Arm focus, typed text, caret, selection, nested component check, and custom listener on row 2
					const r2 = rowOf(2);
					const bar2 = r2.querySelector('.bar').ashlarProgress;
					r2.querySelector('.sel').click();
					let r2Clicks = 0;
					r2.addEventListener('click', () => { r2Clicks++; });
					const nt2 = r2.querySelector('.nt');
					nt2.focus();
					nt2.value = 'draft 2';
					nt2.setSelectionRange(1, 5);

					// 1. Update row 4 HTML: row 2 and all other unaffected visible rows must keep exact DOM element
					const beforeUpdate = new Map(rows().map(r => [r.getAttribute(ID), r]));
					const nextUpdate = dataset.map((rec, idx) => idx === 3 ? rowHtml(4, 'Item 4 EDITED', true) : Object.assign({}, rec));
					await push(nextUpdate);
					const unaffectedSame = rows().filter(r => r.getAttribute(ID) !== '4').every(r => beforeUpdate.get(r.getAttribute(ID)) === r);
					const updatedText = rowOf(4).querySelector('.lbl').textContent === 'Item 4 EDITED';
					const focusKept = document.activeElement === nt2 && nt2.value === 'draft 2' && nt2.selectionStart === 1 && nt2.selectionEnd === 5;
					const selKept = isSel(rowOf(2)) && rowOf(2).querySelector('.sel').checked;
					const barKept = rowOf(2).querySelector('.bar').ashlarProgress === bar2;

					// 2. Reorder rows 1..6: all visible rows keep their exact DOM element
					const beforeReorder = new Map(rows().map(r => [r.getAttribute(ID), r]));
					const reordered = dataset.slice();
					const [moved] = reordered.splice(4, 1);
					reordered.unshift(moved);
					await push(reordered);
					const reorderOrder = rows().slice(0, 5).map(r => r.getAttribute(ID)).join(',');
					const reorderSame = rows().filter(r => beforeReorder.has(r.getAttribute(ID))).every(r => beforeReorder.get(r.getAttribute(ID)) === r);

					// 3. Delete row 3: remaining rows keep exact DOM element
					const beforeDel = new Map(rows().map(r => [r.getAttribute(ID), r]));
					const afterDelData = dataset.filter((_, idx) => idx !== 3); // removes id 3
					await push(afterDelData);
					const delGone = !rowOf(3);
					const delSame = rows().filter(r => beforeDel.has(r.getAttribute(ID))).every(r => beforeDel.get(r.getAttribute(ID)) === r);

					// 4. Insert row 999 at index 1: existing rows keep exact DOM element
					const beforeIns = new Map(rows().map(r => [r.getAttribute(ID), r]));
					const afterInsData = dataset.slice();
					afterInsData.splice(1, 0, rowHtml(999, 'Inserted 999', false));
					await push(afterInsData);
					const insAt = rows()[1].getAttribute(ID) === '999';
					const insSame = rows().filter(r => r.getAttribute(ID) !== '999' && beforeIns.has(r.getAttribute(ID))).every(r => beforeIns.get(r.getAttribute(ID)) === r);

					// Custom listener on row 2 still fires once (not duplicated, not lost)
					rowOf(2).querySelector('.lbl').click();
					const focusAfterAll = document.activeElement === nt2 && nt2.value === 'draft 2';

					// 5. Virtual scroll check for virtual & windowed modes
					let scrollOk = true;
					if (mode !== 'plain') {
						const sc = document.getElementById('scroll');
						const beforeScroll = new Map(rows().map(r => [r.getAttribute(ID), r]));
						sc.scrollTop = 700;
						await settle();
						const common = rows().filter(r => beforeScroll.has(r.getAttribute(ID)));
						scrollOk = common.length >= 2 && common.every(r => beforeScroll.get(r.getAttribute(ID)) === r);
						sc.scrollTop = 0;
						await settle();
					}

					// 6. Destroy guard: pending delivery does not render after destroy()
					let renderedAfter = 0;
					view.addEventListener(EVT + ':rendered', () => { renderedAfter++; });
					view[NAME].destroy();
					view.dispatchEvent(new CustomEvent(EVT + ':set-data', { detail: { data: [rowHtml(1, 'Late', false)], total: 1, filtered: 1 } }));
					await wait(120);

					return {
						count: beforeUpdate.size,
						unaffectedSame, updatedText, focusKept, selKept, barKept,
						reorderOrder, reorderSame, delGone, delSame, insAt, insSame,
						r2Clicks, focusAfterAll, scrollOk, renderedAfter
					};
				}, { kind, mode, N });
				assert(mode === 'plain' ? res.count === 30 : res.count >= 8 && res.count < 120, 'initial HTML mode rendered bounded rows (' + res.count + ')');
				assert(res.unaffectedSame && res.updatedText, 'HTML mode update: updated changed row and preserved DOM identity of all unaffected rows');
				assert(res.focusKept && res.selKept && res.barKept, 'HTML mode update: preserved focus, typed text, caret, selection, and nested ashlar-progress instance');
				assert(res.reorderOrder === '5,1,2,3,4' && res.reorderSame, 'HTML mode reorder: reordered and reused every existing element (' + res.reorderOrder + ')');
				assert(res.delGone && res.delSame, 'HTML mode delete: removed deleted row without recreating remaining rows');
				assert(res.insAt && res.insSame, 'HTML mode insert: inserted new row without recreating existing rows');
				assert(res.r2Clicks === 1 && res.focusAfterAll, 'HTML mode interaction: row listener fired once without duplication and focus survived moves');
				assert(res.scrollOk, 'HTML mode virtual scroll: windowing preserved surviving row elements');
				assert(res.renderedAfter === 0, 'HTML mode destroy: zero renders after component destruction');
			});
		}
	}

	// SSR mode (`!isDataDriven`): boot, search, filter, and sort preserve exact authored DOM elements
	for (const kind of ['list', 'table']) {
		await section(kind + ' SSR mode preserves authored DOM identity across boot, search, filter, and sort', async () => {
			const markup = kind === 'list'
				? CSS + '<section id="v" data-ashlar-list="ssr" data-ashlar-list-selectable><ul data-ashlar-list-body>'
					+ '<li data-ashlar-item data-ashlar-item-id="1" data-group="a"><input type="checkbox" data-ashlar-item-select><span data-ashlar-list-field="name">Charlie</span><input class="nt" value="n1"><span class="bar" data-ashlar-progress="20"></span></li>'
					+ '<li data-ashlar-item data-ashlar-item-id="2" data-group="b"><input type="checkbox" data-ashlar-item-select><span data-ashlar-list-field="name">Alpha</span><input class="nt" value="n2"><span class="bar" data-ashlar-progress="40"></span></li>'
					+ '<li data-ashlar-item data-ashlar-item-id="3" data-group="a"><input type="checkbox" data-ashlar-item-select><span data-ashlar-list-field="name">Bravo</span><input class="nt" value="n3"><span class="bar" data-ashlar-progress="60"></span></li>'
					+ '</ul></section>'
				: CSS + '<section id="v" data-ashlar-table="ssr" data-ashlar-table-select><table><thead><tr><th data-ashlar-table-select-all></th><th data-ashlar-table-col="name">Name</th></tr></thead><tbody>'
					+ '<tr data-ashlar-table-row data-ashlar-table-row-id="1" data-group="a"><td><input type="checkbox" data-ashlar-table-select-row></td><td>Charlie <input class="nt" value="n1"><span class="bar" data-ashlar-progress="20"></span></td></tr>'
					+ '<tr data-ashlar-table-row data-ashlar-table-row-id="2" data-group="b"><td><input type="checkbox" data-ashlar-table-select-row></td><td>Alpha <input class="nt" value="n2"><span class="bar" data-ashlar-progress="40"></span></td></tr>'
					+ '<tr data-ashlar-table-row data-ashlar-table-row-id="3" data-group="a"><td><input type="checkbox" data-ashlar-table-select-row></td><td>Bravo <input class="nt" value="n3"><span class="bar" data-ashlar-progress="60"></span></td></tr>'
					+ '</tbody></table></section>';
			// Capture exact pre-init DOM references in `before` script before Ashlar boots
			const before = `document.addEventListener('readystatechange', () => {}); window.__preBoot = Array.from(document.querySelectorAll('${kind === 'list' ? '[data-ashlar-item]' : 'tbody tr'}'));`;
			await open(page, { markup, script: before });
			const ssr = await page.evaluate(async kind => {
				const NAME = kind === 'list' ? 'ashlarList' : 'ashlarTable';
				const ROW = kind === 'list' ? '[data-ashlar-item]' : 'tbody tr[data-ashlar-table-row]';
				const ID = kind === 'list' ? 'data-ashlar-item-id' : 'data-ashlar-table-row-id';
				const view = document.getElementById('v');
				while (!view[NAME]) await new Promise(r => setTimeout(r, 10));
				const rows = () => Array.from(view.querySelectorAll(ROW));
				const ids = () => rows().map(r => r.getAttribute(ID)).join(',');
				const bootKept = rows().length === 3 && rows().every((r, i) => r === window.__preBoot[i]);

				const r3 = rows()[2];
				const bar3 = r3.querySelector('.bar').ashlarProgress;
				let clicks = 0;
				r3.addEventListener('click', () => { clicks++; });
				const nt3 = r3.querySelector('.nt');
				nt3.focus();
				nt3.value = 'ssr typed';
				nt3.setSelectionRange(0, 3);

				// Sort ascending by name -> Alpha (2), Bravo (3), Charlie (1)
				view.dispatchEvent(new CustomEvent('ashlar-sort:change', { bubbles: true, cancelable: true, detail: kind === 'list' ? { field: 'name', direction: 'asc' } : { column: 1, direction: 'asc' } }));
				const sortedOrder = ids();
				const sortKept = rows().every(r => window.__preBoot.includes(r)) && document.activeElement === nt3 && nt3.value === 'ssr typed';

				// Filter group=a -> Bravo (3), Charlie (1)
				view.dispatchEvent(new CustomEvent('ashlar-filter:change', { bubbles: true, cancelable: true, detail: { key: 'group', values: ['a'] } }));
				const filteredOrder = ids();
				const filterKept = rows()[0] === r3 && document.activeElement === nt3 && nt3.value === 'ssr typed' && r3.querySelector('.bar').ashlarProgress === bar3;

				// Clear filter -> Alpha (2), Bravo (3), Charlie (1)
				view.dispatchEvent(new CustomEvent('ashlar-filter:change', { bubbles: true, cancelable: true, detail: { key: 'group', values: [] } }));
				const restoredOrder = ids();
				const allOriginal = rows().every(r => window.__preBoot.includes(r));
				r3.click();

				return { bootKept, sortedOrder, sortKept, filteredOrder, filterKept, restoredOrder, allOriginal, clicks };
			}, kind);
			assert(ssr.bootKept, 'SSR boot kept all 3 pre-rendered DOM elements without innerHTML replacement');
			assert(ssr.sortedOrder === '2,3,1' && ssr.sortKept, 'SSR sort reordered authored elements in place and preserved focus/typed input (' + ssr.sortedOrder + ')');
			assert(ssr.filteredOrder === '3,1' && ssr.filterKept, 'SSR filter preserved surviving authored elements, focus, and nested ashlar-progress (' + ssr.filteredOrder + ')');
			assert(ssr.restoredOrder === '2,3,1' && ssr.allOriginal && ssr.clicks === 1, 'SSR clearing filter restored the exact original elements and single listener');
		});
	}

	// Token-less ashlar-table template (column-mapped data-ashlar-table-col) and ashlar-list generated-span fallback
	await section('token-less ashlar-table template and generated-span ashlar-list preserve keyed DOM identity', async () => {
		const markup = CSS
			+ '<section id="vl" data-ashlar-list="gen" data-ashlar-list-source="gen"><ul data-ashlar-list-body></ul></section>'
			+ '<section id="vt" data-ashlar-table="col" data-ashlar-table-source="col"><table><thead><tr><th data-ashlar-table-col="name">Name</th><th data-ashlar-table-col="role">Role</th></tr></thead><tbody></tbody></table>'
			+ '<template data-ashlar-template="col-row"><tr data-ashlar-table-row data-ashlar-table-cell-attr="role:data-role"><td>—</td><td>—</td></tr></template></section>';
		await open(page, { markup });
		const out = await page.evaluate(async () => {
			const vl = document.getElementById('vl');
			const vt = document.getElementById('vt');
			while (!vl.ashlarList || !vt.ashlarTable) await new Promise(r => setTimeout(r, 10));
			const initial = [{ id: 'a', name: 'Ana', role: 'dev' }, { id: 'b', name: 'Bojan', role: 'ops' }, { id: 'c', name: 'Cvetan', role: 'qa' }];
			vl.dispatchEvent(new CustomEvent('ashlar-list:set-data', { detail: { data: initial } }));
			vt.dispatchEvent(new CustomEvent('ashlar-table:set-data', { detail: { data: initial } }));

			const lBefore = Array.from(vl.querySelectorAll('[data-ashlar-item]'));
			const tBefore = Array.from(vt.querySelectorAll('tbody tr[data-ashlar-table-row]'));

			const updated = [{ id: 'c', name: 'Cvetan', role: 'qa' }, { id: 'a', name: 'Ana Edited', role: 'lead' }];
			vl.dispatchEvent(new CustomEvent('ashlar-list:set-data', { detail: { data: updated } }));
			vt.dispatchEvent(new CustomEvent('ashlar-table:set-data', { detail: { data: updated } }));

			const lAfter = Array.from(vl.querySelectorAll('[data-ashlar-item]'));
			const tAfter = Array.from(vt.querySelectorAll('tbody tr[data-ashlar-table-row]'));

			return {
				listSameC: lAfter[0] === lBefore[2],
				listSameA: lAfter[1] === lBefore[0],
				listTextA: lAfter[1].querySelector('[data-ashlar-field="name"]').textContent,
				tableSameC: tAfter[0] === tBefore[2],
				tableSameA: tAfter[1] === tBefore[0],
				tableTextA: tAfter[1].cells[0].textContent,
				tableAttrA: tAfter[1].getAttribute('data-role')
			};
		});
		assert(out.listSameC && out.listSameA && out.listTextA === 'Ana Edited', 'generated-span ashlar-list reused keyed elements across reorder, delete, and field edit');
		assert(out.tableSameC && out.tableSameA && out.tableTextA === 'Ana Edited' && out.tableAttrA === 'lead', 'token-less column-mapped ashlar-table reused keyed elements across reorder, delete, and cell edit');
	});

	// Unkeyed `data[i].html` (no `id`, no `data-ashlar-*-id`): distinct payloads replace safely without misattributing state, while virtual scrolling preserves visible elements
	for (const kind of ['list', 'table']) {
		await section(kind + ' unkeyed data[i].html replaces across distinct payloads and reuses across scroll', async () => {
			const markup = kind === 'list'
				? CSS + '<div id="scroll"><section id="v" data-ashlar-list="uk" data-ashlar-list-source="uk"><ul data-ashlar-list-body></ul></section></div>'
				: CSS + '<div id="scroll"><section id="v" data-ashlar-table="uk" data-ashlar-table-source="uk"><table><thead><tr><th>Name</th></tr></thead><tbody></tbody></table></section></div>';
			await open(page, { markup });
			const uk = await page.evaluate(async kind => {
				const EVT = 'ashlar-' + kind;
				const ROW = kind === 'list' ? '[data-ashlar-item]' : 'tbody tr[data-ashlar-table-row]';
				const view = document.getElementById('v');
				const wait = ms => new Promise(r => setTimeout(r, ms));
				const frame = () => new Promise(r => requestAnimationFrame(() => r()));
				while (!view[kind === 'list' ? 'ashlarList' : 'ashlarTable']) await wait(10);
				const make = n => Array.from({ length: n }, (_, i) => ({
					html: kind === 'list' ? '<li data-ashlar-item><input class="nt" value="">Item ' + i + '</li>' : '<tr data-ashlar-table-row><td><input class="nt" value="">Item ' + i + '</td></tr>'
				}));
				view.dispatchEvent(new CustomEvent(EVT + ':set-data', { detail: { data: make(250), total: 250, filtered: 250 } }));
				await wait(80); await frame();
				const firstRows = Array.from(view.querySelectorAll(ROW));
				firstRows[0].querySelector('.nt').value = 'typed on unkeyed 0';

				// Virtual scroll over the SAME dataset preserves in-window unkeyed elements
				document.getElementById('scroll').scrollTop = 350;
				await wait(80); await frame();
				const scrolledRows = Array.from(view.querySelectorAll(ROW));
				const scrollOverlap = scrolledRows.filter(r => firstRows.includes(r)).length;

				// A new distinct unkeyed payload replaces unkeyed elements cleanly so typed state is not misattributed
				document.getElementById('scroll').scrollTop = 0;
				view.dispatchEvent(new CustomEvent(EVT + ':set-data', { detail: { data: make(250), total: 250, filtered: 250 } }));
				await wait(80); await frame();
				const replacedRows = Array.from(view.querySelectorAll(ROW));
				const distinctReplaced = replacedRows.every(r => !firstRows.includes(r)) && replacedRows[0].querySelector('.nt').value === '';

				return { scrollOverlap, distinctReplaced };
			}, kind);
			assert(uk.scrollOverlap >= 2, 'unkeyed HTML virtual scroll preserved overlapping visible elements (' + uk.scrollOverlap + ')');
			assert(uk.distinctReplaced, 'unkeyed HTML replaced elements cleanly on a new unkeyed payload without leaking typed input state');
		});
	}

	// Text bindings: a plain element keeps its text node, a formatter's element gets a new one and formats it
	const TEXT_CELLS = '<b class="plain">{{ name }}</b><b class="opt">{{ flag }}</b><b class="mix">No. {{ id }} of <i>{{ tag }}</i>!</b><b class="late">{{ qty }}</b>'
		+ '<b class="num" data-ashlar-number>{{ qty }}</b><b class="dt" data-ashlar-date="yyyy-MM-dd">{{ due }}</b>';
	for (const kind of ['list', 'table']) {
		await section(kind + ' text bindings', async () => {
			const markup = (kind === 'list'
				? listMarkup('virtual').replace('</li></template>', TEXT_CELLS + '</li></template>')
				: tableMarkup('virtual').replace('</tr></template>', '<td>' + TEXT_CELLS + '</td></tr></template>'))
				+ '<style>.opt:empty { padding-left: 7px; }</style>';
			await open(page, { markup, script: driver({ kind, mode: 'virtual', n: 1000 }) });
			await page.evaluate(() => rr.ready());
			const r = await page.evaluate(async () => {
				const cell = (id, name) => rr.row(id).querySelector('.' + name);
				const text = (id, name) => cell(id, name).textContent;
				const out = {};

				const plain = cell(2, 'plain');
				const node = plain.firstChild;
				await rr.edit(2, { name: 'changed' });
				out.plain = { text: text(2, 'plain'), sameNode: cell(2, 'plain') === plain && plain.firstChild === node };

				const opt = cell(2, 'opt');
				const optNode = opt.firstChild;
				await rr.edit(2, { flag: '' });
				out.empty = { text: opt.textContent, matches: opt.matches(':empty'), pad: getComputedStyle(opt).paddingLeft };
				await rr.edit(2, { flag: 'back' });
				out.back = { text: opt.textContent, sameNode: opt.firstChild === optNode, pad: getComputedStyle(opt).paddingLeft };

				cell(3, 'plain').innerHTML = '<em>by page code</em>';
				await rr.edit(3, { name: 'after replace' });
				out.replaced = cell(3, 'plain').innerHTML;
				await rr.edit(3, { name: 'and again' });
				out.again = cell(3, 'plain').innerHTML;
				cell(3, 'plain').textContent = '';
				await rr.edit(3, { name: 'after clear' });
				out.cleared = cell(3, 'plain').innerHTML;
				cell(3, 'plain').append(document.createElement('em'));
				await rr.edit(3, { name: 'after append' });
				out.appended = cell(3, 'plain').innerHTML;

				await rr.edit(4, { tag: 'T' });
				out.mixed = cell(4, 'mix').innerHTML;

				cell(4, 'late').setAttribute('data-ashlar-number', '');
				await rr.wait(30);
				await rr.edit(4, { qty: 7654321 });
				out.late = text(4, 'late');
				out.num = text(4, 'num');
				await rr.edit(4, { due: 1735689600 });
				out.dt = text(4, 'dt');

				document.getElementById('scroll').scrollTop = 20000;
				await rr.settle();
				const iso = s => { const d = new Date(s * 1000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
				const wrong = rr.rows().filter(row => {
					const id = Number(row.getAttribute(rr.ID));
					const has = (name, value) => row.querySelector('.' + name).textContent === value;
					return !(has('plain', 'name ' + id) && has('num', (id * 1000).toLocaleString('en')) && has('dt', iso(1700000000 + id * 86400)) && has('mix', 'No. ' + id + ' of t' + (id % 3) + '!'));
				});
				out.scrolled = { first: Number(rr.ids()[0]), wrong: wrong.length, sample: wrong[0] && wrong[0].outerHTML };
				return out;
			});
			assert(r.plain.text === 'changed' && r.plain.sameNode, 'a plain element shows the new value in the same text node (' + JSON.stringify(r.plain) + ')');
			assert(r.empty.text === '' && r.empty.matches && r.empty.pad === '7px', 'an empty value leaves the element :empty (' + JSON.stringify(r.empty) + ')');
			assert(r.back.text === 'back' && r.back.sameNode && r.back.pad === '0px', 'a value after an empty one uses the same text node (' + JSON.stringify(r.back) + ')');
			assert(r.replaced === 'after replace' && r.again === 'and again', 'content replaced by page code is still updated (' + r.replaced + ', ' + r.again + ')');
			assert(r.cleared === 'after clear' && r.appended === 'after append', 'so is content that page code cleared or added to (' + r.cleared + ', ' + r.appended + ')');
			assert(r.mixed === 'No. 4 of <i>T</i>!', 'text mixed with elements is updated in place (' + r.mixed + ')');
			assert(r.late === '7,654,321', 'a formatter attribute added after the render keeps its format (' + r.late + ')');
			assert(r.num === '7,654,321' && r.dt === '2025-01-01', 'number and date read from the text stay formatted (' + r.num + ', ' + r.dt + ')');
			assert(r.scrolled.first > 100 && r.scrolled.wrong === 0, 'every row shows its own record after a jump to row ' + r.scrolled.first + ' (' + r.scrolled.wrong + ' wrong ' + r.scrolled.sample + ')');
		});
	}

	if (failures.length) throw new Error(failures.length + ' section(s) failed:\n  - ' + failures.join('\n  - '));
});
