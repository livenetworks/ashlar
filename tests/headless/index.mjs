import { run, assert, BASE_URL } from './_harness.mjs';

// demo/admin/index.html is NOT a static link index. It is the admin shell (sidebar nav with
// NAV_LINK_COUNT links, header with appearance/density pickers, toast host) wrapped around a live
// "Dashboard" page: welcome, stat cards, a tabbed register, a quick order form and a timeline.
//
// Every fact below is read from demo/admin/index.html (compiled from src/shell.html +
// src/pages/index.html), the inline <script> blocks at the bottom of it (mode / skin /
// theme / density / sidebar pickers) and the components themselves (ashlar-toggle, ashlar-nav, ashlar-search,
// ashlar-persist, ashlar-popover, ashlar-tabs, ashlar-number, ashlar-form, ashlar-toast).

const PAGE_URL = BASE_URL + 'index.html';
const NAV_LINK_COUNT = 74; // Dashboard, Getting started + 19 CSS Components + 53 JS Components
const NAV_SEARCH_KEY = 'ashlar:demo-nav:data-ashlar-search'; // ashlar:{data-ashlar-persist -> id demo-nav}:{attr}

const NAV_INPUT = 'input[data-ashlar-search-for="demo-nav"]';
const NAV_CLEAR = 'search button[data-ashlar-search-clear]';

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

run('demo/admin/index.html', async ({ page }) => {

	let failures = 0;

	function section(title) {
		console.log(`\n--- ${title} ---`);
	}

	// Each section is isolated so one failing section does not hide the others.
	async function guarded(title, fn) {
		section(title);
		try {
			await fn();
		} catch (err) {
			failures++;
			console.error(`  section failed: ${err.message}`);
		}
	}

	// Waits until every component this page uses has an instance on its element.
	async function ready() {
		await page.waitForFunction(() => {
			const nav = document.getElementById('demo-nav');
			if (!nav || !nav.ashlarNav || !nav.ashlarSearch) return false;
			const input = document.querySelector('input[data-ashlar-search-for="demo-nav"]');
			if (!input || !input.ashlarSearchControl) return false;
			const sidebar = document.getElementById('demo-sidebar');
			if (!sidebar || !sidebar.ashlarToggle) return false;
			if (!document.getElementById('demo-theme-picker').ashlarPopover) return false;
			if (!document.getElementById('demo-density-picker').ashlarPopover) return false;
			if (!document.getElementById('register').ashlarTabs || !document.getElementById('quick-order-form').ashlarForm) return false;
			return Array.from(document.querySelectorAll('#dashboard-stats [data-ashlar-number]')).every(el => el.ashlarNumber);
		}, { timeout: 10000 });
	}

	// Fresh, state-free page: pickers and the nav search persist to localStorage.
	// Storage is cleared on the open page, then a reload gives the clean state.
	let firstLoad = true;
	async function load() {
		if (firstLoad) {
			firstLoad = false;
			await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded' });
		}
		await page.evaluate(() => localStorage.clear());
		await page.reload({ waitUntil: 'domcontentloaded' });
		await ready();
	}

	const attr = (selector, name) => page.evaluate((s, n) => document.querySelector(s).getAttribute(n), selector, name);
	const rootAttr = name => page.evaluate(n => document.documentElement.getAttribute(n), name);
	const stored = key => page.evaluate(k => localStorage.getItem(k), key);

	// ─── Popover helpers (appearance + density pickers) ────────

	async function openPicker(triggerId, pickerId) {
		await page.click('#' + triggerId);
		await page.waitForFunction(id => document.getElementById(id).getAttribute('data-ashlar-popover') === 'open'
			&& document.getElementById(id).matches(':popover-open'), { timeout: 5000 }, pickerId);
	}

	async function waitPickerClosed(pickerId) {
		await page.waitForFunction(id => document.getElementById(id).getAttribute('data-ashlar-popover') !== 'open'
			&& !document.getElementById(id).matches(':popover-open'), { timeout: 5000 }, pickerId);
	}

	// Real click on an option button inside an open picker; the page script closes the picker.
	async function pick(triggerId, pickerId, optionSelector) {
		await openPicker(triggerId, pickerId);
		await page.click(optionSelector);
		await waitPickerClosed(pickerId);
	}

	const currentOf = selector => page.evaluate(s => Array.from(document.querySelectorAll(s))
		.filter(b => b.getAttribute('aria-current') === 'true')
		.map(b => b.textContent.trim()), selector);

	// ─── Nav search helpers ────────────────────────────────────

	const navState = () => page.evaluate(() => {
		const items = Array.from(document.querySelectorAll('#demo-nav li'));
		return {
			total: items.length,
			visible: items.filter(li => getComputedStyle(li).display !== 'none').map(li => li.textContent.trim()),
			hiddenAttr: items.filter(li => li.getAttribute('data-ashlar-search-hide') === 'true').length,
			input: document.querySelector('input[data-ashlar-search-for="demo-nav"]').value,
			attr: document.getElementById('demo-nav').getAttribute('data-ashlar-search')
		};
	});

	async function expectNavVisible(expected, label) {
		await page.waitForFunction(exp => {
			const vis = Array.from(document.querySelectorAll('#demo-nav li'))
				.filter(li => getComputedStyle(li).display !== 'none').map(li => li.textContent.trim());
			return vis.length === exp.length && vis.every((t, i) => t === exp[i]);
		}, { timeout: 5000 }, expected).catch(() => {});
		const s = await navState();
		assert(same(s.visible, expected), `${label}: expected [${expected.join(' | ')}], got ${s.visible.length} visible`);
	}

	async function typeNav(term) {
		await page.focus(NAV_INPUT);
		await page.keyboard.type(term);
	}

	// ─── Toast helpers ─────────────────────────────────────────

	const toasts = () => page.evaluate(() => Array.from(document.querySelectorAll('[data-ashlar-toast] [data-ashlar-toast-item]'))
		.map(li => ({
			cls: Array.from(li.classList).filter(c => c !== 'ashlar-enter' && c !== 'ashlar-out'),
			title: li.querySelector('.title').textContent.trim(),
			body: li.querySelector('.body').textContent.trim(),
			bodyItems: Array.from(li.querySelectorAll('.body li')).map(x => x.textContent.trim())
		})));

	async function expectToastCount(n) {
		await page.waitForFunction(count => document.querySelectorAll('[data-ashlar-toast] [data-ashlar-toast-item]').length === count,
			{ timeout: 5000 }, n);
	}

	// ═══ 0. Page loads, shell mounts ═════════════════════════

	await guarded('Page loads and the shell mounts', async () => {
		await load();
		assert(await page.title() === 'ashlar-gui — Dashboard', 'document title is "ashlar-gui — Dashboard"');
		assert(await page.evaluate(() => document.querySelector('.app-header h1').textContent.trim()) === 'Dashboard', 'header h1 is "Dashboard"');
		const mounted = await page.evaluate(() => ({
			nav: !!document.getElementById('demo-nav').ashlarNav,
			search: !!document.getElementById('demo-nav').ashlarSearch,
			sidebar: !!document.getElementById('demo-sidebar').ashlarToggle,
			popovers: !!document.getElementById('demo-theme-picker').ashlarPopover && !!document.getElementById('demo-density-picker').ashlarPopover,
			links: document.querySelectorAll('#demo-nav a').length,
			active: Array.from(document.querySelectorAll('#demo-nav a.active')).map(a => a.getAttribute('href')),
			current: Array.from(document.querySelectorAll('#demo-nav a[aria-current="page"]')).map(a => a.getAttribute('href'))
		}));
		assert(mounted.nav && mounted.search && mounted.sidebar && mounted.popovers, 'ashlar-nav, ashlar-search, ashlar-toggle (sidebar) and both ashlar-popover pickers are mounted');
		assert(mounted.links === NAV_LINK_COUNT, `sidebar nav lists ${NAV_LINK_COUNT} links (got ${mounted.links})`);
		assert(same(mounted.active, ['index.html']) && same(mounted.current, ['index.html']),
			'ashlar-nav marks only the Dashboard link (index.html) as .active / aria-current="page"');
	});

	// ═══ 1. Every nav link points to an existing page ════════

	await guarded('Every nav href resolves to an existing demo page (HTTP 200)', async () => {
		await load();
		const results = await page.evaluate(async () => {
			const hrefs = Array.from(document.querySelectorAll('#demo-nav a')).map(a => a.getAttribute('href'));
			return Promise.all(hrefs.map(async href => {
				try {
					const res = await fetch(href, { method: 'GET' });
					return { href, status: res.status };
				} catch (err) {
					return { href, status: 'error: ' + err.message };
				}
			}));
		});
		assert(results.length === NAV_LINK_COUNT, `fetched ${NAV_LINK_COUNT} nav hrefs (got ${results.length})`);
		assert(new Set(results.map(r => r.href)).size === NAV_LINK_COUNT, 'all nav hrefs are unique');
		const bad = results.filter(r => r.status !== 200);
		assert(bad.length === 0, `all nav hrefs answer 200; non-200: ${bad.map(r => r.href + '=' + r.status).join(', ') || 'none'}`);
	});

	// ═══ 2. Sidebar toggle ═══════════════════════════════════

	await guarded('Sidebar toggle (ashlar-toggle on #demo-sidebar)', async () => {
		await load();
		const state = () => page.evaluate(() => {
			const el = document.getElementById('demo-sidebar');
			return {
				attr: el.getAttribute('data-ashlar-toggle'),
				open: el.classList.contains('open'),
				expanded: Array.from(document.querySelectorAll('[data-ashlar-toggle-for="demo-sidebar"]')).map(b => b.getAttribute('aria-expanded'))
			};
		});
		let s = await state();
		assert(s.attr === 'open' && s.open && same(s.expanded, ['true', 'true']), 'sidebar starts open (desktop), both triggers aria-expanded="true"');

		await page.evaluate(() => {
			window.__events = [];
			const el = document.getElementById('demo-sidebar');
			el.addEventListener('ashlar-toggle:close', () => window.__events.push('close'));
			el.addEventListener('ashlar-toggle:open', () => window.__events.push('open'));
		});
		await page.click('button[data-ashlar-toggle-action="close"][data-ashlar-toggle-for="demo-sidebar"]');
		await page.waitForFunction(() => document.getElementById('demo-sidebar').getAttribute('data-ashlar-toggle') === 'close', { timeout: 5000 });
		s = await state();
		assert(!s.open && same(s.expanded, ['false', 'false']), 'close action: .open removed, both triggers aria-expanded="false"');

		// .menu-toggle is the default (toggle) action; clicked via DOM because it is a mobile-only control.
		await page.evaluate(() => document.querySelector('button.menu-toggle[data-ashlar-toggle-for="demo-sidebar"]').click());
		await page.waitForFunction(() => document.getElementById('demo-sidebar').getAttribute('data-ashlar-toggle') === 'open', { timeout: 5000 });
		s = await state();
		assert(s.open && same(s.expanded, ['true', 'true']), 'menu toggle re-opens the sidebar');
		assert(same(await page.evaluate(() => window.__events), ['close', 'open']), 'ashlar-toggle:close then ashlar-toggle:open were dispatched');

		await page.evaluate(() => document.querySelector('button.menu-toggle[data-ashlar-toggle-for="demo-sidebar"]').click());
		await page.waitForFunction(() => document.getElementById('demo-sidebar').getAttribute('data-ashlar-toggle') === 'close', { timeout: 5000 });
		assert(true, 'menu toggle closes an open sidebar (toggle action)');
	});

	// ═══ 3. Appearance picker (mode / skin / theme) ══════════

	await guarded('Appearance picker: initial state', async () => {
		await load();
		assert(await rootAttr('data-ashlar-mode') === null && await rootAttr('data-ashlar-skin') === null && await rootAttr('data-ashlar-theme') === null,
			'no data-ashlar-mode / data-ashlar-skin / data-ashlar-theme on <html> without stored state');
		assert(same(await currentOf('[data-demo-mode]'), ['Light']), 'mode: "Light" is aria-current (fallback "light")');
		assert(same(await currentOf('[data-demo-skin]'), ['Solid']), 'skin: "Solid" is aria-current (fallback "default")');
		assert(same(await currentOf('[data-demo-theme]'), ['Default']), 'theme: "Default" is aria-current (fallback "default")');
		await openPicker('demo-theme-trigger', 'demo-theme-picker');
		assert(await attr('#demo-theme-trigger', 'aria-expanded') === 'true', 'theme trigger aria-expanded="true" while open');
		await page.keyboard.press('Escape');
		await waitPickerClosed('demo-theme-picker');
		assert(await attr('#demo-theme-trigger', 'aria-expanded') === 'false', 'Escape closes the picker, aria-expanded="false"');
	});

	await guarded('Appearance picker: mode', async () => {
		await load();
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-mode="dark"]');
		assert(await rootAttr('data-ashlar-mode') === 'dark', '<html data-ashlar-mode="dark">');
		assert(await stored('ashlar-demo-mode') === 'dark', 'localStorage "ashlar-demo-mode" = "dark"');
		assert(same(await currentOf('[data-demo-mode]'), ['Dark']), '"Dark" is aria-current');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-mode="light"]');
		assert(await rootAttr('data-ashlar-mode') === 'light' && await stored('ashlar-demo-mode') === 'light', 'switching back sets data-ashlar-mode="light" and stores it');
		assert(same(await currentOf('[data-demo-mode]'), ['Light']), '"Light" is aria-current again');
	});

	await guarded('Appearance picker: skin', async () => {
		await load();
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-skin="outline"]');
		assert(await rootAttr('data-ashlar-skin') === 'outline' && await stored('ashlar-demo-skin') === 'outline', 'Outline: data-ashlar-skin="outline" and stored');
		assert(same(await currentOf('[data-demo-skin]'), ['Outline']), '"Outline" is aria-current');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-skin="hairline"]');
		assert(await rootAttr('data-ashlar-skin') === 'hairline', 'Hairline: data-ashlar-skin="hairline"');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-skin="enterprise-edge"]');
		assert(await rootAttr('data-ashlar-skin') === 'enterprise-edge', 'Enterprise Edge: data-ashlar-skin="enterprise-edge"');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-skin="glass"]');
		assert(await rootAttr('data-ashlar-skin') === 'glass', 'Glass: data-ashlar-skin="glass"');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-skin="default"]');
		assert(await rootAttr('data-ashlar-skin') === null && await stored('ashlar-demo-skin') === null, 'Solid ("default") removes data-ashlar-skin and the stored key');
		assert(same(await currentOf('[data-demo-skin]'), ['Solid']), '"Solid" is aria-current again');
	});

	await guarded('Appearance picker: theme', async () => {
		await load();
		for (const name of ['ocean', 'sunset', 'midnight', 'glass', 'aurora', 'violet', 'cyber']) {
			await pick('demo-theme-trigger', 'demo-theme-picker', `button[data-demo-theme="${name}"]`);
			assert(await rootAttr('data-ashlar-theme') === name && await stored('ashlar-demo-theme') === name, `theme "${name}": data-ashlar-theme set and stored`);
		}
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-theme="default"]');
		assert(await rootAttr('data-ashlar-theme') === null && await stored('ashlar-demo-theme') === null, 'Default removes data-ashlar-theme and the stored key');
		assert(same(await currentOf('[data-demo-theme]'), ['Default']), '"Default" is aria-current again');
	});

	await guarded('Appearance picker: state survives a reload (pre-paint bootstrap)', async () => {
		await load();
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-mode="dark"]');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-skin="outline"]');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-theme="ocean"]');
		await page.reload({ waitUntil: 'domcontentloaded' });
		await ready();
		assert(await rootAttr('data-ashlar-mode') === 'dark' && await rootAttr('data-ashlar-skin') === 'outline' && await rootAttr('data-ashlar-theme') === 'ocean',
			'after reload <html> carries data-ashlar-mode="dark" data-ashlar-skin="outline" data-ashlar-theme="ocean"');
		assert(same(await currentOf('[data-demo-mode]'), ['Dark']) && same(await currentOf('[data-demo-skin]'), ['Outline'])
			&& same(await currentOf('[data-demo-theme]'), ['Ocean']), 'the matching option buttons are aria-current');
	});

	// ═══ 4. Density picker ═══════════════════════════════════

	await guarded('Density picker', async () => {
		await load();
		assert(await rootAttr('data-ashlar-density') === null, 'no data-ashlar-density on <html> without stored state');
		assert(same(await currentOf('[data-demo-density]'), ['Comfortable']), '"Comfortable" is aria-current (fallback "comfortable")');
		await pick('demo-density-trigger', 'demo-density-picker', 'button[data-demo-density="spacious"]');
		assert(await rootAttr('data-ashlar-density') === 'spacious' && await stored('ashlar-demo-density') === 'spacious', 'Spacious: data-ashlar-density="spacious" and stored');
		assert(same(await currentOf('[data-demo-density]'), ['Spacious']), '"Spacious" is aria-current');
		await pick('demo-density-trigger', 'demo-density-picker', 'button[data-demo-density="comfortable"]');
		assert(await rootAttr('data-ashlar-density') === 'comfortable', 'Comfortable: data-ashlar-density="comfortable"');
		await page.reload({ waitUntil: 'domcontentloaded' });
		await ready();
		assert(await rootAttr('data-ashlar-density') === 'comfortable', 'density survives a reload');
		assert(same(await currentOf('[data-demo-density]'), ['Comfortable']), '"Comfortable" is aria-current after reload');
		await openPicker('demo-density-trigger', 'demo-density-picker');
		await page.keyboard.press('Escape');
		await waitPickerClosed('demo-density-picker');
		assert(await attr('#demo-density-trigger', 'aria-expanded') === 'false', 'Escape closes the density picker');
	});

	// ═══ 5. Menu search ══════════════════════════════════════

	await guarded('Menu search filters the nav items', async () => {
		await load();
		let s = await navState();
		assert(s.total === NAV_LINK_COUNT && s.visible.length === NAV_LINK_COUNT && s.hiddenAttr === 0, 'all nav items visible initially');

		await typeNav('websocket');
		await expectNavVisible(['WebSocket Connector'], 'search "websocket"');
		s = await navState();
		assert(s.hiddenAttr === NAV_LINK_COUNT - 1, `${NAV_LINK_COUNT - 1} items carry data-ashlar-search-hide="true"`);
		assert(s.attr === 'websocket', 'nav data-ashlar-search holds the typed term');

		await page.click(NAV_CLEAR);
		await expectNavVisible(await page.evaluate(() => Array.from(document.querySelectorAll('#demo-nav li')).map(li => li.textContent.trim())), 'clear button restores every item');
		s = await navState();
		assert(s.input === '' && s.attr === '' && s.hiddenAttr === 0, 'input value, data-ashlar-search and hide attributes are all cleared');
		assert(await page.evaluate(() => document.activeElement === document.querySelector('input[data-ashlar-search-for="demo-nav"]')), 'clear button focuses the search input');

		await typeNav('WEBSOCKET');
		await expectNavVisible(['WebSocket Connector'], 'search is case-insensitive');
		await page.click(NAV_CLEAR);
		await typeNav('store usecase');
		await expectNavVisible(['Store — Usecase'], 'two tokens are AND-ed ("store usecase")');
		await page.click(NAV_CLEAR);
		await typeNav('table');
		await expectNavVisible([
			'Tables', 'Sortable', 'Table 1: SSR Pre-Rendered', 'Table 2: Remote API Sync', 'Table 3: Injected JSON Seed',
			'Table — Advanced Filters', 'Table — Column Resize', 'Table — Column Visibility', 'Table — Full-Page Audit'
		], 'substring "table" matches Tables, Sortable and every Table page');
		await page.click(NAV_CLEAR);
		await typeNav('zzzz');
		await expectNavVisible([], 'no match hides every item');
	});

	await guarded('Menu search persists across a reload (data-ashlar-persist on #demo-nav)', async () => {
		await load();
		await typeNav('websocket');
		await expectNavVisible(['WebSocket Connector'], 'search "websocket"');
		const ok = await page.waitForFunction(k => localStorage.getItem(k) === 'websocket', { timeout: 5000 }, NAV_SEARCH_KEY)
			.then(() => true, () => false);
		assert(ok, `localStorage "${NAV_SEARCH_KEY}" holds "websocket"`);
		await page.reload({ waitUntil: 'domcontentloaded' });
		await ready();
		await expectNavVisible(['WebSocket Connector'], 'after reload the filter is re-applied');
		const s = await navState();
		assert(s.input === 'websocket' && s.attr === 'websocket', 'input value and data-ashlar-search are restored');
	});

	await guarded('Sidebar color (light / navy)', async () => {
		await load();
		assert(same(await currentOf('[data-demo-sidebar]'), ['Light']), 'sidebar: "Light" is aria-current initially');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-sidebar="navy"]');
		assert(await attr('#demo-sidebar', 'data-ashlar-mode') === 'dark' && await attr('#demo-sidebar', 'data-ashlar-theme') === 'navy',
			'Navy: sidebar gets data-ashlar-mode="dark" data-ashlar-theme="navy"');
		assert(await rootAttr('data-ashlar-theme') === null, '<html> keeps no theme');
		await pick('demo-theme-trigger', 'demo-theme-picker', 'button[data-demo-sidebar="light"]');
		assert(await attr('#demo-sidebar', 'data-ashlar-mode') === null && await attr('#demo-sidebar', 'data-ashlar-theme') === null, 'Light removes both attributes');
	});

	// ═══ 6. Welcome ══════════════════════════════════════════

	await guarded('Welcome: greeting and primary actions', async () => {
		await load();
		const w = await page.evaluate(() => {
			const s = document.getElementById('dashboard-welcome');
			return {
				label: document.getElementById(s.getAttribute('aria-labelledby')).textContent.trim(),
				actions: Array.from(s.querySelectorAll('ul button')).map(b => b.textContent.trim() + ':' + b.type)
			};
		});
		assert(w.label === 'Good morning, Ana', 'section is labelled by its greeting');
		assert(same(w.actions, ['Export report:button', 'New request:button']), `two actions: Export report, New request (got ${w.actions.join(', ')})`);
	});

	// ═══ 7. Key figures ══════════════════════════════════════

	await guarded('Key figures: four stat cards', async () => {
		await load();
		const cards = await page.evaluate(() => Array.from(document.querySelectorAll('#dashboard-stats > ul > li > [data-ashlar-stat-card]')).map(c => ({
			tone: c.className,
			label: c.querySelector('[data-ashlar-stat-label]').textContent.trim(),
			value: c.querySelector('[data-ashlar-stat-value]').textContent.trim(),
			number: !!c.querySelector('[data-ashlar-stat-value]').ashlarNumber,
			trend: c.querySelector('[data-ashlar-stat-trend]').getAttribute('data-ashlar-stat-trend'),
			visible: c.checkVisibility()
		})));
		const expected = [
			['', 'Employees', '548', 'up'],
			['success', 'Network devices', '142', 'neutral'],
			['warning', 'Field orders', '24', 'neutral'],
			['info', 'Leave requests', '11', 'neutral']
		];
		assert(cards.length === expected.length, `${expected.length} stat cards (got ${cards.length})`);
		expected.forEach(([tone, label, value, trend], i) => {
			const c = cards[i];
			assert(c.visible && c.tone === tone && c.label === label && c.value === value && c.trend === trend,
				`card ${i + 1}: ${label} ${value}, tone "${tone}", trend "${trend}"`);
		});
		assert(cards.every(c => c.number), 'every value has an ashlar-number instance');
	});

	// ═══ 8. Operations register ══════════════════════════════

	await guarded('Operations register: tabs switch panels (data-ashlar-tabs-default="devices")', async () => {
		await load();
		const tabState = () => page.evaluate(() => {
			const host = document.getElementById('register');
			return {
				active: host.getAttribute('data-ashlar-tabs-active'),
				selected: Array.from(host.querySelectorAll('[data-ashlar-tab]')).filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.getAttribute('data-ashlar-tab')),
				shown: Array.from(host.querySelectorAll('[data-ashlar-panel]')).filter(p => p.checkVisibility()).map(p => p.getAttribute('data-ashlar-panel')),
				rows: Array.from(host.querySelectorAll('[data-ashlar-panel] tbody tr')).filter(r => r.checkVisibility()).length
			};
		});
		let s = await tabState();
		assert(s.active === 'devices' && same(s.selected, ['devices']) && same(s.shown, ['devices']), 'devices is active and the only visible panel');
		assert(s.rows === 5, `devices panel lists 5 rows (got ${s.rows})`);
		for (const [key, rows] of [['orders', 3], ['devices', 5]]) {
			await page.click(`#register [data-ashlar-tab="${key}"]`);
			await page.waitForFunction(k => document.getElementById('register').getAttribute('data-ashlar-tabs-active') === k, { timeout: 5000 }, key);
			s = await tabState();
			assert(same(s.selected, [key]) && same(s.shown, [key]) && s.rows === rows,
				`tab "${key}": aria-selected and the visible panel are "${key}" only, ${rows} rows`);
		}
	});

	// ═══ 9. Quick field order ════════════════════════════════

	await guarded('Quick field order form', async () => {
		await load();
		const f = await page.evaluate(() => {
			const form = document.getElementById('quick-order-form');
			return {
				mounted: !!form.ashlarForm,
				labelled: Array.from(form.querySelectorAll('select, input')).every(el => el.labels.length === 1),
				data: Object.fromEntries(new FormData(form)),
				options: Array.from(form.querySelectorAll('select')).map(s => s.options.length),
				submit: form.querySelector('button[type="submit"]').textContent.trim()
			};
		});
		assert(f.mounted, 'ashlar-form instance exists');
		assert(f.labelled, 'every field has a label');
		assert(JSON.stringify(f.data) === JSON.stringify({ lead: 'Marko Petrovski', site: 'North substation', task: '' }), `initial values (got ${JSON.stringify(f.data)})`);
		assert(same(f.options, [3, 3]), 'crew lead and site offer 3 options each');
		assert(f.submit === 'Create order', 'submit button is "Create order"');
		await page.evaluate(() => document.getElementById('quick-order-form').ashlarForm.fill({ lead: 'Ivan Dimitrov', site: 'East substation', task: 'Inspect' }));
		const filled = await page.evaluate(() => Object.fromEntries(new FormData(document.getElementById('quick-order-form'))));
		assert(filled.lead === 'Ivan Dimitrov' && filled.site === 'East substation' && filled.task === 'Inspect', 'ashlarForm.fill sets all three fields');
	});

	// ═══ 10. Recent activity ═════════════════════════════════

	await guarded('Recent activity timeline', async () => {
		await load();
		const items = await page.evaluate(() => Array.from(document.querySelectorAll('#activity ol.timeline > li')).map(li => ({
			title: li.querySelector('h4').textContent.trim(),
			datetime: li.querySelector('time').getAttribute('datetime'),
			visible: li.checkVisibility()
		})));
		assert(same(items.map(i => i.title), ['R-East-07 went offline', 'FO-2026-112 started', 'Leave request approved']), 'three entries, newest first');
		assert(items.every(i => i.visible) && same(items.map(i => i.datetime), items.map(i => i.datetime).sort().reverse()), 'entries are visible and ordered by datetime');
	});

	// ═══ 11. Toast ══════════════════════════════════════════

	await guarded('Header "Test Toast" button', async () => {
		await load();
		await page.click('.header-actions > button:last-of-type');
		await expectToastCount(1);
		const t = await toasts();
		assert(t[0].title === 'Info' && t[0].body === 'This is a demo notification.' && t[0].cls.includes('info'), 'info toast "Info" / This is a demo notification.');
	});

	if (failures > 0) {
		throw new Error(`${failures} section(s) failed`);
	}
});
