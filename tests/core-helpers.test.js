import test from 'node:test';
import assert from 'node:assert/strict';

import {
	calculateProgress,
	columnHeaderCells,
	columnLock,
	compareValues,
	detectValueType,
	isEditableTarget,
	isTargetDisabled,
	isUsableTarget,
	shouldIgnoreClick,
	registerComponent,
	observeLifecycle,
	findElements,
	readValue,
	setHidden,
	setNumberValue,
	restoreHidden,
	fill,
	renderList,
	createKeyPool,
	htmlRecordKey,
	recordSelectionId,
	recordSelectionIds,
	staleDelivery
} from '../components/core/index.js';

test('observeLifecycle rejects an entry without a query', () => {
	assert.throws(() => observeLifecycle({ onInit: () => {} }), /requires a "query"/);
	assert.throws(() => observeLifecycle(), /requires a "query"/);
});

test('shouldIgnoreClick detects modified clicks and non-primary mouse buttons', () => {
	assert.equal(shouldIgnoreClick({ button: 0 }), false);
	assert.equal(shouldIgnoreClick(null), true);
	assert.equal(shouldIgnoreClick({ button: 0, ctrlKey: true }), true);
	assert.equal(shouldIgnoreClick({ button: 0, metaKey: true }), true);
	assert.equal(shouldIgnoreClick({ button: 0, shiftKey: true }), true);
	assert.equal(shouldIgnoreClick({ button: 0, altKey: true }), true);
	assert.equal(shouldIgnoreClick({ button: 1 }), true); // Middle click
	assert.equal(shouldIgnoreClick({ button: 2 }), true); // Right click
});

test('isTargetDisabled detects disabled elements and inert containers', () => {
	assert.equal(isTargetDisabled(null), true);
	assert.equal(isTargetDisabled({ disabled: true }), true);

	const ariaDisabledElement = {
		getAttribute: (name) => name === 'aria-disabled' ? 'true' : null
	};
	assert.equal(isTargetDisabled(ariaDisabledElement), true);

	const inertElement = {
		closest: (selector) => selector === '[inert]' ? {} : null
	};
	assert.equal(isTargetDisabled(inertElement), true);

	const normalElement = {
		disabled: false,
		getAttribute: () => null,
		closest: () => null
	};
	assert.equal(isTargetDisabled(normalElement), false);
});

test('isEditableTarget identifies form controls and contenteditable surfaces', () => {
	assert.equal(isEditableTarget(null), false);
	assert.equal(isEditableTarget({ tagName: 'INPUT' }), true);
	assert.equal(isEditableTarget({ tagName: 'TEXTAREA' }), true);
	assert.equal(isEditableTarget({ tagName: 'SELECT' }), true);
	assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
	assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: false, closest: () => null }), false);

	const nestedInInput = {
		closest: (selector) => selector.includes('input') ? {} : null
	};
	assert.equal(isEditableTarget(nestedInInput), true);
});

test('detectValueType determines numeric vs string column comparison types', () => {
	assert.equal(detectValueType([]), 'string');
	assert.equal(detectValueType([10, 20, 30]), 'number');
	assert.equal(detectValueType(['10', '20.5', '300']), 'number');
	assert.equal(detectValueType(['10', 'abc', '300']), 'string');
	assert.equal(detectValueType(['', null, '15', undefined]), 'number');
});

test('compareValues performs type-sensitive comparisons', () => {
	assert.equal(compareValues('10', '2', 'number'), 8);
	assert.equal(compareValues('2', '10', 'number'), -8);
	assert.equal(compareValues('10', '10', 'number'), 0);

	assert.equal(compareValues('apple', 'banana', 'string'), -1);
	assert.equal(compareValues('banana', 'apple', 'string'), 1);
	assert.equal(compareValues('apple', 'apple', 'string'), 0);
});

test('readValue prioritizes native value, then data-ashlar-value, then datetime on <time>, then textContent', () => {
	// 1. native value (e.g. on <data>, <time>, or any element, takes precedence over data-ashlar-value)
	const dataEl = {
		tagName: 'DATA',
		hasAttribute: (name) => name === 'value' || name === 'data-ashlar-value',
		getAttribute: (name) => name === 'value' ? '42' : '999',
		textContent: ' 42 units '
	};
	assert.equal(readValue(dataEl), '42');

	// 2. data-ashlar-value on td or any element without native value
	const tdWithValue = {
		tagName: 'TD',
		hasAttribute: (name) => name === 'data-ashlar-value',
		getAttribute: (name) => name === 'data-ashlar-value' ? '1250.50' : null,
		textContent: ' $1,250.50 '
	};
	assert.equal(readValue(tdWithValue), '1250.50');

	// 3. <time> with datetime attribute
	const timeEl = {
		tagName: 'TIME',
		hasAttribute: (name) => name === 'datetime',
		getAttribute: (name) => name === 'datetime' ? '2026-07-25' : null,
		textContent: ' 25.07.2026 '
	};
	assert.equal(readValue(timeEl), '2026-07-25');

	// 4. plain fallback to trimmed textContent
	const plainEl = {
		tagName: 'SPAN',
		hasAttribute: () => false,
		getAttribute: () => null,
		textContent: '  Hello Ashlar  '
	};
	assert.equal(readValue(plainEl), 'Hello Ashlar');
});

test('calculateProgress computes accurate percentages and clamps properly', () => {
	// Standard 50 / 100 -> 50%
	const p1 = calculateProgress(50, 100);
	assert.equal(p1.percentage, 50);
	assert.equal(p1.clampedValue, 50);
	assert.equal(p1.max, 100);

	// Custom max: 25 / 50 -> 50%
	const p2 = calculateProgress(25, 50);
	assert.equal(p2.percentage, 50);

	// Overflow: 150 / 100 -> 100% clamped
	const p3 = calculateProgress(150, 100);
	assert.equal(p3.percentage, 100);
	assert.equal(p3.clampedValue, 100);

	// Underflow: -20 / 100 -> 0% clamped
	const p4 = calculateProgress(-20, 100);
	assert.equal(p4.percentage, 0);
	assert.equal(p4.clampedValue, 0);

	// Custom min range: min 50, val 75, max 100 -> 50%
	const p5 = calculateProgress(75, 100, 50);
	assert.equal(p5.percentage, 50);
	assert.equal(p5.clampedValue, 75);
});

test('registerComponent lifecycle: single shared observer, destroy cleanup with delete item[attribute], clean re-attachment, and attribute removal preservation', () => {
	const savedWindow = globalThis.window;
	const savedDoc = globalThis.document;
	const savedMO = globalThis.MutationObserver;
	const savedConsoleError = console.error;

	try {
		let registeredLifecycleCallback = null;
		let registeredAttrCallback = null;
		class MockMutationObserver {
			constructor(callback) {
				this.callback = callback;
			}
			observe(target, options) {
				if (options && options.attributes) {
					registeredAttrCallback = this.callback;
				} else if (options && options.childList) {
					registeredLifecycleCallback = this.callback;
				}
			}
			disconnect() {}
		}
		const registeredObserverCallback = (records) => registeredLifecycleCallback(records);

		globalThis.MutationObserver = MockMutationObserver;
		const docBody = {
			nodeType: 1,
			querySelectorAll: () => [],
			matches: () => false,
			hasAttribute: () => false,
			querySelector: () => null
		};
		globalThis.window = {
			MutationObserver: MockMutationObserver,
			Ashlar: {}
		};
		globalThis.document = {
			body: docBody,
			readyState: 'complete',
			addEventListener: () => {},
			contains: (el) => !!el._inDoc
		};

		let destroyedCount = 0;
		class MockComponent {
			constructor(dom) {
				this.dom = dom;
				this.created = true;
			}
			destroy() {
				destroyedCount++;
			}
		}

		class SimpleComponent {
			constructor(dom) {
				this.dom = dom;
			}
		}

		let subtreeCallCount = 0;
		let subtreeHost = null;

		// Register components
		registerComponent('data-ashlar-test-comp', 'ashlarTestComp', MockComponent, 'ashlar-test-comp', {
			onSubtreeChange: (host) => {
				subtreeCallCount++;
				subtreeHost = host;
			}
		});

		registerComponent('data-ashlar-simple-comp', 'ashlarSimpleComp', SimpleComponent, 'ashlar-simple-comp');

		// 1. Verify single observer bound
		assert.equal(globalThis.window.Ashlar._lifecycleObserverBound, true);
		assert.equal(globalThis.window.Ashlar._lifecycleRegistry.length, 2);
		assert.ok(registeredLifecycleCallback, 'shared lifecycle observer callback must be registered');

		// 2. Add element to DOM
		const testEl = {
			nodeType: 1,
			_inDoc: true,
			hasAttribute: (name) => name === 'data-ashlar-test-comp',
			getAttribute: (name) => name === 'data-ashlar-test-comp' ? '' : null,
			matches: (q) => q === '[data-ashlar-test-comp]',
			querySelectorAll: () => []
		};

		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [testEl],
				removedNodes: []
			}
		]);

		assert.ok(testEl.ashlarTestComp, 'instance must be created on addedNodes');
		const initialInst = testEl.ashlarTestComp;

		// 3. Remove element from DOM (destroy-bearing path)
		testEl._inDoc = false;
		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [],
				removedNodes: [testEl]
			}
		]);

		assert.equal(destroyedCount, 1, 'inst.destroy() must be called on removal');
		assert.equal(testEl.ashlarTestComp, undefined, 'delete item[entry.attribute] must remove reference');

		// 4. Re-attach element to DOM
		testEl._inDoc = true;
		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [testEl],
				removedNodes: []
			}
		]);

		assert.ok(testEl.ashlarTestComp, 'fresh instance must be created on re-attachment');
		assert.notEqual(testEl.ashlarTestComp, initialInst, 're-attached instance must be a new object, not a zombie');

		// 5. Test destroy-less component (SimpleComponent)
		const simpleEl = {
			nodeType: 1,
			_inDoc: true,
			hasAttribute: (name) => name === 'data-ashlar-simple-comp',
			getAttribute: (name) => name === 'data-ashlar-simple-comp' ? '' : null,
			matches: (q) => q === '[data-ashlar-simple-comp]',
			querySelectorAll: () => []
		};

		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [simpleEl],
				removedNodes: []
			}
		]);
		assert.ok(simpleEl.ashlarSimpleComp, 'destroy-less component instantiated');

		simpleEl._inDoc = false;
		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [],
				removedNodes: [simpleEl]
			}
		]);
		assert.equal(simpleEl.ashlarSimpleComp, undefined, 'delete item[entry.attribute] runs even without destroy()');

		// 6. Test onSubtreeChange with element host and text-node host (nodeType !== 1)
		const parentHost = {
			nodeType: 1,
			matches: (q) => q === '[data-ashlar-test-comp]',
			closest: (q) => q === '[data-ashlar-test-comp]' ? parentHost : null
		};
		const textNode = {
			nodeType: 3,
			parentElement: parentHost
		};

		registeredObserverCallback([
			{
				type: 'childList',
				target: textNode,
				addedNodes: [],
				removedNodes: []
			}
		]);

		assert.equal(subtreeCallCount, 1, 'onSubtreeChange must trigger for text-node target fallback');
		assert.equal(subtreeHost, parentHost, 'host must resolve to parentElement.closest');

		// 7. Test attribute removal does NOT destroy component instance (bound to DOM presence)
		assert.ok(testEl.ashlarTestComp, 'testEl has active component instance');
		const instBeforeAttrChange = testEl.ashlarTestComp;
		const destroyCountBefore = destroyedCount;

		// Attribute removed while element remains in document (_inDoc: true)
		testEl.getAttribute = (name) => null;
		testEl.hasAttribute = (name) => false;
		testEl.matches = (q) => false;

		const loggedErrors = [];
		console.error = (...args) => {
			loggedErrors.push(args);
		};

		assert.ok(registeredAttrCallback, 'attribute observer callback must be registered');
		registeredAttrCallback([
			{
				type: 'attributes',
				target: testEl,
				attributeName: 'data-ashlar-test-comp',
				oldValue: ''
			}
		]);

		assert.equal(loggedErrors.length, 0, 'attribute mutation handler must not throw or log errors');
		assert.equal(destroyedCount, destroyCountBefore, 'attribute removal must NOT invoke destroy()');
		assert.equal(testEl.ashlarTestComp, instBeforeAttrChange, 'instance remains bound to DOM element');

		// 8. Removing a detached element whose marker attribute was already removed MUST still invoke destroy()
		testEl._inDoc = false;
		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [],
				removedNodes: [testEl]
			}
		]);
		assert.equal(destroyedCount, destroyCountBefore + 1, 'destroy() must run even when marker attribute was removed before el.remove()');
		assert.equal(testEl.ashlarTestComp, undefined, 'instance reference deleted even without marker attribute');

		// 9. Removing a parent container whose descendant lost its marker attribute MUST still invoke destroy() on the descendant
		const childEl = {
			nodeType: 1,
			_inDoc: true,
			hasAttribute: (name) => name === 'data-ashlar-test-comp',
			getAttribute: (name) => name === 'data-ashlar-test-comp' ? '' : null,
			matches: (q) => q === '[data-ashlar-test-comp]',
			querySelectorAll: () => []
		};
		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [childEl],
				removedNodes: []
			}
		]);
		assert.ok(childEl.ashlarTestComp, 'child component mounted');

		// Strip marker attribute while keeping instance attached
		childEl.hasAttribute = () => false;
		childEl.getAttribute = () => null;
		childEl.matches = () => false;

		const parentEl = {
			nodeType: 1,
			_inDoc: false,
			firstElementChild: childEl,
			matches: () => false,
			querySelectorAll: (sel) => sel === '*' ? [childEl] : []
		};
		childEl._inDoc = false;
		const destroyBeforeParentRemove = destroyedCount;
		registeredObserverCallback([
			{
				type: 'childList',
				addedNodes: [],
				removedNodes: [parentEl]
			}
		]);
		assert.equal(destroyedCount, destroyBeforeParentRemove + 1, 'descendant destroy() must run when parent is removed after marker attribute removal');
		assert.equal(childEl.ashlarTestComp, undefined, 'descendant instance reference deleted');
	} finally {
		globalThis.window = savedWindow;
		globalThis.document = savedDoc;
		globalThis.MutationObserver = savedMO;
		console.error = savedConsoleError;
	}
});

test('findElements isolates component instantiation failures without breaking subsequent elements', () => {
	const savedWindow = globalThis.window;
	const savedConsoleError = console.error;
	let loggedErrors = [];

	try {
		globalThis.window = { Ashlar: {} };
		console.error = (...args) => {
			loggedErrors.push(args);
		};

		const elFailing = { nodeType: 1, hasAttribute: () => false };
		const elWorking = { nodeType: 1, hasAttribute: () => false };
		const mockRoot = {
			nodeType: 1,
			matches: () => false,
			querySelectorAll: () => [elFailing, elWorking]
		};

		let callCount = 0;
		class MixedComponent {
			constructor(el) {
				callCount++;
				if (el === elFailing) {
					throw new Error('First item failure');
				}
				this.ok = true;
			}
		}

		findElements(mockRoot, 'test-sel', 'testMixed', MixedComponent);

		assert.equal(callCount, 2);
		assert.equal(elFailing.testMixed, undefined);
		assert.equal(elWorking.testMixed.ok, true);
		assert.equal(loggedErrors.length, 1);
		assert.match(loggedErrors[0][0], /\[testMixed\] init failed/);
		assert.equal(loggedErrors[0][1], elFailing);
	} finally {
		globalThis.window = savedWindow;
		console.error = savedConsoleError;
	}
});

test('helpers.js barrel file exports all 44 symbols and initializes module side effects', async () => {
	const helpers = await import('../components/core/helpers.js');

	const expectedSymbols = [
		'dispatch', 'dispatchCancelable', 'requestData', 'setDebugSink', 'setPersistSink', 'hasActiveDebug', 'isDevMode',
		'guardBody', 'isVisible', 'shouldIgnoreClick', 'isEditableTarget', 'isTargetDisabled', 'isUsableTarget', 'shouldInterceptLink', 'readValue', 'setHidden', 'restoreHidden',
		'resolveFormMethod', 'serializeForm', 'populateForm', 'interceptValueProperty',
		'buildUrl', 'getHeaders', 'parseHeaders', 'registerDataMapper', 'getDataMapper',
		'getLocale', 'ensureLocaleObserver', 'registerLocaleFallback', 'getLocaleFallback',
		'cloneTemplate', 'cloneTemplateScoped', 'fill', 'ashlarFill', 'fillTemplate', 'renderList', 'buildDict',
		'findElements', 'holdInit', 'releaseInit', 'pendingCount', 'queueBoot', 'observeAttributes', 'registerComponent',
		'compareValues', 'detectValueType'
	];

	assert.equal(expectedSymbols.length, 46);
	for (const sym of expectedSymbols) {
		assert.equal(typeof helpers[sym] !== 'undefined', true, `Symbol ${sym} must be exported by helpers.js`);
	}

	// Assert locale fallback registry functions work cleanly without hardcoded defaults
	assert.equal(helpers.getLocaleFallback('xx'), null);
	helpers.registerLocaleFallback('xx', { test: true });
	assert.deepEqual(helpers.getLocaleFallback('xx'), { test: true });
	if (typeof globalThis.window !== 'undefined' && globalThis.window.Ashlar) {
		assert.equal(typeof globalThis.window.Ashlar.fill, 'function');
	}
});

test('fill resets live control .value on null even without an authored value attribute while preserving typed text when unchanged', () => {
	const makeInput = (initialAttr) => {
		const attrs = Object.create(null);
		attrs['data-ashlar-attr'] = 'value:name';
		if (initialAttr !== undefined) attrs.value = initialAttr;
		return {
			value: initialAttr ?? '',
			hasAttribute: k => k in attrs,
			getAttribute: k => (k in attrs ? attrs[k] : null),
			setAttribute: (k, v) => { attrs[k] = String(v); },
			removeAttribute: k => { delete attrs[k]; }
		};
	};
	const makeRoot = input => ({
		querySelector: () => null,
		querySelectorAll: sel => sel === '[data-ashlar-attr]' ? [input] : []
	});

	// 1. No HTML value attribute, user typed "draft", fill({ name: null }) clears .value
	const bareInput = makeInput(undefined);
	bareInput.value = 'draft';
	fill(makeRoot(bareInput), { name: null });
	assert.equal(bareInput.value, '');
	assert.equal(bareInput.hasAttribute('value'), false);

	// 2. Authored value="saved", user typed "draft", unchanged non-null fill({ name: "saved" }) preserves "draft"
	const editedInput = makeInput('saved');
	editedInput.value = 'draft';
	fill(makeRoot(editedInput), { name: 'saved' });
	assert.equal(editedInput.value, 'draft');

	// 3. Explicit null reset clears both attribute and live .value
	fill(makeRoot(editedInput), { name: null });
	assert.equal(editedInput.value, '');
	assert.equal(editedInput.hasAttribute('value'), false);
});

test('renderList preserves container child structure when fillFn throws on a later row while keeping earlier in-place callback mutations', () => {
	const makeRow = (key, text) => ({
		nodeType: 1,
		textContent: text,
		parentNode: null,
		nextSibling: null,
		getAttribute: k => k === 'data-ashlar-render-key' ? key : null,
		setAttribute: () => {}
	});
	const r1 = makeRow('a', 'A');
	const r2 = makeRow('b', 'B');
	let reorderOps = 0;
	const container = {
		firstChild: r1,
		isConnected: false,
		insertBefore: () => { reorderOps++; },
		removeChild: () => { reorderOps++; }
	};
	r1.parentNode = container;
	r1.nextSibling = r2;
	r2.parentNode = container;

	assert.throws(() => {
		renderList(container, [{ id: 'b', text: 'Y' }, { id: 'a', text: 'X' }], 'unused', it => it.id, (el, it, idx) => {
			if (idx === 1) throw new Error('boom');
			el.textContent = it.text;
		});
	}, /boom/);

	// Structural child order [r1, r2] is untouched (no reorder committed), while r2's in-place callback edit happened before throw
	assert.equal(reorderOps, 0);
	assert.equal(container.firstChild, r1);
	assert.equal(r1.nextSibling, r2);
	assert.equal(r1.textContent, 'A');
	assert.equal(r2.textContent, 'Y');
});

test('createKeyPool hands out unique, repeated, null, and prototype keys in FIFO order without shifting arrays', () => {
	const pool = createKeyPool();
	const n1 = { id: 1 }, n2 = { id: 2 }, n3 = { id: 3 }, nProto = { id: 4 }, nNull1 = { id: 5 }, nNull2 = { id: 6 };
	pool.add('dup', n1);
	pool.add('dup', n2);
	pool.add('unique', n3);
	pool.add('__proto__', nProto);
	pool.add(null, nNull1);
	pool.add(null, nNull2);

	assert.equal(pool.take('unique'), n3);
	assert.equal(pool.take('unique'), undefined);
	assert.equal(pool.take('__proto__'), nProto);
	assert.equal(pool.take('dup'), n1);
	assert.equal(pool.take('dup'), n2);
	assert.equal(pool.take('dup'), undefined);
	assert.equal(pool.take(null), nNull1);
	assert.equal(pool.take(null), nNull2);
	assert.equal(pool.take(null), undefined);
});

test('setHidden and restoreHidden migrate legacy .hidden class to native hidden and restore authored markup', () => {
	const saved = new Map();
	const classes = new Set(['hidden']);
	const attrs = { hidden: 'until-found' };
	const el = {
		hidden: true,
		classList: {
			contains: c => classes.has(c),
			add: c => classes.add(c),
			remove: c => classes.delete(c)
		},
		getAttribute: k => (k in attrs ? attrs[k] : null),
		setAttribute: (k, v) => { attrs[k] = v; el.hidden = true; },
		removeAttribute: k => { delete attrs[k]; el.hidden = false; }
	};

	setHidden(saved, el, false);
	assert.equal(el.hidden, false);
	assert.equal(classes.has('hidden'), false);

	setHidden(saved, el, true);
	assert.equal(el.hidden, true);

	restoreHidden(saved, el);
	assert.equal(attrs.hidden, 'until-found');
	assert.equal(classes.has('hidden'), true);
	assert.equal(saved.size, 0);
});

test('staleDelivery enforces queryGen ordering on plain and windowed views while allowing untagged deliveries', () => {
	const plain = { _windowed: false, _queryGen: 0 };
	assert.equal(staleDelivery(plain, {}), false);
	assert.equal(staleDelivery(plain, { queryGen: 2 }), false);
	assert.equal(plain._queryGen, 2);
	assert.equal(staleDelivery(plain, { queryGen: 1 }), true);
	assert.equal(staleDelivery(plain, { queryGen: -1 }), true);
	assert.equal(staleDelivery(plain, { queryGen: '2' }), true);
	assert.equal(staleDelivery(plain, {}), false);

	const windowed = { _windowed: true, _cache: { queryGen: 3 } };
	assert.equal(staleDelivery(windowed, { queryGen: 2 }), true);
	assert.equal(staleDelivery(windowed, { queryGen: 4 }), true);
	assert.equal(staleDelivery(windowed, { queryGen: 3 }), false);
	assert.equal(staleDelivery(windowed, {}), false);
});

test('htmlRecordKey resolves explicit record.id, root-tag id attributes, and unkeyed records safely', () => {
	assert.equal(htmlRecordKey({ id: 0, html: '<li data-ashlar-item-id="99">Zero</li>' }, 'data-ashlar-item-id'), '0');
	assert.equal(htmlRecordKey({ id: 'abc', html: '<tr><td>A</td></tr>' }, 'data-ashlar-table-row-id'), 'abc');
	assert.equal(htmlRecordKey({ html: '<li data-ashlar-item data-ashlar-item-id="42">Item</li>' }, 'data-ashlar-item-id'), '42');
	assert.equal(htmlRecordKey({ html: '<tr data-ashlar-table-row data-ashlar-table-row-id=\'row-7\'><td>7</td></tr>' }, 'data-ashlar-table-row-id'), 'row-7');
	assert.equal(htmlRecordKey({ html: '<li data-other-id="fake" id="dom-id">Item</li>' }, 'data-ashlar-item-id'), 'dom-id');
	assert.equal(htmlRecordKey({ html: '<li title=\'x id="fake"\' id="real-id">Item</li>' }, 'data-ashlar-item-id'), 'real-id');
	assert.equal(htmlRecordKey({ html: '<li data-other-id="fake">No key</li>' }, 'data-ashlar-item-id'), null);
	assert.equal(htmlRecordKey({ html: '<li>Unkeyed</li>' }, 'data-ashlar-item-id'), null);
	assert.equal(htmlRecordKey(null, 'data-ashlar-item-id'), null);
	assert.equal(htmlRecordKey({ html: '<tr id="dom-only"><td>A</td></tr>' }, 'data-ashlar-table-row-id', false), null);
});

test('recordSelectionId and recordSelectionIds resolve selection ids without falling back to plain HTML id', () => {
	assert.equal(recordSelectionId({ id: 7, html: '<tr id="dom"></tr>' }, 'data-ashlar-table-row-id'), '7');
	assert.equal(recordSelectionId({ html: '<tr data-ashlar-table-row-id="r4" id="dom"></tr>' }, 'data-ashlar-table-row-id'), 'r4');
	assert.equal(recordSelectionId({ html: '<tr id="dom-only"></tr>' }, 'data-ashlar-table-row-id'), null);
	assert.equal(recordSelectionId({ el: { getAttribute: (name) => (name === 'data-ashlar-item-id' ? 's1' : null) } }, 'data-ashlar-item-id', true), 's1');
	assert.equal(recordSelectionId(null, 'data-ashlar-item-id', true), null);

	assert.deepEqual(
		recordSelectionIds([
			{ id: 1 },
			{ html: '<tr id="dom-only"></tr>' },
			{ html: '<tr data-ashlar-table-row-id="r2"></tr>' },
			null
		], 'data-ashlar-table-row-id'),
		['1', 'r2']
	);
});

test('columnLock locks fitting columns in percentages and overflowing ones in pixels', () => {
	assert.deepEqual(columnLock([100, 300], 500), { columns: '11', cols: ['25.000%', '75.000%'] });
	assert.deepEqual(columnLock([400, 300], 500), { columns: '11', cols: ['400px', '300px'] });
	// One pixel of rounding still fits.
	assert.deepEqual(columnLock([250, 251], 500).cols, ['49.900%', '50.100%']);
	// A host without a width cannot be fitted.
	assert.deepEqual(columnLock([100, 300], 0).cols, ['100px', '300px']);
});

test('columnLock gives a col only to header cells that have a box', () => {
	assert.deepEqual(columnLock([100, 0, 300], 500), { columns: '101', cols: ['25.000%', '75.000%'] });
	assert.equal(columnLock([0, 0, 0], 500), null);
	assert.equal(columnLock([], 500), null);
});

test('columnHeaderCells returns the th of the last thead row, or [] without one', () => {
	const a = { id: 'a' };
	const b = { id: 'b' };
	const hostWithHeaders = {
		querySelector: (sel) => sel === 'thead' ? {
			querySelector: (q) => q === 'tr:last-child' ? {
				querySelectorAll: (t) => t === 'th' ? [a, b] : []
			} : null
		} : null
	};
	assert.deepEqual(columnHeaderCells(hostWithHeaders), [a, b]);
	assert.deepEqual(columnHeaderCells({ querySelector: () => null }), []);
	assert.deepEqual(columnHeaderCells({ querySelector: () => ({ querySelector: () => null }) }), []);
});

test('setNumberValue writes the raw value and the display, and clears both on null or NaN', () => {
	const attrs = {};
	const spanEl = {
		tagName: 'SPAN',
		textContent: '',
		setAttribute: (k, v) => { attrs[k] = v; },
		removeAttribute: (k) => { delete attrs[k]; }
	};
	setNumberValue(spanEl, 5);
	assert.equal(attrs['data-ashlar-value'], '5');
	assert.equal(spanEl.textContent, '5');
	setNumberValue(spanEl, null);
	assert.equal('data-ashlar-value' in attrs, false);
	assert.equal(spanEl.textContent, '');

	const numAttrs = {};
	const numEl = {
		tagName: 'SPAN',
		textContent: 'untouched',
		ashlarNumber: { value: 0 },
		setAttribute: (k, v) => { numAttrs[k] = v; },
		removeAttribute: (k) => { delete numAttrs[k]; }
	};
	setNumberValue(numEl, 7);
	assert.equal(numEl.ashlarNumber.value, 7);
	assert.equal(numEl.textContent, 'untouched');
	setNumberValue(numEl, NaN);
	assert.equal(Number.isNaN(numEl.ashlarNumber.value), true);

	const dataAttrs = {};
	const dataEl = {
		tagName: 'DATA',
		value: '',
		textContent: '',
		setAttribute: (k, v) => { dataAttrs[k] = v; },
		removeAttribute: (k) => { delete dataAttrs[k]; }
	};
	setNumberValue(dataEl, 9);
	assert.equal(dataEl.value, '9');
	setNumberValue(dataEl, null);
	assert.equal(dataEl.value, '');

	assert.doesNotThrow(() => setNumberValue(null, 1));
});




