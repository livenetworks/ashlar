import test from 'node:test';
import assert from 'node:assert/strict';

import {
	isColumnLockStale,
	parseTableSeed
} from '../components/table/src/table-model.js';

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
