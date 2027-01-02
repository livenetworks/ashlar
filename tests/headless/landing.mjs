import { run, assert } from './_harness.mjs';

// demo/landing/index.html — Unified Presentation, Corporate & Motion Showcase (v3.0.0).
// Mounted by dist/ashlar.iife.js: ashlar-popover, ashlar-accordion, ashlar-toggle, ashlar-typewriter,
// ashlar-marquee, ashlar-reveal, ashlar-count, ashlar-scrollspy, ashlar-scroll, ashlar-date,
// ashlar-modal, ashlar-form, ashlar-obfuscator.
//
// URL: http://localhost/ln-ashlar/demo/... answers 302 for this page and its assets, so the page
// is loaded from the vhost whose docroot is demo/: http://ln-ashlar.test/ (the real deploy layout).
// Icons come from the Tabler CDN at runtime (icon.js), so icon rendering is not asserted.

const PAGE_URL = new URL('http://ln-ashlar.test/landing/index.html').href;

// [source] _theme.scss: --brand-primary per preset in dark polarity (page root is data-ashlar-mode="dark").
const BRAND_DARK = {
	ocean: '190 80% 46%',
	sunset: '10 80% 69%',
	midnight: '265 70% 75%',
	glass: '218 95% 71%',
	aurora: '158 80% 55%',
	violet: '255 85% 72%',
	cyber: '198 95% 58%'
};
const BRAND_OCEAN_LIGHT = '190 80% 24%';

run('demo/landing/index.html', async ({ page }) => {

	const failures = [];

	async function section(title, fn) {
		console.log(`\n--- ${title} ---`);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
		}
	}

	const rootAttr = name => page.evaluate(n => document.documentElement.getAttribute(n), name);
	const brandOf = selector => page.evaluate(s => getComputedStyle(document.querySelector(s)).getPropertyValue('--brand-primary').trim(), selector);
	const count = selector => page.evaluate(s => document.querySelectorAll(s).length, selector);
	const popoverOpen = () => page.evaluate(() => document.getElementById('landing-theme-popover').ashlarPopover.isOpen);

	async function openPopover() {
		if (await popoverOpen()) return;
		await page.click('#landing-theme-trigger');
		await page.waitForFunction(() => document.getElementById('landing-theme-popover').ashlarPopover.isOpen, { timeout: 5000 });
	}

	const panels = () => page.evaluate(() => [1, 2, 3].map(n => document.getElementById(`faq-panel-${n}`).getAttribute('data-ashlar-toggle')));
	const expanded = () => page.evaluate(() => [1, 2, 3].map(n => document.querySelector(`[data-ashlar-toggle-for="faq-panel-${n}"]`).getAttribute('aria-expanded')));

	async function waitPanels(expected) {
		await page.waitForFunction(exp => [1, 2, 3].every((n, i) =>
			document.getElementById(`faq-panel-${n}`).getAttribute('data-ashlar-toggle') === exp[i]), { timeout: 5000 }, expected);
	}

	await section('Load and mount', async () => {
		const loaded = [];
		page.on('response', r => loaded.push(r));
		const res = await page.goto(PAGE_URL, { waitUntil: 'load' });
		assert(res.status() === 200, `page responds 200 at ${PAGE_URL}`);
		assert((await page.title()) === 'Ashlar — Presentation, Corporate & Motion Showcase', 'document title matches source');
		for (const tail of ['/dist/ashlar.iife.js', '/dist/ashlar-landing.css', '/dist/ashlar-dev.css', '/landing/landing.css']) {
			assert(loaded.some(r => r.url().endsWith(tail) && r.status() === 200), `${tail} loaded with 200`);
		}
		await page.waitForFunction(() => {
			const pop = document.getElementById('landing-theme-popover');
			const acc = document.getElementById('faq-accordion');
			const counts = Array.from(document.querySelectorAll('[data-ashlar-count]'));
			const panelEls = Array.from(document.querySelectorAll('section[id^="faq-panel-"]'));
			return pop && pop.ashlarPopover && acc && acc.ashlarAccordion
				&& counts.length === 4 && counts.every(c => c.ashlarCount)
				&& panelEls.length === 3 && panelEls.every(p => p.ashlarToggle);
		}, { timeout: 10000 });
		assert(true, 'ashlar-popover, ashlar-accordion, 4x ashlar-count, 3x ashlar-toggle panels mounted');
		assert(await rootAttr('data-ashlar-mode') === 'dark' && await rootAttr('data-ashlar-theme') === 'ocean' && await rootAttr('data-ashlar-skin') === 'default',
			'<html> starts data-ashlar-mode=dark data-ashlar-theme=ocean data-ashlar-skin=default');
	});

	await section('Structure', async () => {
		const sections = await page.evaluate(() => Array.from(document.querySelectorAll('main > section')).map(s => s.id));
		assert(sections.join() === 'hero,about,bento,capabilities,metrics,timeline,insights,leadership,pricing,faq', `main sections in order, got ${sections.join()}`);
		assert(await count('ul.nav-menu > li') === 8, '8 nav menu links');
		assert(await count('#bento-id-showcase > article') === 4, '4 semantic-ID bento cards');
		assert(await count('#features-list > li') === 6, '6 capability items');
		assert(await count('#stats-list > li') === 4, '4 metrics');
		assert(await count('#insights-grid > article') === 3, '3 insight articles');
		assert(await count('#pricing-list > li') === 3, '3 pricing plans');
		assert(await count('#testimonials ul.cards-grid > li') === 3, '3 testimonials');
		assert(await count('#faq-accordion > li') === 3, '3 FAQ items');
		assert(await count('.picker-grid [data-set-theme]') === 7 && await count('.picker-grid [data-set-skin]') === 4, 'popover lists 7 themes and 4 skins');
	});

	await section('Decorators: typewriter, marquee, reveal, count, date, obfuscator', async () => {
		assert(await count('#hero-typewriter[data-ashlar-typewriter]') === 1, 'hero typewriter mounted');
		assert(await count('#marquee-track[data-ashlar-marquee]') === 1, 'marquee track mounted');
		assert(await count('[data-ashlar-reveal]') >= 4, 'reveal items present');
		assert(await count('#insights-grid time[data-ashlar-date]') === 3, '3 insight dates formatted');
		assert(await count('footer a[data-ashlar-obfuscator]') === 2, 'footer obfuscator contact links present');
	});

	await section('FAQ accordion (ashlar-accordion + ashlar-toggle)', async () => {
		assert((await panels()).join() === 'open,close,close', 'initial panels: 1 open, 2-3 closed [source markup]');
		await page.click('[data-ashlar-toggle-for="faq-panel-2"]');
		await waitPanels(['close', 'open', 'close']);
		assert((await panels()).join() === 'close,open,close', 'opening panel 2 closes panel 1 (accordion single-open)');
		assert((await expanded()).join() === 'false,true,false', 'triggers aria-expanded follow the panel state');
		await page.click('[data-ashlar-toggle-for="faq-panel-3"]');
		await waitPanels(['close', 'close', 'open']);
		assert((await panels()).join() === 'close,close,open', 'opening panel 3 closes panel 2');
		await page.click('[data-ashlar-toggle-for="faq-panel-3"]');
		await waitPanels(['close', 'close', 'close']);
		assert((await panels()).join() === 'close,close,close', 'default toggle action closes the open panel again');
	});

	await section('Brand token on <html> (ocean + dark)', async () => {
		const brand = await brandOf('html');
		assert(brand === BRAND_DARK.ocean, `ocean/dark --brand-primary ${BRAND_DARK.ocean} [source _theme.scss], got ${brand}`);
	});

	await section('Theme popover and presets', async () => {
		await page.click('#landing-theme-trigger');
		await page.waitForFunction(() => document.getElementById('landing-theme-popover').ashlarPopover.isOpen, { timeout: 5000 });
		assert(await page.evaluate(() => document.getElementById('landing-theme-popover').matches(':popover-open')), 'trigger opens the popover into the top layer');

		for (const theme of ['sunset', 'midnight', 'glass', 'aurora', 'violet', 'cyber', 'ocean']) {
			await openPopover();
			await page.click(`[data-set-theme="${theme}"]`);
			await page.waitForFunction(t => document.documentElement.getAttribute('data-ashlar-theme') === t, { timeout: 5000 }, theme);
			await page.waitForFunction(() => !document.getElementById('landing-theme-popover').ashlarPopover.isOpen, { timeout: 5000 });
			assert(await rootAttr('data-ashlar-theme') === theme, `data-ashlar-theme=${theme} applied to <html> and popover closes`);
			const brand = await brandOf('html');
			assert(brand === BRAND_DARK[theme], `${theme}/dark --brand-primary ${BRAND_DARK[theme]} [source], got ${brand}`);
		}

		for (const skin of ['soft', 'glass', 'outline', 'default']) {
			await openPopover();
			await page.click(`[data-set-skin="${skin}"]`);
			await page.waitForFunction(s => document.documentElement.getAttribute('data-ashlar-skin') === s, { timeout: 5000 }, skin);
			await page.waitForFunction(() => !document.getElementById('landing-theme-popover').ashlarPopover.isOpen, { timeout: 5000 });
			assert(await rootAttr('data-ashlar-skin') === skin, `data-ashlar-skin=${skin} applied and popover closes`);
		}
	});

	await section('Mode toggle', async () => {
		const icon = () => page.evaluate(() => document.querySelector('#mode-icon use').getAttribute('href'));
		await page.click('#btn-toggle-mode');
		await page.waitForFunction(() => document.documentElement.getAttribute('data-ashlar-mode') === 'light', { timeout: 5000 });
		assert(await icon() === '#ashlar-icon-moon', 'dark -> light: icon href #ashlar-icon-moon [source inline script]');
		await page.waitForFunction(b => getComputedStyle(document.documentElement).getPropertyValue('--brand-primary').trim() === b, { timeout: 5000 }, BRAND_OCEAN_LIGHT);
		assert(await brandOf('html') === BRAND_OCEAN_LIGHT, `ocean/light --brand-primary ${BRAND_OCEAN_LIGHT} [source _theme.scss]`);
		assert(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme) === 'light', 'light mode: color-scheme light');
		await page.click('#btn-toggle-mode');
		await page.waitForFunction(() => document.documentElement.getAttribute('data-ashlar-mode') === 'dark', { timeout: 5000 });
		assert(await icon() === '#ashlar-icon-sun', 'light -> dark: icon href #ashlar-icon-sun [source inline script]');
	});

	await section('Scoped violet island & Advisory modal', async () => {
		// [source] markup: .cta-island-card carries data-ashlar-mode="dark" data-ashlar-theme="violet"
		const sel = '.cta-island-card[data-ashlar-mode="dark"][data-ashlar-theme="violet"]';
		assert(await count(sel) === 1, 'one violet dark island present');
		assert(await rootAttr('data-ashlar-theme') === 'ocean', 'root theme is ocean again after the preset loop');
		const island = await brandOf(sel);
		const root = await brandOf('html');
		assert(island === BRAND_DARK.violet, `island --brand-primary ${BRAND_DARK.violet} [source], got ${island}`);
		assert(root === BRAND_DARK.ocean && island !== root, 'island rebinds brand without changing the root brand');
		assert(await count('#modal-advisory[data-ashlar-modal]') === 1, 'advisory modal mounted');
	});

	await section('Links and assets resolve (HTTP 200 fetched from the page)', async () => {
		const hashes = [...new Set(await page.evaluate(() => Array.from(document.querySelectorAll('a[href^="#"]'))
			.map(a => a.getAttribute('href')).filter(h => h.length > 1)))];
		for (const h of hashes) {
			assert(await page.evaluate(id => !!document.getElementById(id), h.slice(1)), `anchor ${h} has a target element`);
		}
		const urls = await page.evaluate(() => {
			const set = new Set();
			// Same-site links only: mailto:, tel: and external hosts are not requested.
			document.querySelectorAll('a[href]:not([href^="#"])').forEach(a => { if (a.origin === location.origin) set.add(a.href); });
			document.querySelectorAll('img[src]:not([src^="data:"])').forEach(i => set.add(i.src));
			document.querySelectorAll('link[href]:not([rel="preconnect"])').forEach(l => {
				if (l.href.startsWith(location.origin)) set.add(l.href);
			});
			return [...set];
		});
		assert(urls.length >= 10, `collected ${urls.length} same-origin URLs`);
		const bad = [];
		for (const url of urls) {
			const status = await page.evaluate(u => fetch(u).then(r => r.status).catch(() => 0), url);
			if (status !== 200) bad.push(`${url} -> ${status}`);
		}
		assert(bad.length === 0, `all ${urls.length} URLs answer 200; failing: ${bad.join(', ') || 'none'}`);
	});

	if (failures.length) {
		throw new Error(`${failures.length} section(s) failed:\n  - ${failures.join('\n  - ')}`);
	}
});
