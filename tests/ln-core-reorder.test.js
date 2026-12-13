import test from 'node:test';
import assert from 'node:assert/strict';

import { longestIncreasingSubsequence } from '../components/ln-core/reorder.js';

const isIncreasing = (seq) => seq.every((v, i) => i === 0 || seq[i - 1] < v);

function bruteLength(seq) {
	let best = 0;
	for (let mask = 0; mask < (1 << seq.length); mask++) {
		const picked = seq.filter((_, i) => mask & (1 << i));
		if (picked.length > best && isIncreasing(picked)) best = picked.length;
	}
	return best;
}

test('longestIncreasingSubsequence handles empty, sorted and reversed input', () => {
	assert.deepEqual(longestIncreasingSubsequence([]), []);
	assert.deepEqual(longestIncreasingSubsequence([0, 1, 2, 3]), [0, 1, 2, 3]);
	assert.equal(longestIncreasingSubsequence([3, 2, 1, 0]).length, 1);
});

test('rows moved by the usual edits stay few', () => {
	const range = (n) => Array.from({ length: n }, (_, i) => i);
	const moved = (seq) => seq.length - longestIncreasingSubsequence(seq).length;

	const swap = range(1000);
	[swap[1], swap[998]] = [swap[998], swap[1]];
	assert.equal(moved(swap), 2);

	const firstToEnd = [999].concat(range(999)); // target positions of the existing rows, in current order
	assert.equal(moved(firstToEnd), 1);

	const lastToFirst = range(1000).slice(1).concat(0);
	assert.equal(moved(lastToFirst), 1);
});

test('longestIncreasingSubsequence matches brute force on every permutation of 7', () => {
	const permute = (items) => items.length < 2 ? [items] : items.flatMap((x, i) =>
		permute(items.filter((_, j) => j !== i)).map((rest) => [x].concat(rest)));
	for (const seq of permute([0, 1, 2, 3, 4, 5, 6])) {
		const got = longestIncreasingSubsequence(seq);
		assert.ok(isIncreasing(got));
		assert.equal(got.length, bruteLength(seq));
	}
});
