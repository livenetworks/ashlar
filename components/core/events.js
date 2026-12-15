// ─── Environment & Debug Gates ─────────────────────────────

// The two O(1) signals of hasActiveDebug(), without its document scan.
export function hasDebugFlag() {
	if (typeof window === 'undefined') return false;
	if (window.Ashlar && window.Ashlar.debug === true) return true;
	return !!(window.Ashlar && window.Ashlar._debugSink);
}

export function hasActiveDebug() {
	if (hasDebugFlag()) return true;
	if (typeof document !== 'undefined' && document.body) {
		return document.body.hasAttribute('data-ashlar-debug') || document.body.querySelector('[data-ashlar-debug]') !== null;
	}
	return false;
}

export function isDevMode(el) {
	if (typeof window === 'undefined') return false;
	if (window.Ashlar && window.Ashlar.debug === true) return true;

	// Authoritative gate check when debug component is active
	if (window.Ashlar && window.Ashlar._debugIsContained) {
		if (el) return window.Ashlar._debugIsContained(el);
		return window.Ashlar._debugSink !== null;
	}

	// Direct DOM containment fallback (e.g. standalone tests or before gate boots)
	if (el && el.closest) {
		const host = el.closest('[data-ashlar-debug]');
		if (!host || (typeof document !== 'undefined' && host === document.documentElement)) {
			return false;
		}
		return true;
	}
	if (typeof document !== 'undefined' && document.body) {
		return document.body.hasAttribute('data-ashlar-debug');
	}
	return false;
}

/** Library warning: printed only in dev mode. Same contract as the old interceptor. */
export function warn(message, ...rest) {
	let el = null;
	for (let i = 0; i < rest.length; i++) {
		if (rest[i] && rest[i].nodeType === 1) {
			el = rest[i];
			break;
		}
	}
	if (!isDevMode(el)) return;
	console.warn(message, ...rest);
}

// ─── Event Dispatch & Sinks ────────────────────────────────

if (typeof window !== 'undefined') {
	window.Ashlar = window.Ashlar || {};
}

// Nullable console-observation sink. Installed/removed only by debug's
// gate (components/debug/src/gate.js). window.Ashlar is guaranteed already
// initialized by the module-load-time block above,
// so the hot-path read needs no defensive "window.Ashlar &&" guard.
export function setDebugSink(sink, isContained) {
	window.Ashlar = window.Ashlar || {};
	window.Ashlar._debugSink = sink;
	window.Ashlar._debugIsContained = isContained || null;
	if (window.Ashlar._refreshAttrFilter) window.Ashlar._refreshAttrFilter();
}

// Nullable persist restore/save sink. Installed/removed only by persist
// (components/persist/src/persist.js) — mirrors setDebugSink exactly.
export function setPersistSink(sink) {
	window.Ashlar = window.Ashlar || {};
	window.Ashlar._persistSink = sink;
}

export function dispatch(element, eventName, detail) {
	const payload = detail || {};
	if (window.Ashlar._debugSink) window.Ashlar._debugSink('event', eventName, element, payload);
	element.dispatchEvent(new CustomEvent(eventName, {
		bubbles: true,
		detail: payload
	}));
}

if (typeof window !== 'undefined') {
	window.Ashlar = window.Ashlar || {};
	window.Ashlar.dispatch = dispatch;
}

export function dispatchCancelable(element, eventName, detail) {
	const payload = detail || {};
	if (window.Ashlar._debugSink) window.Ashlar._debugSink('event', eventName, element, payload);
	const event = new CustomEvent(eventName, {
		bubbles: true,
		cancelable: true,
		detail: payload
	});
	element.dispatchEvent(event);
	return event;
}

/**
 * Re-filter / re-sort / re-render a data-driven list-like component, then
 * notify the coordinator that fresh data is requested.
 */
export function requestData(component, eventName, keyName) {
	component._applyFilterAndSort();
	component._vStart = -1;
	component._vEnd = -1;
	component._render();
	component._updateFooter();

	component._queryGen = (component._queryGen ?? 0) + 1;
	const detail = {
		queryGen: component._queryGen,
		sort: component.currentSort,
		filters: component.currentFilters,
		search: component.currentSearch
	};
	detail[keyName] = component.name;
	dispatch(component.dom, eventName, detail);
}

// Untagged direct deliveries remain valid. A window has its own generation,
// while a plain view can also receive a newer generation from a custom source.
export function staleDelivery(view, detail) {
	const gen = detail?.queryGen;
	if (gen == null) return false;
	if (!Number.isSafeInteger(gen) || gen < 0) return true;
	if (view._windowed) return gen !== view._cache.queryGen;
	if (gen < view._queryGen) return true;
	view._queryGen = gen;
	return false;
}
