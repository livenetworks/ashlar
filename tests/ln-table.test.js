import test from 'node:test';
import assert from 'node:assert/strict';

import {
	calculateSelectionState,
	parseTableSeed,
	toggleRowSelection,
	toggleSelectAll
} from '../components/ln-table/src/table-model.js';

test('calculateSelectionState evaluates indeterminate and all-selected states', () => {
	const allIds = [1, 2, 3, 4, 5];

	// None selected
	assert.deepEqual(calculateSelectionState(allIds, new Set()), {
		totalCount: 5,
		selectedCount: 0,
		isAllSelected: false,
		isIndeterminate: false
	});

	// Partial selection (indeterminate)
	assert.deepEqual(calculateSelectionState(allIds, new Set([1, 3])), {
		totalCount: 5,
		selectedCount: 2,
		isAllSelected: false,
		isIndeterminate: true
	});

	// All selected
	assert.deepEqual(calculateSelectionState(allIds, new Set([1, 2, 3, 4, 5])), {
		totalCount: 5,
		selectedCount: 5,
		isAllSelected: true,
		isIndeterminate: false
	});
});

test('toggleRowSelection and toggleSelectAll manage selection sets immutably', () => {
	let set = new Set([1, 2]);

	set = toggleRowSelection(set, 3);
	assert.equal(set.has(3), true);

	set = toggleRowSelection(set, 2);
	assert.equal(set.has(2), false);

	const allIds = [1, 2, 3, 4];
	const allSelected = toggleSelectAll(set, allIds, true);
	assert.equal(allSelected.size, 4);

	const cleared = toggleSelectAll(allSelected, allIds, false);
	assert.equal(cleared.size, 0);
});

test('parseTableSeed parses valid JSON records array and handles invalid values', () => {
	const valid = '[{"id": 1, "name": "Row 1"}, {"id": 2, "name": "Row 2"}]';
	const parsed = parseTableSeed(valid);
	assert.equal(Array.isArray(parsed), true);
	assert.equal(parsed.length, 2);
	assert.equal(parsed[0].name, 'Row 1');

	assert.equal(parseTableSeed(''), null);
	assert.equal(parseTableSeed(null), null);
	assert.equal(parseTableSeed('{"not": "array"}'), null);
	assert.equal(parseTableSeed('not json'), null);
});
