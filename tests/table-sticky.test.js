import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

test('demo/index.css lays out 3 cards per row on desktop', () => {
	const css = readCss('demo/index.css');
	assert.match(
		css,
		/\.container\{[^}]*max-width:\s*75rem/,
		'demo/index.css .container should use max-width: 75rem to fit 3 cards'
	);
	assert.match(
		css,
		/@media\s*\(min-width:\s*1024px\)[^{]*\{[^}]*\.demo-grid\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/,
		'demo/index.css .demo-grid should switch to 3 columns at min-width: 1024px'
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

test('[data-ashlar-table] resets table margin:0, pins footer, and resets p margin in .ashlar-table__footer', () => {
	for (const file of ['demo/dist/ashlar.css', 'demo/admin/dist/admin.css', 'demo/dist/ashlar-tailwind.css']) {
		const css = readCss(file);
		const innerTable = extractRuleBodies(css, /(?:^|[\s,])\[data-ashlar-table\](?:\s*>\s*|\s+)table(?=$|[\s,])/);
		assert.ok(
			innerTable.some(r => /margin(?:-block)?\s*:\s*0\b/.test(r.body)),
			`${file} [data-ashlar-table] table must reset margin:0`
		);
		const pinnedFooter = extractRuleBodies(css, /\[data-ashlar-table\]\s*>\s*(?::is\(footer,\s*\.ashlar-table__footer\)|footer)/);
		assert.ok(
			pinnedFooter.some(r => /position\s*:\s*sticky/.test(r.body) && /inset-block-end\s*:\s*0/.test(r.body)),
			`${file} [data-ashlar-table] footer must stay sticky at inset-block-end:0`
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
