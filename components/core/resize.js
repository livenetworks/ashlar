// ─── Resize ────────────────────────────────────────────────
//
// Dragging one edge of an element: the pointer lifecycle, the clamped size and one update per frame.
// What is resized and how a size is applied stay in the caller.

/**
 * @param {HTMLElement} handle - the element the user drags; it holds pointer capture for the whole drag
 * @param {Object} config
 * @param {'x'|'y'} [config.axis='x']
 * @param {'end'|'start'} [config.edge='end'] - the edge of the resized element the handle sits on. On the
 *   x axis 'end' follows the handle's writing direction (right in LTR, left in RTL), so dragging away from the
 *   element grows it
 * @param {Function} config.onStart - called on pointerdown; returns { size, min, max } (the size now and its
 *   limits), or false to refuse the drag
 * @param {Function} config.onResize - called with the clamped size, at most once per animation frame, only when it changed
 * @param {Function} [config.onEnd] - called once with { size, canceled }; a canceled drag reports its start size
 * @returns {{ destroy: Function }}
 */
export function createResize(handle, { axis = 'x', edge = 'end', onStart, onResize, onEnd }) {
	let drag = null;
	let frameId = null;
	let pending = null;

	function _pos(e) { return axis === 'y' ? e.clientY : e.clientX; }

	function _clamp(pos) {
		const raw = drag.size + drag.sign * (pos - drag.origin);
		return Math.min(drag.max, Math.max(drag.min, raw));
	}

	function _flush() {
		frameId = null;
		if (pending === null) return;
		const size = _clamp(pending);
		pending = null;
		const last = drag.reported === null ? drag.size : drag.reported;
		if (size === last) return;
		drag.reported = size;
		onResize(size);
	}

	function _onMove(e) {
		if (e.pointerId !== drag.pointerId) return;
		pending = _pos(e);
		if (frameId === null) frameId = requestAnimationFrame(_flush);
	}

	function _stop() {
		if (frameId !== null) cancelAnimationFrame(frameId);
		frameId = null;
		pending = null;
		handle.removeEventListener('pointermove', _onMove);
		handle.removeEventListener('pointerup', _onUp);
		handle.removeEventListener('pointercancel', _onCancel);
	}

	function _onUp(e) {
		if (e.pointerId !== drag.pointerId) return;
		// The last position counts even if no frame ran since, unless the pointer never moved.
		if (pending !== null || _pos(e) !== drag.origin) pending = _pos(e);
		if (frameId !== null) { cancelAnimationFrame(frameId); frameId = null; }
		_flush();
		const size = drag.reported === null ? drag.size : drag.reported;
		_stop();
		drag = null;
		if (onEnd) onEnd({ size: size, canceled: false });
	}

	function _onCancel(e) {
		if (e.pointerId !== drag.pointerId) return;
		const size = drag.size;
		_stop();
		drag = null;
		if (onEnd) onEnd({ size: size, canceled: true });
	}

	function _onDown(e) {
		if (drag || e.button !== 0) return;
		const start = onStart();
		if (!start) return;
		e.preventDefault();               // no text selection, no focus change
		handle.setPointerCapture(e.pointerId);
		const rtl = axis === 'x' && getComputedStyle(handle).direction === 'rtl';
		drag = {
			pointerId: e.pointerId,
			origin: _pos(e),
			sign: ((edge === 'end') !== rtl) ? 1 : -1,
			size: start.size, min: start.min, max: start.max,
			reported: null
		};
		handle.addEventListener('pointermove', _onMove);
		handle.addEventListener('pointerup', _onUp);
		handle.addEventListener('pointercancel', _onCancel);
	}

	handle.addEventListener('pointerdown', _onDown);

	return {
		// Silent: no callback runs after destroy.
		destroy: function () {
			handle.removeEventListener('pointerdown', _onDown);
			if (!drag) return;
			if (handle.hasPointerCapture(drag.pointerId)) handle.releasePointerCapture(drag.pointerId);
			_stop();
			drag = null;
		}
	};
}
