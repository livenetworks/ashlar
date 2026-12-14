import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass-embedded';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function readCss(relPath) {
	return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

function extractRuleBodies(css, selectorRe, topLevelOnly = false) {
	const bodies = [];
	let i = 0;
	while (i < css.length) {
		// Skip CSS block comments so comments containing `{` or `}` never corrupt brace matching
		if (css[i] === '/' && css[i + 1] === '*') {
			const endComment = css.indexOf('*/', i + 2);
			i = endComment === -1 ? css.length : endComment + 2;
			continue;
		}
		const open = css.indexOf('{', i);
		if (open === -1) break;
		const head = css.slice(i, open).trim();
		let depth = 1;
		let j = open + 1;
		while (j < css.length && depth > 0) {
			if (css[j] === '/' && css[j + 1] === '*') {
				const endComment = css.indexOf('*/', j + 2);
				j = endComment === -1 ? css.length : endComment + 2;
				continue;
			}
			if (css[j] === '{') depth++;
			else if (css[j] === '}') depth--;
			j++;
		}
		const body = css.slice(open + 1, j - 1);
		if (head.startsWith('@media') || head.startsWith('@container') || head.startsWith('@supports') || head.startsWith('@layer')) {
			if (!topLevelOnly) {
				bodies.push(...extractRuleBodies(body, selectorRe, false));
			}
		} else if (selectorRe.test(head)) {
			bodies.push({ head, body });
		}
		i = j;
	}
	return bodies;
}

const ALL_ENGINE_BUNDLES = [
	'dist/ashlar.css',
	'demo/dist/ashlar.css',
	'dist/ashlar-theme.css',
	'dist/ashlar-relaxed.css',
	'dist/ashlar-landing.css',
	'dist/ashlar-tailwind.css',
	'demo/admin/dist/admin.css',
	'demo/admin/dist/admin-relaxed.css',
	'demo/admin/dist/admin-tailwind.css'
];

const APP_SHELL_BUNDLES = [
	'dist/ashlar.css',
	'demo/dist/ashlar.css',
	'dist/ashlar-theme.css',
	'dist/ashlar-relaxed.css',
	'dist/ashlar-tailwind.css',
	'demo/admin/dist/admin.css',
	'demo/admin/dist/admin-relaxed.css'
];

test('demo/index.css lays out 3 centered cards per row on desktop', () => {
	const css = readCss('demo/index.css');
	assert.match(
		css,
		/\.container\{[^}]*max-width:\s*75rem/,
		'demo/index.css .container should use max-width: 75rem to fit 3 cards'
	);
	assert.match(
		css,
		/@media\s*\(min-width:\s*1024px\)[^{]*\{[^}]*\.demo-card\{[^}]*flex:\s*0 1 calc\(\(100% - var\(--gap\)\s*\*\s*2\)\s*\/\s*3\)/,
		'demo/index.css .demo-card should size 3 per row at min-width: 1024px'
	);
});

test('Contract 1: regular HTML tables have sticky thead by default, relative th (never sticky th), separated borders, and no overflow trap', () => {
	for (const file of ALL_ENGINE_BUNDLES) {
		const css = readCss(file);

		const tableRules = extractRuleBodies(css, /(?:^|,\s*)table$/);
		assert.ok(tableRules.length > 0, `${file} should contain base table rule`);
		for (const rule of tableRules) {
			assert.doesNotMatch(
				rule.body,
				/overflow\s*:\s*(?:clip|hidden|auto|scroll)\b/,
				`${file} base table rule must not set overflow:clip/hidden/auto/scroll (breaks sticky thead)`
			);
		}
		// Last base table rule (after any @layer base preflight) must keep border-collapse: separate
		assert.ok(
			tableRules.some(r => /border-collapse\s*:\s*separate/.test(r.body)),
			`${file} base table rule must set border-collapse: separate`
		);

		const theadRules = extractRuleBodies(css, /(?:^|,\s*)table\s+thead$/);
		assert.ok(
			theadRules.some(r =>
				/position\s*:\s*sticky/.test(r.body) &&
				/inset-block-start\s*:\s*calc\(var\(--sticky-offset,\s*0px\)\s*\+\s*var\(--_sticky-section-header-h,\s*0px\)\s*\+\s*var\(--table-toolbar-block-size,\s*0px\)\)/.test(r.body)
			),
			`${file} table thead must be sticky by default with full offset calc()`
		);

		const thRules = extractRuleBodies(css, /(?:^|,\s*)(?:table\s+)?th(?=$|,)/);
		for (const rule of thRules) {
			assert.doesNotMatch(
				rule.body,
				/position\s*:\s*sticky/,
				`${file} must keep position:sticky on thead, never on th (${rule.head})`
			);
		}
	}
});

test('Contract 2: [data-ashlar-table] reuses base table sticky thead (single source of truth) and preserves scrollports/toolbar/footer', () => {
	for (const file of APP_SHELL_BUNDLES) {
		const css = readCss(file);

		// Must NOT independently redefine `[data-ashlar-table] thead { position: sticky }`
		const redundantThead = extractRuleBodies(css, /\[data-ashlar-table\]\s+thead$/);
		assert.equal(
			redundantThead.some(r => /position\s*:\s*sticky/.test(r.body)),
			false,
			`${file} must not redefine position:sticky on [data-ashlar-table] thead (inherits from table-base)`
		);

		const baseRules = extractRuleBodies(css, /(?:^|[\s,])\[data-ashlar-table\]$/).filter(r => !r.head.includes('-coordinator]:last-child'));
		assert.ok(baseRules.length > 0, `${file} should define base [data-ashlar-table] rule`);
		for (const rule of baseRules) {
			assert.doesNotMatch(
				rule.body,
				/overflow\s*:\s*(?:auto|hidden|scroll)\b/,
				`${file} base [data-ashlar-table] must not set overflow:auto/hidden/scroll`
			);
		}
		assert.ok(
			baseRules.some(r => /overflow\s*:\s*clip/.test(r.body)),
			`${file} base [data-ashlar-table] should declare overflow:clip`
		);

		const virtualRules = extractRuleBodies(css, /\[data-ashlar-table\]:is\(\[data-ashlar-table-window\],\s*:has\(\.ashlar-table__spacer\)\)$/);
		assert.ok(
			virtualRules.some(r => /overflow\s*:\s*auto/.test(r.body)),
			`${file} virtual/windowed [data-ashlar-table] must opt into overflow:auto`
		);

		const toolbarRules = extractRuleBodies(css, /\.ashlar-table__toolbar/);
		assert.ok(
			toolbarRules.some(r =>
				/position\s*:\s*sticky/.test(r.body) &&
				/inset-block-start\s*:\s*calc\(var\(--sticky-offset,\s*0px\)\s*\+\s*var\(--_sticky-section-header-h,\s*0px\)\)/.test(r.body)
			),
			`${file} .ashlar-table__toolbar must stick below both --sticky-offset and --_sticky-section-header-h`
		);

		const pinnedFooter = extractRuleBodies(css, /\[data-ashlar-table\]:is\(\[data-ashlar-table-window\],\s*:has\(\.ashlar-table__spacer\)\)\s*>\s*:is\(footer,\s*\.ashlar-table__footer\)/);
		assert.ok(
			pinnedFooter.some(r => /position\s*:\s*sticky/.test(r.body) && /inset-block-end\s*:\s*0/.test(r.body)),
			`${file} virtual/windowed [data-ashlar-table] footer must stay sticky at inset-block-end:0`
		);
	}
});

test('Contract 3: multi-row thead borders every row via thead > tr > th and keeps th opaque', () => {
	for (const file of ALL_ENGINE_BUNDLES) {
		const css = readCss(file);
		const rowCellBorders = extractRuleBodies(css, /table\s+thead\s*>\s*tr\s*>\s*th$/);
		assert.ok(
			rowCellBorders.some(r => /border-block-end\s*:/.test(r.body)),
			`${file} must border multi-row headers via table thead > tr > th`
		);
		const thBg = extractRuleBodies(css, /table\s+thead\s+th$/);
		assert.ok(
			thBg.some(r => /background(?:-color)?\s*:/.test(r.body)),
			`${file} must set opaque background on table thead th`
		);
	}
});

test('Contract 4, 5, 6: .table--no-sticky (table & wrapper) and data-ashlar-table-sticky="false" disable sticky positioning', () => {
	for (const file of ALL_ENGINE_BUNDLES) {
		const css = readCss(file);

		// Table-level and wrapper-level .table--no-sticky
		const tableOptOut = extractRuleBodies(css, /table:is\([^)]*\.table--no-sticky[^)]*\)\s+(?:thead|tfoot)/);
		assert.ok(
			tableOptOut.some(r => /position\s*:\s*static/.test(r.body) && /(?:inset-block-start|inset-block)\s*:\s*auto/.test(r.body)),
			`${file} must support <table class="table--no-sticky"> disabling sticky thead/tfoot`
		);

		const wrapperOptOut = extractRuleBodies(css, /:is\([^)]*\.table--no-sticky[^)]*\)\s+table\s+(?:thead|tfoot)/);
		assert.ok(
			wrapperOptOut.some(r => /position\s*:\s*static/.test(r.body) && /(?:inset-block-start|inset-block)\s*:\s*auto/.test(r.body)),
			`${file} must support wrapper .table--no-sticky disabling sticky on descendant tables`
		);

		// data-ashlar-table-sticky="false" on table and wrapper
		const attrOptOut = extractRuleBodies(css, /\[data-ashlar-table-sticky=["']?false["']?\]/);
		assert.ok(
			attrOptOut.some(r => /position\s*:\s*static/.test(r.body)),
			`${file} must support [data-ashlar-table-sticky="false"] { position: static }`
		);
	}
});

test('Contract 7: @include table-base($sticky: false) disables sticky thead/footer via mixin and preserves border-collapse: separate', () => {
	const compiled = sass.compileString(`
		@use 'ashlar';
		@use 'config/mixins' as *;
		#opt-out { @include table-base($sticky: false); }
	`, {
		loadPaths: [path.join(REPO_ROOT, 'theme')],
		style: 'compressed'
	}).css;

	const optOutThead = extractRuleBodies(compiled, /^#opt-out\s+thead$/);
	assert.ok(
		optOutThead.some(r => /position\s*:\s*static/.test(r.body) && /inset-block-start\s*:\s*auto/.test(r.body) && /z-index\s*:\s*auto/.test(r.body)),
		'@include table-base($sticky: false) must emit position:static; inset-block-start:auto; z-index:auto on thead'
	);

	const optOutRoot = extractRuleBodies(compiled, /^#opt-out$/);
	assert.ok(
		optOutRoot.some(r => /border-collapse\s*:\s*separate/.test(r.body)),
		'@include table-base($sticky: false) must preserve border-collapse:separate'
	);

	const optOutFooter = extractRuleBodies(compiled, /^#opt-out\s*>\s*footer/);
	assert.ok(
		optOutFooter.some(r => /position\s*:\s*static/.test(r.body)),
		'@include table-base($sticky: false) must emit position:static on footer/tfoot'
	);
});

test('Contract 8: enterprise-edge and other skins do not redefine sticky thead/toolbar or cause IACVT offsets', () => {
	const enterpriseFiles = ['demo/themes/enterprise-edge.css', 'dist/ashlar.css', 'demo/admin/dist/admin.css'];
	for (const file of enterpriseFiles) {
		const css = readCss(file);
		const skinTheadRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\].*thead/);
		assert.equal(
			skinTheadRules.some(r => /position\s*:\s*sticky/.test(r.body)),
			false,
			`${file} enterprise-edge must not redefine position:sticky on thead (breaks opt-outs & SSOT)`
		);
		const skinToolbarRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\].*\.ashlar-table__toolbar$/);
		assert.equal(
			skinToolbarRules.some(r => /position\s*:\s*sticky/.test(r.body)),
			false,
			`${file} enterprise-edge must not redefine position:sticky on .ashlar-table__toolbar`
		);
	}

	// demo/themes/enterprise-edge.css must supply fallbacks for all SCSS tokens inside --_sticky-section-header-h
	const edgeCss = readCss('demo/themes/enterprise-edge.css');
	const stickyVarRules = extractRuleBodies(edgeCss, /--_sticky-section-header-h|section-card:has\(\s*>\s*header\.sticky-top\)/);
	assert.ok(
		stickyVarRules.some(r => /var\(--size-xs,\s*[^)]+\)/.test(r.body) && /var\(--text-title-sm,\s*[^)]+\)/.test(r.body) && /var\(--lh-title-sm,\s*[^)]+\)/.test(r.body)),
		'demo/themes/enterprise-edge.css must provide fallback values in --_sticky-section-header-h so Tailwind bundles never suffer IACVT'
	);

	// Other standalone demo theme presets must not touch table sticky positioning
	for (const themeFile of ['demo/themes/corporate.css', 'demo/themes/creative.css', 'demo/themes/dark.css', 'demo/themes/nature.css']) {
		const css = readCss(themeFile);
		assert.doesNotMatch(css, /position\s*:\s*sticky/, `${themeFile} must not override sticky positioning`);
	}
});

test('Contract 9: Tailwind and generated bundles preserve split-layout, section-card, and app-main scroll offsets', () => {
	for (const file of ['dist/ashlar-tailwind.css', 'demo/dist/ashlar-tailwind.css', 'demo/admin/dist/admin-tailwind.css']) {
		const css = readCss(file);

		// Must not strip --_sticky-section-header-h in .split-layout
		const splitThead = extractRuleBodies(css, /\.split-layout\s+table\s*>\s*thead$/);
		assert.equal(splitThead.length, 0, `${file} must not redefine .split-layout table > thead without --_sticky-section-header-h`);

		// .app-main > section must use padding-inline (not block padding) so sticky headers flush at top
		const appSection = extractRuleBodies(css, /^\.app-main\s*>\s*section$/);
		assert.ok(appSection.length > 0, `${file} must define .app-main > section`);
		assert.ok(
			appSection.some(r => /padding-inline\s*:/.test(r.body) && !/(?:^|;)\s*padding\s*:/.test(r.body)),
			`${file} .app-main > section must use padding-inline instead of block padding`
		);

		// .section-card:has(> header.sticky-top) > main:has(table) must define --_sticky-section-header-h
		const cardStickyOffset = extractRuleBodies(css, /\.section-card:has\(\s*>\s*header\.sticky-top\)\s*>\s*main:has\(\s*table\s*\)/);
		assert.ok(
			cardStickyOffset.some(r => /--_sticky-section-header-h\s*:/.test(r.body)),
			`${file} must define --_sticky-section-header-h when .section-card > header is sticky`
		);
	}
});

test('pure-table .section-card>main strips padding and un-traps overflow for page-scroll tables', () => {
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css', 'demo/dist/ashlar-tailwind.css']) {
		const css = readCss(file);
		const unTrapped = extractRuleBodies(css, /\.section-card\s*>\s*main:has\(\s*>\s*table\)/);
		assert.ok(unTrapped.length > 0, `${file} should target .section-card > main:has(> table)`);
		assert.ok(
			unTrapped.some(r => /overflow\s*:\s*clip/.test(r.body) && !/overflow\s*:\s*auto/.test(r.body)),
			`${file} .section-card > main:has(> table) must use overflow:clip (not overflow:auto)`
		);
		const purePanel = extractRuleBodies(css, /\.section-card\s*>\s*main:has\(\s*>\s*:is\(table,[\s\S]*ashlar-table__footer/);
		assert.ok(
			purePanel.some(r => /padding\s*:\s*0\b/.test(r.body)),
			`${file} pure-table .section-card > main must strip padding:0 even with toolbar/footer siblings`
		);
	}
});

test('all demo tables have <thead> and no accidental inline overflow trap on non-virtual ancestors', () => {
	const adminDir = path.join(REPO_ROOT, 'demo/admin/src/pages');
	const spaDir = path.join(REPO_ROOT, 'demo/spa/src');
	const htmlFiles = [
		...fs.readdirSync(adminDir).filter(f => f.endsWith('.html')).map(f => path.join(adminDir, f)),
		...fs.readdirSync(spaDir, { recursive: true }).filter(f => String(f).endsWith('.html')).map(f => path.join(spaDir, String(f))),
		path.join(REPO_ROOT, 'demo/reactive-showcase/index.html')
	];

	for (const filePath of htmlFiles) {
		const rel = path.relative(REPO_ROOT, filePath).replace(/\\/g, '/');
		const raw = fs.readFileSync(filePath, 'utf8');
		const html = raw
			.replace(/<script\b[\s\S]*?<\/script>/gi, '')
			.replace(/<pre\b[\s\S]*?<\/pre>/gi, '');

		const tableMatches = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
		for (const m of tableMatches) {
			assert.match(m[1], /<thead\b/i, `${rel} contains a <table> without <thead>`);
		}

		if (!rel.endsWith('table-seed.html') && !rel.endsWith('kbd.html')) {
			assert.doesNotMatch(
				html,
				/<(?:div|section)\b[^>]*\bclass=["'][^"']*table-container[^"']*["'][^>]*\bstyle=["'][^"']*overflow[^"']*["']|<section\b[^>]*data-ashlar-table\b[^>]*\bstyle=["'][^"']*overflow\s*:\s*(?:auto|hidden|scroll)[^"']*["']/i,
				`${rel} must not inline overflow:auto/hidden/scroll on a non-virtual table wrapper`
			);
		}
	}
});

test('.prose table preserves separate border model for sticky thead across theme bundles', () => {
	for (const file of ['dist/ashlar.css', 'demo/dist/ashlar.css', 'demo/admin/dist/admin.css']) {
		const css = readCss(file);
		const proseTables = extractRuleBodies(css, /\.prose\s+table$/);
		for (const rule of proseTables) {
			assert.doesNotMatch(
				rule.body,
				/border-collapse\s*:\s*collapse/,
				`${file} .prose table must not set border-collapse: collapse (breaks sticky thead borders and corner radii)`
			);
		}
	}
});

test('docs-site/docs.scss offsets sticky table headers below #docs-header and keeps prose sticky borders', () => {
	const compiled = sass.compile(path.join(REPO_ROOT, 'docs-site/docs.scss'), {
		loadPaths: [path.join(REPO_ROOT, 'theme')],
		style: 'compressed'
	}).css;

	const docsHeader = extractRuleBodies(compiled, /^#docs-header$/);
	assert.ok(
		docsHeader.some(r => /position\s*:\s*sticky/.test(r.body) && /block-size\s*:\s*5rem/.test(r.body)),
		'docs-site #docs-header must be sticky with block-size: 5rem'
	);

	const docsLayout = extractRuleBodies(compiled, /^#docs-layout$/);
	assert.ok(
		docsLayout.some(r => /--sticky-offset\s*:\s*5rem/.test(r.body)),
		'docs-site #docs-layout must set --sticky-offset: 5rem so sticky table headers clear #docs-header'
	);

	const tableThead = extractRuleBodies(compiled, /^table\s+thead$/);
	assert.ok(
		tableThead.some(r => /position\s*:\s*sticky/.test(r.body) && /var\(--sticky-offset,\s*0px\)/.test(r.body)),
		'docs-site table thead must stick using var(--sticky-offset, 0px)'
	);

	const proseTables = extractRuleBodies(compiled, /\.prose\s+table$/);
	for (const rule of proseTables) {
		assert.doesNotMatch(
			rule.body,
			/border-collapse\s*:\s*collapse/,
			'docs-site .prose table must not set border-collapse: collapse'
		);
	}
});

test('demo/dist/ashlar-landing.css includes sticky table thead and offsets .site-header siblings', () => {
	const css = readCss('demo/dist/ashlar-landing.css');
	const theadRules = extractRuleBodies(css, /^table\s+thead$/);
	assert.ok(
		theadRules.some(r => /position\s*:\s*sticky/.test(r.body) && /var\(--sticky-offset,\s*0px\)/.test(r.body)),
		'demo/dist/ashlar-landing.css must pin table thead with position:sticky and var(--sticky-offset, 0px)'
	);
	const siteHeaderSiblings = extractRuleBodies(css, /\.site-header\s*~\s*\*$/);
	assert.ok(
		siteHeaderSiblings.some(r => /--sticky-offset\s*:/.test(r.body)),
		'demo/dist/ashlar-landing.css .site-header ~ * must define --sticky-offset'
	);
});
