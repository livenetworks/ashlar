// ─── Minimal DOM Reordering ────────────────────────────────

// Longest strictly increasing subsequence of distinct integers; returns its values.
export function longestIncreasingSubsequence(seq) {
	const n = seq.length;
	const prev = new Int32Array(n);
	const tails = [];
	for (let i = 0; i < n; i++) {
		const v = seq[i];
		let lo = 0;
		let hi = tails.length;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (seq[tails[mid]] < v) lo = mid + 1;
			else hi = mid;
		}
		prev[i] = lo > 0 ? tails[lo - 1] : -1;
		tails[lo] = i;
	}
	const out = new Array(tails.length);
	let k = tails.length ? tails[tails.length - 1] : -1;
	for (let j = tails.length - 1; j >= 0; j--) {
		out[j] = seq[k];
		k = prev[k];
	}
	return out;
}

// moveBefore keeps focus, selection and iframe state; it needs both nodes in one live tree.
function _move(parent, el, ref) {
	if (parent.isConnected && typeof parent.moveBefore === 'function') parent.moveBefore(el, ref);
	else parent.insertBefore(el, ref);
}

/**
 * Makes the child nodes of `parent` exactly `ordered` (distinct elements), with the fewest
 * DOM operations: nodes not listed are removed, listed rows already in relative order stay,
 * the rest are moved, and each run of new elements is inserted in one operation.
 */
export function reorderChildren(parent, ordered) {
	let cur = parent.firstChild;
	let idx = 0;
	while (cur && idx < ordered.length && cur === ordered[idx]) {
		cur = cur.nextSibling;
		idx++;
	}
	if (!cur && idx === ordered.length) return;

	const target = new Map();
	for (let i = 0; i < ordered.length; i++) target.set(ordered[i], i);

	// Target positions of the wanted children, in their current document order.
	const present = [];
	let increasing = true;
	let unwanted = false;
	for (let n = parent.firstChild; n; n = n.nextSibling) {
		const t = target.get(n);
		if (t === undefined) {
			unwanted = true;
			continue;
		}
		if (present.length && t < present[present.length - 1]) increasing = false;
		present.push(t);
	}

	if (unwanted) {
		if (!present.length) {
			parent.textContent = '';
		} else {
			for (let n = parent.firstChild; n;) {
				const next = n.nextSibling;
				if (!target.has(n)) parent.removeChild(n);
				n = next;
			}
		}
	}

	// Rows in the longest increasing run keep their place; everything else is placed relative to them.
	const fixed = new Uint8Array(ordered.length);
	const stay = increasing ? present : longestIncreasingSubsequence(present);
	for (let i = 0; i < stay.length; i++) fixed[stay[i]] = 1;

	// Right to left, so the reference is always an element already in its final place.
	let ref = null;
	let run = null;
	let runFirst = null;
	for (let i = ordered.length - 1; i >= 0; i--) {
		const el = ordered[i];
		if (el.parentNode !== parent) {
			if (!run) run = document.createDocumentFragment();
			run.insertBefore(el, run.firstChild);
			runFirst = el;
			continue;
		}
		if (run) {
			parent.insertBefore(run, ref);
			run = null;
			ref = runFirst;
		}
		if (!fixed[i] && el.nextSibling !== ref) _move(parent, el, ref);
		ref = el;
	}
	if (run) parent.insertBefore(run, ref);
}
