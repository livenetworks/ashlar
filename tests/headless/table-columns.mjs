import { run, assert, sleep, BASE_URL } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

// Every fact below is read from demo/admin/src/pages/table-columns.html (#cols-ssr with 12 rows,
// #cols-virtual with 240 rows, columns name,email,phone,department,status, persist key
// ashlar:cols-ssr:data-ashlar-table-columns-hidden) and from the fixture markup below.

const PAGE_URL = BASE_URL + 'table-columns.html';
const SSR = '#cols-ssr';
const VIRT = '#cols-virtual';
const SSR_KEY = 'ashlar:cols-ssr:data-ashlar-table-columns-hidden';
const HIDDEN_ATTR = 'data-ashlar-table-columns-hidden';
const FIXTURE_CSS = '<style>body{margin:0} .box{height:286px;overflow:auto} table{border-collapse:collapse;width:100%} td,th{padding:4px 8px;font:16px/22.59px sans-serif}</style>';

function fixtureBefore(manual) {
	return (
		'window.__manual = ' + (manual ? 'true' : 'false') + ';' +
		'window.__rr = 0;' +
		'window.__relock = 0;' +
		'window.__records = Array.from({ length: 1000 }, function (_, i) {' +
		' return { id: "r" + i, name: "Record " + String(i).padStart(5, "0"), city: "City " + (i % 10), zip: String(10000 + i) };' +
		'});' +
		'document.addEventListener("ashlar-table:rows-rendered", function () { window.__rr++; });' +
		'document.addEventListener("ashlar-table:request-relock", function () { window.__relock++; });' +
		'document.addEventListener("ashlar-table:request-data", function (e) {' +
		' if (window.__manual) return;' +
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

function dataMarkup(extra = '', hidden = 'city') {
	const hiddenAttr = hidden === null ? '' : ` data-ashlar-table-columns-hidden="${hidden}"`;
	return FIXTURE_CSS
		+ `<section id="v" class="box" data-ashlar-table="v" data-ashlar-table-source="v" data-ashlar-table-columns${hiddenAttr}${extra}>`
		+ '<table><thead><tr><th data-ashlar-table-col="name">Name</th><th data-ashlar-table-col="city">City</th><th data-ashlar-table-col="zip">Zip</th></tr></thead>'
		+ '<tbody></tbody></table>'
		+ '<template data-ashlar-template="v-row"><tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}"><td>{{ name }}</td><td>{{ city }}</td><td>{{ zip }}</td></tr></template>'
		+ '</section>';
}

function ssrFixtureMarkup(hostAttrs) {
	return FIXTURE_CSS
		+ `<section id="v" class="box" ${hostAttrs}>`
		+ '<table><thead><tr><th data-ashlar-table-col="name">Name</th><th data-ashlar-table-col="city">City</th><th data-ashlar-table-col="zip">Zip</th></tr></thead>'
		+ '<tbody>'
		+ '<tr><td>Row 1</td><td>City A</td><td>10001</td></tr>'
		+ '<tr><td>Row 2</td><td>City B</td><td>10002</td></tr>'
		+ '<tr><td>Row 3</td><td>City C</td><td>10003</td></tr>'
		+ '</tbody></table></section>';
}

run('demo/admin/table-columns.html', async ({ page }) => {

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
		await page.waitForFunction((ssr, virt) => {
			const a = document.querySelector(ssr);
			const b = document.querySelector(virt);
			return !!(a && a.ashlarTable && a.ashlarTableColumns && b && b.ashlarTable && b.ashlarTableColumns);
		}, { timeout: 10000 }, SSR, VIRT);
	}

	async function load() {
		await page.goto(PAGE_URL, { waitUntil: 'load' });
		await page.evaluate(() => localStorage.clear());
		await page.reload({ waitUntil: 'load' });
		await ready();
	}

	const nextFrames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

	const stateOn = (p, hostSel) => p.evaluate((sel) => {
		const host = document.querySelector(sel);
		const ths = Array.from(host.querySelectorAll('thead tr:last-child th'));
		const headerHidden = ths.map((th) => th.hidden);
		const tbody = host.querySelector('[data-ashlar-table-body]') || host.querySelector('tbody');
		const trs = tbody ? Array.from(tbody.rows) : [];
		let rows = 0;
		let bad = 0;
		for (const tr of trs) {
			if (tr.cells.length !== ths.length) continue;
			rows++;
			for (let i = 0; i < ths.length; i++) {
				if (tr.cells[i].hidden !== headerHidden[i]) {
					bad++;
					break;
				}
			}
		}
		return { headerHidden, rows, bad };
	}, hostSel);

	const clickToggle = (hostSel, name) => page.evaluate((sel, col) => {
		document.querySelector(`${sel} [data-ashlar-table-columns-toggle="${col}"]`).click();
	}, hostSel, name);

	const hiddenCount = (p, hostSel) => p.evaluate((sel) => {
		return document.querySelectorAll(`${sel} thead th[hidden], ${sel} tbody td[hidden]`).length;
	}, hostSel);

	// ─── Part A: compiled demo page ─────────────────────────────

	await section('1. hide columns via toggle checkboxes', async () => {
		await load();
		await clickToggle(SSR, 'email');
		await nextFrames(page);
		const attr1 = await page.evaluate((sel, attr) => document.querySelector(sel).getAttribute(attr), SSR, HIDDEN_ATTR);
		const s1 = await stateOn(page, SSR);
		assert(attr1 === 'email', `attribute equals "email" (got ${attr1})`);
		assert(s1.rows === 12 && s1.bad === 0, `all 12 rows match headers (rows=${s1.rows}, bad=${s1.bad})`);
		assert(JSON.stringify(s1.headerHidden) === '[false,true,false,false,false]', `only email hidden (${JSON.stringify(s1.headerHidden)})`);

		await clickToggle(SSR, 'phone');
		await nextFrames(page);
		const attr2 = await page.evaluate((sel, attr) => document.querySelector(sel).getAttribute(attr), SSR, HIDDEN_ATTR);
		const s2 = await stateOn(page, SSR);
		assert(attr2 === 'email,phone', `attribute equals "email,phone" (got ${attr2})`);
		assert(s2.rows === 12 && s2.bad === 0, `all 12 rows match headers (rows=${s2.rows}, bad=${s2.bad})`);
		assert(JSON.stringify(s2.headerHidden) === '[false,true,true,false,false]', `email and phone hidden (${JSON.stringify(s2.headerHidden)})`);
	});

	await section('2. show columns removes attribute and hidden flags', async () => {
		await load();
		await clickToggle(SSR, 'email');
		await clickToggle(SSR, 'phone');
		await nextFrames(page);
		await clickToggle(SSR, 'email');
		await clickToggle(SSR, 'phone');
		await nextFrames(page);
		const attr = await page.evaluate((sel, attrName) => document.querySelector(sel).getAttribute(attrName), SSR, HIDDEN_ATTR);
		const hc = await hiddenCount(page, SSR);
		const s = await stateOn(page, SSR);
		assert(attr === null, `attribute removed (got ${attr})`);
		assert(hc === 0, `no hidden cells remain (got ${hc})`);
		assert(s.rows === 12 && s.bad === 0, `invariant holds (rows=${s.rows}, bad=${s.bad})`);
	});

	await section('3. set from outside syncs checkbox and hides column', async () => {
		await load();
		await page.evaluate((sel, attr) => document.querySelector(sel).setAttribute(attr, 'phone'), SSR, HIDDEN_ATTR);
		await nextFrames(page);
		const checked = await page.evaluate((sel) => document.querySelector(`${sel} [data-ashlar-table-columns-toggle="phone"]`).checked, SSR);
		const s = await stateOn(page, SSR);
		assert(checked === false, 'phone checkbox unchecked');
		assert(JSON.stringify(s.headerHidden) === '[false,false,true,false,false]', `phone column hidden (${JSON.stringify(s.headerHidden)})`);
		assert(s.rows === 12 && s.bad === 0, `invariant holds (rows=${s.rows}, bad=${s.bad})`);
	});

	await section('4. required column: attribute wins while disabled box stays checked', async () => {
		await load();
		await page.evaluate((sel, attr) => document.querySelector(sel).setAttribute(attr, 'name'), SSR, HIDDEN_ATTR);
		await nextFrames(page);
		const box = await page.evaluate((sel) => {
			const el = document.querySelector(`${sel} [data-ashlar-table-columns-toggle="name"]`);
			return { disabled: el.disabled, checked: el.checked };
		}, SSR);
		const s = await stateOn(page, SSR);
		assert(box.disabled === true && box.checked === true, `disabled box stays checked (${JSON.stringify(box)})`);
		assert(s.headerHidden[0] === true, 'name column is hidden');
		assert(s.rows === 12 && s.bad === 0, `invariant holds (rows=${s.rows}, bad=${s.bad})`);
	});

	await section('5. persist restores hidden column and clears key when empty', async () => {
		await load();
		await clickToggle(SSR, 'department');
		await nextFrames(page);
		const stored = await page.evaluate((k) => localStorage.getItem(k), SSR_KEY);
		assert(stored === 'department', `localStorage saved "department" (got ${stored})`);

		await page.reload({ waitUntil: 'load' });
		await ready();
		const after = await page.evaluate((sel, attr) => ({
			attr: document.querySelector(sel).getAttribute(attr),
			checked: document.querySelector(`${sel} [data-ashlar-table-columns-toggle="department"]`).checked
		}), SSR, HIDDEN_ATTR);
		const s = await stateOn(page, SSR);
		assert(after.attr === 'department', `attribute restored (got ${after.attr})`);
		assert(after.checked === false, 'department checkbox unchecked after reload');
		assert(s.headerHidden[3] === true && s.rows === 12 && s.bad === 0, `department hidden on reload (${JSON.stringify(s)})`);

		await clickToggle(SSR, 'department');
		await nextFrames(page);
		const cleared = await page.evaluate((k) => localStorage.getItem(k), SSR_KEY);
		assert(cleared === null, `localStorage key removed (got ${cleared})`);
	});

	await section('6. SSR table has owned colgroup and relocks on hide/show', async () => {
		await load();
		const initialCols = await page.evaluate((sel) => {
			const cg = document.querySelector(`${sel} table > colgroup`);
			return cg ? cg.children.length : -1;
		}, SSR);
		assert(initialCols === 5, `initial SSR colgroup has 5 cols (got ${initialCols})`);

		await page.evaluate(() => {
			window.__relock = 0;
			document.addEventListener('ashlar-table:request-relock', () => { window.__relock++; });
		});
		await clickToggle(SSR, 'email');
		await nextFrames(page);
		const afterHide = await page.evaluate((sel) => ({
			relock: window.__relock,
			cols: document.querySelector(`${sel} table > colgroup`).children.length
		}), SSR);
		assert(afterHide.relock >= 1, `request-relock dispatched (got ${afterHide.relock})`);
		assert(afterHide.cols === 4, `colgroup has 4 cols when email hidden (got ${afterHide.cols})`);

		await clickToggle(SSR, 'email');
		await nextFrames(page);
		const afterShow = await page.evaluate((sel) => document.querySelector(`${sel} table > colgroup`).children.length, SSR);
		const hc = await hiddenCount(page, SSR);
		assert(afterShow === 5 && hc === 0, `colgroup restored to 5 cols and no hidden cells (cols=${afterShow}, hidden=${hc})`);
	});

	await section('7. search still sees hidden columns', async () => {
		await load();
		const localPart = await page.evaluate((sel) => {
			const email = document.querySelector(`${sel} tbody tr:first-child td:nth-child(2)`).textContent.trim();
			return email.split('@')[0];
		}, SSR);
		await clickToggle(SSR, 'email');
		await nextFrames(page);
		const matched = await page.evaluate((sel, term) => {
			const host = document.querySelector(sel);
			let result = null;
			const onFilter = (e) => { result = e.detail; };
			host.addEventListener('ashlar-table:filter', onFilter);
			host.dispatchEvent(new CustomEvent('ashlar-table:set-search', { bubbles: true, detail: { term } }));
			host.removeEventListener('ashlar-table:filter', onFilter);
			return result;
		}, SSR, localPart);
		assert(matched && matched.matched >= 1, `search for hidden email "${localPart}" matched >= 1 (got ${JSON.stringify(matched)})`);

		await page.evaluate((sel) => {
			document.querySelector(sel).dispatchEvent(new CustomEvent('ashlar-table:set-search', { bubbles: true, detail: { term: '' } }));
		}, SSR);
		await nextFrames(page);
	});

	await section('8. virtual SSR table (240 rows) keeps hidden columns across scroll', async () => {
		await load();
		await page.waitForFunction((sel) => document.querySelectorAll(`${sel} tbody tr`).length > 0, { timeout: 5000 }, VIRT);
		const firstBefore = await page.evaluate((sel) => {
			const tr = document.querySelector(`${sel} tbody tr:not(.ashlar-table__spacer)`);
			return tr ? tr.cells[0].textContent.trim() : '';
		}, VIRT);

		await clickToggle(VIRT, 'phone');
		await nextFrames(page);
		const s1 = await stateOn(page, VIRT);
		const cols1 = await page.evaluate((sel) => {
			const cg = document.querySelector(`${sel} table > colgroup`);
			return cg ? cg.children.length : -1;
		}, VIRT);
		assert(s1.rows > 0 && s1.bad === 0, `virtual initial invariant holds (rows=${s1.rows}, bad=${s1.bad})`);
		assert(cols1 === 4, `virtual colgroup has 4 cols when phone hidden (got ${cols1})`);

		await page.evaluate((sel) => {
			const host = document.querySelector(sel);
			host.scrollTop = host.scrollHeight;
		}, VIRT);
		await sleep(500);
		await page.evaluate((sel) => {
			const host = document.querySelector(sel);
			host.scrollTop = host.scrollHeight;
		}, VIRT);
		await sleep(500);

		const firstAfter = await page.evaluate((sel) => {
			const tr = document.querySelector(`${sel} tbody tr:not(.ashlar-table__spacer)`);
			return tr ? tr.cells[0].textContent.trim() : '';
		}, VIRT);
		const s2 = await stateOn(page, VIRT);
		assert(firstAfter && firstAfter !== firstBefore, `rows recycled after scrolling host (${firstBefore} -> ${firstAfter})`);
		assert(s2.rows > 0 && s2.bad === 0, `virtual scrolled invariant holds (rows=${s2.rows}, bad=${s2.bad})`);

		await clickToggle(VIRT, 'phone');
		await nextFrames(page);
		const hc = await hiddenCount(page, VIRT);
		assert(hc === 0, `no hidden cells after showing phone (got ${hc})`);
	});

	await section('9. self-destroy clears hidden flags and keeps hidden attribute', async () => {
		await load();
		await clickToggle(SSR, 'email');
		await clickToggle(SSR, 'phone');
		await nextFrames(page);
		await page.evaluate((sel) => document.querySelector(sel).removeAttribute('data-ashlar-table-columns'), SSR);
		await page.waitForFunction((sel) => !document.querySelector(sel).ashlarTableColumns, { timeout: 5000 }, SSR);
		const hc = await hiddenCount(page, SSR);
		const attr = await page.evaluate((sel, attrName) => document.querySelector(sel).getAttribute(attrName), SSR, HIDDEN_ATTR);
		assert(hc === 0, `no hidden cells after self-destroy (got ${hc})`);
		assert(attr === 'email,phone', `hidden attribute kept (got ${attr})`);
	});

	// ─── Part B: fixture pages on a second page ─────────────────

	const page2 = await page.browser().newPage();
	page2.on('pageerror', (err) => failures.push('page2: ' + err.message));
	try {
		await serve(page2);

		await section('10. fixture virtual table: rows rendered later stay marked across scroll', async () => {
			await open(page2, { markup: dataMarkup(), before: fixtureBefore(false) });
			await page2.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
			await nextFrames(page2);
			const s1 = await stateOn(page2, '#v');
			const firstBefore = await page2.evaluate(() => {
				const tr = document.querySelector('#v tbody tr:not(.ashlar-table__spacer)');
				return tr ? tr.cells[0].textContent.trim() : '';
			});
			assert(JSON.stringify(s1.headerHidden) === '[false,true,false]', `city hidden (${JSON.stringify(s1.headerHidden)})`);
			assert(s1.rows > 0 && s1.bad === 0, `initial invariant holds (rows=${s1.rows}, bad=${s1.bad})`);

			await page2.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
			await sleep(500);
			await page2.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
			await sleep(500);
			const s2 = await stateOn(page2, '#v');
			const rr = await page2.evaluate(() => window.__rr);
			const firstAfter = await page2.evaluate(() => {
				const tr = document.querySelector('#v tbody tr:not(.ashlar-table__spacer)');
				return tr ? tr.cells[0].textContent.trim() : '';
			});
			assert(firstAfter && firstAfter !== firstBefore, `rows recycled (${firstBefore} -> ${firstAfter})`);
			assert(s2.rows > 0 && s2.bad === 0, `scrolled invariant holds (rows=${s2.rows}, bad=${s2.bad})`);
			assert(rr > 0, `rows-rendered fired (got ${rr})`);
		});

		await section('11. fixture windowed table: marks resident rows and skips placeholders', async () => {
			await open(page2, { markup: dataMarkup(' data-ashlar-table-window="600" data-ashlar-table-window-page="200"'), before: fixtureBefore(false) });
			await page2.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
			await nextFrames(page2);
			const s1 = await stateOn(page2, '#v');
			assert(JSON.stringify(s1.headerHidden) === '[false,true,false]', `city hidden (${JSON.stringify(s1.headerHidden)})`);
			assert(s1.rows > 0 && s1.bad === 0, `initial windowed invariant holds (rows=${s1.rows}, bad=${s1.bad})`);

			await page2.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
			await sleep(500);
			await page2.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
			await sleep(500);
			await page2.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
			const s2 = await stateOn(page2, '#v');
			assert(s2.rows > 0 && s2.bad === 0, `scrolled windowed invariant holds (rows=${s2.rows}, bad=${s2.bad})`);
		});

		await section('12. fixture virtual table relocks when owned colgroup exists', async () => {
			await open(page2, { markup: dataMarkup(), before: fixtureBefore(false) });
			await page2.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent) && !!document.querySelector('#v > table > colgroup'), { timeout: 5000 });
			await page2.evaluate((attr) => {
				window.__relock = 0;
				document.getElementById('v').setAttribute(attr, 'city,zip');
			}, HIDDEN_ATTR);
			await nextFrames(page2);
			const out = await page2.evaluate(() => ({
				relock: window.__relock,
				cols: document.querySelector('#v > table > colgroup').children.length
			}));
			const s = await stateOn(page2, '#v');
			assert(out.relock >= 1, `request-relock fired (got ${out.relock})`);
			assert(out.cols === 1, `colgroup has 1 col (${out.cols})`);
			assert(s.rows > 0 && s.bad === 0, `invariant holds (rows=${s.rows}, bad=${s.bad})`);
		});

		await section('13. no colgroup, no relock on auto-layout table', async () => {
			await open(page2, { markup: dataMarkup('', 'city'), before: fixtureBefore(true) });
			await page2.waitForFunction(() => {
				const el = document.getElementById('v');
				return !!(el && el.ashlarTable && el.ashlarTableColumns);
			}, { timeout: 5000 });
			const start = await page2.evaluate(() => ({
				cg: !!document.querySelector('#v table > colgroup'),
				relock: window.__relock
			}));
			assert(start.cg === false && start.relock === 0, `start state has no colgroup and no relock (${JSON.stringify(start)})`);

			await page2.evaluate(() => {
				document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-table:set-data', {
					detail: { data: window.__records.slice(0, 10), total: 10, filtered: 10 }
				}));
			});
			await nextFrames(page2);
			const afterData = await page2.evaluate(() => !!document.querySelector('#v table > colgroup'));
			assert(afterData === false, 'still no colgroup after 10-record set-data');

			await page2.evaluate((attr) => document.getElementById('v').setAttribute(attr, 'city,zip'), HIDDEN_ATTR);
			await nextFrames(page2);
			const afterHide = await page2.evaluate(() => ({
				cg: !!document.querySelector('#v table > colgroup'),
				relock: window.__relock
			}));
			const s = await stateOn(page2, '#v');
			assert(afterHide.cg === false && afterHide.relock === 0, `no colgroup and no relock after hide (${JSON.stringify(afterHide)})`);
			assert(s.rows === 10 && s.bad === 0, `invariant holds (rows=${s.rows}, bad=${s.bad})`);
		});

		await section('14. rows-rendered fires only on a rewrite, not on empty state', async () => {
			await open(page2, { markup: dataMarkup('', 'city'), before: fixtureBefore(true) });
			await page2.waitForFunction(() => {
				const el = document.getElementById('v');
				return !!(el && el.ashlarTable && el.ashlarTableColumns);
			}, { timeout: 5000 });
			const rr0 = await page2.evaluate(() => window.__rr);
			await page2.evaluate(() => {
				document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-table:set-data', {
					detail: { data: window.__records.slice(0, 10), total: 10, filtered: 10 }
				}));
			});
			await nextFrames(page2);
			const rr1 = await page2.evaluate(() => window.__rr);
			assert(rr1 >= rr0 + 1, `rows-rendered increased after 10 records (${rr0} -> ${rr1})`);

			await page2.evaluate(() => {
				document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-table:set-data', {
					detail: { data: [], total: 0, filtered: 0 }
				}));
			});
			await nextFrames(page2);
			const rr2 = await page2.evaluate(() => window.__rr);
			assert(rr2 === rr1, `rows-rendered unchanged on empty state (${rr1} -> ${rr2})`);
		});

		await section('15. load order: table first, then table-columns', async () => {
			await open(page2, { markup: ssrFixtureMarkup('data-ashlar-table="v" data-ashlar-table-columns-hidden="city"'), before: fixtureBefore(true) });
			await page2.waitForFunction(() => !!document.getElementById('v')?.ashlarTable, { timeout: 5000 });
			const colsBefore = await page2.evaluate(() => document.querySelector('#v table > colgroup').children.length);
			assert(colsBefore === 3, `table locked 3 cols before columns attached (got ${colsBefore})`);

			await page2.evaluate(() => document.getElementById('v').setAttribute('data-ashlar-table-columns', ''));
			await page2.waitForFunction(() => !!document.getElementById('v')?.ashlarTableColumns, { timeout: 5000 });
			await nextFrames(page2);
			const s = await stateOn(page2, '#v');
			const colsAfter = await page2.evaluate(() => document.querySelector('#v table > colgroup').children.length);
			assert(JSON.stringify(s.headerHidden) === '[false,true,false]', `city hidden on catch-up (${JSON.stringify(s.headerHidden)})`);
			assert(s.rows === 3 && s.bad === 0, `invariant holds (rows=${s.rows}, bad=${s.bad})`);
			assert(colsAfter === 2, `catch-up relocked to 2 cols (got ${colsAfter})`);
		});

		await section('16. load order: table-columns first, then table', async () => {
			await open(page2, { markup: ssrFixtureMarkup('data-ashlar-table-columns data-ashlar-table-columns-hidden="city"'), before: fixtureBefore(true) });
			await page2.waitForFunction(() => !!document.getElementById('v')?.ashlarTableColumns, { timeout: 5000 });
			const s1 = await stateOn(page2, '#v');
			assert(JSON.stringify(s1.headerHidden) === '[false,true,false]' && s1.rows === 3 && s1.bad === 0, `hidden before table mounts (${JSON.stringify(s1)})`);

			await page2.evaluate(() => {
				window.__rr = 0;
				document.getElementById('v').setAttribute('data-ashlar-table', '');
			});
			await page2.waitForFunction(() => !!document.getElementById('v')?.ashlarTable, { timeout: 5000 });
			await nextFrames(page2);
			const out = await page2.evaluate(() => ({
				rr: window.__rr,
				cols: document.querySelector('#v table > colgroup').children.length
			}));
			const s2 = await stateOn(page2, '#v');
			assert(s2.rows === 3 && s2.bad === 0, `invariant holds after table mounts (rows=${s2.rows}, bad=${s2.bad})`);
			assert(out.rr >= 1, `rows-rendered fired on table mount (got ${out.rr})`);
			assert(out.cols === 2, `colgroup built with 2 cols (got ${out.cols})`);
		});

		await section('17. self-destroy on virtual fixture leaves future scrolled rows unhidden', async () => {
			await open(page2, { markup: dataMarkup(), before: fixtureBefore(false) });
			await page2.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
			await nextFrames(page2);
			const s1 = await stateOn(page2, '#v');
			assert(s1.headerHidden[1] === true, 'city hidden before destroy');

			await page2.evaluate(() => document.getElementById('v').removeAttribute('data-ashlar-table-columns'));
			await page2.waitForFunction(() => !document.getElementById('v').ashlarTableColumns, { timeout: 5000 });
			const hc1 = await hiddenCount(page2, '#v');
			const attr = await page2.evaluate((attrName) => document.getElementById('v').getAttribute(attrName), HIDDEN_ATTR);
			assert(hc1 === 0, `no hidden cells after destroy (got ${hc1})`);
			assert(attr === 'city', `hidden attribute kept (got ${attr})`);

			await page2.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
			await sleep(500);
			await page2.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
			await sleep(500);
			const hc2 = await hiddenCount(page2, '#v');
			const s2 = await stateOn(page2, '#v');
			assert(hc2 === 0 && s2.rows > 0 && s2.bad === 0, `scrolled rows stay unhidden (hidden=${hc2}, rows=${s2.rows}, bad=${s2.bad})`);
		});
		await section('18. self-destroy shows the cells of server rows outside the DOM', async () => {
			const rows = Array.from({ length: 300 }, (_, i) => `<tr><td>Row ${i}</td><td>City</td><td>${10000 + i}</td></tr>`).join('');
			await open(page2, {
				markup: FIXTURE_CSS
					+ '<section id="v" class="box" data-ashlar-table="v" data-ashlar-table-columns data-ashlar-table-columns-hidden="city">'
					+ '<table><thead><tr><th data-ashlar-table-col="name">Name</th><th data-ashlar-table-col="city">City</th><th data-ashlar-table-col="zip">Zip</th></tr></thead>'
					+ `<tbody>${rows}</tbody></table></section>`,
				before: fixtureBefore(true)
			});
			await page2.waitForFunction(() => !!document.getElementById('v')?.ashlarTableColumns, { timeout: 5000 });
			await nextFrames(page2);
			assert(await hiddenCount(page2, '#v') > 1, 'the first rows are hidden in the city column');

			await page2.evaluate(() => { const h = document.getElementById('v'); h.scrollTop = h.scrollHeight; });
			await sleep(300);
			const firstGone = await page2.evaluate(() => !/Row 0City/.test(document.querySelector('#v tbody').textContent));
			assert(firstGone, 'the first rows left the DOM');

			await page2.evaluate(() => document.getElementById('v').removeAttribute('data-ashlar-table-columns'));
			await page2.waitForFunction(() => !document.getElementById('v').ashlarTableColumns, { timeout: 5000 });
			// The first scroll after a column appears makes the table lock its columns again and stay where it was.
			for (let i = 0; i < 2; i++) {
				await page2.evaluate(() => { document.getElementById('v').scrollTop = 0; });
				await sleep(300);
			}
			const back = await page2.evaluate(() => /Row 0City/.test(document.querySelector('#v tbody').textContent));
			const hc = await hiddenCount(page2, '#v');
			assert(back && hc === 0, `the first rows are back with every cell shown (hidden=${hc})`);
		});

		for (const [mode, extra] of [['virtual', ''], ['windowed', ' data-ashlar-table-window="600" data-ashlar-table-window-page="200"']]) {
			await section(`19. ${mode} table measures its rows again after a column that wraps is hidden`, async () => {
				await open(page2, {
					markup: '<style>#v{width:420px}</style>' + dataMarkup(extra, null),
					before: fixtureBefore(false) + 'window.__records.forEach(function (r) { r.city = "a long city name ".repeat(12); });'
				});
				await page2.waitForFunction(() => /Record/.test(document.querySelector('#v tbody').textContent), { timeout: 5000 });
				await nextFrames(page2);
				// Scrolls to record 100, then lets every scroll frame pass.
				await page2.evaluate(() => {
					const h = document.getElementById('v');
					h.scrollTop = 100 * h.querySelector('tbody tr[data-ashlar-table-row]').offsetHeight;
				});
				await sleep(400);

				const look = () => page2.evaluate(() => {
					const h = document.getElementById('v');
					const head = h.querySelector('thead').offsetHeight;
					const rows = Array.from(h.querySelectorAll('tbody tr[data-ashlar-table-row]'));
					const pitch = (rows[rows.length - 1].getBoundingClientRect().bottom - rows[0].getBoundingClientRect().top) / rows.length;
					const top = h.getBoundingClientRect().top;
					const first = rows.find((r) => r.getBoundingClientRect().bottom > top + 1);
					return { pitch: pitch, off: Math.abs(h.scrollHeight - head - 1000 * pitch) / pitch, first: first ? Number(first.getAttribute('data-ashlar-table-row-id').slice(1)) : -1 };
				});
				const before = await look();
				await page2.evaluate((attr) => document.getElementById('v').setAttribute(attr, 'city'), HIDDEN_ATTR);
				await sleep(400);
				const after = await look();

				assert(after.pitch < before.pitch / 2, `rows are lower without the wrapped column (${before.pitch} -> ${after.pitch})`);
				assert(after.off < 20, `the scroll height fits 1000 rows of the new height (off by ${after.off.toFixed(1)} rows)`);
				assert(Math.abs(after.first - before.first) <= 1, `the same record stays on top (${before.first} -> ${after.first})`);
			});
		}
	} finally {
		await page2.close();
	}

	if (failures.length > 0) {
		console.error(`\n${failures.length} section(s) failed:`);
		for (const f of failures) console.error('  - ' + f);
		throw new Error(`${failures.length} section(s) failed`);
	}
});
