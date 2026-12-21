import { bindFormReset, registerComponent, defineAttrs, attrSpec, attrStr, interceptValueProperty, warn } from '../../core';
import { generateSlug } from './slug-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-slug-from';
	const DOM_ATTRIBUTE = 'ashlarSlug';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-slug-from': { prop: 'sourceName', type: 'string', read: attrStr, fallback: '', description: 'Name of the source input field to derive URL slug from' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);
	const _inputValueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

	function AshlarSlug(dom) {
		if (dom[DOM_ATTRIBUTE]) return dom[DOM_ATTRIBUTE];
		dom[DOM_ATTRIBUTE] = this;
		this.dom = dom;
		this.form = null;
		this.source = null;

		if (dom.tagName !== 'INPUT') {
			warn('[ashlar-slug] Can only be applied to <input>, got:', dom.tagName);
			return this;
		}
		const form = dom.form;
		if (!form) {
			warn('[ashlar-slug] Slug input is not inside a <form>:', dom);
			return this;
		}
		defineAttrs(this, dom, ATTR_SPEC);
		const source = form.elements[this.sourceName];
		if (!source) {
			warn('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', dom);
			return this;
		}
		if (typeof source.addEventListener !== 'function') {
			warn('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', dom);
			return this;
		}

		const self = this;
		this.form = form;
		this.source = source;
		this._pristine = dom.value === '';
		this._mirroring = false;
		this._formReset = bindFormReset(dom, function () {
			self._pristine = dom.value === '';
		});

		interceptValueProperty(dom, _inputValueDesc, {
			get: function () { return _inputValueDesc.get.call(dom); },
			set: function (val) {
				self._formReset.cancel(); // a newer write (including a mirror) supersedes a pending form reset
				_inputValueDesc.set.call(dom, val);
				if (!self._mirroring) self._pristine = (val === '' || val === null || val === undefined);
			}
		});

		this._onSource = function () { if (self._pristine) self._mirror(); };
		this._onSlug = function () { if (!self._mirroring) self._pristine = dom.value === ''; };
		source.addEventListener('input', this._onSource);
		dom.addEventListener('input', this._onSlug);

		// Initial check — if source field already has text and slug is pristine, mirror immediately
		if (this._pristine && source.value.trim() !== '') this._mirror();
		return this;
	}

	AshlarSlug.prototype._mirror = function () {
		this._mirroring = true;
		try {
			this.dom.value = generateSlug(this.source.value);
			this.dom.dispatchEvent(new Event('input', { bubbles: true }));
		} finally {
			this._mirroring = false;
		}
	};

	AshlarSlug.prototype.destroy = function () {
		if (this.dom[DOM_ATTRIBUTE] !== this) return;
		if (this.source) {
			this.source.removeEventListener('input', this._onSource);
			this.dom.removeEventListener('input', this._onSlug);
			this._formReset.dispose();
			delete this.dom.value;
		}
		this.form = null;
		this.source = null;
		delete this.dom[DOM_ATTRIBUTE];
	};

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarSlug, 'ashlar-slug', {
		attributes: ATTRIBUTES
	});
})();
