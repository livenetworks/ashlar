import { attrSpec, attrStr, createBatcher, defineAttrs, dispatch, dispatchCancelable, hashFilterDecode, hashFilterEncode, hashGet, hashSet, parseRangeFilterKey, queryFilterDecode, queryFilterEncode, queryGet, querySet, resolveQueryParam, matchesFilterValues, queueBoot, readValue, registerComponent, resolveHashNamespace, warn } from '../../core';
import { arraysDiffer, decodeFilterValues, decodeRangeValues, deriveActiveFilters, diffRangeState, encodeFilterValues, encodeRangeValues, evaluateRowFilters, rangeToRecordBounds, resolveColumnIndex } from './filter-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-filter';
	const DOM_ATTRIBUTE = 'ashlarFilter';
	const KEY_ATTR = 'data-ashlar-filter-key';
	const VALUE_ATTR = 'data-ashlar-filter-value';
	const HIDE_ATTR = 'data-ashlar-filter-hide';
	const RESET_ATTR = 'data-ashlar-filter-reset';
	const COL_ATTR = 'data-ashlar-filter-col';
	const HASH_ATTR = 'data-ashlar-hash';
	const QUERY_ATTR = 'data-ashlar-query';
	const VALUES_ATTR = 'data-ashlar-filter-values';
	const TARGET_ATTR = 'data-ashlar-filter-target';
	const RANGE_ATTR = 'data-ashlar-filter-range';
	const UNIT_ATTR = 'data-ashlar-filter-unit';
	const SCALE_ATTR = 'data-ashlar-filter-scale';

	// Shared column filter state per plain table (AND across columns, OR within column)
	const _tableFilters = new WeakMap();

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// rangeType is null on a checkbox root; a bare or unknown value reads as 'number' (validateAttrValue still warns on unknown values).
	function _readRangeType(el, name) {
		if (!el.hasAttribute(name)) return null;
		return el.getAttribute(name) === 'date' ? 'date' : 'number';
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-filter':        { prop: 'targetId', type: 'string', read: attrStr, fallback: null, effect: _syncAttribute, description: 'Target table or list element ID to filter' },
		'data-ashlar-hash':          { type: 'string', effect: _syncAttribute, description: 'URL hash routing key for filter state persistence' },
		'data-ashlar-query':         { type: 'string', effect: _syncAttribute, description: 'URL query parameter name for filter state synchronization' },
		'data-ashlar-filter-values': { type: 'string', effect: _syncAttribute, description: 'Encoded active filter values, present only while the root is active (checkbox root: comma-joined; range root: min..max in typed units)' },
		'data-ashlar-filter-col':    { type: 'string', description: 'Column name or index filter specifier' },
		'data-ashlar-filter-key':    { type: 'string', description: 'Field key for filter matching' },
		'data-ashlar-filter-reset':  { type: 'trigger', description: 'Filter reset button or option trigger' },
		'data-ashlar-filter-value':  { type: 'string', description: 'Value to match for this filter input' },
		'data-ashlar-filter-hide':   { type: 'enum', values: ['collapse', 'none'], fallback: 'collapse', description: 'CSS hiding strategy for non-matching rows' },
		'data-ashlar-filter-target': { type: 'marker', description: 'Marker on target container or table observed by ashlar-filter' },
		'data-ashlar-filter-range': { prop: 'rangeType', type: 'enum', values: ['number', 'date'], fallback: 'number', read: _readRangeType, effect: _syncAttribute, description: 'Marks a range root whose two inputs are named field[min] and field[max]; value sets how typed bounds are read' },
		'data-ashlar-filter-unit':  { prop: 'rangeUnit', type: 'enum', values: ['s', 'ms'], fallback: 's', effect: _syncAttribute, description: 'Timestamp unit of the record field for a date range' },
		'data-ashlar-filter-scale': { prop: 'rangeScale', type: 'float', fallback: 1, effect: _syncAttribute, description: 'Multiplier from typed value to record value for a number range (1048576 for MB to bytes)' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function _resolveFilterQueryParam(dom) {
		if (!dom.hasAttribute(QUERY_ATTR)) return null;
		const explicit = dom.getAttribute(QUERY_ATTR);
		if (explicit && explicit.trim() !== '') return explicit.trim();
		const col = dom.getAttribute(COL_ATTR);
		if (col && isNaN(parseInt(col, 10))) return col.trim();
		const keyEl = dom.querySelector('[' + KEY_ATTR + ']');
		if (keyEl) {
			const key = keyEl.getAttribute(KEY_ATTR);
			if (key && key.trim() !== '') return key.trim();
		}
		const rangeField = _readRange(dom).field;
		if (rangeField) return rangeField;
		return resolveQueryParam(dom, 'filter');
	}

	function _isReset(input) {
		return input.hasAttribute(RESET_ATTR) || !input.getAttribute(VALUE_ATTR);
	}

	function _deriveActive(self) {
		const inputs = self.dom.querySelectorAll('[' + KEY_ATTR + ']');
		const descriptors = [];
		for (let i = 0; i < inputs.length; i++) {
			const input = inputs[i];
			descriptors.push({
				key: input.getAttribute(KEY_ATTR),
				value: input.getAttribute(VALUE_ATTR) || '',
				checked: input.checked,
				isReset: _isReset(input)
			});
		}
		const active = deriveActiveFilters(descriptors);
		return { key: active.key, values: active.values, targetId: self.targetId };
	}

	function _applyInputValues(dom, key, values) {
		const inputs = dom.querySelectorAll('[' + KEY_ATTR + ']');
		const hasValues = Array.isArray(values) && values.length > 0;
		for (let i = 0; i < inputs.length; i++) {
			const input = inputs[i];
			if (_isReset(input)) {
				input.checked = !hasValues;
			} else if (hasValues && input.getAttribute(KEY_ATTR) === key && values.indexOf(input.getAttribute(VALUE_ATTR)) !== -1) {
				input.checked = true;
			} else {
				input.checked = false;
			}
		}
	}

	// A range root reaches its bounds through the inputs' names (field[min] / field[max]). ashlar-date and
	// ashlar-number move the name onto the hidden input that holds the canonical value, so the named
	// control is the canonical one with or without enhancement, and a value write reformats the display.
	// The first field found wins: one field per range root.
	function _rangeControls(dom) {
		const found = { field: null, min: null, max: null };
		const named = dom.querySelectorAll('[name]');
		for (let i = 0; i < named.length; i++) {
			const parsed = parseRangeFilterKey(named[i].getAttribute('name'));
			if (!parsed) continue;
			if (found.field === null) found.field = parsed.field;
			if (parsed.field === found.field) found[parsed.bound] = named[i];
		}
		return found;
	}

	function _readRange(dom) {
		const found = _rangeControls(dom);
		const read = el => (el ? String(el.value || '').trim() : '');
		return { field: found.field, min: read(found.min), max: read(found.max) };
	}

	// The date / number setters dispatch change / input synchronously; the flag keeps those echoes of our own
	// write out of _onDomChange / _onDomInput, so restores render only where the caller renders (or queueBoot).
	function _writeRange(instance, values) {
		const found = _rangeControls(instance.dom);
		instance._writingRange = true;
		try {
			if (found.min && found.min.value !== values.min) found.min.value = values.min;
			if (found.max && found.max.value !== values.max) found.max.value = values.max;
		} finally {
			instance._writingRange = false;
		}
	}

	// ─── Component ─────────────────────────────────────────────

	function AshlarFilter(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		// Column index for plain table row filtering (null = standard child attribute filter)
		const colAttr = dom.getAttribute(COL_ATTR);
		this.colIndex = colAttr !== null ? parseInt(colAttr, 10) : null;

		// Event-diff cache — null means never dispatched yet
		this._lastSnapshot = null;
		this._destroyed = false;

		this.nsKey = resolveHashNamespace(dom, 'filter');
		this.hashEnabled = !!this.nsKey;

		this.queryParam = _resolveFilterQueryParam(dom);
		this.queryEnabled = !!this.queryParam;

		const self = this;

		const queueRender = createBatcher(function () {
			if (!self._destroyed) {
				self._render();
			}
		});

		this._queueRender = queueRender;

		const queueDomFilter = createBatcher(function () {
			if (!self._destroyed && !self._delegated) {
				self._applyDomFilter();
			}
		});

		this._delegated = false;
		this._queueDomFilter = queueDomFilter;

		function _ensureTargetMarked() {
			if (!self.targetId) return;
			const target = document.getElementById(self.targetId);
			if (target && !target.hasAttribute(TARGET_ATTR)) {
				target.setAttribute(TARGET_ATTR, self.targetId);
			}
		}

		this._ensureTargetMarked = _ensureTargetMarked;
		_ensureTargetMarked();
		queueBoot(function () {
			if (!self._destroyed) {
				_ensureTargetMarked();
			}
		});

		this._attachHandlers();

		// Hash change listener
		this._onHashChange = function () {
			if (self._destroyed || !self.hashEnabled) return;
			if (self.dom.hasAttribute(RANGE_ATTR)) {
				_writeRange(self, decodeRangeValues(hashGet(self.nsKey)));
				self._render();
				return;
			}
			const hashVal = hashGet(self.nsKey);
			const decoded = hashFilterDecode(hashVal);
			if (decoded && decoded.key && decoded.values.length > 0) {
				_applyInputValues(self.dom, decoded.key, decoded.values);
			} else {
				_applyInputValues(self.dom, null, []);
			}
			self._render();
		};

		// PopState listener
		this._onPopState = function () {
			if (self._destroyed || !self.queryEnabled) return;
			if (self.dom.hasAttribute(RANGE_ATTR)) {
				_writeRange(self, decodeRangeValues(queryGet(self.queryParam)));
				self._render();
				return;
			}
			const queryVal = queryGet(self.queryParam);
			const values = queryFilterDecode(queryVal);
			const keyEl = self.dom.querySelector('[' + KEY_ATTR + ']');
			const key = keyEl ? keyEl.getAttribute(KEY_ATTR) : self.queryParam;
			_applyInputValues(self.dom, key, values);
			self._render();
		};

		if (this.hashEnabled) {
			window.addEventListener('hashchange', this._onHashChange);
		}
		if (this.queryEnabled) {
			window.addEventListener('popstate', this._onPopState);
		}

		if (dom.hasAttribute(RANGE_ATTR)) {
			let restoredRange = decodeRangeValues(this.hashEnabled ? hashGet(this.nsKey) : (this.queryEnabled ? queryGet(this.queryParam) : null));
			if (!restoredRange.min && !restoredRange.max) restoredRange = decodeRangeValues(dom.getAttribute(VALUES_ATTR));
			if (restoredRange.min || restoredRange.max) _writeRange(this, restoredRange);
			const current = _readRange(dom);
			// Also when only the state attribute is present: the boot render reconciles a malformed or empty value away.
			if (current.min || current.max || dom.hasAttribute(VALUES_ATTR)) {
				queueBoot(function () {
					if (!self._destroyed) self._render();
				});
			}
			return this;
		}

		// ─── Restore State on Boot ─────────────────────────────────
		let restored = false;

		if (this.hashEnabled) {
			const hashVal = hashGet(this.nsKey);
			const decoded = hashFilterDecode(hashVal);
			if (decoded && decoded.key && decoded.values.length > 0) {
				_applyInputValues(dom, decoded.key, decoded.values);
				queueBoot(function () {
					if (self._destroyed) return;
					self._render();
				});
				restored = true;
			}
		} else if (this.queryEnabled) {
			const queryVal = queryGet(this.queryParam);
			const values = queryFilterDecode(queryVal);
			if (values.length > 0) {
				const keyEl = dom.querySelector('[' + KEY_ATTR + ']');
				const key = keyEl ? keyEl.getAttribute(KEY_ATTR) : self.queryParam;
				_applyInputValues(dom, key, values);
				queueBoot(function () {
					if (self._destroyed) return;
					self._render();
				});
				restored = true;
			}
		}

		if (!restored) {
			const values = decodeFilterValues(dom.getAttribute(VALUES_ATTR));
			if (values.length > 0) {
				const keyEl = dom.querySelector('[' + KEY_ATTR + ']');
				const key = keyEl ? keyEl.getAttribute(KEY_ATTR) : null;
				if (key) {
					_applyInputValues(dom, key, values);
					queueBoot(function () {
						if (self._destroyed) return;
						self._render();
					});
					restored = true;
				}
			}
		}

		if (!restored) {
			const inputs = dom.querySelectorAll('[' + KEY_ATTR + ']');
			for (let i = 0; i < inputs.length; i++) {
				if (inputs[i].checked && !_isReset(inputs[i])) {
					queueBoot(function () {
						if (self._destroyed) return;
						self._render();
					});
					restored = true;
					break;
				}
			}
		}

		// data-ashlar-filter-values is present only while a value is active (CSS reads it for the trigger's
		// active look). An authored or persisted value that restored nothing ('' or no key input) is dropped
		// without an event: the snapshot is primed as empty first, so the attribute echo renders nothing.
		if (!restored && dom.hasAttribute(VALUES_ATTR)) {
			const idle = _deriveActive(this);
			this._lastSnapshot = { key: idle.key, values: idle.values.slice() };
			dom.removeAttribute(VALUES_ATTR);
		}

		return this;
	}

	// ─── Handlers (Delegated) ──────────────────────────────────

	AshlarFilter.prototype._attachHandlers = function () {
		const self = this;

		this._onDomChange = function (e) {
			if (self.dom.hasAttribute(RANGE_ATTR)) {
				if (!self._writingRange) self._queueRender();
				return;
			}
			const input = e.target;
			if (!input || !input.hasAttribute || !input.hasAttribute(KEY_ATTR)) return;

			const allInputs = Array.from(self.dom.querySelectorAll('[' + KEY_ATTR + ']'));

			if (_isReset(input)) {
				for (let i = 0; i < allInputs.length; i++) {
					if (!_isReset(allInputs[i])) allInputs[i].checked = false;
				}
				input.checked = true;
				self._queueRender();
				return;
			}

			if (input.checked) {
				for (let i = 0; i < allInputs.length; i++) {
					if (_isReset(allInputs[i])) allInputs[i].checked = false;
				}
				let hasReset = false;
				for (let ri = 0; ri < allInputs.length; ri++) {
					if (_isReset(allInputs[ri])) { hasReset = true; break; }
				}
				if (hasReset) {
					let allChecked = true;
					for (let ci = 0; ci < allInputs.length; ci++) {
						if (!_isReset(allInputs[ci]) && !allInputs[ci].checked) {
							allChecked = false;
							break;
						}
					}
					if (allChecked) {
						for (let mi = 0; mi < allInputs.length; mi++) {
							if (_isReset(allInputs[mi])) allInputs[mi].checked = true;
							else allInputs[mi].checked = false;
						}
					}
				}
			} else {
				let anyChecked = false;
				for (let i = 0; i < allInputs.length; i++) {
					if (!_isReset(allInputs[i]) && allInputs[i].checked) {
						anyChecked = true;
						break;
					}
				}
				if (!anyChecked) {
					for (let i = 0; i < allInputs.length; i++) {
						if (_isReset(allInputs[i])) allInputs[i].checked = true;
					}
				}
			}

			self._queueRender();
		};

		this._onDomInput = function () {
			if (self.dom.hasAttribute(RANGE_ATTR) && !self._writingRange) self._queueRender();
		};

		this.dom.addEventListener('change', this._onDomChange);
		this.dom.addEventListener('input', this._onDomInput);
	};

	// ─── Render ────────────────────────────────────────────────

	AshlarFilter.prototype._render = function () {
		if (this.dom.hasAttribute(RANGE_ATTR)) {
			this._renderRange();
			return;
		}
		const self = this;
		const active = _deriveActive(this);
		// data-ashlar-filter-values is present only while a value is active (CSS reads it for the trigger's active
		// look). Reconciled before the change check, so a stale or foreign value goes away even when the selection
		// did not change; written only when it differs, so it does not echo through _syncAttribute.
		const encoded = encodeFilterValues(active.values);
		if (encoded) {
			if (this.dom.getAttribute(VALUES_ATTR) !== encoded) this.dom.setAttribute(VALUES_ATTR, encoded);
		} else if (this.dom.hasAttribute(VALUES_ATTR)) {
			this.dom.removeAttribute(VALUES_ATTR);
		}
		const prev = this._lastSnapshot;
		const changed = !prev
			|| prev.key !== active.key
			|| arraysDiffer(prev.values, active.values);

		if (!changed) return;

		const isReset = active.key === null || active.values.length === 0;
		const target = document.getElementById(self.targetId);
		const detail = {
			key: active.key,
			values: active.values.slice(),
			targetId: self.targetId
		};

		// 1. Dispatch on this.dom (Control Host) -> bubbles to ashlar-table-coordinator
		dispatch(self.dom, 'ashlar-filter:change', detail);

		// 2. Dispatch cancelable on target (State/Data Host) -> bubbles to ashlar-data-store / ashlar-table
		let defaultPrevented = false;
		if (target && target !== self.dom) {
			const evt = dispatchCancelable(target, 'ashlar-filter:change', detail);
			if (evt.defaultPrevented) defaultPrevented = true;
		}

		// Fire ashlar-filter:reset on transition into reset state
		const wasActive = prev && prev.values.length > 0;
		const nowReset = active.values.length === 0;
		if (wasActive && nowReset) {
			const resetDetail = { targetId: self.targetId };
			dispatch(self.dom, 'ashlar-filter:reset', resetDetail);
			if (target && target !== self.dom) {
				dispatch(target, 'ashlar-filter:reset', resetDetail);
			}
		}

		this._lastSnapshot = { key: active.key, values: active.values.slice() };

		if (this.hashEnabled) {
			const encoded = hashFilterEncode(active.key, active.values);
			hashSet(this.nsKey, encoded);
		} else if (this.queryEnabled) {
			const encoded = queryFilterEncode(active.values);
			const paramKey = this.queryParam || active.key;
			if (paramKey) {
				querySet(paramKey, encoded);
			}
		}

		this._delegated = defaultPrevented;
		if (defaultPrevented) return;
		self._applyDomFilter(target);
	};

	AshlarFilter.prototype._renderRange = function () {
		const range = _readRange(this.dom);
		const bounds = rangeToRecordBounds(range.min, range.max, this.rangeType, this.rangeUnit, this.rangeScale);
		// Only a typed bound that parses is state. The hidden input of ashlar-date / ashlar-number keeps a raw
		// restored string it cannot parse ('foo..bar' from a URL or persist), which filters nothing and must not
		// light the trigger. A bound swap happens only when both parse, so bounds.min / .max map to min / max here.
		const state = encodeRangeValues(bounds.min === '' ? '' : range.min, bounds.max === '' ? '' : range.max);
		// The state attribute is present only while a bound is set (CSS reads it for the trigger's active look)
		// and is never '..'. Reconciled before the early returns, so a malformed or emptied value goes away
		// without an event; written only when it differs, so it does not echo through _syncAttribute.
		if (state === null) {
			if (this.dom.hasAttribute(VALUES_ATTR)) this.dom.removeAttribute(VALUES_ATTR);
		} else if (this.dom.getAttribute(VALUES_ATTR) !== state) {
			this.dom.setAttribute(VALUES_ATTR, state);
		}
		if (!range.field) return;
		const values = [bounds.min, bounds.max];
		const diff = diffRangeState(this._lastSnapshot, range.field, values, state);
		if (!diff.changed) return;
		this._lastSnapshot = { key: range.field, values: values, state: state };

		if (diff.boundsChanged) {
			const target = document.getElementById(this.targetId);
			const external = target && target !== this.dom;
			let claimed = false;
			const pairs = [['min', bounds.min], ['max', bounds.max]];
			for (let i = 0; i < pairs.length; i++) {
				const detail = { key: range.field + '[' + pairs[i][0] + ']', values: pairs[i][1] === '' ? [] : [pairs[i][1]], targetId: this.targetId };
				dispatch(this.dom, 'ashlar-filter:change', detail);
				if (external && dispatchCancelable(target, 'ashlar-filter:change', detail).defaultPrevented) claimed = true;
			}
			if (diff.reset) {
				const resetDetail = { targetId: this.targetId };
				dispatch(this.dom, 'ashlar-filter:reset', resetDetail);
				if (external) dispatch(target, 'ashlar-filter:reset', resetDetail);
			}
			if (external && !claimed && !this._rangeWarned) {
				this._rangeWarned = true;
				warn('[ashlar-filter] Range filter "' + range.field + '" needs a data-store source bound to an ashlar-data-coordinator; "' + this.targetId + '" did not claim it.', this.dom);
			}
		}

		if (this.hashEnabled) hashSet(this.nsKey, state);
		else if (this.queryEnabled) querySet(this.queryParam, state);
	};

	AshlarFilter.prototype._applyDomFilter = function (targetOverride) {
		const target = targetOverride || document.getElementById(this.targetId);
		if (!target) return;
		const active = _deriveActive(this);
		const isReset = active.key === null || active.values.length === 0;
		const table = target.tagName === 'TABLE' ? target : (target.querySelector ? target.querySelector('table') : null);

		if (table) {
			this._filterTableRows(active, table);
		} else {
			const children = target.children;
			for (let i = 0; i < children.length; i++) {
				const el = children[i];
				const attr = !isReset ? el.getAttribute('data-' + active.key) : null;
				const shouldHide = !isReset && attr !== null && !matchesFilterValues(attr, active.values);
				const isHidden = el.hasAttribute(HIDE_ATTR);
				if (shouldHide && !isHidden) {
					el.setAttribute(HIDE_ATTR, 'true');
				} else if (!shouldHide && isHidden) {
					el.removeAttribute(HIDE_ATTR);
				}
			}
		}
	};

	// ─── Plain Table Row Filtering ─────────────────────────────

	function _readCell(cell) {
		if (!cell) return '';
		const childWithValue = cell.querySelector ? cell.querySelector('[data-ashlar-value]') : null;
		return childWithValue ? readValue(childWithValue) : readValue(cell);
	}

	function _isSkipRow(row) {
		if (!row || typeof row !== 'object') return true;
		if (row.tagName === 'TEMPLATE') return true;
		if (typeof row.hasAttribute === 'function' && (row.hasAttribute('data-ashlar-sort-exclude') || row.hasAttribute('data-ashlar-table-empty') || row.hasAttribute('hidden'))) return true;
		if (row.classList && row.classList.contains('hidden')) return true;
		if (row.style && row.style.display === 'none') return true;
		return false;
	}

	AshlarFilter.prototype._filterTableRows = function (active, table) {
		if (!table) {
			const target = document.getElementById(this.targetId);
			if (!target) return;
			table = target.tagName === 'TABLE' ? target : (target.querySelector ? target.querySelector('table') : null);
			if (!table) return;
		}

		const resolvedCol = resolveColumnIndex(table, this.dom, active.key, this.colIndex);
		const key = active.key || (this.dom.getAttribute('data-ashlar-filter-key') || (resolvedCol !== null ? 'col' + resolvedCol : 'attr-filter'));
		const values = active.values;

		if (!_tableFilters.has(table)) {
			_tableFilters.set(table, {});
		}
		const filters = _tableFilters.get(table);

		if (key && values.length > 0) {
			filters[key] = {
				col: resolvedCol,
				values: values.slice(),
				attr: 'data-' + key
			};
		} else if (key) {
			delete filters[key];
		}

		const bodies = table.tBodies;
		for (let b = 0; b < bodies.length; b++) {
			const rows = bodies[b].rows;
			for (let r = 0; r < rows.length; r++) {
				const row = rows[r];
				if (_isSkipRow(row)) continue;

				const cellValuesByCol = {};
				for (let c = 0; c < row.cells.length; c++) {
					cellValuesByCol[c] = _readCell(row.cells[c]);
				}

				const shouldHide = !evaluateRowFilters(cellValuesByCol, filters, row);
				const isHidden = row.hasAttribute(HIDE_ATTR);
				if (shouldHide && !isHidden) {
					row.setAttribute(HIDE_ATTR, 'true');
				} else if (!shouldHide && isHidden) {
					row.removeAttribute(HIDE_ATTR);
				}
			}
		}
	};

	// ─── Destroy ───────────────────────────────────────────────

	AshlarFilter.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this._destroyed = true;

		const target = document.getElementById(this.targetId);
		if (target) {
			const table = target.tagName === 'TABLE' ? target : (target.querySelector ? target.querySelector('table') : null);
			if (table && !this.dom.hasAttribute(RANGE_ATTR) && _tableFilters.has(table)) {
				const filters = _tableFilters.get(table);
				const resolvedCol = resolveColumnIndex(table, this.dom, this.dom.getAttribute('data-ashlar-filter-key'), this.colIndex);
				const key = this.dom.getAttribute('data-ashlar-filter-key') || (resolvedCol !== null ? 'col' + resolvedCol : (this.colIndex !== null ? 'col' + this.colIndex : null));
				if (key && filters[key]) {
					delete filters[key];
					this._filterTableRows({ key: null, values: [] }, table);
				}
				if (Object.keys(filters).length === 0) _tableFilters.delete(table);
			}

			if (this.targetId) {
				const remaining = document.querySelectorAll('[' + DOM_SELECTOR + '="' + this.targetId + '"]');
				if (remaining.length <= 1) {
					target.removeAttribute(TARGET_ATTR);
				}
			}
		}

		if (this._onDomChange) {
			this.dom.removeEventListener('change', this._onDomChange);
			delete this._onDomChange;
		}

		if (this._onDomInput) {
			this.dom.removeEventListener('input', this._onDomInput);
			delete this._onDomInput;
		}

		if (this.hashEnabled && this._onHashChange) {
			window.removeEventListener('hashchange', this._onHashChange);
		}

		if (this.queryEnabled && this._onPopState) {
			window.removeEventListener('popstate', this._onPopState);
		}

		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Attribute Sync ────────────────────────────────────────

	function _syncAttribute(el, attrName) {
		const instance = el[DOM_ATTRIBUTE];
		if (!instance || instance._destroyed) return;

		if (attrName === HASH_ATTR) {
			if (instance.hashEnabled && instance._onHashChange) {
				window.removeEventListener('hashchange', instance._onHashChange);
			}
			instance.nsKey = resolveHashNamespace(el, 'filter');
			instance.hashEnabled = !!instance.nsKey;
			if (instance.hashEnabled) {
				window.addEventListener('hashchange', instance._onHashChange);
			}
		} else if (attrName === QUERY_ATTR) {
			if (instance.queryEnabled && instance._onPopState) {
				window.removeEventListener('popstate', instance._onPopState);
			}
			instance.queryParam = _resolveFilterQueryParam(el);
			instance.queryEnabled = !!instance.queryParam;
			if (instance.queryEnabled) {
				window.addEventListener('popstate', instance._onPopState);
			}
		} else if (attrName === VALUES_ATTR) {
			if (el.hasAttribute(RANGE_ATTR)) {
				_writeRange(instance, decodeRangeValues(el.getAttribute(VALUES_ATTR)));
				instance._render();
				return;
			}
			const values = decodeFilterValues(el.getAttribute(VALUES_ATTR));
			const keyEl = el.querySelector('[' + KEY_ATTR + ']');
			const key = keyEl ? keyEl.getAttribute(KEY_ATTR) : null;
			if (key) {
				_applyInputValues(el, key, values);
				instance._render();
			} else if (el.hasAttribute(VALUES_ATTR)) {
				el.removeAttribute(VALUES_ATTR);
			}
		} else if (attrName === RANGE_ATTR || attrName === UNIT_ATTR || attrName === SCALE_ATTR) {
			instance._render();
		} else if (attrName === DOM_SELECTOR) {
			instance.targetId = el.getAttribute(DOM_SELECTOR) || null;
			instance._ensureTargetMarked();
			instance._render();
		}
	}

	// ─── Registration ──────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarFilter, 'ashlar-filter', {
		attributes: ATTRIBUTES,
		subtreeQuery: '[' + DOM_SELECTOR + '], [' + TARGET_ATTR + ']',
		onSubtreeChange: function (host, mut) {
			if (mut.addedNodes.length === 0 && mut.removedNodes.length === 0) return;

			let targetId = null;
			let targetEl = null;

			if (host.hasAttribute(TARGET_ATTR)) {
				targetEl = host;
				targetId = host.getAttribute(TARGET_ATTR) || host.id;
			} else if (host.hasAttribute(DOM_SELECTOR)) {
				targetId = host.getAttribute(DOM_SELECTOR);
				targetEl = targetId ? document.getElementById(targetId) : null;
			}

			if (!targetId || !targetEl) return;

			const controls = document.querySelectorAll('[' + DOM_SELECTOR + '="' + targetId + '"]');
			for (let i = 0; i < controls.length; i++) {
				const inst = controls[i][DOM_ATTRIBUTE];
				if (inst && !inst._destroyed && !inst._delegated) {
					const active = _deriveActive(inst);
					if (active.values.length > 0) {
						inst._queueDomFilter();
					}
				}
			}
		},
		persist: {
			attr: VALUES_ATTR,
			hashActive: function (el) { return !!resolveHashNamespace(el, 'filter') || !!_resolveFilterQueryParam(el); }
		}
	});
})();
