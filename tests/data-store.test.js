import test from 'node:test';
import assert from 'node:assert/strict';

import {
	aggregateRecords,
	decorateRecords,
	filterRecords,
	queryRecords,
	searchRecords,
	sortRecords,
	parseSeedRecords
} from '../components/data-store/src/data-store-model.js';

const SAMPLE_RECORDS = [
	{ id: 1, name: 'Alice Smith', department: 'Engineering', salary: 90000, active: true },
	{ id: 2, name: 'Bob Jones', department: 'Design', salary: 75000, active: false },
	{ id: 3, name: 'Charlie Brown', department: 'Engineering', salary: 85000, active: true },
	{ id: 4, name: 'Diana Prince', department: 'Product', salary: 95000, active: true }
];

test('sortRecords sorts records accurately with null safety', () => {
	const sortedSalaryDesc = sortRecords(SAMPLE_RECORDS, { field: 'salary', direction: 'desc' });
	assert.equal(sortedSalaryDesc[0].name, 'Diana Prince');
	assert.equal(sortedSalaryDesc[3].name, 'Bob Jones');

	const recordsWithNull = [
		{ id: 1, name: 'B' },
		{ id: 2, name: null },
		{ id: 3, name: 'A' }
	];
	const sortedNulls = sortRecords(recordsWithNull, { field: 'name', direction: 'asc' });
	assert.equal(sortedNulls[0].name, null);
	assert.equal(sortedNulls[1].name, 'A');
	assert.equal(sortedNulls[2].name, 'B');

	// Numeric sorting with negative numbers and null
	const numericRecords = [
		{ id: 1, val: 100 },
		{ id: 2, val: -500 },
		{ id: 3, val: null },
		{ id: 4, val: 0 },
		{ id: 5, val: -50 }
	];
	const sortedNumericAsc = sortRecords(numericRecords, { field: 'val', direction: 'asc' });
	// In numeric comparison, null parses to 0: -500 < -50 < (null -> 0, 0) < 100
	assert.equal(sortedNumericAsc[0].val, -500);
	assert.equal(sortedNumericAsc[1].val, -50);
	assert.equal(sortedNumericAsc[4].val, 100);
});

test('filterRecords filters records by matching active filter arrays', () => {
	const filtered = filterRecords(SAMPLE_RECORDS, { department: ['Engineering'] });
	assert.equal(filtered.length, 2);
	assert.deepEqual(filtered.map(r => r.name), ['Alice Smith', 'Charlie Brown']);

	const multiFiltered = filterRecords(SAMPLE_RECORDS, {
		department: ['Engineering', 'Product'],
		active: ['true']
	});
	assert.equal(multiFiltered.length, 3);
});

test('searchRecords matches AND tokens across multiple specified search fields', () => {
	const searchFields = ['name', 'department'];

	const results = searchRecords(SAMPLE_RECORDS, 'alice engineering', searchFields);
	assert.equal(results.length, 1);
	assert.equal(results[0].name, 'Alice Smith');

	const partial = searchRecords(SAMPLE_RECORDS, 'brown', searchFields);
	assert.equal(partial.length, 1);
	assert.equal(partial[0].name, 'Charlie Brown');
});

test('aggregateRecords computes count, sum, and avg on numeric fields', () => {
	assert.equal(aggregateRecords(SAMPLE_RECORDS, 'salary', 'count'), 4);
	assert.equal(aggregateRecords(SAMPLE_RECORDS, 'salary', 'sum'), 345000);
	assert.equal(aggregateRecords(SAMPLE_RECORDS, 'salary', 'avg'), 86250);
});

test('queryRecords orchestrates filter -> search -> sort -> slice', () => {
	const result = queryRecords(
		SAMPLE_RECORDS,
		{
			filters: { active: ['true'] },
			search: 'Engineering',
			sort: { field: 'salary', direction: 'desc' },
			offset: 0,
			limit: 1
		},
		['department']
	);

	assert.equal(result.total, 4);
	assert.equal(result.filtered, 2); // 2 active engineering records
	assert.equal(result.records.length, 1);
	assert.equal(result.records[0].name, 'Alice Smith'); // 90000 > 85000
});

test('decorateRecords adds computed fields safely', () => {
	const decorated = decorateRecords(SAMPLE_RECORDS.slice(0, 1), {
		fullNameAndRole: r => `${r.name} (${r.department})`
	});
	assert.equal(decorated[0].fullNameAndRole, 'Alice Smith (Engineering)');
});

test('parseSeedRecords parses valid JSON array and handles empty or invalid strings safely', () => {
	const validJson = '[{"id": 1, "name": "Test 1"}, {"id": 2, "name": "Test 2"}]';
	const parsed = parseSeedRecords(validJson);
	assert.equal(Array.isArray(parsed), true);
	assert.equal(parsed.length, 2);
	assert.equal(parsed[0].name, 'Test 1');

	assert.equal(parseSeedRecords(''), null);
	assert.equal(parseSeedRecords('   '), null);
	assert.equal(parseSeedRecords(null), null);
	assert.equal(parseSeedRecords('{"not": "an array"}'), null);
	assert.equal(parseSeedRecords('invalid-json'), null);
});

test('seed uses typed IndexedDB order and the last record per key', () => {
	const input = [{ id: '7' }, { id: 7 }, { id: 2 }, { id: 7, name: 'last' }, { id: '10' }];
	assert.deepEqual(parseSeedRecords(JSON.stringify(input)), [input[2], input[3], input[4], input[0]]);
	assert.equal(parseSeedRecords('[{"id":2},{}]'), null);
	assert.equal(parseSeedRecords('[null]'), null);
});

const RANGE_RECORDS = [
	{ id: 1, size: 100, pages: '12.5', updated_at: 1767614400, tags: ['3', '7'], status: 'Approved', title: 'Alpha' },
	{ id: 2, size: 200, pages: 4, updated_at: 1768219200, tags: ['7'], status: 'Draft', title: 'Beta' },
	{ id: 3, size: '', pages: null, updated_at: 1768910400, tags: [], status: 'Approved', title: 'Gamma' },
	{ id: 4, size: 300, pages: 'n/a', updated_at: 1769601600, tags: ['9'], status: 'Approved', title: 'Delta' },
	{ id: 5, pages: '  ', tags: ['3'], status: 'Draft', title: 'Alpha two' },
	{ id: 6, size: 0, pages: -3, updated_at: 1767225600, tags: ['7', '9'], status: 'Draft', title: 'Zero' }
];

test('filterRecords range bounds and any-of arrays', () => {
	const ids = r => r.map(x => x.id);
	const cases = [
		[{'size[min]':['200']}, [2, 4]],
		[{'size[max]':['200']}, [1, 2, 6]],
		[{'size[min]':['100'],'size[max]':['200']}, [1, 2]],
		[{'size[min]':['0']}, [1, 2, 4, 6]],
		[{'pages[min]':['10']}, [1]],
		[{'pages[max]':['100']}, [1, 2, 6]],
		[{'pages[max]':['-1']}, [6]],
		[{'pages[min]':['-5'],'pages[max]':['0']}, [6]],
		[{'updated_at[min]':['1768219200']}, [2, 3, 4]],
		[{'updated_at[max]':['1767614400']}, [1, 6]],
		[{'size[min]':['abc']}, []],
		[{'size[min]':['']}, []],
		[{'size[min]':['   ']}, []],
		[{'size[max]':['Infinity']}, []],
		[{}, [1, 2, 3, 4, 5, 6]],
		[{tags:['3']}, [1, 5]],
		[{tags:['3','9']}, [1, 4, 5, 6]],
		[{tags:['7'], status:['Approved']}, [1]],
		[{tags:['3'], 'size[max]':['150']}, [1]]
	];
	for (const [filters, expected] of cases) {
		assert.deepEqual(ids(filterRecords(RANGE_RECORDS, filters)), expected, JSON.stringify(filters));
	}
});

test('queryRecords applies any-of filters before search and sort', () => {
	const result = queryRecords(
		RANGE_RECORDS,
		{ filters: { tags: ['3'] }, search: 'alpha', sort: { field: 'id', direction: 'desc' } },
		['title']
	);
	assert.equal(result.filtered, 2);
	assert.equal(result.total, 6);
	assert.deepEqual(result.records.map(x => x.id), [5, 1]);
});
