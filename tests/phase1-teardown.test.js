import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
	hasInitialValue,
	isFieldValid,
	resolveActiveErrorKeys
} from '../components/validate/src/validate-model.js';
import * as coreDom from '../components/core/dom.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const VALIDATE_SRC = fs.readFileSync(
	join(__dirname, '../components/validate/src/validate.js'),
	'utf8'
);

const NODE_FLAGS = {
	DOCUMENT_POSITION_DISCONNECTED: 1,
	DOCUMENT_POSITION_PRECEDING: 2,
	DOCUMENT_POSITION_FOLLOWING: 4,
	DOCUMENT_POSITION_CONTAINS: 8,
	DOCUMENT_POSITION_CONTAINED_BY: 16,
	DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC: 32
};

if (typeof globalThis.Node === 'undefined') globalThis.Node = NODE_FLAGS;

function createFakeValidateEnv() {
	let registered = null;
	let formLifecycle = null;
	let idAttrHandler = null;
	const docListeners = new Map();

	class FakeEventTarget {
		constructor() {
			this._listeners = new Map();
		}
		addEventListener(type, fn, options) {
			const capture = typeof options === 'boolean' ? options : Boolean(options && options.capture);
			const key = `${type}|${capture ? '1' : '0'}`;
			if (!this._listeners.has(key)) this._listeners.set(key, new Set());
			this._listeners.get(key).add(fn);
		}
		removeEventListener(type, fn, options) {
			const capture = typeof options === 'boolean' ? options : Boolean(options && options.capture);
			const key = `${type}|${capture ? '1' : '0'}`;
			const set = this._listeners.get(key);
			if (set) {
				set.delete(fn);
				if (set.size === 0) this._listeners.delete(key);
			}
		}
		dispatchEvent(event) {
			event.target = this;
			event.currentTarget = this;
			if (!event.preventDefault) {
				event.defaultPrevented = false;
				event.preventDefault = () => { event.defaultPrevented = true; };
			}
			for (const phase of ['1', '0']) {
				const set = this._listeners.get(`${event.type}|${phase}`);
				if (!set) continue;
				for (const fn of Array.from(set)) {
					fn.call(this, event);
				}
			}
			return !event.defaultPrevented;
		}
		listenerCount(type, capture) {
			if (type === undefined) {
				let total = 0;
				for (const set of this._listeners.values()) total += set.size;
				return total;
			}
			if (capture === undefined) {
				const c = this._listeners.get(`${type}|1`);
				const b = this._listeners.get(`${type}|0`);
				return (c ? c.size : 0) + (b ? b.size : 0);
			}
			const set = this._listeners.get(`${type}|${capture ? '1' : '0'}`);
			return set ? set.size : 0;
		}
	}

	const doc = new FakeEventTarget();
	doc.forms = [];
	const origDocAdd = doc.addEventListener.bind(doc);
	doc.addEventListener = (type, fn, options) => {
		docListeners.set(type, fn);
		return origDocAdd(type, fn, options);
	};

	class FakeForm extends FakeEventTarget {
		constructor() {
			super();
			this.tagName = 'FORM';
			this.elements = [];
			this._attrs = new Set();
		}
		hasAttribute(name) { return this._attrs.has(name); }
		setAttribute(name) { this._attrs.add(name); }
		removeAttribute(name) { this._attrs.delete(name); }
		appendInput(input) {
			input.form = this;
			input.isConnected = true;
			this.elements.push(input);
			return input;
		}
		detachInput(input) {
			input.isConnected = false;
			input.form = null;
			const idx = this.elements.indexOf(input);
			if (idx !== -1) this.elements.splice(idx, 1);
		}
		dispatchEvent(event) {
			event.target = this;
			if (!event.preventDefault) {
				event.defaultPrevented = false;
				event.preventDefault = () => { event.defaultPrevented = true; };
			}
			const run = (target, phase) => {
				event.currentTarget = target;
				const set = target._listeners.get(`${event.type}|${phase}`);
				if (!set) return;
				for (const fn of Array.from(set)) {
					fn.call(target, event);
				}
			};
			run(doc, '1');
			run(this, '1');
			run(this, '0');
			if (event.bubbles !== false) run(doc, '0');
			return !event.defaultPrevented;
		}
	}

	class FakeInput extends FakeEventTarget {
		constructor(name, options = {}) {
			super();
			this.tagName = 'INPUT';
			this.type = options.type || 'text';
			this.name = name;
			this.value = options.value || '';
			this.checked = Boolean(options.checked);
			this.required = Boolean(options.required);
			this.isConnected = true;
			this.form = null;
			this.focused = 0;
			this._docIndex = options.docIndex ?? 0;
			this._classes = new Set();
			this._attrs = new Map();
			const self = this;
			this.classList = {
				add: (...cs) => cs.forEach((c) => self._classes.add(c)),
				remove: (...cs) => cs.forEach((c) => self._classes.delete(c)),
				contains: (c) => self._classes.has(c),
				toggle: (c, force) => {
					const has = self._classes.has(c);
					const next = force === undefined ? !has : Boolean(force);
					if (next) self._classes.add(c);
					else self._classes.delete(c);
					return next;
				}
			};
		}
		get validity() {
			const valueMissing = this.required && !this.value;
			return { valid: !valueMissing, valueMissing };
		}
		getAttribute(name) { return this._attrs.has(name) ? this._attrs.get(name) : null; }
		setAttribute(name, val) { this._attrs.set(name, String(val)); }
		removeAttribute(name) { this._attrs.delete(name); }
		hasAttribute(name) { return this._attrs.has(name); }
		closest() { return null; }
		focus() { this.focused++; }
		compareDocumentPosition(other) {
			if (this === other) return 0;
			if (this._docIndex < other._docIndex) return NODE_FLAGS.DOCUMENT_POSITION_FOLLOWING;
			if (this._docIndex > other._docIndex) return NODE_FLAGS.DOCUMENT_POSITION_PRECEDING;
			return 0;
		}
	}

	const dispatch = (el, eventName, detail) => {
		const ev = { type: eventName, detail, bubbles: true, cancelable: false };
		el.dispatchEvent(ev);
		return ev;
	};

	const registerComponent = (selector, attribute, ComponentFn, componentTag, options) => {
		registered = { selector, attribute, ComponentFn, componentTag, options };
	};

	const observeLifecycle = (entry) => {
		if (entry && entry.query === 'form') formLifecycle = entry;
		return () => {};
	};

	const observeAttributes = (names, handler) => {
		if (Array.isArray(names) && names.includes('id')) idAttrHandler = handler;
		return () => {};
	};

	const code = VALIDATE_SRC
		.replace(/^\s*import[\s\S]*?;\s*/gm, '')
		+ '\n;';

	const context = {
		window: { Ashlar: {} },
		document: doc,
		Node: NODE_FLAGS,
		Set,
		WeakMap,
		WeakSet,
		Array,
		Boolean,
		compareDocumentOrder: coreDom.compareDocumentOrder,
		dispatch,
		observeAttributes,
		observeLifecycle,
		registerComponent,
		hasInitialValue,
		isFieldValid,
		resolveActiveErrorKeys
	};

	vm.runInNewContext(code, context, { filename: 'components/validate/src/validate.js' });

	return {
		registered,
		formLifecycle,
		idAttrHandler,
		docListeners,
		doc,
		FakeForm,
		FakeInput,
		connectForm(form) {
			if (!doc.forms.includes(form)) doc.forms.push(form);
			return form;
		},
		disconnectForm(form) {
			const idx = doc.forms.indexOf(form);
			if (idx !== -1) doc.forms.splice(idx, 1);
		},
		mount(input) {
			return new registered.ComponentFn(input);
		}
	};
}

test('validate submit gate sorts invalidFields in document order (FOLLOWING=-1, PRECEDING=+1, equal=0)', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const first = form.appendInput(new env.FakeInput('first', { required: true, docIndex: 1 }));
	const second = form.appendInput(new env.FakeInput('second', { required: true, docIndex: 2 }));

	// Mount out of document order to verify comparator fixes the inverted PRECEDING bug.
	env.mount(second);
	env.mount(first);

	// Push [second, first] and [first, second] plus duplicate entries via request-validate listener.
	const cases = [
		[first, second],
		[second, first],
		[second, first, first, second]
	];

	for (const list of cases) {
		first.focused = 0;
		second.focused = 0;
		const captured = [];
		const onReq = (e) => {
			for (const el of list) e.detail.invalidFields.push(el);
			captured.push(e.detail.invalidFields);
		};
		form.addEventListener('ashlar-validate:request-validate', onReq, true);
		const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
		form.dispatchEvent(submitEv);
		form.removeEventListener('ashlar-validate:request-validate', onReq, true);

		assert.equal(submitEv.defaultPrevented, true);
		assert.deepEqual(Array.from(captured[0]), [first, second], 'invalidFields must be sorted [first, second] and deduplicated');
		assert.equal(first.focused, 1, 'focus must land on the first invalid field in document order');
		assert.equal(second.focused, 0);
	}
});

test('validate submit gate deduplicates and prunes detached entries from invalidFields', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const live = form.appendInput(new env.FakeInput('live', { required: true, docIndex: 1 }));
	const detached = new env.FakeInput('detached', { required: true, docIndex: 0 });
	detached.isConnected = false;

	env.mount(live);

	let seenFields = null;
	const onReq = (e) => {
		e.detail.invalidFields.push(detached, live, live, null);
		seenFields = e.detail.invalidFields;
	};
	form.addEventListener('ashlar-validate:request-validate', onReq, true);

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.deepEqual(Array.from(seenFields), [live], 'detached, null, and duplicate entries must be removed');
	assert.equal(live.focused, 1);
	assert.equal(detached.focused, 0);
});

test('validate destroy() is idempotent and releases cached form gate when dom.form is already null', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('email', { required: true, docIndex: 1 }));

	const inst = env.mount(input);
	assert.equal(env.mount(input), inst, 'constructor must be idempotent for already-mounted DOM');
	// submit, request-validate, and reset are all delegated via shared document listeners.
	assert.equal(form.listenerCount(), 0);
	assert.equal(form.hasAttribute('novalidate'), true);

	// Simulate MutationObserver teardown after node is already detached (dom.form === null).
	form.detachInput(input);
	assert.equal(input.form, null);

	inst.destroy();
	assert.equal(form.listenerCount(), 0, 'all form listeners must be removed after detaching last control');
	assert.equal(form.hasAttribute('novalidate'), false, 'injected novalidate must be restored when last control leaves');
	assert.equal(input.ashlarValidate, undefined);

	// Calling destroy() a second time must be a safe no-op.
	assert.doesNotThrow(() => inst.destroy());
	assert.equal(form.listenerCount(), 0);
});

test('compareDocumentOrder orders nodes accurately (FOLLOWING=-1, PRECEDING=+1, equal=0)', () => {
	assert.equal(typeof coreDom.compareDocumentOrder, 'function', 'compareDocumentOrder must be exported from core/dom.js');

	const a = {
		compareDocumentPosition(other) {
			if (this === other) return 0;
			return other === b ? NODE_FLAGS.DOCUMENT_POSITION_FOLLOWING : 0;
		}
	};
	const b = {
		compareDocumentPosition(other) {
			if (this === other) return 0;
			return other === a ? NODE_FLAGS.DOCUMENT_POSITION_PRECEDING : 0;
		}
	};

	assert.equal(coreDom.compareDocumentOrder(a, b), -1);
	assert.equal(coreDom.compareDocumentOrder(b, a), 1);
	assert.equal(coreDom.compareDocumentOrder(a, a), 0);
	assert.deepEqual([b, a].sort(coreDom.compareDocumentOrder), [a, b]);
});

test('Scenario A: capture-phase clear-custom + set-custom on touched field emits 1 invalid and blocks submit', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('email', { required: true, value: 'ok', docIndex: 1 }));
	env.mount(input);

	// Mark field touched via its input listener.
	input.dispatchEvent({ type: 'input' });

	let validCount = 0;
	let invalidCount = 0;
	input.addEventListener('ashlar-validate:valid', () => { validCount++; });
	input.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });

	form.addEventListener('ashlar-validate:request-validate', () => {
		input.dispatchEvent({ type: 'ashlar-validate:clear-custom', detail: {} });
		input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'srv' } });
	}, true);

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.equal(invalidCount, 1, 'must emit exactly 1 ashlar-validate:invalid');
	assert.equal(validCount, 0, 'must emit 0 ashlar-validate:valid');
	assert.equal(input.getAttribute('aria-invalid'), 'true');
	assert.equal(input.focused, 1);
});

test('Scenario B: late bubble-phase set-custom blocks submit with consistent invalid state and 0 valid events', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('email', { required: true, value: 'ok', docIndex: 1 }));
	const inst = env.mount(input);

	let validCount = 0;
	let invalidCount = 0;
	input.addEventListener('ashlar-validate:valid', () => { validCount++; });
	input.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });

	// Registered AFTER mount so it runs after the gate's bubble-phase request-validate listener.
	form.addEventListener('ashlar-validate:request-validate', () => {
		input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'srv' } });
	}, false);

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.equal(validCount, 0, 'must emit 0 ashlar-validate:valid');
	assert.equal(invalidCount, 1, 'must emit exactly 1 ashlar-validate:invalid');
	assert.equal(input.getAttribute('aria-invalid'), 'true');
	assert.equal(inst.isValid, false);
	assert.equal(input.focused, 1);
});

test('Scenario C: late bubble-phase clear-custom allows submit with consistent valid state and 0 invalid events', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('email', { required: true, value: 'ok', docIndex: 1 }));
	const inst = env.mount(input);

	// Pre-existing custom error set outside any submit cycle.
	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'srv' } });
	assert.equal(inst.isValid, false);

	let validCount = 0;
	let invalidCount = 0;
	input.addEventListener('ashlar-validate:valid', () => { validCount++; });
	input.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });

	// Registered AFTER mount.
	form.addEventListener('ashlar-validate:request-validate', () => {
		input.dispatchEvent({ type: 'ashlar-validate:clear-custom', detail: { error: 'srv' } });
	}, false);

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, false, 'submit must NOT be blocked after late clear-custom');
	assert.equal(validCount, 1, 'must emit exactly 1 ashlar-validate:valid');
	assert.equal(invalidCount, 0, 'must emit 0 ashlar-validate:invalid');
	assert.equal(input.getAttribute('aria-invalid'), 'false');
	assert.equal(input.focused, 0);
	assert.equal(inst.isValid, true);
});

test('direct request-validate outside submit populates invalidFields and emits 1 event per field', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const validEl = form.appendInput(new env.FakeInput('a', { required: true, value: 'ok', docIndex: 1 }));
	const invalidEl = form.appendInput(new env.FakeInput('b', { required: true, value: '', docIndex: 2 }));
	env.mount(validEl);
	env.mount(invalidEl);

	let aCount = 0;
	let bCount = 0;
	validEl.addEventListener('ashlar-validate:valid', () => { aCount++; });
	validEl.addEventListener('ashlar-validate:invalid', () => { aCount++; });
	invalidEl.addEventListener('ashlar-validate:valid', () => { bCount++; });
	invalidEl.addEventListener('ashlar-validate:invalid', () => { bCount++; });

	const detail = { invalidFields: [] };
	form.dispatchEvent({ type: 'ashlar-validate:request-validate', detail });

	assert.deepEqual(detail.invalidFields, [invalidEl]);
	assert.equal(aCount, 1);
	assert.equal(bCount, 1);
});

test('clear-custom outside a submit cycle revalidates immediately on touched field', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('email', { required: true, value: 'ok', docIndex: 1 }));
	env.mount(input);

	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'srv' } });
	let validCount = 0;
	input.addEventListener('ashlar-validate:valid', () => { validCount++; });

	input.dispatchEvent({ type: 'ashlar-validate:clear-custom', detail: { error: 'srv' } });
	assert.equal(validCount, 1);
	assert.equal(input.getAttribute('aria-invalid'), 'false');
});

test('clear-custom outside a submit cycle revalidates immediately on form-less field', () => {
	const env = createFakeValidateEnv();
	const input = new env.FakeInput('phone', { docIndex: 1 });
	env.mount(input);

	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'srv' } });
	let validCount = 0;
	input.addEventListener('ashlar-validate:valid', () => { validCount++; });

	input.dispatchEvent({ type: 'ashlar-validate:clear-custom', detail: {} });
	assert.equal(validCount, 1);
	assert.equal(input.getAttribute('aria-invalid'), 'false');
});

test('dynamic insertion and detached-before-destroy control obey live form.elements', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const first = form.appendInput(new env.FakeInput('first', { required: true, value: 'ok', docIndex: 1 }));
	env.mount(first);

	const second = form.appendInput(new env.FakeInput('second', { required: true, value: '', docIndex: 2 }));
	env.mount(second);

	let submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);
	assert.equal(submitEv.defaultPrevented, true);
	assert.equal(second.focused, 1);

	// Detach WITHOUT calling destroy() (simulates submit before MutationObserver microtask).
	second.focused = 0;
	let secondInvalid = 0;
	second.addEventListener('ashlar-validate:invalid', () => { secondInvalid++; });
	form.detachInput(second);

	submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);
	assert.equal(submitEv.defaultPrevented, false);
	assert.equal(secondInvalid, 0);
	assert.equal(second.focused, 0);
});

test('ownership changes via onInit and onAttributeChange migrate form gate cleanly', () => {
	const env = createFakeValidateEnv();
	const formA = new env.FakeForm();
	const formB = new env.FakeForm();
	const input = formA.appendInput(new env.FakeInput('owner', { required: true, docIndex: 1 }));
	env.mount(input);

	assert.equal(formA.listenerCount(), 0);
	assert.equal(formA.hasAttribute('novalidate'), true);

	// Move via reparenting (onInit).
	formA.detachInput(input);
	formB.appendInput(input);
	env.registered.options.onInit(input);

	assert.equal(formA.listenerCount(), 0);
	assert.equal(formA.hasAttribute('novalidate'), false);
	assert.equal(formB.listenerCount(), 0);
	assert.equal(formB.hasAttribute('novalidate'), true);

	// Move back via form="" attribute change (onAttributeChange).
	formB.detachInput(input);
	formA.appendInput(input);
	env.registered.options.onAttributeChange(input, 'form');

	assert.equal(formB.listenerCount(), 0);
	assert.equal(formB.hasAttribute('novalidate'), false);
	assert.equal(formA.listenerCount(), 0);
	assert.equal(formA.hasAttribute('novalidate'), true);
});

test('repeated mount/destroy/mount cycles keep counts exact and preserve authored novalidate', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	form.setAttribute('novalidate', '');
	const input = form.appendInput(new env.FakeInput('email', { required: true, docIndex: 1 }));

	for (let i = 0; i < 3; i++) {
		const inst = env.mount(input);
		assert.equal(form.listenerCount(), 0);
		inst.destroy();
		assert.equal(form.listenerCount(), 0);
		assert.equal(form.hasAttribute('novalidate'), true, 'author-authored novalidate must be preserved');
	}
});

test('stale destroy() cannot tear down a remounted instance', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('email', { required: true, docIndex: 1 }));

	const first = env.mount(input);
	first.destroy();
	const second = env.mount(input);
	first.destroy();

	assert.equal(input.ashlarValidate, second, 'remounted instance must remain attached');
	assert.equal(form.listenerCount(), 0);
	assert.equal(form.hasAttribute('novalidate'), true, 'gate novalidate must remain present');

	second.destroy();
	assert.equal(form.listenerCount(), 0);
	assert.equal(form.hasAttribute('novalidate'), false);
});

test('submit walk is not shifted by listeners that detach controls during validation', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const a = form.appendInput(new env.FakeInput('a', { required: true, docIndex: 1 }));
	const b = form.appendInput(new env.FakeInput('b', { required: true, docIndex: 2 }));
	const c = form.appendInput(new env.FakeInput('c', { required: true, docIndex: 3 }));
	env.mount(a);
	env.mount(b);
	env.mount(c);

	let bInvalidCount = 0;
	a.addEventListener('ashlar-validate:invalid', () => { form.detachInput(a); });
	b.addEventListener('ashlar-validate:invalid', () => { bInvalidCount++; });

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.equal(bInvalidCount, 1, 'b must be validated once even when a detaches during its invalid event');
	assert.equal(a.focused, 0, 'detached a must not receive focus');
	assert.equal(b.focused, 1, 'b must receive focus as first remaining invalid field');
});

test('custom error is cleared synchronously on reset before immediate validate', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('sku', { required: true, docIndex: 1 }));
	input.value = 'ABC-123';
	const inst = env.mount(input);

	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'sku_taken' } });
	assert.equal(inst.isValid, false);
	assert.equal(input.classList.contains('ashlar-validate-invalid'), true);

	let lastErrors = null;
	input.addEventListener('ashlar-validate:valid', (e) => { lastErrors = e.detail.errors; });
	input.addEventListener('ashlar-validate:invalid', (e) => { lastErrors = e.detail.errors; });

	env.docListeners.get('reset')({ target: form, defaultPrevented: false });

	assert.equal(inst.isValid, true, 'custom error must be cleared synchronously on reset');
	assert.equal(inst.validate(), true);
	assert.deepEqual(lastErrors, [], 'sku_taken must not appear after reset + immediate validate');

	// Also verify when triggered via input event immediately after reset.
	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'sku_taken' } });
	assert.equal(inst.isValid, false);
	lastErrors = null;
	env.docListeners.get('reset')({ target: form, defaultPrevented: false });
	input.dispatchEvent({ type: 'input' });
	assert.equal(inst.isValid, true);
	assert.deepEqual(lastErrors, []);
});

test('cancelled reset preserves custom error', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('sku', { required: true, docIndex: 1 }));
	input.value = 'ABC-123';
	const inst = env.mount(input);

	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'sku_taken' } });
	assert.equal(inst.isValid, false);

	env.docListeners.get('reset')({ target: form, defaultPrevented: true });

	assert.equal(inst.isValid, false, 'cancelled reset must keep custom error');
	assert.equal(input.classList.contains('ashlar-validate-invalid'), true);
});

test('reset followed synchronously by new set-custom keeps only new error', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const input = form.appendInput(new env.FakeInput('sku', { required: true, docIndex: 1 }));
	input.value = 'ABC-123';
	const inst = env.mount(input);

	let lastErrors = null;
	input.addEventListener('ashlar-validate:invalid', (e) => { lastErrors = e.detail.errors; });

	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'sku_taken' } });
	env.docListeners.get('reset')({ target: form, defaultPrevented: false });
	input.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'other_err' } });

	assert.equal(inst.validate(), false);
	assert.deepEqual(lastErrors, ['other_err']);
});

test('dynamically appended unmounted required field on gated form blocks synchronous submit', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const first = form.appendInput(new env.FakeInput('first', { required: true, value: 'ok', docIndex: 1 }));
	first.setAttribute('data-ashlar-validate', '');
	env.mount(first);

	const second = form.appendInput(new env.FakeInput('second', { required: true, value: '', docIndex: 2 }));
	second.setAttribute('data-ashlar-validate', '');

	let invalidCount = 0;
	second.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true, 'synchronous submit must be prevented');
	assert.ok(second.ashlarValidate, 'unmounted field must be hydrated on submit');
	assert.equal(second.getAttribute('aria-invalid'), 'true');
	assert.equal(second.classList.contains('ashlar-validate-invalid'), true);
	assert.equal(second.focused, 1);
	assert.equal(invalidCount, 1, 'must emit exactly 1 ashlar-validate:invalid event');
});

test('dynamically appended unmounted pre-filled field emits exactly 1 event on synchronous submit', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const field = form.appendInput(new env.FakeInput('name', { required: true, value: 'ok', docIndex: 1 }));
	field.setAttribute('data-ashlar-validate', '');

	let validCount = 0;
	let invalidCount = 0;
	field.addEventListener('ashlar-validate:valid', () => { validCount++; });
	field.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, false);
	assert.ok(field.ashlarValidate);
	assert.equal(validCount, 1, 'must emit exactly 1 valid event (no eager init duplicate)');
	assert.equal(invalidCount, 0);
});

test('request-validate listener can set-custom on unmounted field hydrated before dispatch', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const field = form.appendInput(new env.FakeInput('email', { required: true, value: 'ok', docIndex: 1 }));
	field.setAttribute('data-ashlar-validate', '');

	let invalidCount = 0;
	field.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });
	form.addEventListener('ashlar-validate:request-validate', () => {
		field.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'taken' } });
	});

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true, 'custom error on newly hydrated field must block submit');
	assert.equal(field.getAttribute('aria-invalid'), 'true');
	assert.equal(field.focused, 1);
	assert.equal(invalidCount, 1);
});

test('new form with authored novalidate and unmounted required field blocks submit and preserves novalidate on destroy', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	form.setAttribute('novalidate', '');
	const field = form.appendInput(new env.FakeInput('title', { required: true, value: '', docIndex: 1 }));
	field.setAttribute('data-ashlar-validate', '');

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.ok(field.ashlarValidate);
	assert.equal(field.focused, 1);

	field.ashlarValidate.destroy();
	assert.equal(form.hasAttribute('novalidate'), true, 'author-authored novalidate must be preserved');
});

test('direct request-validate hydrates unmounted required field and emits 1 invalid event', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const field = form.appendInput(new env.FakeInput('code', { required: true, value: '', docIndex: 1 }));
	field.setAttribute('data-ashlar-validate', '');

	let invalidCount = 0;
	field.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });

	const detail = { invalidFields: [] };
	form.dispatchEvent({ type: 'ashlar-validate:request-validate', detail });

	assert.deepEqual(detail.invalidFields, [field]);
	assert.ok(field.ashlarValidate);
	assert.equal(invalidCount, 1);
});

test('field inserted inside request-validate listener is hydrated and blocks submit', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	const first = form.appendInput(new env.FakeInput('first', { required: true, value: 'ok', docIndex: 1 }));
	first.setAttribute('data-ashlar-validate', '');
	env.mount(first);

	let late = null;
	form.addEventListener('ashlar-validate:request-validate', () => {
		late = form.appendInput(new env.FakeInput('late', { required: true, value: '', docIndex: 2 }));
		late.setAttribute('data-ashlar-validate', '');
	});

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.ok(late && late.ashlarValidate);
	assert.equal(late.focused, 1);
});

test('plain form without validated controls skips request-validate, novalidate, and submit blocking', () => {
	const env = createFakeValidateEnv();
	const form = new env.FakeForm();
	form.appendInput(new env.FakeInput('plain', { required: true, value: '', docIndex: 1 }));

	let reqCount = 0;
	form.addEventListener('ashlar-validate:request-validate', () => { reqCount++; });

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, false);
	assert.equal(reqCount, 0);
	assert.equal(form.hasAttribute('novalidate'), false);
});

test('field moved to another form during its own :invalid listener is excluded from invalidFields and focus', () => {
	const env = createFakeValidateEnv();
	const formA = new env.FakeForm();
	const formB = new env.FakeForm();
	const a = formA.appendInput(new env.FakeInput('a', { required: true, value: '', docIndex: 1 }));
	env.mount(a);

	a.addEventListener('ashlar-validate:invalid', () => {
		formA.detachInput(a);
		formB.appendInput(a);
	});

	let seenFields = null;
	formA.addEventListener('ashlar-validate:request-validate', (e) => {
		seenFields = e.detail.invalidFields;
	});

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	formA.dispatchEvent(submitEv);

	assert.equal(a.isConnected, true);
	assert.equal(a.form, formB);
	assert.equal(submitEv.defaultPrevented, false);
	assert.deepEqual(Array.from(seenFields), []);
	assert.equal(a.focused, 0);
});

test('earlier validated field moved to another form by a sibling :invalid listener is excluded', () => {
	const env = createFakeValidateEnv();
	const formA = new env.FakeForm();
	const formB = new env.FakeForm();
	const a = formA.appendInput(new env.FakeInput('a', { required: true, value: '', docIndex: 1 }));
	const b = formA.appendInput(new env.FakeInput('b', { required: true, value: '', docIndex: 2 }));
	env.mount(a);
	env.mount(b);

	b.addEventListener('ashlar-validate:invalid', () => {
		formA.detachInput(a);
		formB.appendInput(a);
	});

	let seenFields = null;
	formA.addEventListener('ashlar-validate:request-validate', (e) => {
		seenFields = e.detail.invalidFields;
	});

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	formA.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.deepEqual(Array.from(seenFields), [b]);
	assert.equal(a.focused, 0);
	assert.equal(b.focused, 1);
});

test('external request-validate contribution is preserved while moved auto-collected control is excluded', () => {
	const env = createFakeValidateEnv();
	const formA = new env.FakeForm();
	const formB = new env.FakeForm();
	const a = formA.appendInput(new env.FakeInput('a', { required: true, value: '', docIndex: 1 }));
	const external = new env.FakeInput('external', { docIndex: 2 });
	external.isConnected = true;
	external.form = null;
	env.mount(a);

	a.addEventListener('ashlar-validate:invalid', () => {
		formA.detachInput(a);
		formB.appendInput(a);
	});

	let seenFields = null;
	formA.addEventListener('ashlar-validate:request-validate', (e) => {
		e.detail.invalidFields.push(external);
		seenFields = e.detail.invalidFields;
	});

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	formA.dispatchEvent(submitEv);

	assert.equal(submitEv.defaultPrevented, true);
	assert.deepEqual(Array.from(seenFields), [external]);
	assert.equal(a.focused, 0);
	assert.equal(external.focused, 1);
});

test('direct request-validate excludes field moved to another form during its :invalid listener', () => {
	const env = createFakeValidateEnv();
	const formA = new env.FakeForm();
	const formB = new env.FakeForm();
	const a = formA.appendInput(new env.FakeInput('a', { required: true, value: '', docIndex: 1 }));
	env.mount(a);

	a.addEventListener('ashlar-validate:invalid', () => {
		formA.detachInput(a);
		formB.appendInput(a);
	});

	const detail = { invalidFields: [] };
	formA.dispatchEvent({ type: 'ashlar-validate:request-validate', detail });

	assert.equal(a.isConnected, true);
	assert.equal(a.form, formB);
	assert.deepEqual(detail.invalidFields, []);
});

test('external form="id" field mounted before target form reconciles on form init, submit, clear-custom, and destroy', () => {
	const env = createFakeValidateEnv();
	const ext = new env.FakeInput('ext', { required: true, value: 'ok', docIndex: 1 });
	ext.setAttribute('form', 'target');
	ext.setAttribute('data-ashlar-validate', '');
	const inst = env.mount(ext);
	assert.equal(ext.form, null);

	// Target form arrives later with the matching id.
	const form = env.connectForm(new env.FakeForm());
	form.appendInput(ext);
	env.formLifecycle.onInit(form);
	assert.equal(form.hasAttribute('novalidate'), true, 'form inserted after external field must acquire novalidate');

	// Verify clear-custom during submit uses live dom.form (not stale null inst._form) and emits 1 event.
	ext.dispatchEvent({ type: 'ashlar-validate:set-custom', detail: { error: 'srv' } });
	let validCount = 0;
	let invalidCount = 0;
	ext.addEventListener('ashlar-validate:valid', () => { validCount++; });
	ext.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });
	form.addEventListener('ashlar-validate:request-validate', () => {
		ext.dispatchEvent({ type: 'ashlar-validate:clear-custom', detail: { error: 'srv' } });
	});
	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	form.dispatchEvent(submitEv);
	assert.equal(submitEv.defaultPrevented, false);
	assert.equal(validCount, 1, 'clear-custom during submit must not double-validate after late form binding');
	assert.equal(invalidCount, 0);

	// Destroying the external field clears injected novalidate via document.forms reconciliation.
	inst.destroy();
	assert.equal(form.hasAttribute('novalidate'), false, 'novalidate must be removed when last external field is destroyed');
});

test('form id change migrates novalidate ownership without mutating external field', () => {
	const env = createFakeValidateEnv();
	const formA = env.connectForm(new env.FakeForm());
	const formB = env.connectForm(new env.FakeForm());
	const ext = new env.FakeInput('ext', { required: true, value: '', docIndex: 1 });
	ext.setAttribute('form', 'shared');
	ext.setAttribute('data-ashlar-validate', '');

	formA.appendInput(ext);
	env.mount(ext);
	assert.equal(formA.hasAttribute('novalidate'), true);
	assert.equal(formB.hasAttribute('novalidate'), false);

	// Browser updates el.form when id moves from formA to formB.
	formA.detachInput(ext);
	ext.isConnected = true;
	formB.appendInput(ext);
	env.idAttrHandler(formA);
	assert.equal(formA.hasAttribute('novalidate'), false, 'old form loses novalidate when its id changes');
	assert.equal(formB.hasAttribute('novalidate'), true, 'new form acquires novalidate when its id matches external field');

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	formB.dispatchEvent(submitEv);
	assert.equal(submitEv.defaultPrevented, true);
	assert.equal(ext.focused, 1);
});

test('replacing a form element with a new form of the same id reconciles novalidate cleanly', () => {
	const env = createFakeValidateEnv();
	const oldForm = env.connectForm(new env.FakeForm());
	const ext = new env.FakeInput('ext', { required: true, value: '', docIndex: 1 });
	ext.setAttribute('form', 'swap');
	ext.setAttribute('data-ashlar-validate', '');

	oldForm.appendInput(ext);
	env.mount(ext);
	assert.equal(oldForm.hasAttribute('novalidate'), true);

	// Replace oldForm with newForm having the same id.
	oldForm.detachInput(ext);
	env.disconnectForm(oldForm);
	ext.isConnected = true;
	const newForm = env.connectForm(new env.FakeForm());
	newForm.appendInput(ext);
	env.formLifecycle.onDestroy(oldForm);
	env.formLifecycle.onInit(newForm);

	assert.equal(oldForm.hasAttribute('novalidate'), false, 'replaced old form loses injected novalidate');
	assert.equal(newForm.hasAttribute('novalidate'), true, 'replacement form acquires novalidate');

	const submitEv = { type: 'submit', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
	newForm.dispatchEvent(submitEv);
	assert.equal(submitEv.defaultPrevented, true);
	assert.equal(ext.focused, 1);
});
