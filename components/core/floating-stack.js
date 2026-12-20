// ─── Floating Overlay Stack (internal core helper) ─────────
//
// Shared LIFO Escape stack, nested-overlay containment/cascade helpers, and
// top-layer backdrop stacking state for `popover` and `dropdown`.
// Intentionally NOT re-exported from components/core/index.js so Core's
// public API surface remains unchanged.

const STACK_KEY = typeof Symbol === 'function' ? Symbol.for('ashlar.floatingStack') : '__ashlarFloatingStack__';
const STACKED_ATTR = 'data-ashlar-floating-stacked';
const fallbackState = { stack: [], escHandler: null };

function _getStackState() {
	if (typeof window === 'undefined') return fallbackState;
	try {
		if (!Object.prototype.hasOwnProperty.call(window, STACK_KEY) || !window[STACK_KEY]) {
			window[STACK_KEY] = { stack: [], escHandler: null };
		}
		return window[STACK_KEY];
	} catch (_) {
		return fallbackState;
	}
}

function queryModalDialogs() {
	if (typeof document === 'undefined') return [];
	try {
		return Array.from(document.querySelectorAll('dialog:modal'));
	} catch (_) {
		return [];
	}
}

function _pathContains(event, node) {
	if (!node || !event) return false;
	if (typeof event.composedPath === 'function') {
		return event.composedPath().indexOf(node) !== -1;
	}
	return typeof node.contains === 'function' && node.contains(event.target);
}

/**
 * Returns true if the event landed inside `panelEl` (accounting for retargeted
 * `::backdrop` clicks where `event.target === panelEl` with coordinates outside
 * the panel's bounding box).
 *
 * @param {Element} panelEl
 * @param {Event} event
 * @returns {boolean}
 */
export function isPointInsideOverlay(panelEl, event) {
	if (!panelEl || !event) return false;
	if (!_pathContains(event, panelEl)) return false;
	if (event.target !== panelEl || !event.isTrusted || !(event.detail > 0)) return true;
	const r = panelEl.getBoundingClientRect();
	return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
}

/**
 * Returns all open descendant overlay entries owned transitively by `entry`,
 * covering both DOM-nested overlays and sibling overlays triggered from inside
 * an ancestor overlay's panel or host.
 *
 * @param {Object} entry
 * @returns {Object[]}
 */
export function getDescendantOverlays(entry) {
	if (!entry) return [];
	const state = _getStackState();
	const visited = new Set([entry]);
	const queue = [entry];

	while (queue.length > 0) {
		const parent = queue.shift();
		for (let i = 0; i < state.stack.length; i++) {
			const candidate = state.stack[i];
			if (visited.has(candidate)) continue;
			const trig = typeof candidate.getTrigger === 'function' ? candidate.getTrigger() : null;
			const owned = Boolean(
				(parent.panel && candidate.panel && parent.panel.contains && parent.panel.contains(candidate.panel)) ||
				(parent.host && candidate.host && parent.host.contains && parent.host.contains(candidate.host)) ||
				(trig && (
					(parent.panel && parent.panel.contains && parent.panel.contains(trig)) ||
					(parent.host && parent.host.contains && parent.host.contains(trig))
				))
			);
			if (owned) {
				visited.add(candidate);
				queue.push(candidate);
			}
		}
	}

	visited.delete(entry);
	if (visited.size === 0) return [];
	return state.stack.filter(function (item) {
		return visited.has(item);
	});
}

/**
 * Returns true if `event` targeted any open descendant overlay panel, trigger,
 * or wrapper host owned by `entry`.
 *
 * @param {Object} entry
 * @param {Event} event
 * @returns {boolean}
 */
export function isEventInDescendantOverlay(entry, event) {
	const descendants = getDescendantOverlays(entry);
	for (let i = 0; i < descendants.length; i++) {
		const d = descendants[i];
		if (isPointInsideOverlay(d.panel, event)) return true;
		const trig = typeof d.getTrigger === 'function' ? d.getTrigger() : null;
		if (trig && _pathContains(event, trig)) return true;
		if (d.host && d.host !== d.panel && event.target !== d.panel && _pathContains(event, d.host)) return true;
	}
	return false;
}

/**
 * Closes all open descendant overlays owned by `entry` in innermost-first LIFO order.
 *
 * @param {Object} entry
 */
export function closeDescendantOverlays(entry) {
	const descendants = getDescendantOverlays(entry);
	for (let i = descendants.length - 1; i >= 0; i--) {
		if (typeof descendants[i].onAncestorClose === 'function') {
			descendants[i].onAncestorClose();
		}
	}
}

/**
 * Marks all open floating overlays beyond index 0 with `data-ashlar-floating-stacked`
 * so CSS suppresses duplicate top-layer `::backdrop` scrims without inline styles.
 */
export function syncFloatingBackdrops() {
	const state = _getStackState();
	let activeIndex = 0;
	for (let i = 0; i < state.stack.length; i++) {
		const panel = state.stack[i] && state.stack[i].panel;
		if (!panel || !panel.isConnected) continue;
		if (activeIndex === 0) {
			if (panel.hasAttribute(STACKED_ATTR)) panel.removeAttribute(STACKED_ATTR);
		} else {
			if (!panel.hasAttribute(STACKED_ATTR)) panel.setAttribute(STACKED_ATTR, '');
		}
		activeIndex++;
	}
}

/**
 * Registers an open floating overlay on the shared LIFO Escape stack.
 *
 * @param {Object} entry
 */
export function pushFloatingOverlay(entry) {
	if (!entry) return;
	const state = _getStackState();
	entry.modalsAtOpen = new Set(queryModalDialogs());

	const existingIdx = state.stack.indexOf(entry);
	if (existingIdx !== -1) state.stack.splice(existingIdx, 1);
	state.stack.push(entry);

	syncFloatingBackdrops();

	if (!state.escHandler && typeof document !== 'undefined') {
		state.escHandler = function (e) {
			if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
			if (state.stack.length === 0) return;
			const top = state.stack[state.stack.length - 1];
			const openModals = queryModalDialogs();
			const openedModalAbove = openModals.some(function (m) {
				return !(top.modalsAtOpen && top.modalsAtOpen.has(m));
			});
			if (openedModalAbove) return;
			e.preventDefault();
			if (typeof top.onEscape === 'function') top.onEscape();
		};
		document.addEventListener('keydown', state.escHandler);
	}
}

/**
 * Removes an overlay from the shared LIFO Escape stack, clears its stacked
 * marker attribute, re-syncs remaining backdrops, and detaches the Escape
 * listener when the stack becomes empty.
 *
 * @param {Object} entry
 */
export function removeFloatingOverlay(entry) {
	const state = _getStackState();
	const idx = state.stack.indexOf(entry);
	if (idx !== -1) state.stack.splice(idx, 1);

	if (entry && entry.panel && typeof entry.panel.removeAttribute === 'function') {
		entry.panel.removeAttribute(STACKED_ATTR);
	}
	syncFloatingBackdrops();

	if (state.stack.length === 0 && state.escHandler && typeof document !== 'undefined') {
		document.removeEventListener('keydown', state.escHandler);
		state.escHandler = null;
	}
}
