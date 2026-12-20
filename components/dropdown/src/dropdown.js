import { dispatch, computePlacement, measureHidden, registerComponent, defineAttrs, attrSpec, attrStr } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-dropdown';
	const DOM_ATTRIBUTE = 'ashlarDropdown';
	const DEFAULT_POSITION = 'bottom-end';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-dropdown':           { type: 'marker', description: 'Initializes the dropdown container' },
		'data-ashlar-dropdown-position':  { prop: 'position', type: 'enum', values: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'left-start', 'left-end', 'right', 'right-start', 'right-end'], fallback: DEFAULT_POSITION, description: 'Preferred positioning anchor' },
		'data-ashlar-dropdown-placement': { type: 'enum', values: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'left-start', 'left-end', 'right', 'right-start', 'right-end'], description: 'Active calculated placement applied at runtime' },
		'data-ashlar-dropdown-menu':      { type: 'marker', description: 'Dropdown menu element containing items' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// ─── Component ─────────────────────────────────────────────

	function AshlarDropdown(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.toggleEl = dom.querySelector('[data-ashlar-toggle]');
		this._boundDocClick = null;
		this._docClickTimeout = null;
		this._boundScrollReposition = null;
		this._boundResizeClose = null;

		if (this.toggleEl) {
			this.toggleEl.setAttribute('data-ashlar-dropdown-menu', '');
			this.toggleEl.setAttribute('role', 'menu');
			this.toggleEl.setAttribute('popover', 'manual');
			this._initMenuAria();
		}

		// ARIA on trigger button
		this.triggerBtn = dom.querySelector('[data-ashlar-toggle-for]');
		if (this.triggerBtn) {
			this.triggerBtn.setAttribute('aria-haspopup', 'menu');
			this.triggerBtn.setAttribute('aria-expanded', 'false');
		}

		const self = this;

		this._onRequestOpen = function () {
			if (self.toggleEl) self.toggleEl.setAttribute('data-ashlar-toggle', 'open');
		};
		this._onRequestClose = function () {
			if (self.toggleEl) self.toggleEl.setAttribute('data-ashlar-toggle', 'close');
		};
		this._onRequestToggle = function () {
			if (self.toggleEl) {
				const current = self.toggleEl.getAttribute('data-ashlar-toggle');
				self.toggleEl.setAttribute('data-ashlar-toggle', current === 'open' ? 'close' : 'open');
			}
		};

		// ─── Keyboard Navigation (ARIA APG menu pattern) ───────────
		this._onKeydown = function (e) {
			const isOpen = self.toggleEl && self.toggleEl.getAttribute('data-ashlar-toggle') === 'open';

			if (e.key === 'Escape') {
				if (isOpen) {
					e.preventDefault();
					e.stopPropagation();
					self.toggleEl.setAttribute('data-ashlar-toggle', 'close');
					if (self.triggerBtn) self.triggerBtn.focus();
				}
				return;
			}

			if (e.key === 'Tab') {
				if (isOpen) {
					// Return focus to trigger button before closing so native Tab advance starts from trigger
					if (self.triggerBtn) self.triggerBtn.focus();
					self.toggleEl.setAttribute('data-ashlar-toggle', 'close');
				}
				return;
			}

			const items = self._getMenuItems();
			if (items.length === 0) return;

			// Open from trigger on ArrowDown or ArrowUp
			if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
				e.preventDefault();
				self.toggleEl.setAttribute('data-ashlar-toggle', 'open');
				// Macrotask deferral: ensures ashlar-toggle's MutationObserver microtask has finished opening and showing the popover before moving focus
				setTimeout(function () {
					const freshItems = self._getMenuItems();
					if (freshItems.length > 0) {
						self._focusItem(freshItems, e.key === 'ArrowDown' ? 0 : freshItems.length - 1);
					}
				}, 0);
				return;
			}

			if (!isOpen) return;

			const currentIndex = items.indexOf(document.activeElement);

			if (e.key === 'ArrowDown') {
				e.preventDefault();
				const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
				self._focusItem(items, nextIndex);
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
				self._focusItem(items, prevIndex);
			} else if (e.key === 'Home') {
				e.preventDefault();
				self._focusItem(items, 0);
			} else if (e.key === 'End') {
				e.preventDefault();
				self._focusItem(items, items.length - 1);
			}
		};

		this.dom.addEventListener('ashlar-dropdown:request-open', this._onRequestOpen);
		this.dom.addEventListener('ashlar-dropdown:request-close', this._onRequestClose);
		this.dom.addEventListener('ashlar-dropdown:request-toggle', this._onRequestToggle);
		this.dom.addEventListener('keydown', this._onKeydown);

		this._onToggleOpen = function (e) {
			if (!e.detail || e.detail.target !== self.toggleEl) return;
			if (self.triggerBtn) self.triggerBtn.setAttribute('aria-expanded', 'true');
			if (typeof self.toggleEl.showPopover === 'function') self.toggleEl.showPopover();
			self._initMenuAria();
			self._reposition();
			self._addOutsideClickListener();
			self._addScrollRepositionListener();
			self._addResizeCloseListener();
			dispatch(dom, 'ashlar-dropdown:open', { target: e.detail.target });
		};

		this._onToggleClose = function (e) {
			if (!e.detail || e.detail.target !== self.toggleEl) return;
			if (self.triggerBtn) self.triggerBtn.setAttribute('aria-expanded', 'false');
			self._removeOutsideClickListener();
			self._removeScrollRepositionListener();
			self._removeResizeCloseListener();
			self.toggleEl.style.top = '';
			self.toggleEl.style.left = '';
			self.toggleEl.removeAttribute('data-ashlar-dropdown-placement');
			// :popover-open guard — a boot-opened menu (persist/static "open") was never shown via showPopover()
			if (typeof self.toggleEl.hidePopover === 'function' && self.toggleEl.matches(':popover-open')) self.toggleEl.hidePopover();
			dispatch(dom, 'ashlar-dropdown:close', { target: e.detail.target });
		};

		if (this.toggleEl) {
			this.toggleEl.addEventListener('ashlar-toggle:open', this._onToggleOpen);
			this.toggleEl.addEventListener('ashlar-toggle:close', this._onToggleClose);
		}

		return this;
	}

	// ─── Menu Items & ARIA Helpers ─────────────────────────────

	AshlarDropdown.prototype._initMenuAria = function () {
		if (!this.toggleEl) return;
		const listItems = this.toggleEl.querySelectorAll('li');
		for (const li of listItems) {
			li.setAttribute('role', 'none');
		}
		const items = this._getMenuItems();
		for (let i = 0; i < items.length; i++) {
			items[i].setAttribute('role', 'menuitem');
			items[i].setAttribute('tabindex', i === 0 ? '0' : '-1');
		}
	};

	AshlarDropdown.prototype._getMenuItems = function () {
		if (!this.toggleEl) return [];
		return Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])'));
	};

	AshlarDropdown.prototype._focusItem = function (items, index) {
		for (let i = 0; i < items.length; i++) {
			items[i].setAttribute('tabindex', i === index ? '0' : '-1');
		}
		if (items[index]) {
			items[index].focus();
		}
	};

	// ─── Positioning ───────────────────────────────────────────

	AshlarDropdown.prototype._reposition = function () {
		if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
		const rect = this.triggerBtn.getBoundingClientRect();
		const size = measureHidden(this.toggleEl);
		const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--size-xs')) * 16 || 4;
		const position = this.position || DEFAULT_POSITION;
		const p = computePlacement(rect, size, position, gap);
		const topStr = p.top + 'px';
		const leftStr = p.left + 'px';
		if (this.toggleEl.style.top !== topStr) this.toggleEl.style.top = topStr;
		if (this.toggleEl.style.left !== leftStr) this.toggleEl.style.left = leftStr;
		if (this.toggleEl.getAttribute('data-ashlar-dropdown-placement') !== p.placement) {
			this.toggleEl.setAttribute('data-ashlar-dropdown-placement', p.placement);
		}
	};

	// ─── Outside click ─────────────────────────────────────────

	AshlarDropdown.prototype._addOutsideClickListener = function () {
		if (this._boundDocClick) return;
		const self = this;
		this._boundDocClick = function (e) {
			if (self.dom.contains(e.target) && e.target !== self.toggleEl) return;
			if (self.toggleEl && self.toggleEl.contains(e.target)) {
				if (e.target !== self.toggleEl || !e.isTrusted || !(e.detail > 0)) return;
				const r = self.toggleEl.getBoundingClientRect();
				if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
			}
			if (self.toggleEl && self.toggleEl.getAttribute('data-ashlar-toggle') === 'open') {
				self.toggleEl.setAttribute('data-ashlar-toggle', 'close');
			}
		};
		self._docClickTimeout = setTimeout(function () {
			self._docClickTimeout = null;
			document.addEventListener('click', self._boundDocClick);
		}, 0);
	};

	AshlarDropdown.prototype._removeOutsideClickListener = function () {
		if (this._docClickTimeout) {
			clearTimeout(this._docClickTimeout);
			this._docClickTimeout = null;
		}
		if (this._boundDocClick) {
			document.removeEventListener('click', this._boundDocClick);
			this._boundDocClick = null;
		}
	};

	// ─── Scroll → reposition ──────────────────────────────────

	AshlarDropdown.prototype._addScrollRepositionListener = function () {
		const self = this;
		this._scrollRepositionRaf = null;
		this._boundScrollReposition = function () {
			if (self._scrollRepositionRaf) return;
			self._scrollRepositionRaf = requestAnimationFrame(function () {
				self._scrollRepositionRaf = null;
				self._reposition();
			});
		};
		window.addEventListener('scroll', this._boundScrollReposition, { passive: true, capture: true });
	};

	AshlarDropdown.prototype._removeScrollRepositionListener = function () {
		if (this._scrollRepositionRaf) {
			cancelAnimationFrame(this._scrollRepositionRaf);
			this._scrollRepositionRaf = null;
		}
		if (this._boundScrollReposition) {
			window.removeEventListener('scroll', this._boundScrollReposition, { capture: true });
			this._boundScrollReposition = null;
		}
	};

	// ─── Resize → close ───────────────────────────────────────

	AshlarDropdown.prototype._addResizeCloseListener = function () {
		const self = this;
		this._boundResizeClose = function () {
			if (self.toggleEl && self.toggleEl.getAttribute('data-ashlar-toggle') === 'open') {
				self.toggleEl.setAttribute('data-ashlar-toggle', 'close');
			}
		};
		window.addEventListener('resize', this._boundResizeClose);
	};

	AshlarDropdown.prototype._removeResizeCloseListener = function () {
		if (this._boundResizeClose) {
			window.removeEventListener('resize', this._boundResizeClose);
			this._boundResizeClose = null;
		}
	};

	// ─── Destroy ───────────────────────────────────────────────

	AshlarDropdown.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this.dom.removeEventListener('ashlar-dropdown:request-open', this._onRequestOpen);
		this.dom.removeEventListener('ashlar-dropdown:request-close', this._onRequestClose);
		this.dom.removeEventListener('ashlar-dropdown:request-toggle', this._onRequestToggle);
		this.dom.removeEventListener('keydown', this._onKeydown);
		this._removeOutsideClickListener();
		this._removeScrollRepositionListener();
		this._removeResizeCloseListener();
		if (this.toggleEl && typeof this.toggleEl.hidePopover === 'function' && this.toggleEl.matches(':popover-open')) {
			this.toggleEl.hidePopover();
		}
		if (this.toggleEl) {
			this.toggleEl.removeAttribute('data-ashlar-dropdown-placement');
			this.toggleEl.removeEventListener('ashlar-toggle:open', this._onToggleOpen);
			this.toggleEl.removeEventListener('ashlar-toggle:close', this._onToggleClose);
		}
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarDropdown, 'ashlar-dropdown', {
		attributes: ATTRIBUTES
	});
})();
