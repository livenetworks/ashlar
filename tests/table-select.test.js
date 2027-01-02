import test from 'node:test';
import assert from 'node:assert/strict';

import {
	calculateSelectionState,
	toggleRowSelection,
	toggleSelectAll
} from '../components/table/select/src/table-select-model.js';
import { installBundlerResolve, setupAttrObserver } from './_attr-observer-env.js';

installBundlerResolve();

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

test('calculateSelectionState counts only ids in the selection and treats a missing list as empty', () => {
	assert.deepEqual(calculateSelectionState(['a', 'b'], ['a', 'z']), {
		totalCount: 2,
		selectedCount: 1,
		isAllSelected: false,
		isIndeterminate: true
	});
	const empty = calculateSelectionState([], new Set(['a']));
	assert.equal(empty.isAllSelected, false);
	assert.equal(empty.isIndeterminate, false);
	const base = new Set(['a']);
	const next = toggleRowSelection(base, null);
	assert.notEqual(next, base);
	assert.equal(next.size, 1);
});

test('toggleSelectAll touches only the ids it is given', () => {
	const selected = new Set(['kept', 'a']);
	const all = toggleSelectAll(selected, ['a', 'b'], true);
	assert.deepEqual([...all].sort(), ['a', 'b', 'kept']);
	assert.deepEqual([...toggleSelectAll(all, ['a', 'b'], false)], ['kept']);
});

test('select-all requests only filteredIds and stays unchecked on an empty filtered set', async () => {
	const env = setupAttrObserver();
	try {
		await import('../components/table/select/src/table-select.js');
		const allCheckbox = Object.assign(new EventTarget(), {
			tagName: 'INPUT',
			checked: false,
			indeterminate: false
		});
		const tbody = Object.assign(new EventTarget(), {
			querySelectorAll: () => []
		});
		const attrs = { 'data-ashlar-table-select': '' };
		const host = Object.assign(new EventTarget(), {
			nodeType: 1,
			attributes: [{ name: 'data-ashlar-table-select' }],
			getAttribute: (name) => (name in attrs ? attrs[name] : null),
			hasAttribute: (name) => name in attrs,
			matches: (selector) => selector.slice(1, -1) in attrs,
			querySelector: (selector) => {
				if (selector === '[data-ashlar-table-body]' || selector === 'tbody') return tbody;
				if (selector === '[data-ashlar-table-select-all] input[type="checkbox"]') return allCheckbox;
				return null;
			},
			querySelectorAll: () => [],
			closest: () => null,
			ownerDocument: globalThis.document
		});

		const collectDetails = [];
		host.addEventListener('ashlar-table:collect-rows', (e) => {
			collectDetails.push(Object.keys(e.detail));
		});
		const allEvents = [];
		host.addEventListener('ashlar-table-select:all', (e) => {
			allEvents.push(e.detail.selected);
		});

		window.Ashlar.ashlarTableSelect(host);
		collectDetails.length = 0;

		allCheckbox.checked = true;
		allCheckbox.dispatchEvent(new Event('change'));

		assert.deepEqual(collectDetails, [['filteredIds']], '_filteredIds requests only filteredIds');
		assert.equal(allCheckbox.checked, false, 'empty select-all stays unchecked');
		assert.equal(allCheckbox.indeterminate, false, 'empty select-all is not indeterminate');
		assert.deepEqual(allEvents, [false], 'select-all event reports false when no rows match');

		host.ashlarTableSelect.destroy();
	} finally {
		env.restore();
	}
});
