import { cloneTemplateScoped, dispatch, fillTemplate, formatNumber, getLocale, registerComponent, defineAttrs, attrSpec, attrStr } from '../../core';
import { buildChartModel, parseChartSort, parseChartViewBox } from './chart-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-chart';
	const DOM_ATTRIBUTE = 'ashlarChart';
	const DEFAULT_VIEW_BOX = { x: 0, y: 0, width: 1000, height: 320 };
	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	function _requestData(el) {
		const instance = el[DOM_ATTRIBUTE];
		if (!instance) return;
		instance.requestData();
	}

	function _renderChart(el) {
		const instance = el[DOM_ATTRIBUTE];
		if (!instance) return;
		instance._render();
	}

	const ATTRIBUTES = {
		'data-ashlar-chart':         { prop: 'name', type: 'string', read: attrStr, fallback: '', effect: _renderChart, description: 'Chart instance name or identifier' },
		'data-ashlar-chart-source':  { type: 'string', effect: _requestData, description: 'Source store or coordinator identifier' },
		'data-ashlar-chart-sort':    { type: 'string', effect: _requestData, description: 'Field name to sort chart series data by' },
		'data-ashlar-chart-type':    { type: 'enum', values: ['line', 'bar', 'area', 'scatter'], fallback: 'line', effect: _renderChart, description: 'Visual chart render type' },
		'data-ashlar-chart-x':       { type: 'string', effect: _renderChart, description: 'Field name mapping to X axis' },
		'data-ashlar-chart-y':       { type: 'string', effect: _renderChart, description: 'Field name mapping to Y axis' },
		'data-ashlar-chart-padding': { type: 'integer', fallback: 20, min: 0, effect: _renderChart, description: 'Internal plot padding in pixels' },
		'data-ashlar-chart-zero':    { type: 'boolean', effect: _renderChart, description: 'Forces Y axis scale to start at zero' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function setText(element, value) {
		if (element) element.textContent = value;
	}

	function AshlarChart(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.source = dom.getAttribute('data-ashlar-chart-source') || this.name;
		this.plot = dom.querySelector('[data-ashlar-chart-plot]');
		this.line = dom.querySelector('[data-ashlar-chart-line]');
		this.area = dom.querySelector('[data-ashlar-chart-area]');
		this.labels = dom.querySelector('[data-ashlar-chart-labels]');
		this.empty = dom.querySelector('[data-ashlar-chart-empty]');
		this.minimum = dom.querySelector('[data-ashlar-chart-min]');
		this.maximum = dom.querySelector('[data-ashlar-chart-max]');
		this.count = dom.querySelector('[data-ashlar-chart-count]');
		this._data = [];
		this.model = null;
		this.isLoaded = false;

		const self = this;
		this._onSetData = function (event) {
			const detail = event.detail || {};
			self._data = Array.isArray(detail.data) ? detail.data : [];
			self.isLoaded = true;
			self._setLoading(false);
			self._render();
		};
		this._onSetLoading = function (event) {
			self._setLoading(!!(event.detail && event.detail.loading));
		};
		this._onRefresh = function () {
			self.requestData();
		};

		dom.addEventListener('ashlar-chart:set-data', this._onSetData);
		dom.addEventListener('ashlar-chart:set-loading', this._onSetLoading);
		dom.addEventListener('ashlar-chart:request-refresh', this._onRefresh);

		this.requestData();
		return this;
	}

	AshlarChart.prototype._readOptions = function () {
		const rawPadding = this.dom.getAttribute('data-ashlar-chart-padding');
		const parsedPadding = rawPadding === null ? NaN : Number(rawPadding);
		const type = (this.dom.getAttribute('data-ashlar-chart-type') || 'line').toLowerCase();
		return {
			xField: this.dom.getAttribute('data-ashlar-chart-x') || 'label',
			yField: this.dom.getAttribute('data-ashlar-chart-y') || 'value',
			includeZero: this.dom.getAttribute('data-ashlar-chart-zero') !== 'false',
			padding: Number.isFinite(parsedPadding) && parsedPadding >= 0 ? parsedPadding : 16,
			type: type === 'area' || type === 'polygon' ? 'area' : 'line',
			viewBox: this.plot ? (parseChartViewBox(this.plot.getAttribute('viewBox')) || DEFAULT_VIEW_BOX) : DEFAULT_VIEW_BOX
		};
	};

	AshlarChart.prototype._setLoading = function (loading) {
		this.dom.classList.toggle('ashlar-chart--loading', loading);
		this.dom.setAttribute('aria-busy', loading ? 'true' : 'false');
	};

	AshlarChart.prototype._renderLabels = function (model) {
		if (!this.labels) return;
		this.labels.replaceChildren();
		if (model.count === 0) return;

		const templateName = this.name + '-label';
		const selector = '[data-ashlar-template="' + templateName + '"]';
		if (!this.dom.querySelector(selector) && !document.querySelector(selector)) return;

		const prototype = cloneTemplateScoped(this.dom, templateName, 'ashlar-chart');
		if (!prototype) return;

		const locale = getLocale(this.dom);
		for (const point of model.points) {
			const clone = prototype.cloneNode(true);
			fillTemplate(clone, {
				label: point.label,
				value: formatNumber(point.value, locale)
			});
			this.labels.appendChild(clone);
		}
	};

	AshlarChart.prototype._render = function () {
		const options = this._readOptions();
		const model = buildChartModel(this._data, options);
		this.model = model;

		if (this.line) {
			this.line.setAttribute('points', model.linePoints);
			this.line.toggleAttribute('hidden', model.count === 0);
		}
		if (this.area) {
			this.area.setAttribute('points', model.areaPoints);
			this.area.toggleAttribute('hidden', model.count === 0 || options.type !== 'area');
		}

		const isEmpty = model.count === 0;
		this.dom.classList.toggle('ashlar-chart--empty', isEmpty);
		if (this.empty) this.empty.toggleAttribute('hidden', !isEmpty);

		const locale = getLocale(this.dom);
		setText(this.minimum, formatNumber(model.min, locale));
		setText(this.maximum, formatNumber(model.max, locale));
		setText(this.count, formatNumber(model.count, locale));
		this._renderLabels(model);

		dispatch(this.dom, 'ashlar-chart:rendered', {
			chart: this.name,
			count: model.count,
			min: model.min,
			max: model.max
		});
	};

	AshlarChart.prototype.requestData = function () {
		this.source = this.dom.getAttribute('data-ashlar-chart-source') || this.name;
		dispatch(this.dom, 'ashlar-chart:request-data', {
			chart: this.name,
			source: this.source,
			sort: parseChartSort(this.dom.getAttribute('data-ashlar-chart-sort')),
			filters: {},
			search: ''
		});
	};

	AshlarChart.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this.dom.removeEventListener('ashlar-chart:set-data', this._onSetData);
		this.dom.removeEventListener('ashlar-chart:set-loading', this._onSetLoading);
		this.dom.removeEventListener('ashlar-chart:request-refresh', this._onRefresh);
		this._data = [];
		this.model = null;
		delete this.dom[DOM_ATTRIBUTE];
	};

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarChart, 'ashlar-chart', {
		attributes: ATTRIBUTES
	});
})();
