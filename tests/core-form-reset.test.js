import test from 'node:test';
import assert from 'node:assert/strict';
import { bindFormReset } from '../components/core/form.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// bindFormReset delegates through a single shared `document` capture listener backed
// by a WeakMap, scanning only the resetting form's `elements` (and descendants when
// non-listed bindings are active).
const docListeners = new Set();
globalThis.document = {
	addEventListener(type, fn, capture) { if (type === 'reset' && capture === true) docListeners.add(fn); },
	removeEventListener(type, fn, capture) { if (type === 'reset' && capture === true) docListeners.delete(fn); }
};

function makeForm(elements = [], descendants = []) {
	return {
		elements,
		querySelectorAll(selector) { return selector === '*' ? descendants : []; }
	};
}

// `cancel` simulates a later listener calling preventDefault().
function fireReset(form, cancel = false) {
	const e = { type: 'reset', target: form, defaultPrevented: false };
	for (const fn of Array.from(docListeners)) fn(e);
	if (cancel) e.defaultPrevented = true;
	return e;
}

test('bindFormReset runs callback asynchronously after reset (not synchronously)', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(form);
	assert.equal(calls, 0, 'callback must not run synchronously inside reset');

	await sleep(10);
	assert.equal(calls, 1);
	binding.dispose();
});

test('bindFormReset coalesces repeated resets in a single burst into 1 callback', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(form);
	fireReset(form);
	fireReset(form);

	await sleep(10);
	assert.equal(calls, 1);
	binding.dispose();
});

test('bindFormReset skips callback when all resets in the burst are cancelled', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(form, true);
	fireReset(form, true);

	await sleep(10);
	assert.equal(calls, 0);
	binding.dispose();
});

test('bindFormReset runs once for a mixed burst (one cancelled, one not)', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(form, true);
	fireReset(form, false);

	await sleep(10);
	assert.equal(calls, 1);
	binding.dispose();
});

test('bindFormReset cancel() drops pending callback without detaching binding', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(form);
	binding.cancel();

	await sleep(10);
	assert.equal(calls, 0, 'cancelled pending flush must not run');

	fireReset(form);
	await sleep(10);
	assert.equal(calls, 1, 'subsequent reset must still invoke callback');
	binding.dispose();
});

test('bindFormReset dispose() cancels pending flush and removes binding while keeping single delegated listener', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });
	assert.equal(docListeners.size, 1, 'shared document listener must remain singleton');

	fireReset(form);
	binding.dispose();
	assert.equal(docListeners.size, 1, 'shared document listener stays registered once');

	await sleep(10);
	assert.equal(calls, 0);

	fireReset(form);
	await sleep(10);
	assert.equal(calls, 0);
});

test('bindFormReset skips callback when control is disconnected before flush', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(form);
	control.isConnected = false;

	await sleep(10);
	assert.equal(calls, 0);
	binding.dispose();
});

test('bindFormReset dispose() is idempotent', () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;
	const binding = bindFormReset(control, () => {});

	assert.doesNotThrow(() => {
		binding.dispose();
		binding.dispose();
	});
});

test('bindFormReset resolves owning form dynamically when reset fires', async () => {
	const control = { form: null, isConnected: true };
	const formA = makeForm([control]);
	const formB = makeForm([control]);
	control.form = formA;
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(formB);
	await sleep(10);
	assert.equal(calls, 0, 'reset on non-owning form must be ignored');

	control.form = formB;
	fireReset(formA);
	await sleep(10);
	assert.equal(calls, 0, 'reset on previous owning form must be ignored');

	fireReset(formB);
	await sleep(10);
	assert.equal(calls, 1, 'reset on new owning form must fire callback');
	binding.dispose();
});

test('bindFormReset handles control starting with form: null and later attached to a form', async () => {
	const control = { form: null, isConnected: true };
	const formA = makeForm([control]);
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	control.form = formA;
	fireReset(formA);

	await sleep(10);
	assert.equal(calls, 1);
	binding.dispose();
});

test('bindFormReset resolves owning form via closest("form") when control.form is undefined', async () => {
	const control = {
		isConnected: true,
		closest(selector) { return selector === 'form' ? form : null; }
	};
	const form = makeForm([], [control]);
	let calls = 0;
	const binding = bindFormReset(control, () => { calls++; });

	fireReset(form);
	await sleep(10);
	assert.equal(calls, 1);
	binding.dispose();
});

test('bindFormReset registers only 1 document reset listener across many controls and forms', () => {
	const bindings = [];
	for (let f = 0; f < 4; f++) {
		const controls = [];
		const form = makeForm(controls);
		for (let c = 0; c < 5; c++) {
			const control = { form, isConnected: true };
			controls.push(control);
			bindings.push(bindFormReset(control, () => {}));
		}
	}
	assert.equal(docListeners.size, 1, '20 bindings across 4 forms must share exactly 1 document listener');
	for (const b of bindings) b.dispose();
});

test('bindFormReset scopes reset checks to the resetting form without inspecting other forms', async () => {
	const controlA = { form: null, isConnected: true };
	const formA = makeForm([controlA]);
	controlA.form = formA;

	let formBChecks = 0;
	let formBRef = null;
	const controlB = {
		isConnected: true,
		get form() {
			formBChecks++;
			return formBRef;
		}
	};
	formBRef = makeForm([controlB]);

	let aCalls = 0;
	let bCalls = 0;
	const bA = bindFormReset(controlA, () => { aCalls++; });
	const bB = bindFormReset(controlB, () => { bCalls++; });
	formBChecks = 0;

	fireReset(formA);
	await sleep(10);

	assert.equal(aCalls, 1);
	assert.equal(bCalls, 0);
	assert.equal(formBChecks, 0, 'resetting formA must not inspect controlB ownership');

	bA.dispose();
	bB.dispose();
});

test('bindFormReset supports multiple independent bindings on the same control', async () => {
	const control = { form: null, isConnected: true };
	const form = makeForm([control]);
	control.form = form;

	let aCalls = 0;
	let bCalls = 0;
	const bA = bindFormReset(control, () => { aCalls++; });
	const bB = bindFormReset(control, () => { bCalls++; });

	fireReset(form);
	await sleep(10);
	assert.equal(aCalls, 1);
	assert.equal(bCalls, 1);

	bA.dispose();
	bA.dispose(); // idempotent

	fireReset(form);
	await sleep(10);
	assert.equal(aCalls, 1, 'disposed binding A must stop firing');
	assert.equal(bCalls, 2, 'active binding B must continue firing');

	bB.dispose();
});
