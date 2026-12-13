/* Live Networks — ashlar-toast (side-accent with icons) */
import { guardBody, cloneTemplateScoped, fill, registerComponent, defineAttrs, attrSpec, attrInt } from '../../core';

(function () {
	const DOM_SELECTOR = "data-ashlar-toast";
	const DOM_ATTRIBUTE = "ashlarToast";
	const TEMPLATE_NAME = "ashlar-toast-item";

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-toast':         { type: 'marker', description: 'Initializes the toast notifications container' },
		'data-ashlar-toast-timeout': { prop: 'timeoutDefault', type: 'integer', read: attrInt, fallback: 6000, min: 500, description: 'Default auto-dismiss timeout in ms' },
		'data-ashlar-toast-max':     { prop: 'max', type: 'integer', read: attrInt, fallback: 5, min: 1, description: 'Maximum visible concurrent toast notifications' },
		'data-ashlar-toast-close':   { type: 'trigger', description: 'Click dismiss trigger inside a toast item' },
		'data-ashlar-toast-item':    { type: 'marker', description: 'Individual toast notification element' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function _promoteTopLayer(container) {
		if (!container || !(container instanceof HTMLElement)) return;
		if (!container.hasAttribute('popover')) {
			container.setAttribute('popover', 'manual');
		}
		if (typeof container.showPopover === 'function') {
			if (container.matches(':popover-open')) {
				try { container.hidePopover(); } catch (_) {}
			}
			try { container.showPopover(); } catch (_) {}
		}
	}

	function _demoteTopLayerIfEmpty(container) {
		if (!container || !(container instanceof HTMLElement)) return;
		const items = container.querySelectorAll("[data-ashlar-toast-item]");
		if (items.length === 0) {
			if (typeof container.hidePopover === 'function' && container.matches(':popover-open')) {
				try { container.hidePopover(); } catch (_) {}
			}
		}
	}

	function AshlarToast(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		const items = Array.from(dom.querySelectorAll("[data-ashlar-toast-item]"));
		while (items.length > this.max) dom.removeChild(items.shift());
		for (const li of items) _hydrateLI(li, this);

		if (items.length > 0) {
			_promoteTopLayer(dom);
		}

		return this;
	}

	AshlarToast.prototype.enqueue = function (opts) {
		if (!opts) return;
		const li = _buildItem(opts, this.dom);
		if (!li) return;
		const timeout = Number.isFinite(opts.timeout) ? opts.timeout : this.timeoutDefault;
		_append(this, li);
		if (timeout > 0) li._timer = setTimeout(() => _dismiss(li), timeout);
	};

	AshlarToast.prototype.clear = function () {
		for (const child of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]"))) {
			_dismiss(child);
		}
	};

	AshlarToast.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		for (const li of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]"))) {
			_dismiss(li);
		}
		_demoteTopLayerIfEmpty(this.dom);
		delete this.dom[DOM_ATTRIBUTE];
	};

	function _buildItem(opts, container) {
		const type = ((opts.type || "") + "").trim().toLowerCase();
		const fragment = cloneTemplateScoped(container, TEMPLATE_NAME, 'ashlar-toast');
		if (!fragment) {
			console.warn('[ashlar-toast] Template "' + TEMPLATE_NAME + '" not found');
			return null;
		}

		// fill() runs on the DocumentFragment, BEFORE extracting the <li>.
		// data-ashlar-attr="class:type" sits on the template root <li>; fill()'s
		// querySelectorAll never matches its own root, and here the fragment is
		// the root, so the <li> (its child) is a matched descendant and gets
		// class="{type}". title/message data-ashlar-field targets are descendants
		// too, so one call resolves all three.
		fill(fragment, {
			type: type,
			title: opts.title,
			message: typeof opts.message === 'string' ? opts.message : undefined
		});

		const li = fragment.firstElementChild;
		if (!li) return null;

		// Items are addressed by [data-ashlar-toast-item] everywhere (eviction / clear / destroy / hydration) — stamp it if the consumer template omitted it.
		if (!li.hasAttribute('data-ashlar-toast-item')) li.setAttribute('data-ashlar-toast-item', '');

		// ORDERING: classList.add MUST follow fill(). fill set class via
		// setAttribute('class', type), which clobbers the whole attribute — a
		// pre-added .ashlar-enter would be wiped. Add the transient enter flag now.
		li.classList.add('ashlar-enter');

		const bodyEl = li.querySelector('[data-ashlar-field="message"]');
		if (bodyEl) _renderBody(bodyEl, opts);

		const closeBtn = li.querySelector('[data-ashlar-toast-close]');
		if (closeBtn) closeBtn.addEventListener('click', function () { _dismiss(li); });

		return li;
	}

	// Runtime DATA rendering only (arrays / error maps) — plain string
	// messages are already handled by fill()'s data-ashlar-field above.
	function _renderBody(bodyEl, opts) {
		if (Array.isArray(opts.message)) {
			const ul = document.createElement("ul");
			for (const msg of opts.message) {
				const lie = document.createElement("li");
				lie.textContent = msg;
				ul.appendChild(lie);
			}
			bodyEl.appendChild(ul);
		}
		if (opts.data && opts.data.errors) {
			const ul = document.createElement("ul");
			for (const err of Object.values(opts.data.errors).flat()) {
				const lie = document.createElement("li");
				lie.textContent = err;
				ul.appendChild(lie);
			}
			bodyEl.appendChild(ul);
		}
	}

	function _append(cmp, li) {
		// Evict by [data-ashlar-toast-item] — raw children include the nested <template> (recommended placement).
		const items = Array.from(cmp.dom.querySelectorAll("[data-ashlar-toast-item]"));
		while (items.length >= cmp.max && items.length > 0) cmp.dom.removeChild(items.shift());
		cmp.dom.appendChild(li);
		_promoteTopLayer(cmp.dom);
		requestAnimationFrame(() => li.classList.remove("ashlar-enter"));
	}

	function _dismiss(li) {
		if (!li || !li.parentNode) return;
		const container = li.parentNode;
		clearTimeout(li._timer);
		li.classList.remove("ashlar-enter");
		li.classList.add("ashlar-out");
		setTimeout(() => {
			if (li.parentNode) {
				li.parentNode.removeChild(li);
				_demoteTopLayerIfEmpty(container);
			}
		}, 200);
	}

	function _resolveContainer(detail) {
		let container = detail && detail.container;
		if (typeof container === "string") container = document.querySelector(container);
		if (!(container instanceof HTMLElement)) {
			container = document.querySelector("[" + DOM_SELECTOR + "]") || document.getElementById("ashlar-toast-container");
		}
		return container || null;
	}

	function _hydrateLI(li, cmp) {
		if (li._ashlarToastHydrated) return;
		li._ashlarToastHydrated = true;

		const closeBtn = li.querySelector('[data-ashlar-toast-close]');
		if (closeBtn) closeBtn.addEventListener('click', function () { _dismiss(li); });

		const timeout = +(li.getAttribute('data-ashlar-toast-timeout') ?? cmp.timeoutDefault);
		if (timeout > 0) li._timer = setTimeout(function () { _dismiss(li); }, timeout);
	}

	function _onEnqueue(e) {
		const detail = e.detail || {};
		const container = _resolveContainer(detail);
		if (!container) {
			console.warn('[ashlar-toast] No toast container found');
			return;
		}
		const cmp = container[DOM_ATTRIBUTE] || (container[DOM_ATTRIBUTE] = new AshlarToast(container));
		cmp.enqueue(detail);
	}

	function _onClear(e) {
		const detail = (e && e.detail) || {};
		if (detail.container) {
			const el = _resolveContainer(detail);
			if (el) {
				const cmp = el[DOM_ATTRIBUTE] || (el[DOM_ATTRIBUTE] = new AshlarToast(el));
				cmp.clear();
			}
		} else {
			const containers = document.querySelectorAll("[" + DOM_SELECTOR + "]");
			for (const el of Array.from(containers)) {
				const cmp = el[DOM_ATTRIBUTE] || (el[DOM_ATTRIBUTE] = new AshlarToast(el));
				cmp.clear();
			}
		}
	}

	guardBody(function () {
		window.addEventListener('ashlar-toast:enqueue', _onEnqueue);
		window.addEventListener('ashlar-toast:clear', _onClear);
		window.addEventListener('ashlar-modal:open', function () {
			const containers = document.querySelectorAll("[" + DOM_SELECTOR + "], #ashlar-toast-container");
			for (const container of Array.from(containers)) {
				if (container.querySelectorAll("[data-ashlar-toast-item]").length > 0) {
					_promoteTopLayer(container);
				}
			}
		});
	}, 'ashlar-toast');

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarToast, 'ashlar-toast', {
		attributes: ATTRIBUTES
	});
})();
