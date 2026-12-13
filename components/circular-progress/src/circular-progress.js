import { calculateProgress, dispatch, registerComponent } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-circular-progress';
	const DOM_ATTRIBUTE = 'ashlarCircularProgress';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	function _syncAttribute(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (inst) _render.call(inst);
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-circular-progress':       { type: 'float', fallback: 0, min: 0, effect: _syncAttribute, description: 'Current circular progress value' },
		'data-ashlar-circular-progress-max':   { type: 'float', fallback: 100, min: 0, effect: _syncAttribute, description: 'Maximum circular progress scale value' },
		'data-ashlar-circular-progress-label': { type: 'string', effect: _syncAttribute, description: 'Text label format or template inside circular progress' }
	};

	const SVG_NS = 'http://www.w3.org/2000/svg';
	const VIEW_SIZE = 36;
	const RADIUS = 16;
	const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

	function AshlarCircularProgress(dom) {
		this.dom = dom;
		this.svg = null;
		this.trackCircle = null;
		this.progressCircle = null;
		this.labelEl = null;
		_buildSvg.call(this);
		_render.call(this);
		return this;
	}

	AshlarCircularProgress.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		if (this.svg) {
			this.svg.remove();
		}
		if (this.labelEl) {
			this.labelEl.remove();
		}
		delete this.dom[DOM_ATTRIBUTE];
	};

	function _createSvgElement(tag, attrs) {
		const el = document.createElementNS(SVG_NS, tag);
		for (const [key, val] of Object.entries(attrs)) {
			el.setAttribute(key, val);
		}
		return el;
	}

	function _buildSvg() {
		this.svg = _createSvgElement('svg', {
			viewBox: '0 0 ' + VIEW_SIZE + ' ' + VIEW_SIZE,
			width: VIEW_SIZE,
			height: VIEW_SIZE
		});
		this.svg.classList.add('ashlar-circular-progress__svg');

		this.trackCircle = _createSvgElement('circle', {
			cx: VIEW_SIZE / 2,
			cy: VIEW_SIZE / 2,
			r: RADIUS,
			fill: 'none',
			'stroke-width': '3'
		});
		this.trackCircle.classList.add('ashlar-circular-progress__track');

		this.progressCircle = _createSvgElement('circle', {
			cx: VIEW_SIZE / 2,
			cy: VIEW_SIZE / 2,
			r: RADIUS,
			fill: 'none',
			'stroke-width': '3',
			'stroke-linecap': 'round',
			'stroke-dasharray': CIRCUMFERENCE,
			'stroke-dashoffset': CIRCUMFERENCE,
			transform: 'rotate(-90 ' + (VIEW_SIZE / 2) + ' ' + (VIEW_SIZE / 2) + ')'
		});
		this.progressCircle.classList.add('ashlar-circular-progress__fill');

		this.svg.appendChild(this.trackCircle);
		this.svg.appendChild(this.progressCircle);

		this.labelEl = document.createElement('strong');
		this.labelEl.classList.add('ashlar-circular-progress__label');

		this.dom.appendChild(this.svg);
		this.dom.appendChild(this.labelEl);
	}

	function _render() {
		const rawVal = this.dom.getAttribute('data-ashlar-circular-progress');
		const rawMax = this.dom.getAttribute('data-ashlar-circular-progress-max');
		const result = calculateProgress(rawVal, rawMax || 100);

		const offset = CIRCUMFERENCE - (result.percentage / 100) * CIRCUMFERENCE;
		this.progressCircle.setAttribute('stroke-dashoffset', offset);

		const label = this.dom.getAttribute('data-ashlar-circular-progress-label');
		const labelText = label !== null ? label : Math.round(result.percentage) + '%';
		this.labelEl.textContent = labelText;

		// Sync ARIA properties
		this.dom.setAttribute('role', 'progressbar');
		this.dom.setAttribute('aria-valuemin', String(result.min));
		this.dom.setAttribute('aria-valuemax', String(result.max));
		this.dom.setAttribute('aria-valuenow', String(result.clampedValue));
		this.dom.setAttribute('aria-valuetext', labelText);

		dispatch(this.dom, 'ashlar-circular-progress:change', {
			target: this.dom,
			value: result.value,
			max: result.max,
			percentage: result.percentage
		});
	}

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarCircularProgress, 'ashlar-circular-progress', {
		attributes: ATTRIBUTES
	});
})();
