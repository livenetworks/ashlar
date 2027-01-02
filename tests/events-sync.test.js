import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import {
	scanDynamicGuard,
	DYNAMIC_ALLOWLIST,
	getComponentFiles,
	extractStaticEvents,
	parseDocs,
	buildCatalogs
} from '../scripts/sync-events.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

test('anti-rot guard detects unlisted dynamic dispatch in fixture', () => {
	const fixturePath = path.join(root, 'tests', 'fixtures', 'unlisted-dynamic-dispatch.js');
	const violations = scanDynamicGuard([{ file: fixturePath, rel: 'tests/fixtures/unlisted-dynamic-dispatch.js' }], DYNAMIC_ALLOWLIST);

	assert.equal(violations.length, 1, 'Should detect exactly one violation in fixture');
	assert.match(violations[0].eventArg, /'ashlar-' \+ kind \+ ':unlisted-action'/);
});

test('anti-rot guard reports zero violations across components/ on clean tree', () => {
	const { filesToScan } = getComponentFiles(root);
	const violations = scanDynamicGuard(filesToScan, DYNAMIC_ALLOWLIST);

	assert.equal(violations.length, 0, 'Clean codebase must have zero dynamic violations');
});

test('static extraction finds all expected events without unclassified literals', () => {
	const { compDirs, filesToScan } = getComponentFiles(root);
	const { componentEvents, staticUniqueEvents, unclassifiedLiterals } = extractStaticEvents(filesToScan, compDirs);

	assert.equal(unclassifiedLiterals.length, 0, 'There should be 0 unclassified event literals');
	assert.ok(staticUniqueEvents.size >= 210, `Static unique events count (${staticUniqueEvents.size}) must be >= 210`);

	// Verify indirection pass for validate
	const validateEmits = componentEvents.get('validate').emits;
	assert.ok(validateEmits.has('ashlar-validate:valid'), 'validate must emit ashlar-validate:valid');
	assert.ok(validateEmits.has('ashlar-validate:invalid'), 'validate must emit ashlar-validate:invalid');
	assert.equal(validateEmits.get('ashlar-validate:valid'), 'static');
	assert.equal(validateEmits.get('ashlar-validate:invalid'), 'static');
});

test('generated catalogs have strict schemas, shape preservation, and accurate provenance', () => {
	const byComponentPath = path.join(root, 'docs-mcp', 'schemas', 'ashlar-events-by-component.json');
	const indexPath = path.join(root, 'docs-mcp', 'schemas', 'ashlar-events-index.json');

	assert.ok(fs.existsSync(byComponentPath), 'by-component schema file must exist');
	assert.ok(fs.existsSync(indexPath), 'events-index schema file must exist');

	const byComponent = JSON.parse(fs.readFileSync(byComponentPath, 'utf8'));
	const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));

	assert.equal(byComponent.$schema, 'http://json-schema.org/draft-07/schema#');
	assert.equal(index.$schema, 'http://json-schema.org/draft-07/schema#');

	const eventNames = Object.keys(index.events);
	assert.equal(eventNames.length, 272, 'Flat index event count must be exactly 272');
	assert.ok(index.events['ashlar-list:request-clear-selection'].listened_by.includes('list'));
	assert.ok(index.events['ashlar-table-select:request-clear'].listened_by.includes('table-select'));
	for (const action of ['force-sync', 'apply-sync', 'apply-query']) {
		const command = index.events['ashlar-data-store:request-' + action];
		assert.ok(command.emitted_by.includes('data-coordinator'));
		assert.ok(command.listened_by.includes('data-store'));
	}

	const validIndexSources = new Set(['static', 'dynamic-allowlist', 'mixed']);
	const validByCompSources = new Set(['static', 'dynamic-allowlist']);
	const expectedKeys = ['emitted_by', 'listened_by', 'cancelable', 'description', 'detail', 'source'];

	for (const name of eventNames) {
		const ev = index.events[name];
		assert.ok(!name.endsWith(':'), `Event name "${name}" must not end with :`);
		assert.ok(!name.endsWith('-'), `Event name "${name}" must not end with -`);
		assert.ok(!name.includes('${'), `Event name "${name}" must not contain interpolation marker`);

		// Strict shape assertion: exactly the 6 keys
		const keys = Object.keys(ev).sort();
		assert.deepEqual(keys, [...expectedKeys].sort(), `${name}: keys must match expected schema shape exactly`);

		assert.ok(Array.isArray(ev.emitted_by), `${name}: emitted_by must be array`);
		for (const emitter of ev.emitted_by) {
			assert.equal(typeof emitter, 'string', `${name}: emitted_by elements must be plain strings`);
		}

		assert.ok(Array.isArray(ev.listened_by), `${name}: listened_by must be array`);
		for (const listener of ev.listened_by) {
			assert.equal(typeof listener, 'string', `${name}: listened_by elements must be plain strings`);
		}

		assert.equal(typeof ev.cancelable, 'boolean', `${name}: cancelable must be boolean`);
		assert.equal(typeof ev.description, 'string', `${name}: description must be string`);
		assert.equal(typeof ev.detail, 'string', `${name}: detail must be string`);
		assert.ok(validIndexSources.has(ev.source), `${name}: source "${ev.source}" must be one of static, dynamic-allowlist, mixed`);
	}

	// Verify by-component catalog source counts and values
	let dynamicAllowlistCount = 0;
	let staticCount = 0;

	for (const [compName, compData] of Object.entries(byComponent.components)) {
		assert.ok(Array.isArray(compData.emits), `${compName}: emits must be array`);
		assert.ok(Array.isArray(compData.listens), `${compName}: listens must be array`);

		for (const item of compData.emits) {
			assert.ok(validByCompSources.has(item.source), `${compName} emits ${item.name}: invalid source ${item.source}`);
			if (item.source === 'dynamic-allowlist') dynamicAllowlistCount++;
			else staticCount++;
		}
		for (const item of compData.listens) {
			assert.ok(validByCompSources.has(item.source), `${compName} listens ${item.name}: invalid source ${item.source}`);
			if (item.source === 'dynamic-allowlist') dynamicAllowlistCount++;
			else staticCount++;
		}
	}

	// 60 allowlist entries across by-component (29 dc emits + 18 dc listens + 8 ds listens + 5 fill)
	assert.equal(dynamicAllowlistCount, 60, 'by-component dynamic-allowlist entries count must be exactly 60');
	assert.equal(staticCount, 341, 'by-component static entries count must be exactly 341');
	assert.ok(index.events['ashlar-router:navigated'].listened_by.includes('ui-coordinator'));
	assert.ok(index.events['ashlar-modal:open'].listened_by.includes('ui-coordinator'));
	assert.ok(index.events['ashlar-dropdown:request-close'].emitted_by.includes('ui-coordinator'));
	assert.ok(index.events['ashlar-popover:request-close'].emitted_by.includes('ui-coordinator'));
	assert.ok(index.events['ashlar-toggle:request-close'].emitted_by.includes('ui-coordinator'));

	// Acceptance criteria 1, 2, 3: ashlar-table:set-data
	const dcEmits = byComponent.components['data-coordinator'].emits;
	const dcTableSetData = dcEmits.find(e => e.name === 'ashlar-table:set-data');
	assert.ok(dcTableSetData, 'data-coordinator must emit ashlar-table:set-data');
	assert.equal(dcTableSetData.source, 'dynamic-allowlist', 'data-coordinator emits ashlar-table:set-data must have source: dynamic-allowlist');

	const tableListens = byComponent.components['table'].listens;
	const tableSetDataListen = tableListens.find(e => e.name === 'ashlar-table:set-data');
	assert.ok(tableSetDataListen, 'table must listen to ashlar-table:set-data');
	assert.equal(tableSetDataListen.source, 'static', 'table listens ashlar-table:set-data must have source: static');

	const flatTableSetData = index.events['ashlar-table:set-data'];
	assert.ok(flatTableSetData, 'ashlar-table:set-data must exist in flat index');
	assert.equal(flatTableSetData.source, 'mixed', 'flat index ashlar-table:set-data must have source: mixed');
	assert.deepEqual(flatTableSetData.emitted_by, ['data-coordinator']);
	assert.deepEqual(flatTableSetData.listened_by, ['table']);
});
