import test from 'node:test';
import assert from 'node:assert/strict';

import { createBatcher, registerComponent } from '../components/core/index.js';
import { beginRound } from '../components/core/loop-watch.js';
import { setupAttrObserver, makeHost } from './_attr-observer-env.js';

const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));

// Counts console.warn calls and setTimeout calls for one test.
function spy() {
	const warns = [];
	const timers = { count: 0 };
	const realWarn = console.warn;
	const realSetTimeout = globalThis.setTimeout;
	console.warn = (...args) => { warns.push(args); };
	globalThis.setTimeout = (...args) => { timers.count++; return realSetTimeout(...args); };
	return { warns, timers, restore() { console.warn = realWarn; globalThis.setTimeout = realSetTimeout; } };
}

function withWindow(props) {
	const saved = globalThis.window;
	globalThis.window = { Ashlar: Object.assign({}, props) };
	return () => { globalThis.window = saved; };
}

// A render function that schedules itself `rounds` times, then resolves.
function selfScheduling() {
	let left = 0;
	let done = null;
	const render = () => {
		if (--left > 0) schedule();
		else done();
	};
	const schedule = createBatcher(render);
	return { render, run(rounds) { left = rounds; return new Promise(resolve => { done = resolve; schedule(); }); } };
}

function registerLoopy() {
	const runs = { count: 0 };
	registerComponent('data-ashlar-loopy', 'ashlarLoopy', function Loopy(dom) { dom.ashlarLoopy = this; }, 'ashlar-loopy', {
		attributes: {
			'data-ashlar-loopy': { type: 'marker' },
			'data-ashlar-loopy-n': { type: 'string', effect: () => { runs.count++; } }
		}
	});
	return runs;
}

// ─── Gate ──────────────────────────────────────────────────

test('the gate reads two properties and never scans the document', () => {
	const restoreWindow = withWindow({});
	const savedDocument = globalThis.document;
	let scans = 0;
	globalThis.document = {
		documentElement: { hasAttribute: () => { scans++; return false; } },
		body: { hasAttribute: () => { scans++; return false; }, querySelector: () => { scans++; return null; } }
	};
	try {
		for (let i = 0; i < 1000; i++) assert.equal(beginRound(), null);
		assert.equal(scans, 0);

		globalThis.window.Ashlar.debug = true;
		assert.notEqual(beginRound(), null);
		globalThis.window.Ashlar.debug = false;
		globalThis.window.Ashlar._debugSink = () => {};
		assert.notEqual(beginRound(), null);

		globalThis.window = undefined;
		assert.equal(beginRound(), null);
	} finally {
		globalThis.document = savedDocument;
		restoreWindow();
	}
});

// ─── Batcher ───────────────────────────────────────────────

test('a render that schedules itself warns once, names the function, and keeps running', async () => {
	const restoreWindow = withWindow({ debug: true });
	const s = spy();
	try {
		const loop = selfScheduling();
		await loop.run(150);
		assert.equal(s.warns.length, 1);
		assert.match(s.warns[0][0], /^\[ashlar-core\] A render function ran 100 rounds/);
		assert.equal(s.warns[0][1], loop.render);
		await nextTask();
	} finally {
		s.restore();
		restoreWindow();
	}
});

test('rounds of separate tasks never accumulate; 100 in one task warn', async () => {
	const restoreWindow = withWindow({ debug: true });
	const s = spy();
	try {
		const loop = selfScheduling();
		await loop.run(99);
		await nextTask();
		await loop.run(99);
		assert.equal(s.warns.length, 0);
		await nextTask();
		await loop.run(100);
		assert.equal(s.warns.length, 1);
		await nextTask();
	} finally {
		s.restore();
		restoreWindow();
	}
});

test('in production a loop is neither counted nor timed', async () => {
	const restoreWindow = withWindow({});
	const s = spy();
	try {
		const loop = selfScheduling();
		await loop.run(500);
		assert.equal(s.warns.length, 0);
		assert.equal(s.timers.count, 0);
	} finally {
		s.restore();
		restoreWindow();
	}
});

// ─── Effects ───────────────────────────────────────────────

test('an effect that writes its own attribute warns once with tag, attribute and element', async () => {
	const env = setupAttrObserver({ debug: true });
	const s = spy();
	try {
		const runs = registerLoopy();
		const host = makeHost({ 'data-ashlar-loopy': '' }, 'ashlarLoopy');
		for (let i = 1; i <= 150; i++) env.fire([host.write('data-ashlar-loopy-n', String(i))]);
		assert.equal(runs.count, 150);
		assert.equal(s.warns.length, 1);
		assert.match(s.warns[0][0], /^\[ashlar-core\] ashlar-loopy: the effect for "data-ashlar-loopy-n" ran 100 rounds/);
		assert.equal(s.warns[0][1], host);
		await nextTask();
	} finally {
		s.restore();
		env.restore();
	}
});

test('records of one observer callback are one round', async () => {
	const env = setupAttrObserver({ debug: true });
	const s = spy();
	try {
		const runs = registerLoopy();
		const host = makeHost({ 'data-ashlar-loopy': '' }, 'ashlarLoopy');

		const burst = [];
		for (let i = 1; i <= 150; i++) burst.push(host.write('data-ashlar-loopy-n', String(i)));
		env.fire(burst);
		assert.equal(runs.count, 150);
		assert.equal(s.warns.length, 0);

		for (let i = 151; i <= 248; i++) env.fire([host.write('data-ashlar-loopy-n', String(i))]);
		assert.equal(s.warns.length, 0);
		env.fire([host.write('data-ashlar-loopy-n', '249')]);
		assert.equal(s.warns.length, 1);
		await nextTask();
	} finally {
		s.restore();
		env.restore();
	}
});

test('each element and attribute is counted on its own', async () => {
	const env = setupAttrObserver({ debug: true });
	const s = spy();
	try {
		registerLoopy();
		const a = makeHost({ 'data-ashlar-loopy': '' }, 'ashlarLoopy');
		const b = makeHost({ 'data-ashlar-loopy': '' }, 'ashlarLoopy');
		for (let i = 1; i <= 60; i++) {
			env.fire([a.write('data-ashlar-loopy-n', String(i))]);
			env.fire([b.write('data-ashlar-loopy-n', String(i))]);
		}
		assert.equal(s.warns.length, 0);
		await nextTask();
	} finally {
		s.restore();
		env.restore();
	}
});

test('effect rounds of separate tasks never accumulate', async () => {
	const env = setupAttrObserver({ debug: true });
	const s = spy();
	try {
		registerLoopy();
		const host = makeHost({ 'data-ashlar-loopy': '' }, 'ashlarLoopy');
		for (let i = 1; i <= 99; i++) env.fire([host.write('data-ashlar-loopy-n', 'a' + i)]);
		await nextTask();
		for (let i = 1; i <= 99; i++) env.fire([host.write('data-ashlar-loopy-n', 'b' + i)]);
		assert.equal(s.warns.length, 0);
		await nextTask();
	} finally {
		s.restore();
		env.restore();
	}
});

test('in production an effect loop is neither counted nor timed', () => {
	const env = setupAttrObserver({ debug: false });
	const s = spy();
	try {
		const runs = registerLoopy();
		const host = makeHost({ 'data-ashlar-loopy': '' }, 'ashlarLoopy');
		for (let i = 1; i <= 300; i++) env.fire([host.write('data-ashlar-loopy-n', String(i))]);
		assert.equal(runs.count, 300);
		assert.equal(s.warns.length, 0);
		assert.equal(s.timers.count, 0);
	} finally {
		s.restore();
		env.restore();
	}
});
