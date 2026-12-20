import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function readFile(relPath) {
	return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

const THEME_BUNDLES = [
	'dist/ashlar.css',
	'dist/ashlar-theme.css',
	'demo/dist/ashlar-relaxed.css'
];

test('Cross-skin base CSS: .nav, .app-brand, .header-actions anchors, .meta-grid, nested tabs, and View Transitions ship in all theme bundles', () => {
	for (const file of THEME_BUNDLES) {
		const css = readFile(file);

		// 1. Navigation: .nav & multi-list nav:has(> ul[data-ashlar-nav]) + [aria-current="page"] + hover fg lift
		assert.match(css, /\.nav\b/, `${file} must bind .nav`);
		assert.match(css, /nav:has\(>\s*ul\[data-ashlar-nav\]\)/, `${file} must bind nav:has(> ul[data-ashlar-nav])`);
		assert.match(css, /\[aria-current=["']?page["']?\]/, `${file} must match [aria-current="page"] on nav links`);

		// 2. App shell: .app-brand and .header-actions non-variant anchor button-base
		assert.match(css, /\.app-brand\b/, `${file} must bind .app-brand`);
		assert.match(
			css,
			/\.header-actions\s+a:where\(:not\(\.btn/,
			`${file} must give .header-actions non-variant anchors button-base styling across all skins`
		);

		// 3. Page header: root grid queries anonymous @container (min-width: 880px), NOT self-querying @container page-header
		assert.doesNotMatch(
			css,
			/@container\s+page-header\s*\(\s*min-width:\s*880px\s*\)\s*\{\s*\.page-header\s*\{/,
			`${file} .page-header root grid must not query its own container-name`
		);
		assert.match(
			css,
			/@container\s*\(\s*min-width:\s*880px\s*\)\s*\{[^}]*\.page-header\s*\{[^}]*grid-template-areas:/,
			`${file} .page-header root grid must use anonymous @container (min-width: 880px) across all skins`
		);

		// 4. Semantic <dl> key-value grid: .meta-grid
		assert.match(css, /\.meta-grid\b/, `${file} must bind .meta-grid`);
		assert.match(css, /--meta-grid-label-width/, `${file} .meta-grid must expose --meta-grid-label-width`);

		// 5. Nested [data-ashlar-tabs] > [data-ashlar-panel] deduplicates double inline/bottom padding inside padded main
		assert.match(
			css,
			/:where\(\.section-card,\s*\.card,\s*dialog\[data-ashlar-modal\]\s*>\s*:is\(form,\s*section,\s*article,\s*div\)\)\s*>\s*main\s+\[data-ashlar-tabs\]\s*>\s*\[data-ashlar-panel\]/,
			`${file} must deduplicate nested [data-ashlar-tabs] > [data-ashlar-panel] padding inside card/modal bodies`
		);

		// 6. SPA View Transitions with --transition-fast and prefers-reduced-motion guard
		assert.match(css, /::view-transition-old\(root\)/, `${file} must define ::view-transition-old(root)`);
		assert.match(css, /::view-transition-new\(root\)/, `${file} must define ::view-transition-new(root)`);
		assert.match(css, /prefers-reduced-motion:\s*reduce/, `${file} must suppress view transitions under prefers-reduced-motion: reduce`);
	}

	// Tailwind engine parity check
	const twCss = readFile('dist/ashlar-tailwind.css');
	assert.match(twCss, /\.app-brand\b/, 'dist/ashlar-tailwind.css must include .app-brand');
	assert.match(twCss, /\.meta-grid\b/, 'dist/ashlar-tailwind.css must include .meta-grid');
	assert.match(twCss, /::view-transition-old\(root\)/, 'dist/ashlar-tailwind.css must include ::view-transition-old(root)');

	// Enterprise Edge standalone + compiled parity for <hgroup> in .page-header and brand link
	for (const eeFile of ['dist/ashlar.css', 'demo/themes/enterprise-edge.css']) {
		const eeCss = readFile(eeFile);
		assert.match(
			eeCss,
			/\.page-header\s*>\s*:is\(hgroup,\s*div\):has\(>\s*h1\)/,
			`${eeFile} Enterprise Edge .page-header must cover canonical <hgroup> alongside legacy <div>`
		);
		assert.match(
			eeCss,
			/\.header-left\s+\.app-brand/,
			`${eeFile} Enterprise Edge must refine .header-left .app-brand`
		);
	}
});

test('ui-coordinator: dismisses keep-region dropdowns, popovers, and mobile drawer on non-hydration router navigation and modal open', async () => {
	const saved = {
		window: globalThis.window,
		document: globalThis.document,
		location: globalThis.location,
		MutationObserver: globalThis.MutationObserver,
		CustomEvent: globalThis.CustomEvent
	};

	try {
		const docListeners = new Map();
		const winListeners = new Map();
		let isMobileViewport = false;

		globalThis.CustomEvent = class CustomEvent {
			constructor(type, init = {}) {
				this.type = type;
				this.bubbles = !!init.bubbles;
				this.cancelable = !!init.cancelable;
				this.detail = init.detail || null;
				this.defaultPrevented = false;
			}
			preventDefault() {
				this.defaultPrevented = true;
			}
		};

		globalThis.MutationObserver = class {
			observe() {}
			disconnect() {}
		};

		function makeFakeElement(id, opts = {}) {
			const events = [];
			const children = opts.children || [];
			const classes = new Set(opts.classes || []);
			const el = {
				id,
				nodeType: 1,
				events,
				parentElement: opts.parentElement || null,
				classList: { contains: cls => classes.has(cls) },
				contains(other) {
					return other === el || children.includes(other);
				},
				querySelector(sel) {
					if (sel === '[data-ashlar-toggle="open"]') {
						return opts.menuOpen ? { nodeType: 1 } : null;
					}
					if (sel.includes('.app-scrim')) {
						return opts.hasScrim ? { nodeType: 1 } : null;
					}
					return null;
				},
				dispatchEvent(ev) {
					events.push(ev.type);
					return true;
				}
			};
			return el;
		}

		const headerDropdown = makeFakeElement('shell-quick-nav', { menuOpen: true });
		const closedDropdown = makeFakeElement('closed-dd', { menuOpen: false });
		const headerPopover = makeFakeElement('operator-profile-popover');
		const modalInnerDropdown = makeFakeElement('modal-inner-dd', { menuOpen: true });
		const modalInnerPopover = makeFakeElement('modal-inner-pop');
		const modalEl = makeFakeElement('system-info-modal', {
			children: [modalInnerDropdown, modalInnerPopover]
		});

		const mainShell = makeFakeElement('app-main', { hasScrim: true });
		const mobileSidebar = makeFakeElement('main-sidebar', {
			classes: ['app-sidebar'],
			parentElement: mainShell
		});
		const inspectorPane = makeFakeElement('workspace-inspector', {
			classes: [],
			parentElement: makeFakeElement('workspace-shell', { hasScrim: false })
		});

		globalThis.location = { hash: '', pathname: '/', search: '' };
		globalThis.window = {
			Ashlar: {},
			location: globalThis.location,
			addEventListener(type, fn) {
				if (!winListeners.has(type)) winListeners.set(type, []);
				winListeners.get(type).push(fn);
			},
			dispatchEvent() { return true; },
			matchMedia(query) {
				if (query.includes('767.98px')) {
					return { matches: isMobileViewport };
				}
				return { matches: false };
			}
		};

		globalThis.document = {
			readyState: 'complete',
			body: {
				nodeType: 1,
				querySelectorAll: () => [],
				querySelector: () => null,
				matches: () => false,
				hasAttribute: () => false
			},
			contains: () => true,
			getElementById: () => null,
			addEventListener(type, fn) {
				if (!docListeners.has(type)) docListeners.set(type, []);
				docListeners.get(type).push(fn);
			},
			querySelectorAll(sel) {
				if (sel === '[data-ashlar-dropdown]') {
					return [headerDropdown, closedDropdown, modalInnerDropdown];
				}
				if (sel === '[data-ashlar-popover="open"]') {
					return [headerPopover, modalInnerPopover];
				}
				if (sel.includes('.app-sidebar[data-ashlar-toggle="open"]')) {
					return [mobileSidebar, inspectorPane];
				}
				return [];
			}
		};

		// Import compiled standalone bundle (which resolves internal core imports cleanly in Node)
		await import('../components/ui-coordinator/ui-coordinator.js?test=' + Date.now());

		const fireDoc = (type, detail, target) => {
			for (const fn of (docListeners.get(type) || [])) {
				fn({ type, detail, target });
			}
		};

		// 1. Initial boot hydration navigation must NOT close overlays or mobile drawer
		isMobileViewport = true;
		fireDoc('ashlar-router:navigated', { isHydration: true, region: '__primary__' }, { id: 'app-outlet' });
		assert.deepEqual(headerDropdown.events, [], 'Hydration boot must not close open dropdown');
		assert.deepEqual(headerPopover.events, [], 'Hydration boot must not close open popover');
		assert.deepEqual(mobileSidebar.events, [], 'Hydration boot must not close sidebar');

		// 2. Client SPA navigation on desktop closes open dropdowns & popovers, keeps desktop sidebar open
		isMobileViewport = false;
		fireDoc('ashlar-router:navigated', { isHydration: false, region: '__primary__' }, { id: 'app-outlet' });
		assert.deepEqual(headerDropdown.events, ['ashlar-dropdown:request-close'], 'Open header dropdown closed on SPA navigation');
		assert.deepEqual(closedDropdown.events, [], 'Already-closed dropdown receives no redundant request-close');
		assert.deepEqual(headerPopover.events, ['ashlar-popover:request-close'], 'Open header popover closed on SPA navigation');
		assert.deepEqual(mobileSidebar.events, [], 'Desktop sidebar stays open on desktop SPA navigation');

		// Reset recorded events
		headerDropdown.events.length = 0;
		headerPopover.events.length = 0;
		modalInnerDropdown.events.length = 0;
		modalInnerPopover.events.length = 0;

		// 3. Client SPA navigation on mobile (< 768px) also closes app-sidebar drawer, but ignores non-drawer inspector aside
		isMobileViewport = true;
		fireDoc('ashlar-router:navigated', { isHydration: false, region: '__primary__' }, { id: 'app-outlet' });
		assert.deepEqual(mobileSidebar.events, ['ashlar-toggle:request-close'], 'Mobile app-sidebar drawer closes on primary SPA navigation');
		assert.deepEqual(inspectorPane.events, [], 'Non-drawer aside without scrim is untouched');

		// Reset recorded events
		headerDropdown.events.length = 0;
		headerPopover.events.length = 0;
		modalInnerDropdown.events.length = 0;
		modalInnerPopover.events.length = 0;

		// 4. Opening a modal closes background header dropdown/popover, while preserving overlays inside the modal itself
		fireDoc('ashlar-modal:open', { modalId: 'system-info-modal' }, modalEl);
		assert.deepEqual(headerDropdown.events, ['ashlar-dropdown:request-close'], 'Background dropdown closed when modal opens');
		assert.deepEqual(headerPopover.events, ['ashlar-popover:request-close'], 'Background popover closed when modal opens');
		assert.deepEqual(modalInnerDropdown.events, [], 'Dropdown inside the opening modal is preserved');
		assert.deepEqual(modalInnerPopover.events, [], 'Popover inside the opening modal is preserved');
	} finally {
		globalThis.window = saved.window;
		globalThis.document = saved.document;
		globalThis.location = saved.location;
		globalThis.MutationObserver = saved.MutationObserver;
		globalThis.CustomEvent = saved.CustomEvent;
	}
});

test('Popover & dropdown visual clarity: subtle non-blocking backdrop, opaque surface, roving focus-visible, structured popover, and .app-header ghost trigger border safety', () => {
	const twCss = readFile('dist/ashlar-tailwind.css');
	for (const file of [...THEME_BUNDLES, 'dist/ashlar-tailwind.css']) {
		const css = readFile(file);

		// Subtle non-blocking ::backdrop + nested suppression
		assert.match(css, /::backdrop\s*\{[^}]*pointer-events\s*:\s*none/, `${file} must declare pointer-events: none on floating ::backdrop`);
		assert.match(
			css,
			/:is\(\s*dialog\s*,\s*\[data-ashlar-popover\]\s*,\s*\[data-ashlar-dropdown-menu\]\s*\)[^}]*::backdrop\s*\{\s*background-color\s*:\s*(?:transparent|rgba\(0,\s*0,\s*0,\s*0\)|#0000)/,
			`${file} must suppress nested floating ::backdrop inside dialog, popover, and dropdown-menu`
		);

		// Keyboard focus-visible indicator on menu items
		assert.match(css, /:focus-visible[^{]*\{[^}]*outline\s*:\s*2px\s+solid/, `${file} must provide visible 2px focus-visible outline on floating menu items`);

		// Corrected compact menu selector & structured dialog popover support
		assert.match(css, /:has\(\s*>\s*ul\s*,\s*>\s*nav\s*>\s*ul\s*\)/, `${file} must use :has(> ul, > nav > ul) for compact menu/filter popovers`);
		assert.match(css, /:has\(\s*>\s*main\s*,\s*>\s*form:only-child\s*>\s*main\s*\)/, `${file} must support structured <header>/<main>/<footer> popovers`);

		// No frosted-glass blur left on floating panels
		assert.doesNotMatch(
			css,
			/\[data-ashlar-popover\][^{]*\{[^}]*backdrop-filter\s*:\s*blur\(10px\)/,
			`${file} popovers must use an opaque elevated surface without blur(10px)`
		);
	}

	// Theme bundles only: light & dark --color-scrim-subtle, --shadow-floating: var(--shadow-lg), and .app-header ghost trigger border safety
	for (const file of THEME_BUNDLES) {
		const css = readFile(file);
		const scrimMatches = css.match(/--color-scrim-subtle\s*:/g) || [];
		assert.ok(scrimMatches.length >= 2, `${file} must define --color-scrim-subtle in both light and dark modes (found ${scrimMatches.length})`);
		assert.match(css, /--shadow-floating\s*:\s*var\(--shadow-lg\)/, `${file} base defaults must promote --shadow-floating to var(--shadow-lg)`);
		assert.match(
			css,
			/\.app-header\s+\[data-ashlar-dropdown\][^}]*--btn-border\s*:\s*(?:transparent|rgba\(0,\s*0,\s*0,\s*0\))/,
			`${file} must keep --btn-border: transparent for expanded ghost dropdown triggers in .app-header`
		);
		assert.match(
			css,
			/\.app-header\s+\[data-ashlar-popover-for\][^}]*--btn-border\s*:\s*(?:transparent|rgba\(0,\s*0,\s*0,\s*0\))/,
			`${file} must keep --btn-border: transparent for expanded ghost popover triggers in .app-header`
		);
	}

	// Ensure Tailwind bundle stayed free of broken selectors
	assert.match(twCss, /\[data-ashlar-popover\]::backdrop/, 'dist/ashlar-tailwind.css must declare [data-ashlar-popover]::backdrop');
});
