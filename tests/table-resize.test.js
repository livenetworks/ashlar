import test from 'node:test';
import assert from 'node:assert/strict';

import {
	adjacentLimits,
	formatColumnWidths,
	parseColumnWidths,
	storedColumnLock
} from '../components/table/resize/src/table-resize-model.js';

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
