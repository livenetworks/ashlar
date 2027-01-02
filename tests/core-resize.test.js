import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';

import { createResize } from '../components/core/resize.js';

const origRAF = globalThis.requestAnimationFrame;
const origCAF = globalThis.cancelAnimationFrame;
const origGCS = globalThis.getComputedStyle;

let nextFrameId = 1;
let frames = new Map();
let canceledFrames = [];
let direction = 'ltr';

globalThis.requestAnimationFrame = function (cb) {
	const id = nextFrameId++;
	frames.set(id, cb);
	return id;
};
globalThis.cancelAnimationFrame = function (id) {
	canceledFrames.push(id);
	frames.delete(id);
};
globalThis.getComputedStyle = function () {
	return { direction: direction };
};

function flushFrames() {
	const pending = Array.from(frames.values());
	frames.clear();
	for (const cb of pending) cb();
}

function makeHandle() {
	const target = new EventTarget();
	const counts = new Map();
	const captures = new Set();
	const captureCalls = [];
	const hasCaptureCalls = [];
	const releaseCalls = [];
	const origAdd = target.addEventListener.bind(target);
	const origRemove = target.removeEventListener.bind(target);

	target.addEventListener = function (type, listener, opts) {
		counts.set(type, (counts.get(type) || 0) + 1);
		return origAdd(type, listener, opts);
	};
	target.removeEventListener = function (type, listener, opts) {
		const cur = counts.get(type) || 0;
		if (cur > 0) counts.set(type, cur - 1);
		return origRemove(type, listener, opts);
	};
	target.setPointerCapture = function (id) {
		captures.add(id);
		captureCalls.push(id);
	};
	target.hasPointerCapture = function (id) {
		hasCaptureCalls.push(id);
		return captures.has(id);
	};
	target.releasePointerCapture = function (id) {
		captures.delete(id);
		releaseCalls.push(id);
	};
	target.count = function (type) {
		return counts.get(type) || 0;
	};
	target.captureCalls = captureCalls;
	target.hasCaptureCalls = hasCaptureCalls;
	target.releaseCalls = releaseCalls;
	return target;
}

function pointerEvent(type, { button = 0, pointerId = 1, clientX = 0, clientY = 0 } = {}) {
	return Object.assign(new Event(type, { cancelable: true }), { button, pointerId, clientX, clientY });
}

function keyEvent(type, key, modifiers = {}) {
	return Object.assign(new Event(type, { cancelable: true }), { key, ctrlKey: false, altKey: false, shiftKey: false, metaKey: false }, modifiers);
}

function makeKeyResize(handle, config = {}) {
	const log = { starts: 0, resized: [], ended: [] };
	log.press = (key, modifiers) => {
		const ev = keyEvent('keydown', key, modifiers);
		handle.dispatchEvent(ev);
		return ev;
	};
	log.resize = createResize(handle, Object.assign({
		onStart: () => { log.starts++; return { size: 100, min: 40, max: 300 }; },
		onResize: (size) => log.resized.push(size),
		onEnd: (info) => log.ended.push(info)
	}, config));
	return log;
}

beforeEach(() => {
	frames.clear();
	canceledFrames = [];
	direction = 'ltr';
});

after(() => {
	globalThis.requestAnimationFrame = origRAF;
	globalThis.cancelAnimationFrame = origCAF;
	globalThis.getComputedStyle = origGCS;
});

test('x axis, edge end, LTR grows by delta and batches to one onResize per frame', () => {
	const handle = makeHandle();
	const resized = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 40, max: 300 }),
		onResize: (size) => resized.push(size)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 50 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 60 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 70 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 80 }));
	assert.deepEqual(resized, []);
	flushFrames();
	assert.deepEqual(resized, [130]);

	r.destroy();
});

test('clamps size to min and max returned by onStart', () => {
	const handle = makeHandle();
	const resized = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 60, max: 140 }),
		onResize: (size) => resized.push(size)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 0 }));
	flushFrames();
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 300 }));
	flushFrames();
	assert.deepEqual(resized, [60, 140]);

	r.destroy();
});

test('RTL and start edge flip direction sign, and RTL + start flips back', () => {
	const runCase = (dir, edge) => {
		direction = dir;
		const handle = makeHandle();
		const resized = [];
		const r = createResize(handle, {
			edge,
			onStart: () => ({ size: 100, min: 40, max: 300 }),
			onResize: (size) => resized.push(size)
		});
		handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
		handle.dispatchEvent(pointerEvent('pointermove', { clientX: 120 }));
		flushFrames();
		r.destroy();
		return resized[0];
	};

	assert.equal(runCase('rtl', 'end'), 80);
	assert.equal(runCase('ltr', 'start'), 80);
	assert.equal(runCase('rtl', 'start'), 120);
});

test('axis y reads clientY and ignores clientX', () => {
	const handle = makeHandle();
	const resized = [];
	const r = createResize(handle, {
		axis: 'y',
		onStart: () => ({ size: 80, min: 40, max: 300 }),
		onResize: (size) => resized.push(size)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 10, clientY: 50 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 900, clientY: 75 }));
	flushFrames();
	assert.deepEqual(resized, [105]);

	r.destroy();
});

test('pointerup flushes pending position, calls onEnd once, and removes drag listeners', () => {
	const handle = makeHandle();
	const resized = [];
	const ended = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 40, max: 300 }),
		onResize: (size) => resized.push(size),
		onEnd: (info) => ended.push(info)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 145 }));
	handle.dispatchEvent(pointerEvent('pointerup', { clientX: 145 }));

	assert.deepEqual(resized, [145]);
	assert.deepEqual(ended, [{ size: 145, canceled: false }]);
	assert.equal(handle.count('pointermove'), 0);
	assert.equal(handle.count('pointerup'), 0);
	assert.equal(handle.count('pointercancel'), 0);
	assert.equal(canceledFrames.length, 1);

	r.destroy();
});

test('pointerup after no movement reports start size and does not call onResize', () => {
	const handle = makeHandle();
	const resized = [];
	const ended = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 120, min: 40, max: 300 }),
		onResize: (size) => resized.push(size),
		onEnd: (info) => ended.push(info)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointerup', { clientX: 100 }));

	assert.deepEqual(resized, []);
	assert.deepEqual(ended, [{ size: 120, canceled: false }]);

	r.destroy();
});

test('pointercancel calls onEnd with start size and canceled true and removes listeners', () => {
	const handle = makeHandle();
	const resized = [];
	const ended = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 40, max: 300 }),
		onResize: (size) => resized.push(size),
		onEnd: (info) => ended.push(info)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 160 }));
	flushFrames();
	handle.dispatchEvent(pointerEvent('pointercancel', { clientX: 160 }));

	assert.deepEqual(resized, [160]);
	assert.deepEqual(ended, [{ size: 100, canceled: true }]);
	assert.equal(handle.count('pointermove'), 0);
	assert.equal(handle.count('pointerup'), 0);
	assert.equal(handle.count('pointercancel'), 0);

	r.destroy();
});

test('onStart returning false refuses drag without capture, preventDefault, or listeners', () => {
	const handle = makeHandle();
	const r = createResize(handle, {
		onStart: () => false,
		onResize: () => {}
	});

	const ev = pointerEvent('pointerdown', { clientX: 50 });
	handle.dispatchEvent(ev);

	assert.equal(ev.defaultPrevented, false);
	assert.deepEqual(handle.captureCalls, []);
	assert.equal(handle.count('pointermove'), 0);
	assert.equal(handle.count('pointerup'), 0);
	assert.equal(handle.count('pointercancel'), 0);

	r.destroy();
});

test('accepted pointerdown calls preventDefault and requests pointer capture', () => {
	const handle = makeHandle();
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 40, max: 300 }),
		onResize: () => {}
	});

	const ev = pointerEvent('pointerdown', { pointerId: 7, clientX: 50 });
	handle.dispatchEvent(ev);

	assert.equal(ev.defaultPrevented, true);
	assert.deepEqual(handle.captureCalls, [7]);

	r.destroy();
});

test('non-primary button and second pointerdown while dragging are ignored', () => {
	const handle = makeHandle();
	let starts = 0;
	const r = createResize(handle, {
		onStart: () => { starts++; return { size: 100, min: 40, max: 300 }; },
		onResize: () => {}
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { button: 2, clientX: 50 }));
	assert.equal(starts, 0);

	handle.dispatchEvent(pointerEvent('pointerdown', { button: 0, pointerId: 1, clientX: 50 }));
	handle.dispatchEvent(pointerEvent('pointerdown', { button: 0, pointerId: 2, clientX: 60 }));
	assert.equal(starts, 1);

	r.destroy();
});

test('events from another pointerId during drag are ignored', () => {
	const handle = makeHandle();
	const resized = [];
	const ended = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 40, max: 300 }),
		onResize: (size) => resized.push(size),
		onEnd: (info) => ended.push(info)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { pointerId: 1, clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointermove', { pointerId: 2, clientX: 180 }));
	handle.dispatchEvent(pointerEvent('pointerup', { pointerId: 2, clientX: 180 }));
	handle.dispatchEvent(pointerEvent('pointercancel', { pointerId: 2, clientX: 180 }));
	flushFrames();

	assert.deepEqual(resized, []);
	assert.deepEqual(ended, []);
	assert.equal(handle.count('pointermove'), 1);

	r.destroy();
});

test('destroy mid-drag releases capture, cancels frame, removes listeners silently; idle removes pointerdown', () => {
	const handle = makeHandle();
	const resized = [];
	const ended = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 40, max: 300 }),
		onResize: (size) => resized.push(size),
		onEnd: (info) => ended.push(info)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { pointerId: 3, clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointermove', { pointerId: 3, clientX: 150 }));
	r.destroy();

	assert.deepEqual(handle.releaseCalls, [3]);
	assert.equal(canceledFrames.length, 1);
	assert.equal(handle.count('pointerdown'), 0);
	assert.equal(handle.count('pointermove'), 0);
	assert.equal(handle.count('pointerup'), 0);
	assert.equal(handle.count('pointercancel'), 0);

	flushFrames();
	handle.dispatchEvent(pointerEvent('pointermove', { pointerId: 3, clientX: 200 }));
	handle.dispatchEvent(pointerEvent('pointerup', { pointerId: 3, clientX: 200 }));
	assert.deepEqual(resized, []);
	assert.deepEqual(ended, []);

	const idle = makeHandle();
	const rIdle = createResize(idle, { onStart: () => false, onResize: () => {} });
	assert.equal(idle.count('pointerdown'), 1);
	rIdle.destroy();
	assert.equal(idle.count('pointerdown'), 0);
});

test('arrow keys move the size 10px per keydown, one onResize per frame, one onEnd on keyup', () => {
	const handle = makeHandle();
	const log = makeKeyResize(handle);

	const ev = log.press('ArrowRight');
	log.press('ArrowRight');
	assert.equal(ev.defaultPrevented, true);
	assert.deepEqual(log.resized, []);
	flushFrames();
	assert.deepEqual(log.resized, [120]);
	log.press('ArrowLeft');
	// keyup applies the last keydown although no frame ran since.
	handle.dispatchEvent(keyEvent('keyup', 'ArrowLeft'));
	assert.deepEqual(log.resized, [120, 110]);
	assert.deepEqual(log.ended, [{ size: 110, canceled: false }]);
	assert.equal(log.starts, 1);
	assert.equal(handle.count('keyup'), 0);
	assert.equal(handle.count('blur'), 0);

	log.resize.destroy();
	assert.equal(handle.count('keydown'), 0);
});

test('arrow keys mirror in RTL and use up and down on the y axis', () => {
	const runCase = (dir, axis, key) => {
		direction = dir;
		const handle = makeHandle();
		const log = makeKeyResize(handle, { axis });
		log.press(key);
		handle.dispatchEvent(keyEvent('keyup', key));
		log.resize.destroy();
		return log.resized[0];
	};
	assert.equal(runCase('rtl', 'x', 'ArrowRight'), 90);
	assert.equal(runCase('rtl', 'x', 'ArrowLeft'), 110);
	assert.equal(runCase('ltr', 'y', 'ArrowDown'), 110);
	assert.equal(runCase('ltr', 'y', 'ArrowRight'), undefined);
});

test('keydowns past a limit do not add up: one key back leaves the limit', () => {
	const handle = makeHandle();
	const log = makeKeyResize(handle, { onStart: () => ({ size: 100, min: 40, max: 115 }) });

	for (let i = 0; i < 6; i++) log.press('ArrowRight');
	flushFrames();
	log.press('ArrowLeft');
	flushFrames();
	assert.deepEqual(log.resized, [115, 105]);

	log.resize.destroy();
});

test('Escape cancels a live key resize only; blur ends it', () => {
	const handle = makeHandle();
	const log = makeKeyResize(handle);

	assert.equal(log.press('Escape').defaultPrevented, false);
	log.press('ArrowRight');
	assert.equal(log.press('Escape').defaultPrevented, true);
	assert.deepEqual(log.ended, [{ size: 100, canceled: true }]);
	flushFrames();
	assert.deepEqual(log.resized, []);

	log.press('ArrowRight');
	handle.dispatchEvent(new Event('blur'));
	assert.deepEqual(log.ended[1], { size: 110, canceled: false });

	log.resize.destroy();
});

test('other keys, arrows with a modifier and a refused start are left to the browser', () => {
	const handle = makeHandle();
	const log = makeKeyResize(handle);

	for (const ev of [
		log.press('Home'), log.press('Enter'), log.press('ArrowUp'),
		log.press('ArrowRight', { ctrlKey: true }), log.press('ArrowRight', { altKey: true }),
		log.press('ArrowRight', { shiftKey: true }), log.press('ArrowRight', { metaKey: true })
	]) assert.equal(ev.defaultPrevented, false);
	assert.equal(log.starts, 0);
	log.resize.destroy();

	const refused = makeKeyResize(makeHandle(), { onStart: () => false });
	assert.equal(refused.press('ArrowRight').defaultPrevented, false);
	refused.resize.destroy();
});

test('pointer and keys do not overlap', () => {
	const handle = makeHandle();
	const log = makeKeyResize(handle);

	log.press('ArrowRight');
	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 50 }));
	assert.equal(log.starts, 1);
	assert.deepEqual(handle.captureCalls, []);
	handle.dispatchEvent(keyEvent('keyup', 'ArrowRight'));

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 50 }));
	assert.equal(log.press('ArrowRight').defaultPrevented, false);
	assert.equal(log.press('Escape').defaultPrevented, false);
	handle.dispatchEvent(pointerEvent('pointerup', { clientX: 50 }));
	assert.equal(log.starts, 2);
	assert.deepEqual(log.ended, [{ size: 110, canceled: false }, { size: 100, canceled: false }]);

	log.resize.destroy();
});

test('destroy during a key resize is silent and removes its listeners', () => {
	const handle = makeHandle();
	const log = makeKeyResize(handle);

	log.press('ArrowRight');
	log.resize.destroy();
	flushFrames();
	handle.dispatchEvent(keyEvent('keyup', 'ArrowRight'));
	assert.deepEqual(handle.hasCaptureCalls, []);
	assert.deepEqual(log.resized, []);
	assert.deepEqual(log.ended, []);
	for (const type of ['keydown', 'keyup', 'blur', 'pointerdown']) assert.equal(handle.count(type), 0);
});

test('onEnd is optional', () => {
	const handle = makeHandle();
	const resized = [];
	const r = createResize(handle, {
		onStart: () => ({ size: 100, min: 40, max: 300 }),
		onResize: (size) => resized.push(size)
	});

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointermove', { clientX: 120 }));
	handle.dispatchEvent(pointerEvent('pointerup', { clientX: 120 }));
	assert.deepEqual(resized, [120]);

	handle.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
	handle.dispatchEvent(pointerEvent('pointercancel', { clientX: 100 }));

	r.destroy();
});
