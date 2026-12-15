import test from 'node:test';
import assert from 'node:assert/strict';

import { registerComponent, observeAttributes, setDebugSink } from '../components/core/index.js';
import { setupAttrObserver, makeHost } from './_attr-observer-env.js';

const flushMicrotasks = () => new Promise(resolve => queueMicrotask(resolve));

test('attributeFilter starts as union of exact-name keys and batches burst registrations into one refresh', async () => {
	const env = setupAttrObserver();
	try {
		registerComponent('data-ashlar-alpha', 'ashlarAlpha', function Alpha(dom) { dom.ashlarAlpha = this; }, 'ashlar-alpha', {
			attributes: {
				'data-ashlar-alpha': { type: 'marker' },
				'data-ashlar-alpha-mode': { type: 'string', effect: () => {} }
			}
		});

		const initialFilter = env.filter();
		assert.ok(Array.isArray(initialFilter), 'attributeFilter must be an array in production');
		assert.deepEqual(initialFilter.sort(), ['data-ashlar-alpha', 'data-ashlar-alpha-mode']);
		assert.equal(env.counts().observe, 1);

		// Burst of three late registrations in one synchronous turn
		registerComponent('data-ashlar-beta', 'ashlarBeta', function Beta(dom) { dom.ashlarBeta = this; }, 'ashlar-beta', {
			attributes: {
				'data-ashlar-beta': { type: 'marker' },
				'data-ashlar-beta-step': { type: 'integer', effect: () => {} }
			}
		});
		observeAttributes(['data-ashlar-gamma'], () => {});
		observeAttributes(['data-ashlar-delta'], () => {});

		await flushMicrotasks();

		assert.equal(env.counts().observe, 2, 'burst of registrations re-observes exactly once');
		assert.equal(env.counts().disconnect, 1);
		assert.deepEqual(env.filter().sort(), [
			'data-ashlar-alpha',
			'data-ashlar-alpha-mode',
			'data-ashlar-beta',
			'data-ashlar-beta-step',
			'data-ashlar-delta',
			'data-ashlar-gamma'
		]);
	} finally {
		env.restore();
	}
});

test('late registration is observed after microtask refresh', async () => {
	const env = setupAttrObserver();
	try {
		registerComponent('data-ashlar-first', 'ashlarFirst', function First(dom) { dom.ashlarFirst = this; }, 'ashlar-first', {
			attributes: { 'data-ashlar-first': { type: 'marker' } }
		});
		assert.deepEqual(env.filter(), ['data-ashlar-first']);

		const seen = [];
		observeAttributes(['data-ashlar-late'], (el, name) => {
			seen.push({ name, val: el.getAttribute(name) });
		});
		await flushMicrotasks();

		assert.ok(env.filter().includes('data-ashlar-late'));
		const host = makeHost();
		env.fire([host.write('data-ashlar-late', 'ready')]);
		assert.deepEqual(seen, [{ name: 'data-ashlar-late', val: 'ready' }]);
	} finally {
		env.restore();
	}
});

test('wildcard reactive entry forces unfiltered observation', async () => {
	const env = setupAttrObserver();
	try {
		registerComponent('data-ashlar-one', 'ashlarOne', function One(dom) { dom.ashlarOne = this; }, 'ashlar-one', {
			attributes: { 'data-ashlar-one': { type: 'marker' } }
		});
		assert.ok(Array.isArray(env.filter()));

		// Legacy onAttrChange without attributes -> wildcard
		registerComponent('data-ashlar-wild', 'ashlarWild', function Wild(dom) { dom.ashlarWild = this; }, 'ashlar-wild', {
			onAttrChange: () => {}
		});
		await flushMicrotasks();

		assert.equal(env.filter(), null, 'attributeFilter must be omitted when reactiveWildcard is non-empty');
	} finally {
		env.restore();
	}
});

test('debug sink activation switches to unfiltered and deactivation restores attributeFilter', async () => {
	const env = setupAttrObserver();
	try {
		registerComponent('data-ashlar-dbg', 'ashlarDbg', function Dbg(dom) { dom.ashlarDbg = this; }, 'ashlar-dbg', {
			attributes: { 'data-ashlar-dbg': { type: 'marker' } }
		});
		assert.deepEqual(env.filter(), ['data-ashlar-dbg']);

		setDebugSink(() => {});
		await flushMicrotasks();
		assert.equal(env.filter(), null, 'active debug sink requires unfiltered observation');

		setDebugSink(null);
		await flushMicrotasks();
		assert.deepEqual(env.filter(), ['data-ashlar-dbg'], 'clearing debug sink restores attributeFilter');
	} finally {
		env.restore();
	}
});

test('disposer shrinks attributeFilter and keeps safe fallback when registry empties', async () => {
	const env = setupAttrObserver();
	try {
		const disposeA = observeAttributes(['data-ashlar-a'], () => {});
		const disposeB = observeAttributes(['data-ashlar-b'], () => {});
		await flushMicrotasks();
		assert.deepEqual(env.filter().sort(), ['data-ashlar-a', 'data-ashlar-b']);

		disposeA();
		await flushMicrotasks();
		assert.deepEqual(env.filter(), ['data-ashlar-b']);

		disposeB();
		await flushMicrotasks();
		assert.deepEqual(env.filter(), ['data-ashlar-debug'], 'never passes empty attributeFilter array');
	} finally {
		env.restore();
	}
});

test('pending records emitted before microtask refresh are drained and handled via takeRecords()', async () => {
	const env = setupAttrObserver();
	try {
		const handled = [];
		observeAttributes(['data-ashlar-early'], (el, name) => {
			handled.push({ name, val: el.getAttribute(name) });
		});

		const host = makeHost();
		// Simulate a mutation queued in the browser right before a late registration refreshes the observer
		env.queuePending([host.write('data-ashlar-early', 'preserved')]);
		observeAttributes(['data-ashlar-late-2'], () => {});

		await flushMicrotasks();

		assert.deepEqual(handled, [{ name: 'data-ashlar-early', val: 'preserved' }]);
		assert.deepEqual(env.filter().sort(), ['data-ashlar-early', 'data-ashlar-late-2']);
	} finally {
		env.restore();
	}
});

test('attribute writes from pending handlers survive a filter refresh', async () => {
	const env = setupAttrObserver();
	try {
		const host = makeHost();
		const handled = [];
		observeAttributes(['data-ashlar-trigger'], el => {
			const name = 'data-ashlar-followup';
			const record = el.write(name, 'ready');
			if (env.filter().includes(name)) env.queuePending([record]);
		});
		observeAttributes(['data-ashlar-followup'], (el, name) => {
			handled.push(el.getAttribute(name));
		});
		await flushMicrotasks();

		env.queuePending([host.write('data-ashlar-trigger', 'start')]);
		observeAttributes(['data-ashlar-late'], () => {});
		await flushMicrotasks();
		env.deliverPending();

		assert.deepEqual(handled, ['ready']);
	} finally {
		env.restore();
	}
});
