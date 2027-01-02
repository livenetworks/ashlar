import test from 'node:test';
import assert from 'node:assert/strict';

import { attrList } from '../components/core/index.js';
import {
	formatHiddenColumns,
	hiddenColumnIndexes,
	toggleHiddenColumn
} from '../components/table/columns/src/table-columns-model.js';
import { installBundlerResolve, setupAttrObserver } from './_attr-observer-env.js';

// The component imports the core the way the bundler resolves it; Node does not on its own.
installBundlerResolve();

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

test('destroy() shows the cells of every row the table answers with, and of the tbody without an answer', async () => {
	const env = setupAttrObserver();
	try {
		await import('../components/table/columns/src/table-columns.js');
		const th = (name) => ({ hidden: false, getAttribute: () => name });
		const row = () => ({ cells: [{ hidden: false }, { hidden: true }] });
		const shown = (r) => r.cells.every((cell) => cell.hidden === false);
		const mountAndDestroy = (answer, tbodyRows) => {
			const attrs = { 'data-ashlar-table-columns': '', 'data-ashlar-table-columns-hidden': 'email' };
			const ths = [th('name'), th('email')];
			const parts = { thead: { querySelector: () => ({ querySelectorAll: () => ths }) }, tbody: { rows: tbodyRows } };
			const host = Object.assign(new EventTarget(), {
				nodeType: 1,
				attributes: Object.keys(attrs).map((name) => ({ name })),
				getAttribute: (name) => (name in attrs ? attrs[name] : null),
				hasAttribute: (name) => name in attrs,
				matches: (selector) => selector.slice(1, -1) in attrs,
				querySelector: (selector) => parts[selector] || null,
				querySelectorAll: () => [],
				closest: () => null,
				ownerDocument: globalThis.document
			});
			if (answer) host.addEventListener('ashlar-table:collect-rows', (e) => { e.detail.rows = answer; });
			window.Ashlar.ashlarTableColumns(host);
			assert.equal(ths[1].hidden, true, 'the column is hidden while the component lives');
			host.ashlarTableColumns.destroy();
			assert.equal(ths[1].hidden, false, 'its header cell is shown after destroy()');
		};

		const inDom = row();
		const outside = row();
		mountAndDestroy([inDom, outside], [inDom]);
		assert.ok(shown(inDom), 'a row in the DOM is shown');
		assert.ok(shown(outside), 'a row outside the DOM is shown');

		const only = row();
		mountAndDestroy(null, [only]);
		assert.ok(shown(only), 'without an answer the tbody rows are shown');
	} finally {
		env.restore();
	}
});

test('a list attribute is read by core attrList', () => {
	assert.deepEqual(attrList({ getAttribute: () => ' email , phone ,,email' }, 'x'), ['email', 'phone', 'email']);
});
