// ─── Hash codec (URL fragment as namespaced state) ─────────
//
// Grammar:  #nsA:valA&nsB:valB
// Each component owns ONE namespace, ignores all others, and PRESERVES
// foreign segments on write — this is what makes component isolation work.
//
// Three-state value model:
//   absent        → hashGet returns null   (e.g. closed)
//   #ns           → hashGet returns ''      (present, no value — e.g. "new")
//   #ns:val       → hashGet returns 'val'   (present, with param)
//
// Write mechanism: `location.hash =` (fires hashchange; identical value is a
// no-op so there are no loops). Never pushState here.

function _strip(str) {
	return (str || '').replace(/^#/, '');
}

export function hashParse(str) {
	const raw = (str === undefined) ? location.hash : str;
	const map = {};
	const h = _strip(raw);
	if (!h) return map;
	const parts = h.split('&');
	for (let i = 0; i < parts.length; i++) {
		const part = parts[i];
		if (!part) continue;
		const sep = part.indexOf(':');
		const ns = (sep > -1 ? part.slice(0, sep) : part);
		const val = (sep > -1 ? part.slice(sep + 1) : '');
		if (!ns) continue;
		try { map[ns] = decodeURIComponent(val); }
		catch (e) { map[ns] = val; }
	}
	return map;
}

export function hashGet(ns) {
	if (!ns) return null;
	const map = hashParse();
	return (ns in map) ? map[ns] : null;
}

export function hashSet(ns, value) {
	if (!ns) return;
	const map = hashParse();
	if (value === null || value === undefined) {
		delete map[ns];
	} else {
		map[ns] = String(value);
	}
	const keys = Object.keys(map);
	const next = keys.map(function (k) {
		const v = map[k];
		return (v === '') ? k : (k + ':' + encodeURIComponent(v));
	}).join('&');
	// Setting an identical hash is a no-op (no hashchange) → no loops.
	if (_strip(location.hash) === next) return;
	location.hash = next;
}

// ─── Hash-link click guard (shared by tabs & modal) ──
//
// A "hash link" is an <a href="#…"> whose click a component wants to drive
// through the codec instead of native fragment navigation (native nav replaces
// the WHOLE fragment and wipes foreign segments). Both tabs and modal
// funnel their own anchor clicks through here so the guard + preventDefault
// live in ONE place.
//
// Returns:
//   false → modifier / middle / shift-click: caller must return and let the
//           browser do native open-in-new-tab / new-window. No preventDefault.
//   true  → ordinary click: preventDefault() has been called; caller proceeds
//           with its OWN write (hashSet merge, or a component-specific branch
//           such as tabs' already-current setAttribute).
//
// Deliberately does NOT call hashSet — tabs needs an "already-current value
// → setAttribute active directly (no hash write)" branch, so the write differs
// per component. The shared, reusable surface is the guard + preventDefault.
export function hashLinkClick(e) {
	if (e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey) return false;
	e.preventDefault();
	return true;
}

// ─── Hash Helpers for Controls (sort, search, filter) ──

export function resolveHashNamespace(el, defaultSuffix) {
	if (!el || !el.hasAttribute('data-ashlar-hash')) return null;
	const explicit = el.getAttribute('data-ashlar-hash');
	if (explicit && explicit.trim() !== '') return explicit.trim();
	const targetId = el.getAttribute('data-ashlar-sort')
		|| el.getAttribute('data-ashlar-search-for')
		|| el.getAttribute('data-ashlar-search')
		|| el.getAttribute('data-ashlar-filter')
		|| el.id;
	if (targetId) {
		return defaultSuffix ? (targetId + '-' + defaultSuffix) : targetId;
	}
	return defaultSuffix || null;
}

export function hashSortEncode(fieldOrColumn, direction) {
	if (!direction || direction === 'none' || fieldOrColumn === null || fieldOrColumn === undefined) return null;
	return String(fieldOrColumn) + '.' + direction;
}

export function hashSortDecode(val) {
	if (!val || typeof val !== 'string') return null;
	if (val.endsWith('.asc')) {
		return { fieldOrColumn: val.slice(0, -4), direction: 'asc' };
	}
	if (val.endsWith('.desc')) {
		return { fieldOrColumn: val.slice(0, -5), direction: 'desc' };
	}
	return null;
}

export function hashFilterEncode(key, values) {
	if (!key || !Array.isArray(values) || values.length === 0) return null;
	return key + ':' + values.map(encodeURIComponent).join(',');
}

export function hashFilterDecode(val) {
	if (!val || typeof val !== 'string') return null;
	const colon = val.indexOf(':');
	if (colon === -1) return null;
	const key = val.slice(0, colon);
	const rawValues = val.slice(colon + 1);
	const values = rawValues ? rawValues.split(',').map(function (v) {
		try { return decodeURIComponent(v); }
		catch (e) { return v; }
	}).filter(Boolean) : [];
	return { key: key, values: values };
}

if (typeof window !== 'undefined') {
	window.Ashlar = window.Ashlar || {};
	window.Ashlar.hashParse = hashParse;
	window.Ashlar.hashGet = hashGet;
	window.Ashlar.hashSet = hashSet;
	window.Ashlar.hashLinkClick = hashLinkClick;
	window.Ashlar.resolveHashNamespace = resolveHashNamespace;
	window.Ashlar.hashSortEncode = hashSortEncode;
	window.Ashlar.hashSortDecode = hashSortDecode;
	window.Ashlar.hashFilterEncode = hashFilterEncode;
	window.Ashlar.hashFilterDecode = hashFilterDecode;
}

