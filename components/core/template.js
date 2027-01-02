import { isDevMode, warn } from './events.js';
import { isUnsafeAttrName, isUrlAttr, isSafeUrl } from './dom.js';
import { reorderChildren } from './reorder.js';

const UNSAFE_URL_SENTINEL = {};

// ─── Template Cache ────────────────────────────────────────
// Weak, so a template that left the page is not kept alive by its name.
const _tmplCache = new Map();

/**
 * Clone a <template data-ashlar-template="name"> element.
 * The lookup is cached while the template stays in the document under that name.
 */
export function cloneTemplate(name, componentTag) {
	let tmpl = _tmplCache.has(name) ? _tmplCache.get(name).deref() : undefined;
	if (!tmpl || !tmpl.isConnected || tmpl.getAttribute('data-ashlar-template') !== name) {
		tmpl = document.querySelector('[data-ashlar-template="' + name + '"]');
		if (tmpl) _tmplCache.set(name, new WeakRef(tmpl));
		else _tmplCache.delete(name);
	}
	if (!tmpl) {
		warn('[' + (componentTag || 'ashlar-core') + '] Template "' + name + '" not found');
		return null;
	}
	return tmpl.content.cloneNode(true);
}

export function cloneTemplateScoped(root, name, componentTag) {
	if (root) {
		const local = root.querySelector('[data-ashlar-template="' + name + '"]');
		if (local) return local.content.cloneNode(true);
	}
	return cloneTemplate(name, componentTag);
}

// ─── Declarative DOM Binding ───────────────────────────────

const FILL_OWNER = '[data-ashlar-fillable], [data-ashlar-render-key]';

// A bound element belongs to the nearest fill target above it. A nested fillable gets its own
// ashlar-fill and a renderList row its own fillFn, so an outer fill leaves their elements alone. Starts at the parent: a fillable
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

	const fields = root.querySelectorAll('[data-ashlar-field]');
	for (let i = 0; i < fields.length; i++) {
		const el = fields[i];
		const value = data[el.getAttribute('data-ashlar-field')];
		if (value === undefined || (nested && _ownedByNested(root, el))) continue;
		_setText(el, value);
	}

	const attrs = root.querySelectorAll('[data-ashlar-attr]');
	for (let i = 0; i < attrs.length; i++) {
		const el = attrs[i];
		if (nested && _ownedByNested(root, el)) continue;
		const pairs = el.getAttribute('data-ashlar-attr').split(',');
		for (let j = 0; j < pairs.length; j++) {
			const parts = pairs[j].trim().split(':');
			if (parts.length !== 2) continue;
			const attr = parts[0].trim();
			if (isUnsafeAttrName(attr)) {
				warn('[ashlar-core] Refusing to bind unsafe attribute "' + attr + '" in data-ashlar-attr', el);
				continue;
			}
			const value = data[parts[1].trim()];
			if (value === undefined) continue;
			if (value === null) {
				if (el.hasAttribute(attr)) el.removeAttribute(attr);
				if (attr === 'value' && 'value' in el && el.value !== '') el.value = '';
			} else {
				const text = String(value);
				if (isUrlAttr(attr) && !isSafeUrl(text, attr)) {
					warn('[ashlar-core] Refusing unsafe URL for "' + attr + '" in fill()', el);
					if (el.hasAttribute(attr)) el.removeAttribute(attr);
					continue;
				}
				if (el.getAttribute(attr) !== text) {
					el.setAttribute(attr, text);
					if (attr === 'value' && 'value' in el) el.value = text;
				}
			}
		}
	}

	const shows = root.querySelectorAll('[data-ashlar-show]');
	for (let i = 0; i < shows.length; i++) {
		const el = shows[i];
		const prop = el.getAttribute('data-ashlar-show');
		if (prop in data && !(nested && _ownedByNested(root, el))) {
			el.classList.toggle('hidden', !data[prop]);
		}
	}

	const classes = root.querySelectorAll('[data-ashlar-class]');
	for (let i = 0; i < classes.length; i++) {
		const el = classes[i];
		if (nested && _ownedByNested(root, el)) continue;
		const pairs = el.getAttribute('data-ashlar-class').split(',');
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

export function ashlarFill(container, record) {
	if (container.matches && container.matches('[data-ashlar-form], [data-ashlar-fillable]')) {
		if (window.Ashlar._debugSink) window.Ashlar._debugSink('event', 'ashlar-fill', container, record ?? null);
		container.dispatchEvent(new CustomEvent('ashlar-fill', { detail: record ?? null, bubbles: true }));
	}
	const targets = container.querySelectorAll('[data-ashlar-form], [data-ashlar-fillable]');
	for (let i = 0; i < targets.length; i++) {
		if (window.Ashlar._debugSink) window.Ashlar._debugSink('event', 'ashlar-fill', targets[i], record ?? null);
		targets[i].dispatchEvent(new CustomEvent('ashlar-fill', { detail: record ?? null, bubbles: true }));
	}
	return container;
}

if (typeof window !== 'undefined') {
	window.Ashlar = window.Ashlar || {};
	if (!window.Ashlar._fillBound) {
		window.Ashlar._fillBound = true;
		document.addEventListener('ashlar-fill', function (e) {
			if (!e.target.matches || !e.target.matches('[data-ashlar-fillable]')) return;
			if (e.detail) {
				fill(e.target, e.detail);
			} else {
				const root = e.target;
				const nested = root.querySelector(FILL_OWNER) !== null;
				const fields = root.querySelectorAll('[data-ashlar-field]');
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
		const attrs = Array.from(el.attributes);
		for (let j = 0; j < attrs.length; j++) {
			const attr = attrs[j];
			if (attr.value.indexOf('{{') !== -1) {
				if (isUnsafeAttrName(attr.name)) {
					warn('[ashlar-core] Refusing to interpolate unsafe attribute "' + attr.name + '" in fillTemplate()', el);
					continue;
				}
				const resolved = attr.value.replace(/\{\{\s*(\w+)\s*\}\}/g, _replaceTokens);
				if (isUrlAttr(attr.name) && !isSafeUrl(resolved, attr.name)) {
					warn('[ashlar-core] Refusing unsafe URL for "' + attr.name + '" in fillTemplate()', el);
					el.removeAttribute(attr.name);
					continue;
				}
				el.setAttribute(attr.name, resolved);
			}
		}
	}

	return clone;
}

// ─── Compiled Token Bindings ───────────────────────────────

const TOKEN = /\{\{\s*(\w+)\s*\}\}/g;

function _interpolate(raw, data) {
	return raw.replace(TOKEN, function (_, key) {
		const value = data[key];
		return value == null ? '' : value;
	});
}

// Finds the {{ key }} bindings of a freshly cloned row once, so applyTokens can rewrite them on every
// data change. `last` is what the binding wrote last: the next write is compared with it, not with the
// DOM text, which a formatter (number, date) may own.
export function compileTokens(root) {
	const texts = [];
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	while (walker.nextNode()) {
		const node = walker.currentNode;
		if (node.nodeValue.indexOf('{{') === -1) continue;
		const parent = node.parentNode;
		// `el` only for an only child: see _writeOnlyChild.
		texts.push({ node: node, el: parent.childNodes.length === 1 ? parent : null, raw: node.nodeValue, last: node.nodeValue });
	}

	const attrs = [];
	const elements = Array.from(root.querySelectorAll('*'));
	elements.push(root);
	for (let i = 0; i < elements.length; i++) {
		const list = elements[i].attributes;
		for (let j = 0; j < list.length; j++) {
			if (list[j].value.indexOf('{{') !== -1) {
				if (isUnsafeAttrName(list[j].name)) {
					warn('[ashlar-core] Refusing to compile unsafe attribute "' + list[j].name + '" in compileTokens()', elements[i]);
					continue;
				}
				attrs.push({ el: elements[i], name: list[j].name, raw: list[j].value, last: list[j].value });
			}
		}
	}

	return { texts: texts, attrs: attrs };
}

function _hasAshlarAttribute(el) {
	const attrs = el.attributes;
	for (let i = 0; i < attrs.length; i++) {
		if (attrs[i].name.startsWith('data-ashlar-')) return true;
	}
	return false;
}

// A component such as number or date notices new text by the childList record of its element, so an element
// with a data-ashlar-* attribute gets a new text node. Asked on every write: the attribute can arrive later.
// On a plain element the text node is rewritten, which spares the page the style recalculation that a DOM
// insertion causes, unless page code replaced the node or added another one.
function _writeOnlyChild(b, value) {
	const el = b.el;
	if (el.firstChild === b.node && el.lastChild === b.node && !_hasAshlarAttribute(el)) {
		b.node.nodeValue = value;
		return;
	}
	el.textContent = value;
	if (el.firstChild) b.node = el.firstChild;
}

// null and undefined print as an empty string. A value is written only when it differs from the last one written.
export function applyTokens(bindings, data) {
	const texts = bindings.texts;
	for (let i = 0; i < texts.length; i++) {
		const b = texts[i];
		const value = _interpolate(b.raw, data);
		if (value === b.last) continue;
		b.last = value;
		if (b.el) _writeOnlyChild(b, value);
		else b.node.nodeValue = value;
	}

	const attrs = bindings.attrs;
	for (let i = 0; i < attrs.length; i++) {
		const b = attrs[i];
		const value = _interpolate(b.raw, data);
		if (isUrlAttr(b.name) && !isSafeUrl(value, b.name)) {
			if (b.last !== UNSAFE_URL_SENTINEL) {
				warn('[ashlar-core] Refusing unsafe URL for "' + b.name + '" in applyTokens()', b.el);
			}
			b.last = UNSAFE_URL_SENTINEL;
			if (b.el.hasAttribute(b.name)) b.el.removeAttribute(b.name);
			continue;
		}
		if (value === b.last) continue;
		b.last = value;
		b.el.setAttribute(b.name, value);
		// Once the user has typed, the attribute no longer decides what the control shows.
		if (b.name === 'value' && 'value' in b.el) b.el.value = value;
	}
}

// Dev only: one warning naming the keys that more than one record carries. `keys` holds the key of every
// record rendered (null for a record without an id). Scoped dev-mode check runs only when a duplicate exists.
export function warnDuplicateKeys(tag, name, keys, container, prefix) {
	const seen = new Set();
	const repeated = new Set();
	for (let i = 0; i < keys.length; i++) {
		const key = keys[i];
		if (key === null) continue;
		if (seen.has(key)) repeated.add(key);
		else seen.add(key);
	}
	if (!repeated.size || !isDevMode(container)) return;
	const label = prefix ? prefix + ' "' + name + '"' : '"' + name + '"';
	warn(
		'[' + (tag || 'ashlar-core') + '] ' + label + ': duplicate keys ' +
		Array.from(repeated).map(function (key) { return JSON.stringify(key); }).join(', '),
		container
	);
}

// ─── Keyed Row Pool & List Rendering ───────────────────────

const RENDER_KEY = 'data-ashlar-render-key';
const OPEN_TAG_ATTR = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function _extractOpenTagAttr(html, target) {
	const start = html.indexOf('<');
	if (start === -1) return null;
	const gt = html.indexOf('>', start);
	if (gt === -1) return null;
	const openTag = html.slice(start, gt);
	const lower = target.toLowerCase();
	OPEN_TAG_ATTR.lastIndex = 0;
	let match;
	while ((match = OPEN_TAG_ATTR.exec(openTag)) !== null) {
		if (match[1].toLowerCase() === lower) {
			const val = match[2] !== undefined ? match[2] : (match[3] !== undefined ? match[3] : (match[4] !== undefined ? match[4] : ''));
			return val !== '' ? val : null;
		}
	}
	return null;
}

// Resolves a stable key for HTML-backed records ({ id, html } or authored id attribute on the root tag).
export function htmlRecordKey(record, idAttr, fallbackToId = true) {
	if (!record) return null;
	if (record.id != null) return String(record.id);
	if (typeof record.html === 'string') {
		return (idAttr && _extractOpenTagAttr(record.html, idAttr))
			|| (fallbackToId ? _extractOpenTagAttr(record.html, 'id') : null);
	}
	return null;
}

// Single node for a unique key; [cursor, el1, el2, ...] for repeated or null keys (O(1) take, no shift()).
export function createKeyPool() {
	const rows = new Map();
	return {
		add: function (key, el) {
			const known = rows.get(key);
			if (known === undefined) rows.set(key, el);
			else if (Array.isArray(known)) known.push(el);
			else rows.set(key, [1, known, el]);
		},
		take: function (key) {
			const known = rows.get(key);
			if (known === undefined) return undefined;
			if (!Array.isArray(known)) {
				rows.delete(key);
				return known;
			}
			const el = known[known[0]++];
			if (known[0] >= known.length) rows.delete(key);
			return el;
		}
	};
}

export function renderList(container, items, templateName, keyFn, fillFn, componentTag) {
	// A Map, so keys such as "constructor", "__proto__" or "" work; attribute values are strings.
	const pool = createKeyPool();
	for (let n = container.firstChild; n; n = n.nextSibling) {
		const key = n.nodeType === 1 ? n.getAttribute(RENDER_KEY) : null;
		if (key !== null) pool.add(key, n);
	}

	// Structural child order is committed only after every keyFn and fillFn succeeds;
	// in-place mutations made by fillFn on reused rows before an exception are not rolled back.
	const keys = [];
	const ordered = [];
	for (let i = 0; i < items.length; i++) {
		const item = items[i];
		const key = String(keyFn(item));
		keys.push(key);
		let el = pool.take(key);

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
	warnDuplicateKeys(componentTag || 'ashlar-core', templateName, keys, container, 'renderList');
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
	window.Ashlar = window.Ashlar || {};
	window.Ashlar.fillTemplate = fillTemplate;
	window.Ashlar.fill = fill;
	window.Ashlar.ashlarFill = ashlarFill;
	window.Ashlar.renderList = renderList;
}
