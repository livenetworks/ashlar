import { registerComponent, dispatch, dispatchCancelable, prefersReducedMotion } from '../../core';

(function () {
	'use strict';

	const DOM_SELECTOR = 'data-ashlar-sortable';
	const DOM_ATTRIBUTE = 'ashlarSortable';
	const HANDLE_ATTR = 'data-ashlar-sortable-handle';
	const FLIP_DURATION = 180;
	const FLIP_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-sortable':        { effect: _syncEnabled, type: 'enum', values: ['enabled', 'disabled'], fallback: 'enabled', description: 'Enables drag-and-drop item reordering or disables when set to disabled' },
		'data-ashlar-sortable-handle': { type: 'marker', description: 'Designates an element as the drag handle for its parent sortable item' }
	};

	// ─── Component ─────────────────────────────────────────────

	function AshlarSortable(dom) {
		this.dom = dom;
		this.isEnabled = dom.getAttribute(DOM_SELECTOR) !== 'disabled';
		this._dragging = null;
		this._handle = null;
		this._pointerId = null;
		this._startIndex = -1;
		this._raf = 0;
		this._lastEvent = null;
		this._rects = null;
		this._listTop = 0;
		this._animations = new Set();

		dom.setAttribute('aria-roledescription', 'sortable list');

		const self = this;

		this._onPointerDown = function (e) {
			if (!self.isEnabled) return;
			self._handlePointerDown(e);
		};
		dom.addEventListener('pointerdown', this._onPointerDown);

		// A handle is a drag affordance, never an activation target. Items are
		// often clickable cards (`<li><a href>…handle…</a></li>`); without this
		// the click that ends a press on the handle would follow the link.
		// Capture phase on the list root runs before any listener on the
		// ancestor <a> (e.g. ashlar-ajax), so the link never sees the click.
		this._onHandleClick = function (e) {
			const handle = e.target.closest('[' + HANDLE_ATTR + ']');
			if (!handle || !dom.contains(handle)) return;
			e.preventDefault();
			e.stopPropagation();
		};
		dom.addEventListener('click', this._onHandleClick, true);

		this._onPointerMove = function (ev) {
			self._lastEvent = ev;
			if (self._raf) return;
			self._raf = requestAnimationFrame(function () {
				self._raf = 0;
				self._handlePointerMove(self._lastEvent);
			});
		};
		this._onPointerUp = function (ev) { self._handlePointerEnd(ev, true); };
		this._onPointerCancel = function (ev) { self._handlePointerEnd(ev, false); };

		return this;
	}

	// ─── Lifecycle ─────────────────────────────────────────────

	AshlarSortable.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		if (this._dragging) {
			this._placeAt(this._startIndex, false);
			this._endDrag();
		}
		this._cancelAnimations();
		this.dom.removeEventListener('pointerdown', this._onPointerDown);
		this.dom.removeEventListener('click', this._onHandleClick, true);
		this.dom.removeAttribute('aria-roledescription');
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Pointer Handlers ──────────────────────────────────────

	AshlarSortable.prototype._handlePointerDown = function (e) {
		let handle = e.target.closest('[' + HANDLE_ATTR + ']');
		let item;

		if (handle) {
			item = handle;
			while (item && item.parentElement !== this.dom) {
				item = item.parentElement;
			}
			if (!item || item.parentElement !== this.dom) return;
		} else {
			if (this.dom.querySelector('[' + HANDLE_ATTR + ']')) return;

			item = e.target;
			while (item && item.parentElement !== this.dom) {
				item = item.parentElement;
			}
			if (!item || item.parentElement !== this.dom) return;
			handle = item;
		}

		const children = Array.from(this.dom.children);
		const index = children.indexOf(item);

		const before = dispatchCancelable(this.dom, 'ashlar-sortable:before-drag', {
			item: item,
			index: index
		});
		if (before.defaultPrevented) return;

		e.preventDefault();
		e.stopPropagation();
		e.stopImmediatePropagation();
		handle.setPointerCapture(e.pointerId);

		this._cancelAnimations();
		this._dragging = item;
		this._handle = handle;
		this._pointerId = e.pointerId;
		this._startIndex = index;

		item.classList.add('ashlar-sortable--dragging');
		item.setAttribute('aria-grabbed', 'true');
		this.dom.classList.add('ashlar-sortable--active');

		dispatch(this.dom, 'ashlar-sortable:drag-start', {
			item: item,
			index: index
		});

		this._cacheLayout(Array.from(this.dom.children));

		handle.addEventListener('pointermove', this._onPointerMove);
		handle.addEventListener('pointerup', this._onPointerUp);
		handle.addEventListener('pointercancel', this._onPointerCancel);
	};

	AshlarSortable.prototype._handlePointerMove = function (e) {
		if (!this._dragging) return;
		e.preventDefault();
		e.stopPropagation();
		e.stopImmediatePropagation();
		this._applyPointer(e.clientY);
	};

	AshlarSortable.prototype._applyPointer = function (clientY) {
		const dragging = this._dragging;
		const children = Array.from(this.dom.children);
		const shift = this.dom.getBoundingClientRect().top - this._listTop;

		let n = 0;
		let p = null;
		for (let i = 0; i < children.length; i++) {
			const child = children[i];
			if (child === dragging) continue;
			const r = this._rects.get(child);
			const top = r.top + shift;
			const mid = top + r.height / 2;
			if (clientY >= top && clientY < mid) { p = n; break; }
			if (clientY >= mid && clientY <= top + r.height) { p = n + 1; break; }
			n++;
		}
		if (p === null) return;
		this._placeAt(p, true);
	};

	AshlarSortable.prototype._placeAt = function (p, flip) {
		const dragging = this._dragging;
		const dom = this.dom;
		const children = Array.from(dom.children);
		const cur = children.indexOf(dragging);
		if (p === cur) return;

		const motion = flip && typeof dragging.animate === 'function' && !prefersReducedMotion();
		const first = motion ? this._readRects(children) : null;

		this._cancelAnimations();
		if (p > cur) {
			// siblings cur+1..p are after the dragged item and must end up before it
			for (let i = cur + 1; i <= p; i++) dom.insertBefore(children[i], dragging);
		} else {
			// siblings p..cur-1 are before it and must end up after it, in order
			const ref = dragging.nextElementSibling;
			for (let i = p; i < cur; i++) dom.insertBefore(children[i], ref);
		}

		if (!flip) return;
		const last = this._cacheLayout(children);
		if (motion) this._flip(children, first, last);
	};

	AshlarSortable.prototype._readRects = function (children) {
		const rects = new Map();
		for (let i = 0; i < children.length; i++) rects.set(children[i], children[i].getBoundingClientRect());
		return rects;
	};

	AshlarSortable.prototype._cacheLayout = function (children) {
		this._rects = this._readRects(children);
		this._listTop = this.dom.getBoundingClientRect().top;
		return this._rects;
	};

	AshlarSortable.prototype._flip = function (children, first, last) {
		const self = this;
		for (let i = 0; i < children.length; i++) {
			const el = children[i];
			const dy = first.get(el).top - last.get(el).top;
			if (dy === 0) continue;
			const anim = el.animate(
				[{ translate: '0 ' + dy + 'px' }, { translate: '0 0' }],
				{ duration: FLIP_DURATION, easing: FLIP_EASING }
			);
			this._animations.add(anim);
			anim.onfinish = function () { self._animations.delete(anim); };
		}
	};

	AshlarSortable.prototype._cancelAnimations = function () {
		this._animations.forEach(function (a) { a.cancel(); });
		this._animations.clear();
	};

	AshlarSortable.prototype._handlePointerEnd = function (e, commit) {
		if (!this._dragging) return;
		e.preventDefault();
		e.stopPropagation();
		e.stopImmediatePropagation();

		const item = this._dragging;
		const oldIndex = this._startIndex;

		if (commit) this._applyPointer(e.clientY);
		else this._placeAt(oldIndex, true);

		const newIndex = Array.from(this.dom.children).indexOf(item);
		this._endDrag();

		if (commit && newIndex !== oldIndex) {
			dispatch(this.dom, 'ashlar-sortable:reordered', {
				item: item,
				oldIndex: oldIndex,
				newIndex: newIndex
			});
		}
	};

	AshlarSortable.prototype._endDrag = function () {
		const item = this._dragging;
		const handle = this._handle;
		if (this._raf) {
			cancelAnimationFrame(this._raf);
			this._raf = 0;
		}
		handle.removeEventListener('pointermove', this._onPointerMove);
		handle.removeEventListener('pointerup', this._onPointerUp);
		handle.removeEventListener('pointercancel', this._onPointerCancel);
		if (handle.hasPointerCapture(this._pointerId)) handle.releasePointerCapture(this._pointerId);
		item.classList.remove('ashlar-sortable--dragging');
		item.removeAttribute('aria-grabbed');
		this.dom.classList.remove('ashlar-sortable--active');
		this._dragging = null;
		this._handle = null;
		this._rects = null;
		this._lastEvent = null;
	};

	// ─── Attribute Sync ────────────────────────────────────────

	function _syncEnabled(el) {
		const instance = el[DOM_ATTRIBUTE];
		if (!instance) return;
		const shouldBeEnabled = el.getAttribute(DOM_SELECTOR) !== 'disabled';
		if (shouldBeEnabled === instance.isEnabled) return;
		instance.isEnabled = shouldBeEnabled;
		dispatch(el, shouldBeEnabled ? 'ashlar-sortable:enabled' : 'ashlar-sortable:disabled', { target: el });
	}

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarSortable, 'ashlar-sortable', {
		attributes: ATTRIBUTES
	});
})();
