import { attrSpec, columnHeaderCells, defineAttrs, dispatch, registerComponent } from '../../../core';
import { formatHiddenColumns, hiddenColumnIndexes, toggleHiddenColumn } from './table-columns-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-table-columns';
	const DOM_ATTRIBUTE = 'ashlarTableColumns';
	const HIDDEN_ATTR = 'data-ashlar-table-columns-hidden';
	const TOGGLE_ATTR = 'data-ashlar-table-columns-toggle';
	const COL_ATTR = 'data-ashlar-table-col';
	const TOGGLE_SELECTOR = '[data-ashlar-table-columns-toggle]';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute effects ──────────────────────────────────
	// The shared observer calls effect(el, name, oldValue): the first argument is the host element.
	function _applyColumns(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (inst && !el.hasAttribute(DOM_SELECTOR)) inst.destroy();
	}

	function _applyHidden(el) {
		el[DOM_ATTRIBUTE]?._apply();
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-table-columns':        { type: 'marker', effect: _applyColumns, description: 'Opt-in column visibility on a table host; removing it destroys the component' },
		'data-ashlar-table-columns-hidden': { prop: '_hidden', type: 'list', effect: _applyHidden, description: 'Names of the hidden columns (data-ashlar-table-col of the header cells), comma-separated; absent = all visible; persistable' },
		'data-ashlar-table-columns-toggle': { type: 'string', description: 'Checkbox that shows or hides the column of that name' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// ─── Component ─────────────────────────────────────────────

	function _mark(cell, hide) {
		if (cell.hidden !== hide) cell.hidden = hide;
	}

	function AshlarTableColumns(dom) {
		// Instance identity (DOCTRINE.md:148): claim the host first; a second construction on the same host returns the first instance.
		if (dom[DOM_ATTRIBUTE]) return dom[DOM_ATTRIBUTE];
		dom[DOM_ATTRIBUTE] = this;
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.table = dom.querySelector('table');
		this.tbody = dom.querySelector('[data-ashlar-table-body]') || dom.querySelector('tbody');
		this.ths = columnHeaderCells(dom);

		const self = this;

		// Rows were rewritten (or recycled): mark every row now in the DOM.
		this._onRowsRendered = function (e) {
			if (e.target !== dom) return;
			self._markRows();
		};
		dom.addEventListener('ashlar-table:rows-rendered', this._onRowsRendered);

		// A toggle box changed: write the attribute; its effect applies it.
		this._onToggle = function (e) {
			const box = e.target.closest(TOGGLE_SELECTOR);
			if (!box) return;
			const value = formatHiddenColumns(toggleHiddenColumn(self._hidden, box.getAttribute(TOGGLE_ATTR), box.checked));
			if (value) dom.setAttribute(HIDDEN_ATTR, value);
			else dom.removeAttribute(HIDDEN_ATTR);
		};
		dom.addEventListener('change', this._onToggle);

		// Catch-up pass: correct whether the table rendered before or after this component was built.
		this._apply();
		return this;
	}

	AshlarTableColumns.prototype._colgroup = function () {
		return this.table ? this.table.querySelector(':scope > colgroup') : null;
	};

	AshlarTableColumns.prototype._hiddenIndexes = function () {
		return hiddenColumnIndexes(this._hidden, this.ths.map(function (th) { return th.getAttribute(COL_ATTR); }));
	};

	// The hidden attribute changed (a toggle, the author, persist, a coordinator), or first run.
	AshlarTableColumns.prototype._apply = function () {
		const hidden = this._hiddenIndexes();
		this._syncBoxes();
		this.ths.forEach(function (th, i) { _mark(th, hidden.has(i)); });
		this._markRows(hidden);
		// An owned or authored <colgroup> is measured again; a table without one keeps its auto layout.
		if (this._colgroup()) dispatch(this.dom, 'ashlar-table:request-relock');
	};

	// Boxes follow the attribute; a disabled box (a required column) is left as the author wrote it.
	AshlarTableColumns.prototype._syncBoxes = function () {
		const hidden = this._hidden;
		const boxes = this.dom.querySelectorAll(TOGGLE_SELECTOR);
		for (let i = 0; i < boxes.length; i++) {
			if (boxes[i].disabled) continue;
			const visible = hidden.indexOf(boxes[i].getAttribute(TOGGLE_ATTR)) === -1;
			if (boxes[i].checked !== visible) boxes[i].checked = visible;
		}
	};

	// Marks `allRows`, else the rows now in the tbody. Only rows with one cell per header cell carry columns; spacer,
	// placeholder, empty and loading rows have one colspan cell.
	AshlarTableColumns.prototype._markRows = function (hidden, allRows) {
		if (!this.tbody) return;
		const set = hidden || this._hiddenIndexes();
		const count = this.ths.length;
		const rows = allRows || this.tbody.rows;
		for (let r = 0; r < rows.length; r++) {
			const cells = rows[r].cells;
			if (cells.length !== count) continue;
			for (let i = 0; i < count; i++) _mark(cells[i], set.has(i));
		}
	};

	AshlarTableColumns.prototype.destroy = function () {
		// Only the instance that owns the host tears it down (DOCTRINE.md:148); the claim is released last.
		if (this.dom[DOM_ATTRIBUTE] !== this) return;
		this.dom.removeEventListener('ashlar-table:rows-rendered', this._onRowsRendered);
		this.dom.removeEventListener('change', this._onToggle);
		// Every hidden flag this component set, also on server rows the table keeps out of the DOM. With no answer the
		// tbody holds all there is.
		const request = { rows: null };
		dispatch(this.dom, 'ashlar-table:collect-rows', request);
		this.ths.forEach(function (th) { _mark(th, false); });
		this._markRows(new Set(), request.rows);
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarTableColumns, 'ashlar-table-columns', {
		attributes: ATTRIBUTES,
		persist: { attr: HIDDEN_ATTR, hashActive: null }
	});
})();
