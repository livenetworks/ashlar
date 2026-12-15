import { registerComponent, observeLifecycle, dispatch, hashGet, hashSet, hashParse, hashLinkClick } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-ui-coordinator';
	const DOM_ATTRIBUTE = 'ashlarUiCoordinator';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-ui-coordinator': {
			type: 'marker',
			description: 'Mounts UI coordinator mediating global hash-routing, modals, and toasts'
		}
	};

	// ─── Hash Navigation (Anchors & hashchange) ─────────────

	document.addEventListener('click', function (e) {
		if (e.ctrlKey || e.metaKey || e.button === 1) return;

		const hashAnchor = e.target.closest('a[href^="#"]');
		if (!hashAnchor) return;

		const rawHref = hashAnchor.getAttribute('href');
		const map = hashParse(rawHref);

		for (const ns in map) {
			const modal = document.getElementById(ns);
			if (modal && modal.ashlarModal) {
				if (!hashLinkClick(e)) return;
				hashSet(ns, map[ns]);
				if (!modal.ashlarModal.isOpen) {
					dispatch(modal, 'ashlar-modal:request-open', {});
				}
				return;
			}
		}
	});

	function _openIfClosed(modal) {
		if (!modal || !modal.ashlarModal) return;
		if (!modal.ashlarModal.isOpen && modal.getAttribute('data-ashlar-modal') !== 'open') {
			dispatch(modal, 'ashlar-modal:request-open', {});
		}
	}

	function _syncSingleModal(modal) {
		if (!modal || !modal.id || !location.hash) return;
		const map = hashParse(location.hash);
		if (!(modal.id in map)) return;
		if (modal.ashlarModal) {
			_openIfClosed(modal);
		} else {
			queueMicrotask(function () {
				if (modal.isConnected && modal.ashlarModal && (modal.id in hashParse(location.hash))) {
					_openIfClosed(modal);
				}
			});
		}
	}

	function _syncHashModals() {
		const hash = location.hash;
		if (!hash) return;

		const map = hashParse(hash);
		for (const ns in map) {
			const modal = document.getElementById(ns);
			if (modal) _syncSingleModal(modal);
		}
	}

	function _closeTransientOverlays(excludeRoot) {
		const dropdowns = document.querySelectorAll('[data-ashlar-dropdown]');
		for (let i = 0; i < dropdowns.length; i++) {
			const dd = dropdowns[i];
			if (excludeRoot && excludeRoot.contains(dd)) continue;
			if (dd.querySelector('[data-ashlar-toggle="open"]')) {
				dd.dispatchEvent(new CustomEvent('ashlar-dropdown:request-close', { bubbles: false }));
			}
		}

		const popovers = document.querySelectorAll('[data-ashlar-popover="open"]');
		for (let j = 0; j < popovers.length; j++) {
			const pop = popovers[j];
			if (excludeRoot && excludeRoot.contains(pop)) continue;
			pop.dispatchEvent(new CustomEvent('ashlar-popover:request-close', { bubbles: false }));
		}
	}

	function _closeMobileShellDrawers() {
		if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
		if (!window.matchMedia('(max-width: 767.98px)').matches) return;

		const sidebars = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
		for (let i = 0; i < sidebars.length; i++) {
			const sidebar = sidebars[i];
			const escapedId = (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
				? CSS.escape(sidebar.id)
				: sidebar.id;
			const hasDrawerScrim = sidebar.classList.contains('app-sidebar')
				|| (sidebar.parentElement && sidebar.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + escapedId + '"][data-ashlar-toggle-action="close"]'));
			if (hasDrawerScrim) {
				sidebar.dispatchEvent(new CustomEvent('ashlar-toggle:request-close', { bubbles: false }));
			}
		}
	}

	window.addEventListener('hashchange', _syncHashModals);
	document.addEventListener('ashlar-router:navigated', function (e) {
		_syncHashModals();
		if (e && e.detail && !e.detail.isHydration) {
			_closeTransientOverlays(null);
			if (e.detail.region === '__primary__') {
				_closeMobileShellDrawers();
			}
		}
	});
	document.addEventListener('ashlar-modal:open', function (e) {
		_closeTransientOverlays(e && e.target ? e.target : null);
	});

	observeLifecycle({
		query: '[data-ashlar-modal]',
		onInit: _syncSingleModal
	});

	// ─── Modal Close Hash Cleanup ───────────────────────────

	document.addEventListener('ashlar-modal:close', function (e) {
		const modal = e.target;
		if (modal && modal.id && hashGet(modal.id) !== null) {
			hashSet(modal.id, null);
		}
	});

	// ─── AJAX Toast & Modal Auto-Close Mediation ───────────

	document.addEventListener('ashlar-ajax:success', function (e) {
		const detail = e.detail || {};
		const data = detail.data;

		// 1. Dispatch toast if server returned a message
		if (data && data.message) {
			const msg = data.message;
			dispatch(window, 'ashlar-toast:enqueue', {
				type: msg.type || 'success',
				title: msg.title || '',
				message: typeof msg === 'string' ? msg : (msg.body || '')
			});
		}

		// 2. If submitted inside a modal, close modal and clear URL hash
		const modal = e.target.closest('[data-ashlar-modal]');
		if (modal && modal.ashlarModal) {
			if (modal.id && hashGet(modal.id) !== null) {
				hashSet(modal.id, null);
			}
			dispatch(modal, 'ashlar-modal:request-close', {});
		}
	});

	document.addEventListener('ashlar-ajax:error', function (e) {
		const detail = e.detail || {};
		const data = detail.data;

		// Dispatch toast if server returned an error message
		if (data && data.message) {
			const msg = data.message;
			dispatch(window, 'ashlar-toast:enqueue', {
				type: msg.type || 'error',
				title: msg.title || '',
				message: typeof msg === 'string' ? msg : (msg.body || '')
			});
		}
	});

	// ─── Upload Toast Mediation ─────────────────────────────

	document.addEventListener('ashlar-upload:error', function (e) {
		const detail = e.detail || {};
		if (detail.message) {
			dispatch(window, 'ashlar-toast:enqueue', {
				type: 'error',
				title: '',
				message: detail.message
			});
		}
	});


	// ─── Component Constructor & Registration ──────────────

	function AshlarUiCoordinator(dom) {
		this.dom = dom;
		return this;
	}

	AshlarUiCoordinator.prototype.destroy = function () {
		delete this.dom[DOM_ATTRIBUTE];
	};

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarUiCoordinator, 'ashlar-ui-coordinator', {
		attributes: ATTRIBUTES,
		onInit: _syncHashModals
	});
})();
