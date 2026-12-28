import { attrStr, dispatch, registerComponent, restoreHidden, setHidden, setNumberValue } from '../../../core';
import { calculateSelectionState, toggleRowSelection, toggleSelectAll } from './table-select-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-table-select';
	const DOM_ATTRIBUTE = 'ashlarTableSelect';
	const TABLE_ATTR = 'data-ashlar-table';
	const SOURCE_ATTR = 'data-ashlar-table-source';
	const WINDOW_ATTR = 'data-ashlar-table-window';
	const LABEL_ATTR = 'data-ashlar-table-select-all-label';
	const CHECKED_ATTR = 'data-ashlar-table-select-checked';
	const ROW_ID_ATTR = 'data-ashlar-table-row-id';
	const ROW_SELECTOR = '[data-ashlar-table-row]';
	const ROW_BOX_SELECTOR = '[data-ashlar-table-select-row]';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute effects ──────────────────────────────────
	// The shared observer calls effect(el, name, oldValue): the first argument is the host element.
	function _applySelect(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (inst && !el.hasAttribute(DOM_SELECTOR)) inst.destroy();
	}

	function _applySource(el) {
		el[DOM_ATTRIBUTE]?._onSource();
	}

	function _applyWindow(el) {
		el[DOM_ATTRIBUTE]?._syncWindowed();
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-table-select':           { type: 'marker', effect: _applySelect, description: 'Opt-in row selection on a table host; removing it destroys the component' },
		'data-ashlar-table-select-row':       { type: 'trigger', description: 'Row selection checkbox' },
		'data-ashlar-table-select-all':       { type: 'trigger', description: 'Header cell or checkbox that selects every rendered row' },
		'data-ashlar-table-select-all-label': { type: 'string', description: 'Accessibility label of the select-all checkbox the component creates in a header cell' },
		'data-ashlar-table-select-count':     { type: 'marker', description: 'Footer element that shows the number of selected rows' },
		'data-ashlar-table-select-checked':   { type: 'marker', description: 'Written on each selected row by the component' },
		'data-ashlar-table-source':           { type: 'string', effect: _applySource, description: 'Read from the table: a change of the source clears the selection' },
		'data-ashlar-table-window':           { type: 'integer', effect: _applyWindow, description: 'Read from the table: windowed mode hides the select-all checkbox' }
	};

	// ─── Component ─────────────────────────────────────────────

	// A selected row carries the state attribute; it is written only when it changes.
	function _mark(tr, selected) {
		if (tr.hasAttribute(CHECKED_ATTR) !== selected) tr.toggleAttribute(CHECKED_ATTR, selected);
	}

	function AshlarTableSelect(dom) {
		// Instance identity (DOCTRINE.md:148): claim the host first; a second construction on the same host returns the first instance.
		if (dom[DOM_ATTRIBUTE]) return dom[DOM_ATTRIBUTE];
		dom[DOM_ATTRIBUTE] = this;
		this.dom = dom;
		this.selectedIds = new Set();
		this._authoredVisibility = new Map();
		this._all = null;
		this._createdAll = false;
		this._authoredAll = null;
		this.tbody = dom.querySelector('[data-ashlar-table-body]') || dom.querySelector('tbody');
		this._countSpan = dom.querySelector('[data-ashlar-table-select-count]');
		this._countWrap = null;
		if (this._countSpan && this._countSpan.parentElement !== dom) this._countWrap = this._countSpan.parentElement;

		const self = this;

		// A row checkbox changed.
		this._onRowChange = function (e) {
			const checkbox = e.target.closest(ROW_BOX_SELECTOR);
			if (!checkbox) return;
			const tr = checkbox.closest(ROW_SELECTOR);
			if (!tr) return;
			const id = tr.getAttribute(ROW_ID_ATTR);
			if (id == null) {
				checkbox.checked = false;
				return;
			}
			self.selectedIds = toggleRowSelection(self.selectedIds, id, checkbox.checked);
			_mark(tr, checkbox.checked);
			self._updateAll();
			self._syncCount();
			dispatch(dom, 'ashlar-table-select:change', {
				table: attrStr(dom, TABLE_ATTR, ''),
				selectedIds: self.selectedIds,
				count: self.selectedCount
			});
		};
		if (this.tbody) this.tbody.addEventListener('change', this._onRowChange);

		// The select-all checkbox: authored, or created inside an authored header cell.
		this._all = dom.querySelector('[data-ashlar-table-select-all] input[type="checkbox"]')
			|| dom.querySelector('[data-ashlar-table-select-all]');
		if (this._all && this._all.tagName === 'TH') {
			const cb = document.createElement('input');
			cb.type = 'checkbox';
			cb.setAttribute('aria-label', dom.getAttribute(LABEL_ATTR) || 'Select all');
			this._all.appendChild(cb);
			this._all = cb;
			this._createdAll = true;
		}
		if (this._all) {
			this._authoredAll = { checked: this._all.checked, indeterminate: this._all.indeterminate };
			this._onAll = function () {
				const checked = self._all.checked;
				const rows = self.tbody ? self.tbody.querySelectorAll(ROW_SELECTOR) : [];
				const ids = [];
				for (let i = 0; i < rows.length; i++) {
					const id = rows[i].getAttribute(ROW_ID_ATTR);
					if (id == null) continue;
					ids.push(id);
					_mark(rows[i], checked);
					const box = rows[i].querySelector(ROW_BOX_SELECTOR);
					if (box) box.checked = checked;
				}
				self.selectedIds = toggleSelectAll(self.selectedIds, ids, checked);
				const table = attrStr(dom, TABLE_ATTR, '');
				dispatch(dom, 'ashlar-table-select:all', { table: table, selected: checked });
				dispatch(dom, 'ashlar-table-select:change', { table: table, selectedIds: self.selectedIds, count: self.selectedCount });
				self._syncCount();
			};
			this._all.addEventListener('change', this._onAll);
		}

		// The table rewrote rows (a render, a virtual-scroll frame, a window page): mark every row now in the DOM.
		this._onRowsRendered = function (e) {
			if (e.target !== dom) return;
			self._markRows();
		};
		dom.addEventListener('ashlar-table:rows-rendered', this._onRowsRendered);

		// A coordinator asks for the selection to be cleared; it is dispatched on the table host.
		this._onRequestClear = function (e) {
			if (e.target !== dom) return;
			self.selectedIds = toggleSelectAll(self.selectedIds, Array.from(self.selectedIds), false);
			self._markRows();
			self._syncCount();
			dispatch(dom, 'ashlar-table-select:change', { table: attrStr(dom, TABLE_ATTR, ''), selectedIds: self.selectedIds, count: 0 });
		};
		dom.addEventListener('ashlar-table-select:request-clear', this._onRequestClear);

		// Catch-up pass, correct whether the table rendered before or after this component was built (DOCTRINE.md:53):
		// rows authored as checked are the initial selection, then every row follows selectedIds.
		this._readAuthored();
		this._syncWindowed();
		this._markRows();
		this._syncCount();
		return this;
	}

	Object.defineProperty(AshlarTableSelect.prototype, 'selectedCount', {
		get: function () { return this.selectedIds.size; }
	});

	// Every row of the table. The table answers with the rows the server wrote, also those it keeps out of the
	// DOM; with no answer (not built yet, or rows from a source) the tbody holds all there is.
	AshlarTableSelect.prototype._allRows = function () {
		const request = { rows: null };
		dispatch(this.dom, 'ashlar-table:collect-rows', request);
		if (request.rows) return request.rows;
		return this.tbody ? this.tbody.querySelectorAll(ROW_SELECTOR) : [];
	};

	// Rows whose checkbox is checked and that have an id are selected from the start.
	AshlarTableSelect.prototype._readAuthored = function () {
		const rows = this._allRows();
		for (let i = 0; i < rows.length; i++) {
			if (!rows[i].matches(ROW_SELECTOR)) continue;
			const box = rows[i].querySelector(ROW_BOX_SELECTOR);
			const id = rows[i].getAttribute(ROW_ID_ATTR);
			if (box && box.checked && id != null) this.selectedIds = toggleRowSelection(this.selectedIds, id, true);
		}
	};

	// Every row now in the tbody takes its state from selectedIds, in both directions (idempotent).
	AshlarTableSelect.prototype._markRows = function () {
		if (!this.tbody) return;
		const rows = this.tbody.querySelectorAll(ROW_SELECTOR);
		for (let i = 0; i < rows.length; i++) {
			const id = rows[i].getAttribute(ROW_ID_ATTR);
			const selected = id != null && this.selectedIds.has(id);
			_mark(rows[i], selected);
			const box = rows[i].querySelector(ROW_BOX_SELECTOR);
			if (box && box.checked !== selected) box.checked = selected;
		}
		this._updateAll();
	};

	// The select-all checkbox shows whether every rendered row, some of them, or none is selected.
	AshlarTableSelect.prototype._updateAll = function () {
		if (!this._all || !this.tbody) return;
		const rows = this.tbody.querySelectorAll(ROW_SELECTOR);
		const ids = [];
		for (let i = 0; i < rows.length; i++) {
			const id = rows[i].getAttribute(ROW_ID_ATTR);
			if (id != null) ids.push(id);
		}
		const state = calculateSelectionState(ids, this.selectedIds);
		this._all.checked = state.isAllSelected;
		this._all.indeterminate = state.isIndeterminate;
	};

	// The footer counter, and its parent element, which is shown only while something is selected.
	AshlarTableSelect.prototype._syncCount = function () {
		if (!this._countSpan) return;
		const count = this.selectedIds.size;
		setNumberValue(this._countSpan, count > 0 ? count : null);
		if (this._countWrap) setHidden(this._authoredVisibility, this._countWrap, count === 0);
	};

	// A windowed table holds only resident rows, so a select-all would cover those alone. The table's own state is
	// its two attributes: the window is on only for a table with a source.
	AshlarTableSelect.prototype._syncWindowed = function () {
		if (!this._all) return;
		if (this.dom.hasAttribute(WINDOW_ATTR) && this.dom.hasAttribute(SOURCE_ATTR)) setHidden(this._authoredVisibility, this._all, true);
		else restoreHidden(this._authoredVisibility, this._all);
	};

	// The table's source changed: the selection belongs to the old rows. No event is sent.
	AshlarTableSelect.prototype._onSource = function () {
		this._syncWindowed();
		this.selectedIds.clear();
		this._markRows();
		this._syncCount();
	};

	AshlarTableSelect.prototype.destroy = function () {
		// Only the instance that owns the host tears it down (DOCTRINE.md:148); the claim is released last.
		if (this.dom[DOM_ATTRIBUTE] !== this) return;
		this.dom.removeEventListener('ashlar-table:rows-rendered', this._onRowsRendered);
		this.dom.removeEventListener('ashlar-table-select:request-clear', this._onRequestClear);
		if (this.tbody) this.tbody.removeEventListener('change', this._onRowChange);
		if (this._all) {
			this._all.removeEventListener('change', this._onAll);
			Object.assign(this._all, this._authoredAll);
			restoreHidden(this._authoredVisibility, this._all);
			if (this._createdAll) this._all.remove();
			this._all = null;
		}
		// Rows outside the DOM carry marks too; a later instance would read them back.
		const rows = this._allRows();
		for (let i = 0; i < rows.length; i++) {
			if (!rows[i].matches(ROW_SELECTOR)) continue;
			_mark(rows[i], false);
			const box = rows[i].querySelector(ROW_BOX_SELECTOR);
			if (box) box.checked = false;
		}
		if (this._countSpan) {
			setNumberValue(this._countSpan, null);
			if (this._countWrap) restoreHidden(this._authoredVisibility, this._countWrap);
		}
		this.selectedIds = new Set();
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarTableSelect, 'ashlar-table-select', {
		attributes: ATTRIBUTES
	});
})();
