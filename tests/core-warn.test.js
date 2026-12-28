import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { warn } from '../components/core/index.js';

function withWarnSpy(fn) {
	const calls = [];
	const origWarn = console.warn;
	console.warn = (...args) => calls.push(args);
	try {
		return fn(calls, origWarn);
	} finally {
		console.warn = origWarn;
	}
}

test('importing core/index.js and events.js with window defined leaves console.warn identical', async () => {
	const savedWindow = globalThis.window;
	const before = console.warn;
	try {
		globalThis.window = {};
		await import('../components/core/index.js');
		assert.equal(console.warn, before);

		// Force a fresh module evaluation of events.js while window is defined
		const freshEvents = await import(`../components/core/events.js?no-patch-check=${Date.now()}`);
		assert.equal(console.warn, before);
		assert.equal(typeof freshEvents.warn, 'function');
		assert.equal(globalThis.window.Ashlar._warnBound, undefined);
	} finally {
		globalThis.window = savedWindow;
	}
});

test('host console.warn calls always print regardless of debug mode or prefix', () => {
	const savedWindow = globalThis.window;
	const savedDocument = globalThis.document;
	try {
		globalThis.document = { body: { hasAttribute: () => false } };

		// Debug off
		globalThis.window = { Ashlar: { debug: false } };
		withWarnSpy(calls => {
			console.warn('[Ashlar-like host] x');
			console.warn('plain');
			assert.equal(calls.length, 2);
			assert.deepEqual(calls[0], ['[Ashlar-like host] x']);
			assert.deepEqual(calls[1], ['plain']);
		});

		// Debug on
		globalThis.window = { Ashlar: { debug: true } };
		withWarnSpy(calls => {
			console.warn('[Ashlar-like host] x');
			console.warn('plain');
			assert.equal(calls.length, 2);
		});
	} finally {
		globalThis.window = savedWindow;
		globalThis.document = savedDocument;
	}
});

test('warn() suppresses library warnings when debug is off', () => {
	const savedWindow = globalThis.window;
	const savedDocument = globalThis.document;
	try {
		globalThis.window = { Ashlar: {} };
		globalThis.document = { body: { hasAttribute: () => false } };
		withWarnSpy(calls => {
			warn('[ashlar-x] msg');
			assert.equal(calls.length, 0);
		});
	} finally {
		globalThis.window = savedWindow;
		globalThis.document = savedDocument;
	}
});

test('warn() prints once with identical args when window.Ashlar.debug is true', () => {
	const savedWindow = globalThis.window;
	try {
		globalThis.window = { Ashlar: { debug: true } };
		const detail = { id: 42 };
		withWarnSpy(calls => {
			warn('[ashlar-x] msg', detail, 'extra');
			assert.equal(calls.length, 1);
			assert.deepEqual(calls[0], ['[ashlar-x] msg', detail, 'extra']);
		});
	} finally {
		globalThis.window = savedWindow;
	}
});

test('warn() honours element-scoped dev mode via closest("[data-ashlar-debug]")', () => {
	const savedWindow = globalThis.window;
	const savedDocument = globalThis.document;
	try {
		globalThis.window = { Ashlar: {} };
		const htmlEl = { nodeType: 1 };
		const debugHost = { nodeType: 1 };
		globalThis.document = {
			documentElement: htmlEl,
			body: { hasAttribute: () => false }
		};

		const scopedEl = {
			nodeType: 1,
			closest: sel => (sel === '[data-ashlar-debug]' ? debugHost : null)
		};
		const outsideEl = {
			nodeType: 1,
			closest: () => null
		};
		const htmlScopedEl = {
			nodeType: 1,
			closest: sel => (sel === '[data-ashlar-debug]' ? htmlEl : null)
		};

		withWarnSpy(calls => {
			warn('[ashlar-x]', 'note', outsideEl);
			assert.equal(calls.length, 0, 'element outside debug host must stay silent');

			warn('[ashlar-x]', 'note', htmlScopedEl);
			assert.equal(calls.length, 0, 'html[data-ashlar-debug] must stay silent');

			warn('[ashlar-x]', 'note', scopedEl);
			assert.equal(calls.length, 1);
			assert.deepEqual(calls[0], ['[ashlar-x]', 'note', scopedEl]);
		});
	} finally {
		globalThis.window = savedWindow;
		globalThis.document = savedDocument;
	}
});

test('warn() reads console.warn at call time when host replaces console.warn later', () => {
	const savedWindow = globalThis.window;
	const savedDocument = globalThis.document;
	const origWarn = console.warn;
	try {
		globalThis.window = { Ashlar: {} };
		globalThis.document = { body: { hasAttribute: () => false } };

		const hostCalls = [];
		console.warn = (...args) => hostCalls.push(args);

		// Debug off -> suppressed even though host replaced console.warn
		warn('[ashlar-x] silent');
		assert.equal(hostCalls.length, 0);

		// Debug on -> reaches host's replacement console.warn
		globalThis.window.Ashlar.debug = true;
		warn('[ashlar-x] visible', 123);
		assert.equal(hostCalls.length, 1);
		assert.deepEqual(hostCalls[0], ['[ashlar-x] visible', 123]);
	} finally {
		console.warn = origWarn;
		globalThis.window = savedWindow;
		globalThis.document = savedDocument;
	}
});

test('no console.warn = assignment or _warnBound guard remains in component source files', () => {
	const root = path.resolve('components');
	const offenders = [];

	function scanDir(dir) {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				scanDir(full);
			} else if (entry.name.endsWith('.js')) {
				const text = fs.readFileSync(full, 'utf8');
				if (/console\.warn\s*=/.test(text) || /_warnBound/.test(text)) {
					offenders.push(path.relative(root, full));
				}
			}
		}
	}

	scanDir(path.join(root, 'core'));
	for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
		if (!entry.isDirectory() || entry.name === 'core') continue;
		const srcDir = path.join(root, entry.name, 'src');
		if (fs.existsSync(srcDir)) scanDir(srcDir);
		// Sub-components live one level down: <parent>/<sub>/src.
		for (const sub of fs.readdirSync(path.join(root, entry.name), { withFileTypes: true })) {
			if (!sub.isDirectory() || sub.name === 'src') continue;
			const subSrc = path.join(root, entry.name, sub.name, 'src');
			if (fs.existsSync(subSrc)) scanDir(subSrc);
		}
	}

	assert.deepEqual(offenders, []);
});
