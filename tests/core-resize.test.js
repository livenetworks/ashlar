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
	target.releaseCalls = releaseCalls;
	return target;
}

function pointerEvent(type, { button = 0, pointerId = 1, clientX = 0, clientY = 0 } = {}) {
	return Object.assign(new Event(type, { cancelable: true }), { button, pointerId, clientX, clientY });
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
