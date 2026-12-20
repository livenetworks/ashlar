import { dispatch, dispatchCancelable, computePlacement, measureHidden, isVisible, registerComponent } from '../../core';
import {
	pushFloatingOverlay,
	removeFloatingOverlay,
	isPointInsideOverlay,
	isEventInDescendantOverlay,
	closeDescendantOverlays
} from '../../core/floating-stack.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-popover';
	const DOM_ATTRIBUTE = 'ashlarPopover';
	const TRIGGER_SELECTOR = 'data-ashlar-popover-for';
	const POSITION_SELECTOR = 'data-ashlar-popover-position';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-popover':           { type: 'enum', values: ['open', 'close'], fallback: 'close', effect: _syncAttribute, description: 'Control state of the popover' },
		'data-ashlar-popover-for':       { type: 'string', description: 'Target element ID that this trigger controls' },
		'data-ashlar-popover-position':  { type: 'enum', values: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'left-start', 'left-end', 'right', 'right-start', 'right-end'], fallback: 'bottom', description: 'Preferred positioning anchor' },
		'data-ashlar-popover-placement': { type: 'enum', values: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'left-start', 'left-end', 'right', 'right-start', 'right-end'], description: 'Active calculated placement applied at runtime' },
		'data-ashlar-floating-stacked':  { type: 'marker', description: 'Runtime marker applied to stacked floating overlays to suppress duplicate top-layer backdrops' }
	};

	// ─── Component ─────────────────────────────────────────────

	function AshlarPopover(dom) {
		this.dom = dom;
		this.isOpen = dom.getAttribute(DOM_SELECTOR) === 'open';
		this.trigger = null;
		this._previousFocus = null;
		this._boundDocClick = null;
		this._docClickTimeout = null;
		this._boundReposition = null;
		this._dismissReason = null;
		this._destroying = false;

		const self = this;
		this._overlayEntry = {
			panel: dom,
			host: dom,
			getTrigger: function () { return self.trigger; },
			onEscape: function () {
				self._dismissReason = 'escape';
				self.close();
			},
			onAncestorClose: function () {
				self._dismissReason = 'ancestor';
				self.close();
			}
		};
		this._onRequestOpen = function (e) {
			const trigger = e.detail && e.detail.trigger ? e.detail.trigger : null;
			self.open(trigger);
		};
		this._onRequestClose = function () {
			self.close();
		};
		this._onRequestToggle = function (e) {
			const trigger = e.detail && e.detail.trigger ? e.detail.trigger : null;
			self.toggle(trigger);
		};

		this._onNativeToggle = function (e) {
			if (e.target !== self.dom) return;
			if (e.newState === 'closed' && self.isOpen) {
				self._applyClose();
				self.dom.setAttribute(DOM_SELECTOR, 'closed');
			}
		};

		dom.addEventListener('ashlar-popover:request-open', this._onRequestOpen);
		dom.addEventListener('ashlar-popover:request-close', this._onRequestClose);
		dom.addEventListener('ashlar-popover:request-toggle', this._onRequestToggle);
		dom.addEventListener('toggle', this._onNativeToggle);

		// Make the popover container itself programmatically focusable
		// as a fallback when it has no focusable children.
		if (!dom.hasAttribute('tabindex')) {
			dom.setAttribute('tabindex', '-1');
		}
		if (!dom.hasAttribute('role')) {
			dom.setAttribute('role', 'dialog');
		}
		// Popover API gives no implicit ARIA role and no focus management —
		// unlike <dialog>, everything above/below this line stays manual.
		if (!dom.hasAttribute('popover')) {
			dom.setAttribute('popover', 'manual');
		}

		// If the markup says open at boot, sync immediately.
		if (this.isOpen) {
			this._applyOpen(null);
		}

		return this;
	}

	AshlarPopover.prototype.open = function (trigger) {
		if (this.isOpen) return;
		this.trigger = trigger || null;
		this.dom.setAttribute(DOM_SELECTOR, 'open');
	};

	AshlarPopover.prototype.close = function () {
		if (!this.isOpen) return;
		this.dom.setAttribute(DOM_SELECTOR, 'closed');
	};

	AshlarPopover.prototype.toggle = function (trigger) {
		if (this.isOpen) {
			this.close();
		} else {
			this.open(trigger);
		}
	};

	// ─── Apply open/close (called from _syncAttribute) ─────────

	AshlarPopover.prototype._applyOpen = function (trigger) {
		this.isOpen = true;
		this._dismissReason = null;
		if (trigger) this.trigger = trigger;
		this._previousFocus = document.activeElement;

		// Promote to the top layer so position:fixed coordinates are reliable
		// regardless of any ancestor with `transform`, `contain`, or `overflow: hidden`.
		if (typeof this.dom.showPopover === 'function' && this.dom.isConnected && !this.dom.matches(':popover-open')) {
			this.dom.showPopover();
		}

		// Measure (works even though it just got `display: block` by the
		// attribute switch — measureHidden is safe either way).
		const size = measureHidden(this.dom);

		// Position relative to the trigger (if any).
		if (this.trigger) {
			const rect = this.trigger.getBoundingClientRect();
			const preferred = this.dom.getAttribute(POSITION_SELECTOR) || 'bottom';
			const placement = computePlacement(rect, size, preferred, 8);
			// Inline coordinates are unavoidable for floating UI; CSS
			// supplies position:fixed via the co-located scss, JS only
			// writes `top`/`left`. This is consistent with ashlar-dropdown.
			this.dom.style.top = placement.top + 'px';
			this.dom.style.left = placement.left + 'px';
			this.dom.setAttribute('data-ashlar-popover-placement', placement.placement);
			this.trigger.setAttribute('aria-expanded', 'true');
		}

		// Focus management — first visible focusable owned by this popover, or popover itself.
		const self = this;
		const allFocusable = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
		const focusable = Array.prototype.find.call(allFocusable, function (el) {
			return el.closest('[data-ashlar-popover]') === self.dom && isVisible(el);
		});
		if (focusable) {
			focusable.focus();
		} else {
			this.dom.focus();
		}

		// Outside-click listener (delayed by one tick so the opening
		// click doesn't immediately close).
		this._boundDocClick = function (e) {
			if (isPointInsideOverlay(self.dom, e)) return;
			if (self.trigger && self.trigger.contains(e.target)) return;
			if (isEventInDescendantOverlay(self._overlayEntry, e)) return;
			self._dismissReason = 'outside';
			self.close();
		};
		self._docClickTimeout = setTimeout(function () {
			self._docClickTimeout = null;
			document.addEventListener('click', self._boundDocClick);
		}, 0);

		// Reposition on scroll/resize while open.
		this._repositionRaf = null;
		this._performReposition = function () {
			if (!self.trigger || !document.contains(self.dom)) return;
			const r = self.trigger.getBoundingClientRect();
			const sz = measureHidden(self.dom);
			const preferred = self.dom.getAttribute(POSITION_SELECTOR) || 'bottom';
			const p = computePlacement(r, sz, preferred, 8);
			const topStr = p.top + 'px';
			const leftStr = p.left + 'px';
			if (self.dom.style.top !== topStr) self.dom.style.top = topStr;
			if (self.dom.style.left !== leftStr) self.dom.style.left = leftStr;
			if (self.dom.getAttribute('data-ashlar-popover-placement') !== p.placement) {
				self.dom.setAttribute('data-ashlar-popover-placement', p.placement);
			}
		};
		this._boundReposition = function () {
			if (self._repositionRaf) return;
			self._repositionRaf = requestAnimationFrame(function () {
				self._repositionRaf = null;
				self._performReposition();
			});
		};
		window.addEventListener('scroll', this._boundReposition, { passive: true, capture: true });
		window.addEventListener('resize', this._boundReposition);

		pushFloatingOverlay(this._overlayEntry);

		dispatch(this.dom, 'ashlar-popover:open', {
			popoverId: this.dom.id,
			target: this.dom,
			trigger: this.trigger
		});
	};

	AshlarPopover.prototype._applyClose = function () {
		const reason = this._dismissReason;
		this._dismissReason = null;
		const activeBeforeHide = typeof document !== 'undefined' ? document.activeElement : null;
		this.isOpen = false;

		closeDescendantOverlays(this._overlayEntry);

		if (this._repositionRaf) {
			cancelAnimationFrame(this._repositionRaf);
			this._repositionRaf = null;
		}

		if (this._docClickTimeout) {
			clearTimeout(this._docClickTimeout);
			this._docClickTimeout = null;
		}
		if (this._boundDocClick) {
			document.removeEventListener('click', this._boundDocClick);
			this._boundDocClick = null;
		}
		if (this._boundReposition) {
			window.removeEventListener('scroll', this._boundReposition, { capture: true });
			window.removeEventListener('resize', this._boundReposition);
			this._boundReposition = null;
		}

		// Clear positioning inline styles so re-open re-measures cleanly.
		this.dom.style.top = '';
		this.dom.style.left = '';
		this.dom.removeAttribute('data-ashlar-popover-placement');

		if (this.trigger) {
			this.trigger.setAttribute('aria-expanded', 'false');
		}

		const focusWasInside = Boolean(activeBeforeHide && (this.dom.contains(activeBeforeHide) || activeBeforeHide === document.body));

		// Exit the top layer.
		if (typeof this.dom.hidePopover === 'function' && this.dom.matches(':popover-open')) {
			this.dom.hidePopover();
		}

		// Remove from shared floating overlay stack and re-sync backdrops.
		removeFloatingOverlay(this._overlayEntry);

		// Restore focus on Escape or programmatic close from inside; never yank
		// focus on outside-click, ancestor cascade, or destroy().
		if (!this._destroying && reason !== 'outside' && reason !== 'ancestor') {
			if (reason === 'escape' || focusWasInside) {
				if (this.trigger && this.trigger.isConnected && isVisible(this.trigger)) {
					this.trigger.focus();
				} else if (this._previousFocus && this._previousFocus.isConnected && isVisible(this._previousFocus)) {
					this._previousFocus.focus();
				}
			}
		}
		this._previousFocus = null;

		dispatch(this.dom, 'ashlar-popover:close', {
			popoverId: this.dom.id,
			target: this.dom,
			trigger: this.trigger
		});
		this.trigger = null;
	};

	AshlarPopover.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this._destroying = true;
		this.dom.removeEventListener('ashlar-popover:request-open', this._onRequestOpen);
		this.dom.removeEventListener('ashlar-popover:request-close', this._onRequestClose);
		this.dom.removeEventListener('ashlar-popover:request-toggle', this._onRequestToggle);
		this.dom.removeEventListener('toggle', this._onNativeToggle);
		if (this.isOpen) this._applyClose();
		else removeFloatingOverlay(this._overlayEntry);
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Trigger Component ─────────────────────────────────────

	function AshlarPopoverTrigger(dom) {
		this.dom = dom;
		const popoverId = dom.getAttribute(TRIGGER_SELECTOR);
		dom.setAttribute('aria-haspopup', 'dialog');
		dom.setAttribute('aria-expanded', 'false');
		dom.setAttribute('aria-controls', popoverId);

		const self = this;
		this._onClick = function (e) {
			if (e.ctrlKey || e.metaKey || e.button === 1) return;
			e.preventDefault();
			const target = document.getElementById(popoverId);
			if (!target) return;
			if (target[DOM_ATTRIBUTE]) {
				target[DOM_ATTRIBUTE].trigger = dom;
			}
			const current = target.getAttribute(DOM_SELECTOR);
			target.setAttribute(DOM_SELECTOR, current === 'open' ? 'closed' : 'open');
		};
		dom.addEventListener('click', this._onClick);
		return this;
	}

	AshlarPopoverTrigger.prototype.destroy = function () {
		this.dom.removeEventListener('click', this._onClick);
		delete this.dom[DOM_ATTRIBUTE + 'Trigger'];
	};

	// ─── Registration ──────────────────────────────────────────

	function _syncAttribute(el) {
		const instance = el[DOM_ATTRIBUTE];
		if (!instance) return;

		const value = el.getAttribute(DOM_SELECTOR);
		const shouldBeOpen = value === 'open';

		if (shouldBeOpen === instance.isOpen) return;

		if (shouldBeOpen) {
			const before = dispatchCancelable(el, 'ashlar-popover:before-open', {
				popoverId: el.id,
				target: el,
				trigger: instance.trigger
			});
			if (before.defaultPrevented) {
				el.setAttribute(DOM_SELECTOR, 'closed');
				return;
			}
			instance._applyOpen(instance.trigger);
		} else {
			const before = dispatchCancelable(el, 'ashlar-popover:before-close', {
				popoverId: el.id,
				target: el,
				trigger: instance.trigger
			});
			if (before.defaultPrevented) {
				instance._dismissReason = null;
				el.setAttribute(DOM_SELECTOR, 'open');
				return;
			}
			instance._applyClose();
		}
	}

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarPopover, 'ashlar-popover', {
		attributes: ATTRIBUTES
	});

	registerComponent(TRIGGER_SELECTOR, DOM_ATTRIBUTE + 'Trigger', AshlarPopoverTrigger, 'ashlar-popover-trigger');
})();

