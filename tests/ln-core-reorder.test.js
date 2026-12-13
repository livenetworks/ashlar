import test from 'node:test';
import assert from 'node:assert/strict';

import { longestIncreasingSubsequence, reorderChildren } from '../components/ln-core/reorder.js';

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

test('reorderChildren fast-bails with zero DOM mutations when order is unchanged and still cleans stray nodes', () => {
	let ops = 0;
	const makeParent = (initial) => {
		const p = {
			isConnected: false,
			firstChild: initial[0] || null,
			children() {
				const out = [];
				for (let n = this.firstChild; n; n = n.nextSibling) out.push(n);
				return out;
			},
			removeChild(c) {
				ops++;
				let prev = null, cur = this.firstChild;
				while (cur) {
					if (cur === c) {
						if (prev) prev.nextSibling = cur.nextSibling;
						else this.firstChild = cur.nextSibling;
						c.parentNode = null;
						c.nextSibling = null;
						return;
					}
					prev = cur;
					cur = cur.nextSibling;
				}
			},
			insertBefore(el, ref) {
				ops++;
				if (el.parentNode === this) this.removeChild(el);
				el.parentNode = this;
				if (!ref) {
					if (!this.firstChild) { this.firstChild = el; el.nextSibling = null; return; }
					let cur = this.firstChild;
					while (cur.nextSibling) cur = cur.nextSibling;
					cur.nextSibling = el;
					el.nextSibling = null;
				} else if (this.firstChild === ref) {
					el.nextSibling = ref;
					this.firstChild = el;
				} else {
					let cur = this.firstChild;
					while (cur && cur.nextSibling !== ref) cur = cur.nextSibling;
					el.nextSibling = ref;
					if (cur) cur.nextSibling = el;
				}
			}
		};
		for (let i = 0; i < initial.length; i++) {
			initial[i].parentNode = p;
			initial[i].nextSibling = initial[i + 1] || null;
		}
		return p;
	};

	const a = { id: 'a' }, b = { id: 'b' }, c = { id: 'c' }, stray = { id: 'text' };
	const parent = makeParent([a, b, c]);
	reorderChildren(parent, [a, b, c]);
	assert.equal(ops, 0, 'unchanged order performs zero DOM operations');

	// Stray trailing text node prevents fast bailout and is removed
	c.nextSibling = stray;
	stray.parentNode = parent;
	stray.nextSibling = null;
	reorderChildren(parent, [a, b, c]);
	assert.deepEqual(parent.children(), [a, b, c]);
	assert.equal(ops, 1, 'only the stray node is removed');
});
