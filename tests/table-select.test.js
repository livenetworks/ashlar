import test from 'node:test';
import assert from 'node:assert/strict';

import {
	calculateSelectionState,
	toggleRowSelection,
	toggleSelectAll
} from '../components/table/select/src/table-select-model.js';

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

test('calculateSelectionState counts only ids in the selection and treats a missing list as empty', () => {
	assert.deepEqual(calculateSelectionState(['a', 'b'], ['a', 'z']), {
		totalCount: 2,
		selectedCount: 1,
		isAllSelected: false,
		isIndeterminate: true
	});
	const empty = calculateSelectionState([], new Set(['a']));
	assert.equal(empty.isAllSelected, false);
	assert.equal(empty.isIndeterminate, false);
	const base = new Set(['a']);
	const next = toggleRowSelection(base, null);
	assert.notEqual(next, base);
	assert.equal(next.size, 1);
});
