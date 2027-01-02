import test from 'node:test';
import assert from 'node:assert/strict';

import {
	adjacentLimits,
	columnReach,
	formatColumnWidths,
	parseColumnWidths,
	storedColumnLock
} from '../components/table/resize/src/table-resize-model.js';
import { installBundlerResolve, setupAttrObserver } from './_attr-observer-env.js';

installBundlerResolve();

test('parseColumnWidths validates count and positive numeric entries', () => {
	assert.deepEqual(parseColumnWidths('120,240.5,96', 3), [120, 240.5, 96]);
	assert.equal(parseColumnWidths('', 3), null);
	assert.equal(parseColumnWidths(null, 3), null);
	assert.equal(parseColumnWidths('120,240', 3), null);
	assert.equal(parseColumnWidths('a,b,c', 3), null);
	assert.equal(parseColumnWidths('0,10,10', 3), null);
	assert.equal(parseColumnWidths('-5,10,10', 3), null);
	assert.equal(parseColumnWidths('10,,10', 3), null);
});

test('formatColumnWidths rounds widths and joins with commas', () => {
	assert.equal(formatColumnWidths([120.4, 239.6]), '120,240');
});

test('adjacentLimits intersects column and neighbour bounds and locks when contradictory', () => {
	assert.deepEqual(
		adjacentLimits(200, 100, { min: 50, max: 400 }, { min: 80, max: 150 }),
		{ min: 150, max: 220 }
	);
	assert.deepEqual(
		adjacentLimits(200, 100, { min: 250, max: 400 }, { min: 80, max: 150 }),
		{ min: 200, max: 200 }
	);
});

test('columnReach gives the limits of a column and, in adjacent mode, the next visible neighbour', () => {
	const limits = [{ min: 50, max: Infinity }, { min: 40, max: 400 }, { min: 80, max: 400 }];

	assert.deepEqual(columnReach(0, [200, 100, 150], limits, 'independent'), { j: -1, min: 50, max: Infinity });
	assert.deepEqual(columnReach(0, [200, 100, 150], limits, 'adjacent'), { j: 1, min: 50, max: 260 });
	// A hidden neighbour is skipped.
	assert.deepEqual(columnReach(0, [200, 0, 150], limits, 'adjacent'), { j: 2, min: 50, max: 270 });
	// Nobody left to trade with: the column stays as it is.
	assert.deepEqual(columnReach(1, [200, 100, 0], limits, 'adjacent'), { j: -1, min: 100, max: 100 });
});

test('storedColumnLock emits px/sum for independent, percentages for adjacent, clamps, and skips hidden', () => {
	const limits = [
		{ min: 120, max: 500 },
		{ min: 40, max: 500 },
		{ min: 40, max: 500 }
	];

	// First width 100 is clamped to min 120; hidden middle cell skipped.
	assert.deepEqual(
		storedColumnLock([100, 200, 300], [50, 0, 50], 'independent', limits),
		{ columns: '101', cols: ['120px', '300px'], tableWidth: '420px' }
	);

	const adj = storedColumnLock([100, 200, 300], [50, 0, 50], 'adjacent', limits);
	assert.equal(adj.columns, '101');
	assert.equal(adj.tableWidth, '');
	assert.equal(adj.cols.length, 2);
	assert.ok(adj.cols.every((c) => c.endsWith('%')));
	const sum = adj.cols.reduce((acc, c) => acc + parseFloat(c), 0);
	assert.ok(Math.abs(sum - 100) < 0.01);

	assert.equal(storedColumnLock([100, 200, 300], [0, 0, 0], 'independent', limits), null);
});

test('data-ashlar-table-resize-label updates live and destroy() skips queued _syncAria layout reads', async () => {
	const env = setupAttrObserver();
	const saved = {
		getComputedStyle: globalThis.getComputedStyle,
		NodeFilter: globalThis.NodeFilter
	};
	globalThis.getComputedStyle = () => ({ minWidth: '0px', direction: 'ltr', tableLayout: 'auto' });
	globalThis.NodeFilter = { SHOW_TEXT: 4 };
	const makeHandleEl = () => {
		const attrs = {};
		return Object.assign(new EventTarget(), {
			setAttribute: (k, v) => { attrs[k] = String(v); },
			getAttribute: (k) => (k in attrs ? attrs[k] : null),
			remove: () => {}
		});
	};
	globalThis.document.createElement = () => makeHandleEl();
	globalThis.document.createTreeWalker = (el) => {
		let done = false;
		return {
			currentNode: { data: el._name },
			nextNode() {
				if (done) return false;
				done = true;
				return true;
			}
		};
	};
	try {
		await import('../components/table/resize/src/table-resize.js');
		let widthReads = 0;
		const makeTh = (name) => {
			const children = [];
			return {
				_name: name,
				colSpan: 1,
				get offsetWidth() { widthReads++; return 120; },
				getAttribute: () => null,
				appendChild: (node) => { children.push(node); },
				children
			};
		};
		const ths = [makeTh('Name'), makeTh('Role')];
		const table = { querySelector: () => null, style: { width: '' } };
		const attrs = { 'data-ashlar-table-resize': 'independent' };
		const host = Object.assign(new EventTarget(), {
			nodeType: 1,
			attributes: [{ name: 'data-ashlar-table-resize' }],
			getAttribute: (name) => (name in attrs ? attrs[name] : null),
			hasAttribute: (name) => name in attrs,
			matches: (selector) => selector.slice(1, -1) in attrs,
			querySelector: (selector) => {
				if (selector === 'table') return table;
				if (selector === 'thead') return { querySelector: () => ({ querySelectorAll: () => ths }) };
				return null;
			},
			querySelectorAll: () => [],
			closest: () => null,
			ownerDocument: globalThis.document
		});

		window.Ashlar.ashlarTableResize(host);
		assert.equal(ths[0].children[0].getAttribute('aria-label'), 'Resize column: Name');
		assert.equal(ths[1].children[0].getAttribute('aria-label'), 'Resize column: Role');

		// Update only data-ashlar-table-resize-label through the attribute observer.
		const oldLabel = attrs['data-ashlar-table-resize-label'] ?? null;
		attrs['data-ashlar-table-resize-label'] = 'Width';
		env.fire([{ type: 'attributes', target: host, attributeName: 'data-ashlar-table-resize-label', oldValue: oldLabel }]);
		assert.equal(ths[0].children[0].getAttribute('aria-label'), 'Width: Name');
		assert.equal(ths[1].children[0].getAttribute('aria-label'), 'Width: Role');

		// Destroy before the scheduled _syncAria microtask flushes: no offsetWidth reads should happen.
		await Promise.resolve();
		const readsAfterMount = widthReads;
		attrs['data-ashlar-table-resize-widths'] = '150,150';
		host.dispatchEvent(Object.assign(new Event('ashlar-table:lock-columns', { bubbles: false }), {
			detail: { adopted: false, natural: [120, 120], hostWidth: 400, lock: null }
		}));
		host.ashlarTableResize.destroy();
		await Promise.resolve();
		assert.equal(widthReads, readsAfterMount, 'destroy() before queued microtask prevents layout reads');
	} finally {
		globalThis.getComputedStyle = saved.getComputedStyle;
		globalThis.NodeFilter = saved.NodeFilter;
		env.restore();
	}
});
