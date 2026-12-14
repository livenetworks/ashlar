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

function extractRuleBodies(css, selectorRe, topLevelOnly = false) {
	const bodies = [];
	let i = 0;
	while (i < css.length) {
		while (i < css.length && /\s/.test(css[i])) i++;
		if (css[i] === '/' && css[i + 1] === '*') {
			const endComment = css.indexOf('*/', i + 2);
			i = endComment === -1 ? css.length : endComment + 2;
			continue;
		}
		const open = css.indexOf('{', i);
		if (open === -1) break;
		const head = css.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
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

function extractAtRuleBodies(css, atRuleRe) {
	const blocks = [];
	let i = 0;
	while (i < css.length) {
		while (i < css.length && /\s/.test(css[i])) i++;
		if (css[i] === '/' && css[i + 1] === '*') {
			const endComment = css.indexOf('*/', i + 2);
			i = endComment === -1 ? css.length : endComment + 2;
			continue;
		}
		const open = css.indexOf('{', i);
		if (open === -1) break;
		const head = css.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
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
		if (atRuleRe.test(head)) {
			blocks.push({ head, body });
		}
		i = j;
	}
	return blocks;
}

const ENTERPRISE_SOURCES = [
	'theme/config/_theme.scss',
	'theme/components/_enterprise-edge.scss'
];

const ENTERPRISE_BUNDLES = [
	'dist/ashlar.css',
	'dist/ashlar-theme.css',
	'demo/admin/dist/admin.css',
	'demo/themes/enterprise-edge.css'
];

test('Enterprise Edge defines zero --enterprise-* custom properties and preserves split-layout tokens', () => {
	for (const file of [...ENTERPRISE_SOURCES, ...ENTERPRISE_BUNDLES]) {
		const content = readFile(file);
		assert.doesNotMatch(
			content,
			/--enterprise-/,
			`${file} must not declare or reference custom --enterprise-* spacing tokens`
		);
	}

	for (const file of ENTERPRISE_BUNDLES) {
		const css = readFile(file);
		const rootRules = extractRuleBodies(css, /^\[data-ashlar-skin=["']?enterprise-edge["']?\]$/, true);
		assert.ok(rootRules.length > 0, `${file} must declare top-level [data-ashlar-skin="enterprise-edge"]`);

		const combinedRoot = rootRules.map(r => r.body).join(';');
		assert.match(combinedRoot, /--split-layout-gap\s*:\s*0(?:px)?\b/, `${file} must preserve --split-layout-gap: 0px`);
		assert.match(combinedRoot, /--split-layout-inset\s*:\s*0(?:px)?\b/, `${file} must preserve --split-layout-inset: 0px`);
	}
});

test('Enterprise Edge uses zero !important overrides', () => {
	for (const file of ENTERPRISE_BUNDLES) {
		const css = readFile(file);
		const skinRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]/);
		for (const rule of skinRules) {
			assert.doesNotMatch(
				rule.body,
				/!important\b/,
				`${file} rule "${rule.head}" must not use !important`
			);
		}
	}
});

test('Enterprise Edge reuses existing Ashlar spacing tokens without duplicating base component padding', () => {
	for (const file of ENTERPRISE_BUNDLES) {
		const css = readFile(file);

		const pageHeaderRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\][^{]*\.page-header\b/);
		assert.ok(
			pageHeaderRules.some(r =>
				/padding\s*:\s*var\(--card-padding-y(?:[^)(]|\([^)]*\))*\)\s+var\(--card-padding-x/.test(r.body)
			),
			`${file} .page-header must reuse --card-padding-y / --card-padding-x`
		);

		const sectionHeaderRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.section\s*>\s*header$/);
		assert.ok(
			sectionHeaderRules.some(r =>
				/padding\s*:\s*var\(--size-sm[^)]*\)\s+var\(--card-padding-x/.test(r.body)
			),
			`${file} .section > header must reuse --size-sm / --card-padding-x`
		);

		const cardMainRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\][^{]*\.section-card\s*>\s*main$/);
		assert.ok(
			cardMainRules.some(r =>
				/--_pb-x\s*:\s*var\(--card-padding-x/.test(r.body) &&
				/--_pb-y\s*:\s*var\(--card-padding-y/.test(r.body)
			),
			`${file} .section-card > main must reuse --card-padding-x / --card-padding-y`
		);

		const splitPaneRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.split-layout\s*>\s*\*$/);
		assert.ok(
			splitPaneRules.some(r =>
				/padding\s*:\s*var\(--card-padding-y(?:[^)(]|\([^)]*\))*\)\s+var\(--card-padding-x/.test(r.body)
			),
			`${file} .split-layout > * must reuse --card-padding-y / --card-padding-x`
		);

		const splitTableHeaderRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.split-layout\s*>\s*:not\([^)]+\):has\((?:[^)(]|\([^)]*\))+\)\s*>\s*header:not\(\.ashlar-table__toolbar\)$/);
		assert.ok(
			splitTableHeaderRules.some(r =>
				/padding\s*:\s*var\(--size-sm[^)]*\)\s+var\(--card-padding-x/.test(r.body)
			),
			`${file} plain split table header must reuse --size-sm / --card-padding-x`
		);

		// Must NOT duplicate horizontal/footer padding already owned by panel-header, panel-footer, or ashlar-table-footer
		const cardFooterRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\][^{]*\.section-card\s*>\s*footer$/);
		assert.equal(
			cardFooterRules.some(r => /padding/.test(r.body)),
			false,
			`${file} must not duplicate .section-card > footer padding`
		);

		const toolbarRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\][^{]*\.ashlar-table__toolbar$/);
		assert.equal(
			toolbarRules.some(r => /padding/.test(r.body)),
			false,
			`${file} must not duplicate .ashlar-table__toolbar padding`
		);

		const footerRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\][^{]*\.ashlar-table__footer$/);
		assert.equal(
			footerRules.some(r => /padding/.test(r.body)),
			false,
			`${file} must not duplicate .ashlar-table__footer padding`
		);
	}
});

test('demo/themes/enterprise-edge.css supplies literal rem fallbacks for --card-padding-* and --size-* in padding rules', () => {
	const css = readFile('demo/themes/enterprise-edge.css');
	const rules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]/);
	for (const rule of rules) {
		for (const decl of rule.body.matchAll(/(?:padding(?:-[a-z-]+)?|--_pb-[xy]|--gap)\s*:\s*([^;]+);/g)) {
			for (const ref of decl[1].matchAll(/var\((--(?:card-padding-[xy]|size-[a-z0-9-]+))([^)]*)\)/g)) {
				assert.match(
					ref[2],
					/,\s*[0-9.]+rem\b/,
					`demo/themes/enterprise-edge.css (${rule.head}) ${ref[1]} must include a literal rem fallback for Tailwind IACVT safety (got "var(${ref[1]}${ref[2]})")`
				);
			}
		}
	}
});

test('Enterprise Edge prevents double padding and preserves flush tables & independent split scrolling', () => {
	for (const file of ENTERPRISE_BUNDLES) {
		const css = readFile(file);

		const nestedSectionGuard = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.section-card\s*>\s*main\s+\.section\s*>\s*header$/);
		assert.ok(
			nestedSectionGuard.some(r => /padding-inline\s*:\s*0/.test(r.body)),
			`${file} must zero padding-inline on .section > header nested inside .section-card > main`
		);

		const splitGuard = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.split-layout\s*>\s*:is\(/);
		assert.ok(
			splitGuard.some(r => /padding\s*:\s*0/.test(r.body)),
			`${file} must drop outer pane padding when a split panel hosts .section-card, .section, or a table`
		);

		const pureTableGuard = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\][^{]*\.section-card\s*>\s*main:has\(\s*>\s*:is\(table,/);
		assert.ok(
			pureTableGuard.some(r => /padding\s*:\s*0\b/.test(r.body)),
			`${file} pure-table .section-card > main must keep padding: 0`
		);

		const mediumBlocks = extractAtRuleBodies(css, /@container\s+content\s*\(\s*min-width\s*:\s*880px\s*\)/);
		const mediumCss = mediumBlocks.map(b => b.body).join('\n');
		assert.match(
			mediumCss,
			/\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.split-layout\s*>\s*\*[^}]*overflow\s*:\s*auto/,
			`${file} .split-layout panes must retain independent overflow: auto scrolling at medium+`
		);
		assert.match(
			mediumCss,
			/\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.split-layout\s*>\s*:first-child[^}]*border-inline-end\s*:/,
			`${file} .split-layout > :first-child must retain vertical divider at medium+`
		);
	}
});

test('Enterprise Edge redefines crisp technical radii, overridable compact defaults, app-shell rail, and table/badge chrome', () => {
	for (const file of ENTERPRISE_BUNDLES) {
		const css = readFile(file);

		const rootRules = extractRuleBodies(css, /^\[data-ashlar-skin=["']?enterprise-edge["']?\]$/, true);
		const combinedRoot = rootRules.map(r => r.body).join(';');
		assert.match(combinedRoot, /--radius-xs\s*:\s*(?:0\.125rem|\.125rem)\b/, `${file} must set crisp 2px --radius-xs`);
		assert.match(combinedRoot, /--radius-md\s*:\s*(?:0\.25rem|\.25rem)\b/, `${file} must set crisp 4px --radius-md`);
		assert.match(combinedRoot, /--bg-sunken\s*:\s*color-mix\(/, `${file} must boost --bg-sunken contrast`);
		assert.match(combinedRoot, /--border-subtle\s*:\s*color-mix\(/, `${file} must boost --border-subtle contrast`);

		const compactDefaultRules = extractRuleBodies(
			css,
			/^\[data-ashlar-skin=["']?enterprise-edge["']?\]:not\(\[data-ashlar-density=["']?comfortable["']?\]\):not\(\[data-ashlar-density=["']?spacious["']?\]\)$/,
			true
		);
		assert.ok(
			compactDefaultRules.length > 0 && compactDefaultRules.some(r => /--control-line-height\s*:\s*1\.25rem\b/.test(r.body)),
			`${file} must provide default compact enterprise proportions overridable by comfortable/spacious density`
		);

		const headerRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.app-header$/);
		assert.ok(
			headerRules.some(r => /backdrop-filter\s*:\s*none/.test(r.body)),
			`${file} must remove frosted-glass blur on .app-header`
		);

		const sidebarRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.app-sidebar$/);
		assert.ok(
			sidebarRules.some(r => /--color-bg\s*:\s*var\(--bg-recessed/.test(r.body)),
			`${file} must set recessed technical rail surface on .app-sidebar`
		);

		const theadThRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+table\s+thead\s*>\s*tr\s*>\s*th$/);
		assert.ok(
			theadThRules.some(r => /border-block-end\s*:/.test(r.body)),
			`${file} must style technical table thead cells`
		);

		const badgeRules = extractRuleBodies(css, /\[data-ashlar-skin=["']?enterprise-edge["']?\]\s+\.badge$/);
		assert.ok(
			badgeRules.some(r => /border-radius\s*:\s*var\(--radius-xs\)/.test(r.body)),
			`${file} must style rectangular technical .badge`
		);
	}
});
