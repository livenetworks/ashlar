import test from 'node:test';
import assert from 'node:assert/strict';

import { observeAttributes, observeLifecycle } from '../components/core/index.js';
import { setupAttrObserver, makeHost } from './_attr-observer-env.js';

function setupLifecycleObserver() {
	const saved = {
		window: globalThis.window,
		document: globalThis.document,
		observer: globalThis.MutationObserver
	};
	let callback = null;

	globalThis.MutationObserver = class {
		constructor(cb) { this.cb = cb; }
		observe(target, options) {
			if (options && options.childList) callback = this.cb;
		}
		disconnect() {}
	};
	globalThis.window = { Ashlar: {} };
	globalThis.document = {
		body: { nodeType: 1, querySelectorAll: () => [], matches: () => false, hasAttribute: () => false, querySelector: () => null },
		readyState: 'complete',
		addEventListener: () => {},
		contains: el => !!el._inDoc
	};

	return {
		fire: records => callback(records),
		restore() {
			globalThis.window = saved.window;
			globalThis.document = saved.document;
			globalThis.MutationObserver = saved.observer;
		}
	};
}

function makeNode(selector, inDoc = true) {
	return {
		nodeType: 1,
		_inDoc: inDoc,
		matches: q => q === selector,
		closest: q => (q === selector ? null : null),
		querySelectorAll: () => []
	};
}

test('observeAttributes and observeLifecycle both return a disposer function', () => {
	const attrEnv = setupAttrObserver();
	try {
		const disposeAttr = observeAttributes(['data-x'], () => {});
		assert.equal(typeof disposeAttr, 'function');
		disposeAttr();
	} finally {
		attrEnv.restore();
	}

	const lifeEnv = setupLifecycleObserver();
	try {
		const disposeLife = observeLifecycle({ query: '[data-x]' });
		assert.equal(typeof disposeLife, 'function');
		disposeLife();
	} finally {
		lifeEnv.restore();
	}
});

test('observeAttributes: handler fires before disposal and stops after disposal, cleaning empty key', () => {
	const env = setupAttrObserver();
	try {
		const calls = [];
		const dispose = observeAttributes(['data-x'], (el, name, oldVal) => {
			calls.push({ el, name, oldVal, val: el.getAttribute(name) });
		});

		const host = makeHost();
		env.fire([host.write('data-x', '1')]);
		assert.equal(calls.length, 1);
		assert.equal(calls[0].val, '1');
		assert.equal(globalThis.window.Ashlar._attrRegistry.byAttr.has('data-x'), true);

		dispose();
		assert.equal(globalThis.window.Ashlar._attrRegistry.byAttr.has('data-x'), false);

		env.fire([host.write('data-x', '2')]);
		assert.equal(calls.length, 1);
	} finally {
		env.restore();
	}
});

test('observeAttributes: multiple registrations on same attribute and repeated disposal', () => {
	const env = setupAttrObserver();
	try {
		let aCalls = 0;
		let bCalls = 0;
		const disposeA = observeAttributes(['data-x'], () => { aCalls++; });
		const disposeB = observeAttributes(['data-x'], () => { bCalls++; });

		const host = makeHost();
		env.fire([host.write('data-x', '1')]);
		assert.equal(aCalls, 1);
		assert.equal(bCalls, 1);

		disposeA();
		disposeA(); // idempotent second call
		assert.equal(globalThis.window.Ashlar._attrRegistry.byAttr.has('data-x'), true);

		env.fire([host.write('data-x', '2')]);
		assert.equal(aCalls, 1);
		assert.equal(bCalls, 2);

		disposeB();
		assert.equal(globalThis.window.Ashlar._attrRegistry.byAttr.has('data-x'), false);
	} finally {
		env.restore();
	}
});

test('observeAttributes: same (names, handler) pair registers two independent entries', () => {
	const env = setupAttrObserver();
	try {
		let calls = 0;
		const handler = () => { calls++; };
		const d1 = observeAttributes(['data-x'], handler);
		const d2 = observeAttributes(['data-x'], handler);

		const host = makeHost();
		env.fire([host.write('data-x', '1')]);
		assert.equal(calls, 2);

		d1();
		d1();
		env.fire([host.write('data-x', '2')]);
		assert.equal(calls, 3);

		d2();
		assert.equal(globalThis.window.Ashlar._attrRegistry.byAttr.has('data-x'), false);
	} finally {
		env.restore();
	}
});

test('observeAttributes: handler A disposing handler B mid-batch prevents B from running', () => {
	const env = setupAttrObserver();
	try {
		const order = [];
		let disposeB;
		const disposeA = observeAttributes(['data-x'], () => {
			order.push('A');
			disposeB();
		});
		disposeB = observeAttributes(['data-x'], () => {
			order.push('B');
		});

		const host = makeHost();
		env.fire([host.write('data-x', '1')]);
		assert.deepEqual(order, ['A']);
		assert.equal(globalThis.window.Ashlar._attrRegistry.byAttr.get('data-x').length, 1);

		disposeA();
		assert.equal(globalThis.window.Ashlar._attrRegistry.byAttr.has('data-x'), false);
	} finally {
		env.restore();
	}
});

test('observeLifecycle: onInit/onSubtreeChange/onDestroy run before disposal and stop after disposal', () => {
	const env = setupLifecycleObserver();
	try {
		const log = [];
		const dispose = observeLifecycle({
			query: '[data-widget]',
			onInit: node => log.push(['init', node]),
			onSubtreeChange: host => log.push(['subtree', host]),
			onDestroy: node => log.push(['destroy', node])
		});

		const node1 = makeNode('[data-widget]', true);
		node1.matches = q => q === '[data-widget]';
		const childTarget = {
			nodeType: 1,
			matches: () => false,
			closest: q => (q === '[data-widget]' ? node1 : null)
		};

		env.fire([{ type: 'childList', target: childTarget, addedNodes: [node1], removedNodes: [] }]);
		assert.equal(log.length, 2);
		assert.equal(log[0][0], 'subtree');
		assert.equal(log[1][0], 'init');

		node1._inDoc = false;
		env.fire([{ type: 'childList', target: null, addedNodes: [], removedNodes: [node1] }]);
		assert.equal(log.length, 3);
		assert.equal(log[2][0], 'destroy');

		dispose();
		dispose(); // idempotent

		const node2 = makeNode('[data-widget]', true);
		env.fire([{ type: 'childList', target: childTarget, addedNodes: [node2], removedNodes: [] }]);
		node2._inDoc = false;
		env.fire([{ type: 'childList', target: null, addedNodes: [], removedNodes: [node2] }]);
		assert.equal(log.length, 3);
		assert.equal(globalThis.window.Ashlar._lifecycleRegistry.length, 0);
		assert.equal(globalThis.window.Ashlar._subtreeRegistry.length, 0);
	} finally {
		env.restore();
	}
});

test('observeLifecycle: registering the same entry object twice is a no-op and runs once per node', () => {
	const env = setupLifecycleObserver();
	try {
		let initCount = 0;
		const entry = {
			query: '[data-item]',
			onInit: () => { initCount++; },
			onSubtreeChange: () => {}
		};

		const d1 = observeLifecycle(entry);
		const d2 = observeLifecycle(entry);

		assert.equal(d1, d2, 'duplicate registration returns the active disposer');
		assert.equal(globalThis.window.Ashlar._lifecycleRegistry.length, 1);
		assert.equal(globalThis.window.Ashlar._subtreeRegistry.length, 1);

		const node = makeNode('[data-item]', true);
		env.fire([{ type: 'childList', target: null, addedNodes: [node], removedNodes: [] }]);
		assert.equal(initCount, 1);

		d1();
		assert.equal(globalThis.window.Ashlar._lifecycleRegistry.length, 0);
		assert.equal(globalThis.window.Ashlar._subtreeRegistry.length, 0);

		// Re-registering the same entry after disposal clears _ashlarDisposed and works again
		const d3 = observeLifecycle(entry);
		env.fire([{ type: 'childList', target: null, addedNodes: [node], removedNodes: [] }]);
		assert.equal(initCount, 2);
		d1(); // old disposer must not affect new registration
		d2(); // duplicate old disposer must not affect new registration
		env.fire([{ type: 'childList', target: null, addedNodes: [node], removedNodes: [] }]);
		assert.equal(initCount, 3);
		d3();
	} finally {
		env.restore();
	}
});

test('observeLifecycle: entry A disposing entry B mid-batch prevents B callbacks in the same mutation', () => {
	const env = setupLifecycleObserver();
	try {
		const order = [];
		let disposeB;
		const disposeA = observeLifecycle({
			query: '[data-item]',
			onInit: () => {
				order.push('A-init');
				disposeB();
			},
			onSubtreeChange: () => {
				order.push('A-subtree');
				disposeB();
			},
			onDestroy: () => {
				order.push('A-destroy');
			}
		});
		disposeB = observeLifecycle({
			query: '[data-item]',
			onInit: () => { order.push('B-init'); },
			onSubtreeChange: () => { order.push('B-subtree'); },
			onDestroy: () => { order.push('B-destroy'); }
		});

		const node = makeNode('[data-item]', true);
		const target = { nodeType: 1, matches: q => q === '[data-item]', closest: () => null };
		env.fire([{ type: 'childList', target, addedNodes: [node], removedNodes: [] }]);
		assert.deepEqual(order, ['A-subtree', 'A-init']);

		node._inDoc = false;
		env.fire([{ type: 'childList', target: null, addedNodes: [], removedNodes: [node] }]);
		assert.deepEqual(order, ['A-subtree', 'A-init', 'A-destroy']);

		disposeA();
	} finally {
		env.restore();
	}
});
