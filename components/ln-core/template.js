import { hasActiveDebug } from './events.js';
import { reorderChildren } from './reorder.js';

// ─── Template Cache ────────────────────────────────────────
// Weak, so a template that left the page is not kept alive by its name.
const _tmplCache = new Map();

/**
 * Clone a <template data-ln-template="name"> element.
 * The lookup is cached while the template stays in the document under that name.
 */
export function cloneTemplate(name, componentTag) {
	let tmpl = _tmplCache.has(name) ? _tmplCache.get(name).deref() : undefined;
	if (!tmpl || !tmpl.isConnected || tmpl.getAttribute('data-ln-template') !== name) {
		tmpl = document.querySelector('[data-ln-template="' + name + '"]');
		if (tmpl) _tmplCache.set(name, new WeakRef(tmpl));
		else _tmplCache.delete(name);
	}
	if (!tmpl) {
		console.warn('[' + (componentTag || 'ln-core') + '] Template "' + name + '" not found');
		return null;
	}
	return tmpl.content.cloneNode(true);
}

export function cloneTemplateScoped(root, name, componentTag) {
	if (root) {
		const local = root.querySelector('[data-ln-template="' + name + '"]');
		if (local) return local.content.cloneNode(true);
	}
	return cloneTemplate(name, componentTag);
}

// ─── Declarative DOM Binding ───────────────────────────────

const FILL_OWNER = '[data-ln-fillable], [data-ln-render-key]';

// A bound element belongs to the nearest fill target above it. A nested fillable gets its own
// ln-fill and a renderList row its own fillFn, so an outer fill leaves their elements alone. Starts at the parent: a fillable
// that carries a binding itself is written by the fill that contains it.
function _ownedByNested(root, el) {
	const parent = el.parentElement;
	const owner = parent ? parent.closest(FILL_OWNER) : null;
	return owner !== null && owner !== root && root.contains(owner);
}

// null clears, anything else is written as text, and only when it differs.
function _setText(el, value) {
	const text = value === null ? '' : String(value);
	if (el.textContent !== text) el.textContent = text;
}

export function fill(root, data) {
	if (!root || !data) return root;

	const nested = root.querySelector(FILL_OWNER) !== null;

	const fields = root.querySelectorAll('[data-ln-field]');
	for (let i = 0; i < fields.length; i++) {
		const el = fields[i];
		const value = data[el.getAttribute('data-ln-field')];
		if (value === undefined || (nested && _ownedByNested(root, el))) continue;
		_setText(el, value);
	}

	const attrs = root.querySelectorAll('[data-ln-attr]');
	for (let i = 0; i < attrs.length; i++) {
		const el = attrs[i];
		if (nested && _ownedByNested(root, el)) continue;
		const pairs = el.getAttribute('data-ln-attr').split(',');
		for (let j = 0; j < pairs.length; j++) {
			const parts = pairs[j].trim().split(':');
			if (parts.length !== 2) continue;
			const attr = parts[0].trim();
			const value = data[parts[1].trim()];
			if (value === undefined) continue;
			if (value === null) {
				el.removeAttribute(attr);
			} else {
				const text = String(value);
				if (el.getAttribute(attr) !== text) el.setAttribute(attr, text);
			}
		}
	}

	const shows = root.querySelectorAll('[data-ln-show]');
	for (let i = 0; i < shows.length; i++) {
		const el = shows[i];
		const prop = el.getAttribute('data-ln-show');
		if (prop in data && !(nested && _ownedByNested(root, el))) {
			el.classList.toggle('hidden', !data[prop]);
		}
	}

	const classes = root.querySelectorAll('[data-ln-class]');
	for (let i = 0; i < classes.length; i++) {
		const el = classes[i];
		if (nested && _ownedByNested(root, el)) continue;
		const pairs = el.getAttribute('data-ln-class').split(',');
		for (let j = 0; j < pairs.length; j++) {
			const parts = pairs[j].trim().split(':');
			if (parts.length !== 2) continue;
			const cls = parts[0].trim();
			const prop = parts[1].trim();
			if (prop in data) {
				el.classList.toggle(cls, !!data[prop]);
			}
		}
	}

	return root;
}

// ─── Event-driven fill fan-out ─────────────────────────────

export function lnFill(container, record) {
	if (container.matches && container.matches('[data-ln-form], [data-ln-fillable]')) {
		if (window.lnCore._debugSink) window.lnCore._debugSink('event', 'ln-fill', container, record ?? null);
		container.dispatchEvent(new CustomEvent('ln-fill', { detail: record ?? null, bubbles: true }));
	}
	const targets = container.querySelectorAll('[data-ln-form], [data-ln-fillable]');
	for (let i = 0; i < targets.length; i++) {
		if (window.lnCore._debugSink) window.lnCore._debugSink('event', 'ln-fill', targets[i], record ?? null);
		targets[i].dispatchEvent(new CustomEvent('ln-fill', { detail: record ?? null, bubbles: true }));
	}
	return container;
}

if (typeof window !== 'undefined') {
	window.lnCore = window.lnCore || {};
	if (!window.lnCore._fillBound) {
		window.lnCore._fillBound = true;
		document.addEventListener('ln-fill', function (e) {
			if (!e.target.matches || !e.target.matches('[data-ln-fillable]')) return;
			if (e.detail) {
				fill(e.target, e.detail);
			} else {
				const root = e.target;
				const nested = root.querySelector(FILL_OWNER) !== null;
				const fields = root.querySelectorAll('[data-ln-field]');
				for (let i = 0; i < fields.length; i++) {
					if (nested && _ownedByNested(root, fields[i])) continue;
					_setText(fields[i], null);
				}
			}
		});
	}
}

// ─── Template Text-Node Placeholders ──────────────────────

export function fillTemplate(clone, data) {
	if (!clone || !data) return clone;

	const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
	while (walker.nextNode()) {
		const node = walker.currentNode;
		if (node.textContent.indexOf('{{') !== -1) {
			node.textContent = node.textContent.replace(
				/\{\{\s*(\w+)\s*\}\}/g,
				function (_, key) { return data[key] != null ? data[key] : ''; }
			);
		}
	}

	const _replaceTokens = function (_, key) { return data[key] != null ? data[key] : ''; };
	const elements = Array.from(clone.querySelectorAll('*'));
	if (clone.nodeType === 1) elements.push(clone);
	for (let i = 0; i < elements.length; i++) {
		const el = elements[i];
		const attrs = el.attributes;
		for (let j = 0; j < attrs.length; j++) {
			const attr = attrs[j];
			if (attr.value.indexOf('{{') !== -1) {
				el.setAttribute(attr.name, attr.value.replace(/\{\{\s*(\w+)\s*\}\}/g, _replaceTokens));
			}
		}
	}

	return clone;
}

// ─── Keyed List Rendering ──────────────────────────────────

const RENDER_KEY = 'data-ln-render-key';

// Hands out the existing row for a key; a key that repeats holds its rows in document order.
function _take(rows, key) {
	const known = rows.get(key);
	if (known === undefined) return undefined;
	if (!Array.isArray(known)) {
		rows.delete(key);
		return known;
	}
	const el = known.shift();
	if (!known.length) rows.delete(key);
	return el;
}

function _warnDuplicateKeys(container, ordered, templateName, componentTag) {
	const seen = new Set();
	const repeated = new Set();
	for (let i = 0; i < ordered.length; i++) {
		const key = ordered[i].getAttribute(RENDER_KEY);
		if (seen.has(key)) repeated.add(key);
		else seen.add(key);
	}
	if (!repeated.size) return;
	console.warn(
		'[' + (componentTag || 'ln-core') + '] renderList "' + templateName + '": duplicate keys ' +
		Array.from(repeated).map(function (key) { return JSON.stringify(key); }).join(', '),
		container
	);
}

export function renderList(container, items, templateName, keyFn, fillFn, componentTag) {
	// A Map, so keys such as "constructor", "__proto__" or "" work; attribute values are strings.
	const rows = new Map();
	for (let n = container.firstChild; n; n = n.nextSibling) {
		const key = n.nodeType === 1 ? n.getAttribute(RENDER_KEY) : null;
		if (key === null) continue;
		const known = rows.get(key);
		if (known === undefined) rows.set(key, n);
		else if (Array.isArray(known)) known.push(n);
		else rows.set(key, [known, n]);
	}

	// Nothing in the container changes until every item has been filled, so a throwing
	// keyFn or fillFn leaves the list as it was.
	const ordered = [];
	for (let i = 0; i < items.length; i++) {
		const item = items[i];
		const key = String(keyFn(item));
		let el = _take(rows, key);

		if (!el) {
			const clone = cloneTemplate(templateName, componentTag);
			if (!clone) continue;
			fillTemplate(clone, item);
			el = clone.firstElementChild;
			if (!el) continue;
			el.setAttribute(RENDER_KEY, key);
		}
		fillFn(el, item, i);
		ordered.push(el);
	}

	reorderChildren(container, ordered);

	if (hasActiveDebug()) _warnDuplicateKeys(container, ordered, templateName, componentTag);
}

// ─── Dictionary (i18n) ────────────────────────────────────

/**
 * Build a plain object from hidden dictionary elements.
 */
export function buildDict(root, selector) {
	const dict = {};
	const els = root.querySelectorAll('[' + selector + ']');
	for (let i = 0; i < els.length; i++) {
		dict[els[i].getAttribute(selector)] = els[i].textContent;
		els[i].remove();
	}
	return dict;
}

if (typeof window !== 'undefined') {
	window.lnCore = window.lnCore || {};
	window.lnCore.fillTemplate = fillTemplate;
	window.lnCore.fill = fill;
	window.lnCore.lnFill = lnFill;
	window.lnCore.renderList = renderList;
}
