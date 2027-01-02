// ─── Resize ────────────────────────────────────────────────
//
// Moving one edge of an element, by dragging a handle or with the arrow keys while it has focus: the lifecycle of one
// resize, the clamped size and one update per frame.
// What is resized and how a size is applied stay in the caller.

// Pixels per arrow keydown.
const KEY_STEP = 10;

/**
 * @param {HTMLElement} handle - the element the user drags; it holds pointer capture for the whole drag. The keys
 *   work when the caller makes it focusable
 * @param {Object} config
 * @param {'x'|'y'} [config.axis='x'] - also decides the keys: left and right, or up and down
 * @param {'end'|'start'} [config.edge='end'] - the edge of the resized element the handle sits on. On the
 *   x axis 'end' follows the handle's writing direction (right in LTR, left in RTL), so moving away from the
 *   element grows it
 * @param {Function} config.onStart - called on pointerdown and on the first arrow keydown; returns { size, min, max }
 *   (the size now and its limits), or false to refuse
 * @param {Function} config.onResize - called with the clamped size, at most once per animation frame, only when it changed
 * @param {Function} [config.onEnd] - called once with { size, canceled }: on pointerup, or on keyup or blur after
 *   keys. pointercancel and Escape during a key resize cancel it, and the start size is reported
 * @returns {{ destroy: Function }}
 */
export function createResize(handle, { axis = 'x', edge = 'end', onStart, onResize, onEnd }) {
	const backKey = axis === 'y' ? 'ArrowUp' : 'ArrowLeft';
	const forwardKey = axis === 'y' ? 'ArrowDown' : 'ArrowRight';
	// The live resize, by the pointer or by the keys (pointerId null): never both.
	let drag = null;
	let frameId = null;
	// The size the next frame reports.
	let pending = null;

	function _pos(e) { return axis === 'y' ? e.clientY : e.clientX; }

	function _clamp(size) { return Math.min(drag.max, Math.max(drag.min, size)); }

	function _sizeAt(e) { return _clamp(drag.size + drag.sign * (_pos(e) - drag.origin)); }

	function _flush() {
		frameId = null;
		if (pending === null) return;
		const size = pending;
		pending = null;
		if (size === drag.reported) return;
		drag.reported = size;
		onResize(size);
	}

	function _schedule(size) {
		pending = size;
		if (frameId === null) frameId = requestAnimationFrame(_flush);
	}

	function _begin(pointerId, origin) {
		const start = onStart();
		if (!start) return false;
		const rtl = axis === 'x' && getComputedStyle(handle).direction === 'rtl';
		drag = {
			pointerId: pointerId,
			origin: origin,
			sign: ((edge === 'end') !== rtl) ? 1 : -1,
			size: start.size, min: start.min, max: start.max,
			reported: start.size
		};
		return true;
	}

	function _stop() {
		if (frameId !== null) cancelAnimationFrame(frameId);
		frameId = null;
		pending = null;
		handle.removeEventListener('pointermove', _onMove);
		handle.removeEventListener('pointerup', _onUp);
		handle.removeEventListener('pointercancel', _onCancel);
		handle.removeEventListener('keyup', _onKeyEnd);
		handle.removeEventListener('blur', _onKeyEnd);
	}

	function _finish(canceled) {
		if (!canceled) {
			if (frameId !== null) cancelAnimationFrame(frameId);
			_flush();
		}
		const size = canceled ? drag.size : drag.reported;
		_stop();
		drag = null;
		if (onEnd) onEnd({ size: size, canceled: canceled });
	}

	function _onMove(e) {
		if (e.pointerId !== drag.pointerId) return;
		_schedule(_sizeAt(e));
	}

	function _onUp(e) {
		if (e.pointerId !== drag.pointerId) return;
		// The last position counts even if no frame ran since, unless the pointer never moved.
		if (pending !== null || _pos(e) !== drag.origin) pending = _sizeAt(e);
		_finish(false);
	}

	function _onCancel(e) {
		if (e.pointerId !== drag.pointerId) return;
		_finish(true);
	}

	function _onDown(e) {
		if (drag || e.button !== 0 || !_begin(e.pointerId, _pos(e))) return;
		e.preventDefault();               // no text selection, no focus change
		handle.setPointerCapture(e.pointerId);
		handle.addEventListener('pointermove', _onMove);
		handle.addEventListener('pointerup', _onUp);
		handle.addEventListener('pointercancel', _onCancel);
	}

	function _onKeyDown(e) {
		if (drag && drag.pointerId !== null) return;
		if (e.key === 'Escape') {
			if (!drag) return;
			e.preventDefault();           // an overlay around the handle stays open
			_finish(true);
			return;
		}
		if ((e.key !== backKey && e.key !== forwardKey) || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
		if (!drag) {
			if (!_begin(null, 0)) return;
			handle.addEventListener('keyup', _onKeyEnd);
			handle.addEventListener('blur', _onKeyEnd);
		}
		e.preventDefault();               // no scrolling
		// From the clamped size, so keydowns past a limit do not add up.
		const size = pending === null ? drag.reported : pending;
		_schedule(_clamp(size + drag.sign * (e.key === forwardKey ? KEY_STEP : -KEY_STEP)));
	}

	function _onKeyEnd() {
		_finish(false);
	}

	handle.addEventListener('pointerdown', _onDown);
	handle.addEventListener('keydown', _onKeyDown);

	return {
		// Silent: no callback runs after destroy.
		destroy: function () {
			handle.removeEventListener('pointerdown', _onDown);
			handle.removeEventListener('keydown', _onKeyDown);
			if (!drag) return;
			if (drag.pointerId !== null && handle.hasPointerCapture(drag.pointerId)) handle.releasePointerCapture(drag.pointerId);
			_stop();
			drag = null;
		}
	};
}
