import { run, assert, sleep, BASE_URL } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

// renderList / fill / template cache in components/ashlar-core/template.js, driven on a real
// page (getting-started.html loads the built bundle and has <body data-ashlar-debug>).
// The test injects its own host, templates and helper (window.__rl); nothing on the page is reused.
// Must run after the bundle was rebuilt.

const PAGE_URL = BASE_URL + 'getting-started.html';
const failures = [];

run('ashlar-core renderList / fill / template cache', async ({ page }) => {

	function section(title) {
		console.log(`\n--- ${title} ---`);
	}

	async function guarded(title, fn) {
		section(title);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
		}
	}

	await page.goto(PAGE_URL, { waitUntil: 'load' });
	await page.waitForFunction(() => window.Ashlar && typeof window.Ashlar.renderList === 'function', { timeout: 10000 });

	await page.evaluate(() => {
		document.body.insertAdjacentHTML('beforeend',
			'<section id="rl-host"><ul id="rl-list"></ul></section>' +
			'<template data-ashlar-template="rl-row"><li><input><span data-ashlar-field="label"></span></li></template>' +
			'<template data-ashlar-template="rl-prow"><li><input><span data-ashlar-field="label"></span><div data-ashlar-progress="40"></div></li></template>' +
			'<template data-ashlar-template="rl-nrow"><li><span data-ashlar-field="name"></span></li></template>');

		const list = document.getElementById('rl-list');
		const state = { fills: 0, obs: null, warns: [] };
		const origWarn = console.warn;
		console.warn = function () {
			state.warns.push(Array.prototype.slice.call(arguments).map(String).join(' '));
		};

		const rows = () => Array.from(list.children);
		const mk = (n, prefix) => Array.from({ length: n }, (_, i) => ({ k: (prefix || 'k') + i, label: 'L' + i }));
		const fillRow = (el, it) => { state.fills++; window.Ashlar.fill(el, { label: it.label }); };

		window.__rl = {
			list,
			state,
			mk,
			rows,
			keys: () => rows().map(r => r.getAttribute('data-ashlar-render-key')),
			labels: () => rows().map(r => { const s = r.querySelector('span'); return s ? s.textContent : null; }),
			render(items, fillFn, tpl, target) {
				window.Ashlar.renderList(target || list, items, tpl || 'rl-row', it => it.k, fillFn || fillRow, 'ashlar-core');
			},
			watch(target) {
				const t = target || list;
				state.obs = new MutationObserver(() => {});
				state.obs.observe(t, { childList: true, attributes: true, characterData: true, subtree: true });
				state.target = t;
			},
			stop() {
				const records = state.obs.takeRecords();
				state.obs.disconnect();
				const added = new Set();
				let ownAdds = 0;
				for (const r of records) {
					if (r.type === 'childList' && r.target === state.target) {
						r.addedNodes.forEach(n => added.add(n));
						ownAdds += r.addedNodes.length;
					}
				}
				return {
					total: records.length,
					targets: records.map(r => r.target.nodeName),
					distinctAdded: added.size,
					ownChildList: records.filter(r => r.type === 'childList' && r.target === state.target).length
				};
			},
			resetWarns() { state.warns.length = 0; },
			restoreWarn() { console.warn = origWarn; }
		};
	});

	const rl = (fn, ...args) => page.evaluate(fn, ...args);

	// ─── 1 ─────────────────────────────────────────────────────

	await guarded('1. first render of 5 rows', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.render(r.mk(5));
			return { keys: r.keys(), labels: r.labels() };
		});
		assert(JSON.stringify(out.keys) === JSON.stringify(['k0', 'k1', 'k2', 'k3', 'k4']), 'five rows in item order');
		assert(JSON.stringify(out.labels) === JSON.stringify(['L0', 'L1', 'L2', 'L3', 'L4']), 'labels are filled');
	});

	// ─── 2 ─────────────────────────────────────────────────────

	await guarded('2. no-op render', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			const before = r.rows();
			r.watch();
			r.render(r.mk(5));
			const rec = r.stop();
			const after = r.rows();
			return { total: rec.total, same: before.length === after.length && before.every((e, i) => e === after[i]) };
		});
		assert(out.total === 0, 'the same items produce zero DOM mutation records');
		assert(out.same, 'every row element is the same node');
	});

	// ─── 3 ─────────────────────────────────────────────────────

	await guarded('3. one label changed in 50 rows', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			r.render(r.mk(50));
			const items = r.mk(50);
			items[20].label = 'changed';
			r.state.fills = 0;
			r.watch();
			r.render(items);
			const rec = r.stop();
			return { rec, fills: r.state.fills };
		});
		assert(out.rec.total === 1, 'exactly one mutation record');
		assert(out.rec.targets[0] === 'SPAN', 'the record targets the changed span');
		assert(out.fills === 50, 'the fill function still runs for every item');
	});

	// ─── 4 and 5 ───────────────────────────────────────────────

	await guarded('4. swap two rows of 1,000', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			const items = r.mk(1000);
			r.render(items);
			const next = items.slice();
			[next[2], next[999]] = [next[999], next[2]];
			r.watch();
			r.render(next);
			const rec = r.stop();
			return { rec, ok: r.keys().join() === next.map(i => i.k).join() };
		});
		assert(out.ok, 'order matches the new items');
		assert(out.rec.distinctAdded <= 2, 'at most two rows were moved (' + out.rec.distinctAdded + ')');
	});

	await guarded('5. first to last in 1,000, reverse in 50', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			const items = r.mk(1000);
			r.render(items);
			const next = items.slice(1).concat(items[0]);
			r.watch();
			r.render(next);
			const rec = r.stop();
			const first = { rec, ok: r.keys().join() === next.map(i => i.k).join() };

			r.list.textContent = '';
			const small = r.mk(50);
			r.render(small);
			const before = r.rows();
			const reversed = small.slice().reverse();
			r.render(reversed);
			const after = r.rows();
			const second = {
				ok: r.keys().join() === reversed.map(i => i.k).join(),
				same: before.every(e => after.indexOf(e) !== -1) && after.length === before.length
			};
			return { first, second };
		});
		assert(out.first.ok, 'first-to-last order is right');
		assert(out.first.rec.distinctAdded === 1, 'only one row moved (' + out.first.rec.distinctAdded + ')');
		assert(out.second.ok, 'reverse order is right');
		assert(out.second.same, 'the reversed rows are the same elements');
	});

	// ─── 6 ─────────────────────────────────────────────────────

	await guarded('6. insert, delete, empty, replace', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			const res = {};
			const check = (name, items) => {
				r.render(items);
				res[name] = r.keys().join() === items.map(i => i.k).join() && r.labels().join() === items.map(i => i.label).join();
			};
			r.list.textContent = '';
			const base = r.mk(6);
			r.render(base);
			const old = r.rows();
			const extra = { k: 'x', label: 'LX' };
			check('insertStart', [extra].concat(base));
			check('insertMiddle', base.slice(0, 3).concat(extra, base.slice(3)));
			check('insertEnd', base.concat(extra));
			check('deleteFirst', base.slice(1));
			check('deleteMiddle', base.slice(0, 2).concat(base.slice(3)));
			check('deleteLast', base.slice(0, 5));
			r.render([]);
			res.emptyNodes = r.list.childNodes.length;
			r.render(base);
			const kept = r.rows();
			res.replaceOld = kept.some(e => old.indexOf(e) !== -1);
			const fresh = r.mk(4, 'n');
			check('replace', fresh);
			res.oldGone = r.rows().every(e => kept.indexOf(e) === -1);
			return res;
		});
		for (const name of ['insertStart', 'insertMiddle', 'insertEnd', 'deleteFirst', 'deleteMiddle', 'deleteLast', 'replace']) {
			assert(out[name] === true, name + ' gives the right order and labels');
		}
		assert(out.emptyNodes === 0, 'an empty list leaves zero child nodes');
		assert(out.oldGone, 'a full replacement removes the old rows');
	});

	// ─── 7 ─────────────────────────────────────────────────────

	await guarded('7. special keys', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			const keys = ['constructor', 'toString', '__proto__', '0', '', '1'];
			const items = keys.map((k, i) => ({ k, label: 'L' + i }));
			let threw = null;
			let first = [];
			let second = [];
			let sameEls = false;
			try {
				r.render(items);
				first = r.rows();
				r.render(items.slice().reverse());
				second = r.rows();
				sameEls = first.length === 6 && second.length === 6 && first.every(e => second.indexOf(e) !== -1);
			} catch (e) {
				threw = e.message;
			}
			return { threw, n: first.length, sameEls, order: r.keys().join('|'), expect: keys.slice().reverse().join('|') };
		});
		assert(out.threw === null, 'no exception');
		assert(out.n === 6, 'six rows rendered');
		assert(out.sameEls, 'the reversed render keeps the same six elements, including the empty key');
		assert(out.order === out.expect, 'reversed order is right');
	});

	// ─── 8 ─────────────────────────────────────────────────────

	await guarded('8. duplicate keys', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			window.Ashlar.debug = true;
			r.resetWarns();
			const dup = (keys) => keys.map((k, i) => ({ k, label: k + i }));
			r.render(dup(['a', 'b', 'b']));
			const first = r.rows();
			const warnsAfterFirst = r.state.warns.filter(w => w.indexOf('duplicate keys') !== -1);
			r.resetWarns();
			r.render(dup(['a', 'b', 'b']));
			const second = r.rows();
			const same = first.length === 3 && second.length === 3 && first.every((e, i) => e === second[i]);
			r.render(dup(['a', 'b', 'b', 'b']));
			const four = r.rows().length;
			window.Ashlar.debug = false;
			return { n: first.length, same, four, warnsAfterFirst };
		});
		assert(out.n === 3, 'a, b, b renders three rows');
		assert(out.same, 'the same render keeps the same three elements');
		assert(out.four === 4, 'a, b, b, b renders four rows');
		assert(out.warnsAfterFirst.length === 1, 'dev: one warning for the call');
		assert(out.warnsAfterFirst[0].indexOf('"b"') !== -1, 'the warning names the key "b"');

		const prod = await rl(() => {
			const r = window.__rl;
			const attr = document.body.getAttribute('data-ashlar-debug');
			document.body.removeAttribute('data-ashlar-debug');
			window.Ashlar.debug = false;
			const gate = window.Ashlar.hasActiveDebug ? window.Ashlar.hasActiveDebug() : null;
			const sink = !!window.Ashlar._debugSink;
			let warns = null;
			if (!sink && gate !== true) {
				r.list.textContent = '';
				r.resetWarns();
				r.render([{ k: 'a', label: 'a' }, { k: 'a', label: 'a' }]);
				warns = r.state.warns.filter(w => w.indexOf('duplicate keys') !== -1).length;
			}
			if (attr !== null) document.body.setAttribute('data-ashlar-debug', attr);
			return { sink, gate, warns };
		});
		if (prod.warns === null) {
			console.log(`  skipped production check (debug sink present: ${prod.sink}, gate: ${prod.gate})`);
		} else {
			assert(prod.warns === 0, 'production: no duplicate-key warning');
		}
	});

	// ─── 9 ─────────────────────────────────────────────────────

	await guarded('9. focus, text, selection, listener, nested instance', async () => {
		await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			window.__items = r.mk(30);
			r.render(window.__items, null, 'rl-prow');
		});
		await sleep(150);
		await page.evaluate(() => {
			const row = window.__rl.rows()[10];
			window.__row10 = row;
			window.__prog = row.querySelector('[data-ashlar-progress]').ashlarProgress;
			window.__clicked = 0;
			row.addEventListener('click', () => { window.__clicked++; });
			row.querySelector('input').focus();
		});
		await page.keyboard.type('hello');
		await page.evaluate(() => {
			window.__row10.querySelector('input').setSelectionRange(1, 3);
		});

		const probe = () => page.evaluate(() => {
			const row = window.__row10;
			const input = row.querySelector('input');
			const before = window.__clicked;
			row.dispatchEvent(new MouseEvent('click', { bubbles: true }));
			return {
				focused: document.activeElement === input,
				value: input.value,
				sel: input.selectionStart + '..' + input.selectionEnd,
				listener: window.__clicked === before + 1,
				progress: row.querySelector('[data-ashlar-progress]').ashlarProgress === window.__prog && !!window.__prog,
				attached: row.parentNode === window.__rl.list
			};
		});
		const expectState = (s, label) => {
			assert(s.focused, label + ': the input is still the active element');
			assert(s.value === 'hello', label + ': typed text is kept');
			assert(s.sel === '1..3', label + ': selection is kept');
			assert(s.listener, label + ': the row listener still fires');
			assert(s.progress, label + ': the nested instance is the same object');
		};

		await page.evaluate(() => {
			const r = window.__rl;
			const items = window.__items.map(i => Object.assign({}, i));
			items[3].label = 'other';
			r.watch();
			r.render(items, null, 'rl-prow');
			window.__rec = r.stop();
		});
		const a = await probe();
		expectState(a, '(a) another label changed');
		assert(await page.evaluate(() => window.__rec.ownChildList === 0), '(a) zero childList records on the list');

		await page.evaluate(() => {
			const r = window.__rl;
			const items = window.__items.slice();
			[items[2], items[20]] = [items[20], items[2]];
			r.render(items, null, 'rl-prow');
		});
		await sleep(50);
		expectState(await probe(), '(b) two other rows swapped');

		const hasMove = await page.evaluate(() => typeof Element.prototype.moveBefore === 'function');
		if (hasMove) {
			await page.evaluate(() => {
				const r = window.__rl;
				const items = window.__items.slice();
				const moved = items.splice(10, 1)[0];
				items.push(moved);
				r.render(items, null, 'rl-prow');
			});
			await sleep(50);
			const c = await probe();
			console.log('  moveBefore path ran');
			expectState(c, '(c) the focused row moved to the end');
			assert(c.attached, '(c) the row is in the list');
		} else {
			console.log('  moveBefore not available, focus-through-move not asserted');
		}
		await sleep(50);
		assert((await probe()).progress, 'after a macrotask the nested instance is still the same object');
	});

	// ─── 10 ────────────────────────────────────────────────────

	await guarded('10. stray children', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			const items = r.mk(4);
			r.render(items);
			const before = r.rows();
			r.list.appendChild(document.createElement('p'));
			r.list.appendChild(document.createTextNode('stray'));
			r.render(items);
			const after = r.rows();
			return {
				noP: !r.list.querySelector(':scope > p'),
				nodes: r.list.childNodes.length,
				same: before.length === after.length && before.every((e, i) => e === after[i])
			};
		});
		assert(out.noP, 'the stray element is gone');
		assert(out.nodes === 4, 'no text node is left');
		assert(out.same, 'rows are identical');
	});

	// ─── 11 ────────────────────────────────────────────────────

	await guarded('11. a throwing fill function', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			const items = r.mk(5);
			r.render(items);
			const before = r.rows();
			let threw = false;
			try {
				r.render(items.slice().reverse(), (el, it, i) => {
					if (i === 2) throw new Error('boom');
					window.Ashlar.fill(el, { label: it.label });
				});
			} catch (e) {
				threw = e.message === 'boom';
			}
			const after = r.rows();
			return { threw, same: before.length === after.length && before.every((e, i) => e === after[i]) };
		});
		assert(out.threw, 'the call throws');
		assert(out.same, 'the list has the same five elements in the same order');
	});

	// ─── 12 ────────────────────────────────────────────────────

	await guarded('12. fill: null, undefined, empty, no-op writes', async () => {
		const out = await rl(() => {
			const make = () => {
				const root = document.createElement('div');
				root.innerHTML = '<span data-ashlar-field="a">x</span><a data-ashlar-attr="href:u" href="d"></a><b data-ashlar-show="s"></b><i data-ashlar-class="c:k"></i>';
				return root;
			};
			const fill = window.Ashlar.fill;
			const res = {};

			let el = make();
			fill(el, { a: null, u: null });
			res.nullText = el.querySelector('span').textContent;
			res.nullHref = el.querySelector('a').hasAttribute('href');

			el = make();
			fill(el, {});
			fill(el, { a: undefined, u: undefined });
			res.undefText = el.querySelector('span').textContent;
			res.undefHref = el.querySelector('a').getAttribute('href');

			el = make();
			fill(el, { a: '', u: '' });
			res.emptyText = el.querySelector('span').textContent;
			res.emptyHref = el.querySelector('a').getAttribute('href');

			el = make();
			const data = { a: 'text', u: 'h', s: true, k: true };
			fill(el, data);
			const obs = new MutationObserver(() => {});
			obs.observe(el, { childList: true, attributes: true, characterData: true, subtree: true });
			fill(el, data);
			res.again = obs.takeRecords().length;
			fill(el, { a: 'text2', u: 'h', s: true, k: true });
			res.oneChange = obs.takeRecords().length;
			obs.disconnect();
			return res;
		});
		assert(out.nullText === '', 'null clears the text');
		assert(out.nullHref === false, 'null removes the attribute');
		assert(out.undefText === 'x' && out.undefHref === 'd', 'missing and undefined write nothing');
		assert(out.emptyText === '' && out.emptyHref === '', 'an empty string is written as empty text and href=""');
		assert(out.again === 0, 'the same data again produces zero mutation records');
		assert(out.oneChange === 1, 'changing only one field produces exactly one record');
	});

	// ─── 13 ────────────────────────────────────────────────────

	await guarded('13. ownership of nested fillables and keyed rows', async () => {
		const out = await rl(() => {
			const host = document.getElementById('rl-host');
			host.insertAdjacentHTML('beforeend',
				'<section id="own-outer" data-ashlar-fillable><span data-ashlar-field="a"></span>' +
				'<div data-ashlar-fillable id="own-inner"><span data-ashlar-field="a">keep</span></div>' +
				'<p data-ashlar-fillable data-ashlar-field="a"></p>' +
				'<div data-ashlar-toggle><span data-ashlar-field="a"></span></div></section>');
			const outer = document.getElementById('own-outer');
			const inner = document.getElementById('own-inner');
			const text = () => ({
				span: outer.querySelector(':scope > span').textContent,
				p: outer.querySelector(':scope > p').textContent,
				toggle: outer.querySelector('[data-ashlar-toggle] span').textContent,
				keep: inner.querySelector('span').textContent
			});
			const res = {};
			window.Ashlar.fill(outer, { a: 'X' });
			res.filled = text();
			outer.dispatchEvent(new CustomEvent('ashlar-fill', { detail: null, bubbles: true }));
			res.cleared = text();
			window.Ashlar.ashlarFill(inner, { a: 'Y' });
			res.inner = inner.querySelector('span').textContent;

			host.insertAdjacentHTML('beforeend', '<section id="own-keyed"><h2 data-ashlar-field="name"></h2><ul id="own-ul"></ul></section>');
			const root = document.getElementById('own-keyed');
			const ul = document.getElementById('own-ul');
			window.Ashlar.renderList(ul, [{ k: '1', name: 'A' }, { k: '2', name: 'B' }], 'rl-nrow', it => it.k,
				(el, it) => window.Ashlar.fill(el, { name: it.name }), 'ashlar-core');
			window.Ashlar.fill(root, { name: 'Parent' });
			res.h2 = root.querySelector('h2').textContent;
			res.rows = Array.from(ul.children).map(li => li.textContent).join();
			window.Ashlar.fill(ul.children[0], { name: 'Z' });
			res.rowRoot = ul.children[0].textContent;
			return res;
		});
		assert(out.filled.span === 'X' && out.filled.p === 'X' && out.filled.toggle === 'X', 'outer span, its own fillable p and the toggle span are written');
		assert(out.filled.keep === 'keep', 'the nested fillable is left alone');
		assert(out.cleared.span === '' && out.cleared.p === '' && out.cleared.toggle === '', 'a null record clears the owned fields');
		assert(out.cleared.keep === 'keep', 'a null record leaves the nested fillable alone');
		assert(out.inner === 'Y', 'ashlarFill on the nested fillable fills it');
		assert(out.h2 === 'Parent', 'the heading is written');
		assert(out.rows === 'A,B', 'keyed rows are left alone by the ancestor fill');
		assert(out.rowRoot === 'Z', 'a row as the fill root is still written');
	});

	// ─── 14 ────────────────────────────────────────────────────

	await guarded('14. template cache', async () => {
		const out = await rl(() => {
			const r = window.__rl;
			const body = document.body;
			const res = {};
			const target = document.createElement('ul');
			document.getElementById('rl-host').appendChild(target);
			const add = (name, cls) => {
				const t = document.createElement('template');
				t.setAttribute('data-ashlar-template', name);
				t.innerHTML = '<li class="' + cls + '"></li>';
				body.appendChild(t);
				return t;
			};
			const classes = () => Array.from(target.children).map(c => c.className).join();
			const render = (keys) => window.Ashlar.renderList(target, keys.map(k => ({ k })), 'rl-swap', it => it.k, () => {}, 'ashlar-core');

			let t = add('rl-swap', 'v1');
			render(['a']);
			res.v1 = classes();
			t.remove();
			t = add('rl-swap', 'v2');
			render(['a', 'b']);
			res.v2 = classes();

			r.resetWarns();
			t.setAttribute('data-ashlar-template', 'rl-swap-renamed');
			render(['a', 'b', 'c']);
			res.renamedRows = target.children.length;
			res.renamedWarns = r.state.warns.filter(w => w.indexOf('Template "rl-swap" not found') !== -1).length;

			r.resetWarns();
			t.remove();
			render(['a', 'b', 'd']);
			res.removedRows = target.children.length;
			res.removedWarns = r.state.warns.filter(w => w.indexOf('Template "rl-swap" not found') !== -1).length;

			const c = add('constructor', 'cc');
			const box = document.createElement('ul');
			document.getElementById('rl-host').appendChild(box);
			let threw = null;
			try {
				window.Ashlar.renderList(box, [{ k: 'x' }], 'constructor', it => it.k, () => {}, 'ashlar-core');
			} catch (e) {
				threw = e.message;
			}
			res.ctor = threw === null ? box.children.length + ':' + box.firstElementChild.className : threw;
			c.remove();
			return res;
		});
		assert(out.v1 === 'v1', 'the first render uses the first template');
		assert(out.v2 === 'v1,v2', 'after replacing the template a new key renders from the new one');
		assert(out.renamedRows === 2, 'a renamed template renders no new row');
		assert(out.renamedWarns === 1, 'one "not found" warning after the rename');
		assert(out.removedRows === 2, 'a removed template renders no new row');
		assert(out.removedWarns === 1, 'one "not found" warning after the removal');
		assert(out.ctor === '1:cc', 'a template named constructor works');
	});

	// ─── 15 ────────────────────────────────────────────────────

	await guarded('15. fillTemplate prints nothing for null and undefined', async () => {
		const out = await rl(() => {
			document.body.insertAdjacentHTML('beforeend',
				'<template data-ashlar-template="rl-null"><li>{{ a }}|<b title="{{ a }}"></b></li></template>');
			const one = (item) => {
				const ul = document.createElement('ul');
				document.getElementById('rl-host').appendChild(ul);
				window.Ashlar.renderList(ul, [item], 'rl-null', it => it.id, () => {}, 'ashlar-core');
				const li = ul.firstElementChild;
				return { text: li.textContent, title: li.querySelector('b').getAttribute('title') };
			};
			return { nul: one({ id: 1, a: null }), undef: one({ id: 2, a: undefined }), zero: one({ id: 3, a: 0 }) };
		});
		assert(out.nul.text === '|' && out.nul.title === '', 'null prints an empty text and title=""');
		assert(out.undef.text === '|' && out.undef.title === '', 'undefined prints an empty text and title=""');
		assert(out.zero.text === '0|' && out.zero.title === '0', '0 is printed, it is not null');
	});

	// ─── 16 ────────────────────────────────────────────────────

	await guarded('16. duplicate keys on a page with no debug host and no sink', async () => {
		const page2 = await page.browser().newPage();
		const warns = [];
		page2.on('console', msg => { if (msg.type() === 'warning') warns.push(msg.text()); });
		try {
			await serve(page2);
			await open(page2, {
				markup: '<ul id="dup"></ul><template data-ashlar-template="dup-row"><li><span data-ashlar-field="label"></span></li></template>'
			});
			const gate = await page2.evaluate(() => ({
				sink: window.Ashlar._debugSink || null,
				host: document.querySelector('[data-ashlar-debug]'),
				root: document.documentElement.hasAttribute('data-ashlar-debug'),
				flag: window.Ashlar.debug === true
			}));
			assert(gate.sink === null && gate.host === null && !gate.root && !gate.flag, 'the page has no debug sink and no debug host');
			const out = await page2.evaluate(() => {
				const ul = document.getElementById('dup');
				const render = (keys) => window.Ashlar.renderList(ul, keys.map((k, i) => ({ k, label: k + i })), 'dup-row', it => it.k,
					(el, it) => window.Ashlar.fill(el, { label: it.label }), 'ashlar-core');
				const keys = () => Array.from(ul.children).map(c => c.getAttribute('data-ashlar-render-key')).join('');
				render(['a', 'b', 'b', 'c']);
				const first = Array.from(ul.children);
				const firstKeys = keys();
				render(['b', 'a', 'b', 'c']);
				const second = Array.from(ul.children);
				return {
					firstKeys,
					secondKeys: keys(),
					count: second.length,
					bReused: second[0] === first[1] && second[2] === first[2],
					aReused: second[1] === first[0],
					cReused: second[3] === first[3]
				};
			});
			assert(out.firstKeys === 'abbc', 'the first render gives four rows in order a, b, b, c');
			assert(out.count === 4 && out.secondKeys === 'babc', 'the second render gives four rows in order b, a, b, c');
			assert(out.bReused && out.aReused && out.cReused, 'the rows, both b rows included, are reused by identity');
			assert(warns.length === 0, 'no console warning was emitted (' + warns.join(' / ') + ')');
		} finally {
			await page2.close().catch(() => {});
		}
	});

	// ─── Timing probe ──────────────────────────────────────────

	await guarded('Timing probe: 10,000 rows', async () => {
		const t = await rl(() => {
			const r = window.__rl;
			r.list.textContent = '';
			const items = r.mk(10000);
			const time = (fn) => { const s = performance.now(); fn(); return Math.round((performance.now() - s) * 10) / 10; };
			const first = time(() => r.render(items));
			const noop = time(() => r.render(items));
			const next = items.map(i => Object.assign({}, i));
			next[5000].label = 'changed';
			const oneLabel = time(() => r.render(next));
			const swapped = next.slice();
			[swapped[10], swapped[9000]] = [swapped[9000], swapped[10]];
			const swap = time(() => r.render(swapped));
			return { first, noop, oneLabel, swap };
		});
		console.log(`  10,000 rows: first render ${t.first} ms, no-op ${t.noop} ms, one label changed ${t.oneLabel} ms, two rows swapped ${t.swap} ms`);
		assert(t.oneLabel < 750, 'one changed label is far below the 750 ms of the audit (' + t.oneLabel + ' ms)');
	});

	await page.evaluate(() => window.__rl.restoreWarn());

	if (failures.length) {
		console.error('\nFailed sections:');
		for (const f of failures) console.error('  - ' + f);
		throw new Error(`${failures.length} section(s) failed`);
	}
});
