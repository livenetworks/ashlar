import { attrEffects, reactiveNames, validateAttrValue } from './attrs.js';
import { hasActiveDebug, isDevMode } from './events.js';
import { guardBody } from './dom.js';
import { beginRound, noteRound } from './loop-watch.js';

function _initElement(el, entry) {
	if (!el[entry.attribute]) {
		if (window.Ashlar._persistSink && el.hasAttribute && el.hasAttribute('data-ashlar-persist')) {
			window.Ashlar._persistSink(el, entry.selector);
		}
		try {
			el[entry.attribute] = new entry.ComponentFn(el);
		} catch (err) {
			console.error('[' + entry.attribute + '] init failed', el, err);
		}
	}
}

// ─── Find Elements ─────────────────────────────────────────

export function findElements(root, selector, attribute, ComponentClass) {
	if (root.nodeType !== 1) return;

	// Support both simple attribute names and full CSS selectors
	const isComplex = selector.indexOf('[') !== -1 || selector.indexOf('.') !== -1 || selector.indexOf('#') !== -1;
	const query = isComplex ? selector : '[' + selector + ']';
	const entry = { selector: selector, attribute: attribute, ComponentFn: ComponentClass };

	if (root.matches && root.matches(query)) {
		_initElement(root, entry);
	}
	if (root.querySelectorAll) {
		const items = root.querySelectorAll(query);
		for (let i = 0; i < items.length; i++) {
			_initElement(items[i], entry);
		}
	}
}

// ─── Loader Gate State & Primitives ──────────────────────
if (typeof window !== 'undefined') {
	window.Ashlar = window.Ashlar || {};
	window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0;
	window.Ashlar._bootQueue = window.Ashlar._bootQueue || [];
}

export function holdInit() {
	if (typeof window !== 'undefined') {
		window.Ashlar = window.Ashlar || {};
		window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1;
	}
}

export function releaseInit() {
	if (typeof window !== 'undefined') {
		window.Ashlar = window.Ashlar || {};
		window.Ashlar._bootHolds = Math.max(0, (window.Ashlar._bootHolds || 0) - 1);
		if (window.Ashlar._bootHolds === 0 && window.Ashlar._bootQueue) {
			const queue = window.Ashlar._bootQueue;
			window.Ashlar._bootQueue = [];
			for (let i = 0; i < queue.length; i++) {
				queue[i]();
			}
		}
	}
}

export function pendingCount() {
	return (typeof window !== 'undefined' && window.Ashlar) ? (window.Ashlar._bootHolds || 0) : 0;
}

export function queueBoot(fn) {
	if (typeof window !== 'undefined') {
		window.Ashlar = window.Ashlar || {};
		window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0;
		window.Ashlar._bootQueue = window.Ashlar._bootQueue || [];

		if (window.Ashlar._bootHolds > 0) {
			window.Ashlar._bootQueue.push(fn);
		} else {
			setTimeout(fn, 0);
		}
	} else {
		fn();
	}
}

// ─── Shared Attribute Observer ─────────────────────────────

function _attrRegistry() {
	window.Ashlar = window.Ashlar || {};
	const registry = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry
		|| { byAttr: new Map(), reactive: [], persist: [] };

	registry.byReactive = registry.byReactive || new Map();
	registry.reactiveWildcard = registry.reactiveWildcard || [];
	return registry;
}

function _registerAttrEntry(entry) {
	const registry = _attrRegistry();
	const observed = entry.observed || [];
	for (let i = 0; i < observed.length; i++) {
		const name = observed[i];
		if (!registry.byAttr.has(name)) registry.byAttr.set(name, []);
		registry.byAttr.get(name).push(entry);
	}
	registry.byDeclaredAttr = registry.byDeclaredAttr || new Map();
	if (entry.attributes) {
		for (const attrName in entry.attributes) {
			if (!registry.byDeclaredAttr.has(attrName)) registry.byDeclaredAttr.set(attrName, []);
			const list = registry.byDeclaredAttr.get(attrName);
			if (!list.some(item => item.componentTag === entry.componentTag)) {
				list.push({
					spec: entry.attributes[attrName],
					componentTag: entry.componentTag
				});
			}
		}
	}
	if (entry.onAttrChange || entry.effects) {
		// Retained on window.Ashlar._attrRegistry for mixed standalone component bundles.
		registry.reactive.push(entry);

		const names = reactiveNames(entry);
		if (names === null) {
			registry.reactiveWildcard.push(entry);
		} else {
			for (const name of names) {
				if (!registry.byReactive.has(name)) registry.byReactive.set(name, []);
				registry.byReactive.get(name).push(entry);
			}
		}
	}
	if (entry.persist) registry.persist.push(entry);
	_scheduleAttrFilterRefresh();
}

function _computeAttrFilter() {
	if (hasActiveDebug()) return null;
	const registry = _attrRegistry();
	if (registry.reactiveWildcard.length > 0) return null;

	const names = new Set();
	for (const key of registry.byAttr.keys()) names.add(key);
	for (const key of registry.byReactive.keys()) names.add(key);
	if (registry.byDeclaredAttr) {
		for (const key of registry.byDeclaredAttr.keys()) names.add(key);
	}
	if (!names.size) names.add('data-ashlar-debug');
	return Array.from(names);
}

function _handleAttrMutations(mutations) {
	const round = beginRound();
	for (let i = 0; i < mutations.length; i++) {
		try {
			_handleAttrMutation(mutations[i], round);
		} catch (err) {
			console.error('[ashlar-core] mutation handler failed', mutations[i].target, err);
		}
	}
}

function _refreshAttrFilter() {
	if (typeof window === 'undefined' || !window.Ashlar) return;
	window.Ashlar._attrFilterRefreshQueued = false;
	const obs = window.Ashlar._attrObserver;
	if (!obs || typeof document === 'undefined' || !document.body) return;
	const pending = obs.takeRecords ? obs.takeRecords() : [];
	obs.disconnect();
	const filter = _computeAttrFilter();
	const opts = { attributes: true, subtree: true, attributeOldValue: true };
	if (filter) opts.attributeFilter = filter;
	obs.observe(document.body, opts);
	// A pending handler can write attributes, including ones just added to the filter.
	if (pending.length) _handleAttrMutations(pending);
}

function _scheduleAttrFilterRefresh() {
	if (typeof window === 'undefined' || !window.Ashlar || !window.Ashlar._attrObserver) return;
	if (window.Ashlar._attrFilterRefreshQueued) return;
	window.Ashlar._attrFilterRefreshQueued = true;
	queueMicrotask(_refreshAttrFilter);
}

function _runReactive(list, el, name, oldValue, round) {
	for (let i = 0; i < list.length; i++) {
		const entry = list[i];
		if (!el[entry.attribute]) continue;
		const effect = entry.effects && entry.effects[name];
		const run = effect || (entry.onAttrChange && (!entry.declared || entry.declared.has(name)) ? entry.onAttrChange : null);
		if (!run) continue;
		if (round) noteRound(round, el, name, entry.componentTag);
		run(el, name, oldValue);
	}
}

function _handleAttrMutation(mut, round) {
	const name = mut.attributeName;
	const isDataAshlar = name.indexOf('data-ashlar-') === 0;
	const registry = _attrRegistry();
	const entries = registry.byAttr.get(name);
	// A declared effect runs for its exact name under any data- prefix. Native names (datetime, lang) stay on extraAttributes.
	const byName = name.indexOf('data-') === 0 ? registry.byReactive.get(name) : undefined;
	const isDeclared = !!(registry.byDeclaredAttr && registry.byDeclaredAttr.has(name));

	// Fast bailout: undeclared non-library attributes exit before any debug check or DOM read.
	if (!isDataAshlar && !entries && !byName && !(isDeclared && isDevMode(mut.target))) {
		return;
	}

	const el = mut.target;

	// echo guard — a same-value setAttribute still produces a record
	if (mut.oldValue === el.getAttribute(name)) return;

	// Dev-mode runtime attribute validation (validates all declared attributes on host or child)
	if (isDeclared && isDevMode(el)) {
		const declared = registry.byDeclaredAttr.get(name);
		const val = el.getAttribute(name);
		for (let i = 0; i < declared.length; i++) {
			validateAttrValue(declared[i].spec, val, name, declared[i].componentTag, el);
		}
	}

	// debug sink — library attribute mutations and declared project attributes only
	if (window.Ashlar._debugSink && (isDataAshlar || entries || byName)) {
		window.Ashlar._debugSink('attr', name, el, { oldValue: mut.oldValue, newValue: el.getAttribute(name) });
	}

	// Reactive path
	if (byName) _runReactive(byName, el, name, mut.oldValue, round);
	if (isDataAshlar && registry.reactiveWildcard.length) _runReactive(registry.reactiveWildcard, el, name, mut.oldValue, round);

	if (!entries) return;
	const list = entries.length > 1 ? entries.slice() : entries;
	for (let i = 0; i < list.length; i++) {
		const entry = list[i];
		if (entry._ashlarDisposed) continue;
		// Raw handler — components that own their own lifecycle
		if (entry.handler) {
			entry.handler(el, name, mut.oldValue);
			continue;
		}
		// Legacy path — fallback for lang/datetime foreign attributes
		if (entry.onAttributeChange && el[entry.attribute]) {
			entry.onAttributeChange(el, name);
		} else {
			findElements(el, entry.selector, entry.attribute, entry.ComponentFn);
			if (entry.onInit) entry.onInit(el);
		}
	}
}

function _ensureAttrObserver() {
	window.Ashlar = window.Ashlar || {};
	if (window.Ashlar._attrObserverBound) return;
	window.Ashlar._attrObserverBound = true;
	window.Ashlar._refreshAttrFilter = _scheduleAttrFilterRefresh;

	guardBody(function () {
		const observer = new MutationObserver(_handleAttrMutations);
		window.Ashlar._attrObserver = observer;
		const filter = _computeAttrFilter();
		const opts = {
			attributes: true,
			subtree: true,
			attributeOldValue: true
		};
		if (filter) opts.attributeFilter = filter;
		observer.observe(document.body, opts);
	}, 'ashlar-core');
}

function _lifecycleRegistry() {
	window.Ashlar = window.Ashlar || {};
	const registry = window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
	return registry;
}

function _subtreeRegistry() {
	window.Ashlar = window.Ashlar || {};
	const registry = window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
	return registry;
}

function _destroyNode(item, entries) {
	if (document.contains(item)) return;
	for (let r = 0; r < entries.length; r++) {
		const entry = entries[r];
		if (entry._ashlarDisposed) continue;
		if (entry.attribute) {
			const inst = item[entry.attribute];
			if (!inst) continue;
			if (typeof inst.destroy === 'function') {
				try {
					inst.destroy();
				} catch (err) {
					console.error('[' + entry.attribute + '] destroy failed', item, err);
				}
			}
			delete item[entry.attribute];
			if (document.contains(item)) return;
		} else if (entry.onDestroy && entry.query && item.matches && item.matches(entry.query)) {
			entry.onDestroy(item);
			if (document.contains(item)) return;
		}
	}
}

function _handleChildListMutation(mutation) {
	const registry = _lifecycleRegistry();
	if (!registry.length) return;

	// Fast bailout: ignore mutations inside contenteditable / rich-text editor surfaces
	const target = mutation.target;
	if (target) {
		const targetEl = target.nodeType === 1 ? target : target.parentElement;
		if (targetEl && (targetEl.isContentEditable || (targetEl.closest && targetEl.closest('[contenteditable]:not([contenteditable="false"])')))) {
			return;
		}
	}

	const entriesSnap = registry.slice();
	const subtreeEntries = _subtreeRegistry();
	const subtreeSnap = subtreeEntries.length ? subtreeEntries.slice() : subtreeEntries;
	if (mutation.target && subtreeSnap.length) {
		for (let r = 0; r < subtreeSnap.length; r++) {
			const entry = subtreeSnap[r];
			if (entry._ashlarDisposed) continue;
			const query = entry.query;
			const host = mutation.target.nodeType === 1
				? (mutation.target.matches && mutation.target.matches(query) ? mutation.target : (mutation.target.closest ? mutation.target.closest(query) : null))
				: (mutation.target.parentElement && mutation.target.parentElement.closest ? mutation.target.parentElement.closest(query) : null);
			if (host) entry.onSubtreeChange(host, mutation);
		}
	}

	for (let j = 0; j < mutation.addedNodes.length; j++) {
		const node = mutation.addedNodes[j];
		if (node.nodeType !== 1) continue;
		const hasDesc = !!(node.firstElementChild || (node.children && node.children.length));
		for (let r = 0; r < entriesSnap.length; r++) {
			const entry = entriesSnap[r];
			if (entry._ashlarDisposed) continue;
			const q = entry.query;
			if (!q) continue;
			if (node.matches && node.matches(q)) {
				if (entry.ComponentFn) _initElement(node, entry);
				if (entry.onInit) entry.onInit(node);
			}
			if (hasDesc && node.querySelectorAll) {
				const items = node.querySelectorAll(q);
				for (let m = 0; m < items.length; m++) {
					if (entry.ComponentFn) _initElement(items[m], entry);
					if (entry.onInit) entry.onInit(items[m]);
				}
			}
		}
	}

	for (let j = 0; j < mutation.removedNodes.length; j++) {
		const node = mutation.removedNodes[j];
		if (node.nodeType !== 1 || document.contains(node)) continue;
		_destroyNode(node, entriesSnap);
		if ((node.firstElementChild || (node.children && node.children.length)) && node.querySelectorAll) {
			const items = node.querySelectorAll('*');
			for (let k = 0; k < items.length; k++) _destroyNode(items[k], entriesSnap);
		}
	}
}

function _ensureLifecycleObserver() {
	window.Ashlar = window.Ashlar || {};
	if (window.Ashlar._lifecycleObserverBound) return;
	window.Ashlar._lifecycleObserverBound = true;

	guardBody(function () {
		const observer = new MutationObserver(function (mutations) {
			for (let i = 0; i < mutations.length; i++) {
				const mutation = mutations[i];
				if (mutation.type === 'childList') {
					try {
						_handleChildListMutation(mutation);
					} catch (err) {
						console.error('[ashlar-core] lifecycle handler failed', mutation.target, err);
					}
				}
			}
		});
		window.Ashlar._lifecycleObserver = observer;
		observer.observe(document.body, {
			childList: true,
			subtree: true
		});
	}, 'ashlar-core');
}

/**
 * Executes a callback while temporarily disconnecting the lifecycle childList observer.
 * Useful for bulk DOM operations like sorting, reordering, or virtual list windowing
 * where existing initialized DOM nodes are moved rather than newly mounted.
 * @param {function():*} fn - Synchronous callback to execute
 * @returns {*} Return value of fn
 */
export function withoutLifecycle(fn) {
	if (typeof window === 'undefined') return fn();
	window.Ashlar = window.Ashlar || {};
	const obs = window.Ashlar._lifecycleObserver;
	if (!obs) return fn();

	// Drain any pending mutations before disconnecting so they are not lost
	const pending = obs.takeRecords();
	for (let i = 0; i < pending.length; i++) {
		const mutation = pending[i];
		if (mutation.type === 'childList') {
			try {
				_handleChildListMutation(mutation);
			} catch (err) {
				console.error('[ashlar-core] lifecycle handler failed', mutation.target, err);
			}
		}
	}

	obs.disconnect();
	try {
		return fn();
	} finally {
		obs.observe(document.body, {
			childList: true,
			subtree: true
		});
	}
}

/**
 * For components that own their own lifecycle and only need the attribute
 * half of the shared invariant.
 * @param {string[]} names - attribute names to watch
 * @param {function(Element, string, string):void} handler - (el, attributeName, oldValue)
 * @returns {function():void} disposer (idempotent)
 */
export function observeAttributes(names, handler) {
	const watched = names ? Array.from(names) : [];
	const entry = { observed: watched, handler: handler };
	_registerAttrEntry(entry);
	_ensureAttrObserver();
	let done = false;
	return function dispose() {
		if (done) return;
		done = true;
		entry._ashlarDisposed = true;
		const reg = _attrRegistry();
		for (let i = 0; i < watched.length; i++) {
			const name = watched[i];
			const list = reg.byAttr.get(name);
			if (list) {
				const idx = list.indexOf(entry);
				if (idx !== -1) list.splice(idx, 1);
				if (!list.length) reg.byAttr.delete(name);
			}
		}
		_scheduleAttrFilterRefresh();
	};
}

/**
 * Shared childList observer for a component whose lifecycle does not fit registerComponent.
 * `query` is required: the observer reports only elements that match it, so an entry
 * without one would never be called.
 * @param {Object} entry - { query: string, onInit?: function(Element):void, onSubtreeChange?: function(Element, MutationRecord):void, onDestroy?: function(Element):void }
 * @returns {function():void} disposer (idempotent)
 */
function _lifecycleDisposers() {
	window.Ashlar = window.Ashlar || {};
	const map = window.Ashlar._lifecycleDisposers = window.Ashlar._lifecycleDisposers || new WeakMap();
	return map;
}

export function observeLifecycle(entry) {
	if (!entry || !entry.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
	const lifecycleReg = _lifecycleRegistry();
	const disposers = _lifecycleDisposers();
	if (lifecycleReg.indexOf(entry) !== -1 && disposers.has(entry)) {
		_ensureLifecycleObserver();
		return disposers.get(entry);
	}
	if (lifecycleReg.indexOf(entry) === -1) {
		delete entry._ashlarDisposed;
		lifecycleReg.push(entry);
		if (entry.onSubtreeChange) {
			_subtreeRegistry().push(entry);
		}
	}
	_ensureLifecycleObserver();
	let done = false;
	function dispose() {
		if (done) return;
		done = true;
		if (disposers.get(entry) === dispose) disposers.delete(entry);
		entry._ashlarDisposed = true;
		const lr = _lifecycleRegistry();
		const li = lr.indexOf(entry);
		if (li !== -1) lr.splice(li, 1);
		const sr = _subtreeRegistry();
		const si = sr.indexOf(entry);
		if (si !== -1) sr.splice(si, 1);
	}
	disposers.set(entry, dispose);
	return dispose;
}

// ─── Component Registration ───────────────────────────────

export function registerComponent(selector, attribute, ComponentFn, componentTag, options = {}) {
	const extraAttributes = options.extraAttributes || [];
	const onAttributeChange = options.onAttributeChange || null;
	const onSubtreeChange = options.onSubtreeChange || null;
	const onInit = options.onInit || null;
	const onAttrChange = options.onAttrChange || null;
	const effects = options.effects || null;
	const attributes = options.attributes || null;
	const resolvedEffects = attributes ? attrEffects(attributes) : effects;
	const declared = attributes ? new Set(Object.keys(attributes)) : null;
	const persist = options.persist || null;

	function constructor(domRoot) {
		const root = domRoot || document.body;
		findElements(root, selector, attribute, ComponentFn);
		if (attributes && hasActiveDebug()) {
			for (const attrName in attributes) {
				const spec = attributes[attrName];
				const nodes = Array.from(root.querySelectorAll('[' + attrName + ']'));
				if (root.matches && root.matches('[' + attrName + ']')) nodes.push(root);
				for (let n = 0; n < nodes.length; n++) {
					const node = nodes[n];
					if (isDevMode(node)) {
						validateAttrValue(spec, node.getAttribute(attrName), attrName, componentTag, node);
					}
				}
			}
		}
		if (onInit) onInit(root);
	}

	const observedAttributes = [];
	if (selector.indexOf('[') !== -1) {
		const re = /\[([\w-]+)/g;
		let match;
		while ((match = re.exec(selector)) !== null) {
			observedAttributes.push(match[1]);
		}
	} else {
		observedAttributes.push(selector);
	}

	_registerAttrEntry({
		selector: selector,
		attribute: attribute,
		componentTag: componentTag,
		attributes: attributes,
		ComponentFn: ComponentFn,
		onInit: onInit,
		observed: observedAttributes.concat(extraAttributes),
		onAttributeChange: onAttributeChange,
		onAttrChange: onAttrChange,
		effects: resolvedEffects,
		declared: declared,
		persist: persist
	});
	_ensureAttrObserver();

	const isComplex = selector.indexOf('[') !== -1 || selector.indexOf('.') !== -1 || selector.indexOf('#') !== -1;
	const query = options.subtreeQuery || (isComplex ? selector : '[' + selector + ']');

	const lifecycleEntry = {
		selector: selector,
		attribute: attribute,
		ComponentFn: ComponentFn,
		onInit: onInit,
		onSubtreeChange: onSubtreeChange,
		query: query
	};
	_lifecycleRegistry().push(lifecycleEntry);
	if (onSubtreeChange && query) {
		_subtreeRegistry().push(lifecycleEntry);
	}
	_ensureLifecycleObserver();

	if (typeof window !== 'undefined') {
		window.Ashlar = window.Ashlar || {};
		window.Ashlar[attribute] = constructor;
		window.Ashlar.registerComponent = registerComponent;
		window.Ashlar.observeLifecycle = observeLifecycle;
		window.Ashlar.observeAttributes = observeAttributes;
		window.Ashlar.withoutLifecycle = withoutLifecycle;
	}

	function boot() {
		if (pendingCount() > 0) {
			queueBoot(function () { constructor(document.body); });
		} else {
			constructor(document.body);
		}
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', boot);
	} else {
		boot();
	}

	return constructor;
}
