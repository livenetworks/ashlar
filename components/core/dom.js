import { warn } from './events.js';

// ─── Guard Body ────────────────────────────────────────

export function guardBody(setupFn, componentTag) {
	if (!document.body) {
		document.addEventListener('DOMContentLoaded', function () {
			guardBody(setupFn, componentTag);
		});
		warn('[' + componentTag + '] Script loaded before <body> — add "defer" to your <script> tag');
		return;
	}
	setupFn();
}

// ─── Visibility Check ─────────────────────────────────────

export function isVisible(el) {
	return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

/**
 * Determines whether a mouse click event should be ignored (modified click or non-primary button).
 * @param {MouseEvent|Object} [event]
 * @returns {boolean}
 */
export function shouldIgnoreClick(event) {
	if (!event) return true;
	if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return true;
	if (typeof event.button === 'number' && event.button !== 0) return true;
	return false;
}

/**
 * Checks if a target element is an active editable field or contenteditable element.
 * @param {Element|Object} [target]
 * @returns {boolean}
 */
export function isEditableTarget(target) {
	if (!target) return false;
	if (typeof target.closest === 'function') {
		return Boolean(target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])'));
	}
	const tag = String(target.tagName || '').toLowerCase();
	return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target.isContentEditable);
}

/**
 * Checks if a target element is disabled, aria-disabled, or inside an inert container.
 * @param {Element|Object} [target]
 * @returns {boolean}
 */
export function isTargetDisabled(target) {
	if (!target) return true;
	if (target.disabled || (typeof target.getAttribute === 'function' && target.getAttribute('aria-disabled') === 'true')) {
		return true;
	}
	if (typeof target.closest === 'function' && target.closest('[inert]')) {
		return true;
	}
	return false;
}

/**
 * Checks if a target element is connected, enabled, not inert, visible, and optionally supports an action method.
 * @param {Element} target
 * @param {string} [action]
 * @returns {boolean}
 */
export function isUsableTarget(target, action) {
	if (!target || !document.contains(target)) return false;
	if (isTargetDisabled(target)) return false;
	if (action && typeof target[action] !== 'function') return false;
	return isVisible(target);
}

const URL_ATTRS = new Set(['href', 'src', 'action', 'formaction', 'xlink:href', 'poster', 'data']);
const SAFE_URL_SCHEMES = /^(?:https?|mailto|tel):/i;
const SAFE_MEDIA_DATA_URL = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i;
const SCHEME_PREFIX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/**
 * Returns true if an attribute name is an inline event handler (on*) or srcdoc.
 */
export function isUnsafeAttrName(name) {
	if (!name || typeof name !== 'string') return false;
	const lower = name.trim().toLowerCase();
	return lower.startsWith('on') || lower === 'srcdoc';
}

/**
 * Returns true if an attribute carries a navigational or fetchable URL.
 */
export function isUrlAttr(name) {
	if (!name || typeof name !== 'string') return false;
	return URL_ATTRS.has(name.trim().toLowerCase());
}

/**
 * Validates URL values against unsafe schemes (e.g. javascript:, vbscript:, data:text/html).
 * Empty strings and relative URLs without a scheme are allowed. Object URLs
 * (blob:) are excluded from data bindings.
 */
export function isSafeUrl(value, attrName) {
	if (value == null) return true;
	const cleaned = String(value).replace(/[\u0000-\u0020\u007f]+/g, '');
	if (!cleaned) return true;
	if (!SCHEME_PREFIX.test(cleaned)) return true;
	if (SAFE_URL_SCHEMES.test(cleaned)) return true;
	const attr = attrName ? String(attrName).trim().toLowerCase() : '';
	if ((attr === 'src' || attr === 'poster') && SAFE_MEDIA_DATA_URL.test(cleaned)) {
		return true;
	}
	return false;
}

/**
 * Checks if a link click should be intercepted by client-side routing.
 * Must be standard navigation click (left button, no modifiers), same origin,
 * safe URL scheme, not mailto/tel, and not pure hash/empty.
 *
 * @param {MouseEvent} event
 * @param {HTMLAnchorElement} anchor
 * @returns {boolean}
 */
export function shouldInterceptLink(event, anchor) {
	if (!event || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
		return false;
	}
	if (!anchor) return false;
	const rawHref = anchor.getAttribute('href');
	if (!rawHref) return false;
	const href = rawHref.trim();
	if (!href || !isSafeUrl(href, 'href')) return false;
	const target = anchor.getAttribute('target');
	if (target && target.trim().toLowerCase() !== '_self') return false;
	if (anchor.hasAttribute('download')) return false;
	const cleaned = href.replace(/[\u0000-\u0020\u007f]+/g, '');
	if (/^(?:mailto|tel):/i.test(cleaned)) return false;
	if (href === '#' || href.startsWith('#')) return false;
	const loc = (typeof window !== 'undefined' && window.location) ? window.location : null;
	if (loc && loc.origin && loc.origin !== 'null') {
		try {
			const resolved = new URL(href, loc.href || loc.origin);
			if (resolved.origin === 'null' || (resolved.protocol !== 'http:' && resolved.protocol !== 'https:')) {
				return false;
			}
			if (resolved.origin !== loc.origin) return false;
		} catch (_) {
			return false;
		}
	} else {
		if (/^\/\//.test(cleaned)) return false;
		if (loc && anchor.hostname && anchor.hostname !== loc.hostname) return false;
	}
	return true;
}

/**
 * Read the raw machine value behind a formatted cell/item display.
 * Returns the `data-ashlar-value` attribute if present, else trimmed textContent.
 * Single read path for value-based sort/filter across components.
 */
export function readValue(el) {
	if (el.hasAttribute('value')) {
		return el.getAttribute('value');
	}
	if (el.hasAttribute('data-ashlar-value')) {
		return el.getAttribute('data-ashlar-value');
	}
	if (el.tagName === 'TIME' && el.hasAttribute('datetime')) {
		return el.getAttribute('datetime');
	}
	return el.textContent.trim();
}

// ─── Native Hidden State with Authored Markup Restoration ──

export function setHidden(saved, el, hidden) {
	if (!el) return;
	if (!saved.has(el)) {
		const legacyHidden = el.classList.contains('hidden');
		saved.set(el, { hidden: el.getAttribute('hidden'), legacyHidden });
		if (legacyHidden) el.classList.remove('hidden');
	}
	el.hidden = hidden;
}

export function restoreHidden(saved, el) {
	const state = saved.get(el);
	if (!state) return;
	if (state.hidden === null) el.removeAttribute('hidden');
	else el.setAttribute('hidden', state.hidden);
	if (state.legacyHidden) el.classList.add('hidden');
	saved.delete(el);
}

// ─── Document Order Comparator ──────────────────────────────

/**
 * Array.prototype.sort comparator for document (tree) order.
 * a.compareDocumentPosition(b) describes b relative to a:
 * FOLLOWING → a sorts first (-1); PRECEDING → a sorts after (1); same node → 0.
 */
export function compareDocumentOrder(a, b) {
	if (a === b) return 0;
	const pos = a.compareDocumentPosition(b);
	if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
	if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
	return 0;
}

// ─── Table Column Headers ───────────────────────────────────

/**
 * The column-header cells of a table host: the <th> of the last <tr> of its <thead>.
 * @param {Element} host - element that contains the table
 * @returns {HTMLTableCellElement[]}
 */
export function columnHeaderCells(host) {
	const thead = host.querySelector('thead');
	const row = thead ? thead.querySelector('tr:last-child') : null;
	return row ? Array.from(row.querySelectorAll('th')) : [];
}

// ─── Number Value Writer ────────────────────────────────────

/**
 * Writes a number into a display element: the raw value in data-ashlar-value (and the value of a <data>), the
 * display through its ashlar-number instance when it has one, else as text. null or NaN clears all three.
 * @param {Element|null} el
 * @param {number|null} val
 */
export function setNumberValue(el, val) {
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
