import { } from '../../core';

(function () {
	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
	if (typeof window !== 'undefined') {
		window.Ashlar = window.Ashlar || {};
		window.Ashlar._fillDeclarativeBound = true;
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-fill-form': { type: 'string', description: 'ID of target form populated with source element dataset properties' },
		'data-ashlar-fill-id':   { type: 'string', description: 'Unique identifier of data source element providing fill attributes' }
	};

	// data-ashlar-fill-store is RESERVED for a future store-source seam.
	// When implemented, the click handler will look up a record from a named
	// store (e.g. window.Ashlar stores) instead of reading flat data-* attributes.
	const RESERVED = { ashlarFillForm: true, ashlarFillStore: true };

	function _recordFrom(source) {
		const record = {};
		const ds = source.dataset;
		for (const key in ds) {
			if (!key.startsWith('ashlarFill')) continue;
			if (RESERVED[key]) continue;
			const suffix = key.slice(10); // strip 'ashlarFill'
			if (!suffix) continue;
			record[suffix.charAt(0).toLowerCase() + suffix.slice(1)] = ds[key];
		}
		return record;
	}

	function _findSource(container, param) {
		const escaped = (window.CSS && CSS.escape) ? CSS.escape(param) : param;
		const candidates = document.querySelectorAll('[data-ashlar-fill-id="' + escaped + '"]');
		if (candidates.length === 0) return null;
		// Prefer a source whose data-ashlar-fill-form resolves to a form INSIDE container
		for (let i = 0; i < candidates.length; i++) {
			const formId = candidates[i].getAttribute('data-ashlar-fill-form');
			if (formId) {
				const form = document.getElementById(formId);
				if (form && container.contains(form)) return candidates[i];
			}
		}
		return candidates[0];
	}

	document.addEventListener('click', function (e) {
		if (e.ctrlKey || e.metaKey || e.button === 1) return;

		const trigger = e.target.closest('[data-ashlar-fill-form]');
		if (!trigger) return;

		// No e.preventDefault() — the same click may also be handled by
		// [data-ashlar-modal-for] listener in modal. Leave it alone.

		const formId = trigger.getAttribute('data-ashlar-fill-form');
		const form = document.getElementById(formId);
		if (!form) return;

		const record = _recordFrom(trigger);
		const hasKeys = Object.keys(record).length > 0;
		window.Ashlar.ashlarFill(form, hasKeys ? record : null);
	});

	document.addEventListener('ashlar-fill:request', function (e) {
		const detail = e.detail;
		if (!detail) return;

		const target = e.target;
		const param = detail.id;

		if (param == null) {
			window.Ashlar.ashlarFill(target, null);
			return;
		}

		const source = _findSource(target, param);
		if (!source) return;

		const record = _recordFrom(source);
		window.Ashlar.ashlarFill(target, record);
	});
})();
