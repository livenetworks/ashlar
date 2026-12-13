import { registerComponent, dispatch, dispatchCancelable, defineAttrs, attrSpec, attrBool } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-nav';
	const DOM_ATTRIBUTE = 'ashlarNav';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-nav':       { effect: _syncAttribute, type: 'string', fallback: 'active', description: 'CSS class name applied to active navigation links' },
		'data-ashlar-nav-exact': { prop: 'exact', read: attrBool, effect: _syncAttribute, type: 'boolean', fallback: false, description: 'Match exact URL pathname instead of prefix matching' }
	};

	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// ─── pushState / replaceState singleton patch ──────────────
	history._ashlarNavCallbacks = history._ashlarNavCallbacks || [];

	if (!history._ashlarNavPatched) {
		const _origPushState = history.pushState;
		history.pushState = function () {
			_origPushState.apply(history, arguments);
			for (const cb of history._ashlarNavCallbacks) { cb(); }
		};
		const _origReplaceState = history.replaceState;
		history.replaceState = function () {
			_origReplaceState.apply(history, arguments);
			for (const cb of history._ashlarNavCallbacks) { cb(); }
		};
		history._ashlarNavPatched = true;
	}

	// ─── Component ─────────────────────────────────────────────

	function AshlarNav(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.activeClass = dom.getAttribute(DOM_SELECTOR) || 'active';

		this.updateHandler = () => this.update();

		// Listen to navigation events
		window.addEventListener('popstate', this.updateHandler);
		history._ashlarNavCallbacks.push(this.updateHandler);

		this.observer = null;

		// Perform initial highlight
		this.update();

		return this;
	}

	AshlarNav.prototype.update = function () {
		if (!this.activeClass) return;
		const before = dispatchCancelable(this.dom, 'ashlar-nav:before-update', { target: this.dom });
		if (before.defaultPrevented) return;

		const links = Array.from(this.dom.querySelectorAll('a'));
		const currentPath = window.location.pathname;
		const normalizedCurrent = _normalizeUrl(currentPath);
		const activeLinks = [];

		for (const link of links) {
			const href = link.getAttribute('href');
			if (!href || href === '#' || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
				link.classList.remove(this.activeClass);
				link.removeAttribute('aria-current');
				continue;
			}

			// Exclude external links
			if (link.hostname && link.hostname !== window.location.hostname) {
				link.classList.remove(this.activeClass);
				link.removeAttribute('aria-current');
				continue;
			}

			const normalizedHref = _normalizeUrl(href);
			const isExact = normalizedHref === normalizedCurrent;
			const isParent = !this.exact && normalizedHref !== '/' && normalizedCurrent.startsWith(normalizedHref + '/');

			if (isExact || isParent) {
				link.classList.add(this.activeClass);
				link.setAttribute('aria-current', 'page');
				activeLinks.push(link);
			} else {
				link.classList.remove(this.activeClass);
				link.removeAttribute('aria-current');
			}
		}

		dispatch(this.dom, 'ashlar-nav:update', { target: this.dom, activeLinks: activeLinks });
	};

	AshlarNav.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		if (this.observer) {
			this.observer.disconnect();
		}
		window.removeEventListener('popstate', this.updateHandler);
		const idx = history._ashlarNavCallbacks.indexOf(this.updateHandler);
		if (idx !== -1) {
			history._ashlarNavCallbacks.splice(idx, 1);
		}
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Helper Functions ──────────────────────────────────────

	function _normalizeUrl(url) {
		try {
			const urlObj = new URL(url, window.location.href);
			return urlObj.pathname.replace(/\/$/, '') || '/';
		} catch (e) {
			return url.replace(/\/$/, '') || '/';
		}
	}

	// ─── Attribute Sync ────────────────────────────────────────

	function _syncAttribute(el, attrName) {
		const instance = el[DOM_ATTRIBUTE];
		if (!instance) return;

		if (attrName === DOM_SELECTOR) {
			if (!el.hasAttribute(DOM_SELECTOR)) {
				instance.destroy();
				return;
			}
			const oldClass = instance.activeClass;
			const newClass = el.getAttribute(DOM_SELECTOR) || 'active';
			if (oldClass !== newClass) {
				const links = el.querySelectorAll('a');
				for (const link of links) {
					if (oldClass) link.classList.remove(oldClass);
				}
				instance.activeClass = newClass;
			}
		}

		instance.update();
	}

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarNav, 'ashlar-nav', {
		attributes: ATTRIBUTES,
		onSubtreeChange: function (host) {
			if (host[DOM_ATTRIBUTE]) host[DOM_ATTRIBUTE].update();
		}
	});
})();
