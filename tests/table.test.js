import test from 'node:test';
import assert from 'node:assert/strict';

import {
	calculateSelectionState,
	columnLock,
	isColumnLockStale,
	parseTableSeed,
	toggleRowSelection,
	toggleSelectAll
} from '../components/table/src/table-model.js';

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

test('columnLock locks fitting columns in percentages and overflowing ones in pixels', () => {
	assert.deepEqual(columnLock([100, 300], 500), { columns: '11', cols: ['25.000%', '75.000%'] });
	assert.deepEqual(columnLock([400, 300], 500), { columns: '11', cols: ['400px', '300px'] });
	// One pixel of rounding still fits.
	assert.deepEqual(columnLock([250, 251], 500).cols, ['49.900%', '50.100%']);
	// A host without a width cannot be fitted.
	assert.deepEqual(columnLock([100, 300], 0).cols, ['100px', '300px']);
});

test('columnLock gives a col only to header cells that have a box', () => {
	assert.deepEqual(columnLock([100, 0, 300], 500), { columns: '101', cols: ['25.000%', '75.000%'] });
	assert.equal(columnLock([0, 0, 0], 500), null);
	assert.equal(columnLock([], 500), null);
});

test('isColumnLockStale asks for a new lock when the host width or the visible columns change', () => {
	const lockedFor = { width: 800, columns: '111' };
	assert.equal(isColumnLockStale(lockedFor, 800, [200, 300, 300]), false);
	// Narrower host.
	assert.equal(isColumnLockStale(lockedFor, 600, [200, 300, 100]), true);
	// A column hidden by CSS at the same width, and shown again.
	assert.equal(isColumnLockStale(lockedFor, 800, [200, 0, 600]), true);
	assert.equal(isColumnLockStale({ width: 800, columns: '101' }, 800, [200, 300, 300]), true);
	// Widths alone do not count: the lock sets them.
	assert.equal(isColumnLockStale(lockedFor, 800, [100, 100, 600]), false);
	// No header cell has a box (stacked cards): the lock stays.
	assert.equal(isColumnLockStale(lockedFor, 400, [0, 0, 0]), false);
});
