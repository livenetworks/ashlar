import { dispatch, registerComponent } from '../../core';
import { hasInitialValue, isFieldValid, resolveActiveErrorKeys } from './validate-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-validate';
	const DOM_ATTRIBUTE = 'ashlarValidate';
	const ERRORS_SELECTOR = 'data-ashlar-validate-errors';
	const ERROR_SELECTOR = 'data-ashlar-validate-error';
	const CSS_VALID = 'ashlar-validate-valid';
	const CSS_INVALID = 'ashlar-validate-invalid';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-validate':        { type: 'marker', description: 'Activates validation on form input or field' },
		'data-ashlar-validate-errors': { type: 'marker', description: 'Container element holding validation error message elements' },
		'data-ashlar-validate-error':  { type: 'string', description: 'Identifies error message template for a specific validation rule' }
	};

	// ─── Component ─────────────────────────────────────────────

	function AshlarValidate(dom) {
		this.dom = dom;
		this._touched = false;
		this._customErrors = new Set();

		const self = this;
		const tag = dom.tagName;
		const type = dom.type;
		const isChangeBased = tag === 'SELECT' || type === 'checkbox' || type === 'radio';

		this._onInput = function () {
			self._touched = true;
			self.validate();
		};

		this._onChange = function () {
			self._touched = true;
			self.validate();
		};

		this._onSetCustom = function (e) {
			const error = e.detail && e.detail.error;
			if (!error) return;
			self._customErrors.add(error);
			self._touched = true;
			const items = self._getErrorItems();
			if (items) {
				for (let i = 0; i < items.length; i++) {
					if (items[i].key === error) items[i].el.classList.remove('hidden');
				}
			}
			dom.classList.remove(CSS_VALID);
			dom.classList.add(CSS_INVALID);
			dom.setAttribute('aria-invalid', 'true');
		};

		this._onClearCustom = function (e) {
			const error = e.detail && e.detail.error;
			const items = self._getErrorItems();
			if (error) {
				self._customErrors.delete(error);
				if (items) {
					for (let i = 0; i < items.length; i++) {
						if (items[i].key === error) items[i].el.classList.add('hidden');
					}
				}
			} else {
				if (items) {
					for (let i = 0; i < items.length; i++) {
						if (self._customErrors.has(items[i].key)) {
							items[i].el.classList.add('hidden');
						}
					}
				}
				self._customErrors.clear();
			}
			if (self._touched) self.validate();
		};

		if (!isChangeBased) {
			dom.addEventListener('input', this._onInput);
		}
		dom.addEventListener('change', this._onChange);
		dom.addEventListener('ashlar-validate:set-custom', this._onSetCustom);
		dom.addEventListener('ashlar-validate:clear-custom', this._onClearCustom);

		const form = dom.form;
		if (form) {
			if (!form.hasAttribute('novalidate')) {
				form.setAttribute('novalidate', '');
			}

			this._onFormReset = function () {
				self.reset();
			};
			this._onValidateRequest = function (e) {
				self._touched = true;
				const isValid = self.validate();
				if (!isValid && e.detail && e.detail.invalidFields) {
					e.detail.invalidFields.push(self.dom);
				}
			};
			form.addEventListener('reset', this._onFormReset);
			form.addEventListener('ashlar-validate:request-validate', this._onValidateRequest);

			if (!form._ashlarValidateGateBound) {
				form._ashlarValidateGateBound = true;
				form.addEventListener('submit', function (e) {
					const validationDetail = { invalidFields: [] };
					dispatch(form, 'ashlar-validate:request-validate', validationDetail);

					if (validationDetail.invalidFields.length > 0) {
						e.preventDefault();
						validationDetail.invalidFields.sort((a, b) => {
							return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1;
						});
						validationDetail.invalidFields[0].focus();
					}
				});
			}
		}

		if (hasInitialValue(dom)) {
			this._touched = true;
			this.validate();
		}

		return this;
	}

	AshlarValidate.prototype._getErrorItems = function () {
		if (this._errorItems !== undefined) return this._errorItems;
		const parent = this.dom.closest(':has(> [' + ERRORS_SELECTOR + '])');
		if (parent) {
			const errorList = parent.querySelector('[' + ERRORS_SELECTOR + ']');
			if (errorList) {
				const nodeList = errorList.querySelectorAll('[' + ERROR_SELECTOR + ']');
				this._errorItems = [];
				for (let i = 0; i < nodeList.length; i++) {
					this._errorItems.push({
						el: nodeList[i],
						key: nodeList[i].getAttribute(ERROR_SELECTOR)
					});
				}
				return this._errorItems;
			}
		}
		this._errorItems = null;
		return null;
	};

	AshlarValidate.prototype.validate = function () {
		const dom = this.dom;
		const validity = dom.validity;
		const isValid = isFieldValid(validity, this._customErrors.size);
		const activeErrors = resolveActiveErrorKeys(validity, this._customErrors);

		const items = this._getErrorItems();
		if (items) {
			for (let i = 0; i < items.length; i++) {
				const shouldHide = !activeErrors.includes(items[i].key);
				if (items[i].el.classList.contains('hidden') !== shouldHide) {
					items[i].el.classList.toggle('hidden', shouldHide);
				}
			}
		}

		if (dom.classList.contains(CSS_VALID) !== isValid) {
			dom.classList.toggle(CSS_VALID, isValid);
		}
		if (dom.classList.contains(CSS_INVALID) === isValid) {
			dom.classList.toggle(CSS_INVALID, !isValid);
		}

		const ariaStr = isValid ? 'false' : 'true';
		if (dom.getAttribute('aria-invalid') !== ariaStr) {
			dom.setAttribute('aria-invalid', ariaStr);
		}

		const eventName = isValid ? 'ashlar-validate:valid' : 'ashlar-validate:invalid';
		dispatch(dom, eventName, { target: dom, field: dom.name, errors: activeErrors });

		return isValid;
	};

	AshlarValidate.prototype.reset = function () {
		this._touched = false;
		this._customErrors.clear();
		if (this.dom.classList.contains(CSS_VALID)) this.dom.classList.remove(CSS_VALID);
		if (this.dom.classList.contains(CSS_INVALID)) this.dom.classList.remove(CSS_INVALID);
		if (this.dom.hasAttribute('aria-invalid')) this.dom.removeAttribute('aria-invalid');

		const items = this._getErrorItems();
		if (items) {
			for (let i = 0; i < items.length; i++) {
				if (!items[i].el.classList.contains('hidden')) {
					items[i].el.classList.add('hidden');
				}
			}
		}
	};

	Object.defineProperty(AshlarValidate.prototype, 'isValid', {
		get: function () {
			return isFieldValid(this.dom.validity, this._customErrors.size);
		}
	});

	AshlarValidate.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this.dom.removeEventListener('input', this._onInput);
		this.dom.removeEventListener('change', this._onChange);
		this.dom.removeEventListener('ashlar-validate:set-custom', this._onSetCustom);
		this.dom.removeEventListener('ashlar-validate:clear-custom', this._onClearCustom);

		const form = this.dom.form;
		if (form) {
			if (this._onFormReset) form.removeEventListener('reset', this._onFormReset);
			if (this._onValidateRequest) form.removeEventListener('ashlar-validate:request-validate', this._onValidateRequest);
		}

		this.dom.classList.remove(CSS_VALID, CSS_INVALID);
		this.dom.removeAttribute('aria-invalid');
		this._errorItems = null;
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarValidate, 'ashlar-validate', {
		attributes: ATTRIBUTES
	});
})();
