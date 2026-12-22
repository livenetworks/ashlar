import { cloneTemplateScoped, dispatch, fill, readValue, getLocale, isDevMode, setHidden, restoreHidden, detectValueType, compareValues, registerComponent, requestData, staleDelivery, attrBool, attrFloat, attrStr, attrSpec, defineAttrs, createWindowCache, createBatcher, compileTokens, applyTokens, reorderChildren, warnDuplicateKeys, createKeyPool, htmlRecordKey, createVirtualScroll, calculateVirtualWindow, keepScrollPosition, createResize, VIRTUAL_THRESHOLD, warn, parseRangeFilterKey, isUnsafeAttrName, isUrlAttr, isSafeUrl } from '../../core';
import { calculateSelectionState, toggleRowSelection, toggleSelectAll, columnLock, isColumnLockStale, parseColumnWidths, formatColumnWidths, adjacentLimits, storedColumnLock } from './table-model.js';

const UNSAFE_URL_SENTINEL = {};

(function () {
	const DOM_SELECTOR = 'data-ashlar-table';
	const DOM_ATTRIBUTE = 'ashlarTable';
	const WINDOW_DEFAULT = 1000;
	const WINDOW_PAGE = 200;
	const WINDOW_THRESHOLD = 25;
	const FETCH_DEBOUNCE = 120;
	const RESIZE_MIN_WIDTH = 40;
	const WIDTHS_ATTR = 'data-ashlar-table-widths';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Window attribute effects ───────────────────────────
	// The shared observer calls effect(el, name, oldValue): the first argument is the host element.
	function _applySource(el) {
		el[DOM_ATTRIBUTE]?._syncSource();
	}

	function _applySelectable(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst) return;
		inst._selectable ? inst._enableSelection() : inst._disableSelection();
	}

	function _applyWindow(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst.isDataDriven || el.getAttribute('data-ashlar-table-source') !== inst._boundSource) return;
		const present = el.hasAttribute('data-ashlar-table-window');
		if (present && !inst._windowed) {
			clearTimeout(inst._initialRequestTimer);
			inst._queryGen++;
			inst._data = [];
			inst._filteredData = [];
			inst._hasInitialSeed = false;
			inst._enterWindowedMode();
			inst._kickWindowInitial();
		} else if (!present && inst._windowed) {
			clearTimeout(inst._initialRequestTimer);
			inst._exitWindowedMode();
		} else if (present) {
			inst._cache.configure({ windowSize: inst._windowSize });
		}
	}

	function _applyWindowPage(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst._windowed) return;
		inst._cache.configure({ pageSize: inst._windowPage });
	}

	function _applyWindowThreshold(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst._windowed) return;
		inst._cache.configure({ threshold: inst._windowThreshold });
	}

	function _applyCount(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst._windowed || !(inst._declaredTotal >= 0)) return;
		inst._cache.setGrandTotal(inst._declaredTotal);
	}

	function _applyResize(el) {
		el[DOM_ATTRIBUTE]?._syncResize();
	}

	function _applyWidths(el) {
		el[DOM_ATTRIBUTE]?._syncColumnWidths();
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-table':                  { prop: 'name', type: 'string', read: attrStr, fallback: '', description: 'Table instance name or identifier' },
		'data-ashlar-table-source':           { prop: 'source', type: 'string', read: attrStr, fallback: '', effect: _applySource, description: 'Source store or coordinator addressing' },
		'data-ashlar-table-selectable':       { prop: '_selectable', type: 'boolean', read: attrBool, effect: _applySelectable, description: 'Enables row selection check controls' },
		'data-ashlar-table-sticky':           { type: 'boolean', fallback: true, description: 'Controls sticky positioning of table header, toolbar, and footer (default true; set "false" to opt out)' },
		'data-ashlar-table-row':              { type: 'marker', description: 'Table row template element' },
		'data-ashlar-table-row-id':           { type: 'string', description: 'Record identifier on row element' },
		'data-ashlar-table-row-action':       { type: 'trigger', description: 'Action trigger inside a table row' },
		'data-ashlar-table-row-select':       { type: 'trigger', description: 'Row selection checkbox trigger' },
		'data-ashlar-table-col':              { type: 'string', description: 'Column header identifier or field mapping' },
		'data-ashlar-table-col-select':       { type: 'trigger', description: 'Header select-all checkbox trigger' },
		'data-ashlar-table-cell-attr':        { type: 'string', description: 'Cell attribute template mapping' },
		'data-ashlar-table-select-all-label': { type: 'string', description: 'Accessibility label for select-all header trigger' },
		'data-ashlar-table-window':           { prop: '_windowSize',      type: 'integer', fallback: WINDOW_DEFAULT,   min: 10, effect: _applyWindow,          description: 'Opt-in server-side sliding window (data-driven mode); value is the resident-row cap' },
		'data-ashlar-table-window-page':      { prop: '_windowPage',      type: 'integer', fallback: WINDOW_PAGE,      min: 5,  effect: _applyWindowPage,      description: 'Rows requested per page in windowed mode' },
		'data-ashlar-table-window-threshold': { prop: '_windowThreshold', type: 'integer', fallback: WINDOW_THRESHOLD, min: 0,  effect: _applyWindowThreshold, description: 'Prefetch margin in rows before an unloaded page boundary in windowed mode' },
		'data-ashlar-table-count':            { prop: '_declaredTotal',   type: 'integer', min: 0, effect: _applyCount,                                         description: 'Declared unfiltered grand total for a windowed table' },
		'data-ashlar-table-resize':           { prop: '_resizeMode', type: 'enum', values: ['independent', 'adjacent'], fallback: '', effect: _applyResize, description: 'Opt-in column resize: independent (the table width follows) or adjacent (the next column gives or takes the difference)' },
		'data-ashlar-table-widths':           { prop: '_widths', type: 'string', fallback: '', effect: _applyWidths, description: 'Column widths in pixels, comma-separated, one per column-header cell; written when a drag ends, persistable' },
		'data-ashlar-table-col-min':          { type: 'float', description: 'Minimum width in pixels of a resizable column (on its <th>)' },
		'data-ashlar-table-col-max':          { type: 'float', description: 'Maximum width in pixels of a resizable column (on its <th>)' },
		'data-ashlar-table-col-resize':       { type: 'marker', description: 'Resize handle written into a resizable <th> by the table' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// Cached per resolved locale so dynamic <html lang> or subtree lang attributes stay accurate.
	const _collators = Object.create(null);
	function _getCollator(dom) {
		if (typeof Intl === 'undefined') return null;
		const key = getLocale(dom) || '';
		return (_collators[key] ??= new Intl.Collator(key || undefined, { sensitivity: 'base' }));
	}

	function _setNumberValue(el, val) {
		if (!el) return;
		if (val == null || isNaN(val)) {
			el.removeAttribute('data-ashlar-value');
			if ('value' in el && el.tagName === 'DATA') el.value = '';
			if (el.ashlarNumber) {
				el.ashlarNumber.value = NaN;
			} else {
				el.textContent = '';
			}
			return;
		}
		const s = String(val);
		el.setAttribute('data-ashlar-value', s);
		if ('value' in el && el.tagName === 'DATA') el.value = s;
		if (el.ashlarNumber) {
			el.ashlarNumber.value = val;
		} else {
			el.textContent = s;
		}
	}

	// A pooled row is re-filled on every render: write a binding only when its value
	// changed, so an unchanged one queues no mutation for the shared observers and
	// the formatters (ashlar-number, ashlar-date) that react to them.
	// null removes the attribute. Once the user has typed, the attribute no longer decides what a control shows, so `value` sets the property too.
	function _setAttr(el, name, value) {
		if (value === null) {
			if (!el.hasAttribute(name)) return;
			el.removeAttribute(name);
		} else {
			if (el.getAttribute(name) === value) return;
			el.setAttribute(name, value);
		}
		if (name === 'value' && 'value' in el) el.value = value === null ? '' : value;
	}

	function _setText(node, value) {
		if (node.textContent !== value) node.textContent = value;
	}

	// A row belongs to the record with its id; rows of id-less records are matched by occurrence.
	function _rowKey(record) {
		return record.id == null ? null : String(record.id);
	}

	// The rows of the body that carry bindings, in document order.
	function _boundRows(tbody) {
		const rows = [];
		for (let n = tbody.firstElementChild; n; n = n.nextElementSibling) {
			if (n._ashlarBindings && n._ashlarRecord) rows.push(n);
		}
		return rows;
	}

	// Rows that can be matched to a record by id. A hidden pool row shows no record.
	function _rowsById(rows) {
		const pool = createKeyPool();
		for (let i = 0; i < rows.length; i++) {
			const tr = rows[i];
			if (tr.style.display === 'none') continue;
			pool.add(_rowKey(tr._ashlarRecord), tr);
		}
		return pool;
	}

	function _htmlRows(tbody) {
		const keyed = createKeyPool();
		const unkeyed = new Map();
		for (let n = tbody.firstElementChild; n; n = n.nextElementSibling) {
			if (n._ashlarHtml === undefined) continue;
			if (n._ashlarHtmlKey !== null) keyed.add(n._ashlarHtmlKey, n);
			else if (n._ashlarRecord) unkeyed.set(n._ashlarRecord, n);
		}
		return { keyed: keyed, unkeyed: unkeyed };
	}

	// A row as the server wrote it.
	function _serverRow(record) {
		const temp = document.createElement('tbody');
		temp.innerHTML = record.html;
		return temp.firstElementChild;
	}

	function _offsetWidth(el) {
		return el.offsetWidth;
	}

	function _spacerRow(colSpan) {
		const tr = document.createElement('tr');
		tr.className = 'ashlar-table__spacer';
		tr.setAttribute('aria-hidden', 'true');
		const td = document.createElement('td');
		td.setAttribute('colspan', colSpan);
		td.style.padding = '0';
		td.style.border = 'none';
		tr.appendChild(td);
		return tr;
	}

	// ─── Component ─────────────────────────────────────────────

	function AshlarTable(dom) {
		this.dom = dom;
		this._authoredVisibility = new Map();
		defineAttrs(this, dom, ATTR_SPEC);
		this.table = dom.querySelector('table');
		this.tbody = dom.querySelector('[data-ashlar-table-body]') || dom.querySelector('tbody');
		this.thead = dom.querySelector('thead');
		// Scope to the column-headers row (last <tr> in thead).
		const colHeaderRow = this.thead ? this.thead.querySelector('tr:last-child') : null;
		this.ths = colHeaderRow ? Array.from(colHeaderRow.querySelectorAll('th')) : [];

		// Footer elements — both modes
		this._totalSpan = dom.querySelector('[data-ashlar-table-total]');
		this._filteredSpan = dom.querySelector('[data-ashlar-table-filtered]');
		if (this._filteredSpan) {
			this._filteredWrap = this._filteredSpan.parentElement !== dom
				? this._filteredSpan.parentElement
				: null;
		}
		this._selectedSpan = dom.querySelector('[data-ashlar-table-selected]');
		if (this._selectedSpan) {
			this._selectedWrap = this._selectedSpan.parentElement !== dom
				? this._selectedSpan.parentElement
				: null;
		}
		this._loadingIndicator = dom.querySelector('[data-ashlar-table-loading]');
		if (this._loadingIndicator) {
			setHidden(this._authoredVisibility, this._loadingIndicator, true);
		}

		this._boundSource = dom.getAttribute('data-ashlar-table-source');
		this.isDataDriven = this._boundSource !== null;
		this._queryGen = 0;

		this._data = [];
		this._filteredData = [];
		this._searchTerm = '';
		this._sortCol = -1;
		this._sortDir = null;
		this._columnFilters = {};
		this.selectedIds = new Set();

		// Virtual scroll state
		this._virtual = false;
		this._rowHeight = 0;
		this._vStart = -1;
		this._vEnd = -1;
		this._vResized = false;
		this._vTop = 0;
		this._scroll = null;
		this._colgroup = null;
		this._lockedFor = null;
		this._rowPool = null;
		this._topSpacer = null;
		this._topTd = null;
		this._bottomSpacer = null;
		this._bottomTd = null;
		this._resizeHandles = [];
		this._drag = null;

		const self = this;

		// --- Layer 1 Command / Request Event Handlers ---

		this._onSetSearch = function (e) {
			const term = (e.detail && e.detail.query != null ? e.detail.query : (e.detail && e.detail.term != null ? e.detail.term : '')).trim();
			if (self.isDataDriven) {
				self.currentSearch = term;
				dispatch(dom, 'ashlar-table:search', {
					table: self.name,
					query: self.currentSearch
				});
				self._requestData();
			} else {
				const nextTerm = term.toLowerCase();
				if (nextTerm === self._searchTerm) return;
				self._searchTerm = nextTerm;
				self._applyFilterAndSort();
				self._vStart = -1;
				self._vEnd = -1;
				self._render();
				self._updateFooter();
				dispatch(dom, 'ashlar-table:filter', {
					term: self._searchTerm,
					matched: self._filteredData.length,
					total: self._data.length
				});
			}
		};
		dom.addEventListener('ashlar-table:set-search', this._onSetSearch);

		this._onSearchChange = function (e) {
			// Only a search addressed to this table (its root, or its own <table>) counts. A search host nested inside
			// it (the option list of a column filter popover in a <th>) bubbles its own ashlar-search:change through here.
			if (e.target !== dom && e.target !== self.table) return;
			e.preventDefault();
			self._onSetSearch(e);
		};
		dom.addEventListener('ashlar-search:change', this._onSearchChange);

		this._onRequestClearFilters = function () {
			if (self.isDataDriven) {
				self.currentFilters = {};
				self.currentSearch = '';
				dispatch(dom, 'ashlar-table:clear-filters', { table: self.name });
				self._requestData();
			} else {
				self._searchTerm = '';
				self._columnFilters = {};
				self._applyFilterAndSort();
				self._vStart = -1;
				self._vEnd = -1;
				self._render();
				self._updateFooter();
				dispatch(dom, 'ashlar-table:filter', {
					term: '',
					matched: self._filteredData.length,
					total: self._data.length
				});
			}
		};
		dom.addEventListener('ashlar-table:request-clear-filters', this._onRequestClearFilters);
		this._onRequestClearSelection = function () {
			if (!self._selectableActive) return;
			self.selectedIds = toggleSelectAll(self.selectedIds, Array.from(self.selectedIds), false);
			self.selectedCount = 0;
			self._restoreSelection();
			self._updateFooter();
			dispatch(dom, 'ashlar-table:select', { table: self.name, selectedIds: self.selectedIds, count: 0 });
		};
		dom.addEventListener('ashlar-table:request-clear-selection', this._onRequestClearSelection);

		// --- Selection (both modes) ---
		this._selectableActive = false;
		if (this._selectable) {
			this._enableSelection();
		}

		if (this.isDataDriven) this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : [];
		this._bindSourceMode(true);
		if (this._resizeMode) this._syncResize();
		return this;
	}

	AshlarTable.prototype._bindSourceMode = function (hydrate) {
		const self = this;
		const dom = this.dom;

		if (this.isDataDriven) {
			this.isLoaded = false;
			this._initialLoaded = false;
			this.totalCount = 0;
			this.visibleCount = 0;
			this.currentSort = null;
			this.currentFilters = {};
			this.currentSearch = '';

			this._lastTotal = 0;
			this._lastFiltered = 0;
			this._resultSearch = '';
			this._hasInitialSeed = false;
			this._windowed = false;
			this._cache = null;
			if (dom.hasAttribute('data-ashlar-table-window')) this._enterWindowedMode();

			// --- Event listeners ---
			this._onSetData = function (e) {
				const detail = e.detail || {};
				if (dom.getAttribute('data-ashlar-table-source') !== self._boundSource || staleDelivery(self, detail)) return;
				const newData = detail.data || [];
				const newTotal = detail.total != null ? detail.total : newData.length;

				// Protect initial SSR seed rows: do not overwrite pre-rendered HTML rows with empty un-synced store payloads before initial API response arrives
				if (self._hasInitialSeed && !self.isLoaded && newData.length === 0 && newTotal === 0) {
					return;
				}

				const resultSearch = typeof detail.search === 'string' ? detail.search : self.currentSearch;
				if (self._windowed) {
					// Only an accepted page ends the refresh; a declined one leaves it running.
					if (self._cache.ingest(detail)) {
						self._resultSearch = resultSearch;
						dom.classList.remove('ashlar-table--loading');
						dom.setAttribute('aria-busy', 'false');
						if (self._loadingIndicator) setHidden(self._authoredVisibility, self._loadingIndicator, true);
					}
					return;
				}

				self._resultSearch = resultSearch;
				self._data = newData;
				self._lastTotal = newTotal;
				self._lastFiltered = detail.filtered != null ? detail.filtered : self._data.length;

				self.totalCount = self._lastTotal;
				self.visibleCount = self._lastFiltered;
				self.isLoaded = true;
				self._initialLoaded = true;
				self._hasInitialSeed = false;

				dom.classList.remove('ashlar-table--loading');
				dom.setAttribute('aria-busy', 'false');
				if (self._loadingIndicator) {
					setHidden(self._authoredVisibility, self._loadingIndicator, true);
				}

				self._vStart = -1;
				self._vEnd = -1;

				self._applyFilterAndSort();
				self._render();
				self._updateFooter();

				dispatch(dom, 'ashlar-table:rendered', {
					table: self.name,
					total: self.totalCount,
					visible: self.visibleCount
				});
			};
			dom.addEventListener('ashlar-table:set-data', this._onSetData);

			this._onSetLoading = function (e) {
				if (dom.getAttribute('data-ashlar-table-source') !== self._boundSource || staleDelivery(self, e.detail)) return;
				const loading = !!(e.detail && e.detail.loading);
				// Windowed: a scroll page fetch is signalled by placeholder rows; a query change dims through _requestData.
				if (loading && self._windowed && self._initialLoaded) return;
				dom.classList.toggle('ashlar-table--loading', loading);
				dom.setAttribute('aria-busy', loading ? 'true' : 'false');
				if (loading && !self._initialLoaded) {
					self.isLoaded = false;
					self._showLoadingState();
				}
				if (self._loadingIndicator) {
					setHidden(self._authoredVisibility, self._loadingIndicator, !(loading && self._initialLoaded));
				}
			};
			dom.addEventListener('ashlar-table:set-loading', this._onSetLoading);

			this._onRequestRevalidate = function () {
				if (!self._windowed) return;
				self._cache.revalidate();
			};
			dom.addEventListener('ashlar-table:request-revalidate', this._onRequestRevalidate);

			this._onPageFailed = function (e) {
				if (dom.getAttribute('data-ashlar-table-source') !== self._boundSource || staleDelivery(self, e.detail)) return;
				if (!self._windowed) return;
				self._cache.release(e.detail && e.detail.offset);
			};
			dom.addEventListener('ashlar-table:page-failed', this._onPageFailed);

			// The source owns the query, so a query change reaches the view as a restart order,
			// not as query state: the window drops to page 0 and the composed query is resolved at serve time.
			this._onRequestInvalidate = function () {
				if (!self._windowed) return;
				self._requestData();
			};
			dom.addEventListener('ashlar-table:request-invalidate', this._onRequestInvalidate);

			// --- Sort ---
			this._onSort = function (e) {
				if (!e.detail || e.detail.field == null) return;
				e.preventDefault();
				self.currentSort = e.detail.direction === 'none' ? null : { field: e.detail.field, direction: e.detail.direction };
				self._requestData();
			};
			dom.addEventListener('ashlar-sort:change', this._onSort);

			// --- Row Click & Actions ---
			this._onRowClick = function (e) {
				if (e.target.closest('[data-ashlar-table-row-select]')) return;
				if (e.target.closest('[data-ashlar-table-row-action]')) return;
				if (e.target.closest('a') || e.target.closest('button')) return;
				if (e.ctrlKey || e.metaKey || e.button === 1) return;

				const tr = e.target.closest('[data-ashlar-table-row]');
				if (!tr) return;

				const id = tr.getAttribute('data-ashlar-table-row-id');
				const record = tr._ashlarRecord || {};

				dispatch(dom, 'ashlar-table:row-click', {
					table: self.name,
					id: id,
					record: record
				});
			};
			if (this.tbody) this.tbody.addEventListener('click', this._onRowClick);

			this._onRowAction = function (e) {
				const btn = e.target.closest('[data-ashlar-table-row-action]');
				if (!btn) return;

				const tr = btn.closest('[data-ashlar-table-row]');
				if (!tr) return;

				const action = btn.getAttribute('data-ashlar-table-row-action');
				const id = tr.getAttribute('data-ashlar-table-row-id');
				const record = tr._ashlarRecord || {};

				dispatch(dom, 'ashlar-table:row-action', {
					table: self.name,
					id: id,
					action: action,
					record: record
				});
			};
			if (this.tbody) this.tbody.addEventListener('click', this._onRowAction);

			// Local hydration of initial SSR rows or initial loading state
			if (hydrate && this.tbody && this.tbody.rows.length > 0) {
				this._parseRows();
			} else {
				this._showLoadingState();
				dom.setAttribute('aria-busy', 'true');
			}

			// Initial request-data deferred so coordinators have attached listeners
			this._initialRequestTimer = setTimeout(function () {
				if (!self.dom[DOM_ATTRIBUTE] || !document.contains(self.dom)
					|| dom.getAttribute('data-ashlar-table-source') !== self._boundSource) return;
				if (self._windowed) {
					self._kickWindowInitial();
					return;
				}
				dispatch(dom, 'ashlar-table:request-data', {
					queryGen: self._queryGen,
					table: self.name,
					sort: self.currentSort,
					filters: self.currentFilters,
					search: self.currentSearch
				});
			}, 0);

		} else {
			// SSR Mode
			this._emptyTbodyObserver = null;

			if (this.tbody && this.tbody.rows.length > 0) {
				this._parseRows();
			} else if (this.tbody) {
				this._emptyTbodyObserver = new MutationObserver(function () {
					if (self.tbody.rows.length > 0) {
						self._emptyTbodyObserver.disconnect();
						self._emptyTbodyObserver = null;
						self._parseRows();
					}
				});
				this._emptyTbodyObserver.observe(this.tbody, { childList: true });
			}

			this._onSort = function (e) {
				if (!e.detail || (e.detail.column == null && e.detail.field == null)) return;
				e.preventDefault();
				const direction = e.detail.direction === 'none' ? null : e.detail.direction;
				let colIdx = e.detail.column;
				if (colIdx == null && e.detail.field != null) {
					for (let j = 0; j < self.ths.length; j++) {
						if (self.ths[j].getAttribute('data-ashlar-table-col') === e.detail.field) {
							colIdx = j;
							break;
						}
					}
				}
				self._sortCol = (direction === null || colIdx == null) ? -1 : colIdx;
				self._sortDir = direction;
				self._applyFilterAndSort();
				self._vStart = -1;
				self._vEnd = -1;
				self._render();
				dispatch(dom, 'ashlar-table:sorted', {
					column: colIdx,
					direction: e.detail.direction,
					matched: self._filteredData.length,
					total: self._data.length
				});
			};
			dom.addEventListener('ashlar-sort:change', this._onSort);

			this._onFilterChange = function (e) {
				// The filter dispatches a separate copy on its target (this root); a filter root inside this table (a popover in a <th>) also bubbles its own notification through here.
				if (e.target !== dom && e.target !== self.table) return;
				e.preventDefault();
				if (!e.detail) return;
				const key = e.detail.key;
				const values = e.detail.values || [];
				if (!key) return;
				if (parseRangeFilterKey(key)) {
					if (!self._rangeFilterWarned) {
						self._rangeFilterWarned = true;
						warn('[ashlar-table] Range filter "' + key + '" ignored: range filters need a data-store source (data-ashlar-table-source).', dom);
					}
					return;
				}

				if (values.length === 0) {
					delete self._columnFilters[key];
				} else {
					const lower = [];
					for (let i = 0; i < values.length; i++) {
						lower.push(values[i].toLowerCase());
					}
					self._columnFilters[key] = lower;
				}
				self._applyFilterAndSort();
				self._vStart = -1;
				self._vEnd = -1;
				self._render();
				self._updateFooter();
				dispatch(dom, 'ashlar-table:filter', {
					term: self._searchTerm,
					matched: self._filteredData.length,
					total: self._data.length
				});
			};
			dom.addEventListener('ashlar-filter:change', this._onFilterChange);
		}

	};

	AshlarTable.prototype._syncSource = function () {
		const source = this.dom.getAttribute('data-ashlar-table-source');
		if (source === this._boundSource) return;

		if (!this.isDataDriven) {
			this._authoredRows = this._data.map(function (row) { return row.el; }).filter(Boolean);
		}
		this._unbindSourceMode();
		this._disableVirtualScroll();
		this._boundSource = source;
		this.isDataDriven = source !== null;
		this._queryGen++;
		this._data = [];
		this._filteredData = [];
		this.selectedIds.clear();
		this._rowHeight = 0;
		this._vStart = -1;
		this._vEnd = -1;
		this.dom.classList.remove('ashlar-table--loading');
		this.dom.removeAttribute('aria-busy');
		setHidden(this._authoredVisibility, this._loadingIndicator, true);
		if (this.tbody) reorderChildren(this.tbody, this.isDataDriven ? [] : (this._authoredRows || []));
		this._bindSourceMode(!this.isDataDriven);
		if (!this.isDataDriven) {
			this._applyFilterAndSort();
			this._render();
			this._updateFooter();
			this._authoredRows = null;
		}
	};

	// ─── Parse rows into in-memory array ───────────────────────

	AshlarTable.prototype._parseRows = function () {
		const rows = this.tbody.rows;
		const ths = this.ths;
		this._data = [];

		if (rows.length > 0) this._rowHeight = rows[0].offsetHeight || 40;
		this._lockColumnWidths();

		for (let i = 0; i < rows.length; i++) {
			const tr = rows[i];
			const values = [];
			const rawTexts = [];
			const searchParts = [];

			for (let j = 0; j < tr.cells.length; j++) {
				const td = tr.cells[j];
				const text = td.textContent.trim();

				values[j] = readValue(td);
				rawTexts[j] = text.toLowerCase();

				if (!td.querySelector('[data-ashlar-table-row-action]')) {
					searchParts.push(text.toLowerCase());
				}
			}

			let record = null;
			if (this.isDataDriven) {
				record = {};
				const id = tr.getAttribute('data-ashlar-table-row-id');
				if (id != null) record.id = id;

				for (let j = 0; j < ths.length; j++) {
					const field = ths[j].getAttribute('data-ashlar-table-col');
					if (field) {
						const cellIndex = j;
						if (cellIndex < tr.cells.length) {
							const td = tr.cells[cellIndex];
							record[field] = readValue(td);
						}
					}
				}
			}

			const rowAttrs = {};
			for (let j = 0; j < tr.attributes.length; j++) {
				const attr = tr.attributes[j];
				if (attr.name.startsWith('data-') && !attr.name.startsWith('data-ashlar-')) {
					const key = attr.name.slice(5);
					if (key) rowAttrs[key] = attr.value.toLowerCase();
				}
			}

			const entry = {
				values: values,
				rawTexts: rawTexts,
				attrs: rowAttrs,
				searchText: searchParts.join(' '),
				id: this.isDataDriven && record ? record.id : undefined,
				...record,
				el: tr,
				html: tr.outerHTML
			};
			tr._ashlarRecord = entry;
			this._data.push(entry);
		}

		this._filteredData = this._data.slice();
		if (this._data.length > 0) {
			this._hasInitialSeed = true;
		}

		if (this.isDataDriven) {
			this._lastTotal = this._data.length;
			this._lastFiltered = this._data.length;
			this.totalCount = this._data.length;
			this.visibleCount = this._data.length;
			this._updateFooter();
		}

		this._render();

		dispatch(this.dom, 'ashlar-table:ready', {
			total: this._data.length
		});
	};

	// ─── Filter + Sort ─────────────────────────────────────────

	AshlarTable.prototype._applyFilterAndSort = function () {
		if (this.isDataDriven) {
			this._filteredData = this._data ? this._data.slice() : [];
			this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
			return;
		}

		const data = this._data || [];
		const term = this._searchTerm;
		const tokens = term ? term.split(/\s+/).filter(Boolean) : [];
		const filters = this._columnFilters || {};
		const filterKeys = Object.keys(filters);
		const hasFilters = filterKeys.length > 0;

		const colMap = {};
		if (hasFilters) {
			for (let k = 0; k < filterKeys.length; k++) {
				const key = filterKeys[k];
				let resolved = -1;
				for (let j = 0; j < this.ths.length; j++) {
					const th = this.ths[j];
					const colKey = th.getAttribute('data-ashlar-table-filter-col') ||
						th.getAttribute('data-ashlar-filter-col') ||
						th.getAttribute('data-ashlar-filter-key') ||
						th.getAttribute('data-ashlar-table-col');
					if (colKey === key) {
						resolved = j;
						break;
					}
				}
				colMap[key] = resolved;
			}
		}

		if (tokens.length === 0 && !hasFilters) {
			this._filteredData = data.slice();
		} else {
			this._filteredData = data.filter(function (row) {
				if (tokens.length > 0) {
					for (let t = 0; t < tokens.length; t++) {
						if (!row.searchText || row.searchText.indexOf(tokens[t]) === -1) return false;
					}
				}
				if (hasFilters) {
					for (let k = 0; k < filterKeys.length; k++) {
						const key = filterKeys[k];
						const activeVals = filters[key];
						if (!activeVals || activeVals.length === 0) continue;
						const colIdx = colMap[key];
						let matched = false;
						if (colIdx !== -1) {
							const rawText = row.rawTexts && row.rawTexts[colIdx] != null ? row.rawTexts[colIdx] : '';
							const valText = row.values && row.values[colIdx] != null ? String(row.values[colIdx]).toLowerCase() : '';
							if (activeVals.indexOf(rawText) !== -1 || activeVals.indexOf(valText) !== -1) {
								matched = true;
							}
						}
						if (!matched && row.attrs && row.attrs[key] !== undefined) {
							if (activeVals.indexOf(row.attrs[key]) !== -1) {
								matched = true;
							}
						}
						if (!matched) return false;
					}
				}
				return true;
			});
		}

		if (this._sortCol >= 0 && this._sortDir) {
			const col = this._sortCol;
			const multiplier = this._sortDir === 'desc' ? -1 : 1;
			const collator = _getCollator(this.dom);
			const sampleValues = this._filteredData.map(function (r) {
				return r.values ? r.values[col] : undefined;
			});
			const valueType = detectValueType(sampleValues);
			this._filteredData.sort(function (a, b) {
				const va = a.values ? a.values[col] : undefined;
				const vb = b.values ? b.values[col] : undefined;
				return compareValues(va, vb, valueType, collator) * multiplier;
			});
		}

		this.visibleCount = this._filteredData.length;
	};

	// ─── Column width locking ──────────────────────────────────

	// Rows swapped in and out while scrolling must not move the columns: an owned <colgroup> with one <col> per
	// column-header cell that has a box, plus inline fixed layout. An authored <colgroup> (an empty one too) or CSS
	// fixed layout opts out.
	AshlarTable.prototype._lockColumnWidths = function () {
		if (!this.table || !this.thead || this._colgroup) return;
		const existingColgroup = this.table.querySelector(':scope > colgroup');
		if (existingColgroup) {
			this._colgroup = existingColgroup;
			this._writeAuthoredCols();
			return;
		}
		if (!this._resizeMode && getComputedStyle(this.table).tableLayout === 'fixed') return;
		// No header cell has a box (card mode, hidden ancestor): don't lock 0px columns; retried on resize.
		const stored = this._storedWidths();
		const natural = this.ths.map(_offsetWidth);
		const lock = stored
			? storedColumnLock(stored, natural, this._resizeMode, this._columnLimits())
			: columnLock(natural, this.dom.clientWidth);
		if (!lock) return;

		const colgroup = document.createElement('colgroup');
		lock.cols.forEach(function (width) {
			const col = document.createElement('col');
			col.style.width = width;
			colgroup.appendChild(col);
		});
		this.table.insertBefore(colgroup, this.table.firstChild);
		this.table.style.tableLayout = 'fixed';
		if (lock.tableWidth) this.table.style.width = lock.tableWidth;
		this._colgroup = colgroup;
		// Read with the lock in place, so a host whose width follows the table does not take our own lock for a change.
		this._lockedFor = { width: this.dom.clientWidth, columns: lock.columns };
	};

	// Drops an owned lock; an authored <colgroup> stays.
	AshlarTable.prototype._unlockColumnWidths = function () {
		if (!this._lockedFor) return;
		this._colgroup.remove();
		this._colgroup = null;
		this._lockedFor = null;
		this.table.style.tableLayout = '';
		if (this._resizeMode) this.table.style.width = '';
	};

	// Once per virtual-scroll frame: when the host's width or the set of header cells with a box changed since the
	// owned lock was measured, measure the natural widths and lock again. One synchronous pass, so nothing is painted
	// in between. Returns true when it locked again.
	AshlarTable.prototype._relockColumnWidths = function () {
		if (!this._lockedFor || !isColumnLockStale(this._lockedFor, this.dom.clientWidth, this.ths.map(_offsetWidth))) return false;
		this._unlockColumnWidths();
		this._lockColumnWidths();
		return true;
	};

	// ─── Column resize ─────────────────────────────────────────

	// Per cell: author attributes, else the cell's own CSS min-width (it reserves room for its sort and filter
	// buttons), else the floor.
	AshlarTable.prototype._columnLimits = function () {
		return this.ths.map(function (th) {
			const css = parseFloat(getComputedStyle(th).minWidth) || 0;
			const min = attrFloat(th, 'data-ashlar-table-col-min', Math.max(RESIZE_MIN_WIDTH, css));
			return { min: min, max: Math.max(min, attrFloat(th, 'data-ashlar-table-col-max', Infinity)) };
		});
	};

	// The user's widths, or null: resize off, no attribute, or an invalid value (ignored, never rewritten).
	AshlarTable.prototype._storedWidths = function () {
		return this._resizeMode ? parseColumnWidths(this._widths, this.ths.length) : null;
	};

	// One <col> per cell is required in an authored colgroup, so the widths line up with the cells.
	AshlarTable.prototype._authoredColsMatch = function () {
		if (this._colgroup.children.length === this.ths.length) return true;
		warn('[ashlar-table] Column resize needs one <col> per column-header cell in the authored <colgroup>.', this._colgroup);
		return false;
	};

	// Writes the stored widths into an adopted authored <colgroup>.
	AshlarTable.prototype._writeAuthoredCols = function () {
		const stored = this._storedWidths();
		if (!stored || !this._authoredColsMatch()) return;
		const lock = storedColumnLock(stored, this.ths.map(function () { return 1; }), this._resizeMode, this._columnLimits());
		const cols = this._colgroup.children;
		lock.cols.forEach(function (width, i) { cols[i].style.width = width; });
		this.table.style.tableLayout = 'fixed';
		this.table.style.width = lock.tableWidth;
	};

	// The widths attribute changed (author, persist, a coordinator, or our own commit): apply it.
	AshlarTable.prototype._syncColumnWidths = function () {
		if (!this._resizeMode) return;
		this._unlockColumnWidths();
		if (this._colgroup) this._writeAuthoredCols();
		else if (this._storedWidths() || this._virtual || (!this.isDataDriven && this._data.length)) this._lockColumnWidths();
	};

	// The mode attribute changed, or first run: rebuild the handles and apply the widths.
	AshlarTable.prototype._syncResize = function () {
		this._disposeResizeHandles();
		const mode = this._resizeMode;
		if (!mode) {
			this._unlockColumnWidths();
			this.table.style.width = '';
			if (this._virtual || (!this.isDataDriven && this._data.length)) this._lockColumnWidths();
			return;
		}
		if (this._widths && !this._storedWidths()) {
			warn('[ashlar-table] Ignoring column widths "' + this._widths + '": expected ' + this.ths.length + ' positive numbers, comma-separated.', this.dom);
		}
		this._syncColumnWidths();
		const self = this;
		const limits = this._columnLimits();
		this.ths.forEach(function (th, i) {
			if (th.colSpan > 1 || limits[i].min >= limits[i].max) return;
			if (mode === 'adjacent' && i === self.ths.length - 1) return;
			const handle = document.createElement('span');
			handle.setAttribute('data-ashlar-table-col-resize', '');
			handle.setAttribute('role', 'separator');
			handle.setAttribute('aria-orientation', 'vertical');
			th.appendChild(handle);
			self._resizeHandles.push({
				el: handle,
				resize: createResize(handle, {
					onStart: function () { return self._startColumnDrag(i); },
					onResize: function (size) { self._moveColumnDrag(size); },
					onEnd: function (end) { self._endColumnDrag(end); }
				})
			});
		});
	};

	AshlarTable.prototype._disposeResizeHandles = function () {
		this._resizeHandles.forEach(function (h) { h.resize.destroy(); h.el.remove(); });
		this._resizeHandles = [];
		this._drag = null;
	};

	// pointerdown on a handle: lock if nothing locked yet (the rows as they are now), measure, derive the limits.
	AshlarTable.prototype._startColumnDrag = function (i) {
		this._lockColumnWidths();
		if (!this._colgroup) return false;
		if (!this._lockedFor && !this._authoredColsMatch()) return false;
		const limits = this._columnLimits();
		const start = this.ths.map(_offsetWidth);
		let j = -1;
		if (this._resizeMode === 'adjacent') {
			for (let k = i + 1; k < start.length && j === -1; k++) if (start[k] > 0) j = k;
			if (j === -1) return false;
		}
		const range = j === -1 ? limits[i] : adjacentLimits(start[i], start[j], limits[i], limits[j]);
		this._drag = { i: i, j: j, start: start, limits: limits, live: null };
		return { size: start[i], min: range.min, max: range.max };
	};

	AshlarTable.prototype._moveColumnDrag = function (size) {
		const d = this._drag;
		const live = d.start.slice();
		live[d.i] = size;
		if (d.j !== -1) live[d.j] = d.start[d.i] + d.start[d.j] - size;
		d.live = live;
		this._paintColumnWidths(live, d.start, d.limits);
	};

	// Live widths during a drag: only the <col>s and the table width change; the attribute waits for the end.
	AshlarTable.prototype._paintColumnWidths = function (widths, natural, limits) {
		const basis = this._lockedFor ? natural : this.ths.map(function () { return 1; });
		const lock = storedColumnLock(widths, basis, this._resizeMode, limits);
		const cols = this._colgroup.children;
		lock.cols.forEach(function (width, k) { if (cols[k].style.width !== width) cols[k].style.width = width; });
		this.table.style.width = lock.tableWidth;
	};

	AshlarTable.prototype._endColumnDrag = function (end) {
		const d = this._drag;
		this._drag = null;
		if (end.canceled) {
			this._paintColumnWidths(d.start, d.start, d.limits);
			return;
		}
		if (!d.live) return;
		const stored = this._storedWidths();
		// A cell without a box keeps its stored width, else its minimum, so its slot in the list stays meaningful.
		const widths = d.live.map(function (w, k) { return d.start[k] > 0 ? w : (stored ? stored[k] : d.limits[k].min); });
		const value = formatColumnWidths(widths);
		if (value !== this._widths) this.dom.setAttribute(WIDTHS_ATTR, value);
	};

	// ─── Render ────────────────────────────────────────────────

	AshlarTable.prototype._render = function () {
		if (!this.tbody) return;
		if (this._windowed) {
			this._renderWindowed();
			return;
		}

		if (this.isDataDriven) {
			const total = this._lastTotal;
			const filtered = this.visibleCount;

			if (total === 0) {
				this._disableVirtualScroll();
				if (!this.isLoaded) {
					this._showLoadingState();
					return;
				}
				this._showEmptyState();
				return;
			}

			if (this._filteredData.length === 0 || filtered === 0) {
				this._disableVirtualScroll();
				if (!this.isLoaded) {
					this._showLoadingState();
					return;
				}
				this._showEmptyState();
				return;
			}

			if (this._filteredData.length > VIRTUAL_THRESHOLD) {
				this._enableVirtualScroll();
				this._renderVirtual();
			} else {
				this._disableVirtualScroll();
				this._renderAll();
			}
		} else {
			const count = this._filteredData.length;

			if (count === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0)) {
				this._disableVirtualScroll();
				this._showEmptyState();
			} else if (count > VIRTUAL_THRESHOLD) {
				this._enableVirtualScroll();
				this._renderVirtual();
			} else {
				this._disableVirtualScroll();
				this._renderAll();
			}
		}
	};

	AshlarTable.prototype._renderAll = function () {
		this._rowPool = null;
		this._topSpacer = null;
		this._topTd = null;
		this._bottomSpacer = null;
		this._bottomTd = null;

		const self = this;
		const scrollFrom = (this.table && this.table.parentElement) || this.tbody;
		const data = this._filteredData;

		if ((this.isDataDriven && !this._hasInitialSeed) || (data.length > 0 && !data[0].html && !data[0].el)) {
			const rows = this._rowsFor(data);
			keepScrollPosition(scrollFrom, function () { reorderChildren(self.tbody, rows); });

			if (this._selectable) this._updateSelectAll();
		} else {
			const rows = [];
			for (let i = 0; i < data.length; i++) {
				const tr = data[i].el || _serverRow(data[i]);
				if (tr) {
					data[i].el = tr;
					tr._ashlarRecord = data[i];
					rows.push(tr);
				}
			}

			keepScrollPosition(scrollFrom, function () { reorderChildren(self.tbody, rows); });

			if (this._selectable) this._restoreSelection();
		}
	};

	// ─── Virtual scroll ────────────────────────────────────────

	AshlarTable.prototype._enableVirtualScroll = function () {
		if (this._virtual) return;
		this._virtual = true;
		this._vStart = -1;
		this._vEnd = -1;
		const self = this;

		if (!this._rowHeight) {
			if (this._windowed) {
				this._rowHeight = this._measureWindowedRow();
			} else if (this.tbody && this.tbody.rows.length > 0) {
				this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
			} else {
				let tempRow = null;
				if (this.isDataDriven && this._data.length > 0) {
					tempRow = this._buildRow(this._data[0]);
				}
				if (tempRow && this.tbody) {
					this.tbody.appendChild(tempRow);
					this._rowHeight = tempRow.offsetHeight || 40;
					tempRow.remove();
				}
			}
		}

		if (this.tbody && !this._windowed) {
			this._ensureSpacers(this.ths.length || 1);
		}

		// Overflow does not apply to the table and its sections, so the search starts above the table.
		this._scroll = createVirtualScroll({
			host: this.dom,
			body: this.tbody,
			from: this.table.parentElement,
			// onResize runs first in a frame whose width changed; a column hidden or shown by CSS needs no resize.
			onFrame: function () {
				if (self._relockColumnWidths()) self._vResized = true;
				self._windowed ? self._renderWindowed() : self._renderVirtual();
			},
			// A lock deferred while no header cell had a box happens here; onFrame measures a stale one again.
			onResize: function () {
				self._lockColumnWidths();
				self._vResized = true;
			}
		});
	};

	AshlarTable.prototype._disableVirtualScroll = function () {
		if (!this._virtual) return;
		this._virtual = false;

		this._scroll.destroy();
		this._scroll = null;
		this._vStart = -1;
		this._vEnd = -1;
		this._rowPool = null;
		this._topSpacer = null;
		this._topTd = null;
		this._bottomSpacer = null;
		this._bottomTd = null;
		// A data-driven table with every row in the DOM has no frame left to measure a lock again, unless the user's widths own the lock.
		if (this.isDataDriven && !this._storedWidths()) this._unlockColumnWidths();
	};

	// ─── Row Pool (Cheetah / Glide style DOM Recycling) ────────

	// Finds the bindings of a freshly cloned row, before anything is written to it. `base` is the attribute the
	// template carried, `last` what the binding wrote last (see applyTokens).
	AshlarTable.prototype._compileRowBindings = function (tr) {
		const cellAttrs = [];
		const hosts = Array.from(tr.querySelectorAll('[data-ashlar-table-cell-attr]'));
		if (tr.hasAttribute('data-ashlar-table-cell-attr')) hosts.push(tr);
		for (let i = 0; i < hosts.length; i++) {
			const pairs = hosts[i].getAttribute('data-ashlar-table-cell-attr').split(',');
			for (let j = 0; j < pairs.length; j++) {
				const parts = pairs[j].trim().split(':');
				if (parts.length !== 2) continue;
				const attr = parts[1].trim();
				if (isUnsafeAttrName(attr)) {
					warn('[ashlar-table] Refusing to bind unsafe attribute "' + attr + '" in data-ashlar-table-cell-attr', hosts[i]);
					continue;
				}
				const base = hosts[i].getAttribute(attr);
				cellAttrs.push({ el: hosts[i], field: parts[0].trim(), attr: attr, base: base, last: base });
			}
		}
		tr._ashlarBindings = { tokens: compileTokens(tr), cellAttrs: cellAttrs };
		return tr._ashlarBindings;
	};

	AshlarTable.prototype._hasRowTemplate = function () {
		const tplName = '[data-ashlar-template="' + this.name + '-row"]';
		return !!(this.dom.querySelector(tplName + ', template[data-ashlar-table-row]') || document.querySelector(tplName));
	};

	AshlarTable.prototype._cloneRow = function () {
		let clone = cloneTemplateScoped(this.dom, this.name + '-row', 'ashlar-table');
		if (!clone) {
			const genericTpl = this.dom.querySelector('template[data-ashlar-table-row]');
			if (genericTpl) {
				clone = document.importNode(genericTpl.content, true);
			}
		}
		const tr = clone ? (clone.querySelector('[data-ashlar-table-row]') || clone.firstElementChild) : null;
		if (tr) this._compileRowBindings(tr);
		return tr;
	};

	AshlarTable.prototype._createTemplateRow = function () {
		const tr = this._cloneRow();
		if (!tr && isDevMode(this.dom)) {
			warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom);
		}
		return tr;
	};

	AshlarTable.prototype._updateRow = function (tr, record) {
		if (!record) return;
		if (!tr._ashlarBindings) this._compileRowBindings(tr);
		this._bindRow(tr, record);
	};

	// Makes a row show a record, for a new row and for a reused one alike: what it ends up as does not depend on
	// what it showed before. Every binding is written only when its value differs from the last one written.
	AshlarTable.prototype._bindRow = function (tr, record) {
		tr._ashlarRecord = record;

		const b = tr._ashlarBindings;
		if (b) {
			applyTokens(b.tokens, record);
			for (let i = 0; i < b.cellAttrs.length; i++) {
				const c = b.cellAttrs[i];
				const value = record[c.field];
				const next = value == null ? c.base : String(value);
				if (isUrlAttr(c.attr) && next !== null && !isSafeUrl(next, c.attr)) {
					if (c.last !== UNSAFE_URL_SENTINEL) {
						warn('[ashlar-table] Refusing unsafe URL for "' + c.attr + '" in data-ashlar-table-cell-attr', c.el);
					}
					c.last = UNSAFE_URL_SENTINEL;
					if (c.el.hasAttribute(c.attr)) c.el.removeAttribute(c.attr);
					continue;
				}
				if (next === c.last) continue;
				c.last = next;
				_setAttr(c.el, c.attr, next);
			}
			if (b.tokens.texts.length === 0 && b.tokens.attrs.length === 0) {
				b.columns ??= this.ths.flatMap(function (th, index) {
					const field = th.getAttribute('data-ashlar-table-col');
					const cell = tr.cells[index];
					return field && cell ? [{ field, cell, initial: Array.from(cell.childNodes, function (n) { return n.cloneNode(true); }), last: null }] : [];
				});
				for (const column of b.columns) {
					const value = record[column.field];
					const next = value == null ? null : String(value);
					if (next === column.last) continue;
					column.last = next;
					if (next !== null) {
						column.cell.textContent = next;
					} else {
						column.cell.replaceChildren(...column.initial.map(function (n) { return n.cloneNode(true); }));
					}
				}
			}
		}

		const rowId = record.id == null ? null : String(record.id);
		_setAttr(tr, 'data-ashlar-table-row-id', rowId);

		if (this._selectable) {
			const isSelected = rowId !== null && this.selectedIds.has(rowId);
			tr.classList.toggle('ashlar-row-selected', isSelected);
			const rowCb = tr.querySelector('[data-ashlar-table-row-select]');
			if (rowCb && rowCb.checked !== isSelected) rowCb.checked = isSelected;
		}
	};

	// The spacers persist while the table is virtual or windowed; _disableVirtualScroll and the state renders drop them.
	AshlarTable.prototype._ensureSpacers = function (colSpan) {
		if (this._topSpacer) {
			if (this._topTd.getAttribute('colspan') !== String(colSpan)) {
				this._topTd.setAttribute('colspan', colSpan);
				this._bottomTd.setAttribute('colspan', colSpan);
			}
			return;
		}
		this._topSpacer = _spacerRow(colSpan);
		this._topTd = this._topSpacer.firstChild;
		this._bottomSpacer = _spacerRow(colSpan);
		this._bottomTd = this._bottomSpacer.firstChild;
		this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild);
		this.tbody.appendChild(this._bottomSpacer);
	};

	AshlarTable.prototype._setSpacers = function (top, bottom) {
		this._topTd.style.height = top > 0 ? top + 'px' : '0px';
		this._topSpacer.style.display = top > 0 ? '' : 'none';
		this._bottomTd.style.height = bottom > 0 ? bottom + 'px' : '0px';
		this._bottomSpacer.style.display = bottom > 0 ? '' : 'none';
	};

	// Scrolling only: the pool grows until it covers the window.
	AshlarTable.prototype._growPool = function (requiredCount) {
		while (this._rowPool.length < requiredCount) {
			const tr = this._createTemplateRow();
			if (!tr) break;
			this._rowPool.push(tr);
			this.tbody.insertBefore(tr, this._bottomSpacer);
		}
	};

	// A data change: pool slot k shows data[start + k]. A row that already shows that record (same id) keeps
	// its slot; the other slots take the rows left over, in document order, or a new row.
	AshlarTable.prototype._assignPool = function (data, start, needed) {
		const count = Math.min(needed, data.length - start);
		const rows = _boundRows(this.tbody);
		const byId = _rowsById(rows);
		const keys = [];
		const slots = [];
		const used = new Set();
		for (let k = 0; k < count; k++) {
			const key = _rowKey(data[start + k]);
			keys.push(key);
			const tr = byId.take(key);
			if (tr) used.add(tr);
			slots.push(tr);
		}
		warnDuplicateKeys('ashlar-table', this.name, keys, this.tbody);

		const spare = rows.filter(function (tr) { return !used.has(tr); });
		let next = 0;
		const pool = [];
		for (let k = 0; k < count; k++) {
			const tr = slots[k] || spare[next++] || this._createTemplateRow();
			if (!tr) break;
			pool.push(tr);
		}
		this._rowPool = pool;
		reorderChildren(this.tbody, [this._topSpacer].concat(pool, [this._bottomSpacer]));
	};

	// Rows the server wrote: each record owns its authored <tr> element, so nothing is recycled across records.
	AshlarTable.prototype._showServerRows = function (records) {
		const shown = new Map(this._rowPool.map(function (tr) { return [tr._ashlarRecord, tr]; }));
		this._rowPool = records.map(function (record) {
			const tr = record.el || shown.get(record) || _serverRow(record);
			if (tr) {
				record.el = tr;
				tr._ashlarRecord = record;
			}
			return tr;
		}).filter(Boolean);
		reorderChildren(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
	};

	// Pool slot k shows record (window start + k). When the window moves by `shift`
	// rows, rotate the pool the same way (rows leaving at one end move to the other),
	// so the rows still inside the window keep their records and only the moved rows
	// need a new one. A jump of a whole pool or more has nothing to keep.
	AshlarTable.prototype._shiftRowPool = function (shift) {
		const pool = this._rowPool;
		const n = Math.abs(shift);
		if (n === 0 || n >= pool.length) return;
		if (shift > 0) {
			const moved = pool.splice(0, n);
			for (let i = 0; i < n; i++) this.tbody.insertBefore(moved[i], this._bottomSpacer);
			pool.push(...moved);
		} else {
			const moved = pool.splice(pool.length - n, n);
			const first = pool[0];
			for (let i = 0; i < n; i++) this.tbody.insertBefore(moved[i], first);
			pool.unshift(...moved);
		}
	};

	AshlarTable.prototype._renderVirtual = function () {
		const data = this._filteredData;
		const total = data.length;
		if (!this._rowHeight || !total) return;

		const metrics = this._scroll.metrics();

		// After a resize a media query may have restyled rows (e.g. stacked cards):
		// re-measure the rendered block's pitch (read before any write) and keep the
		// record that was at the viewport top in place.
		let target = metrics.offset;
		if (this._vResized) {
			this._vResized = false;
			const n = this._vEnd - this._vStart;
			const last = this._rowPool && this._rowPool[n - 1];
			const pitch = last ? (last.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / n : 0;
			if (pitch && pitch !== this._rowHeight) {
				this._rowHeight = pitch;
				this._vStart = -1;
				if (this._vTop > 0) target = this._vTop * pitch;
			}
		}
		const rowH = this._rowHeight;
		this._vTop = target / rowH;

		const vw = calculateVirtualWindow(target, metrics.height, rowH, total);
		const startRow = vw.start;
		const endRow = vw.end;

		if (startRow === this._vStart && endRow === this._vEnd) return;
		// Every data, filter, sort or pitch change resets _vStart to -1 before rendering;
		// a set _vStart means only the scroll position moved since the last render.
		const prevStart = this._vStart;
		const scrolled = prevStart >= 0;
		this._vStart = startRow;
		this._vEnd = endRow;

		const colSpan = this.ths.length || 1;
		const neededRows = endRow - startRow;

		this._ensureSpacers(colSpan);
		if (!this._rowPool) this._rowPool = [];
		// Until a delivery replaces them, the records are the rows the server wrote.
		const serverRows = this._hasInitialSeed;
		const htmlRows = !serverRows && !this._hasRowTemplate();
		if (serverRows) {
			this._showServerRows(data.slice(startRow, endRow));
			this._setSpacers(vw.topPadding, vw.bottomPadding);
		} else if (htmlRows) {
			this._setSpacers(vw.topPadding, vw.bottomPadding);
			this._rowPool = this._rowsFor(data.slice(startRow, endRow), colSpan);
			reorderChildren(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
		} else {
			if (scrolled) {
				this._growPool(neededRows);
				this._shiftRowPool(startRow - prevStart);
			} else {
				this._assignPool(data, startRow, neededRows);
			}
			this._setSpacers(vw.topPadding, vw.bottomPadding);

			for (let k = 0; k < this._rowPool.length; k++) {
				const rowEl = this._rowPool[k];
				const dataIndex = startRow + k;
				if (k < neededRows && dataIndex < total) {
					if (rowEl.style.display) rowEl.style.display = '';
					const rec = data[dataIndex];
					// After the shift a row still inside the window already shows its record.
					if (scrolled && rowEl._ashlarRecord === rec) continue;
					this._updateRow(rowEl, rec);
				} else if (rowEl.style.display !== 'none') {
					rowEl.style.display = 'none';
				}
			}
		}

		// First rows on screen: lock the column widths (no-op once locked).
		this._lockColumnWidths();

		if (this._selectable) {
			if (serverRows) this._restoreSelection();
			else this._updateSelectAll();
		}

		if (target !== metrics.offset) this._scroll.scrollBy(target - metrics.offset);
	};



	// ─── Loading state ──────────────────────────────────────────

	AshlarTable.prototype._showLoadingState = function () {
		this._rowPool = null;
		this._topSpacer = null;
		this._topTd = null;
		this._bottomSpacer = null;
		this._bottomTd = null;
		const colSpan = this.ths.length || 1;
		let loadingEl = null;

		let clone = cloneTemplateScoped(this.dom, this.name + '-loading', 'ashlar-table')
			|| cloneTemplateScoped(this.dom, 'table-loading', 'ashlar-table');

		if (!clone) {
			const genericTpl = this.dom.querySelector('template[data-ashlar-table-loading]');
			if (genericTpl) {
				clone = document.importNode(genericTpl.content, true);
			}
		}

		if (clone) {
			if (clone.tagName === 'TR') {
				loadingEl = clone;
			} else {
				const td = document.createElement('td');
				td.setAttribute('colspan', String(colSpan));
				td.appendChild(clone);
				const tr = document.createElement('tr');
				tr.appendChild(td);
				loadingEl = tr;
			}
		}

		if (loadingEl) {
			loadingEl.setAttribute('data-ashlar-table-empty', '');
			this.tbody.replaceChildren(loadingEl);
		} else {
			this.tbody.replaceChildren();
		}
	};

	// ─── Empty state ───────────────────────────────────────────

	AshlarTable.prototype._showEmptyState = function () {
		this._rowPool = null;
		this._topSpacer = null;
		this._topTd = null;
		this._bottomSpacer = null;
		this._bottomTd = null;
		const colSpan = this.ths.length || 1;
		let emptyEl = null;
		let clone = null;

		if (this.isDataDriven) {
			const total = this._lastTotal != null ? this._lastTotal : this._data.length;
			const filtered = this.visibleCount;
			// The source owns the query (docs/architecture/shared-query.md), so the view
			// cannot read a search term off itself — it only knows the source narrowed
			// to zero while still holding records.
			const isFiltered = filtered === 0 && total > 0;

			const templateName = isFiltered ? (this.name + '-empty-filtered') : (this.name + '-empty');
			clone = cloneTemplateScoped(this.dom, templateName, 'ashlar-table')
				|| cloneTemplateScoped(this.dom, isFiltered ? 'table-empty-filtered' : 'table-empty', 'ashlar-table');

			if (!clone) {
				const genericTpl = this.dom.querySelector('template[data-ashlar-table-empty]');
				if (genericTpl) {
					const whenVal = isFiltered ? 'search' : 'initial';
					const subEl = genericTpl.content.querySelector('[data-ashlar-table-empty-when="' + whenVal + '"]')
						|| genericTpl.content.firstElementChild;
					if (subEl) {
						clone = document.importNode(subEl, true);
					}
				}
			}
		} else {
			clone = cloneTemplateScoped(this.dom, this.name + '-empty', 'ashlar-table')
				|| cloneTemplateScoped(this.dom, 'table-empty', 'ashlar-table');
			if (!clone) {
				const genericTpl = this.dom.querySelector('template[data-ashlar-table-empty]');
				if (genericTpl) {
					clone = document.importNode(genericTpl.content, true);
				}
			}
		}

		if (clone) {
			if (clone.tagName === 'TR') {
				emptyEl = clone;
			} else {
				const td = document.createElement('td');
				td.setAttribute('colspan', String(colSpan));
				td.appendChild(clone);
				const tr = document.createElement('tr');
				tr.appendChild(td);
				emptyEl = tr;
			}
		}

		if (emptyEl) {
			emptyEl.setAttribute('data-ashlar-table-empty', '');
			this.tbody.replaceChildren(emptyEl);
		} else {
			this.tbody.replaceChildren();
		}

		dispatch(this.dom, 'ashlar-table:empty', {
			term: this.isDataDriven ? this._resultSearch : this._searchTerm,
			total: this.isDataDriven ? (this._lastTotal != null ? this._lastTotal : this._data.length) : this._data.length
		});
	};

	// ─── Templating / Row helpers ──────────────────────────────

	AshlarTable.prototype._markHtmlRow = function (tr, record) {
		tr._ashlarRecord = record;
		if (record.id != null) {
			_setAttr(tr, 'data-ashlar-table-row-id', String(record.id));
		}
		if (this._selectable) {
			const rowId = tr.getAttribute('data-ashlar-table-row-id');
			const isSelected = rowId !== null && this.selectedIds.has(rowId);
			tr.classList.toggle('ashlar-row-selected', isSelected);
			const rowCb = tr.querySelector('[data-ashlar-table-row-select]');
			if (rowCb && rowCb.checked !== isSelected) rowCb.checked = isSelected;
		}
	};

	AshlarTable.prototype._buildRow = function (record) {
		if (this._hasRowTemplate()) {
			const tr = this._cloneRow();
			if (tr) {
				this._bindRow(tr, record);
				return tr;
			}
		}
		if (record && record.html) {
			const htmlTr = _serverRow(record);
			if (htmlTr) {
				htmlTr._ashlarHtml = record.html;
				htmlTr._ashlarHtmlKey = htmlRecordKey(record, 'data-ashlar-table-row-id');
				this._markHtmlRow(htmlTr, record);
			}
			return htmlTr;
		}
		if (isDevMode(this.dom)) {
			warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom);
		}
		return null;
	};

	// Rows for the records, in order. Template rows match by id and update in place; HTML rows (record.html
	// without a template) reuse their DOM node when their key and html string match; null is an unloaded slot.
	AshlarTable.prototype._rowsFor = function (records, colSpan) {
		const hasTemplate = this._hasRowTemplate();
		const byId = hasTemplate ? _rowsById(_boundRows(this.tbody)) : null;
		const htmlPool = hasTemplate ? null : _htmlRows(this.tbody);
		const keys = [];
		const rows = [];
		let warnedMissing = false;
		for (let i = 0; i < records.length; i++) {
			const record = records[i];
			if (record === null) {
				rows.push(this._buildPlaceholderRow(colSpan));
				continue;
			}
			if (hasTemplate) {
				const key = _rowKey(record);
				keys.push(key);
				let tr = byId.take(key);
				if (tr) this._bindRow(tr, record);
				else tr = this._buildRow(record);
				if (tr) rows.push(tr);
			} else if (record && record.html) {
				const key = htmlRecordKey(record, 'data-ashlar-table-row-id');
				keys.push(key);
				let tr = null;
				if (key !== null) {
					const candidate = htmlPool.keyed.take(key);
					if (candidate && candidate._ashlarHtml === record.html) tr = candidate;
				} else {
					const candidate = htmlPool.unkeyed.get(record);
					if (candidate && candidate._ashlarHtml === record.html) {
						htmlPool.unkeyed.delete(record);
						tr = candidate;
					}
				}
				if (!tr) {
					tr = _serverRow(record);
					if (tr) {
						tr._ashlarHtml = record.html;
						tr._ashlarHtmlKey = key;
					}
				}
				if (tr) {
					this._markHtmlRow(tr, record);
					rows.push(tr);
				}
			} else if (!warnedMissing) {
				warnedMissing = true;
				if (isDevMode(this.dom)) {
					warn(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom);
				}
			}
		}
		warnDuplicateKeys('ashlar-table', this.name, keys, this.tbody);
		return rows;
	};

	AshlarTable.prototype._requestData = function () {
		if (this._windowed) {
			this.dom.classList.add('ashlar-table--loading');
			this.dom.setAttribute('aria-busy', 'true');
			this._cache.invalidate({
				sort: this.currentSort,
				filters: this.currentFilters,
				search: this.currentSearch
			});
			return;
		}
		requestData(this, 'ashlar-table:request-data', 'table');
	};

	// ─── Windowed mode ─────────────────────────────────────────

	AshlarTable.prototype._enterWindowedMode = function () {
		const self = this;
		const dom = this.dom;

		this._onCacheChange = function () {
			if (self._cache !== cache || dom.getAttribute('data-ashlar-table-source') !== self._boundSource) return;
			self.totalCount = self._cache.grandTotal;
			self.visibleCount = self._cache.logicalTotal;
			self._lastTotal = self._cache.grandTotal;
			self.isLoaded = true;
			self._initialLoaded = true;
			self._vStart = -1;
			self._vEnd = -1;
			self._render();
			self._updateFooter();
			dispatch(dom, 'ashlar-table:rendered', {
				table: self.name,
				total: self.totalCount,
				visible: self.visibleCount
			});
		};
		this._renderBatch = createBatcher(this._onCacheChange);

		const cache = this._cache = createWindowCache({
			queryGen: this._queryGen,
			windowSize: this._windowSize,
			pageSize: this._windowPage,
			threshold: this._windowThreshold,
			fetchDebounce: FETCH_DEBOUNCE,
			requestPage: function (query, offset, limit) {
				if (dom.getAttribute('data-ashlar-table-source') !== self._boundSource) return;
				dispatch(dom, 'ashlar-table:request-data', {
					table: self.name,
					sort: query.sort,
					filters: query.filters,
					search: query.search,
					offset: offset,
					limit: limit,
					queryGen: self._cache.queryGen
				});
			},
			onChange: this._renderBatch
		});

		this._windowed = true;

		// Select-all would cover resident rows only.
		if (this._selectAllCheckbox) setHidden(this._authoredVisibility, this._selectAllCheckbox, true);
	};

	AshlarTable.prototype._kickWindowInitial = function () {
		if (this._data.length > 0) {
			// Seeded from resident rows: page 0 is already here and the grand total is declared in
			// markup. No queryGen on the seed, so it is never dropped as stale.
			const seedTotal = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
			this._cache.ingest({ data: this._data, offset: 0, total: seedTotal, filtered: seedTotal });
		} else {
			this._cache.requestInitial({
				sort: this.currentSort,
				filters: this.currentFilters,
				search: this.currentSearch
			});
		}
	};

	AshlarTable.prototype._teardownWindow = function () {
		this._disableVirtualScroll();
		if (this._cache) {
			this._queryGen = this._cache.queryGen;
			this._cache.destroy();
		}
		this._cache = null;
		this._windowed = false;
		this._renderBatch = null;
		this._onCacheChange = null;
		if (this._selectAllCheckbox) restoreHidden(this._authoredVisibility, this._selectAllCheckbox);
	};

	AshlarTable.prototype._exitWindowedMode = function () {
		this._teardownWindow();
		this._data = [];
		this._filteredData = [];
		this._lastTotal = 0;
		this._lastFiltered = 0;
		this.isLoaded = false;
		this._vStart = -1;
		this._vEnd = -1;
		// Non-windowed now: full request-data, no offset/limit.
		this._requestData();
	};

	AshlarTable.prototype._measureWindowedRow = function () {
		const sample = this._cache.peek();
		const tr = sample ? this._buildRow(sample) : null;
		if (!tr || !this.tbody) return 0;
		this.tbody.appendChild(tr);
		const height = tr.offsetHeight || 40;
		tr.remove();
		return height;
	};

	AshlarTable.prototype._buildPlaceholderRow = function (colSpan) {
		const tr = document.createElement('tr');
		tr.className = 'ashlar-table__placeholder';
		tr.setAttribute('aria-hidden', 'true');
		tr.style.height = this._rowHeight + 'px';
		const td = document.createElement('td');
		td.setAttribute('colspan', colSpan);
		tr.appendChild(td);
		return tr;
	};

	AshlarTable.prototype._renderWindowed = function () {
		const cache = this._cache;
		if (this.isLoaded && cache.logicalTotal === 0) {
			this._disableVirtualScroll();
			this._showEmptyState();
			return;
		}
		if (!this._virtual) this._enableVirtualScroll();

		// A media query may have restyled rows on resize (e.g. stacked cards): re-measure the pitch.
		if (this._vResized) {
			this._vResized = false;
			const measured = this._measureWindowedRow();
			if (measured && measured !== this._rowHeight) {
				this._rowHeight = measured;
				this._vStart = -1;
			}
		}

		const total = cache.logicalTotal;
		if (!this._rowHeight || !total) return;

		const metrics = this._scroll.metrics();
		const vw = calculateVirtualWindow(metrics.offset, metrics.height, this._rowHeight, total);
		if (vw.start === this._vStart && vw.end === this._vEnd) return;
		this._vStart = vw.start;
		this._vEnd = vw.end;

		const colSpan = this.ths.length || 1;
		const records = [];
		for (let i = vw.start; i < vw.end; i++) records.push(cache.has(i) ? cache.get(i) : null);
		this._ensureSpacers(colSpan);
		this._setSpacers(vw.topPadding, vw.bottomPadding);
		reorderChildren(this.tbody, [this._topSpacer].concat(this._rowsFor(records, colSpan), [this._bottomSpacer]));

		// First data on screen: lock column widths once (no-op after the first success).
		this._lockColumnWidths();

		cache.ensure(vw.start, vw.end);
	};

	// ─── Selection Helpers ─────────────────────────────────────

	AshlarTable.prototype._updateSelectAll = function () {
		if (!this._selectAllCheckbox || !this.tbody) return;
		const rows = this.tbody.querySelectorAll('[data-ashlar-table-row]');
		const ids = [];
		for (let i = 0; i < rows.length; i++) {
			const id = rows[i].getAttribute('data-ashlar-table-row-id');
			if (id != null) ids.push(id);
		}
		const state = calculateSelectionState(ids, this.selectedIds);
		this._selectAllCheckbox.checked = state.isAllSelected;
		this._selectAllCheckbox.indeterminate = state.isIndeterminate;
	};

	// SSR re-render replays cached row HTML — reapply live selection state.
	AshlarTable.prototype._restoreSelection = function () {
		if (!this.tbody) return;
		const rows = this.tbody.querySelectorAll('[data-ashlar-table-row]');
		for (let i = 0; i < rows.length; i++) {
			const id = rows[i].getAttribute('data-ashlar-table-row-id');
			const selected = id != null && this.selectedIds.has(id);
			rows[i].classList.toggle('ashlar-row-selected', selected);
			const cb = rows[i].querySelector('[data-ashlar-table-row-select]');
			if (cb) cb.checked = selected;
		}
		this._updateSelectAll();
	};

	Object.defineProperty(AshlarTable.prototype, 'selectedCount', {
		get: function () { return this.selectedIds.size; },
		set: function () { /* computed from selectedIds */ }
	});

	AshlarTable.prototype._enableSelection = function () {
		if (this._selectableActive) return;
		this._selectableActive = true;

		const self = this;
		this._onSelectionChange = function (e) {
			const checkbox = e.target.closest('[data-ashlar-table-row-select]');
			if (!checkbox) return;
			const tr = checkbox.closest('[data-ashlar-table-row]');
			if (!tr) return;
			const id = tr.getAttribute('data-ashlar-table-row-id');
			if (id == null) {
				checkbox.checked = false;
				return;
			}

			self.selectedIds = toggleRowSelection(self.selectedIds, id, checkbox.checked);
			tr.classList.toggle('ashlar-row-selected', checkbox.checked);

			self.selectedCount = self.selectedIds.size;
			self._updateSelectAll();
			self._updateFooter();

			dispatch(self.dom, 'ashlar-table:select', {
				table: self.name,
				selectedIds: self.selectedIds,
				count: self.selectedCount
			});
		};
		if (this.tbody) this.tbody.addEventListener('change', this._onSelectionChange);

		this._createdSelectAll = false;
		this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]')
			|| this.dom.querySelector('[data-ashlar-table-col-select]');
		if (this._selectAllCheckbox && this._selectAllCheckbox.tagName === 'TH') {
			const cb = document.createElement('input');
			cb.type = 'checkbox';
			const dictEl = self.dom.querySelector('[data-ashlar-table-dict="select-all"]');
			const label = self.dom.getAttribute('data-ashlar-table-select-all-label') || (dictEl ? dictEl.textContent.trim() : null) || 'Select all';
			cb.setAttribute('aria-label', label);
			this._selectAllCheckbox.appendChild(cb);
			this._selectAllCheckbox = cb;
			this._createdSelectAll = true;
		}

		if (this._selectAllCheckbox) {
			this._authoredSelectAll = {
				checked: this._selectAllCheckbox.checked,
				indeterminate: this._selectAllCheckbox.indeterminate
			};
			this._onSelectAll = function () {
				const checked = self._selectAllCheckbox.checked;
				const rows = self.tbody ? self.tbody.querySelectorAll('[data-ashlar-table-row]') : [];
				const ids = [];

				for (let i = 0; i < rows.length; i++) {
					const id = rows[i].getAttribute('data-ashlar-table-row-id');
					const rowCb = rows[i].querySelector('[data-ashlar-table-row-select]');
					if (id == null) continue;
					ids.push(id);
					rows[i].classList.toggle('ashlar-row-selected', checked);
					if (rowCb) rowCb.checked = checked;
				}

				self.selectedIds = toggleSelectAll(self.selectedIds, ids, checked);
				self.selectedCount = self.selectedIds.size;
				dispatch(self.dom, 'ashlar-table:select-all', {
					table: self.name,
					selected: checked
				});
				dispatch(self.dom, 'ashlar-table:select', {
					table: self.name,
					selectedIds: self.selectedIds,
					count: self.selectedCount
				});
				self._updateFooter();
			};
			this._selectAllCheckbox.addEventListener('change', this._onSelectAll);
			if (this._windowed) setHidden(this._authoredVisibility, this._selectAllCheckbox, true);
		}

		if (this.tbody) {
			const rows = this.tbody.querySelectorAll('[data-ashlar-table-row]');
			for (let i = 0; i < rows.length; i++) {
				const cb = rows[i].querySelector('[data-ashlar-table-row-select]');
				const id = rows[i].getAttribute('data-ashlar-table-row-id');
				if (cb && cb.checked && id != null) {
					self.selectedIds = toggleRowSelection(self.selectedIds, id, true);
					rows[i].classList.add('ashlar-row-selected');
				}
			}
			this.selectedCount = this.selectedIds.size;
			if (this.selectedCount > 0) this._updateSelectAll();
		}
	};

	AshlarTable.prototype._disableSelection = function () {
		if (!this._selectableActive) return;
		this._selectableActive = false;

		if (this.tbody && this._onSelectionChange) {
			this.tbody.removeEventListener('change', this._onSelectionChange);
		}
		if (this._selectAllCheckbox) {
			if (this._onSelectAll) this._selectAllCheckbox.removeEventListener('change', this._onSelectAll);
			if (this._authoredSelectAll) Object.assign(this._selectAllCheckbox, this._authoredSelectAll);
			restoreHidden(this._authoredVisibility, this._selectAllCheckbox);
			if (this._createdSelectAll) {
				this._selectAllCheckbox.remove();
				this._createdSelectAll = false;
			}
			this._selectAllCheckbox = null;
		}

		this.selectedIds = toggleSelectAll(this.selectedIds, Array.from(this.selectedIds), false);
		this.selectedCount = 0;

		if (this.tbody) {
			const rows = this.tbody.querySelectorAll('[data-ashlar-table-row]');
			for (let i = 0; i < rows.length; i++) {
				rows[i].classList.remove('ashlar-row-selected');
				const cb = rows[i].querySelector('[data-ashlar-table-row-select]');
				if (cb) cb.checked = false;
			}
		}
		for (let i = 0; i < this._data.length; i++) {
			const tr = this._data[i] && this._data[i].el;
			if (tr) {
				tr.classList.remove('ashlar-row-selected');
				const cb = tr.querySelector('[data-ashlar-table-row-select]');
				if (cb) cb.checked = false;
			}
		}

		this._updateFooter();
	};

	// ─── Footer Helpers ────────────────────────────────────────

	AshlarTable.prototype._updateFooter = function () {
		let total = 0;
		let filtered = 0;

		if (this.isDataDriven) {
			total = this._lastTotal != null ? this._lastTotal : this._data.length;
			filtered = this.visibleCount;
		} else {
			total = this._data.length;
			filtered = this._filteredData.length;
		}

		const isFiltered = filtered < total;

		if (this._totalSpan) {
			_setNumberValue(this._totalSpan, total);
		}

		if (this._filteredSpan) {
			_setNumberValue(this._filteredSpan, isFiltered ? filtered : null);
		}

		if (this._filteredWrap) {
			setHidden(this._authoredVisibility, this._filteredWrap, !isFiltered);
		}

		if (this._selectedSpan) {
			const count = this.selectedIds ? this.selectedIds.size : 0;
			_setNumberValue(this._selectedSpan, count > 0 ? count : null);
			if (this._selectedWrap) {
				setHidden(this._authoredVisibility, this._selectedWrap, count === 0);
			}
		}
	};



	// ─── Destroy ───────────────────────────────────────────────

	AshlarTable.prototype._unbindSourceMode = function () {
		clearTimeout(this._initialRequestTimer);
		if (this.isDataDriven) {
			if (this._windowed) this._teardownWindow();
			this.dom.removeEventListener('ashlar-table:set-data', this._onSetData);
			this.dom.removeEventListener('ashlar-table:set-loading', this._onSetLoading);
			this.dom.removeEventListener('ashlar-table:request-revalidate', this._onRequestRevalidate);
			this.dom.removeEventListener('ashlar-table:page-failed', this._onPageFailed);
			this.dom.removeEventListener('ashlar-table:request-invalidate', this._onRequestInvalidate);
			this.dom.removeEventListener('ashlar-sort:change', this._onSort);
			if (this.tbody) {
				this.tbody.removeEventListener('click', this._onRowClick);
				this.tbody.removeEventListener('click', this._onRowAction);
			}
		} else {
			if (this._emptyTbodyObserver) {
				this._emptyTbodyObserver.disconnect();
				this._emptyTbodyObserver = null;
			}
			this.dom.removeEventListener('ashlar-sort:change', this._onSort);
			this.dom.removeEventListener('ashlar-filter:change', this._onFilterChange);
		}
	};

	AshlarTable.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		const serverWindow = this._virtual && !this.isDataDriven;
		this._disableVirtualScroll();
		// Only the rows near the visible area are in the DOM; nobody else can bring back the others.
		if (serverWindow) this._renderAll();

		this.dom.removeEventListener('ashlar-table:set-search', this._onSetSearch);
		this.dom.removeEventListener('ashlar-search:change', this._onSearchChange);
		this.dom.removeEventListener('ashlar-table:request-clear-filters', this._onRequestClearFilters);
		this.dom.removeEventListener('ashlar-table:request-clear-selection', this._onRequestClearSelection);

		this._unbindSourceMode();

		if (this._onSelectionChange && this.tbody) this.tbody.removeEventListener('change', this._onSelectionChange);
		if (this._selectAllCheckbox && this._onSelectAll) {
			this._selectAllCheckbox.removeEventListener('change', this._onSelectAll);
			Object.assign(this._selectAllCheckbox, this._authoredSelectAll);
			if (this._createdSelectAll) this._selectAllCheckbox.remove();
		}

		this._disposeResizeHandles();
		this._unlockColumnWidths();
		this._colgroup = null;
		if (this._resizeMode) this.table.style.width = '';
		if (this._windowed) this._teardownWindow();
		this.dom.classList.remove('ashlar-table--loading');
		this.dom.removeAttribute('aria-busy');
		this._loadingIndicator = null;
		for (const el of Array.from(this._authoredVisibility.keys())) restoreHidden(this._authoredVisibility, el);
		this._data = [];
		this._filteredData = [];
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarTable, 'ashlar-table', {
		attributes: ATTRIBUTES,
		persist: { attr: WIDTHS_ATTR, hashActive: null }
	});
})();
