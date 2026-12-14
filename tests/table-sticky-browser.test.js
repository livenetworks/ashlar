import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import * as sass from 'sass-embedded';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const BROWSER_CANDIDATES = [
	process.env.CHROME_PATH,
	'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
	'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
	'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
	'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);

function readFile(relPath) {
	return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

function makeRows(count = 40) {
	return Array.from({ length: count }, (_, i) =>
		`<tr><td>Row ${i + 1}</td><td>user${i + 1}@example.com</td><td>Active</td><td>${(i + 1) * 10}</td></tr>`
	).join('');
}

const SINGLE_HEAD = '<thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Points</th></tr></thead>';
const MULTI_HEAD = '<thead><tr><th rowspan="2">Name</th><th colspan="2">Details</th><th rowspan="2">Points</th></tr><tr><th>Email</th><th>Status</th></tr></thead>';

const BUNDLES = [
	{ name: 'ashlar.css', css: [readFile('dist/ashlar.css')], skin: '', appShell: true },
	{ name: 'ashlar.css [enterprise-edge]', css: [readFile('dist/ashlar.css')], skin: 'enterprise-edge', appShell: true },
	{ name: 'ashlar-relaxed.css', css: [readFile('dist/ashlar-relaxed.css')], skin: '', appShell: true },
	{ name: 'ashlar-tailwind.css', css: [readFile('dist/ashlar-tailwind.css')], skin: '', appShell: true },
	{
		name: 'ashlar-tailwind.css + enterprise-edge.css',
		css: [readFile('dist/ashlar-tailwind.css'), readFile('demo/themes/enterprise-edge.css')],
		skin: 'enterprise-edge',
		appShell: true
	},
	{ name: 'ashlar-landing.css', css: [readFile('dist/ashlar-landing.css')], skin: '', appShell: false }
];

let browser;
let page;

before(async () => {
	const executablePath = BROWSER_CANDIDATES.find(p => fs.existsSync(p));
	if (!executablePath) {
		throw new Error('No Chromium/Edge executable found for browser integration tests.');
	}
	browser = await puppeteer.launch({
		executablePath,
		headless: true,
		args: [
			'--no-sandbox',
			'--disable-setuid-sandbox',
			'--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND, MAP fonts.gstatic.com ~NOTFOUND'
		]
	});
	page = await browser.newPage();
	await page.setViewport({ width: 1280, height: 800 });
});

after(async () => {
	if (browser) await browser.close();
});

async function loadMarkup(bundle, bodyHtml, { extraCss = '', extraScript = '', density = '' } = {}) {
	const attrs = [
		bundle.skin ? `data-ashlar-skin="${bundle.skin}"` : '',
		density ? `data-ashlar-density="${density}"` : ''
	].filter(Boolean).join(' ');
	const html = `<!doctype html>
<html lang="en"${attrs ? ` ${attrs}` : ''}>
<head>
<meta charset="utf-8">
<style>${bundle.css.join('\n')}\n${extraCss}</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
	if (extraScript) {
		await page.goto('about:blank');
	}
	await page.setContent(html, { waitUntil: 'domcontentloaded' });
	if (extraScript) {
		await page.addScriptTag({ content: extraScript });
	}
	await page.evaluate(() => window.scrollTo(0, 0));
}

function assertClose(actual, expected, msg, tol = 1.5) {
	assert.ok(
		Math.abs(actual - expected) <= tol,
		`${msg}: expected ~${expected} (±${tol}px), got ${actual}`
	);
}

test('Browser: normal page scrolling keeps plain <table> and .table-container thead sticky across all bundles', async () => {
	const rows = makeRows(45);
	for (const bundle of BUNDLES) {
		for (const wrapped of [false, true]) {
			const tableMarkup = `<table id="t">${SINGLE_HEAD}<tbody>${rows}</tbody></table>`;
			const body = `
				<div style="height:200px">Top spacer</div>
				${wrapped ? `<div class="table-container">${tableMarkup}</div>` : tableMarkup}
				<div style="height:1200px">Bottom spacer</div>
			`;
			await loadMarkup(bundle, body);
			const m = await page.evaluate(() => {
				const t = document.getElementById('t');
				const thead = t.querySelector('thead');
				const firstRow = t.querySelector('tbody tr');
				const before = thead.getBoundingClientRect().top;
				window.scrollTo(0, 500);
				const after = thead.getBoundingClientRect().top;
				const rowAfter = firstRow.getBoundingClientRect().bottom;
				return {
					before,
					after,
					rowAfter,
					scrollY: window.scrollY,
					theadPos: getComputedStyle(thead).position,
					thPos: getComputedStyle(thead.querySelector('th')).position
				};
			});
			assert.equal(m.theadPos, 'sticky', `${bundle.name} (${wrapped ? 'wrapped' : 'plain'}): thead position`);
			assert.notEqual(m.thPos, 'sticky', `${bundle.name}: th must never carry position:sticky`);
			assert.ok(m.before >= 180, `${bundle.name}: initial thead.top (${m.before}) should sit below spacer`);
			assert.ok(m.scrollY >= 450, `${bundle.name}: window should scroll`);
			assertClose(m.after, 0, `${bundle.name} (${wrapped ? 'wrapped' : 'plain'}): thead pins at top=0`);
			assert.ok(m.rowAfter < 0, `${bundle.name}: first body row scrolled past top (${m.rowAfter})`);
		}
	}
});

test('Browser: landing .site-header offsets plain table sticky thead cleanly', async () => {
	const landing = BUNDLES.find(b => b.name === 'ashlar-landing.css');
	const rows = makeRows(45);
	await loadMarkup(landing, `
		<header class="site-header"><div class="landing-container"><nav class="site-nav"><a class="nav-brand" href="#">Ashlar</a></nav></div></header>
		<main>
			<div style="height:220px">Hero spacer</div>
			<table id="t">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
			<div style="height:1200px">Footer spacer</div>
		</main>
	`);
	const m = await page.evaluate(() => {
		const siteHeader = document.querySelector('.site-header');
		const thead = document.querySelector('#t thead');
		const firstRow = document.querySelector('#t tbody tr');
		const before = thead.getBoundingClientRect().top;
		window.scrollTo(0, 500);
		return {
			before,
			headerBottom: siteHeader.getBoundingClientRect().bottom,
			after: thead.getBoundingClientRect().top,
			rowAfter: firstRow.getBoundingClientRect().bottom
		};
	});
	assert.ok(m.before > m.headerBottom + 100, 'thead starts below hero spacer');
	assertClose(m.after, m.headerBottom, 'landing thead sticks flush below .site-header');
	assert.ok(m.rowAfter < m.headerBottom, 'body rows scroll behind stuck thead');
});

test('Browser: app-shell and sticky section-card headers pin thead at exact expected offsets across all app bundles', async () => {
	const rows = makeRows(45);
	for (const bundle of BUNDLES.filter(b => b.appShell)) {
		// 1. Plain table in section-card
		await loadMarkup(bundle, `
			<div class="app-wrapper">
				<header class="app-header">Header</header>
				<main class="app-main"><section><div class="app-content-wrapper">
					<div style="height:200px">Spacer</div>
					<section class="section-card"><header><h3>Basic</h3></header><main><div class="table-container"><table id="t">${SINGLE_HEAD}<tbody>${rows}</tbody></table></div></main></section>
					<div style="height:1200px">After</div>
				</div></section></main>
			</div>
		`);
		const plain = await page.evaluate(() => {
			const scroller = document.querySelector('.app-main > section');
			const thead = document.querySelector('#t thead');
			const firstRow = document.querySelector('#t tbody tr');
			const scrollerTop = scroller.getBoundingClientRect().top;
			const before = thead.getBoundingClientRect().top;
			scroller.scrollTop = 450;
			return {
				scrollerTop,
				before,
				after: thead.getBoundingClientRect().top,
				rowAfter: firstRow.getBoundingClientRect().bottom
			};
		});
		assert.ok(plain.before > plain.scrollerTop + 100, `${bundle.name}: app-shell table starts below spacer`);
		assertClose(plain.after, plain.scrollerTop, `${bundle.name}: app-shell thead pins flush at scroller top`);
		assert.ok(plain.rowAfter < plain.scrollerTop, `${bundle.name}: first body row scrolled past scroller top`);

		// 2. Section-card with <header class="sticky-top"> across densities
		const densities = bundle.name.includes('tailwind') ? [''] : ['', 'compact', 'comfortable', 'spacious'];
		for (const density of densities) {
			await loadMarkup(bundle, `
				<div class="app-wrapper">
					<header class="app-header">Header</header>
					<main class="app-main"><section><div class="app-content-wrapper">
						<div style="height:200px">Spacer</div>
						<section class="section-card"><header class="sticky-top"><h3>Sticky Section</h3></header><main><div class="table-container"><table id="t">${SINGLE_HEAD}<tbody>${rows}</tbody></table></div></main></section>
						<div style="height:1200px">After</div>
					</div></section></main>
				</div>
			`, { density });
			const stickyCard = await page.evaluate(() => {
				const scroller = document.querySelector('.app-main > section');
				const cardHeader = document.querySelector('.section-card > header.sticky-top');
				const thead = document.querySelector('#t thead');
				const firstRow = document.querySelector('#t tbody tr');
				scroller.scrollTop = 450;
				return {
					cardHeaderBottom: cardHeader.getBoundingClientRect().bottom,
					after: thead.getBoundingClientRect().top,
					rowAfter: firstRow.getBoundingClientRect().bottom
				};
			});
			assertClose(stickyCard.after, stickyCard.cardHeaderBottom, `${bundle.name} (${density || 'default'}): thead clears sticky section-card header`);
			assert.ok(stickyCard.rowAfter < stickyCard.after, `${bundle.name} (${density || 'default'}): body rows scroll behind thead under sticky section header`);
		}
	}
});

test('Browser: constrained vertical scroll container and modal body pin thead at container top', async () => {
	const rows = makeRows(35);
	for (const bundle of BUNDLES) {
		await loadMarkup(bundle, `
			<div id="box" style="max-height:240px;overflow-y:auto;margin-top:40px;">
				<table id="t">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
			</div>
		`);
		const m = await page.evaluate(() => {
			const box = document.getElementById('box');
			const thead = document.querySelector('#t thead');
			const firstRow = document.querySelector('#t tbody tr');
			const boxTop = box.getBoundingClientRect().top;
			const before = thead.getBoundingClientRect().top;
			box.scrollTop = 400;
			return {
				boxTop,
				before,
				scrollTop: box.scrollTop,
				after: thead.getBoundingClientRect().top,
				rowAfter: firstRow.getBoundingClientRect().bottom
			};
		});
		assert.ok(m.scrollTop >= 350, `${bundle.name}: constrained box scrolled`);
		assertClose(m.before, m.boxTop, `${bundle.name}: constrained thead starts at box top`);
		assertClose(m.after, m.boxTop, `${bundle.name}: constrained thead stays pinned at box top`);
		assert.ok(m.rowAfter < m.boxTop, `${bundle.name}: body rows scroll past constrained box top`);
	}

	// Modal body with direct table child (modal-panel > main:has(> table))
	const ashlar = BUNDLES[0];
	await loadMarkup(ashlar, `
		<div class="ashlar-modal" data-ashlar-modal="open" style="display:flex;position:fixed;inset:0;align-items:center;justify-content:center;">
			<section class="modal-panel" style="display:flex;flex-direction:column;max-height:320px;width:600px;overflow:hidden;">
				<header style="padding:12px;"><h3>Modal Table</h3></header>
				<main style="min-height:0;overflow-y:auto;flex:1 1 auto;"><table id="mt">${SINGLE_HEAD}<tbody>${rows}</tbody></table></main>
			</section>
		</div>
	`, {
		extraCss: `.modal-panel > main:has(> table) { --sticky-offset: 0px; --_sticky-section-header-h: 0px; }`
	});
	const modalRes = await page.evaluate(() => {
		const main = document.querySelector('.modal-panel > main');
		const thead = document.querySelector('#mt thead');
		const mainTop = main.getBoundingClientRect().top;
		main.scrollTop = 300;
		return {
			scrollTop: main.scrollTop,
			mainTop,
			theadTop: thead.getBoundingClientRect().top
		};
	});
	assert.ok(modalRes.scrollTop >= 250, 'modal main scrolls vertically');
	assertClose(modalRes.theadTop, modalRes.mainTop, 'modal table thead pins at modal main top');
});

test('Browser: ashlar-table with toolbar (including sticky section header) stacks toolbar above thead', async () => {
	const rows = makeRows(45);
	for (const bundle of BUNDLES.filter(b => b.appShell)) {
		await loadMarkup(bundle, `
			<div class="app-wrapper">
				<header class="app-header">Header</header>
				<main class="app-main"><section><div class="app-content-wrapper">
					<div style="height:200px">Spacer</div>
					<section class="section-card">
						<header class="sticky-top"><h3>Card</h3></header>
						<main>
							<div data-ashlar-table>
								<header><h3>Toolbar</h3></header>
								<table id="t">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
							</div>
						</main>
					</section>
					<div style="height:1200px">After</div>
				</div></section></main>
			</div>
		`);
		const m = await page.evaluate(() => {
			const scroller = document.querySelector('.app-main > section');
			const cardHeader = document.querySelector('.section-card > header.sticky-top');
			const toolbar = document.querySelector('[data-ashlar-table] > header');
			const thead = document.querySelector('#t thead');
			const firstRow = document.querySelector('#t tbody tr');
			scroller.scrollTop = 450;
			return {
				cardHeaderBottom: cardHeader.getBoundingClientRect().bottom,
				toolbarTop: toolbar.getBoundingClientRect().top,
				toolbarBottom: toolbar.getBoundingClientRect().bottom,
				theadTop: thead.getBoundingClientRect().top,
				rowBottom: firstRow.getBoundingClientRect().bottom
			};
		});
		assertClose(m.toolbarTop, m.cardHeaderBottom, `${bundle.name}: toolbar pins below sticky card header`);
		assertClose(m.theadTop, m.toolbarBottom, `${bundle.name}: thead pins flush below toolbar`);
		assert.ok(m.rowBottom < m.theadTop, `${bundle.name}: rows scroll beneath thead`);
	}
});

test('Browser: virtualized [data-ashlar-table] with ashlar.iife.js recycles rows and pins toolbar, thead, and footer', async () => {
	const ashlarJs = readFile('dist/ashlar.iife.js');
	const rows400 = makeRows(400);
	for (const bundle of [BUNDLES[0], BUNDLES[1], BUNDLES[3], BUNDLES[4]]) {
		await loadMarkup(bundle, `
			<section data-ashlar-table id="vtable" style="--table-max-block-size:320px">
				<header class="ashlar-table__toolbar"><h3>Virtual Grid</h3></header>
				<table>
					${SINGLE_HEAD}
					<tbody>${rows400}</tbody>
				</table>
				<footer class="ashlar-table__footer"><p><span data-ashlar-table-total>400</span> items</p></footer>
			</section>
		`, { extraScript: ashlarJs });

		await page.waitForFunction(() => !!document.querySelector('#vtable .ashlar-table__spacer'), { timeout: 5000 });

		const m = await page.evaluate(async () => {
			const host = document.getElementById('vtable');
			const toolbar = host.querySelector('.ashlar-table__toolbar');
			const thead = host.querySelector('thead');
			const footer = host.querySelector('.ashlar-table__footer');
			const hostRect = host.getBoundingClientRect();
			host.scrollTop = 1200;
			await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
			const visibleCells = Array.from(host.querySelectorAll('tbody tr:not(.ashlar-table__spacer) td:first-child'))
				.map(td => td.textContent.trim());
			return {
				scrollTop: host.scrollTop,
				hostTop: hostRect.top,
				hostBottom: hostRect.bottom,
				toolbarTop: toolbar.getBoundingClientRect().top,
				toolbarBottom: toolbar.getBoundingClientRect().bottom,
				theadTop: thead.getBoundingClientRect().top,
				footerBottom: footer.getBoundingClientRect().bottom,
				firstVisibleText: visibleCells[0] || '',
				poolSize: visibleCells.length
			};
		});

		assert.ok(m.scrollTop >= 1100, `${bundle.name}: virtual host scrolled (${m.scrollTop})`);
		assert.ok(m.poolSize > 5 && m.poolSize < 120, `${bundle.name}: virtual row pool active (${m.poolSize} rows)`);
		assert.notEqual(m.firstVisibleText, 'Row 1', `${bundle.name}: recycled rows updated after scroll (${m.firstVisibleText})`);
		assertClose(m.toolbarTop, m.hostTop, `${bundle.name}: virtual toolbar pins at host top`);
		assertClose(m.theadTop, m.toolbarBottom, `${bundle.name}: virtual thead pins flush under toolbar`);
		assertClose(m.footerBottom, m.hostBottom, `${bundle.name}: virtual footer pins at host bottom`, 2);
	}
});

test('Browser: multi-row thead stays together as a single sticky section across bundles', async () => {
	const rows = makeRows(45);
	for (const bundle of BUNDLES) {
		await loadMarkup(bundle, `
			<div style="height:200px">Spacer</div>
			<table id="t">${MULTI_HEAD}<tbody>${rows}</tbody></table>
			<div style="height:1200px">After</div>
		`);
		const m = await page.evaluate(() => {
			const thead = document.querySelector('#t thead');
			const thPositions = Array.from(thead.querySelectorAll('th')).map(th => getComputedStyle(th).position);
			const beforeRect = thead.getBoundingClientRect();
			window.scrollTo(0, 500);
			const afterRect = thead.getBoundingClientRect();
			const row0 = thead.rows[0].getBoundingClientRect();
			const row1 = thead.rows[1].getBoundingClientRect();
			return {
				thPositions,
				beforeH: beforeRect.height,
				afterH: afterRect.height,
				afterTop: afterRect.top,
				row0Top: row0.top,
				row0Bottom: row0.bottom,
				row1Top: row1.top,
				row1Bottom: row1.bottom,
				afterBottom: afterRect.bottom
			};
		});
		assert.ok(m.thPositions.every(p => p !== 'sticky'), `${bundle.name}: no th uses position:sticky`);
		assertClose(m.afterH, m.beforeH, `${bundle.name}: multi-row thead height preserved`);
		assertClose(m.row0Top, 0, `${bundle.name}: multi-row row 0 sticks at top=0`);
		assertClose(m.row1Top, m.row0Bottom, `${bundle.name}: multi-row row 1 stays stacked directly below row 0`);
		assertClose(m.row1Bottom, m.afterBottom, `${bundle.name}: multi-row thead encloses all header rows`);
	}
});

test('Browser: all sticky opt-out mechanisms disable sticky behavior across bundles and enterprise-edge skin', async () => {
	const rows = makeRows(45);

	// 1. CSS class on table, CSS class on wrapper, and data-ashlar-table-sticky="false" across all app bundles
	for (const bundle of BUNDLES.filter(b => b.appShell)) {
		await loadMarkup(bundle, `
			<div class="app-wrapper">
				<header class="app-header">Header</header>
				<main class="app-main"><section><div class="app-content-wrapper">
					<section class="section-card"><main>
						<table id="t-class" class="table--no-sticky">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
					</main></section>
					<section class="section-card"><main>
						<div class="table--no-sticky">
							<table id="t-wrap-plain">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
							<div data-ashlar-table id="at-wrap">
								<header class="ashlar-table__toolbar"><h3>Toolbar</h3></header>
								<table id="t-wrap-ashlar">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
							</div>
						</div>
					</main></section>
					<section class="section-card"><main>
						<table id="t-attr" data-ashlar-table-sticky="false">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
					</main></section>
					<section class="section-card"><main>
						<div data-ashlar-table data-ashlar-table-sticky="false" id="at-attr">
							<header class="ashlar-table__toolbar"><h3>Attr Toolbar</h3></header>
							<table id="t-at-attr">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
						</div>
					</main></section>
					<div style="height:1200px">After</div>
				</div></section></main>
			</div>
		`);

		for (const sel of ['#t-class thead', '#t-wrap-plain thead', '#at-wrap .ashlar-table__toolbar', '#t-wrap-ashlar thead', '#t-attr thead', '#at-attr .ashlar-table__toolbar', '#t-at-attr thead']) {
			const res = await page.evaluate((s) => {
				const scroller = document.querySelector('.app-main > section');
				const el = document.querySelector(s);
				scroller.scrollTop = 0;
				const before = el.getBoundingClientRect().top;
				scroller.scrollTop = before - scroller.getBoundingClientRect().top + 400;
				const after = el.getBoundingClientRect().top;
				return {
					pos: getComputedStyle(el).position,
					before,
					after,
					scrollerTop: scroller.getBoundingClientRect().top
				};
			}, sel);
			assert.equal(res.pos, 'static', `${bundle.name} ${sel}: computed position must be static`);
			assert.ok(
				res.after < res.scrollerTop - 200,
				`${bundle.name} ${sel}: opted-out header must scroll away normally (after=${res.after}, scrollerTop=${res.scrollerTop})`
			);
		}
	}

	// 2. Mixin opt-out: @include table-base($sticky: false) compiled on top of ashlar
	const mixinCss = sass.compileString(`
		@use 'ashlar';
		@use 'config/mixins' as *;
		#mixin-no-sticky { @include table-base($sticky: false); }
	`, {
		loadPaths: [path.join(REPO_ROOT, 'theme')],
		style: 'compressed'
	}).css;

	await loadMarkup({ css: [mixinCss], skin: '' }, `
		<div style="height:200px">Spacer</div>
		<table id="mixin-no-sticky">${SINGLE_HEAD}<tbody>${rows}</tbody></table>
		<div style="height:1200px">After</div>
	`);
	const mixinRes = await page.evaluate(() => {
		const thead = document.querySelector('#mixin-no-sticky thead');
		window.scrollTo(0, 500);
		return {
			pos: getComputedStyle(thead).position,
			afterTop: thead.getBoundingClientRect().top
		};
	});
	assert.equal(mixinRes.pos, 'static', 'table-base($sticky: false) must compute position: static');
	assert.ok(mixinRes.afterTop < -150, `table-base($sticky: false) header must scroll off-screen (got ${mixinRes.afterTop})`);
});
