import { compareDocumentOrder, dispatch, observeAttributes, observeLifecycle, registerComponent } from '../../core';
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

	// ─── Shared Document Delegation & Form Novalidate State ────
	// Three shared document listeners handle submit (capture), request-validate, and reset
	// for every <form>, eliminating per-form listeners and reading live form.elements directly.
	// Unmounted [data-ashlar-validate] controls are hydrated silently on demand so synchronous
	// submission before MutationObserver runs can never bypass validation.
	// Forms whose `novalidate` attribute was added by validate (preserves author-authored `novalidate`).
	const _novalidate = new WeakSet();
	let _submitForm = null;
	let _submitDetail = null;

	// Validates every validated control `form` owns once (silently hydrating unmounted ones),
	// then appends controls still owned by `form` and still invalid after synchronous listeners settle.
	function _collectInvalid(form, invalidFields) {
		const validated = [];
		for (const el of Array.from(form.elements)) {
			if (el.form !== form) continue;
			const inst = el[DOM_ATTRIBUTE] || (el.hasAttribute(DOM_SELECTOR) ? new AshlarValidate(el, true) : null);
			if (!inst) continue;
			inst._touched = true;
			inst.validate();
			validated.push(el);
		}
		for (const el of validated) {
			const inst = el[DOM_ATTRIBUTE];
			if (inst && el.form === form && !inst.isValid && invalidFields.indexOf(el) === -1) {
				invalidFields.push(el);
			}
		}
	}

	// Capture phase on document: runs before bubble-phase ajax and data-coordinator submit handlers.
	function _onSubmit(e) {
		const form = e.target;
		if (!form || !form.elements) return;
		let hasValidated = false;
		for (const el of form.elements) {
			if (el.form === form && (el[DOM_ATTRIBUTE] || (el.hasAttribute(DOM_SELECTOR) && new AshlarValidate(el, true)))) {
				hasValidated = true;
			}
		}
		if (!hasValidated) return;
		const detail = { invalidFields: [] };
		const prevForm = _submitForm;
		const prevDetail = _submitDetail;
		// Listeners in any phase may set-custom / clear-custom or contribute
		// invalidFields; fields are evaluated only after all of them have run.
		_submitForm = form;
		_submitDetail = detail;
		try {
			dispatch(form, 'ashlar-validate:request-validate', detail);
		} finally {
			_submitForm = prevForm;
			_submitDetail = prevDetail;
		}
		const invalidFields = detail.invalidFields;
		_collectInvalid(form, invalidFields);
		// Prune null, detached, and duplicate entries (preserving in-place array reference for listeners).
		const unique = new Set(invalidFields.filter((el) => el && el.isConnected));
		invalidFields.length = 0;
		for (const el of unique) invalidFields.push(el);
		if (invalidFields.length === 0) return;
		e.preventDefault();
		invalidFields.sort(compareDocumentOrder);
		if (typeof invalidFields[0].focus === 'function') invalidFields[0].focus();
	}

	// Direct (non-submit) request-validate dispatches are answered immediately.
	function _onRequestValidate(e) {
		const form = e.target;
		if (!form || !form.elements || (e.detail && e.detail === _submitDetail)) return;
		const list = e.detail && Array.isArray(e.detail.invalidFields) ? e.detail.invalidFields : [];
		_collectInvalid(form, list);
	}

	// Bubble phase on document: runs synchronously after form/ancestor reset listeners,
	// so e.defaultPrevented is settled and validation state clears before any post-reset fill/validate.
	function _onReset(e) {
		const form = e.target;
		if (e.defaultPrevented || !form || !form.elements) return;
		const elements = form.elements;
		for (let i = 0; i < elements.length; i++) {
			const inst = elements[i][DOM_ATTRIBUTE];
			if (inst && elements[i].form === form) inst.reset();
		}
	}

	// Reconciles `novalidate` on a form from live `form.elements` (no ref-counting).
	function _syncForm(form) {
		if (!form || !form.elements) return;
		const owned = _novalidate.has(form);
		if (form.hasAttribute('novalidate') && !owned) return;
		let active = false;
		for (const el of form.elements) {
			if (el.form === form && el[DOM_ATTRIBUTE]) { active = true; break; }
		}
		if (active && !owned) {
			form.setAttribute('novalidate', '');
			_novalidate.add(form);
		} else if (!active && owned) {
			form.removeAttribute('novalidate');
			_novalidate.delete(form);
		}
	}

	// Reconciles all connected forms (plus any detached forms passed directly) after ownership mutations.
	function _syncForms(a, b) {
		if (a) _syncForm(a);
		if (b && b !== a) _syncForm(b);
		const forms = typeof document !== 'undefined' && document.forms;
		if (forms) {
			for (const f of forms) if (f !== a && f !== b) _syncForm(f);
		}
	}

	// Lifecycle hook: after reparenting (onInit) or a form="" change, drop cached error items
	// and reconcile form novalidate ownership.
	function _resync(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst) return;
		inst._errorItems = undefined;
		const prev = inst._form;
		inst._form = el.form || null;
		_syncForms(prev, inst._form);
	}

	// ─── Component ─────────────────────────────────────────────

	function AshlarValidate(dom, silent) {
		if (dom[DOM_ATTRIBUTE]) return dom[DOM_ATTRIBUTE];
		dom[DOM_ATTRIBUTE] = this;
		this.dom = dom;
		this._touched = false;
		this._customErrors = new Set();
		this._form = dom.form || null;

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
			// During a submit the gate validates every field once, after all listeners ran.
			if (self._touched && (!_submitForm || dom.form !== _submitForm)) self.validate();
		};

		if (!isChangeBased) {
			dom.addEventListener('input', this._onInput);
		}
		dom.addEventListener('change', this._onChange);
		dom.addEventListener('ashlar-validate:set-custom', this._onSetCustom);
		dom.addEventListener('ashlar-validate:clear-custom', this._onClearCustom);

		_syncForm(this._form);

		if (!silent && hasInitialValue(dom)) {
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
		if (this.dom[DOM_ATTRIBUTE] !== this) return;
		this.dom.removeEventListener('input', this._onInput);
		this.dom.removeEventListener('change', this._onChange);
		this.dom.removeEventListener('ashlar-validate:set-custom', this._onSetCustom);
		this.dom.removeEventListener('ashlar-validate:clear-custom', this._onClearCustom);

		const prev = this._form;
		const curr = this.dom.form;
		this._form = null;
		this.dom.classList.remove(CSS_VALID, CSS_INVALID);
		this.dom.removeAttribute('aria-invalid');
		this._errorItems = null;
		delete this.dom[DOM_ATTRIBUTE];
		_syncForms(prev, curr);
	};

	// ─── Init ──────────────────────────────────────────────────

	if (typeof document !== 'undefined') {
		document.addEventListener('submit', _onSubmit, true);
		document.addEventListener('ashlar-validate:request-validate', _onRequestValidate);
		document.addEventListener('reset', _onReset);
		observeLifecycle({ query: 'form', onInit: _syncForms, onDestroy: _syncForms });
		observeAttributes(['id'], function (el) { if (el.tagName === 'FORM') _syncForms(el); });
	}

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarValidate, 'ashlar-validate', {
		attributes: ATTRIBUTES,
		extraAttributes: ['form'],
		onAttributeChange: _resync,
		onInit: _resync
	});
})();
