import { setPersistSink, observeAttributes } from '../../core/index.js';

(function () {
	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar._persistBound) return;
	if (typeof window !== 'undefined') {
		window.Ashlar = window.Ashlar || {};
		window.Ashlar._persistBound = true;
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-persist':       { type: 'string', description: 'Storage key identifier for persisting component state in localStorage' },
		'data-ashlar-persist-scope': { type: 'enum', values: ['global', 'page'], fallback: 'global', description: 'Persistence scope namespace (global or per-page path)' }
	};

	function _pageKey() {
		const path = location.pathname.replace(/\/+$/, '').toLowerCase();
		return path || '/';
	}

	// el-first key: ashlar:{id}:{attr}, or ashlar:{id}:{pathname}:{attr} when
	// data-ashlar-persist-scope="page" is present.
	function _resolveKey(el, attr) {
		const explicit = el.getAttribute('data-ashlar-persist');
		const id = (explicit !== null && explicit !== '') ? explicit : el.id;
		if (!id) {
			console.warn('[ashlar-persist] Element requires id or data-ashlar-persist="key"', el);
			return null;
		}
		const scoped = el.getAttribute('data-ashlar-persist-scope') === 'page';
		return scoped
			? ('ashlar:' + id + ':' + _pageKey() + ':' + attr)
			: ('ashlar:' + id + ':' + attr);
	}

	let _storageOk = null;
	function _checkStorage() {
		if (_storageOk !== null) return _storageOk;
		try {
			if (typeof localStorage === 'undefined') return (_storageOk = false);
			const t = '__ashlar_persist_test__';
			localStorage.setItem(t, t);
			localStorage.removeItem(t);
			return (_storageOk = true);
		} catch (e) {
			return (_storageOk = false);
		}
	}

	const _wiredAttrs = new Set();

	function _persistSink(el, selector) {
		const registry = window.Ashlar && window.Ashlar._attrRegistry;
		const entries = (registry && registry.persist) || [];
		let entry = null;
		for (let i = 0; i < entries.length; i++) {
			if (entries[i].selector === selector) { entry = entries[i]; break; }
		}
		if (!entry) return;
		const persist = entry.persist;

		if (!_wiredAttrs.has(persist.attr)) {
			_wiredAttrs.add(persist.attr);
			observeAttributes([persist.attr], function (changedEl, name) {
				if (!changedEl.hasAttribute('data-ashlar-persist')) return;
				if (persist.hashActive && persist.hashActive(changedEl)) return;
				const key = _resolveKey(changedEl, name);
				if (!key || !_checkStorage()) return;
				const value = changedEl.getAttribute(name);
				try {
					if (value === null) localStorage.removeItem(key);
					else localStorage.setItem(key, value);
				} catch (e) { /* quota / private mode — silent */ }
			});
		}

		if (persist.hashActive && persist.hashActive(el)) return;
		const key = _resolveKey(el, persist.attr);
		if (!key || !_checkStorage()) return;
		const saved = localStorage.getItem(key);
		if (saved !== null) el.setAttribute(persist.attr, saved);
	}

	setPersistSink(_persistSink);
})();
