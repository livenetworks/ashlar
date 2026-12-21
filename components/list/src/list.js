import { cloneTemplateScoped, dispatch, requestData, staleDelivery, fill, registerComponent, readValue, setHidden, restoreHidden, createWindowCache, createBatcher, getLocale, detectValueType, compareValues, attrBool, attrStr, defineAttrs, attrSpec, compileTokens, applyTokens, reorderChildren, warnDuplicateKeys, createKeyPool, htmlRecordKey, createVirtualScroll, calculateVirtualWindow, keepScrollPosition, VIRTUAL_THRESHOLD, BUFFER_ROWS, parseRangeFilterKey, warn } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-list';
	const DOM_ATTRIBUTE = 'ashlarList';
	const EMPTY_TEMPLATE = 'data-ashlar-list-empty';
	const WINDOW_DEFAULT = 1000;
	const WINDOW_PAGE = 200;
	const FETCH_DEBOUNCE = 120;

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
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
		if (!inst || !inst.isDataDriven || el.getAttribute('data-ashlar-list-source') !== inst._boundSource) return;
		const present = el.hasAttribute('data-ashlar-list-window');
		if (present && !inst._windowed) {
			inst._queryGen++;
			inst._data = [];
			inst._filteredData = [];
			inst._hasInitialSeed = false;
			inst._enterWindowedMode();
			inst._kickWindowInitial();
		} else if (!present && inst._windowed) {
			inst._exitWindowedMode();
		} else if (present && inst._windowed) {
			inst._cache.configure({ windowSize: inst._windowSize });
		}
	}

	function _applyWindowPage(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst.isDataDriven || !inst._windowed || !inst._cache) return;
		inst._cache.configure({ pageSize: inst._windowPage });
	}

	function _applyWindowThreshold(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst.isDataDriven || !inst._windowed || !inst._cache) return;
		inst._cache.configure({ threshold: inst._windowThreshold });
	}

	function _applyCount(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst.isDataDriven || !inst._windowed || !inst._cache || !(inst._declaredTotal >= 0)) return;
		inst._cache.setGrandTotal(inst._declaredTotal);
	}

	const ATTRIBUTES = {
		'data-ashlar-list':                  { prop: 'name', type: 'string', read: attrStr, fallback: '', description: 'List instance name or identifier' },
		'data-ashlar-list-source':           { prop: 'source', type: 'string', read: attrStr, fallback: '', effect: _applySource, description: 'Source store or coordinator addressing' },
		'data-ashlar-list-selectable':       { prop: '_selectable', type: 'boolean', read: attrBool, effect: _applySelectable, description: 'Enables item selection controls' },
		'data-ashlar-list-window':           { prop: '_windowSize',      type: 'integer', fallback: WINDOW_DEFAULT, min: 10, effect: _applyWindow,          description: 'Virtual scrolling window size in items' },
		'data-ashlar-list-window-page':      { prop: '_windowPage',      type: 'integer', fallback: WINDOW_PAGE,    min: 5,  effect: _applyWindowPage,      description: 'Virtual scrolling slice page size' },
		'data-ashlar-list-window-threshold': { prop: '_windowThreshold', type: 'integer', fallback: 25,             min: 0,  effect: _applyWindowThreshold, description: 'Scroll threshold margin in items to trigger page fetch' },
		'data-ashlar-list-count':            { prop: '_declaredTotal',   type: 'integer', min: 0, effect: _applyCount,                                      description: 'Total item count override for virtual scrollbar calculation' },
		'data-ashlar-list-empty':            { type: 'marker', description: 'Container for list empty state' },
		'data-ashlar-list-field':            { type: 'string', description: 'Field name mapping for list item binding' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function _formatNum(n, dom) {
		if (n == null || isNaN(n)) return '';
		try {
			return new Intl.NumberFormat(getLocale(dom)).format(n);
		} catch (e) {
			return String(n);
		}
	}

	function _getOuterHeight(el) {
		if (!el) return 0;
		const cs = getComputedStyle(el);
		const mt = parseFloat(cs.marginTop) || 0;
		const mb = parseFloat(cs.marginBottom) || 0;
		return el.offsetHeight + mt + mb;
	}

	function _templates(body) {
		return Array.from(body.children).filter(el => el.tagName === 'TEMPLATE');
	}

	function _items(body) {
		return Array.from(body.children).filter(el => el.tagName !== 'TEMPLATE' && !el.classList.contains('ashlar-list__spacer'));
	}

	// A row belongs to the record with its id; rows of id-less records are matched by occurrence.
	function _key(record) {
		return record.id == null ? null : String(record.id);
	}

	// What differs between what a row last showed (`seen`) and the next record: the changed keys,
	// null when nothing changed, false when a key is gone. fill() leaves a missing key alone, so a
	// fresh row would no longer carry that key's value; the row is rebuilt instead.
	function _delta(seen, next) {
		let changed = null;
		for (const k in next) {
			if (!(k in seen) || seen[k] !== next[k]) {
				if (!changed) changed = {};
				changed[k] = next[k];
			}
		}
		for (const k in seen) {
			if (!(k in next) || (next[k] === undefined && seen[k] !== undefined)) return false;
		}
		return changed;
	}

	function _sameGeneratedShape(seen, next) {
		if (!seen || !next || typeof next !== 'object') return false;
		for (const k in next) {
			if (k === 'html') continue;
			if ((next[k] != null) !== (seen[k] != null)) return false;
		}
		for (const k in seen) {
			if (k === 'html') continue;
			if ((next[k] != null) !== (seen[k] != null)) return false;
		}
		return true;
	}

	// ─── Component ─────────────────────────────────────────────

	function AshlarList(dom) {
		this.dom = dom;
		this._authoredVisibility = new Map();
		defineAttrs(this, dom, ATTR_SPEC);
		this.tbody = dom.querySelector('[data-ashlar-list-body]') || dom;
		this._boundSource = dom.getAttribute('data-ashlar-list-source');
		this.isDataDriven = this._boundSource !== null;
		this._queryGen = 0;

		// Footer elements — both modes
		this._totalSpan = dom.querySelector('[data-ashlar-list-total]');
		this._filteredSpan = dom.querySelector('[data-ashlar-list-filtered]');
		if (this._filteredSpan) {
			this._filteredWrap = this._filteredSpan.parentElement !== dom
				? this._filteredSpan.parentElement
				: null;
		}
		this._selectedSpan = dom.querySelector('[data-ashlar-list-selected]');
		if (this._selectedSpan) {
			this._selectedWrap = this._selectedSpan.parentElement !== dom
				? this._selectedSpan.parentElement
				: null;
		}

		this._data = [];
		this._filteredData = [];
		this.selectedIds = new Set();

		// SSR filtering / sorting state
		this._searchTerm = '';
		this._filters = {};
		this._sortField = null;
		this._sortDir = null;

		// Virtual scroll state
		this._virtual = false;
		this._itemHeight = 0;
		this._vStart = -1;
		this._vEnd = -1;
		this._scroll = null;
		this._spacerTop = null;
		this._spacerBottom = null;
		this.isUl = this.tbody.tagName === 'UL' || this.tbody.tagName === 'OL';

		const self = this;

		// --- Layer 1 Command Handlers ---
		this._onSetSearch = function (e) {
			const term = (e.detail && e.detail.query != null ? e.detail.query : (e.detail && e.detail.term != null ? e.detail.term : '')).trim();
			if (self.isDataDriven) {
				self.currentSearch = term;
				dispatch(dom, 'ashlar-list:search', {
					list: self.name,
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
				dispatch(dom, 'ashlar-list:filter', {
					term: self._searchTerm,
					matched: self._filteredData.length,
					total: self._data.length
				});
			}
		};
		dom.addEventListener('ashlar-list:set-search', this._onSetSearch);

		this._onSearchChange = function (e) {
			e.preventDefault();
			self._onSetSearch(e);
		};
		dom.addEventListener('ashlar-search:change', this._onSearchChange);

		this._onRequestClearFilters = function () {
			if (self.isDataDriven) {
				self.currentFilters = {};
				self.currentSearch = '';
				dispatch(dom, 'ashlar-list:clear-filters', { list: self.name });
				self._requestData();
			} else {
				self._searchTerm = '';
				self._filters = {};
				self._sortField = null;
				self._sortDir = null;
				self._applyFilterAndSort();
				self._vStart = -1;
				self._vEnd = -1;
				self._render();
				self._updateFooter();
				dispatch(dom, 'ashlar-list:filter', {
					term: '',
					matched: self._filteredData.length,
					total: self._data.length
				});
			}
		};
		dom.addEventListener('ashlar-list:request-clear-filters', this._onRequestClearFilters);
		this._onRequestClearSelection = function () {
			if (!self._selectableActive) return;
			self.selectedIds.clear();
			self._restoreSelection();
			self._updateFooter();
			dispatch(dom, 'ashlar-list:select', { list: self.name, selectedIds: self.selectedIds, count: 0 });
		};
		dom.addEventListener('ashlar-list:request-clear-selection', this._onRequestClearSelection);

		// --- Selection (both modes) ---
		this._selectableActive = false;
		if (this._selectable) {
			this._enableSelection();
		}

		if (this.isDataDriven) this._authoredItems = _items(this.tbody);
		this._bindSourceMode(true);
		return this;
	}

	AshlarList.prototype._bindSourceMode = function (hydrate) {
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
			if (dom.hasAttribute('data-ashlar-list-window')) this._enterWindowedMode();

			// --- Event listeners ---
			this._onSetData = function (e) {
				const detail = e.detail || {};
				if (dom.getAttribute('data-ashlar-list-source') !== self._boundSource || staleDelivery(self, detail)) return;
				const newData = detail.data || [];
				const newTotal = detail.total != null ? detail.total : newData.length;

				// Protect initial SSR seed items: do not overwrite pre-rendered HTML items with empty un-synced store payloads before initial API response arrives
				if (self._hasInitialSeed && !self.isLoaded && newData.length === 0 && newTotal === 0) {
					return;
				}

				const resultSearch = typeof detail.search === 'string' ? detail.search : self.currentSearch;
				if (self._windowed) {
					// Only an accepted page ends the refresh; a declined one leaves it running.
					if (self._cache.ingest(detail)) {
						self._resultSearch = resultSearch;
						dom.classList.remove('ashlar-list--loading');
						dom.setAttribute('aria-busy', 'false');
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

				dom.classList.remove('ashlar-list--loading');
				dom.setAttribute('aria-busy', 'false');

				self._vStart = -1;
				self._vEnd = -1;

				self._applyFilterAndSort();
				self._render();
				self._updateFooter();

				dispatch(dom, 'ashlar-list:rendered', {
					list: self.name,
					total: self.totalCount,
					visible: self.visibleCount
				});
			};
			dom.addEventListener('ashlar-list:set-data', this._onSetData);

			this._onSetLoading = function (e) {
				if (dom.getAttribute('data-ashlar-list-source') !== self._boundSource || staleDelivery(self, e.detail)) return;
				const loading = !!(e.detail && e.detail.loading);
				// Windowed: a scroll page fetch is signalled by placeholder items; a query change dims through _requestData.
				if (loading && self._windowed && self._initialLoaded) return;
				dom.classList.toggle('ashlar-list--loading', loading);
				dom.setAttribute('aria-busy', loading ? 'true' : 'false');
				if (loading && !self._initialLoaded) {
					self.isLoaded = false;
				}
			};
			dom.addEventListener('ashlar-list:set-loading', this._onSetLoading);

			this._onPageFailed = function (e) {
				if (dom.getAttribute('data-ashlar-list-source') !== self._boundSource || staleDelivery(self, e.detail)) return;
				if (!self._windowed || !self._cache) return;
				self._cache.release(e.detail && e.detail.offset);
			};
			dom.addEventListener('ashlar-list:page-failed', this._onPageFailed);

			this._onRequestRevalidate = function () {
				if (!self._windowed || !self._cache) return;
				self._cache.revalidate();
			};
			dom.addEventListener('ashlar-list:request-revalidate', this._onRequestRevalidate);

			// The source owns the query, so a query change reaches the view as a
			// restart order, not as query state — the window drops to page 0 and
			// the composed query is resolved at serve time.
			this._onRequestInvalidate = function () {
				if (!self._windowed || !self._cache) return;
				self._requestData();
			};
			dom.addEventListener('ashlar-list:request-invalidate', this._onRequestInvalidate);

			// --- Sort ---
			this._onSort = function (e) {
				if (!e.detail || e.detail.field == null) return;
				e.preventDefault();
				self.currentSort = e.detail.direction === 'none' ? null : { field: e.detail.field, direction: e.detail.direction };
				self._requestData();
			};
			dom.addEventListener('ashlar-sort:change', this._onSort);

			// --- Item Click & Actions ---
			this._onItemClick = function (e) {
				if (e.target.closest('[data-ashlar-item-select]')) return;
				if (e.target.closest('[data-ashlar-item-action]')) return;
				if (e.target.closest('a') || e.target.closest('button')) return;
				if (e.ctrlKey || e.metaKey || e.button === 1) return;

				const itemEl = e.target.closest('[data-ashlar-item]');
				if (!itemEl) return;

				const id = itemEl.getAttribute('data-ashlar-item-id');
				const record = itemEl._ashlarRecord || {};

				dispatch(dom, 'ashlar-list:item-click', {
					list: self.name,
					id: id,
					record: record
				});
			};
			if (this.tbody) this.tbody.addEventListener('click', this._onItemClick);

			this._onItemAction = function (e) {
				const btn = e.target.closest('[data-ashlar-item-action]');
				if (!btn) return;

				const itemEl = btn.closest('[data-ashlar-item]');
				if (!itemEl) return;

				const action = btn.getAttribute('data-ashlar-item-action');
				const id = itemEl.getAttribute('data-ashlar-item-id');
				const record = itemEl._ashlarRecord || {};

				dispatch(dom, 'ashlar-list:item-action', {
					list: self.name,
					id: id,
					action: action,
					record: record
				});
			};
			if (this.tbody) this.tbody.addEventListener('click', this._onItemAction);

			// Local hydration of initial items
			if (hydrate && _items(this.tbody).length > 0) {
				this._parseChildren();
			}

			// Initial request-data
			if (this._windowed) {
				this._kickWindowInitial();
			} else {
				dispatch(dom, 'ashlar-list:request-data', {
					queryGen: self._queryGen,
					list: this.name,
					sort: this.currentSort,
					filters: this.currentFilters,
					search: this.currentSearch
				});
			}

		} else {
			// SSR Mode
			this._emptyObserver = null;

			if (_items(this.tbody).length > 0) {
				this._parseChildren();
			} else if (this.tbody) {
				this._emptyObserver = new MutationObserver(function () {
					if (_items(self.tbody).length > 0) {
						self._emptyObserver.disconnect();
						self._emptyObserver = null;
						self._parseChildren();
					}
				});
				this._emptyObserver.observe(this.tbody, { childList: true });
			}

			this._onFilterChange = function (e) {
				e.preventDefault();
				if (!e.detail) return;
				const key = e.detail.key;
				const values = e.detail.values || [];
				if (!key) return;
				if (parseRangeFilterKey(key)) {
					if (!self._rangeFilterWarned) {
						self._rangeFilterWarned = true;
						warn('[ashlar-list] Range filter "' + key + '" ignored: range filters need a data-store source (data-ashlar-list-source).', dom);
					}
					return;
				}

				if (values.length === 0) {
					delete self._filters[key];
				} else {
					const lower = [];
					for (let i = 0; i < values.length; i++) {
						lower.push(values[i].toLowerCase());
					}
					self._filters[key] = lower;
				}
				self._applyFilterAndSort();
				self._vStart = -1;
				self._vEnd = -1;
				self._render();
				self._updateFooter();
				dispatch(dom, 'ashlar-list:filter', {
					term: self._searchTerm,
					matched: self._filteredData.length,
					total: self._data.length
				});
			};
			dom.addEventListener('ashlar-filter:change', this._onFilterChange);

			this._onSort = function (e) {
				if (!e.detail || e.detail.field == null) return;
				e.preventDefault();
				const direction = e.detail.direction === 'none' ? null : e.detail.direction;
				self._sortField = direction === null ? null : e.detail.field;
				self._sortDir = direction;
				self._applyFilterAndSort();
				self._vStart = -1;
				self._vEnd = -1;
				self._render();
				self._updateFooter();
				dispatch(dom, 'ashlar-list:sorted', {
					field: self._sortField,
					direction: e.detail && e.detail.direction,
					matched: self._filteredData.length,
					total: self._data.length
				});
			};
			dom.addEventListener('ashlar-sort:change', this._onSort);
		}

	};

	AshlarList.prototype._syncSource = function () {
		const source = this.dom.getAttribute('data-ashlar-list-source');
		if (source === this._boundSource) return;

		if (!this.isDataDriven) {
			this._authoredItems = this._data.map(function (row) { return row.el; }).filter(Boolean);
		}
		this._unbindSourceMode();
		this._disableVirtualScroll();
		this._boundSource = source;
		this.isDataDriven = source !== null;
		this._queryGen++;
		this._data = [];
		this._filteredData = [];
		this.selectedIds.clear();
		this._itemHeight = 0;
		this._vStart = -1;
		this._vEnd = -1;
		this.dom.classList.remove('ashlar-list--loading');
		this.dom.removeAttribute('aria-busy');
		this._mount(this.isDataDriven ? [] : (this._authoredItems || []), 0, 0);
		this._bindSourceMode(!this.isDataDriven);
		if (!this.isDataDriven) {
			this._applyFilterAndSort();
			this._render();
			this._updateFooter();
			this._authoredItems = null;
		}
	};

	// ─── Parse Children into in-memory array ───────────────────

	AshlarList.prototype._parseChildren = function () {
		const children = _items(this.tbody);
		this._data = [];

		if (children.length > 0) this._itemHeight = _getOuterHeight(children[0]) || 50;

		for (let i = 0; i < children.length; i++) {
			const el = children[i];
			const id = el.getAttribute('data-ashlar-item-id') || el.getAttribute('id');
			const text = el.textContent.trim().toLowerCase();

			let record = null;
			if (this.isDataDriven) {
				record = {};
				if (id != null) record.id = id;

				const fields = el.querySelectorAll('[data-ashlar-list-field]');
				for (let j = 0; j < fields.length; j++) {
					const f = fields[j];
					const prop = f.getAttribute('data-ashlar-list-field');
					if (prop) {
						record[prop] = readValue(f);
					}
				}
			}

			// SSR and fallback field extraction via readValue
			const fields = {};
			const fieldNodes = el.querySelectorAll('[data-ashlar-list-field], [data-ashlar-field]');
			for (let j = 0; j < fieldNodes.length; j++) {
				const f = fieldNodes[j];
				const prop = f.getAttribute('data-ashlar-list-field') || f.getAttribute('data-ashlar-field');
				if (prop) fields[prop] = readValue(f);
			}
			for (let j = 0; j < el.attributes.length; j++) {
				const attr = el.attributes[j];
				if (attr.name.startsWith('data-') && !attr.name.startsWith('data-ashlar-')) {
					const key = attr.name.slice(5);
					if (key) fields[key] = attr.value;
				}
			}

			const entry = {
				id: id,
				searchText: text,
				fields: fields,
				...(record || {}),
				el: el,
				html: el.outerHTML
			};
			el._ashlarRecord = entry;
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

		dispatch(this.dom, 'ashlar-list:ready', {
			total: this._data.length
		});
	};

	// ─── Filter + Sort ─────────────────────────────────────────

	AshlarList.prototype._applyFilterAndSort = function () {
		if (this.isDataDriven) {
			this._filteredData = this._data ? this._data.slice() : [];
			this.visibleCount = (this.isDataDriven && this._lastFiltered != null) ? this._lastFiltered : this._filteredData.length;
		} else {
			const term = this._searchTerm;
			const tokens = term ? term.split(/\s+/).filter(Boolean) : [];
			const filters = this._filters || {};
			const hasFilters = Object.keys(filters).length > 0;

			if (tokens.length === 0 && !hasFilters) {
				this._filteredData = this._data.slice();
			} else {
				this._filteredData = this._data.filter(function (row) {
					if (tokens.length > 0) {
						const match = tokens.every(function (token) {
							return row.searchText && row.searchText.indexOf(token) !== -1;
						});
						if (!match) return false;
					}
					if (hasFilters) {
						for (const key in filters) {
							const activeVals = filters[key];
							if (activeVals && activeVals.length > 0) {
								const val = (row.fields && row.fields[key] !== undefined)
									? row.fields[key]
									: (row[key] !== undefined ? row[key] : null);
								const sVal = val != null ? String(val).toLowerCase() : '';
								if (activeVals.indexOf(sVal) === -1) return false;
							}
						}
					}
					return true;
				});
			}

			// SSR Sort
			if (this._sortField && this._sortDir) {
				const field = this._sortField;
				const multiplier = this._sortDir === 'desc' ? -1 : 1;
				const collator = typeof Intl !== 'undefined'
					? new Intl.Collator(getLocale(this.dom), { sensitivity: 'base' })
					: null;

				const values = this._filteredData.map(function (row) {
					return (row.fields && row.fields[field] !== undefined) ? row.fields[field] : row[field];
				});
				const type = detectValueType(values);

				this._filteredData.sort(function (a, b) {
					const valA = (a.fields && a.fields[field] !== undefined) ? a.fields[field] : a[field];
					const valB = (b.fields && b.fields[field] !== undefined) ? b.fields[field] : b[field];
					return compareValues(valA, valB, type, collator) * multiplier;
				});
			}
		}
	};

	// ─── Render ────────────────────────────────────────────────

	AshlarList.prototype._render = function () {
		if (!this.tbody) return;

		if (this.isDataDriven) {
			if (this._windowed) { this._renderWindowed(); return; }
			const total = this._lastTotal;
			const filtered = this.visibleCount;

			if (total === 0 || this._filteredData.length === 0 || filtered === 0) {
				this._disableVirtualScroll();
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
			const isFiltered = count === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0);

			if (isFiltered) {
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

	AshlarList.prototype._renderAll = function () {
		const self = this;
		if (this.isDataDriven && !this._hasInitialSeed) {
			const items = this._itemsFor(this._filteredData);
			keepScrollPosition(this.tbody, function () { self._mount(items, 0, 0); });

			if (this._selectable) this._updateSelectAll();
		} else {
			const data = this._filteredData;
			const items = [];
			for (let i = 0; i < data.length; i++) {
				const el = data[i].el || this._parseHtmlItem(data[i].html);
				if (el) {
					data[i].el = el;
					el._ashlarRecord = data[i];
					items.push(el);
				}
			}

			keepScrollPosition(this.tbody, function () { self._mount(items, 0, 0); });

			if (this._selectable) this._restoreSelection();
		}
	};

	// The spacers persist between renders, so they are resized in place instead of rebuilt.
	AshlarList.prototype._spacer = function (prop, height) {
		if (height <= 0) return null;
		let el = this[prop];
		if (!el) {
			el = this[prop] = document.createElement(this.isUl ? 'li' : 'div');
			el.className = 'ashlar-list__spacer';
			el.setAttribute('aria-hidden', 'true');
		}
		el.style.height = height + 'px';
		return el;
	};

	// Makes the body hold exactly these rows between the spacers; rows already in order are not touched.
	AshlarList.prototype._mount = function (items, topHeight, bottomHeight) {
		const ordered = _templates(this.tbody);
		const top = this._spacer('_spacerTop', topHeight);
		const bottom = this._spacer('_spacerBottom', bottomHeight);
		if (top) ordered.push(top);
		for (let i = 0; i < items.length; i++) ordered.push(items[i]);
		if (bottom) ordered.push(bottom);

		reorderChildren(this.tbody, ordered);
	};

	// ─── Virtual scroll ────────────────────────────────────────

	AshlarList.prototype._readGridLayout = function () {
		const cs = getComputedStyle(this.tbody);
		const tracks = cs.gridTemplateColumns;
		let columns = 1;
		if (tracks && tracks !== 'none') {
			const parts = tracks.trim().split(/\s+/).filter(Boolean);
			if (parts.length > 0) columns = parts.length;
		}
		const rowGap = parseFloat(cs.rowGap);
		return { columns: columns, rowGap: isNaN(rowGap) ? 0 : rowGap };
	};

	AshlarList.prototype._measureItemHeight = function () {
		if (this._windowed || this.isDataDriven) {
			// A row on screen is its own sample; without one a throwaway row is measured and removed.
			let el = this.tbody.querySelector('[data-ashlar-item]');
			if (el) {
				this._itemHeight = _getOuterHeight(el) || 50;
				return;
			}
			const sample = this._windowed ? this._cache.peek() : this._data[0];
			if (sample) el = this._buildItem(sample);
			else if (this._windowed) el = this._buildPlaceholderItem();
			if (el) {
				this._mount([el], 0, 0);
				this._itemHeight = _getOuterHeight(el) || 50;
				this._mount([], 0, 0);
			}
		} else {
			const el = this.tbody.querySelector(':scope > :not(.ashlar-list__spacer)');
			if (el) this._itemHeight = _getOuterHeight(el) || 50;
		}
	};

	AshlarList.prototype._enableVirtualScroll = function () {
		if (this._virtual) return;
		this._virtual = true;
		this._vStart = -1;
		this._vEnd = -1;
		const self = this;

		if (!this._itemHeight) {
			this._measureItemHeight();
		}

		this._scroll = createVirtualScroll({
			host: this.dom,
			body: this.tbody,
			onFrame: function () {
				self._windowed ? self._renderWindowed() : self._renderVirtual();
			},
			onResize: function () {
				self._itemHeight = 0;
				self._measureItemHeight();
				self._vStart = -1;
				self._vEnd = -1;
			}
		});
	};

	AshlarList.prototype._disableVirtualScroll = function () {
		if (!this._virtual) return;
		this._virtual = false;

		this._scroll.destroy();
		this._scroll = null;
		this._vStart = -1;
		this._vEnd = -1;
	};

	// The records to show at the present scroll position; null when they are the ones already shown.
	AshlarList.prototype._nextWindow = function (total) {
		const metrics = this._scroll.metrics();
		const layout = this._readGridLayout();
		const vw = calculateVirtualWindow(metrics.offset, metrics.height, this._itemHeight + layout.rowGap, total, BUFFER_ROWS, layout.columns);
		if (vw.start === this._vStart && vw.end === this._vEnd) return null;
		this._vStart = vw.start;
		this._vEnd = vw.end;
		return vw;
	};

	AshlarList.prototype._renderVirtual = function () {
		const data = this._filteredData;
		if (!this._itemHeight || !data.length) return;

		const vw = this._nextWindow(data.length);
		if (!vw) return;

		if (this.isDataDriven && !this._hasInitialSeed) {
			this._mount(this._itemsFor(data.slice(vw.start, vw.end)), vw.topPadding, vw.bottomPadding);

			if (this._selectable) this._updateSelectAll();
		} else {
			const items = [];
			for (let i = vw.start; i < vw.end; i++) {
				const el = data[i].el || this._parseHtmlItem(data[i].html);
				if (el) {
					data[i].el = el;
					el._ashlarRecord = data[i];
					items.push(el);
				}
			}

			this._mount(items, vw.topPadding, vw.bottomPadding);

			if (this._selectable) this._restoreSelection();
		}
	};

	AshlarList.prototype._buildPlaceholderItem = function () {
		const el = document.createElement(this.isUl ? 'li' : 'div');
		el.className = 'ashlar-list__placeholder';
		el.setAttribute('aria-hidden', 'true');
		el.style.height = this._itemHeight + 'px';
		return el;
	};

	AshlarList.prototype._renderWindowed = function () {
		if (this.isLoaded && this._cache.logicalTotal === 0) {
			this._disableVirtualScroll();
			this._showEmptyState();
			return;
		}
		if (!this._virtual) this._enableVirtualScroll();

		if (!this._itemHeight) return;

		const vw = this._nextWindow(this._cache.logicalTotal);
		if (!vw) return;

		const records = [];
		for (let i = vw.start; i < vw.end; i++) records.push(this._cache.has(i) ? this._cache.get(i) : null);
		this._mount(this._itemsFor(records), vw.topPadding, vw.bottomPadding);

		// Select-all disabled in windowed mode — no _updateSelectAll().
		this._cache.ensure(vw.start, vw.end);
	};

	AshlarList.prototype._showEmptyState = function () {
		let el = null;
		if (this.isDataDriven) {
			const total = this._lastTotal != null ? this._lastTotal : this._data.length;
			const visible = this.visibleCount;
			// The source owns the query (docs/architecture/shared-query.md) — narrowed to
			// zero while records exist is the only signal the view gets.
			const isFiltered = visible === 0 && total > 0;
			const templateName = isFiltered ? this.name + '-empty-filtered' : this.name + '-empty';

			el = cloneTemplateScoped(this.dom, templateName, 'ashlar-list');
			if (!el) {
				const fallback = this.dom.querySelector('template[data-ashlar-empty], template[data-ashlar-list-empty]');
				if (fallback) {
					const condition = isFiltered ? 'search' : 'initial';
					const matched = fallback.content.querySelector(`[data-ashlar-empty-when="${condition}"]`) || fallback.content.firstElementChild;
					if (matched) el = document.importNode(matched, true);
				}
			}
		} else {
			const fallback = this.dom.querySelector(`template[${EMPTY_TEMPLATE}]`);
			if (fallback) {
				const matched = fallback.content.firstElementChild;
				if (matched) {
					el = document.importNode(matched, true);
				}
			}
		}

		if (el) {
			if (el.tagName === 'LI' || el.tagName === 'TR') {
				this._mount([el], 0, 0);
			} else {
				const item = document.createElement(this.isUl ? 'li' : 'div');
				item.appendChild(el);
				this._mount([item], 0, 0);
			}
		} else {
			this._mount([], 0, 0);
		}

		dispatch(this.dom, 'ashlar-list:empty', {
			term: this.isDataDriven ? this._resultSearch : this._searchTerm,
			total: this.isDataDriven ? (this._lastTotal != null ? this._lastTotal : this._data.length) : this._data.length
		});
	};

	AshlarList.prototype._hasRowTemplate = function () {
		const tplName = '[data-ashlar-template="' + this.name + '-row"]';
		return !!(this.dom.querySelector(tplName + ', template[data-ashlar-item]') || document.querySelector(tplName));
	};

	AshlarList.prototype._parseHtmlItem = function (html) {
		if (!html) return null;
		const temp = document.createElement(this.isUl ? 'ul' : 'div');
		temp.innerHTML = html;
		return temp.firstElementChild;
	};

	// Rows for the records, in order. Template rows and generated rows match by id and update in place;
	// HTML rows (item.html without a template) reuse their DOM node when their key and html string match.
	AshlarList.prototype._itemsFor = function (records) {
		const hasTemplate = this._hasRowTemplate();
		const pool = createKeyPool();
		const htmlPool = createKeyPool();
		const unkeyedHtml = new Map();
		const genPool = createKeyPool();

		for (let n = this.tbody.firstElementChild; n; n = n.nextElementSibling) {
			if (n._ashlarTokens) {
				pool.add(_key(n._ashlarSeen), n);
			} else if (n._ashlarHtml !== undefined) {
				if (n._ashlarHtmlKey !== null) htmlPool.add(n._ashlarHtmlKey, n);
				else if (n._ashlarRecord) unkeyedHtml.set(n._ashlarRecord, n);
			} else if (n._ashlarGenerated) {
				genPool.add(_key(n._ashlarSeen), n);
			}
		}

		const keys = [];
		const items = [];
		for (let i = 0; i < records.length; i++) {
			const record = records[i];
			if (record === null) {
				items.push(this._buildPlaceholderItem());
				continue;
			}
			if (hasTemplate) {
				const key = _key(record);
				keys.push(key);
				const el = pool.take(key);
				const built = (el && this._reuseItem(el, record)) || this._buildTemplateItem(record);
				if (built) items.push(built);
			} else if (record && record.html) {
				const key = htmlRecordKey(record, 'data-ashlar-item-id');
				keys.push(key);
				let el = null;
				if (key !== null) {
					const candidate = htmlPool.take(key);
					if (candidate && candidate._ashlarHtml === record.html) el = candidate;
				} else {
					const candidate = unkeyedHtml.get(record);
					if (candidate && candidate._ashlarHtml === record.html) {
						unkeyedHtml.delete(record);
						el = candidate;
					}
				}
				if (!el) {
					el = this._parseHtmlItem(record.html);
					if (el) {
						el._ashlarHtml = record.html;
						el._ashlarHtmlKey = key;
					}
				}
				if (el) {
					this._markHtmlItem(el, record);
					items.push(el);
				}
			} else {
				const key = _key(record);
				keys.push(key);
				const el = genPool.take(key);
				const built = (el && this._reuseGeneratedItem(el, record)) || this._buildGeneratedItem(record);
				if (built) items.push(built);
			}
		}
		warnDuplicateKeys('ashlar-list', this.name, keys, this.tbody);
		return items;
	};

	AshlarList.prototype._reuseItem = function (el, record) {
		const changed = _delta(el._ashlarSeen, record);
		if (changed === false) return null;
		if (changed !== null) {
			applyTokens(el._ashlarTokens, record);
			fill(el, changed);
		}
		this._markItem(el, record);
		return el;
	};

	AshlarList.prototype._reuseGeneratedItem = function (el, record) {
		if (!_sameGeneratedShape(el._ashlarSeen, record)) return null;
		const changed = _delta(el._ashlarSeen, record);
		if (changed === false) return null;
		if (changed !== null) fill(el, changed);
		this._markItem(el, record);
		return el;
	};

	AshlarList.prototype._buildTemplateItem = function (item) {
		let clone = cloneTemplateScoped(this.dom, this.name + '-row', 'ashlar-list');
		if (!clone) {
			const genericTpl = this.dom.querySelector('template[data-ashlar-item]');
			if (genericTpl) {
				clone = document.importNode(genericTpl.content, true);
			}
		}

		const el = clone ? (clone.querySelector('[data-ashlar-item]') || clone.firstElementChild) : null;
		if (!el) return null;
		el._ashlarTokens = compileTokens(el);
		applyTokens(el._ashlarTokens, item);
		fill(el, item);
		this._markItem(el, item);
		return el;
	};

	AshlarList.prototype._buildGeneratedItem = function (item) {
		const el = document.createElement(this.isUl ? 'li' : 'div');
		el.setAttribute('data-ashlar-item', '');
		el._ashlarGenerated = true;
		if (item && typeof item === 'object') {
			for (const prop in item) {
				if (prop !== 'html' && item[prop] != null) {
					const span = document.createElement('span');
					span.setAttribute('data-ashlar-field', prop);
					span.textContent = String(item[prop]);
					el.appendChild(span);
				}
			}
		}
		this._markItem(el, item);
		return el;
	};

	AshlarList.prototype._buildItem = function (item) {
		if (this._hasRowTemplate()) {
			const tplEl = this._buildTemplateItem(item);
			if (tplEl) return tplEl;
		}
		if (item && item.html) {
			const htmlEl = this._parseHtmlItem(item.html);
			if (htmlEl) {
				htmlEl._ashlarHtml = item.html;
				htmlEl._ashlarHtmlKey = htmlRecordKey(item, 'data-ashlar-item-id');
				this._markHtmlItem(htmlEl, item);
			}
			return htmlEl;
		}
		return this._buildGeneratedItem(item);
	};

	// Record, id attribute and selection of a row, for a new row and for a reused one alike.
	AshlarList.prototype._markItem = function (el, item) {
		el._ashlarRecord = item;
		if (el._ashlarTokens || el._ashlarGenerated) el._ashlarSeen = Object.assign({}, item);
		const id = _key(item);
		if (id === null) el.removeAttribute('data-ashlar-item-id');
		else if (el.getAttribute('data-ashlar-item-id') !== id) el.setAttribute('data-ashlar-item-id', id);
		if (this._selectable) {
			const selected = id !== null && this.selectedIds.has(id);
			el.classList.toggle('ashlar-item-selected', selected);
			const cb = el.querySelector('[data-ashlar-item-select]');
			if (cb && cb.checked !== selected) cb.checked = selected;
		}
	};

	AshlarList.prototype._markHtmlItem = function (el, item) {
		el._ashlarRecord = item;
		if (item.id != null) {
			const id = String(item.id);
			if (el.getAttribute('data-ashlar-item-id') !== id) el.setAttribute('data-ashlar-item-id', id);
		}
		if (this._selectable) {
			const itemId = el.getAttribute('data-ashlar-item-id');
			const selected = itemId !== null && this.selectedIds.has(itemId);
			el.classList.toggle('ashlar-item-selected', selected);
			const cb = el.querySelector('[data-ashlar-item-select]');
			if (cb && cb.checked !== selected) cb.checked = selected;
		}
	};

	// ─── Selection Helpers ─────────────────────────────────────

	AshlarList.prototype._restoreSelection = function () {
		if (!this.tbody) return;
		const items = this.tbody.querySelectorAll('[data-ashlar-item]');
		for (let i = 0; i < items.length; i++) {
			const id = items[i].getAttribute('data-ashlar-item-id');
			const selected = id != null && this.selectedIds.has(String(id));
			items[i].classList.toggle('ashlar-item-selected', selected);
			const cb = items[i].querySelector('[data-ashlar-item-select]');
			if (cb) cb.checked = selected;
		}
		this._updateSelectAll();
	};

	AshlarList.prototype._enableSelection = function () {
		if (this._selectableActive) return;
		this._selectableActive = true;

		const self = this;

		this._onSelectionChange = function (e) {
			const cb = e.target.closest('[data-ashlar-item-select]');
			if (!cb) return;

			const itemEl = cb.closest('[data-ashlar-item]');
			if (!itemEl) return;

			const id = itemEl.getAttribute('data-ashlar-item-id');
			if (id == null) {
				cb.checked = false;
				return;
			}

			if (cb.checked) {
				self.selectedIds.add(String(id));
				itemEl.classList.add('ashlar-item-selected');
			} else {
				self.selectedIds.delete(String(id));
				itemEl.classList.remove('ashlar-item-selected');
			}

			self._updateSelectAll();
			self._updateFooter();

			dispatch(self.dom, 'ashlar-list:select', {
				list: self.name,
				selectedIds: self.selectedIds,
				count: self.selectedIds.size
			});
		};
		this.tbody.addEventListener('change', this._onSelectionChange);

		this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-list-select-all]');
		if (this._selectAllCheckbox) {
			this._authoredSelectAll = {
				checked: this._selectAllCheckbox.checked,
				indeterminate: this._selectAllCheckbox.indeterminate
			};
			this._onSelectAll = function () {
				const checked = self._selectAllCheckbox.checked;
				const items = self.tbody.querySelectorAll('[data-ashlar-item]');
				for (let i = 0; i < items.length; i++) {
					const itemEl = items[i];
					const id = itemEl.getAttribute('data-ashlar-item-id');
					const cb = itemEl.querySelector('[data-ashlar-item-select]');
					if (id != null) {
						if (checked) {
							self.selectedIds.add(String(id));
							itemEl.classList.add('ashlar-item-selected');
						} else {
							self.selectedIds.delete(String(id));
							itemEl.classList.remove('ashlar-item-selected');
						}
						if (cb) cb.checked = checked;
					}
				}

				dispatch(self.dom, 'ashlar-list:select-all', { list: self.name, selected: checked });
				dispatch(self.dom, 'ashlar-list:select', {
					list: self.name,
					selectedIds: self.selectedIds,
					count: self.selectedIds.size
				});
				self._updateFooter();
			};
			this._selectAllCheckbox.addEventListener('change', this._onSelectAll);
			if (this._windowed) setHidden(this._authoredVisibility, this._selectAllCheckbox, true);
		}
	};

	AshlarList.prototype._disableSelection = function () {
		if (!this._selectableActive) return;
		this._selectableActive = false;

		if (this.tbody && this._onSelectionChange) {
			this.tbody.removeEventListener('change', this._onSelectionChange);
		}
		if (this._selectAllCheckbox) {
			if (this._onSelectAll) this._selectAllCheckbox.removeEventListener('change', this._onSelectAll);
			if (this._authoredSelectAll) Object.assign(this._selectAllCheckbox, this._authoredSelectAll);
			restoreHidden(this._authoredVisibility, this._selectAllCheckbox);
			this._selectAllCheckbox = null;
		}

		this.selectedIds.clear();
		if (this.tbody) {
			const items = this.tbody.querySelectorAll('[data-ashlar-item]');
			for (let i = 0; i < items.length; i++) {
				items[i].classList.remove('ashlar-item-selected');
				const cb = items[i].querySelector('[data-ashlar-item-select]');
				if (cb) cb.checked = false;
			}
		}
		for (let i = 0; i < this._data.length; i++) {
			const el = this._data[i] && this._data[i].el;
			if (el) {
				el.classList.remove('ashlar-item-selected');
				const cb = el.querySelector('[data-ashlar-item-select]');
				if (cb) cb.checked = false;
			}
		}
		this._updateFooter();
	};

	AshlarList.prototype._updateSelectAll = function () {
		if (!this._selectAllCheckbox) return;
		const items = this.tbody.querySelectorAll('[data-ashlar-item]');
		let allSelected = true;
		let hasId = false;
		for (let i = 0; i < items.length; i++) {
			const id = items[i].getAttribute('data-ashlar-item-id');
			if (id == null) continue;
			hasId = true;
			if (!this.selectedIds.has(id)) {
				allSelected = false;
				break;
			}
		}
		this._selectAllCheckbox.checked = hasId && allSelected;
	};

	AshlarList.prototype._requestData = function () {
		if (this._windowed) {
			this.dom.classList.add('ashlar-list--loading');
			this.dom.setAttribute('aria-busy', 'true');
			this._cache.invalidate({
				sort: this.currentSort,
				filters: this.currentFilters,
				search: this.currentSearch
			});
			return;
		}
		requestData(this, 'ashlar-list:request-data', 'list');
	};

	// ─── Windowed Mode — enter/exit/seed (live toggle) ──────────

	AshlarList.prototype._enterWindowedMode = function () {
		const self = this;
		const dom = this.dom;

		this._onCacheChange = function () {
			if (self._cache !== cache || dom.getAttribute('data-ashlar-list-source') !== self._boundSource) return;
			self.totalCount = self._cache.grandTotal;
			self.visibleCount = self._cache.logicalTotal;
			self._lastTotal = self._cache.grandTotal;
			self.isLoaded = true;
			self._initialLoaded = true;
			self._vStart = -1;
			self._vEnd = -1;
			self._render();
			self._updateFooter();
			dispatch(dom, 'ashlar-list:rendered', {
				list: self.name,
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
				if (dom.getAttribute('data-ashlar-list-source') !== self._boundSource) return;
				dispatch(dom, 'ashlar-list:request-data', {
					list: self.name,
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

		if (this._selectable && this._selectAllCheckbox) {
			setHidden(this._authoredVisibility, this._selectAllCheckbox, true);
		}
	};

	AshlarList.prototype._kickWindowInitial = function () {
		if (this._data.length > 0) {
			// SSR-seeded / warm-seeded: page 0 is already resident, the grand
			// total is declared in markup — no initial fetch needed. No
			// queryGen on the seed — it must never be dropped as stale.
			const declaredTotal = this._declaredTotal;
			const seedTotal = declaredTotal > 0 ? declaredTotal : this._data.length;
			this._cache.ingest({
				data: this._data,
				offset: 0,
				total: seedTotal,
				filtered: seedTotal
			});
		} else {
			this.dom.classList.add('ashlar-list--loading');
			this.dom.setAttribute('aria-busy', 'true');
			this._cache.requestInitial({
				sort: this.currentSort,
				filters: this.currentFilters,
				search: this.currentSearch
			});
		}
	};

	AshlarList.prototype._teardownWindow = function () {
		this._disableVirtualScroll();
		if (this._cache) {
			this._queryGen = this._cache.queryGen;
			this._cache.destroy();
		}
		this._cache = null;
		this._windowed = false;
		this._renderBatch = null;
		this._onCacheChange = null;
		if (this._selectAllCheckbox) {
			restoreHidden(this._authoredVisibility, this._selectAllCheckbox);
		}
	};

	AshlarList.prototype._exitWindowedMode = function () {
		this._teardownWindow();
		this._itemHeight = 0;
		this._vStart = -1;
		this._vEnd = -1;
		this._data = [];
		this._filteredData = [];
		this.dom.classList.add('ashlar-list--loading');
		this.dom.setAttribute('aria-busy', 'true');
		this._requestData();
	};

	AshlarList.prototype._updateFooter = function () {
		let total = 0;
		let filtered = 0;

		if (this.isDataDriven) {
			total = this._lastTotal != null ? this._lastTotal : this._data.length;
			filtered = this.visibleCount;
		} else {
			total = this._data.length;
			filtered = this._filteredData.length;
		}

		const hasActiveFilter = filtered < total;

		if (this._totalSpan) this._totalSpan.textContent = _formatNum(total, this.dom);
		if (this._filteredSpan) this._filteredSpan.textContent = hasActiveFilter ? _formatNum(filtered, this.dom) : '';
		if (this._filteredWrap) setHidden(this._authoredVisibility, this._filteredWrap, !hasActiveFilter);

		if (this._selectedSpan) {
			const selected = this.selectedIds ? this.selectedIds.size : 0;
			this._selectedSpan.textContent = selected > 0 ? _formatNum(selected, this.dom) : '';
			if (this._selectedWrap) {
				setHidden(this._authoredVisibility, this._selectedWrap, selected === 0);
			}
		}
	};

	AshlarList.prototype._unbindSourceMode = function () {
		if (this.isDataDriven) {
			if (this._windowed) this._teardownWindow();
			this.dom.removeEventListener('ashlar-list:set-data', this._onSetData);
			this.dom.removeEventListener('ashlar-list:set-loading', this._onSetLoading);
			this.dom.removeEventListener('ashlar-list:page-failed', this._onPageFailed);
			this.dom.removeEventListener('ashlar-list:request-revalidate', this._onRequestRevalidate);
			this.dom.removeEventListener('ashlar-list:request-invalidate', this._onRequestInvalidate);
			this.dom.removeEventListener('ashlar-sort:change', this._onSort);

			if (this.tbody) {
				this.tbody.removeEventListener('click', this._onItemClick);
				this.tbody.removeEventListener('click', this._onItemAction);
			}
		} else {
			if (this._emptyObserver) {
				this._emptyObserver.disconnect();
				this._emptyObserver = null;
			}
			if (this._onFilterChange) this.dom.removeEventListener('ashlar-filter:change', this._onFilterChange);
			if (this._onSort) this.dom.removeEventListener('ashlar-sort:change', this._onSort);
		}
	};

	AshlarList.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;

		const serverWindow = this._virtual && !this.isDataDriven;
		this._disableVirtualScroll();
		// Only the items near the visible area are in the DOM; nobody else can bring back the others.
		if (serverWindow) this._renderAll();
		this.dom.removeEventListener('ashlar-list:set-search', this._onSetSearch);
		this.dom.removeEventListener('ashlar-search:change', this._onSearchChange);
		this.dom.removeEventListener('ashlar-list:request-clear-filters', this._onRequestClearFilters);
		this.dom.removeEventListener('ashlar-list:request-clear-selection', this._onRequestClearSelection);

		this._unbindSourceMode();
		this.dom.classList.remove('ashlar-list--loading');
		this.dom.removeAttribute('aria-busy');

		if (this._onSelectionChange && this.tbody) {
			this.tbody.removeEventListener('change', this._onSelectionChange);
		}
		if (this._selectAllCheckbox && this._onSelectAll) {
			this._selectAllCheckbox.removeEventListener('change', this._onSelectAll);
			Object.assign(this._selectAllCheckbox, this._authoredSelectAll);
		}

		for (const el of Array.from(this._authoredVisibility.keys())) restoreHidden(this._authoredVisibility, el);
		this._data = [];
		this._filteredData = [];
		delete this.dom[DOM_ATTRIBUTE];
	};

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarList, 'ashlar-list', {
		attributes: ATTRIBUTES
	});
})();

