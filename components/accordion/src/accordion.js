import { dispatch, registerComponent } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-accordion';
	const DOM_ATTRIBUTE = 'ashlarAccordion';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-accordion': { type: 'marker', description: 'Identifies container as an accordion that coordinates single-panel expansion' }
	};

	// ─── Component ─────────────────────────────────────────────

	function AshlarAccordion(dom) {
		this.dom = dom;

		this._onToggleOpen = function (e) {
			if (!e.detail || !e.detail.target) return;
			if (e.detail.target.closest('[data-ashlar-accordion]') !== dom) return;
			const toggles = dom.querySelectorAll('[data-ashlar-toggle]');
			for (const el of toggles) {
				if (el === e.detail.target) continue;
				if (el.closest('[data-ashlar-accordion]') !== dom) continue;
				if (el.getAttribute('data-ashlar-toggle') === 'open') {
					el.setAttribute('data-ashlar-toggle', 'close');
				}
			}
			dispatch(dom, 'ashlar-accordion:change', { target: e.detail.target });
		};
		dom.addEventListener('ashlar-toggle:open', this._onToggleOpen);

		return this;
	}

	AshlarAccordion.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this.dom.removeEventListener('ashlar-toggle:open', this._onToggleOpen);
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarAccordion, 'ashlar-accordion', {
		attributes: ATTRIBUTES
	});
})();
