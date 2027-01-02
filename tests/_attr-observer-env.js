import { registerHooks } from 'node:module';

// Shared setup for the attribute-observer tests: a fresh window, a fake document, and a MutationObserver
// that hands the attribute callback to the test so records can be fired by hand.

let _bundlerResolveInstalled = false;

// Lets Node load component sources that use bundler-style imports (`../../core`, extensionless `./foo`).
export function installBundlerResolve() {
	if (_bundlerResolveInstalled) return;
	_bundlerResolveInstalled = true;
	registerHooks({
		resolve(specifier, context, nextResolve) {
			if (specifier === '../../core' || specifier === '../../../core') {
				return nextResolve(specifier + '/index.js', context);
			}
			if (specifier.startsWith('./') && !specifier.endsWith('.js')) {
				return nextResolve(specifier + '.js', context);
			}
			return nextResolve(specifier, context);
		}
	});
}

export function setupAttrObserver({ debug = false, sink = null } = {}) {
	const saved = { window: globalThis.window, document: globalThis.document, observer: globalThis.MutationObserver };
	let callback = null;
	let lastOptions = null;
	let observeCount = 0;
	let disconnectCount = 0;
	let pending = [];

	globalThis.MutationObserver = class {
		constructor(cb) { this.cb = cb; }
		observe(target, options) {
			if (options && options.attributes) {
				callback = this.cb;
				lastOptions = options;
				observeCount++;
			}
		}
		disconnect() {
			disconnectCount++;
			if (this.cb === callback) pending.length = 0;
		}
		takeRecords() {
			const out = pending.slice();
			pending.length = 0;
			return out;
		}
	};
	globalThis.window = { Ashlar: {} };
	if (debug) globalThis.window.Ashlar.debug = true;
	if (sink) globalThis.window.Ashlar._debugSink = sink;
	globalThis.document = {
		body: { nodeType: 1, querySelectorAll: () => [], matches: () => false, hasAttribute: () => false, querySelector: () => null },
		readyState: 'complete',
		addEventListener: () => {},
		contains: () => true
	};

	return {
		// Valid once a component has been registered (that installs the observer).
		fire: records => callback(records),
		queuePending: records => pending.push(...records),
		deliverPending: () => callback(pending.splice(0)),
		options: () => lastOptions,
		filter: () => (lastOptions && lastOptions.attributeFilter ? lastOptions.attributeFilter.slice() : null),
		counts: () => ({ observe: observeCount, disconnect: disconnectCount }),
		restore() {
			globalThis.window = saved.window;
			globalThis.document = saved.document;
			globalThis.MutationObserver = saved.observer;
		}
	};
}

// A host element with live attributes and, optionally, an instance under `instanceKey`.
// write() sets the attribute and returns the record the observer would deliver for it.
export function makeHost(attrs = {}, instanceKey = null) {
	const el = {
		nodeType: 1,
		getAttribute: name => (name in attrs ? attrs[name] : null),
		hasAttribute: name => name in attrs,
		closest: () => null,
		write(name, value) {
			const oldValue = name in attrs ? attrs[name] : null;
			attrs[name] = value;
			return { type: 'attributes', target: el, attributeName: name, oldValue };
		}
	};
	if (instanceKey) el[instanceKey] = {};
	return el;
}
