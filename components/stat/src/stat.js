import { dispatch, registerComponent, defineAttrs, attrSpec, attrStr } from '../../core';
import { formatStatValue, parseStatFilter } from './stat-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-stat';
	const DOM_ATTRIBUTE = 'ashlarStat';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-stat':        { prop: '_storeName', type: 'string', read: attrStr, fallback: '', description: 'Store or entity name to count' },
		'data-ashlar-stat-filter': { prop: '_filterRaw', type: 'string', read: attrStr, fallback: '', description: 'JSON or key:value filter criteria for record counting' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// ─── Component ─────────────────────────────────────────────

	function AshlarStat(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		const self = this;

		this._onSetCount = function (e) {
			dom.textContent = formatStatValue(e.detail && e.detail.count);
			dom.classList.remove('is-loading');
		};
		dom.addEventListener('ashlar-stat:set-count', this._onSetCount);

		// Request initial count from coordinator
		dispatch(dom, 'ashlar-stat:request-count', {
			stat: this._storeName,
			filters: parseStatFilter(this._filterRaw)
		});

		return this;
	}

	AshlarStat.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this.dom.removeEventListener('ashlar-stat:set-count', this._onSetCount);
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarStat, 'ashlar-stat', {
		attributes: ATTRIBUTES
	});
})();
