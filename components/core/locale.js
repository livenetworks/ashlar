import { dispatch } from './events.js';
import { guardBody } from './dom.js';

// ─── Locale Detection ─────────────────────────────────────

export function getLocale(el) {
	const langEl = el ? el.closest('[lang]') : null;
	const raw = (langEl ? (langEl.getAttribute('lang') || langEl.lang) : null)
		|| (typeof document !== 'undefined' && document.documentElement ? (document.documentElement.getAttribute('lang') || document.documentElement.lang) : null)
		|| (typeof navigator !== 'undefined' ? navigator.language : null);
	return raw ? raw.trim() : 'en-US';
}

// ─── Shared Locale-Change Broadcaster ─────────────────────

export function ensureLocaleObserver() {
	if (typeof window === 'undefined') return;
	window.Ashlar = window.Ashlar || {};
	if (window.Ashlar._localeObserverBound) return;
	window.Ashlar._localeObserverBound = true;

	guardBody(function () {
		const observer = new MutationObserver(function () {
			dispatch(document, 'ashlar-core:locale-change', {});
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['lang'],
			subtree: true
		});
	}, 'ashlar-core');
}

// ─── Locale Fallback Registry ───────────────────────────────
const _localeFallbacks = {};

export function registerLocaleFallback(langPrefix, dictionary) {
	if (!langPrefix || typeof dictionary !== 'object') return;
	const prefix = langPrefix.toLowerCase().split('-')[0];
	_localeFallbacks[prefix] = dictionary;
}

export function getLocaleFallback(lang) {
	if (!lang) return null;
	const prefix = lang.toLowerCase().split('-')[0];
	return _localeFallbacks[prefix] || null;
}


if (typeof window !== 'undefined') {
	window.Ashlar = window.Ashlar || {};
	window.Ashlar.registerLocaleFallback = registerLocaleFallback;
	window.Ashlar.getLocaleFallback = getLocaleFallback;
	window.Ashlar.ensureLocaleObserver = ensureLocaleObserver;
}
