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

function extractRuleBodies(css, selectorRe) {
	const bodies = [];
	let i = 0;
	while (i < css.length) {
		const open = css.indexOf('{', i);
		if (open === -1) break;
		const head = css.slice(i, open).trim();
		let depth = 1;
		let j = open + 1;
		while (j < css.length && depth > 0) {
			if (css[j] === '{') depth++;
			else if (css[j] === '}') depth--;
			j++;
		}
		const body = css.slice(open + 1, j - 1);
		if (head.startsWith('@media') || head.startsWith('@container') || head.startsWith('@supports') || head.startsWith('@layer')) {
			bodies.push(...extractRuleBodies(body, selectorRe));
		} else if (selectorRe.test(head)) {
			bodies.push({ head, body });
		}
		i = j;
	}
	return bodies;
}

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

test('table base rules do not set overflow:clip or overflow:hidden across ashlar and admin bundles', () => {
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css']) {
		const css = readCss(file);
		const tableRules = extractRuleBodies(css, /^table$/);
		assert.ok(tableRules.length > 0, `${file} should contain base table rule`);
		for (const rule of tableRules) {
			assert.doesNotMatch(
				rule.body,
				/overflow\s*:\s*(?:clip|hidden)\b/,
				`${file} base table rule must not set overflow:clip or overflow:hidden (breaks sticky thead)`
			);
		}
	}
});

test('non-virtual [data-ashlar-table] uses overflow:clip and never traps sticky headers with overflow:auto/hidden', () => {
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css', 'demo/dist/ashlar-tailwind.css', 'demo/themes/enterprise-edge.css']) {
		const css = readCss(file);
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
	}
});

test('table thead and [data-ashlar-table] thead declare position:sticky by default', () => {
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css', 'demo/dist/ashlar-tailwind.css']) {
		const css = readCss(file);
		const theadRules = extractRuleBodies(css, /(?:^|[\s,])(?:table|\[data-ashlar-table\])\s+thead$/);
		assert.ok(
			theadRules.some(r => /position\s*:\s*sticky/.test(r.body)),
			`${file} must pin table/[data-ashlar-table] thead with position:sticky`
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

test('[data-ashlar-table] resets table margin:0, pins virtual footer, and resets p margin in .ashlar-table__footer', () => {
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css', 'demo/dist/ashlar-tailwind.css']) {
		const css = readCss(file);
		const innerTable = extractRuleBodies(css, /(?:^|[\s,])\[data-ashlar-table\](?:\s*>\s*|\s+)table(?=$|[\s,])/);
		assert.ok(
			innerTable.some(r => /margin(?:-block)?\s*:\s*0\b/.test(r.body)),
			`${file} [data-ashlar-table] table must reset margin:0`
		);
		const pinnedFooter = extractRuleBodies(css, /\[data-ashlar-table\]:is\(\[data-ashlar-table-window\],\s*:has\(\.ashlar-table__spacer\)\)\s*>\s*:is\(footer,\s*\.ashlar-table__footer\)/);
		assert.ok(
			pinnedFooter.some(r => /position\s*:\s*sticky/.test(r.body) && /inset-block-end\s*:\s*0/.test(r.body)),
			`${file} virtual/windowed [data-ashlar-table] footer must stay sticky at inset-block-end:0`
		);
		const footerP = extractRuleBodies(css, /\.ashlar-table__footer\s+p\b/);
		assert.ok(
			footerP.some(r => /margin\s*:\s*0\b/.test(r.body)),
			`${file} .ashlar-table__footer p must reset margin:0`
		);
	}
});

test('[data-ashlar-table-sticky="false"] resets sticky positioning to position:static', () => {
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css', 'demo/dist/ashlar-tailwind.css']) {
		const css = readCss(file);
		const optOut = extractRuleBodies(css, /\[data-ashlar-table-sticky=["']?false["']?\]/);
		assert.ok(
			optOut.some(r => /position\s*:\s*static/.test(r.body)),
			`${file} must support [data-ashlar-table-sticky="false"] { position: static }`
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
		// Strip script/pre/code example blocks so only real rendered markup is inspected
		const html = raw
			.replace(/<script\b[\s\S]*?<\/script>/gi, '')
			.replace(/<pre\b[\s\S]*?<\/pre>/gi, '');

		const tableMatches = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
		for (const m of tableMatches) {
			assert.match(m[1], /<thead\b/i, `${rel} contains a <table> without <thead>`);
		}

		// Ensure no wrapper around a non-virtual table has inline overflow:auto/hidden/scroll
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
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css']) {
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
