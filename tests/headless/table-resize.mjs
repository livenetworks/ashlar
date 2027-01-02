import { run, assert, BASE_URL } from './_harness.mjs';

// Every fact below is read from demo/admin/src/pages/table-resize.html and the components it mounts:
// ashlar-table (#resize-independent with 5 cols, col 0 has ashlar-sort, col 1 min=120 max=280, col 2 min=100 max=100,
// data-ashlar-persist; #resize-adjacent with 5 cols, col 0 min=120, col 1 min=100, authored widths
// "180,220,140,140,120", no persist), ashlar-sort, ashlar-persist.

const PAGE_URL = BASE_URL + 'table-resize.html';
const IND = '#resize-independent';
const ADJ = '#resize-adjacent';
const IND_KEY = 'ashlar:resize-independent:data-ashlar-table-resize-widths';

const near = (a, b, tol = 2) => Math.abs(a - b) <= tol;

run('demo/admin/table-resize.html', async ({ page }) => {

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

	async function ready() {
		await page.waitForFunction((ind, adj) => {
			const a = document.querySelector(ind);
			const b = document.querySelector(adj);
			const sort = document.querySelector('ul[data-ashlar-sort="resize-independent"]');
			return !!(a && a.ashlarTable && a.ashlarTableResize && b && b.ashlarTable && b.ashlarTableResize && sort && sort.ashlarSort);
		}, { timeout: 10000 }, IND, ADJ);
	}

	async function load() {
		await page.goto(PAGE_URL, { waitUntil: 'load' });
		await page.evaluate(() => localStorage.clear());
		await page.reload({ waitUntil: 'load' });
		await ready();
	}

	const measure = (sel) => page.evaluate((s) => {
		const host = document.querySelector(s);
		const table = host.querySelector('table');
		const ths = Array.from(host.querySelectorAll('thead tr:last-child th'));
		const cols = Array.from(table.querySelectorAll(':scope > colgroup > col'));
		return {
			attr: host.getAttribute('data-ashlar-table-resize-widths'),
			tableWidth: table.getBoundingClientRect().width,
			inlineWidth: table.style.width,
			inlineLayout: table.style.tableLayout,
			thWidths: ths.map((th) => th.getBoundingClientRect().width),
			colWidths: cols.map((col) => col.style.width),
			handles: ths.map((th) => !!th.querySelector(':scope > [data-ashlar-table-resize-handle]'))
		};
	}, sel);

	async function dragHandle(sel, colIndex, dx, observeMutations = false) {
		const box = await page.evaluate((s, idx) => {
			const th = document.querySelectorAll(s + ' thead tr:last-child th')[idx];
			const handle = th.querySelector(':scope > [data-ashlar-table-resize-handle]');
			if (!handle) return null;
			handle.scrollIntoView({ block: 'center', inline: 'center' });
			const r = handle.getBoundingClientRect();
			return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
		}, sel, colIndex);
		assert(box !== null, `handle exists for ${sel} col ${colIndex}`);

		if (observeMutations) {
			await page.evaluate((s) => {
				window.__resizeMutations = [];
				const el = document.querySelector(s);
				window.__resizeObs = new MutationObserver((list) => {
					for (const m of list) {
						if (m.attributeName === 'data-ashlar-table-resize-widths') {
							window.__resizeMutations.push(el.getAttribute('data-ashlar-table-resize-widths'));
						}
					}
				});
				window.__resizeObs.observe(el, { attributes: true, attributeFilter: ['data-ashlar-table-resize-widths'] });
			}, sel);
		}

		await page.mouse.move(box.x, box.y);
		await page.mouse.down();
		await page.mouse.move(box.x + dx, box.y, { steps: 5 });
		await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

		let midMutations = null;
		if (observeMutations) {
			midMutations = await page.evaluate(() => window.__resizeMutations.length);
		}

		await page.mouse.up();
		await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

		let endMutations = null;
		if (observeMutations) {
			endMutations = await page.evaluate(() => {
				window.__resizeObs.disconnect();
				return window.__resizeMutations.length;
			});
		}
		return { midMutations, endMutations };
	}

	await section('Handle placement and ARIA', async () => {
		await load();
		const ind = await measure(IND);
		const adj = await measure(ADJ);
		assert(ind.handles.filter(Boolean).length === 4 && ind.handles[2] === false,
			'independent has 4 handles and equal min/max col 2 has none');
		assert(adj.handles.filter(Boolean).length === 4 && adj.handles[4] === false,
			'adjacent has 4 handles and last col 4 has none');

		const ariaCheck = await page.evaluate(() => {
			const handles = Array.from(document.querySelectorAll('[data-ashlar-table-resize-handle]'));
			return handles.every((h) =>
				h.getAttribute('role') === 'separator' &&
				h.getAttribute('aria-orientation') === 'vertical' &&
				!h.closest('[data-ashlar-sort]')
			);
		});
		assert(ariaCheck, 'every handle has role="separator", aria-orientation="vertical", and sits outside [data-ashlar-sort]');
	});

	const nextFrames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

	const handleState = (sel, colIndex) => page.evaluate((s, idx) => {
		const th = document.querySelectorAll(s + ' thead tr:last-child th')[idx];
		const h = th.querySelector(':scope > [data-ashlar-table-resize-handle]');
		return {
			width: th.offsetWidth,
			now: Number(h.getAttribute('aria-valuenow')),
			min: Number(h.getAttribute('aria-valuemin')),
			max: Number(h.getAttribute('aria-valuemax')),
			label: h.getAttribute('aria-label'),
			tabindex: h.getAttribute('tabindex'),
			focused: document.activeElement === h,
			outline: getComputedStyle(h).outlineStyle
		};
	}, sel, colIndex);

	const focusHandle = (sel, colIndex) => page.evaluate((s, idx) => {
		document.querySelectorAll(s + ' thead tr:last-child th')[idx].querySelector(':scope > [data-ashlar-table-resize-handle]').focus();
	}, sel, colIndex);

	// Counts the writes of the widths attribute from now on.
	const countWrites = (sel) => page.evaluate((s) => {
		window.__writes = 0;
		new MutationObserver((list) => { window.__writes += list.length; })
			.observe(document.querySelector(s), { attributes: true, attributeFilter: ['data-ashlar-table-resize-widths'] });
	}, sel);
	const writes = () => page.evaluate(() => window.__writes);

	await section('Handles are focusable separators with a name, limits and the current width', async () => {
		await load();
		const name = await handleState(IND, 0);
		assert(name.tabindex === '0', 'the handle is in the tab order');
		assert(name.label === 'Resize column: Name', `the name holds the column (${name.label})`);
		assert(name.now === name.width, `aria-valuenow is the column width (${name.now}, ${name.width})`);
		assert(name.max === Number.MAX_SAFE_INTEGER, `a column without a maximum has the largest integer (${name.max})`);
		const department = await handleState(IND, 1);
		assert(department.min === 120 && department.max === 280, `authored limits (${department.min}, ${department.max})`);
		const project = await handleState(ADJ, 0);
		const owner = await handleState(ADJ, 1);
		assert(project.min === 120 && near(project.max, project.width + owner.width - 100, 1), `adjacent limits come from the pair (${project.min}, ${project.max})`);

		await page.evaluate((sel) => document.querySelector(sel).setAttribute('data-ashlar-table-resize-widths', '200,150,100,130,140'), IND);
		await nextFrames();
		const external = await handleState(IND, 0);
		assert(near(external.now, 200, 1) && external.now === external.width, `an external width updates the value (${external.now})`);

		await dragHandle(IND, 0, 30);
		const dragged = await handleState(IND, 0);
		assert(near(dragged.now, 230, 1) && dragged.now === dragged.width, `a drag updates the value (${dragged.now})`);

		await page.evaluate((sel) => {
			document.querySelector(sel).setAttribute('data-ashlar-table-resize-label', 'Width');
		}, IND);
		await nextFrames();
		assert((await handleState(IND, 1)).label === 'Width: Department', 'data-ashlar-table-resize-label updates live without changing mode');

		await page.evaluate((sel) => {
			document.querySelector(sel).setAttribute('data-ashlar-table-resize', 'adjacent');
		}, IND);
		await nextFrames();
		assert((await handleState(IND, 1)).label === 'Width: Department', 'data-ashlar-table-resize-label replaces the label after mode rebuild');
	});

	await section('Arrow keys resize, commit once on keyup and keep the focus', async () => {
		await load();
		await countWrites(IND);
		const before = await handleState(IND, 0);
		await focusHandle(IND, 0);
		for (let i = 0; i < 4; i++) await page.keyboard.down('ArrowRight');
		await nextFrames();
		const live = await handleState(IND, 0);
		assert(live.outline === 'solid', `the focused handle has an outline (${live.outline})`);
		assert(near(live.width, before.width + 40, 1) && live.now === before.width + 40, `four keydowns add 40px (${before.width} -> ${live.width}, ${live.now})`);
		assert(await writes() === 0, 'nothing is written while the key is down');
		await page.keyboard.up('ArrowRight');
		await nextFrames();
		const after = await handleState(IND, 0);
		assert(await writes() === 1, `one write on keyup (${await writes()})`);
		assert(after.focused, 'the handle keeps the focus after the commit');
		assert(after.now === after.width && near(after.width, before.width + 40, 1), `value and width agree (${after.now}, ${after.width})`);

		await page.keyboard.press('ArrowLeft');
		await nextFrames();
		assert(near((await handleState(IND, 0)).width, before.width + 30, 1) && await writes() === 2, 'the next key goes on from there');

		await page.keyboard.down('Control');
		await page.keyboard.press('ArrowRight');
		await page.keyboard.up('Control');
		await nextFrames();
		assert(await writes() === 2, 'an arrow with a modifier does nothing');
	});

	await section('Escape puts the widths back; blur commits; adjacent trades with the neighbour', async () => {
		await load();
		await countWrites(ADJ);
		const before = await measure(ADJ);
		await focusHandle(ADJ, 0);
		await page.keyboard.down('ArrowRight');
		await nextFrames();
		await page.keyboard.press('Escape');
		await page.keyboard.up('ArrowRight');
		await nextFrames();
		const canceled = await measure(ADJ);
		const state = await handleState(ADJ, 0);
		assert(near(canceled.thWidths[0], before.thWidths[0], 1) && await writes() === 0, 'Escape restores the width and writes nothing');
		assert(state.now === state.width, `and the value (${state.now}, ${state.width})`);

		await page.keyboard.down('ArrowRight');
		await page.evaluate(() => document.activeElement.blur());
		await page.keyboard.up('ArrowRight');
		await nextFrames();
		const after = await measure(ADJ);
		assert(near(after.thWidths[0], before.thWidths[0] + 10, 2) && near(after.thWidths[1], before.thWidths[1] - 10, 2), 'the neighbour gives the 10px');
		assert(await writes() === 1, `blur commits once (${await writes()})`);
	});

	await section('A pointer on another handle does not join a live key resize', async () => {
		await load();
		const before = await measure(IND);
		await focusHandle(IND, 0);
		await page.keyboard.down('ArrowRight');
		await nextFrames();
		await dragHandle(IND, 1, 40);
		await page.keyboard.up('ArrowRight');
		await nextFrames();
		const after = await measure(IND);
		assert(near(after.thWidths[0], before.thWidths[0] + 10, 2), `the key resize ends as its own (${before.thWidths[0]} -> ${after.thWidths[0]})`);
		assert(near(after.thWidths[1], before.thWidths[1], 2), `the other column did not move (${before.thWidths[1]} -> ${after.thWidths[1]})`);
	});

	await section('Independent drag +60 px writes attribute once on pointerup', async () => {
		await load();
		const before = await measure(IND);
		const mut = await dragHandle(IND, 0, 60, true);
		const after = await measure(IND);

		assert(near(after.thWidths[0], before.thWidths[0] + 60, 3),
			`col 0 grew ~60px (${before.thWidths[0]} -> ${after.thWidths[0]})`);
		for (const i of [1, 3, 4]) {
			assert(near(after.thWidths[i], before.thWidths[i], 2),
				`col ${i} unchanged (${before.thWidths[i]} -> ${after.thWidths[i]})`);
		}
		// Col 2 declares min=max=100, so the first drag clamps it from its auto-layout width to 100.
		assert(near(after.thWidths[2], 100, 2),
			`col 2 clamped to max 100 (${before.thWidths[2]} -> ${after.thWidths[2]})`);
		assert(mut.midMutations === 0, `attribute not written during drag (got ${mut.midMutations})`);
		assert(mut.endMutations === 1, `attribute written once on pointerup (got ${mut.endMutations})`);
		assert(after.attr && after.attr.split(',').length === 5, `widths attribute has 5 entries (${after.attr})`);

		// Once every column satisfies its limits, dragging col 0 grows only col 0 and the table width by +40.
		const before2 = after;
		await dragHandle(IND, 0, 40);
		const after2 = await measure(IND);
		assert(near(after2.thWidths[0], before2.thWidths[0] + 40, 3),
			`second drag grew col 0 ~40px (${before2.thWidths[0]} -> ${after2.thWidths[0]})`);
		for (let i = 1; i < 5; i++) {
			assert(near(after2.thWidths[i], before2.thWidths[i], 2),
				`second drag left col ${i} unchanged (${before2.thWidths[i]} -> ${after2.thWidths[i]})`);
		}
		assert(near(after2.tableWidth, before2.tableWidth + 40, 3),
			`table grew ~40px (${before2.tableWidth} -> ${after2.tableWidth})`);
	});

	await section('Min and max clamp on independent column', async () => {
		await load();
		await dragHandle(IND, 1, -500);
		let m = await measure(IND);
		assert(near(m.thWidths[1], 120, 2), `col 1 clamped to min 120 (got ${m.thWidths[1]})`);

		await dragHandle(IND, 1, 600);
		m = await measure(IND);
		assert(near(m.thWidths[1], 280, 2), `col 1 clamped to max 280 (got ${m.thWidths[1]})`);
	});

	await section('Adjacent drag trades width with neighbour and clamps by neighbour min', async () => {
		await load();
		const before = await measure(ADJ);
		await dragHandle(ADJ, 0, 40);
		const after = await measure(ADJ);

		assert(near(after.thWidths[0], before.thWidths[0] + 40, 3),
			`col 0 grew ~40px (${before.thWidths[0]} -> ${after.thWidths[0]})`);
		assert(near(after.thWidths[1], before.thWidths[1] - 40, 3),
			`col 1 shrank ~40px (${before.thWidths[1]} -> ${after.thWidths[1]})`);
		assert(near(after.tableWidth, before.tableWidth, 2),
			`adjacent table width unchanged (${before.tableWidth} -> ${after.tableWidth})`);

		await dragHandle(ADJ, 0, 500);
		const clamped = await measure(ADJ);
		assert(near(clamped.thWidths[1], 100, 3),
			`neighbour col 1 clamped at min 100 (got ${clamped.thWidths[1]})`);
	});

	await section('Clicking handle without moving writes no attribute and leaves sort unchanged', async () => {
		await load();
		const beforeSort = await page.evaluate(() =>
			document.querySelector('ul[data-ashlar-sort="resize-independent"]').getAttribute('data-ashlar-sort-state')
		);
		await dragHandle(IND, 0, 0);
		const after = await measure(IND);
		const afterSort = await page.evaluate(() =>
			document.querySelector('ul[data-ashlar-sort="resize-independent"]').getAttribute('data-ashlar-sort-state')
		);
		assert(after.attr === null, `no widths attribute written on click without move (got ${after.attr})`);
		assert(afterSort === beforeSort, `sort state unchanged (${beforeSort} -> ${afterSort})`);
	});

	await section('Persist restores widths, ignores invalid string, and clamps stored values', async () => {
		await load();
		await dragHandle(IND, 0, 50);
		const saved = await page.waitForFunction((k) => localStorage.getItem(k), { timeout: 5000 }, IND_KEY)
			.then((h) => h.jsonValue());
		const beforeReload = await measure(IND);

		await page.reload({ waitUntil: 'load' });
		await ready();
		const afterReload = await measure(IND);
		assert(afterReload.attr === saved, `attribute restored (${afterReload.attr})`);
		assert(JSON.stringify(afterReload.colWidths) === JSON.stringify(beforeReload.colWidths),
			`col widths restored (${JSON.stringify(afterReload.colWidths)})`);

		// Invalid stored value is ignored and not rewritten.
		await page.evaluate((k) => localStorage.setItem(k, 'x,y'), IND_KEY);
		await page.reload({ waitUntil: 'load' });
		await ready();
		const invalid = await measure(IND);
		assert(invalid.attr === 'x,y', `invalid stored attribute left untouched (${invalid.attr})`);
		assert(invalid.colWidths.length === 5, 'table still locked using natural widths');

		// Clamping: '1,1,1,1,1' clamps each column to its min while keeping the attribute intact.
		await page.evaluate((k) => localStorage.setItem(k, '1,1,1,1,1'), IND_KEY);
		await page.reload({ waitUntil: 'load' });
		await ready();
		const clamped = await measure(IND);
		assert(clamped.attr === '1,1,1,1,1', `attribute keeps stored string until next drag (${clamped.attr})`);
		assert(near(clamped.thWidths[1], 120, 2) && near(clamped.thWidths[2], 100, 2),
			`stored widths clamped to mins (col1=${clamped.thWidths[1]}, col2=${clamped.thWidths[2]})`);
		assert(clamped.thWidths.every((w) => w >= 39), `every column >= floor min (${clamped.thWidths.join(',')})`);
	});

	await section('Two tables resize independently', async () => {
		await load();
		const adjBefore = await measure(ADJ);
		await dragHandle(IND, 0, 50);
		const adjAfter = await measure(ADJ);
		assert(adjAfter.attr === adjBefore.attr, 'adjacent attribute untouched when independent is dragged');
		assert(JSON.stringify(adjAfter.colWidths) === JSON.stringify(adjBefore.colWidths),
			'adjacent col widths untouched when independent is dragged');
	});

	await section('destroy() of table-resize and table removes handles, owned colgroup, and inline layout/width while keeping attribute', async () => {
		await load();
		await dragHandle(IND, 0, 40);
		const before = await measure(IND);
		assert(before.attr !== null, 'widths attribute present before destroy');

		const after = await page.evaluate((sel) => {
			const el = document.querySelector(sel);
			el.ashlarTableResize.destroy();
			el.ashlarTable.destroy();
			const table = el.querySelector('table');
			return {
				handles: el.querySelectorAll('[data-ashlar-table-resize-handle]').length,
				colgroup: table.querySelectorAll(':scope > colgroup').length,
				tableLayout: table.style.tableLayout,
				width: table.style.width,
				attr: el.getAttribute('data-ashlar-table-resize-widths')
			};
		}, IND);

		assert(after.handles === 0, 'all resize handles removed');
		assert(after.colgroup === 0, 'owned colgroup removed');
		assert(after.tableLayout === '' && after.width === '', 'inline table-layout and width cleared');
		assert(after.attr === before.attr, 'data-ashlar-table-resize-widths preserved');
	});

	await section('removing data-ashlar-table-resize destroys table-resize and removes its handles', async () => {
		await load();
		const before = await page.evaluate((sel) => document.querySelector(sel).querySelectorAll('[data-ashlar-table-resize-handle]').length, IND);
		assert(before > 0, 'handles exist before the attribute is removed');

		await page.evaluate((sel) => document.querySelector(sel).removeAttribute('data-ashlar-table-resize'), IND);
		await page.waitForFunction((sel) => !document.querySelector(sel).ashlarTableResize, { timeout: 5000 }, IND);

		const handles = await page.evaluate((sel) => document.querySelector(sel).querySelectorAll('[data-ashlar-table-resize-handle]').length, IND);
		assert(handles === 0, 'all resize handles removed after the attribute is removed');
	});

	if (failures.length > 0) {
		console.error(`\n${failures.length} section(s) failed:`);
		for (const f of failures) console.error('  - ' + f);
		throw new Error(`${failures.length} section(s) failed`);
	}
});
