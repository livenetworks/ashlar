import test from 'node:test';
import assert from 'node:assert/strict';

import { attrList } from '../components/core/index.js';
import {
	formatHiddenColumns,
	hiddenColumnIndexes,
	toggleHiddenColumn
} from '../components/table/columns/src/table-columns-model.js';

test('formatHiddenColumns joins names in order, drops duplicates, and returns \'\' when none', () => {
	assert.equal(formatHiddenColumns(['email', 'phone']), 'email,phone');
	assert.equal(formatHiddenColumns(['email', 'email', 'phone']), 'email,phone');
	assert.equal(formatHiddenColumns([]), '');
});

test('toggleHiddenColumn hides by adding and shows by removing, keeping every other name', () => {
	const input = Object.freeze(['a', 'b']);
	assert.deepEqual(toggleHiddenColumn(input, 'c', false), ['a', 'b', 'c']);
	assert.deepEqual(toggleHiddenColumn(input, 'a', true), ['b']);
	assert.deepEqual(toggleHiddenColumn(Object.freeze(['a']), 'a', false), ['a']);
	assert.deepEqual(toggleHiddenColumn(Object.freeze(['a']), 'z', true), ['a']);
	assert.deepEqual(input, ['a', 'b']);
});

test('hiddenColumnIndexes maps names to header positions', () => {
	assert.deepEqual(hiddenColumnIndexes(['email', 'phone'], ['name', 'email', 'phone', 'status']), new Set([1, 2]));
	assert.deepEqual(hiddenColumnIndexes([], ['name', 'email', 'phone', 'status']), new Set());
	assert.deepEqual(hiddenColumnIndexes(['missing'], ['name', 'email']), new Set());
	assert.deepEqual(hiddenColumnIndexes(['x'], [null, 'x', '']), new Set([1]));
	assert.deepEqual(hiddenColumnIndexes(['null'], [null]), new Set());
});

test('a list attribute is read by core attrList', () => {
	assert.deepEqual(attrList({ getAttribute: () => ' email , phone ,,email' }, 'x'), ['email', 'phone', 'email']);
});
