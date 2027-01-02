import { attrFloat, attrSpec, columnHeaderCells, columnLock, createBatcher, createResize, defineAttrs, dispatch, registerComponent, warn } from '../../../core';
import { columnReach, formatColumnWidths, parseColumnWidths, storedColumnLock } from './table-resize-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-table-resize';
	const DOM_ATTRIBUTE = 'ashlarTableResize';
	const WIDTHS_ATTR = 'data-ashlar-table-resize-widths';
	const MIN_ATTR = 'data-ashlar-table-resize-min';
	const MAX_ATTR = 'data-ashlar-table-resize-max';
	const LABEL_ATTR = 'data-ashlar-table-resize-label';
	const RESIZE_MIN_WIDTH = 40;

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute effects ──────────────────────────────────
	// The shared observer calls effect(el, name, oldValue): the first argument is the host element.
	function _applyResize(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst) return;
		if (!el.hasAttribute(DOM_SELECTOR)) {
			inst.destroy();
			return;
		}
		inst._sync();
	}

	function _applyWidths(el) {
		el[DOM_ATTRIBUTE]?._syncWidths();
	}

	function _applyLabel(el) {
		el[DOM_ATTRIBUTE]?._syncLabels();
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-table-resize':        { prop: '_mode', type: 'enum', values: ['independent', 'adjacent'], fallback: '', effect: _applyResize, description: 'Opt-in column resize: independent (the table width follows) or adjacent (the next column gives or takes the difference)' },
		'data-ashlar-table-resize-widths': { prop: '_widths', type: 'string', fallback: '', effect: _applyWidths, description: 'Column widths in pixels, comma-separated, one per column-header cell; written when a resize ends, persistable' },
		'data-ashlar-table-resize-min':    { type: 'float', description: 'Minimum width in pixels of a resizable column (on its <th>)' },
		'data-ashlar-table-resize-max':    { type: 'float', description: 'Maximum width in pixels of a resizable column (on its <th>)' },
		'data-ashlar-table-resize-label':  { type: 'string', effect: _applyLabel, description: 'Accessibility label of the resize handles, followed by the name of the column' },
		'data-ashlar-table-resize-handle': { type: 'marker', description: 'Resize handle written into a resizable <th> by the component' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// ─── Component ─────────────────────────────────────────────

	// The first text of a header cell names its column; sort and filter controls come after it.
	function _columnName(th) {
		const texts = document.createTreeWalker(th, NodeFilter.SHOW_TEXT);
		while (texts.nextNode()) {
			const text = texts.currentNode.data.trim();
			if (text) return text;
		}
		return '';
	}

	function AshlarTableResize(dom) {
		// Instance identity (DOCTRINE.md:148): claim the host first; a second construction on the same host returns the first instance.
		if (dom[DOM_ATTRIBUTE]) return dom[DOM_ATTRIBUTE];
		dom[DOM_ATTRIBUTE] = this;
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.table = dom.querySelector('table');
		this.ths = columnHeaderCells(dom);
		this._handles = [];
		this._drag = null;
		// Whether the lock the table last asked about was an authored <colgroup>: null until the first lock-columns request, then true/false.
		this._adopted = null;

		const self = this;
		this._scheduleAria = createBatcher(function () { self._syncAria(); });

		// The table asks every time it builds or adopts a lock; answering fills detail.lock.
		this._onLockColumns = function (e) {
			if (e.target !== dom || !e.detail) return;
			const request = e.detail;
			self._adopted = request.adopted;
			if (!self._mode) return;
			// The lock is in place when the batch runs.
			self._scheduleAria();
			const stored = self._storedWidths();
			if (stored) {
				if (request.adopted && !self._authoredColsMatch()) return;
				request.lock = storedColumnLock(stored, request.natural, self._mode, self._limits());
			} else if (!request.adopted && getComputedStyle(self.table).tableLayout === 'fixed') {
				// Resize on without usable widths on a table whose CSS fixes the layout (the table would opt out of locking): the natural lock, so the <colgroup> a drag needs still exists.
				request.lock = columnLock(request.natural, request.hostWidth);
			}
		};
		dom.addEventListener('ashlar-table:lock-columns', this._onLockColumns);

		this._sync();
		return this;
	}

	AshlarTableResize.prototype._colgroup = function () {
		return this.table ? this.table.querySelector(':scope > colgroup') : null;
	};

	// Per cell: author attributes, else the cell's own CSS min-width (it reserves room for its sort and filter
	// buttons), else the floor.
	AshlarTableResize.prototype._limits = function () {
		return this.ths.map(function (th) {
			const css = parseFloat(getComputedStyle(th).minWidth) || 0;
			const min = attrFloat(th, MIN_ATTR, Math.max(RESIZE_MIN_WIDTH, css));
			return { min: min, max: Math.max(min, attrFloat(th, MAX_ATTR, Infinity)) };
		});
	};

	// The user's widths, or null: resize off, no attribute, or an invalid value (ignored, never rewritten).
	AshlarTableResize.prototype._storedWidths = function () {
		return this._mode ? parseColumnWidths(this._widths, this.ths.length) : null;
	};

	// One <col> per cell is required in an authored colgroup, so the widths line up with the cells.
	AshlarTableResize.prototype._authoredColsMatch = function () {
		const colgroup = this._colgroup();
		if (colgroup.children.length === this.ths.length) return true;
		warn('[ashlar-table-resize] Column resize needs one <col> per column-header cell in the authored <colgroup>.', colgroup);
		return false;
	};

	AshlarTableResize.prototype._requestRelock = function () {
		dispatch(this.dom, 'ashlar-table:request-relock');
	};

	// A lock to redo exists, or widths are waiting to be applied; a table with neither locks on its own terms.
	AshlarTableResize.prototype._relockIfNeeded = function () {
		if (this._storedWidths() || this._colgroup()) this._requestRelock();
	};

	// The widths attribute changed (author, persist, a coordinator, or our own commit): apply it.
	AshlarTableResize.prototype._syncWidths = function () {
		if (!this._mode) return;
		this._relockIfNeeded();
	};

	// The mode attribute changed, or first run: rebuild the handles and apply the widths.
	AshlarTableResize.prototype._sync = function () {
		this._disposeHandles();
		const mode = this._mode;
		if (!mode) {
			this._relockIfNeeded();
			return;
		}
		if (this._widths && !this._storedWidths()) {
			warn('[ashlar-table-resize] Ignoring column widths "' + this._widths + '": expected ' + this.ths.length + ' positive numbers, comma-separated.', this.dom);
		}
		this._relockIfNeeded();
		const self = this;
		const limits = this._limits();
		this.ths.forEach(function (th, i) {
			if (th.colSpan > 1 || limits[i].min >= limits[i].max) return;
			if (mode === 'adjacent' && i === self.ths.length - 1) return;
			const handle = document.createElement('span');
			handle.setAttribute('data-ashlar-table-resize-handle', '');
			handle.setAttribute('role', 'separator');
			handle.setAttribute('aria-orientation', 'vertical');
			handle.setAttribute('tabindex', '0');
			// Widths also change without a lock (an automatic layout, a wider host): the values are right when they are read out.
			handle.addEventListener('focus', function () { self._syncAria(); });
			th.appendChild(handle);
			self._handles.push({
				el: handle,
				i: i,
				resize: createResize(handle, {
					onStart: function () { return self._startDrag(i); },
					onResize: function (size) {
						self._moveDrag(size);
						handle.setAttribute('aria-valuenow', Math.round(size));
					},
					onEnd: function (end) { self._endDrag(end); }
				})
			});
		});
		this._syncLabels();
		this._scheduleAria();
	};

	AshlarTableResize.prototype._syncLabels = function () {
		if (!this._handles.length) return;
		const label = this.dom.getAttribute(LABEL_ATTR) || 'Resize column';
		const ths = this.ths;
		this._handles.forEach(function (h) {
			h.el.setAttribute('aria-label', [label, _columnName(ths[h.i])].filter(Boolean).join(': '));
		});
	};

	// The width of each handle's column and how far it can go. No maximum is the largest integer: a missing
	// aria-valuemax means 100.
	AshlarTableResize.prototype._syncAria = function () {
		if (!this._handles.length) return;
		const mode = this._mode;
		const widths = this.ths.map(_offsetWidth);
		const limits = this._limits();
		this._handles.forEach(function (h) {
			const reach = columnReach(h.i, widths, limits, mode);
			h.el.setAttribute('aria-valuemin', Math.round(reach.min));
			h.el.setAttribute('aria-valuemax', Math.round(Math.min(reach.max, Number.MAX_SAFE_INTEGER)));
			h.el.setAttribute('aria-valuenow', widths[h.i]);
		});
	};

	AshlarTableResize.prototype._disposeHandles = function () {
		this._handles.forEach(function (h) { h.resize.destroy(); h.el.remove(); });
		this._handles = [];
		this._drag = null;
	};

	function _offsetWidth(el) {
		return el.offsetWidth;
	}

	// pointerdown or the first arrow key on a handle: lock if nothing locked yet (the rows as they are now), measure,
	// derive the limits. One handle at a time.
	AshlarTableResize.prototype._startDrag = function (i) {
		if (this._drag) return false;
		// No colgroup yet, or the table has not asked about its lock yet (_adopted still null): ask it to lock now.
		if (!this._colgroup() || this._adopted === null) this._requestRelock();
		if (!this._colgroup() || this._adopted === null) return false;
		if (this._adopted && !this._authoredColsMatch()) return false;
		const limits = this._limits();
		const start = this.ths.map(_offsetWidth);
		const reach = columnReach(i, start, limits, this._mode);
		if (this._mode === 'adjacent' && reach.j === -1) return false;
		this._drag = { i: i, j: reach.j, start: start, limits: limits, live: null, width: this.table.style.width };
		return { size: start[i], min: reach.min, max: reach.max };
	};

	AshlarTableResize.prototype._moveDrag = function (size) {
		const d = this._drag;
		const live = d.start.slice();
		live[d.i] = size;
		if (d.j !== -1) live[d.j] = d.start[d.i] + d.start[d.j] - size;
		d.live = live;
		this._paint(live, d.start, d.limits);
	};

	// Live widths during a drag: only the <col>s and the table width change; the attribute waits for the end.
	AshlarTableResize.prototype._paint = function (widths, natural, limits) {
		const basis = this._adopted ? this.ths.map(function () { return 1; }) : natural;
		const lock = storedColumnLock(widths, basis, this._mode, limits);
		const cols = this._colgroup().children;
		lock.cols.forEach(function (width, k) { if (cols[k].style.width !== width) cols[k].style.width = width; });
		this.table.style.width = lock.tableWidth;
	};

	AshlarTableResize.prototype._endDrag = function (end) {
		const d = this._drag;
		this._drag = null;
		if (end.canceled) {
			this._paint(d.start, d.start, d.limits);
			// The drag painted the table width inline; a canceled drag puts back the width it found.
			this.table.style.width = d.width;
			this._scheduleAria();
			return;
		}
		if (!d.live) return;
		const stored = this._storedWidths();
		// A cell without a box keeps its stored width, else its minimum, so its slot in the list stays meaningful.
		const widths = d.live.map(function (w, k) { return d.start[k] > 0 ? w : (stored ? stored[k] : d.limits[k].min); });
		const value = formatColumnWidths(widths);
		if (value !== this._widths) this.dom.setAttribute(WIDTHS_ATTR, value);
	};

	AshlarTableResize.prototype.destroy = function () {
		// Only the instance that owns the host tears it down (DOCTRINE.md:148); the claim is released last.
		if (this.dom[DOM_ATTRIBUTE] !== this) return;
		this.dom.removeEventListener('ashlar-table:lock-columns', this._onLockColumns);
		this._disposeHandles();
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarTableResize, 'ashlar-table-resize', {
		attributes: ATTRIBUTES,
		persist: { attr: WIDTHS_ATTR, hashActive: null }
	});
})();
