import test from 'node:test';
import assert from 'node:assert/strict';

import {
	arraysDiffer,
	decodeRangeValues,
	deriveActiveFilters,
	diffRangeState,
	encodeRangeValues,
	evaluateRowFilters,
	rangeToRecordBounds,
	resolveColumnIndex
} from '../components/filter/src/filter-model.js';

test('arraysDiffer checks equality and differences between arrays', () => {
	assert.equal(arraysDiffer(['a', 'b'], ['a', 'b']), false);
	assert.equal(arraysDiffer([], []), false);
	assert.equal(arraysDiffer(['a'], ['a', 'b']), true);
	assert.equal(arraysDiffer(['a', 'c'], ['a', 'b']), true);
	assert.equal(arraysDiffer(null, ['a']), true);
});

test('evaluateRowFilters evaluates AND across columns and OR within columns', () => {
	const filters = {
		status: { col: 1, values: ['active', 'pending'] },
		role: { col: 2, values: ['admin'] }
	};

	// Row 1: status="active", role="admin" -> Match
	assert.equal(evaluateRowFilters({ 1: 'Active', 2: 'Admin' }, filters), true);

	// Row 2: status="pending", role="admin" -> Match
	assert.equal(evaluateRowFilters({ 1: 'pending', 2: 'Admin' }, filters), true);

	// Row 3: status="archived", role="admin" -> Fails status
	assert.equal(evaluateRowFilters({ 1: 'archived', 2: 'Admin' }, filters), false);

	// Row 4: status="active", role="member" -> Fails role
	assert.equal(evaluateRowFilters({ 1: 'active', 2: 'Member' }, filters), false);

	// Empty filters -> Match
	assert.equal(evaluateRowFilters({ 1: 'anything' }, {}), true);
});

test('deriveActiveFilters extracts active key and checked non-reset values', () => {
	const descriptors = [
		{ key: 'status', value: '', checked: false, isReset: true },
		{ key: 'status', value: 'active', checked: true, isReset: false },
		{ key: 'status', value: 'pending', checked: true, isReset: false },
		{ key: 'status', value: 'archived', checked: false, isReset: false }
	];

	const result = deriveActiveFilters(descriptors);
	assert.equal(result.key, 'status');
	assert.deepEqual(result.values, ['active', 'pending']);

	// All reset / unchecked
	const resetDescriptors = [
		{ key: 'status', value: '', checked: true, isReset: true }
	];
	const resetResult = deriveActiveFilters(resetDescriptors);
	assert.deepEqual(resetResult.values, []);
});

test('resolveColumnIndex resolves column index across multiple scenarios', () => {
	// Explicit column index
	assert.equal(resolveColumnIndex(null, null, 'category', 3), 3);

	// Filter DOM with data-ashlar-filter-col
	const mockDomWithCol = {
		getAttribute: (attr) => attr === 'data-ashlar-filter-col' ? '2' : null,
		closest: () => null
	};
	assert.equal(resolveColumnIndex(null, mockDomWithCol, 'category', null), 2);

	// Header matching data-ashlar-table-filter-col
	const mockTable = {
		querySelectorAll: (sel) => [
			{ cellIndex: 0, getAttribute: () => null, childNodes: [], textContent: '#' },
			{ cellIndex: 1, getAttribute: () => null, childNodes: [], textContent: 'Product' },
			{ cellIndex: 2, getAttribute: (attr) => attr === 'data-ashlar-table-filter-col' ? 'category' : null, childNodes: [], textContent: 'Category' },
			{ cellIndex: 3, getAttribute: () => null, childNodes: [], textContent: 'Price' }
		]
	};
	assert.equal(resolveColumnIndex(mockTable, null, 'category', null), 2);

	// Header matching text content
	assert.equal(resolveColumnIndex(mockTable, null, 'price', null), 3);

	// Unresolvable returns null
	assert.equal(resolveColumnIndex(mockTable, null, 'unknown', null), null);
});

test('evaluateRowFilters supports row attribute fallback', () => {
	const filters = {
		category: { col: null, values: ['electronics'], attr: 'data-category' }
	};

	const matchingRow = {
		getAttribute: (attr) => attr === 'data-category' ? 'electronics' : null
	};
	const nonMatchingRow = {
		getAttribute: (attr) => attr === 'data-category' ? 'furniture' : null
	};

	assert.equal(evaluateRowFilters({}, filters, matchingRow), true);
	assert.equal(evaluateRowFilters({}, filters, nonMatchingRow), false);
});


test('range codec encodes typed bounds and decodes them back', () => {
	assert.equal(encodeRangeValues('2026-01-01', '2026-01-31'), '2026-01-01..2026-01-31');
	assert.equal(encodeRangeValues('', '20'), '..20');
	assert.equal(encodeRangeValues('1.5', ''), '1.5..');
	assert.equal(encodeRangeValues('', ''), null);
	assert.equal(encodeRangeValues('  ', null), null);
	assert.equal(encodeRangeValues(0, 10), '0..10');
	assert.deepEqual(decodeRangeValues('2026-01-01..2026-01-31'), { min: '2026-01-01', max: '2026-01-31' });
	assert.deepEqual(decodeRangeValues('..20'), { min: '', max: '20' });
	assert.deepEqual(decodeRangeValues('1.5..'), { min: '1.5', max: '' });
	assert.deepEqual(decodeRangeValues('0..10'), { min: '0', max: '10' });
	assert.deepEqual(decodeRangeValues(null), { min: '', max: '' });
	assert.deepEqual(decodeRangeValues(''), { min: '', max: '' });
	assert.deepEqual(decodeRangeValues('1.5'), { min: '', max: '' });
});

test('range codec round-trips through URLSearchParams unescaped', () => {
	const p = new URLSearchParams();
	p.set('updated', encodeRangeValues('2026-01-01', ''));
	assert.equal(p.toString(), 'updated=2026-01-01..');
	assert.deepEqual(decodeRangeValues(new URLSearchParams(p.toString()).get('updated')), { min: '2026-01-01', max: '' });
});

test('rangeToRecordBounds converts numbers, swaps, scales and treats blanks as open', () => {
	assert.deepEqual(rangeToRecordBounds('5', '20', 'number', 's', 1), { min: '5', max: '20' });
	assert.deepEqual(rangeToRecordBounds('20', '5', 'number', 's', 1), { min: '5', max: '20' });
	assert.deepEqual(rangeToRecordBounds('1.5', '', 'number', 's', 1048576), { min: '1572864', max: '' });
	assert.deepEqual(rangeToRecordBounds('abc', '3', 'number', 's', 1), { min: '', max: '3' });
	assert.deepEqual(rangeToRecordBounds('', '', 'number', 's', 1), { min: '', max: '' });
	assert.deepEqual(rangeToRecordBounds('0', '', 'number', 's', 1), { min: '0', max: '' });
	assert.deepEqual(rangeToRecordBounds(0, '', 'number', 's', 1), { min: '0', max: '' });
	assert.deepEqual(rangeToRecordBounds('   ', '5', 'number', 's', 1), { min: '', max: '5' });
	assert.deepEqual(rangeToRecordBounds('-5', '-1', 'number', 's', 1), { min: '-5', max: '-1' });
	assert.deepEqual(rangeToRecordBounds('2', '4', 'number', 's', 0), { min: '2', max: '4' });
	assert.deepEqual(rangeToRecordBounds('2', '4', 'number', 's', -1), { min: '2', max: '4' });
	assert.deepEqual(rangeToRecordBounds('1.15', '', 'number', 's', 100), { min: '115', max: '' });
});

test('diffRangeState decides between emit, state-only and nothing', () => {
	assert.deepEqual(diffRangeState(null, 'f', ['', ''], null), { changed: false, boundsChanged: false, reset: false });
	assert.deepEqual(diffRangeState(null, 'f', ['5', ''], '5..'), { changed: true, boundsChanged: true, reset: false });
	assert.deepEqual(diffRangeState({ key: 'f', values: ['5', '20'], state: '20..5' }, 'f', ['5', '20'], '5..20'), { changed: true, boundsChanged: false, reset: false });
	assert.deepEqual(diffRangeState({ key: 'f', values: ['5', ''], state: '5..' }, 'f', ['', ''], null), { changed: true, boundsChanged: true, reset: true });
	assert.deepEqual(diffRangeState({ key: 'f', values: ['5', ''], state: '5..' }, 'f', ['5', ''], '5..'), { changed: false, boundsChanged: false, reset: false });
});

test('rangeToRecordBounds converts dates to local-day bounds, DST safe', () => {
	const prevTZ = process.env.TZ;
	process.env.TZ = 'Europe/Skopje';
	try {
		const span = (a, b, unit) => {
			const r = rangeToRecordBounds(a, b, 'date', unit, 1);
			return Number(r.max) - Number(r.min) + 1;
		};
		const r = rangeToRecordBounds('2026-01-05', '2026-01-05', 'date', 's', 1);
		assert.equal(r.min, String(new Date(2026, 0, 5).getTime() / 1000));
		assert.equal(Number(r.max) - Number(r.min) + 1, 86400);
		assert.equal(span('2026-03-29', '2026-03-29', 's'), 82800);
		assert.equal(span('2026-10-25', '2026-10-25', 's'), 90000);
		assert.equal(span('2026-01-05', '2026-01-05', 'ms'), 86400000);
		const swapped = rangeToRecordBounds('2026-01-10', '2026-01-01', 'date', 's', 1);
		assert.deepEqual(swapped, rangeToRecordBounds('2026-01-01', '2026-01-10', 'date', 's', 1));
		assert.equal(swapped.min, String(new Date(2026, 0, 1).getTime() / 1000));
		assert.equal(swapped.max, String(new Date(2026, 0, 11).getTime() / 1000 - 1));
		assert.equal(rangeToRecordBounds('2026-01-05', '', 'date', 's', 1).max, '');
	} finally {
		if (prevTZ === undefined) delete process.env.TZ;
		else process.env.TZ = prevTZ;
	}
});
