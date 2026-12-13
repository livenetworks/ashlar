import { calculateProgress, dispatch, registerComponent, observeAttributes } from '../../core';
import { resolveProgressMax } from './progress-model.js';

(function () {
	const DOM_SELECTOR = '[data-ashlar-progress]';
	const DOM_ATTRIBUTE = 'ashlarProgress';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	function _syncAttribute(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (inst) _render.call(inst);
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-progress':     { type: 'float', fallback: 0, min: 0, effect: _syncAttribute, description: 'Current progress value' },
		'data-ashlar-progress-max': { type: 'float', fallback: 100, min: 0, effect: _syncAttribute, description: 'Maximum progress scale value' }
	};

	function AshlarProgress(dom) {
		this.dom = dom;
		this._parentObserver = null;
		_render.call(this);
		return this;
	}

	AshlarProgress.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		if (this._parentObserver) {
			this._parentObserver.disconnect();
		}
		delete this.dom[DOM_ATTRIBUTE];
	};



	function _render() {
		const rawVal = this.dom.getAttribute('data-ashlar-progress');
		const parent = this.dom.parentElement;
		const rawParentMax = parent ? parent.getAttribute('data-ashlar-progress-max') : null;
		const rawElemMax = this.dom.getAttribute('data-ashlar-progress-max');

		const max = resolveProgressMax(rawElemMax, rawParentMax, 100);
		const result = calculateProgress(rawVal, max);

		this.dom.style.width = result.percentage + '%';

		this.dom.setAttribute('role', 'progressbar');
		this.dom.setAttribute('aria-valuemin', String(result.min));
		this.dom.setAttribute('aria-valuemax', String(result.max));
		this.dom.setAttribute('aria-valuenow', String(result.clampedValue));

		dispatch(this.dom, 'ashlar-progress:change', {
			target: this.dom,
			value: result.value,
			max: result.max,
			percentage: result.percentage
		});
	}

	registerComponent(
		DOM_SELECTOR,
		DOM_ATTRIBUTE,
		AshlarProgress,
		'ashlar-progress',
		{
			attributes: ATTRIBUTES
		}
	);

	observeAttributes(['data-ashlar-progress-max'], function (parent) {
		const bars = parent.querySelectorAll ? parent.querySelectorAll(DOM_SELECTOR) : [];
		for (let i = 0; i < bars.length; i++) {
			const inst = bars[i][DOM_ATTRIBUTE];
			if (inst) _render.call(inst);
		}
	});
})();
