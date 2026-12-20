import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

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

const REQUIRED_DIST = [
	'dist/ashlar.css',
	'dist/ashlar-tailwind.css',
	'dist/ashlar.iife.js'
];

function readDist(relPath) {
	const full = path.join(REPO_ROOT, relPath);
	if (!fs.existsSync(full)) {
		throw new Error(`Missing dist bundle "${relPath}" — run "npm run build" first.`);
	}
	return fs.readFileSync(full, 'utf8');
}

const executablePath = BROWSER_CANDIDATES.find((p) => fs.existsSync(p));
let browser = null;
let page = null;
let runtimeBundle = '';
const cssBundles = [];

before(async () => {
	if (!executablePath) return;
	for (const rel of REQUIRED_DIST) {
		readDist(rel);
	}
	runtimeBundle = readDist('dist/ashlar.iife.js');
	cssBundles.push(
		{ name: 'ashlar.css', css: readDist('dist/ashlar.css'), mode: 'light' },
		{ name: 'ashlar.css [dark]', css: readDist('dist/ashlar.css'), mode: 'dark' },
		{ name: 'ashlar-tailwind.css', css: readDist('dist/ashlar-tailwind.css'), mode: 'light' },
		{ name: 'ashlar-tailwind.css [dark]', css: readDist('dist/ashlar-tailwind.css'), mode: 'dark' }
	);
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
	await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
});

after(async () => {
	if (browser) await browser.close();
});

function skipIfNoBrowser(t) {
	if (!executablePath) {
		t.skip('No Chromium/Edge executable found for browser-level popover tests.');
		return true;
	}
	return false;
}

async function mountPage(bundle, bodyHtml) {
	const modeAttr = bundle.mode === 'dark' ? ' data-ashlar-mode="dark"' : '';
	const html = `<!doctype html>
<html lang="en"${modeAttr}>
<head>
<meta charset="utf-8">
<style>
${bundle.css}
body { margin: 0; padding: 24px; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
	await page.goto('about:blank');
	await page.setContent(html, { waitUntil: 'domcontentloaded' });
	await page.addScriptTag({ content: runtimeBundle });
	await page.waitForFunction(() => Boolean(window.Ashlar && window.Ashlar.ashlarPopover && window.Ashlar.ashlarDropdown), { timeout: 5000 });
}

async function waitTicks(ms = 40) {
	await page.evaluate((delay) => new Promise((r) => setTimeout(r, delay)), ms);
}

test('nested popovers: 3-level sibling/trigger chain, inside clicks, partial close, cascade, and LIFO Escape', async (t) => {
	if (skipIfNoBrowser(t)) return;
	const bundle = cssBundles[0];

	await mountPage(bundle, `
		<button type="button" id="trig-a" data-ashlar-popover-for="pop-a">Open A</button>
		<input type="text" id="outside-input" aria-label="Outside">

		<div id="pop-a" data-ashlar-popover>
			<p id="pop-a-text">Popover A</p>
			<button type="button" id="trig-b" data-ashlar-popover-for="pop-b">Open B</button>
			<button type="button" id="close-a-inside">Cancel A</button>
		</div>

		<div id="pop-b" data-ashlar-popover>
			<p id="pop-b-text">Popover B</p>
			<button type="button" id="trig-c" data-ashlar-popover-for="pop-c">Open C</button>
		</div>

		<div id="pop-c" data-ashlar-popover>
			<p id="pop-c-text">Popover C</p>
			<button type="button" id="btn-c">Action C</button>
		</div>
	`);

	// Open A -> B -> C
	await page.click('#trig-a');
	await page.waitForFunction(() => document.getElementById('pop-a').matches(':popover-open'));
	await page.click('#trig-b');
	await page.waitForFunction(() => document.getElementById('pop-b').matches(':popover-open'));
	await page.click('#trig-c');
	await page.waitForFunction(() => document.getElementById('pop-c').matches(':popover-open'));
	await waitTicks();

	// Click inside C keeps A, B, C open
	await page.click('#pop-c-text');
	await waitTicks();
	const afterCClick = await page.evaluate(() => ({
		a: document.getElementById('pop-a').matches(':popover-open'),
		b: document.getElementById('pop-b').matches(':popover-open'),
		c: document.getElementById('pop-c').matches(':popover-open')
	}));
	assert.deepEqual(afterCClick, { a: true, b: true, c: true }, 'click inside C keeps A, B, C open');

	// Click inside B closes C only; A and B stay open
	await page.click('#pop-b-text');
	await waitTicks();
	const afterBClick = await page.evaluate(() => ({
		a: document.getElementById('pop-a').matches(':popover-open'),
		b: document.getElementById('pop-b').matches(':popover-open'),
		c: document.getElementById('pop-c').matches(':popover-open'),
		cAria: document.getElementById('trig-c').getAttribute('aria-expanded')
	}));
	assert.deepEqual(afterBClick, { a: true, b: true, c: false, cAria: 'false' }, 'click inside B closes C only');

	// Reopen C, then test LIFO Escape with focus restoration
	await page.click('#trig-c');
	await page.waitForFunction(() => document.getElementById('pop-c').matches(':popover-open'));
	await waitTicks();

	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-c').matches(':popover-open')), false);
	assert.equal(await page.evaluate(() => document.getElementById('pop-b').matches(':popover-open')), true);
	assert.equal(await page.evaluate(() => document.activeElement.id), 'trig-c');

	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-b').matches(':popover-open')), false);
	assert.equal(await page.evaluate(() => document.getElementById('pop-a').matches(':popover-open')), true);
	assert.equal(await page.evaluate(() => document.activeElement.id), 'trig-b');

	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-a').matches(':popover-open')), false);
	assert.equal(await page.evaluate(() => document.activeElement.id), 'trig-a');

	// Reopen A -> B -> C and close A directly -> cascades to B and C
	await page.click('#trig-a');
	await page.waitForFunction(() => document.getElementById('pop-a').matches(':popover-open'));
	await page.click('#trig-b');
	await page.waitForFunction(() => document.getElementById('pop-b').matches(':popover-open'));
	await page.click('#trig-c');
	await page.waitForFunction(() => document.getElementById('pop-c').matches(':popover-open'));
	await page.evaluate(() => document.getElementById('pop-a').dispatchEvent(new CustomEvent('ashlar-popover:request-close', { bubbles: false })));
	await waitTicks();

	const afterCascade = await page.evaluate(() => ({
		a: document.getElementById('pop-a').matches(':popover-open'),
		b: document.getElementById('pop-b').matches(':popover-open'),
		c: document.getElementById('pop-c').matches(':popover-open'),
		bAria: document.getElementById('trig-b').getAttribute('aria-expanded'),
		cAria: document.getElementById('trig-c').getAttribute('aria-expanded'),
		anyStacked: document.querySelectorAll('[data-ashlar-floating-stacked]').length
	}));
	assert.deepEqual(afterCascade, { a: false, b: false, c: false, bAria: 'false', cAria: 'false', anyStacked: 0 });
});

test('nested popovers: ::backdrop double-dim suppression across SCSS and Tailwind bundles (light & dark)', async (t) => {
	if (skipIfNoBrowser(t)) return;

	for (const bundle of cssBundles) {
		await t.test(bundle.name, async () => {
			await mountPage(bundle, `
				<button type="button" id="trig-p1" data-ashlar-popover-for="p1">P1</button>
				<button type="button" id="trig-p2" data-ashlar-popover-for="p2">P2</button>
				<dialog id="non-modal-dlg"><p>Non-modal</p></dialog>
				<dialog id="modal-dlg" data-ashlar-modal>
					<p>Modal</p>
					<button type="button" id="trig-in-modal" data-ashlar-popover-for="pop-in-modal">Open inside modal</button>
					<div id="pop-in-modal" data-ashlar-popover><p>Inside modal</p></div>
				</dialog>

				<!-- Reverse DOM order: p2 precedes p1 -->
				<div id="p2" data-ashlar-popover><p>P2</p></div>
				<div id="p1" data-ashlar-popover>
					<p>P1</p>
					<button type="button" id="trig-p2-in-p1" data-ashlar-popover-for="p2">Open P2</button>
				</div>
			`);

			// Single popover has visible subtle backdrop
			await page.click('#trig-p1');
			await page.waitForFunction(() => document.getElementById('p1').matches(':popover-open'));
			await waitTicks();
			const single = await page.evaluate(() => ({
				stacked: document.getElementById('p1').hasAttribute('data-ashlar-floating-stacked'),
				bg: getComputedStyle(document.getElementById('p1'), '::backdrop').backgroundColor,
				pe: getComputedStyle(document.getElementById('p1'), '::backdrop').pointerEvents
			}));
			assert.equal(single.stacked, false, `${bundle.name}: single popover must not be marked stacked`);
			assert.notEqual(single.bg, 'rgba(0, 0, 0, 0)', `${bundle.name}: single popover must render subtle backdrop`);
			assert.equal(single.pe, 'none', `${bundle.name}: backdrop must stay pointer-events: none`);

			// Open second popover (authored BEFORE p1 in DOM) -> p2 backdrop suppressed
			await page.click('#trig-p2-in-p1');
			await page.waitForFunction(() => document.getElementById('p2').matches(':popover-open'));
			await waitTicks();
			const stacked = await page.evaluate(() => ({
				p1Stacked: document.getElementById('p1').hasAttribute('data-ashlar-floating-stacked'),
				p2Stacked: document.getElementById('p2').hasAttribute('data-ashlar-floating-stacked'),
				p1Bg: getComputedStyle(document.getElementById('p1'), '::backdrop').backgroundColor,
				p2Bg: getComputedStyle(document.getElementById('p2'), '::backdrop').backgroundColor
			}));
			assert.equal(stacked.p1Stacked, false, `${bundle.name}: base popover stays unstacked`);
			assert.equal(stacked.p2Stacked, true, `${bundle.name}: second popover gets data-ashlar-floating-stacked`);
			assert.notEqual(stacked.p1Bg, 'rgba(0, 0, 0, 0)', `${bundle.name}: base popover keeps single scrim`);
			assert.equal(stacked.p2Bg, 'rgba(0, 0, 0, 0)', `${bundle.name}: stacked popover backdrop is transparent`);

			// Close first simultaneous popover -> second promotes and regains single scrim
			await page.evaluate(() => document.getElementById('p1').setAttribute('data-ashlar-popover', 'closed'));
			await waitTicks();
			await page.evaluate(() => {
				document.getElementById('p1').setAttribute('data-ashlar-popover', 'open');
				document.getElementById('p2').setAttribute('data-ashlar-popover', 'open');
			});
			await waitTicks();
			await page.evaluate(() => document.getElementById('p1').setAttribute('data-ashlar-popover', 'closed'));
			await waitTicks();
			const promoted = await page.evaluate(() => ({
				p2Open: document.getElementById('p2').matches(':popover-open'),
				p2Stacked: document.getElementById('p2').hasAttribute('data-ashlar-floating-stacked'),
				p2Bg: getComputedStyle(document.getElementById('p2'), '::backdrop').backgroundColor
			}));
			assert.equal(promoted.p2Open, true, `${bundle.name}: independent P2 stays open when P1 closes`);
			assert.equal(promoted.p2Stacked, false, `${bundle.name}: P2 promoted to base overlay`);
			assert.notEqual(promoted.p2Bg, 'rgba(0, 0, 0, 0)', `${bundle.name}: promoted P2 regains subtle scrim`);

			// Non-modal dialog.show() does NOT suppress popover scrim
			await page.evaluate(() => document.getElementById('non-modal-dlg').show());
			await waitTicks();
			const withNonModal = await page.evaluate(() => getComputedStyle(document.getElementById('p2'), '::backdrop').backgroundColor);
			assert.notEqual(withNonModal, 'rgba(0, 0, 0, 0)', `${bundle.name}: non-modal dialog.show() must not suppress popover scrim`);
			await page.evaluate(() => document.getElementById('non-modal-dlg').close());

			// Modal dialog.showModal() suppresses BOTH body-level and inside-modal popover scrims
			await page.evaluate(() => {
				document.getElementById('modal-dlg').setAttribute('data-ashlar-modal', 'open');
			});
			await waitTicks();
			await page.click('#trig-in-modal');
			await page.waitForFunction(() => document.getElementById('pop-in-modal').matches(':popover-open'));
			await waitTicks();
			const withModal = await page.evaluate(() => ({
				bodyPopBg: getComputedStyle(document.getElementById('p2'), '::backdrop').backgroundColor,
				inModalBg: getComputedStyle(document.getElementById('pop-in-modal'), '::backdrop').backgroundColor
			}));
			assert.equal(withModal.bodyPopBg, 'rgba(0, 0, 0, 0)', `${bundle.name}: modal suppresses body popover backdrop`);
			assert.equal(withModal.inModalBg, 'rgba(0, 0, 0, 0)', `${bundle.name}: modal suppresses nested popover backdrop`);
		});
	}
});

test('nested overlays: Escape LIFO with modal<->popover, earlier-DOM modal, dropdown<->popover, and inner preventDefault', async (t) => {
	if (skipIfNoBrowser(t)) return;
	const bundle = cssBundles[0];

	await mountPage(bundle, `
		<!-- Modal dialogs authored EARLIER in DOM than background popover -->
		<dialog id="native-modal-early">
			<h2>Native Early Modal</h2>
		</dialog>
		<dialog id="modal-early" data-ashlar-modal>
			<h2>Early Modal</h2>
			<button type="button" id="trig-pop-in-modal" data-ashlar-popover-for="pop-in-modal">Open Pop in Modal</button>
			<div id="pop-in-modal" data-ashlar-popover><p>Pop in modal</p><button type="button">Ok</button></div>
		</dialog>

		<button type="button" id="trig-bg-pop" data-ashlar-popover-for="bg-pop">BG Pop</button>
		<div id="bg-pop" data-ashlar-popover>
			<input type="text" id="esc-swallow-input" aria-label="Swallow Escape">
			<div data-ashlar-dropdown id="dd-in-pop">
				<button type="button" id="dd-in-pop-trig" data-ashlar-toggle-for="dd-in-pop-menu">Inner Menu</button>
				<ul id="dd-in-pop-menu" data-ashlar-toggle class="dropdown">
					<li><button type="button" id="dd-item-1">One</button></li>
					<li><button type="button" id="dd-item-2">Two</button></li>
				</ul>
			</div>
		</div>

		<!-- Dropdown containing trigger for a popover -->
		<div data-ashlar-dropdown id="dd-outer">
			<button type="button" id="dd-outer-trig" data-ashlar-toggle-for="dd-outer-menu">Outer Menu</button>
			<ul id="dd-outer-menu" data-ashlar-toggle class="dropdown">
				<li><button type="button" id="trig-pop-from-dd" data-ashlar-popover-for="pop-from-dd">Open Pop</button></li>
			</ul>
		</div>
		<div id="pop-from-dd" data-ashlar-popover><p>From dropdown</p><button type="button" id="pop-from-dd-btn">Inside</button></div>
	`);

	// 1. Inner keydown calling preventDefault() on Escape keeps popover open
	await page.click('#trig-bg-pop');
	await page.waitForFunction(() => document.getElementById('bg-pop').matches(':popover-open'));
	await page.evaluate(() => {
		window.__escSwallow = (e) => {
			if (e.key === 'Escape') e.preventDefault();
		};
		const input = document.getElementById('esc-swallow-input');
		input.addEventListener('keydown', window.__escSwallow);
		input.focus();
	});
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('bg-pop').matches(':popover-open')), true, 'preventDefault Escape must not close popover');
	await page.evaluate(() => {
		document.getElementById('esc-swallow-input').removeEventListener('keydown', window.__escSwallow);
		delete window.__escSwallow;
	});

	// 2. Popover open -> EARLIER-DOM native modal opens over it (bypassing ui-coordinator auto-close) -> Escape #1 closes modal, Escape #2 closes popover
	await page.evaluate(() => document.getElementById('native-modal-early').showModal());
	await waitTicks();
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('native-modal-early').open), false, 'Escape #1 closes earlier-DOM modal on top');
	assert.equal(await page.evaluate(() => document.getElementById('bg-pop').matches(':popover-open')), true, 'background popover stays open when modal closes');
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('bg-pop').matches(':popover-open')), false, 'Escape #2 closes background popover');

	// 2b. Opening data-ashlar-modal while ui-coordinator is active closes background popover automatically
	await page.click('#trig-bg-pop');
	await page.waitForFunction(() => document.getElementById('bg-pop').matches(':popover-open'));
	await page.evaluate(() => document.getElementById('modal-early').setAttribute('data-ashlar-modal', 'open'));
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('modal-early').open), true, 'data-ashlar-modal opens');
	assert.equal(await page.evaluate(() => document.getElementById('bg-pop').matches(':popover-open')), false, 'ui-coordinator closes background popover when modal opens');
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('modal-early').open), false, 'Escape closes modal');

	// 3. Modal open -> Popover opened inside modal -> Escape #1 closes popover only, Escape #2 closes modal
	await page.evaluate(() => document.getElementById('modal-early').setAttribute('data-ashlar-modal', 'open'));
	await waitTicks();
	await page.click('#trig-pop-in-modal');
	await page.waitForFunction(() => document.getElementById('pop-in-modal').matches(':popover-open'));
	await waitTicks();
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-in-modal').matches(':popover-open')), false, 'Escape #1 closes popover inside modal');
	assert.equal(await page.evaluate(() => document.getElementById('modal-early').open), true, 'modal stays open after Escape #1');
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('modal-early').open), false, 'Escape #2 closes modal');

	// 4. Dropdown inside Popover -> Escape #1 closes dropdown (even when focus moved to popover), Escape #2 closes popover
	await page.click('#trig-bg-pop');
	await page.waitForFunction(() => document.getElementById('bg-pop').matches(':popover-open'));
	await page.click('#dd-in-pop-trig');
	await page.waitForFunction(() => document.getElementById('dd-in-pop-menu').matches(':popover-open'));
	await waitTicks();
	await page.evaluate(() => document.getElementById('esc-swallow-input').blur());
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('dd-in-pop-menu').matches(':popover-open')), false, 'Escape #1 closes nested dropdown');
	assert.equal(await page.evaluate(() => document.getElementById('bg-pop').matches(':popover-open')), true, 'parent popover remains open');
	assert.equal(await page.evaluate(() => document.activeElement.id), 'dd-in-pop-trig');
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('bg-pop').matches(':popover-open')), false, 'Escape #2 closes parent popover');

	// 5. Popover opened from Dropdown -> Escape #1 closes popover even if focus is back inside dropdown; Escape #2 closes dropdown
	await page.click('#dd-outer-trig');
	await page.waitForFunction(() => document.getElementById('dd-outer-menu').matches(':popover-open'));
	await page.click('#trig-pop-from-dd');
	await page.waitForFunction(() => document.getElementById('pop-from-dd').matches(':popover-open'));
	await waitTicks();
	await page.evaluate(() => document.getElementById('trig-pop-from-dd').focus());
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-from-dd').matches(':popover-open')), false, 'Escape #1 closes child popover even when focus is inside parent dropdown');
	assert.equal(await page.evaluate(() => document.getElementById('dd-outer-menu').matches(':popover-open')), true, 'parent dropdown stays open');
	assert.equal(await page.evaluate(() => document.activeElement.id), 'trig-pop-from-dd');
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('dd-outer-menu').matches(':popover-open')), false, 'Escape #2 closes dropdown');
	assert.equal(await page.evaluate(() => document.activeElement.id), 'dd-outer-trig');
});

test('focus policy, canceled before-close reason reset, and native hidePopover() sync', async (t) => {
	if (skipIfNoBrowser(t)) return;
	const bundle = cssBundles[0];

	await mountPage(bundle, `
		<button type="button" id="trig-focus" data-ashlar-popover-for="pop-focus">Open Focus Pop</button>
		<input type="text" id="outside-input" aria-label="Outside input">
		<div id="pop-focus" data-ashlar-popover>
			<button type="button" id="inside-cancel">Cancel</button>
		</div>

		<div data-ashlar-dropdown id="dd-sync">
			<button type="button" id="dd-sync-trig" data-ashlar-toggle-for="dd-sync-menu">Menu</button>
			<ul id="dd-sync-menu" data-ashlar-toggle class="dropdown">
				<li><button type="button" id="dd-sync-item">Item</button></li>
			</ul>
		</div>
	`);

	// Outside click on focusable input must NOT yank focus back to trigger
	await page.click('#trig-focus');
	await page.waitForFunction(() => document.getElementById('pop-focus').matches(':popover-open'));
	await waitTicks();
	await page.click('#outside-input');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-focus').matches(':popover-open')), false);
	assert.equal(await page.evaluate(() => document.activeElement.id), 'outside-input', 'outside click keeps focus on clicked input');

	// Canceled before-close on outside click must not leak _dismissReason = "outside"
	await page.click('#trig-focus');
	await page.waitForFunction(() => document.getElementById('pop-focus').matches(':popover-open'));
	await waitTicks();
	await page.evaluate(() => {
		const el = document.getElementById('pop-focus');
		const blocker = (e) => e.preventDefault();
		el.addEventListener('ashlar-popover:before-close', blocker, { once: true });
	});
	await page.click('#outside-input');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-focus').matches(':popover-open')), true, 'canceled before-close kept popover open');
	await page.keyboard.press('Escape');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.getElementById('pop-focus').matches(':popover-open')), false);
	assert.equal(await page.evaluate(() => document.activeElement.id), 'trig-focus', 'subsequent Escape still restores focus to trigger');

	// Programmatic close from inside button restores focus to trigger
	await page.click('#trig-focus');
	await page.waitForFunction(() => document.getElementById('pop-focus').matches(':popover-open'));
	await page.evaluate(() => {
		document.getElementById('inside-cancel').addEventListener('click', () => {
			document.getElementById('pop-focus').ashlarPopover.close();
		}, { once: true });
	});
	await page.click('#inside-cancel');
	await waitTicks();
	assert.equal(await page.evaluate(() => document.activeElement.id), 'trig-focus', 'inside-button programmatic close restores focus to trigger');

	// Native hidePopover() sync on popover
	await page.click('#trig-focus');
	await page.waitForFunction(() => document.getElementById('pop-focus').matches(':popover-open'));
	await waitTicks();
	await page.evaluate(() => document.getElementById('pop-focus').hidePopover());
	await waitTicks();
	assert.deepEqual(await page.evaluate(() => ({
		attr: document.getElementById('pop-focus').getAttribute('data-ashlar-popover'),
		expanded: document.getElementById('trig-focus').getAttribute('aria-expanded'),
		stacked: document.getElementById('pop-focus').hasAttribute('data-ashlar-floating-stacked')
	})), { attr: 'closed', expanded: 'false', stacked: false }, 'native hidePopover() syncs popover state');

	// Native hidePopover() sync on dropdown
	await page.click('#dd-sync-trig');
	await page.waitForFunction(() => document.getElementById('dd-sync-menu').matches(':popover-open'));
	await waitTicks();
	await page.evaluate(() => document.getElementById('dd-sync-menu').hidePopover());
	await waitTicks();
	assert.deepEqual(await page.evaluate(() => ({
		toggle: document.getElementById('dd-sync-menu').getAttribute('data-ashlar-toggle'),
		expanded: document.getElementById('dd-sync-trig').getAttribute('aria-expanded'),
		stacked: document.getElementById('dd-sync-menu').hasAttribute('data-ashlar-floating-stacked')
	})), { toggle: 'close', expanded: 'false', stacked: false }, 'native hidePopover() syncs dropdown state');
});
