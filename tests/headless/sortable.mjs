import { run, assert, sleep, BASE_URL } from './_harness.mjs';

// Every fact below is read from demo/admin/src/pages/sortable.html (live demos
// #sortable-simple, #sortable-handle, #sortable-tall, #sortable-toggle,
// #sortable-events) and components/sortable/src/sortable.js.

const PAGE_URL = BASE_URL + 'sortable.html';
const LISTS = ['sortable-simple', 'sortable-handle', 'sortable-tall', 'sortable-toggle', 'sortable-events'];
const SIMPLE_INIT = ['First item', 'Second item', 'Third item', 'Fourth item', 'Fifth item'];
const TALL_INIT = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
const EVENT_NAMES = [
	'ashlar-sortable:before-drag',
	'ashlar-sortable:drag-start',
	'ashlar-sortable:reordered',
	'ashlar-sortable:enabled',
	'ashlar-sortable:disabled',
	'ashlar-sortable:change'
];
const LOG_MAX = 10;

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

run('demo/admin/sortable.html', async ({ page }) => {

	// ─── Page helpers ──────────────────────────────────────────

	const failures = [];
	let mouseDown = false;

	async function section(title, fn) {
		console.log(`\n--- ${title} ---`);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
			if (mouseDown) {
				await page.mouse.up().catch(() => {});
				mouseDown = false;
			}
		}
	}

	async function load() {
		mouseDown = false;
		await page.goto(PAGE_URL, { waitUntil: 'load' });
		await page.evaluate(() => localStorage.clear());
		await page.reload({ waitUntil: 'load' });
		await page.waitForFunction(ids => ids.every(id => {
			const el = document.getElementById(id);
			return el && el.ashlarSortable;
		}), { timeout: 10000 }, LISTS);
		await page.evaluate(names => {
			window.__ev = [];
			window.__pid = null;
			document.addEventListener('pointerdown', e => { window.__pid = e.pointerId; }, true);
			names.forEach(name => document.addEventListener(name, e => {
				window.__ev.push({
					type: name,
					list: e.target.id,
					cancelable: e.cancelable,
					bubbles: e.bubbles,
					detail: {
						index: e.detail && e.detail.index,
						oldIndex: e.detail && e.detail.oldIndex,
						newIndex: e.detail && e.detail.newIndex,
						item: e.detail && e.detail.item ? e.detail.item.textContent.trim() : null
					}
				});
			}));
		}, EVENT_NAMES);
	}

	const order = id => page.evaluate(i => Array.from(document.getElementById(i).children)
		.map(li => li.textContent.trim()), id);

	const labels = id => page.evaluate(i => Array.from(document.getElementById(i).children)
		.map(li => (li.querySelector('strong') || li).textContent.trim()), id);

	const events = type => page.evaluate(t => window.__ev.filter(e => e.type === t), type);

	const frames = (n = 2) => page.evaluate(k => new Promise(res => {
		let i = 0;
		(function t() { if (++i >= k) res(); else requestAnimationFrame(t); })();
	}), n);

	// Waits for every running animation (CSS transitions included); cancelled ones reject, hence the catch.
	const settle = () => page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));

	// Sortable's own animations: WAAPI ones, not CSSTransition/CSSAnimation.
	const slides = id => page.evaluate(i => Array.from(document.getElementById(i).children)
		.flatMap(li => li.getAnimations())
		.filter(a => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation)).length, id);

	// Records, from before the drag, whether any frame saw a slide, and counts childList records.
	const watch = (id, idx) => page.evaluate((i, n) => {
		const list = document.getElementById(i);
		window.__dragNode = list.children[n];
		window.__draggedMoved = false;
		window.__mutCount = 0;
		window.__sawSlide = false;
		window.__stop = false;
		window.__mo = new MutationObserver(recs => {
			window.__mutCount += recs.length;
			for (const r of recs) {
				if ([...r.addedNodes, ...r.removedNodes].includes(window.__dragNode)) window.__draggedMoved = true;
			}
		});
		window.__mo.observe(list, { childList: true });
		(function tick() {
			const count = Array.from(list.children).flatMap(li => li.getAnimations())
				.filter(a => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation)).length;
			if (count > 0) window.__sawSlide = true;
			if (!window.__stop) requestAnimationFrame(tick);
		})();
	}, id, idx);

	const watched = () => page.evaluate(() => {
		window.__stop = true;
		window.__mo.disconnect();
		return { moved: window.__draggedMoved, count: window.__mutCount, sawSlide: window.__sawSlide };
	});

	const inlineStyles = id => page.evaluate(i => {
		const l = document.getElementById(i);
		return l.querySelectorAll('[style]').length + (l.hasAttribute('style') ? 1 : 0);
	}, id);

	const leftovers = id => page.evaluate(i => {
		const l = document.getElementById(i);
		return l.classList.contains('ashlar-sortable--active') ? 1 : l.querySelectorAll('.ashlar-sortable--dragging, [aria-grabbed]').length;
	}, id);

	// Center point of the grab element of child `idx` (the handle when the child has one, else the child).
	// For `mode` = 'text' the second span (label) of the child is used instead.
	async function point(id, idx, mode, frac) {
		return page.evaluate((i, n, m, f) => {
			const list = document.getElementById(i);
			list.scrollIntoView({ block: 'center' });
			const li = list.children[n];
			let el = li;
			if (m === 'handle') el = li.querySelector('[data-ashlar-sortable-handle]') || li;
			if (m === 'text') el = li.querySelector('span:not([data-ashlar-sortable-handle])');
			const r = el.getBoundingClientRect();
			if (m === 'target') {
				const t = li.getBoundingClientRect();
				return { x: t.left + t.width / 2, y: t.top + t.height * f };
			}
			return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
		}, id, idx, mode, frac);
	}

	async function moveTo(id, idx, frac, { settleFirst = true } = {}) {
		if (settleFirst) await settle();
		const dst = await point(id, idx, 'target', frac);
		await page.mouse.move(dst.x, dst.y, { steps: 6 });
		await frames(2);
	}

	async function hold(id, from, to, frac, opts = {}) {
		const mode = opts.grab || 'handle';
		if (opts.settleFirst !== false) await settle();
		const src = await point(id, from, mode, 0);
		await page.mouse.move(src.x, src.y);
		await page.mouse.down();
		mouseDown = true;
		await moveTo(id, to, frac, opts);
	}

	// Real mouse drag: press on `from`, move over `to`, release.
	async function drag(id, from, to, pos, opts = {}) {
		const mode = opts.grab || 'handle';
		await settle();
		const src = await point(id, from, mode, 0);
		const dst = await point(id, to, 'target', pos === 'before' ? 0.25 : 0.75);
		await page.mouse.move(src.x, src.y);
		await page.mouse.down();
		mouseDown = true;
		await page.mouse.move(dst.x, dst.y, { steps: 6 });
		await page.mouse.up();
		mouseDown = false;
	}

	async function release() {
		await page.mouse.up();
		mouseDown = false;
	}

	const expectOrder = async (id, expected, label) => {
		const actual = await order(id);
		assert(same(actual, expected), `${label}: expected [${expected.join(', ')}], got [${actual.join(', ')}]`);
	};

	const expectLabels = async (id, expected, label) => {
		const actual = await labels(id);
		assert(same(actual, expected), `${label}: expected [${expected.join(', ')}], got [${actual.join(', ')}]`);
	};

	// ─── Mount ─────────────────────────────────────────────────

	await section('Mount: instances and aria-roledescription', async () => {
		await load();
		for (const id of LISTS) {
			const role = await page.evaluate(i => document.getElementById(i).getAttribute('aria-roledescription'), id);
			assert(role === 'sortable list', `#${id} has aria-roledescription="sortable list"`);
		}
		const isEnabled = await page.evaluate(ids => ids.map(i => document.getElementById(i).ashlarSortable.isEnabled), LISTS);
		assert(isEnabled.every(Boolean), 'all five demo lists start enabled');
	});

	// ─── Sections 1-3: Live order, FLIP settle, event contract ─

	await section('Live DOM order, FLIP settle, and event contract', async () => {
		await load();
		await expectOrder('sortable-simple', SIMPLE_INIT, 'initial order');

		await watch('sortable-simple', 0);
		await hold('sortable-simple', 0, 2, 0.75);

		// 1. Live DOM order during held drag
		const live = ['Second item', 'Third item', 'First item', 'Fourth item', 'Fifth item'];
		await expectOrder('sortable-simple', live, 'live order during held drag');
		const mid = await page.evaluate(() => {
			const list = document.getElementById('sortable-simple');
			const moved = list.children[2];
			return {
				active: list.classList.contains('ashlar-sortable--active'),
				dragging: moved.classList.contains('ashlar-sortable--dragging'),
				grabbed: moved.getAttribute('aria-grabbed'),
				sameNode: moved === window.__dragNode
			};
		});
		assert(mid.active, 'container gets .ashlar-sortable--active during drag');
		assert(mid.dragging, 'dragged item gets .ashlar-sortable--dragging at its new slot');
		assert(mid.grabbed === 'true', 'dragged item gets aria-grabbed="true"');
		assert(mid.sameNode, 'dragged item at index 2 is the original DOM node');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'zero reordered events before release');

		await release();
		const w = await watched();
		assert(w.moved === false, 'dragged node was never added or removed by childList mutations');

		// 2. Sibling movement animates, then settles
		assert(w.sawSlide === true, 'at least one animation frame saw a WAAPI slide');
		await settle();
		assert((await slides('sortable-simple')) === 0, 'no running WAAPI slides after settle');
		assert((await inlineStyles('sortable-simple')) === 0, 'no inline style attributes on list or items');

		// 3. Final order and event contract
		await expectOrder('sortable-simple', live, 'final order after release');
		assert((await leftovers('sortable-simple')) === 0, 'all drag classes and aria-grabbed cleaned up after release');

		const before = await events('ashlar-sortable:before-drag');
		assert(before.length === 1 && before[0].cancelable === true && before[0].detail.index === 0,
			'ashlar-sortable:before-drag fires once, cancelable, index 0');
		const start = await events('ashlar-sortable:drag-start');
		assert(start.length === 1 && start[0].list === 'sortable-simple' && start[0].cancelable === false
			&& start[0].detail.index === 0 && start[0].detail.item === 'First item',
			'ashlar-sortable:drag-start fires once, not cancelable, detail { item: First item, index: 0 }');
		const re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].cancelable === false
			&& re[0].detail.oldIndex === 0 && re[0].detail.newIndex === 2 && re[0].detail.item === 'First item',
			'ashlar-sortable:reordered fires once, not cancelable, detail { item: First item, oldIndex: 0, newIndex: 2 }');
	});

	// ─── Section 4: Several position changes in one drag ───────

	await section('Several position changes in one drag', async () => {
		await load();
		await hold('sortable-simple', 1, 4, 0.75);
		await expectOrder('sortable-simple', ['First item', 'Third item', 'Fourth item', 'Fifth item', 'Second item'], 'after moving Second onto Fifth');

		await moveTo('sortable-simple', 0, 0.25);
		await expectOrder('sortable-simple', ['Second item', 'First item', 'Third item', 'Fourth item', 'Fifth item'], 'after moving Second onto First');

		await moveTo('sortable-simple', 2, 0.75);
		await expectOrder('sortable-simple', ['First item', 'Third item', 'Second item', 'Fourth item', 'Fifth item'], 'after moving Second onto Third');

		await release();
		const re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].detail.oldIndex === 1 && re[0].detail.newIndex === 2 && re[0].detail.item === 'Second item',
			'single reordered event { oldIndex: 1, newIndex: 2 }');
	});

	// ─── Section 5: Direction and edges ────────────────────────

	await section('Direction and edges', async () => {
		await load();
		await drag('sortable-simple', 4, 0, 'before');
		await expectOrder('sortable-simple', ['Fifth item', 'First item', 'Second item', 'Third item', 'Fourth item'], 'upward Fifth onto First');
		const reUp = await events('ashlar-sortable:reordered');
		assert(reUp.length === 1 && reUp[0].detail.oldIndex === 4 && reUp[0].detail.newIndex === 0, 'upward reordered { 4 -> 0 }');

		await load();
		await drag('sortable-simple', 0, 4, 'after');
		await expectOrder('sortable-simple', ['Second item', 'Third item', 'Fourth item', 'Fifth item', 'First item'], 'downward First onto Fifth');
		const reDown = await events('ashlar-sortable:reordered');
		assert(reDown.length === 1 && reDown[0].detail.oldIndex === 0 && reDown[0].detail.newIndex === 4, 'downward reordered { 0 -> 4 }');
	});

	// ─── Section 6: Returning to the start slot fires nothing ──

	await section('Returning to the start slot fires nothing', async () => {
		await load();
		await hold('sortable-simple', 2, 3, 0.75);
		await expectOrder('sortable-simple', ['First item', 'Second item', 'Fourth item', 'Third item', 'Fifth item'], 'live order after crossing Fourth');
		await moveTo('sortable-simple', 2, 0.25);
		await release();
		await expectOrder('sortable-simple', SIMPLE_INIT, 'order returned to initial');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'zero reordered events when returning to start slot');
		assert((await events('ashlar-sortable:drag-start')).length === 1, 'one drag-start event fired');
	});

	// ─── Section 7: Drop without a target ──────────────────────

	await section('Simple list: drop without a target does not reorder', async () => {
		await load();
		const p = await point('sortable-simple', 1, 'handle', 0);
		await page.mouse.move(p.x, p.y);
		await page.mouse.down();
		mouseDown = true;
		await page.mouse.move(p.x + 2, p.y + 1, { steps: 2 });
		await release();
		await expectOrder('sortable-simple', SIMPLE_INIT, 'order unchanged');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'no ashlar-sortable:reordered when nothing was dropped on another item');
		assert((await events('ashlar-sortable:drag-start')).length === 1, 'drag-start still fired for the press');
	});

	// ─── before-drag cancelable ────────────────────────────────

	await section('before-drag is cancelable and blocks the drag', async () => {
		await load();
		await page.evaluate(() => {
			document.getElementById('sortable-simple').addEventListener('ashlar-sortable:before-drag', e => e.preventDefault());
		});
		await drag('sortable-simple', 0, 2, 'after');
		await expectOrder('sortable-simple', SIMPLE_INIT, 'order unchanged after prevented drag');
		assert((await events('ashlar-sortable:before-drag')).length === 1, 'before-drag fired');
		assert((await events('ashlar-sortable:drag-start')).length === 0, 'no drag-start after preventDefault');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'no reordered after preventDefault');
		const active = await page.evaluate(() => document.getElementById('sortable-simple').classList.contains('ashlar-sortable--active'));
		assert(!active, 'container never became .ashlar-sortable--active');
	});

	// ─── Section 8: Oscillation guard (variable heights) ───────

	await section('Oscillation guard on variable-height list', async () => {
		await load();
		await expectLabels('sortable-tall', TALL_INIT, 'initial tall order');
		await watch('sortable-tall', 0);
		await hold('sortable-tall', 0, 3, 0.75, { settleFirst: false });
		const count1 = await page.evaluate(() => window.__mutCount);
		await sleep(500);
		const count2 = await page.evaluate(() => window.__mutCount);
		assert(count1 === count2, `no extra reorders while pointer held stationary (${count1} === ${count2})`);
		await settle();
		await expectLabels('sortable-tall', ['Bravo', 'Charlie', 'Delta', 'Alpha', 'Echo'], 'tall order after stationary hold');
		await release();
		await watched();
		const re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].list === 'sortable-tall' && re[0].detail.oldIndex === 0 && re[0].detail.newIndex === 3,
			'single reordered { 0 -> 3 } on sortable-tall');
	});

	// ─── Section 9: Variable heights, both directions ──────────

	await section('Variable heights: both directions, first and last', async () => {
		await load();
		await drag('sortable-tall', 2, 0, 'before');
		await expectLabels('sortable-tall', ['Charlie', 'Alpha', 'Bravo', 'Delta', 'Echo'], 'Charlie to top');
		let re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].detail.oldIndex === 2 && re[0].detail.newIndex === 0, 'reordered { 2 -> 0 }');

		await drag('sortable-tall', 4, 1, 'before');
		await expectLabels('sortable-tall', ['Charlie', 'Echo', 'Alpha', 'Bravo', 'Delta'], 'Echo to Alpha position');
		re = await events('ashlar-sortable:reordered');
		assert(re.length === 2 && re[1].detail.oldIndex === 4 && re[1].detail.newIndex === 1, 'reordered { 4 -> 1 }');

		await drag('sortable-tall', 1, 4, 'after');
		await expectLabels('sortable-tall', ['Charlie', 'Alpha', 'Bravo', 'Delta', 'Echo'], 'Echo back to end');
		re = await events('ashlar-sortable:reordered');
		assert(re.length === 3 && re[2].detail.oldIndex === 1 && re[2].detail.newIndex === 4, 'reordered { 1 -> 4 }');

		await drag('sortable-tall', 1, 4, 'after');
		await expectLabels('sortable-tall', ['Charlie', 'Bravo', 'Delta', 'Echo', 'Alpha'], 'Alpha to end');
		re = await events('ashlar-sortable:reordered');
		assert(re.length === 4 && re[3].detail.oldIndex === 1 && re[3].detail.newIndex === 4, 'reordered { 1 -> 4 }');

		await settle();
		assert((await inlineStyles('sortable-tall')) === 0, 'no inline style attributes on sortable-tall');
	});

	// ─── Handle list + Section 10: Handle keeps capture ────────

	await section('Handle list: only the handle starts a drag', async () => {
		await load();
		const initial = ['Dashboard', 'Users', 'Reports', 'Settings', 'Archive'];
		await expectOrder('sortable-handle', initial, 'initial order');

		await drag('sortable-handle', 1, 3, 'after', { grab: 'text' });
		await expectOrder('sortable-handle', initial, 'order unchanged when dragging by the label');
		assert((await events('ashlar-sortable:before-drag')).length === 0, 'no before-drag when pointerdown is outside a handle');

		await drag('sortable-handle', 1, 3, 'after', { grab: 'handle' });
		await expectOrder('sortable-handle', ['Dashboard', 'Reports', 'Settings', 'Users', 'Archive'], 'after dragging Users by its handle below Settings');
		const re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].list === 'sortable-handle' && re[0].detail.oldIndex === 1 && re[0].detail.newIndex === 3 && re[0].detail.item === 'Users',
			'reordered detail { item: Users, oldIndex: 1, newIndex: 3 }');
	});

	await section('Handle keeps pointer capture while the item moves', async () => {
		await load();
		await hold('sortable-handle', 1, 4, 0.75);
		await expectOrder('sortable-handle', ['Dashboard', 'Reports', 'Settings', 'Archive', 'Users'], 'live order on handle list');
		const hasCapture = await page.evaluate(() => document.getElementById('sortable-handle')
			.children[4].querySelector('[data-ashlar-sortable-handle]')
			.hasPointerCapture(window.__pid));
		assert(hasCapture === true, 'handle still holds pointer capture after item moved to index 4');
		await release();
	});

	// ─── Enable / Disable ──────────────────────────────────────

	await section('Enable / Disable toggle', async () => {
		await load();
		const status = () => page.evaluate(() => document.getElementById('toggle-status').textContent.trim());
		const clickButton = label => page.evaluate(l => {
			const nav = document.getElementById('sortable-toggle').closest('section').querySelector('nav.demo-actions');
			Array.from(nav.querySelectorAll('button')).find(b => b.textContent.trim() === l).click();
		}, label);

		assert(await status() === 'Status: enabled', 'status indicator starts as "Status: enabled"');
		await expectOrder('sortable-toggle', ['Alpha', 'Beta', 'Gamma'], 'initial order');

		await clickButton('Disable');
		await page.waitForFunction(() => window.__ev.some(e => e.type === 'ashlar-sortable:disabled'), { timeout: 5000 });
		const dis = await events('ashlar-sortable:disabled');
		assert(dis.length === 1 && dis[0].list === 'sortable-toggle', 'ashlar-sortable:disabled dispatched once on #sortable-toggle');
		assert(await page.evaluate(() => document.getElementById('sortable-toggle').getAttribute('data-ashlar-sortable')) === 'disabled', 'attribute data-ashlar-sortable="disabled"');
		assert(await page.evaluate(() => document.getElementById('sortable-toggle').ashlarSortable.isEnabled) === false, 'ashlarSortable.isEnabled is false');
		await page.waitForFunction(() => document.getElementById('toggle-status').textContent.trim() === 'Status: disabled', { timeout: 5000 });
		assert(await status() === 'Status: disabled', 'status indicator shows "Status: disabled"');

		await drag('sortable-toggle', 0, 2, 'after');
		await expectOrder('sortable-toggle', ['Alpha', 'Beta', 'Gamma'], 'drag ignored while disabled');
		assert((await events('ashlar-sortable:before-drag')).length === 0, 'no before-drag while disabled');

		await clickButton('Enable');
		await page.waitForFunction(() => window.__ev.some(e => e.type === 'ashlar-sortable:enabled'), { timeout: 5000 });
		const en = await events('ashlar-sortable:enabled');
		assert(en.length === 1 && en[0].list === 'sortable-toggle', 'ashlar-sortable:enabled dispatched once on #sortable-toggle');
		assert(await page.evaluate(() => document.getElementById('sortable-toggle').ashlarSortable.isEnabled) === true, 'ashlarSortable.isEnabled is true');
		await page.waitForFunction(() => document.getElementById('toggle-status').textContent.trim() === 'Status: enabled', { timeout: 5000 });
		assert(await status() === 'Status: enabled', 'status indicator shows "Status: enabled" again');

		await drag('sortable-toggle', 0, 2, 'after');
		await expectOrder('sortable-toggle', ['Beta', 'Gamma', 'Alpha'], 'drag works again after re-enable');
		const re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].detail.oldIndex === 0 && re[0].detail.newIndex === 2, 'reordered detail { oldIndex: 0, newIndex: 2 }');
	});

	// ─── Events log ────────────────────────────────────────────

	await section('Events log mirrors reordered events and caps at 10 entries', async () => {
		await load();
		const log = () => page.evaluate(() => Array.from(document.getElementById('sortable-log').children).map(li => li.textContent));
		assert((await log()).length === 0, 'log starts empty');

		await drag('sortable-events', 0, 2, 'after');
		await expectOrder('sortable-events', ['Item Two', 'Item Three', 'Item One', 'Item Four'], 'after dragging Item One below Item Three');
		const first = await log();
		assert(first.length === 1 && /^\[\d\d:\d\d:\d\d\] reordered: 0 → 2$/.test(first[0]), `log entry "[hh:mm:ss] reordered: 0 → 2", got ${JSON.stringify(first)}`);

		for (let i = 0; i < 11; i++) {
			await drag('sortable-events', 0, 3, 'after');
		}
		const full = await log();
		assert(full.length === LOG_MAX, `log capped at ${LOG_MAX} entries, got ${full.length}`);
		assert(full.every(t => /reordered: 0 → 3$/.test(t)), 'all remaining entries are the newest reorders (0 → 3), oldest entry dropped');
		assert((await events('ashlar-sortable:reordered')).length === 12, '12 reordered events in total');
	});

	// ─── Section 11: pointercancel restores ────────────────────

	await section('pointercancel restores order and leaks no listeners', async () => {
		await load();
		await hold('sortable-simple', 0, 2, 0.75);
		await expectOrder('sortable-simple', ['Second item', 'Third item', 'First item', 'Fourth item', 'Fifth item'], 'live order before cancel');

		await page.evaluate(() => {
			const item = document.getElementById('sortable-simple').querySelector('.ashlar-sortable--dragging');
			item.dispatchEvent(new PointerEvent('pointercancel', { pointerId: window.__pid, bubbles: true }));
		});

		await expectOrder('sortable-simple', SIMPLE_INIT, 'order restored immediately on pointercancel');
		assert((await leftovers('sortable-simple')) === 0, 'no leftovers after pointercancel');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'zero reordered events on pointercancel');

		await settle();
		assert((await slides('sortable-simple')) === 0, 'no running slides after settle following cancel');
		assert((await inlineStyles('sortable-simple')) === 0, 'no inline styles after cancel');

		await release();
		await expectOrder('sortable-simple', SIMPLE_INIT, 'stale pointerup after cancel does nothing');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'still zero reordered after stale pointerup');

		await drag('sortable-simple', 0, 2, 'after');
		await expectOrder('sortable-simple', ['Second item', 'Third item', 'First item', 'Fourth item', 'Fifth item'], 'subsequent drag works after cancel');
		const re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].detail.oldIndex === 0 && re[0].detail.newIndex === 2, 'exactly one reordered event after subsequent drag');
	});

	// ─── Section 13: Reduced motion ────────────────────────────

	await section('Reduced motion skips WAAPI slides', async () => {
		try {
			await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
			await load();
			await watch('sortable-simple', 0);
			await hold('sortable-simple', 0, 2, 0.75);
			await expectOrder('sortable-simple', ['Second item', 'Third item', 'First item', 'Fourth item', 'Fifth item'], 'live order changes under reduced motion');
			const w = await watched();
			assert(w.sawSlide === false, 'no WAAPI slides under prefers-reduced-motion: reduce');
			await release();
			const re = await events('ashlar-sortable:reordered');
			assert(re.length === 1 && re[0].detail.oldIndex === 0 && re[0].detail.newIndex === 2, 'reordered fires once under reduced motion');
		} finally {
			await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		}
	});

	// ─── Section 15: Live reorder inside an active search host ─

	await section('Live reorder inside an active search host', async () => {
		await load();
		await page.evaluate(() => {
			const list = document.getElementById('sortable-simple');
			list.children[4].textContent = 'Fifth';
			const search = document.createElement('search');
			search.setAttribute('aria-label', 'Search items');
			const input = document.createElement('input');
			input.type = 'search';
			input.setAttribute('data-ashlar-search-for', 'sortable-simple');
			input.setAttribute('aria-label', 'Search items');
			search.appendChild(input);
			list.parentElement.insertBefore(search, list);
			list.setAttribute('data-ashlar-search', '');
		});
		await page.waitForFunction(() => {
			const list = document.getElementById('sortable-simple');
			return list && list.ashlarSearch;
		}, { timeout: 5000 });

		await page.evaluate(() => {
			document.getElementById('sortable-simple').setAttribute('data-ashlar-search', 'item');
		});
		await page.waitForFunction(() => {
			const list = document.getElementById('sortable-simple');
			return list.children[4].hasAttribute('data-ashlar-search-hide')
				&& !list.children[0].hasAttribute('data-ashlar-search-hide');
		}, { timeout: 5000 });

		await hold('sortable-simple', 0, 2, 0.75);
		const visibleLive = await page.evaluate(() => Array.from(document.getElementById('sortable-simple').children)
			.filter(li => !li.hasAttribute('data-ashlar-search-hide'))
			.map(li => li.textContent.trim()));
		assert(same(visibleLive, ['Second item', 'Third item', 'First item', 'Fourth item']),
			`visible live order matches, got [${visibleLive.join(', ')}]`);

		await release();
		await frames(3);

		const result = await page.evaluate(() => {
			const children = Array.from(document.getElementById('sortable-simple').children);
			return {
				visible: children.filter(li => !li.hasAttribute('data-ashlar-search-hide')).map(li => li.textContent.trim()),
				hidden: children.filter(li => li.hasAttribute('data-ashlar-search-hide')).map(li => li.textContent.trim())
			};
		});
		assert(same(result.visible, ['Second item', 'Third item', 'First item', 'Fourth item']),
			`visible final order matches, got [${result.visible.join(', ')}]`);
		assert(same(result.hidden, ['Fifth']), `hidden item stayed hidden, got [${result.hidden.join(', ')}]`);
		const re = await events('ashlar-sortable:reordered');
		assert(re.length === 1 && re[0].detail.oldIndex === 0 && re[0].detail.newIndex === 2, 'exactly one reordered event inside active search host');
	});

	// ─── Section 12: destroy() mid-drag (keep last) ────────────

	await section('destroy() mid-drag restores order and cleans up', async () => {
		await load();
		await hold('sortable-simple', 0, 2, 0.75);
		await expectOrder('sortable-simple', ['Second item', 'Third item', 'First item', 'Fourth item', 'Fifth item'], 'live order before destroy');

		const dst = await point('sortable-simple', 3, 'target', 0.75);
		await page.evaluate(() => {
			document.getElementById('sortable-simple').ashlarSortable.destroy();
		});

		await expectOrder('sortable-simple', SIMPLE_INIT, 'order restored by destroy()');
		assert((await leftovers('sortable-simple')) === 0, 'no leftovers after destroy()');
		const state = await page.evaluate(() => {
			const list = document.getElementById('sortable-simple');
			return {
				hasInstance: list.ashlarSortable !== undefined,
				hasRoleDesc: list.hasAttribute('aria-roledescription')
			};
		});
		assert(!state.hasInstance, 'list.ashlarSortable is undefined after destroy()');
		assert(!state.hasRoleDesc, 'aria-roledescription removed after destroy()');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'zero reordered events from destroy()');

		await settle();
		assert((await slides('sortable-simple')) === 0, 'no running slides after destroy()');
		assert((await inlineStyles('sortable-simple')) === 0, 'no inline styles after destroy()');

		await page.mouse.move(dst.x, dst.y, { steps: 4 });
		await release();
		await expectOrder('sortable-simple', SIMPLE_INIT, 'subsequent pointer events after destroy() do nothing');
		assert((await leftovers('sortable-simple')) === 0, 'still no leftovers after subsequent pointer events');
		assert((await events('ashlar-sortable:reordered')).length === 0, 'still zero reordered events after subsequent pointer events');
	});

	// ─── Result ────────────────────────────────────────────────

	if (failures.length) {
		throw new Error(`${failures.length} section(s) failed:\n  - ${failures.join('\n  - ')}`);
	}
});
