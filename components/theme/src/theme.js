import { normalizeThemeConfig, resolveStoredAttributes } from './theme-model.js';

(function () {
	if (typeof window === 'undefined' || typeof document === 'undefined') return;

	const BOUND_KEY = typeof Symbol === 'function' ? Symbol.for('ashlar.theme.bound') : '__ashlarThemeBound__';
	const hasOwn = function (obj, prop) {
		return Boolean(obj) && Object.prototype.hasOwnProperty.call(obj, prop);
	};
	const isObjectOrFn = function (val) {
		return (typeof val === 'object' && val !== null) || typeof val === 'function';
	};

	const existingAshlar = window.Ashlar;
	const alreadyBound = Boolean(window[BOUND_KEY]) || (
		isObjectOrFn(existingAshlar) && (
			(hasOwn(existingAshlar, '_themeBound') && existingAshlar._themeBound === true) ||
			(hasOwn(existingAshlar, 'ashlarTheme') && isObjectOrFn(existingAshlar.ashlarTheme) && typeof existingAshlar.ashlarTheme.apply === 'function')
		)
	);
	if (alreadyBound) return;

	const capturedScript = document.currentScript || null;

	// ─── Attribute Contract (SSOT — scanned statically by scripts/sync-schemas.mjs) ───
	// eslint-disable-next-line no-unused-vars
	const ATTRIBUTES = {
		'data-ashlar-theme-config': { type: 'json', description: 'JSON array of theme bootstrap entries ({ key, attr, valid }) mapping localStorage keys to document.documentElement attributes' },
		'data-ashlar-theme-prefix': { type: 'string', fallback: 'ashlar', description: 'Storage key prefix for default theme axes ({prefix}-mode, {prefix}-skin, {prefix}-theme, {prefix}-density)' },
		'data-ashlar-mode': { type: 'enum', values: ['light', 'dark'], description: 'Color scheme polarity on root or scoped island' },
		'data-ashlar-skin': { type: 'enum', values: ['glass', 'outline', 'hairline', 'enterprise-edge'], description: 'Structural skin preset on root or scoped island' },
		'data-ashlar-theme': { type: 'enum', values: ['ocean', 'sunset', 'midnight', 'glass', 'aurora', 'violet', 'cyber', 'navy'], description: 'Brand palette preset on root or scoped island' },
		'data-ashlar-density': { type: 'enum', values: ['compact', 'comfortable', 'spacious'], description: 'Spatial and typographic density tier on root or scoped element' }
	};

	function _readAttr(attrName, root, scriptEl) {
		if (scriptEl && scriptEl.hasAttribute && scriptEl.hasAttribute(attrName)) {
			return scriptEl.getAttribute(attrName);
		}
		if (root && root.hasAttribute && root.hasAttribute(attrName)) {
			return root.getAttribute(attrName);
		}
		return null;
	}

	function _readConfigFromDom(root, scriptEl) {
		const rawConfig = _readAttr('data-ashlar-theme-config', root, scriptEl);
		const rawPrefix = _readAttr('data-ashlar-theme-prefix', root, scriptEl);
		return normalizeThemeConfig(rawConfig, rawPrefix);
	}

	function apply(customConfig, customPrefix) {
		const root = document.documentElement;
		if (!root) return [];
		const hasCustomConfig = customConfig != null && customConfig !== '';
		const hasCustomPrefix = customPrefix != null && customPrefix !== '';
		const entries = (hasCustomConfig || hasCustomPrefix)
			? normalizeThemeConfig(hasCustomConfig ? customConfig : null, hasCustomPrefix ? customPrefix : null)
			: _readConfigFromDom(root, capturedScript);
		const resolved = resolveStoredAttributes(entries, function (key) {
			return localStorage.getItem(key);
		});
		for (let i = 0; i < resolved.length; i++) {
			root.setAttribute(resolved[i].attr, resolved[i].value);
		}
		return resolved;
	}

	const api = { apply: apply };
	try {
		window[BOUND_KEY] = api;
	} catch (e) { /* ignore non-extensible window */ }

	if (window.Ashlar == null) {
		try {
			window.Ashlar = {};
		} catch (e) { /* ignore */ }
	}

	if (isObjectOrFn(window.Ashlar)) {
		if (!hasOwn(window.Ashlar, 'ashlarTheme') || window.Ashlar.ashlarTheme == null) {
			try {
				window.Ashlar.ashlarTheme = api;
			} catch (e) { /* ignore frozen namespace */ }
		}
		if (!hasOwn(window.Ashlar, '_themeBound')) {
			try {
				window.Ashlar._themeBound = true;
			} catch (e) { /* ignore frozen namespace */ }
		}
	}

	apply();
})();
