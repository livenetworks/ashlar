import { populateForm, registerComponent, defineAttrs, attrSpec, attrStr } from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-form';
	const DOM_ATTRIBUTE = 'ashlarForm';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-form':               { type: 'marker', description: 'Identifies the form element as an enhanced ashlar-form' },
		'data-ashlar-form-action-edit':   { prop: '_actionEdit', type: 'string', read: attrStr, fallback: '', description: 'URL template or endpoint used when editing an existing record' },
		'data-ashlar-form-action-method': { prop: '_actionMethod', type: 'enum', values: ['PUT', 'POST', 'PATCH'], fallback: 'PUT', description: 'HTTP method used when submitting edit action' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function _onReset(e) {
		const inst = e.target && e.target[DOM_ATTRIBUTE];
		if (!inst || e.defaultPrevented) return;
		inst._applyActionMode(null);
		inst._hiddens.forEach(function (val, el) {
			if (el.form === inst.dom) el.value = val;
			else inst._hiddens.delete(el);
		});
	}

	// ─── Component ─────────────────────────────────────────────

	function AshlarForm(form) {
		this.dom = form;
		defineAttrs(this, form, ATTR_SPEC);
		this._baseAction = form.getAttribute('action') || '';
		this._hiddens = new Map();

		const self = this;

		this._onLnFill = function (e) {
			// Guard: only handle direct dispatches at this form, not bubbled
			// events from [data-ashlar-fillable] children inside the form.
			if (e.target !== self.dom) return;
			if (e.detail) {
				self.fill(e.detail);
				self._applyActionMode(e.detail);
			} else {
				// Null record = "new" mode. Native reset fires the 'reset'
				// event, which restores the base action and filled hiddens below.
				self.dom.reset();
			}
		};

		form.addEventListener('ashlar-fill', this._onLnFill);

		return this;
	}

	AshlarForm.prototype.fill = function (data) {
		if (data && typeof data === 'object') {
			const elements = this.dom.elements;
			for (let i = 0; i < elements.length; i++) {
				const el = elements[i];
				if (el.type === 'hidden' && el.name !== '_method' && !Object.prototype.hasOwnProperty.call(el, 'value') && !this._hiddens.has(el)) {
					const key = el.getAttribute('data-ashlar-fill-as') || el.name;
					if (key && key in data) this._hiddens.set(el, el.value);
				}
			}
		}
		const filled = populateForm(this.dom, data);

		// Trigger events so reactive consumers (e.g. ashlar-validate, ashlar-slug)
		// pick up the changes. SELECT/checkbox/radio -> 'change',
		// everything else -> 'input'.
		for (let k = 0; k < filled.length; k++) {
			const el = filled[k];
			const isChangeBased = el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio';
			el.dispatchEvent(new Event(isChangeBased ? 'change' : 'input', { bubbles: true }));
		}
	};

	AshlarForm.prototype.reset = function () {
		this.dom.reset();
	};

	AshlarForm.prototype._ensureMethodInput = function () {
		let input = this.dom.querySelector('input[name="_method"]');
		if (!input) {
			input = document.createElement('input');
			input.type  = 'hidden';
			input.name  = '_method';
			input.value = '';
			this.dom.appendChild(input);
		}
		return input;
	};

	AshlarForm.prototype._applyActionMode = function (record) {
		if (!this.dom.hasAttribute('data-ashlar-form-action-edit')) return;

		const id = record && record.id != null && record.id !== '' ? record.id : null;
		const methodInput = this._ensureMethodInput();

		if (id !== null) {
			const template = this._actionEdit;
			if (template) {
				this.dom.setAttribute('action', template.replace(':id', encodeURIComponent(id)));
			} else {
				this.dom.setAttribute('action', this._baseAction.replace(/\/$/, '') + '/' + encodeURIComponent(id));
			}
			methodInput.value = this._actionMethod || 'PUT';
		} else {
			this.dom.setAttribute('action', this._baseAction);
			methodInput.value = '';
		}
	};

	AshlarForm.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this.dom.removeEventListener('ashlar-fill', this._onLnFill);
		this._hiddens.clear();
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	if (typeof document !== 'undefined') {
		document.addEventListener('reset', _onReset);
	}

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarForm, 'ashlar-form', {
		attributes: ATTRIBUTES
	});
})();
