import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VALID_ATTRIBUTES } from '../components/debug/src/generated-attributes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

test('schemas: ashlar.html-data.json is valid and covers all attributes', () => {
	const filePath = path.join(root, 'ashlar.html-data.json');
	assert.ok(fs.existsSync(filePath), 'ashlar.html-data.json must exist');

	const content = fs.readFileSync(filePath, 'utf8');
	const data = JSON.parse(content);

	assert.equal(data.version, 1.1);
	assert.ok(Array.isArray(data.globalAttributes), 'globalAttributes must be an array');
	assert.ok(data.globalAttributes.length >= VALID_ATTRIBUTES.size, `Must contain all ${VALID_ATTRIBUTES.size} attributes`);

	const attrMap = new Map();
	for (const attr of data.globalAttributes) {
		assert.ok(attr.name.startsWith('data-ashlar-'), `Attribute name must start with data-ashlar-: ${attr.name}`);
		assert.ok(typeof attr.description === 'string' && attr.description.length > 0, `Description required: ${attr.name}`);
		attrMap.set(attr.name, attr);
	}

	for (const expected of VALID_ATTRIBUTES) {
		assert.ok(attrMap.has(expected), `Missing attribute in html-data.json: ${expected}`);
	}

	// Verify enum values mapping
	const modalAttr = attrMap.get('data-ashlar-modal');
	assert.ok(modalAttr, 'data-ashlar-modal must exist');
	assert.ok(Array.isArray(modalAttr.values), 'data-ashlar-modal must have values array');
	const modalValues = modalAttr.values.map(v => v.name);
	assert.ok(modalValues.includes('open') && modalValues.includes('close'), 'data-ashlar-modal values must include open and close');
});

test('schemas: web-types.json is valid and conforms to JetBrains Web-Types specification', () => {
	const filePath = path.join(root, 'web-types.json');
	assert.ok(fs.existsSync(filePath), 'web-types.json must exist');

	const content = fs.readFileSync(filePath, 'utf8');
	const data = JSON.parse(content);

	assert.equal(data.$schema, 'https://json.schemastore.org/web-types');
	assert.equal(data.name, '@livenetworks/ashlar');
	assert.ok(data.contributions && data.contributions.html && Array.isArray(data.contributions.html.attributes));

	const attributes = data.contributions.html.attributes;
	assert.ok(attributes.length >= VALID_ATTRIBUTES.size);

	const attrMap = new Map();
	for (const attr of attributes) {
		assert.ok(attr.name.startsWith('data-ashlar-'));
		assert.ok(attr.value && typeof attr.value.type === 'string');
		attrMap.set(attr.name, attr);
	}

	for (const expected of VALID_ATTRIBUTES) {
		assert.ok(attrMap.has(expected), `Missing attribute in web-types.json: ${expected}`);
	}

	// Check enum type
	const modalAttr = attrMap.get('data-ashlar-modal');
	assert.equal(modalAttr.value.type, 'enum');
	assert.ok(modalAttr.value.items.includes('open') && modalAttr.value.items.includes('close'));
});

test('schemas: docs-mcp/schemas/ashlar-attributes-schema.json covers all components and VALID_ATTRIBUTES with no phantom entries', () => {
	const filePath = path.join(root, 'docs-mcp', 'schemas', 'ashlar-attributes-schema.json');
	assert.ok(fs.existsSync(filePath), 'ashlar-attributes-schema.json must exist');

	const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
	assert.equal(data.$schema, 'http://json-schema.org/draft-07/schema#');
	assert.equal(data.generator, 'scripts/sync-schemas.mjs');
	assert.ok(data.components && typeof data.components === 'object');

	const compRoot = path.join(root, 'components');
	const compDirs = fs.readdirSync(compRoot).filter((name) => {
		const full = path.join(compRoot, name);
		return fs.statSync(full).isDirectory() && name !== 'assets';
	});
	for (const comp of compDirs) {
		assert.ok(data.components[comp], `Missing component in ashlar-attributes-schema.json: ${comp}`);
	}
	assert.ok(data.components.autoresize, 'CSS-only autoresize must remain in ashlar-attributes-schema.json');
	assert.ok(data.components.theme, 'CSS-only theme attributes must be present in ashlar-attributes-schema.json');

	const schemaAttrSet = new Set();
	for (const [compName, compEntry] of Object.entries(data.components)) {
		assert.ok(compEntry.attributes && typeof compEntry.attributes === 'object', `${compName}: attributes object required`);
		for (const [attrName, attrDef] of Object.entries(compEntry.attributes)) {
			assert.ok(VALID_ATTRIBUTES.has(attrName), `Phantom attribute in ashlar-attributes-schema.json (${compName}): ${attrName}`);
			assert.ok(typeof attrDef.description === 'string' && attrDef.description.length > 0, `${compName}.${attrName}: description required`);
			schemaAttrSet.add(attrName);
		}
	}

	for (const expected of VALID_ATTRIBUTES) {
		assert.ok(schemaAttrSet.has(expected), `Missing VALID_ATTRIBUTES entry in ashlar-attributes-schema.json: ${expected}`);
	}

	const toggleAttr = data.components.toggle.attributes['data-ashlar-toggle'];
	assert.deepEqual(toggleAttr.enum, ['open', 'close']);
	assert.ok(data.components['data-store'].attributes['data-ashlar-data-store-db']);
});

test('docs-mcp/components/core.md documents every symbol exported by components/core/index.js', async () => {
	const coreModule = await import('../components/core/index.js');
	const exportedSymbols = Object.keys(coreModule);
	const coreDocPath = path.join(root, 'docs-mcp', 'components', 'core.md');
	const coreDoc = fs.readFileSync(coreDocPath, 'utf8');
	const missing = exportedSymbols.filter(sym => !coreDoc.includes(sym));
	assert.deepEqual(missing, [], `Missing exports in docs-mcp/components/core.md: ${missing.join(', ')}`);
});

test('schemas: web-types.json version, enum parity, and untruncated descriptions match source schemas', () => {
	const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
	const wt = JSON.parse(fs.readFileSync(path.join(root, 'web-types.json'), 'utf8'));
	assert.equal(wt.version, pkg.version, `web-types.json version (${wt.version}) must match package.json (${pkg.version})`);

	const wtMap = new Map(wt.contributions.html.attributes.map((a) => [a.name, a]));
	const compRoot = path.join(root, 'components');
	const compDirs = fs.readdirSync(compRoot).filter((name) => {
		const full = path.join(compRoot, name);
		return fs.statSync(full).isDirectory() && name !== 'assets';
	});

	for (const comp of compDirs) {
		const schemaPath = path.join(compRoot, comp, `${comp}.schema.json`);
		if (!fs.existsSync(schemaPath)) continue;
		const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
		for (const [attrName, meta] of Object.entries(schema.attributes || {})) {
			if (meta.type === 'enum' && Array.isArray(meta.values) && meta.values.length > 0) {
				const wtAttr = wtMap.get(attrName);
				assert.ok(wtAttr, `Missing enum attribute in web-types.json: ${attrName}`);
				assert.equal(wtAttr.value.type, 'enum', `${attrName} must have value.type === 'enum' in web-types.json`);
				for (const val of meta.values) {
					assert.ok(wtAttr.value.items.includes(val), `${attrName} missing enum value "${val}" in web-types.json`);
				}
			}
		}
	}

	assert.ok(wtMap.get('data-ashlar-scroll-focus').description.includes('"false"'), 'data-ashlar-scroll-focus description must not truncate at embedded quotes');
	assert.ok(wtMap.get('data-ashlar-table-sticky').description.includes('"false"'), 'data-ashlar-table-sticky description must not truncate at embedded quotes');
});

