import test from 'node:test';
import assert from 'node:assert/strict';

import {
	adjacentLimits,
	calculateSelectionState,
	columnLock,
	formatColumnWidths,
	isColumnLockStale,
	parseColumnWidths,
	parseTableSeed,
	storedColumnLock,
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

test('parseColumnWidths validates count and positive numeric entries', () => {
	assert.deepEqual(parseColumnWidths('120,240.5,96', 3), [120, 240.5, 96]);
	assert.equal(parseColumnWidths('', 3), null);
	assert.equal(parseColumnWidths(null, 3), null);
	assert.equal(parseColumnWidths('120,240', 3), null);
	assert.equal(parseColumnWidths('a,b,c', 3), null);
	assert.equal(parseColumnWidths('0,10,10', 3), null);
	assert.equal(parseColumnWidths('-5,10,10', 3), null);
	assert.equal(parseColumnWidths('10,,10', 3), null);
});

test('formatColumnWidths rounds widths and joins with commas', () => {
	assert.equal(formatColumnWidths([120.4, 239.6]), '120,240');
});

test('adjacentLimits intersects column and neighbour bounds and locks when contradictory', () => {
	assert.deepEqual(
		adjacentLimits(200, 100, { min: 50, max: 400 }, { min: 80, max: 150 }),
		{ min: 150, max: 220 }
	);
	assert.deepEqual(
		adjacentLimits(200, 100, { min: 250, max: 400 }, { min: 80, max: 150 }),
		{ min: 200, max: 200 }
	);
});

test('storedColumnLock emits px/sum for independent, percentages for adjacent, clamps, and skips hidden', () => {
	const limits = [
		{ min: 120, max: 500 },
		{ min: 40, max: 500 },
		{ min: 40, max: 500 }
	];

	// First width 100 is clamped to min 120; hidden middle cell skipped.
	assert.deepEqual(
		storedColumnLock([100, 200, 300], [50, 0, 50], 'independent', limits),
		{ columns: '101', cols: ['120px', '300px'], tableWidth: '420px' }
	);

	const adj = storedColumnLock([100, 200, 300], [50, 0, 50], 'adjacent', limits);
	assert.equal(adj.columns, '101');
	assert.equal(adj.tableWidth, '');
	assert.equal(adj.cols.length, 2);
	assert.ok(adj.cols.every((c) => c.endsWith('%')));
	const sum = adj.cols.reduce((acc, c) => acc + parseFloat(c), 0);
	assert.ok(Math.abs(sum - 100) < 0.01);

	assert.equal(storedColumnLock([100, 200, 300], [0, 0, 0], 'independent', limits), null);
});
