import {
	buildDict,
	cloneTemplateScoped,
	cloneTemplate,
	dispatch,
	dispatchCancelable,
	getLocale,
	registerComponent,
	defineAttrs,
	attrSpec,
	attrStr,
	attrJson,
	shouldIgnoreClick
} from '../../core';

import {
	buildFieldName,
	formatPlaceholder,
	formatRemoveLabel,
	parseLocales,
	resolveLanguageName,
	filterAvailableLocales,
	resolveTranslationValue
} from './translations-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-translations';
	const DOM_ATTRIBUTE = 'ashlarTranslations';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-translations': { type: 'marker', description: 'Mounts multi-language translation coordinator on form container' },
		'data-ashlar-translations-default': { prop: 'defaultLang', read: attrStr, type: 'string', fallback: '', description: 'Default primary language code (e.g. en)' },
		'data-ashlar-translations-placeholder': { prop: 'placeholderLabel', read: attrStr, type: 'string', fallback: '{lang} translation', description: 'Placeholder label pattern for cloned translation inputs' },
		'data-ashlar-translations-remove-label': { prop: 'removeLabel', read: attrStr, type: 'string', fallback: 'Remove {lang}', description: 'Accessible label template for translation removal buttons' },
		'data-ashlar-translations-locales': { prop: '_localesRaw', read: attrJson, type: 'json', fallback: null, description: 'JSON dictionary of supported locale codes and display labels' },
		'data-ashlar-translations-dict': { type: 'string', description: 'Dictionary key prefix mapping for translatable labels' },
		'data-ashlar-translations-menu': { type: 'marker', description: 'Menu container holding available language items' },
		'data-ashlar-translations-active': { type: 'marker', description: 'Container holding active language badge tags' },
		'data-ashlar-translations-add': { type: 'trigger', description: 'Trigger button to open translation language menu' },
		'data-ashlar-translations-lang': { type: 'string', description: 'Language code associated with active language badge or menu item' },
		'data-ashlar-translations-prefix': { type: 'string', description: 'Prefix format pattern for nested translatable field names' },
		'data-ashlar-translatable': { type: 'string', description: 'Marks form control container as translatable, value is field name' },
		'data-ashlar-translatable-lang': { type: 'string', description: 'Language code assigned to specific translatable input instance' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// ─── Component Constructor ─────────────────────────────

	function AshlarTranslations(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.dict = buildDict(dom, 'data-ashlar-translations-dict');
		this.locale = getLocale(dom);
		this.activeLanguages = new Set();
		this._clonedFields = new Set();
		this._flaggedOriginals = new Set();
		this._triggerHiddenSnapshots = new WeakMap();

		this.badgesEl = dom.querySelector('[data-ashlar-translations-active]');
		this.menuEl = dom.querySelector('[data-ashlar-translations-menu]') || dom.querySelector('[data-ashlar-dropdown] > [data-ashlar-toggle]');

		// Parse locales from attribute (or empty fallback)
		this.locales = parseLocales(this._localesRaw, {});

		// Flag original inputs with default language
		this._applyDefaultLang();

		const self = this;

		// Delegated click listener for dropdown menu items
		if (this.menuEl) {
			this._boundMenuClick = function (e) {
				if (shouldIgnoreClick(e)) return;
				const btn = e.target.closest('button[data-ashlar-translations-lang]');
				if (!btn || !self.menuEl.contains(btn)) return;

				e.preventDefault();
				e.stopPropagation();

				const lang = btn.getAttribute('data-ashlar-translations-lang');
				if (self.menuEl.getAttribute('data-ashlar-toggle') === 'open') {
					self.menuEl.setAttribute('data-ashlar-toggle', 'close');
				}
				if (lang) {
					self.addLanguage(lang);
				}
			};
			this.menuEl.addEventListener('click', this._boundMenuClick);
		}

		// Delegated click listener for active badges remove button
		if (this.badgesEl) {
			this._boundBadgesClick = function (e) {
				if (shouldIgnoreClick(e)) return;
				const btn = e.target.closest('button');
				if (!btn || !self.badgesEl.contains(btn)) return;
				const item = btn.closest('[data-ashlar-translations-lang]');
				const lang = item ? item.getAttribute('data-ashlar-translations-lang') : null;
				if (lang) {
					e.preventDefault();
					e.stopPropagation();
					self.removeLanguage(lang);
				}
			};
			this.badgesEl.addEventListener('click', this._boundBadgesClick);
		}

		// Populate dropdown menu
		this._updateDropdown();

		// Bind request events
		this._onRequestAdd = function (e) {
			if (e.detail && e.detail.lang) {
				self.addLanguage(e.detail.lang, e.detail.values);
			}
		};
		this._onRequestRemove = function (e) {
			if (e.detail && e.detail.lang) {
				self.removeLanguage(e.detail.lang);
			}
		};
		dom.addEventListener('ashlar-translations:request-add', this._onRequestAdd);
		dom.addEventListener('ashlar-translations:request-remove', this._onRequestRemove);

		// Rebuild translations from an ashlar-fill record. Handle only a dispatch at this
		// host, not events bubbled from [data-ashlar-fillable] descendants.
		this._onFill = function (e) {
			if (e.target !== self.dom) return;
			self._clearLanguages();
			if (!e.detail) return;
			// record.trans: object or JSON string -> plain object (same contract as locales)
			const trans = parseLocales(e.detail.trans);
			for (const lang of Object.keys(trans)) {
				self.addLanguage(lang, trans[lang]);
			}
		};
		dom.addEventListener('ashlar-fill', this._onFill);

		// Detect pre-rendered server translations
		this._detectExisting();

		return this;
	}

	// ─── Default language flag ─────────────────────────────────

	AshlarTranslations.prototype._applyDefaultLangToWrapper = function (wrapper) {
		if (!this.defaultLang || !wrapper) return;
		const originals = wrapper.querySelectorAll('input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])');
		for (const el of originals) {
			el.setAttribute('data-ashlar-translatable-lang', this.defaultLang);
			this._flaggedOriginals.add(el);
		}
	};

	AshlarTranslations.prototype._applyDefaultLang = function () {
		if (!this.defaultLang) return;

		const translatables = this.dom.querySelectorAll('[data-ashlar-translatable]');
		for (const wrapper of translatables) {
			this._applyDefaultLangToWrapper(wrapper);
		}
	};

	AshlarTranslations.prototype._cloneForWrapper = function (wrapper, lang, values) {
		if (!wrapper || !lang) return;
		if (wrapper.querySelector('[data-ashlar-translatable-lang="' + lang + '"]')) return;

		const field = wrapper.getAttribute('data-ashlar-translatable');
		const prefix = wrapper.getAttribute('data-ashlar-translations-prefix') || '';

		const original = wrapper.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || wrapper.querySelector('input, textarea, select');
		if (!original) return;

		const langName = resolveLanguageName(lang, this.locales, this.locale);
		const placeholderPattern = (this.dict && this.dict['placeholder']) || this.placeholderLabel;
		const placeholderText = formatPlaceholder(placeholderPattern, langName);

		const clone = original.cloneNode(original.tagName === 'SELECT');
		clone.name = buildFieldName(field, lang, prefix);
		clone.value = values ? resolveTranslationValue(values, field, prefix) : '';
		clone.removeAttribute('id');

		if ('placeholder' in clone) {
			clone.placeholder = placeholderText;
		}
		clone.setAttribute('aria-label', placeholderText);
		clone.setAttribute('data-ashlar-translatable-lang', lang);

		const existing = wrapper.querySelectorAll('[data-ashlar-translatable-lang]');
		const insertAfter = existing.length > 0 ? existing[existing.length - 1] : original;
		insertAfter.parentNode.insertBefore(clone, insertAfter.nextSibling);
		this._clonedFields.add(clone);
	};

	AshlarTranslations.prototype._syncWrapper = function (wrapper) {
		if (!wrapper) return;
		this._applyDefaultLangToWrapper(wrapper);
		for (const lang of this.activeLanguages) {
			this._cloneForWrapper(wrapper, lang, null);
		}
	};

	AshlarTranslations.prototype._onSubtreeChange = function (mutation) {
		if (!mutation || !mutation.addedNodes || !mutation.addedNodes.length) return;

		for (let i = 0; i < mutation.addedNodes.length; i++) {
			const node = mutation.addedNodes[i];
			if (node.nodeType !== 1) continue;

			if (node.matches && node.matches('[data-ashlar-translatable]')) {
				this._syncWrapper(node);
			}
			if (node.querySelectorAll) {
				const nested = node.querySelectorAll('[data-ashlar-translatable]');
				for (let j = 0; j < nested.length; j++) {
					this._syncWrapper(nested[j]);
				}
			}
		}
	};

	// ─── Detect existing translations ──────────────────────────

	AshlarTranslations.prototype._detectExisting = function () {
		const existing = this.dom.querySelectorAll('[data-ashlar-translatable-lang]');
		for (const el of existing) {
			const lang = el.getAttribute('data-ashlar-translatable-lang');
			if (lang && lang !== this.defaultLang) {
				this.activeLanguages.add(lang);
			}
		}

		if (this.activeLanguages.size > 0) {
			this._updateBadges();
			this._updateDropdown();
		}
	};

	// ─── Dropdown update ───────────────────────────────────────

	AshlarTranslations.prototype._updateDropdown = function () {
		if (!this.menuEl) return;

		this.menuEl.textContent = '';
		const available = filterAvailableLocales(this.locales, this.activeLanguages, this.defaultLang);

		for (let i = 0; i < available.length; i++) {
			const [lang, langName] = available[i];
			const frag = cloneTemplateScoped(this.dom, 'ashlar-translations-menu-item') || cloneTemplate('ashlar-translations-menu-item', 'ashlar-translations');
			if (!frag) return;

			const btn = frag.querySelector('[data-ashlar-translations-lang]');
			if (!btn) continue;
			btn.setAttribute('data-ashlar-translations-lang', lang);
			btn.textContent = langName;

			this.menuEl.appendChild(frag);
		}

		// Hide trigger if no languages available
		const triggerBtn = this.dom.querySelector('[data-ashlar-translations-add]');
		if (triggerBtn) {
			if (!this._triggerHiddenSnapshots.has(triggerBtn)) {
				this._triggerHiddenSnapshots.set(triggerBtn, triggerBtn.hidden);
			}
			triggerBtn.hidden = available.length === 0;
		}
	};

	// ─── Badges update ─────────────────────────────────────────

	AshlarTranslations.prototype._updateBadges = function () {
		if (!this.badgesEl) return;

		this.badgesEl.textContent = '';
		const self = this;
		const removePattern = (this.dict && this.dict['remove-label']) || this.removeLabel;

		this.activeLanguages.forEach(function (lang) {
			const frag = cloneTemplateScoped(self.dom, 'ashlar-translations-badge') || cloneTemplate('ashlar-translations-badge', 'ashlar-translations');
			if (!frag) return;

			const p = frag.querySelector('[data-ashlar-translations-lang]');
			if (!p) return;
			p.setAttribute('data-ashlar-translations-lang', lang);

			const langName = resolveLanguageName(lang, self.locales, self.locale);
			const label = p.querySelector('span');
			if (label) {
				label.textContent = langName;
			}

			const closeBtn = p.querySelector('button');
			if (closeBtn) {
				closeBtn.setAttribute('aria-label', formatRemoveLabel(removePattern, langName));
			}

			self.badgesEl.appendChild(frag);
		});
	};

	// ─── Language field cleanup ────────────────────────────────

	AshlarTranslations.prototype._removeLanguageFields = function (lang) {
		const fields = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + lang + '"]');
		for (const el of fields) {
			this._clonedFields.delete(el);
			el.parentNode.removeChild(el);
		}
		this.activeLanguages.delete(lang);
	};

	// Silent bulk removal (no before-remove / removed events): used by ashlar-fill, where a veto must not leave stale languages.
	AshlarTranslations.prototype._clearLanguages = function () {
		for (const lang of Array.from(this.activeLanguages)) {
			this._removeLanguageFields(lang);
		}
		this._updateDropdown();
		this._updateBadges();
	};

	// ─── Public API ────────────────────────────────────────────

	AshlarTranslations.prototype.addLanguage = function (lang, values) {
		if (!lang || lang === this.defaultLang || this.activeLanguages.has(lang)) return;

		const langName = resolveLanguageName(lang, this.locales, this.locale);
		const before = dispatchCancelable(this.dom, 'ashlar-translations:before-add', {
			target: this.dom, lang: lang, langName: langName
		});
		if (before.defaultPrevented) return;

		this.activeLanguages.add(lang);
		values = values || {};

		// Clone inputs for each translatable field
		const translatables = this.dom.querySelectorAll('[data-ashlar-translatable]');
		for (const wrapper of translatables) {
			this._cloneForWrapper(wrapper, lang, values);
		}

		this._updateDropdown();
		this._updateBadges();

		dispatch(this.dom, 'ashlar-translations:added', {
			target: this.dom, lang: lang, langName: langName
		});
	};

	AshlarTranslations.prototype.sync = function () {
		const translatables = this.dom.querySelectorAll('[data-ashlar-translatable]');
		for (const wrapper of translatables) {
			this._syncWrapper(wrapper);
		}
	};

	AshlarTranslations.prototype.removeLanguage = function (lang) {
		// Default language can never be removed; only active translations
		if (!lang || lang === this.defaultLang || !this.activeLanguages.has(lang)) return;

		const before = dispatchCancelable(this.dom, 'ashlar-translations:before-remove', {
			target: this.dom, lang: lang
		});
		if (before.defaultPrevented) return;

		// Remove all translation inputs for this language
		this._removeLanguageFields(lang);
		this._updateDropdown();
		this._updateBadges();

		dispatch(this.dom, 'ashlar-translations:removed', {
			target: this.dom, lang: lang
		});
	};

	AshlarTranslations.prototype.getActiveLanguages = function () {
		return new Set(this.activeLanguages);
	};

	AshlarTranslations.prototype.hasLanguage = function (lang) {
		return this.activeLanguages.has(lang);
	};

	AshlarTranslations.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;

		// Remove only dynamically cloned translation inputs (preserve SSR fields)
		for (const el of this._clonedFields) {
			if (el.parentNode) {
				el.parentNode.removeChild(el);
			}
		}
		this._clonedFields.clear();

		// Remove default-lang attribute only from originals tagged by this instance
		for (const el of this._flaggedOriginals) {
			el.removeAttribute('data-ashlar-translatable-lang');
		}
		this._flaggedOriginals.clear();

		if (this.badgesEl) {
			this.badgesEl.textContent = '';
			if (this._boundBadgesClick) {
				this.badgesEl.removeEventListener('click', this._boundBadgesClick);
				this._boundBadgesClick = null;
			}
		}

		if (this.menuEl) {
			this.menuEl.textContent = '';
			if (this._boundMenuClick) {
				this.menuEl.removeEventListener('click', this._boundMenuClick);
				this._boundMenuClick = null;
			}
		}

		const triggerBtn = this.dom.querySelector('[data-ashlar-translations-add]');
		if (triggerBtn && this._triggerHiddenSnapshots.has(triggerBtn)) {
			triggerBtn.hidden = this._triggerHiddenSnapshots.get(triggerBtn);
			this._triggerHiddenSnapshots.delete(triggerBtn);
		}

		this.dom.removeEventListener('ashlar-translations:request-add', this._onRequestAdd);
		this.dom.removeEventListener('ashlar-translations:request-remove', this._onRequestRemove);
		this.dom.removeEventListener('ashlar-fill', this._onFill);

		this.activeLanguages.clear();
		delete this.dom[DOM_ATTRIBUTE];
	};

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarTranslations, 'ashlar-translations', {
		attributes: ATTRIBUTES,
		onSubtreeChange: function (host, mutation) {
			if (host[DOM_ATTRIBUTE]) host[DOM_ATTRIBUTE]._onSubtreeChange(mutation);
		}
	});
})();
