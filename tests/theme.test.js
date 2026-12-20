import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	DEFAULT_THEME_AXES,
	isSafeThemeAttr,
	normalizePrefix,
	normalizeThemeConfig,
	isValidThemeValue,
	resolveStoredAttributes
} from '../components/theme/src/theme-model.js';
import { stripComments } from '../scripts/sync-css-tokens.mjs';
import { extractAttributeTables, KNOWN_CSS_ONLY_ATTRS } from '../scripts/sync-schemas.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function createMockElement(initialAttrs = {}) {
	const attrs = new Map(Object.entries(initialAttrs));
	return {
		hasAttribute(name) {
			return attrs.has(name);
		},
		getAttribute(name) {
			return attrs.has(name) ? attrs.get(name) : null;
		},
		setAttribute(name, value) {
			attrs.set(name, String(value));
		},
		_attrs: attrs
	};
}

function createMockStorage(initial = {}, throwKeys = new Set()) {
	const store = new Map(Object.entries(initial));
	return {
		getItem(key) {
			if (throwKeys.has('*') || throwKeys.has(key)) {
				throw new Error(`Storage error for ${key}`);
			}
			return store.has(key) ? store.get(key) : null;
		}
	};
}

async function withMockDom({ rootAttrs = {}, scriptAttrs = null, storage = {}, throwKeys = new Set(), initialAshlar = undefined }, fn) {
	const prevWindow = globalThis.window;
	const prevDocument = globalThis.document;
	const prevLocalStorage = globalThis.localStorage;

	const rootEl = createMockElement(rootAttrs);
	const scriptEl = scriptAttrs !== null ? createMockElement(scriptAttrs) : null;
	const win = {};
	if (initialAshlar !== undefined) {
		win.Ashlar = initialAshlar;
	}
	const doc = {
		documentElement: rootEl,
		currentScript: scriptEl
	};
	const ls = createMockStorage(storage, throwKeys);

	globalThis.window = win;
	globalThis.document = doc;
	globalThis.localStorage = ls;

	try {
		await fn({ win, doc, rootEl, scriptEl, ls });
	} finally {
		if (prevWindow === undefined) delete globalThis.window;
		else globalThis.window = prevWindow;

		if (prevDocument === undefined) delete globalThis.document;
		else globalThis.document = prevDocument;

		if (prevLocalStorage === undefined) delete globalThis.localStorage;
		else globalThis.localStorage = prevLocalStorage;
	}
}

test('theme: SCSS preset parity matches DEFAULT_THEME_AXES and theme.js ATTRIBUTES', () => {
	const scssFiles = [
		'theme/config/_theme.scss',
		'theme/config/_density.scss',
		'theme/components/_enterprise-edge.scss'
	];

	const scssPresets = {
		'data-ashlar-mode': new Set(),
		'data-ashlar-skin': new Set(),
		'data-ashlar-theme': new Set(),
		'data-ashlar-density': new Set()
	};

	const selectorRe = /\[(data-ashlar-(?:mode|skin|theme|density))="([^"]+)"\]/g;
	for (const relPath of scssFiles) {
		const raw = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
		const cleaned = stripComments(raw);
		for (const match of cleaned.matchAll(selectorRe)) {
			scssPresets[match[1]].add(match[2]);
		}
	}

	const modelPresets = new Map();
	for (const axis of DEFAULT_THEME_AXES) {
		modelPresets.set(axis.attr, new Set(axis.valid));
	}

	const themeJsRaw = fs.readFileSync(path.join(REPO_ROOT, 'components/theme/src/theme.js'), 'utf8');
	const parsedTables = extractAttributeTables(stripComments(themeJsRaw));

	for (const [attr, expectedSet] of Object.entries(scssPresets)) {
		assert.ok(expectedSet.size > 0, `Expected SCSS presets for ${attr}`);
		assert.deepEqual(
			modelPresets.get(attr),
			expectedSet,
			`DEFAULT_THEME_AXES parity mismatch for ${attr}`
		);
		assert.ok(parsedTables[attr] && Array.isArray(parsedTables[attr].values), `ATTRIBUTES missing values for ${attr}`);
		assert.deepEqual(
			new Set(parsedTables[attr].values),
			expectedSet,
			`theme.js ATTRIBUTES parity mismatch for ${attr}`
		);
	}
});

test('theme-model: normalizePrefix handles defaults, whitespace, trailing hyphens, and invalid inputs', () => {
	assert.equal(normalizePrefix('ashlar'), 'ashlar');
	assert.equal(normalizePrefix('ashlar-demo'), 'ashlar-demo');
	assert.equal(normalizePrefix('erp-'), 'erp');
	assert.equal(normalizePrefix('  my-app---  '), 'my-app');
	assert.equal(normalizePrefix(''), 'ashlar');
	assert.equal(normalizePrefix('---'), 'ashlar');
	assert.equal(normalizePrefix(null), 'ashlar');
	assert.equal(normalizePrefix(undefined), 'ashlar');
});

test('theme-model: normalizeThemeConfig supports JSON string, Array, and falls back on malformed or non-array JSON', () => {
	const defaultEntries = normalizeThemeConfig(null, null);
	assert.equal(defaultEntries.length, 4);
	assert.deepEqual(defaultEntries.map((e) => e.key), ['ashlar-mode', 'ashlar-skin', 'ashlar-theme', 'ashlar-density']);

	const prefixed = normalizeThemeConfig(undefined, 'erp-');
	assert.deepEqual(prefixed.map((e) => e.key), ['erp-mode', 'erp-skin', 'erp-theme', 'erp-density']);

	const jsonCfg = JSON.stringify([
		{ key: 'custom-mode', attr: 'data-ashlar-mode', valid: ['light', 'dark'] }
	]);
	assert.deepEqual(normalizeThemeConfig(jsonCfg, 'ignored'), [
		{ key: 'custom-mode', attr: 'data-ashlar-mode', valid: ['light', 'dark'] }
	]);

	const arrCfg = [
		{ key: 'custom-skin', attr: 'data-ashlar-skin', valid: ['glass', 'hairline'] }
	];
	assert.deepEqual(normalizeThemeConfig(arrCfg, 'ignored'), arrCfg);

	const malformedFallback = normalizeThemeConfig('{not-json', 'demo-');
	assert.deepEqual(malformedFallback.map((e) => e.key), ['demo-mode', 'demo-skin', 'demo-theme', 'demo-density']);

	const nonArrayFallback = normalizeThemeConfig('{"key":"x"}', 'demo');
	assert.deepEqual(nonArrayFallback.map((e) => e.key), ['demo-mode', 'demo-skin', 'demo-theme', 'demo-density']);
});

test('theme-model: isSafeThemeAttr and normalizeThemeConfig filter unsafe attributes and invalid valid arrays', () => {
	assert.equal(isSafeThemeAttr('data-ashlar-mode'), true);
	assert.equal(isSafeThemeAttr('data-custom-theme'), true);

	for (const unsafe of ['onload', 'onerror', 'style', 'class', 'href', 'src', 'id', '']) {
		assert.equal(isSafeThemeAttr(unsafe), false, `Expected ${unsafe} to be rejected`);
	}

	const filtered = normalizeThemeConfig([
		{ key: 'k1', attr: 'onload', valid: ['alert(1)'] },
		{ key: 'k2', attr: 'style', valid: ['color:red'] },
		{ key: 'k3', attr: 'data-ashlar-mode', valid: 'dark' },
		{ key: 'k4', attr: 'data-ashlar-mode', valid: [] },
		{ key: 'k5', attr: 'data-ashlar-mode', valid: ['', null] },
		{ key: '  ', attr: 'data-ashlar-mode', valid: ['dark'] },
		{ key: 'k6', attr: 'data-custom-theme', valid: ['blue', '', 123] }
	]);

	assert.deepEqual(filtered, [
		{ key: 'k6', attr: 'data-custom-theme', valid: ['blue'] }
	]);
});

test('theme-model: isValidThemeValue and resolveStoredAttributes enforce allowlist and isolate storage errors', () => {
	const entries = [
		{ key: 'k-mode', attr: 'data-ashlar-mode', valid: ['light', 'dark'] },
		{ key: 'k-skin', attr: 'data-ashlar-skin', valid: ['glass', 'outline'] }
	];

	assert.equal(isValidThemeValue(entries[0], 'dark'), true);
	assert.equal(isValidThemeValue(entries[0], 'evil'), false);
	assert.equal(isValidThemeValue(entries[0], ''), false);
	assert.equal(isValidThemeValue(entries[0], null), false);

	const applied = resolveStoredAttributes(entries, (key) => {
		if (key === 'k-mode') return 'not-allowed';
		if (key === 'k-skin') return 'glass';
		return null;
	});
	assert.deepEqual(applied, [
		{ key: 'k-skin', attr: 'data-ashlar-skin', value: 'glass' }
	]);

	const isolated = resolveStoredAttributes(entries, (key) => {
		if (key === 'k-mode') throw new Error('Quota or security error');
		return 'outline';
	});
	assert.deepEqual(isolated, [
		{ key: 'k-skin', attr: 'data-ashlar-skin', value: 'outline' }
	]);

	const allDisabled = resolveStoredAttributes(entries, () => {
		throw new Error('localStorage disabled');
	});
	assert.deepEqual(allDisabled, []);
});

test('theme runtime: zero-config synchronous pre-paint application on documentElement', async () => {
	await withMockDom({
		storage: {
			'ashlar-mode': 'dark',
			'ashlar-skin': 'glass',
			'ashlar-theme': 'midnight',
			'ashlar-density': 'compact'
		}
	}, async ({ win, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=zero-config-${Date.now()}`);

		assert.equal(win.Ashlar._themeBound, true);
		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'dark');
		assert.equal(rootEl.getAttribute('data-ashlar-skin'), 'glass');
		assert.equal(rootEl.getAttribute('data-ashlar-theme'), 'midnight');
		assert.equal(rootEl.getAttribute('data-ashlar-density'), 'compact');
	});
});

test('theme runtime: capturedScript persists after currentScript becomes null', async () => {
	const customConfig = JSON.stringify([
		{ key: 'app-mode', attr: 'data-ashlar-mode', valid: ['light', 'dark'] },
		{ key: 'app-density', attr: 'data-ashlar-density', valid: ['compact', 'spacious'] }
	]);

	await withMockDom({
		scriptAttrs: { 'data-ashlar-theme-config': customConfig },
		storage: {
			'app-mode': 'dark',
			'app-density': 'spacious'
		}
	}, async ({ win, doc, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=captured-script-${Date.now()}`);

		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'dark');
		assert.equal(rootEl.getAttribute('data-ashlar-density'), 'spacious');

		// Simulate post-parse DOM where document.currentScript is null and root has different attributes
		doc.currentScript = null;
		rootEl._attrs.clear();

		const res1 = win.Ashlar.ashlarTheme.apply();
		assert.equal(res1.length, 2);
		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'dark');
		assert.equal(rootEl.getAttribute('data-ashlar-density'), 'spacious');

		rootEl._attrs.clear();
		const res2 = win.Ashlar.ashlarTheme.apply(undefined);
		assert.equal(res2.length, 2);
		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'dark');
		assert.equal(rootEl.getAttribute('data-ashlar-density'), 'spacious');

		rootEl._attrs.clear();
		const res3 = win.Ashlar.ashlarTheme.apply('', '');
		assert.equal(res3.length, 2);
		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'dark');
		assert.equal(rootEl.getAttribute('data-ashlar-density'), 'spacious');
	});
});

test('theme runtime: reads data-ashlar-theme-prefix from documentElement when script has no attributes', async () => {
	await withMockDom({
		rootAttrs: { 'data-ashlar-theme-prefix': 'tenant-' },
		scriptAttrs: {},
		storage: {
			'tenant-mode': 'light',
			'tenant-theme': 'aurora'
		}
	}, async ({ rootEl }) => {
		await import(`../components/theme/src/theme.js?case=root-prefix-${Date.now()}`);

		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'light');
		assert.equal(rootEl.getAttribute('data-ashlar-theme'), 'aurora');
		assert.equal(rootEl.hasAttribute('data-ashlar-skin'), false);
	});
});

test('theme runtime: double-load guard preserves first registrant and custom apply() overrides DOM config', async () => {
	const sentinelApply = () => 'first-registrant';

	await withMockDom({
		initialAshlar: { _themeBound: true, ashlarTheme: { apply: sentinelApply } },
		storage: { 'ashlar-mode': 'dark' }
	}, async ({ win, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=double-load-${Date.now()}`);

		assert.equal(win.Ashlar.ashlarTheme.apply, sentinelApply);
		assert.equal(rootEl.hasAttribute('data-ashlar-mode'), false);
	});

	await withMockDom({
		storage: {
			'ashlar-mode': 'light',
			'override-mode': 'dark'
		}
	}, async ({ win, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=override-apply-${Date.now()}`);
		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'light');

		const applied = win.Ashlar.ashlarTheme.apply([
			{ key: 'override-mode', attr: 'data-ashlar-mode', valid: ['dark'] }
		]);
		assert.equal(applied.length, 1);
		assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'dark');
	});
});

test('theme schema & bundle size regression checks', () => {
	const schemaPath = path.join(REPO_ROOT, 'docs-mcp/schemas/ashlar-attributes-schema.json');
	const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
	const themeAttrs = schema.components?.theme?.attributes;
	assert.ok(themeAttrs, 'components.theme.attributes must exist in ashlar-attributes-schema.json');

	const expectedKeys = [
		...KNOWN_CSS_ONLY_ATTRS,
		...DEFAULT_THEME_AXES.map((a) => a.attr),
		'data-ashlar-theme-config',
		'data-ashlar-theme-prefix'
	].sort();

	assert.deepEqual(Object.keys(themeAttrs).sort(), expectedKeys);

	for (const axisAttr of ['data-ashlar-mode', 'data-ashlar-skin', 'data-ashlar-theme', 'data-ashlar-density']) {
		const def = themeAttrs[axisAttr];
		assert.equal(def.consumed_by, 'both', `${axisAttr} must have consumed_by === 'both'`);
		assert.equal(def.read_by, 'theme', `${axisAttr} must have read_by === 'theme'`);
		assert.ok(Array.isArray(def.enum) && def.enum.length > 0, `${axisAttr} must have non-empty enum array`);
	}

	const bundlePaths = [
		'dist/ashlar-theme.iife.js',
		'demo/dist/ashlar-theme.iife.js',
		'components/theme/theme.js'
	];

	for (const relPath of bundlePaths) {
		const absPath = path.join(REPO_ROOT, relPath);
		assert.ok(fs.existsSync(absPath), `Expected built theme bundle at ${relPath}`);
		const size = fs.statSync(absPath).size;
		assert.ok(size > 0 && size < 5120, `Expected ${relPath} to be < 5120 bytes (got ${size})`);
	}
});

test('admin demo: shell.html and theme.html source showcase ashlar-theme with valid DOM attributes', async () => {
	const shellRaw = fs.readFileSync(path.join(REPO_ROOT, 'demo/admin/src/shell.html'), 'utf8');
	const scriptIdx = shellRaw.indexOf('../dist/ashlar-theme.iife.js');
	const engineIdx = shellRaw.indexOf('id="theme-engine"');
	assert.ok(scriptIdx !== -1, 'shell.html must load ../dist/ashlar-theme.iife.js in <head>');
	assert.ok(engineIdx !== -1 && scriptIdx < engineIdx, 'ashlar-theme.iife.js must appear before the stylesheet link in <head>');
	assert.ok(shellRaw.includes('href="theme.html"'), 'shell.html sidebar must link to theme.html');
	for (const palette of ['ocean', 'sunset', 'midnight', 'glass', 'aurora', 'violet', 'cyber']) {
		assert.ok(shellRaw.includes(`data-demo-theme="${palette}"`), `shell.html picker must expose ${palette}`);
	}

	const srcThemePage = path.join(REPO_ROOT, 'demo/admin/src/pages/theme.html');
	assert.ok(fs.existsSync(srcThemePage), 'Source demo/admin/src/pages/theme.html must exist');
	const srcHtml = fs.readFileSync(srcThemePage, 'utf8');
	assert.ok(srcHtml.includes('id="demo-theme-axes"'), 'src/pages/theme.html must render #demo-theme-axes playground');
	assert.ok(srcHtml.includes('id="theme-inspector-output"'), 'src/pages/theme.html must render #theme-inspector-output inspector');

	const { VALID_ATTRIBUTES } = await import('../components/debug/src/generated-attributes.js');
	const checkLiveAttrs = (html, label) => {
		const withoutCodeBlocks = html.replace(/<pre[\s\S]*?<\/pre>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '');
		const liveTags = withoutCodeBlocks.match(/<[a-zA-Z][^>]*>/g) || [];
		for (const tag of liveTags) {
			for (const m of tag.matchAll(/\s(data-ashlar-[a-z0-9-]+)(?=[=\s/>])/gi)) {
				const attrName = m[1].toLowerCase();
				assert.ok(VALID_ATTRIBUTES.has(attrName), `Unknown Ashlar attribute "${attrName}" found in live markup of ${label}`);
			}
		}
	};
	checkLiveAttrs(srcHtml, 'demo/admin/src/pages/theme.html');

	const builtThemePage = path.join(REPO_ROOT, 'demo/admin/theme.html');
	if (fs.existsSync(builtThemePage)) {
		const builtHtml = fs.readFileSync(builtThemePage, 'utf8');
		assert.ok(builtHtml.includes('href="theme.html" aria-current="page"'), 'compiled theme.html must mark its nav link aria-current="page"');
		checkLiveAttrs(builtHtml, 'demo/admin/theme.html');
	}

	const pageSpecsRaw = fs.readFileSync(path.join(REPO_ROOT, 'tests/headless/_page_specs.mjs'), 'utf8');
	assert.ok(pageSpecsRaw.includes("'theme': {"), 'PAGE_SPECS.theme must be registered in tests/headless/_page_specs.mjs');
});

test('theme-model: deterministic first-valid-wins deduplication for duplicate keys, attrs, case variants, and invalid entries', () => {
	// Duplicate key (same and different attr): first valid wins
	const dupKey = normalizeThemeConfig([
		{ key: 'shared-key', attr: 'data-ashlar-mode', valid: ['light', 'dark'] },
		{ key: 'shared-key', attr: 'data-ashlar-theme', valid: ['ocean', 'sunset'] }
	]);
	assert.deepEqual(dupKey, [
		{ key: 'shared-key', attr: 'data-ashlar-mode', valid: ['light', 'dark'] }
	]);

	// Duplicate attr (including mixed case): first valid wins, canonicalized lowercase
	const dupAttr = normalizeThemeConfig([
		{ key: 'k-first', attr: 'DATA-ASHLAR-MODE', valid: ['light', 'dark', 'dark'] },
		{ key: 'k-second', attr: 'data-ashlar-mode', valid: ['dark'] }
	]);
	assert.deepEqual(dupAttr, [
		{ key: 'k-first', attr: 'data-ashlar-mode', valid: ['light', 'dark'] }
	]);

	// Invalid entries before valid entry must NOT claim key or attr
	const invalidFirst = normalizeThemeConfig([
		null,
		'string-entry',
		[],
		{ key: 'k-mode', attr: 'onload', valid: ['dark'] },
		{ key: 'k-mode', attr: 'data-ashlar-mode', valid: [] },
		{ key: 'k-mode', attr: 'DATA-ASHLAR-MODE', valid: ['', 42] },
		{ key: '  k-mode  ', attr: 'DATA-ASHLAR-MODE', valid: ['dark', 'light', 'dark'] }
	]);
	assert.deepEqual(invalidFirst, [
		{ key: 'k-mode', attr: 'data-ashlar-mode', valid: ['dark', 'light'] }
	]);

	// First-valid-wins claims attr even if first key is unset in storage (second key must NOT overwrite)
	const resolvedUnsetFirst = resolveStoredAttributes([
		{ key: 'k-empty', attr: 'data-ashlar-mode', valid: ['light', 'dark'] },
		{ key: 'k-set', attr: 'data-ashlar-mode', valid: ['dark'] }
	], (k) => (k === 'k-set' ? 'dark' : null));
	assert.deepEqual(resolvedUnsetFirst, []);

	// Direct resolveStoredAttributes with raw invalid/duplicate entries
	const resolvedDirect = resolveStoredAttributes([
		{ key: 'k1', attr: 'onload', valid: ['dark'] },
		{ key: 'k1', attr: 'data-ashlar-mode', valid: ['light', 'dark'] },
		{ key: 'k1', attr: 'data-ashlar-skin', valid: ['glass'] },
		{ key: 'k2', attr: 'DATA-ASHLAR-MODE', valid: ['light'] }
	], (k) => (k === 'k1' ? 'dark' : 'light'));
	assert.deepEqual(resolvedDirect, [
		{ key: 'k1', attr: 'data-ashlar-mode', value: 'dark' }
	]);
});

test('theme runtime: isolated Symbol guard resists prototype pollution, foreign flags, frozen and primitive globals', async () => {
	const boundSym = Symbol.for('ashlar.theme.bound');

	// 1. Object.prototype._themeBound pollution must not block bootstrapper
	Object.prototype._themeBound = true;
	try {
		await withMockDom({
			storage: { 'ashlar-mode': 'dark' }
		}, async ({ win, rootEl }) => {
			await import(`../components/theme/src/theme.js?case=proto-pollution-${Date.now()}`);
			assert.equal(rootEl.getAttribute('data-ashlar-mode'), 'dark');
			assert.equal(typeof win[boundSym]?.apply, 'function');
			assert.equal(typeof win.Ashlar?.ashlarTheme?.apply, 'function');
		});
	} finally {
		delete Object.prototype._themeBound;
	}

	// 2. Pre-existing window.Ashlar with non-boolean _themeBound preserves unrelated props and still binds
	await withMockDom({
		initialAshlar: { debug: true, customProp: 'keep', _themeBound: 'foreign-string' },
		storage: { 'ashlar-skin': 'outline' }
	}, async ({ win, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=foreign-flag-${Date.now()}`);
		assert.equal(win.Ashlar.debug, true);
		assert.equal(win.Ashlar.customProp, 'keep');
		assert.equal(win.Ashlar._themeBound, 'foreign-string');
		assert.equal(typeof win.Ashlar.ashlarTheme?.apply, 'function');
		assert.equal(typeof win[boundSym]?.apply, 'function');
		assert.equal(rootEl.getAttribute('data-ashlar-skin'), 'outline');
	});

	// 3. Pre-registered ashlarTheme without _themeBound preserves first registrant and skips apply
	const sentinelApply = () => 'existing-api';
	await withMockDom({
		initialAshlar: { ashlarTheme: { apply: sentinelApply } },
		storage: { 'ashlar-mode': 'dark' }
	}, async ({ win, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=preregistered-api-${Date.now()}`);
		assert.equal(win.Ashlar.ashlarTheme.apply, sentinelApply);
		assert.equal(rootEl.hasAttribute('data-ashlar-mode'), false);
	});

	// 4. Frozen window.Ashlar does not throw, still applies pre-paint, and prevents re-init on second load
	const frozen = Object.freeze({ existing: 1 });
	await withMockDom({
		initialAshlar: frozen,
		storage: { 'ashlar-theme': 'midnight' }
	}, async ({ win, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=frozen-ns-${Date.now()}-1`);
		assert.equal(rootEl.getAttribute('data-ashlar-theme'), 'midnight');
		assert.equal(win.Ashlar, frozen);
		assert.equal(typeof win[boundSym]?.apply, 'function');

		rootEl._attrs.clear();
		await import(`../components/theme/src/theme.js?case=frozen-ns-${Date.now()}-2`);
		assert.equal(rootEl.hasAttribute('data-ashlar-theme'), false);
	});

	// 5. Primitive window.Ashlar does not throw, still applies pre-paint, and prevents re-init on second load
	await withMockDom({
		initialAshlar: 'primitive-value',
		storage: { 'ashlar-density': 'compact' }
	}, async ({ win, rootEl }) => {
		await import(`../components/theme/src/theme.js?case=primitive-ns-${Date.now()}-1`);
		assert.equal(rootEl.getAttribute('data-ashlar-density'), 'compact');
		assert.equal(win.Ashlar, 'primitive-value');
		assert.equal(typeof win[boundSym]?.apply, 'function');

		rootEl._attrs.clear();
		await import(`../components/theme/src/theme.js?case=primitive-ns-${Date.now()}-2`);
		assert.equal(rootEl.hasAttribute('data-ashlar-density'), false);
	});
});
