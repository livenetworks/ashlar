import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateVirtualWindow, BUFFER_ROWS } from '../components/ln-core/virtual-scroll.js';

test('calculateVirtualWindow returns nothing without records or a row height', () => {
	const nothing = { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
	assert.deepEqual(calculateVirtualWindow(0, 400, 40, 0), nothing);
	assert.deepEqual(calculateVirtualWindow(0, 400, 0, 1000), nothing);
});

test('calculateVirtualWindow returns the same number of rows at every position but the end', () => {
	// 1000 rows of 40px, 400px visible: 10 visible rows and 5 on each side
	assert.deepEqual(calculateVirtualWindow(0, 400, 40, 1000, 5), { start: 0, end: 20, topPadding: 0, bottomPadding: 980 * 40 });
	assert.deepEqual(calculateVirtualWindow(2000, 400, 40, 1000, 5), { start: 45, end: 65, topPadding: 45 * 40, bottomPadding: 935 * 40 });
	assert.deepEqual(calculateVirtualWindow(39600, 400, 40, 1000, 5), { start: 985, end: 1000, topPadding: 985 * 40, bottomPadding: 0 });

	const byDefault = calculateVirtualWindow(20000, 400, 40, 1000);
	assert.equal(byDefault.start, 500 - BUFFER_ROWS);
	assert.equal(byDefault.end, 510 + BUFFER_ROWS);
});

test('calculateVirtualWindow stays at the first rows above the list and at the last rows past it', () => {
	assert.deepEqual(calculateVirtualWindow(-5000, 400, 40, 1000, 5), calculateVirtualWindow(0, 400, 40, 1000, 5));
	assert.deepEqual(calculateVirtualWindow(90000, 400, 40, 1000, 5), { start: 995, end: 1000, topPadding: 995 * 40, bottomPadding: 0 });
});

test('calculateVirtualWindow counts whole rows when a row holds several records', () => {
	// 100 records in 3 columns: 34 rows of 50px
	assert.deepEqual(calculateVirtualWindow(0, 200, 50, 100, 2, 3), { start: 0, end: 24, topPadding: 0, bottomPadding: 26 * 50 });
	assert.deepEqual(calculateVirtualWindow(500, 200, 50, 100, 2, 3), { start: 24, end: 48, topPadding: 8 * 50, bottomPadding: 18 * 50 });
	// The last row holds one record.
	assert.deepEqual(calculateVirtualWindow(1500, 200, 50, 100, 2, 3), { start: 84, end: 100, topPadding: 28 * 50, bottomPadding: 0 });
});
