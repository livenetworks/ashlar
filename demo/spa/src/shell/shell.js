(function () {
	'use strict';

	function initShell() {
		const sidebar = document.getElementById('app-sidebar');
		const scrim = document.querySelector('.app-scrim');
		const offlineBanner = document.getElementById('offline-banner');

		function closeDrawerIfMobile() {
			if (sidebar && scrim && getComputedStyle(scrim).display !== 'none') {
				sidebar.setAttribute('data-ashlar-toggle', 'close');
			}
		}

		// Close mobile sidebar drawer after navigating
		document.addEventListener('ashlar-router:navigated', function () {
			closeDrawerIfMobile();
		});

		// Helper to force sync both stores
		function forceSyncBoth() {
			const packagesStoreEl = document.getElementById('packages');
			const tenantsStoreEl = document.getElementById('tenants');
			if (packagesStoreEl && packagesStoreEl.ashlarDataStore) packagesStoreEl.ashlarDataStore.fullReload();
			if (tenantsStoreEl && tenantsStoreEl.ashlarDataStore) tenantsStoreEl.ashlarDataStore.fullReload();
		}

		// Reset demo data trigger
		document.addEventListener('click', function (e) {
			const btn = e.target.closest('#reset-demo');
			if (!btn) return;
			fetch('../docuflow/api/reset').then(function (r) {
				if (!r.ok) throw new Error('HTTP ' + r.status);
				forceSyncBoth();
				window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
					detail: { type: 'success', title: 'Demo data', message: 'Demo data has been reset' }
				}));
			}).catch(function () {
				window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
					detail: { type: 'error', title: 'Demo data', message: 'Could not reset demo data' }
				}));
			});
		});

		// Offline banner logic wired to store offline/online events
		document.addEventListener('ashlar-data-store:offline', function () {
			if (offlineBanner) offlineBanner.classList.remove('hidden');
		});
		document.addEventListener('ashlar-data-store:online', function () {
			if (offlineBanner) offlineBanner.classList.add('hidden');
		});

		// API connector error display
		document.addEventListener('ashlar-api-connector:error', function (e) {
			const msg = (e.detail && e.detail.error) || 'Unknown error';
			const status = (e.detail && e.detail.status) || '';
			const region = document.querySelector('[data-view-error]');
			if (region) {
				const msgEl = region.querySelector('[data-view-error-msg]');
				if (msgEl) msgEl.textContent = (status ? status + ' — ' : '') + msg;
				region.removeAttribute('hidden');
			}
		});

		// View error retry trigger
		document.addEventListener('click', function (e) {
			const btn = e.target.closest('[data-view-retry]');
			if (!btn) return;
			const region = btn.closest('[data-view-error]');
			if (region) region.setAttribute('hidden', '');
			forceSyncBoth();
		});

		// Live appearance picker (mode, skin, theme, density)
		const root = document.documentElement;
		const picker = document.getElementById('spa-theme-picker');
		const axes = [
			{ btnAttr: 'data-spa-mode',    domAttr: 'data-ashlar-mode',    key: 'ashlar-spa-mode',    def: 'light' },
			{ btnAttr: 'data-spa-skin',    domAttr: 'data-ashlar-skin',    key: 'ashlar-spa-skin',    def: 'default' },
			{ btnAttr: 'data-spa-theme',   domAttr: 'data-ashlar-theme',   key: 'ashlar-spa-theme',   def: 'default' },
			{ btnAttr: 'data-spa-density', domAttr: 'data-ashlar-density', key: 'ashlar-spa-density', def: 'comfortable' }
		];

		function markActiveAppearance() {
			axes.forEach(function (axis) {
				const current = root.getAttribute(axis.domAttr) || axis.def;
				document.querySelectorAll('[' + axis.btnAttr + ']').forEach(function (btn) {
					if (btn.getAttribute(axis.btnAttr) === current) {
						btn.setAttribute('aria-current', 'true');
					} else {
						btn.removeAttribute('aria-current');
					}
				});
			});
		}

		markActiveAppearance();

		document.addEventListener('click', function (e) {
			for (let i = 0; i < axes.length; i++) {
				const axis = axes[i];
				const btn = e.target.closest('[' + axis.btnAttr + ']');
				if (!btn) continue;
				const value = btn.getAttribute(axis.btnAttr);
				if (value === 'default') {
					root.removeAttribute(axis.domAttr);
				} else {
					root.setAttribute(axis.domAttr, value);
				}
				try { localStorage.setItem(axis.key, value); } catch (_) { /* ignore */ }
				markActiveAppearance();
				if (picker && picker.ashlarPopover && picker.ashlarPopover.close) {
					picker.ashlarPopover.close();
				}
				return;
			}
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initShell);
	} else {
		initShell();
	}
})();
