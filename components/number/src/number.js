import { bindFormReset, cleanNumericString, dispatch, ensureLocaleObserver, formatNumber, getLocale, getSeparators, interceptValueProperty, parseNumber, registerComponent } from '../../core';
import { calculateCursorPosition } from './number-model.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-number';
	const DOM_ATTRIBUTE = 'ashlarNumber';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	function _syncAttribute(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst) return;
		if (inst.isTextElement) {
			inst._initTextElement();
		} else if (!isNaN(inst.value)) {
			inst._displayFormatted(inst.value);
		}
	}

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-number':          { type: 'marker', effect: _syncAttribute, description: 'Activates localized number formatting on input or text element' },
		'data-ashlar-value':           { type: 'float', effect: _syncAttribute, description: 'Raw unformatted numeric value' },
		'data-ashlar-number-decimals': { type: 'integer', fallback: 0, min: 0, max: 20, effect: _syncAttribute, description: 'Number of decimal fraction digits' },
		'data-ashlar-number-min':      { type: 'float', effect: _syncAttribute, description: 'Minimum allowed numeric value' },
		'data-ashlar-number-max':      { type: 'float', effect: _syncAttribute, description: 'Maximum allowed numeric value' }
	};

	const _inputValueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

	// ─── Component ─────────────────────────────────────────────

	const _instances = new Set();
	let _localeListenerBound = false;

	function _ensureLocaleListener() {
		ensureLocaleObserver();
		if (_localeListenerBound) return;
		_localeListenerBound = true;
		document.addEventListener('ashlar-core:locale-change', function () {
			_instances.forEach(function (inst) {
				if (inst.isTextElement) {
					inst._formatTextContent();
				} else if (!isNaN(inst.value)) {
					inst._displayFormatted(inst.value);
				}
			});
		});
	}

	function AshlarNumber(dom) {
		if (dom[DOM_ATTRIBUTE]) return dom[DOM_ATTRIBUTE];
		dom[DOM_ATTRIBUTE] = this;
		this.dom = dom;
		const self = this;

		_instances.add(this);
		_ensureLocaleListener();

		if (dom.tagName !== 'INPUT') {
			this.isTextElement = true;
			this._animating = false;
			this._onCountStart = function (e) {
				if (e.target === dom) self._animating = true;
			};
			this._onCountDone = function (e) {
				if (e.target === dom) {
					self._animating = false;
					self._formatTextContent();
				}
			};
			dom.addEventListener('ashlar-count:start', this._onCountStart);
			dom.addEventListener('ashlar-count:done', this._onCountDone);
			this._initTextElement();
			return this;
		}

		// ── Create hidden input ─────────────────────────────
		const hidden = document.createElement('input');
		hidden.type = 'hidden';
		hidden.name = dom.name;
		dom.removeAttribute('name');
		if (dom.hasAttribute('data-ashlar-fill-as')) {
			hidden.setAttribute('data-ashlar-fill-as', dom.getAttribute('data-ashlar-fill-as'));
		}
		dom.type = 'text';
		dom.setAttribute('inputmode', 'decimal');
		dom.insertAdjacentElement('afterend', hidden);
		this._hidden = hidden;

		// Form reset: reformat the restored default; programmatic writes below cancel a pending one.
		this._formReset = bindFormReset(dom, function () {
			const def = dom.defaultValue;
			if (def !== '') {
				const num = parseFloat(def);
				if (!isNaN(num)) {
					const maxDecimals = dom.getAttribute('data-ashlar-number-decimals');
					self._setHiddenRaw(num);
					self._setDisplayRaw(formatNumber(num, getLocale(dom), { maxDecimals }));
					dom.dispatchEvent(new Event('input', { bubbles: true }));
					return;
				}
			}
			self._setHiddenRaw('');
			self._setDisplayRaw('');
			dom.dispatchEvent(new Event('input', { bubbles: true }));
		});

		// ── Intercept programmatic value sets on hidden input ──
		interceptValueProperty(hidden, _inputValueDesc, {
			set: function (val, originalSet) {
				self._formReset.cancel(); // a newer write supersedes a pending form reset
				originalSet(val);
				if (val !== '' && !isNaN(parseFloat(val))) {
					const maxDecimals = self.dom.getAttribute('data-ashlar-number-decimals');
					self._setDisplayRaw(formatNumber(parseFloat(val), getLocale(self.dom), { maxDecimals }));
				} else {
					self._setDisplayRaw('');
				}
				self.dom.dispatchEvent(new Event('input', { bubbles: true }));
			}
		});

		// ── Intercept programmatic value sets on visible input (2-way binding) ──
		interceptValueProperty(dom, _inputValueDesc, {
			get: function () {
				return _inputValueDesc.get.call(dom);
			},
			set: function (val) {
				self._formReset.cancel();
				if (val === '') {
					self._setDisplayRaw('');
					self._setHiddenRaw('');
					dom.dispatchEvent(new Event('input', { bubbles: true }));
					return;
				}
				const num = typeof val === 'number' ? val : parseFloat(String(val));
				if (isNaN(num)) {
					self._setDisplayRaw(String(val));
					self._setHiddenRaw('');
				} else {
					self._setHiddenRaw(num);
					const maxDecimals = dom.getAttribute('data-ashlar-number-decimals');
					self._setDisplayRaw(formatNumber(num, getLocale(dom), { maxDecimals }));
				}
				dom.dispatchEvent(new Event('input', { bubbles: true }));
			}
		});

		// ── Bind input event ────────────────────────────────
		this._onInput = function () {
			self._handleInput();
		};
		dom.addEventListener('input', this._onInput);

		// ── Bind keydown event (Backspace over group separators) ──
		this._onKeyDown = function (e) {
			if (e.key !== 'Backspace') return;
			const start = dom.selectionStart;
			const end = dom.selectionEnd;

			if (start !== end || start === 0) return;

			const info = getSeparators(getLocale(dom));
			const val = _inputValueDesc.get.call(dom);
			const charBefore = val[start - 1];

			if (charBefore === info.groupSep || /\s/.test(charBefore)) {
				e.preventDefault();
				const deleteIdx = start - 2 >= 0 ? start - 2 : 0;
				const newVal = val.slice(0, deleteIdx) + val.slice(start);
				_inputValueDesc.set.call(dom, newVal);
				dom.setSelectionRange(deleteIdx, deleteIdx);
				dom.dispatchEvent(new Event('input', { bubbles: true }));
			}
		};
		dom.addEventListener('keydown', this._onKeyDown);

		// ── Bind paste event ────────────────────────────────
		this._onPaste = function (e) {
			e.preventDefault();
			const pasted = (e.clipboardData || window.clipboardData).getData('text');
			const num = parseNumber(pasted, getLocale(dom));
			self.value = isNaN(num) ? NaN : num;
		};
		dom.addEventListener('paste', this._onPaste);

		// ── Handle pre-filled value ─────────────────────────
		const initial = dom.value;
		if (initial !== '') {
			const num = parseFloat(initial);
			if (!isNaN(num)) {
				const maxDecimals = dom.getAttribute('data-ashlar-number-decimals');
				this._setHiddenRaw(num);
				this._setDisplayRaw(formatNumber(num, getLocale(dom), { maxDecimals }));
				dom.dispatchEvent(new Event('input', { bubbles: true }));
			}
		}

		return this;
	}

	AshlarNumber.prototype._initTextElement = function () {
		const dom = this.dom;
		let valAttr = dom.getAttribute('data-ashlar-value');
		let numAttr = dom.getAttribute('data-ashlar-number');
		const hasNumAttr = numAttr !== null && numAttr !== '' && numAttr !== 'true';

		// A data-ashlar-value this instance wrote is a copy of its source, not a source, so read
		// the source again: data-ashlar-number can be rewritten (a recycled ashlar-table row gets
		// another record), and replaced text reaches here before _onSubtreeChange when an
		// attribute changes in the same task. Text this instance formatted keeps the copy:
		// the copy is then the only raw value left.
		const ownMirror = this._autoValue && valAttr !== null && valAttr === this._mirrorValue;
		if (ownMirror && (hasNumAttr || dom.textContent !== this._formattedText)) valAttr = null;

		let candidate = null;
		const nativeVal = dom.tagName === 'DATA' ? dom.getAttribute('value') : null;
		if (valAttr !== null && valAttr !== '') {
			candidate = valAttr;
		} else if (nativeVal !== null && nativeVal !== '') {
			candidate = nativeVal;
		} else if (hasNumAttr) {
			candidate = numAttr;
		} else {
			candidate = dom.textContent.trim();
		}

		const num = parseFloat(candidate);
		if (!isNaN(num)) {
			this._rawValue = num;
			if (!dom.hasAttribute('data-ashlar-value') || ownMirror) {
				const mirror = String(num);
				this._autoValue = true;
				this._mirrorValue = mirror;
				// Written only when it differs: the write re-enters here through the attribute effect.
				if (dom.getAttribute('data-ashlar-value') !== mirror) dom.setAttribute('data-ashlar-value', mirror);
			}
			this._formatTextContent();
		} else {
			this._rawValue = null;
		}
	};

	AshlarNumber.prototype._formatTextContent = function () {
		if (this._animating) return;
		if (this._rawValue !== null && !isNaN(this._rawValue)) {
			const maxDecimals = this.dom.getAttribute('data-ashlar-number-decimals');
			const formatted = formatNumber(this._rawValue, getLocale(this.dom), { maxDecimals });
			this._formattedText = formatted;
			if (this.dom.textContent !== formatted) {
				this.dom.textContent = formatted;
			}
		}
	};

	AshlarNumber.prototype._handleInput = function () {
		const dom = this.dom;
		const raw = _inputValueDesc.get.call(dom);

		// Branch 1: empty
		if (raw === '') {
			this._setHiddenRaw('');
			dispatch(dom, 'ashlar-number:input', { value: NaN, formatted: '' });
			return;
		}

		// Branch 2: just minus sign
		if (raw === '-') {
			this._setHiddenRaw('');
			dispatch(dom, 'ashlar-number:input', { value: NaN, formatted: '-' });
			return;
		}

		// Save cursor context: count digits to the left of cursor
		const cursorPos = dom.selectionStart;
		let digitsBeforeCursor = 0;
		for (let i = 0; i < cursorPos; i++) {
			if (/[0-9]/.test(raw[i])) digitsBeforeCursor++;
		}

		const locale = getLocale(dom);
		const info = getSeparators(locale);
		let workingStr = raw;
		let cleaned = cleanNumericString(raw, info.groupSep, info.decimalSep);
		let num = parseFloat(cleaned);

		if (isNaN(num)) {
			this._setHiddenRaw('');
			dispatch(dom, 'ashlar-number:input', { value: NaN, formatted: raw });
			return;
		}

		// Transformation (Non-Terminal): Apply data-ashlar-number-decimals truncation
		const maxDecimalsAttr = dom.getAttribute('data-ashlar-number-decimals');
		const decimalIndex = cleaned.indexOf('.');
		if (maxDecimalsAttr !== null && decimalIndex !== -1) {
			const allowed = parseInt(maxDecimalsAttr, 10);
			const afterDec = cleaned.slice(decimalIndex + 1);
			if (allowed === 0) {
				cleaned = cleaned.slice(0, decimalIndex);
				workingStr = workingStr.split(info.decimalSep)[0];
				num = parseFloat(cleaned);
				this._setDisplayRaw(workingStr);
			} else if (afterDec.length > allowed) {
				cleaned = cleaned.slice(0, decimalIndex + 1 + allowed);
				const parts = workingStr.split(info.decimalSep);
				workingStr = parts[0] + info.decimalSep + parts[1].slice(0, allowed);
				num = parseFloat(cleaned);
				this._setDisplayRaw(workingStr);
			}
		}

		// Max Clamping: Evaluated BEFORE trailing separator / zero branches
		const maxAttr = dom.getAttribute('data-ashlar-number-max');
		if (maxAttr !== null && num > parseFloat(maxAttr)) {
			const maxVal = parseFloat(maxAttr);
			const formatted = formatNumber(maxVal, locale, { maxDecimals: maxDecimalsAttr });
			this._setDisplayRaw(formatted);
			this._setHiddenRaw(maxVal);
			dom.setSelectionRange(formatted.length, formatted.length);
			dispatch(dom, 'ashlar-number:input', { value: maxVal, formatted: formatted });
			return;
		}

		// Trailing Decimal Separator (user is about to type decimals)
		if (workingStr.endsWith(info.decimalSep) || (info.decimalSep !== '.' && workingStr.endsWith('.'))) {
			this._setHiddenRaw(num);
			dispatch(dom, 'ashlar-number:input', { value: num, formatted: workingStr });
			return;
		}

		// Trailing Zeros after Decimal (user is still typing fractional part)
		const curDecIdx = cleaned.indexOf('.');
		if (curDecIdx !== -1) {
			const afterDec = cleaned.slice(curDecIdx + 1);
			if (afterDec.endsWith('0')) {
				this._setHiddenRaw(num);
				dispatch(dom, 'ashlar-number:input', { value: num, formatted: workingStr });
				return;
			}
		}

		// Standard Formatting
		let formatted;
		if (maxDecimalsAttr !== null) {
			formatted = formatNumber(num, locale, { maxDecimals: maxDecimalsAttr });
		} else {
			const userDecimals = curDecIdx !== -1 ? cleaned.slice(curDecIdx + 1).length : 0;
			formatted = formatNumber(num, locale, { userDecimals });
		}

		this._setDisplayRaw(formatted);

		// Restore cursor position
		const newPos = calculateCursorPosition(formatted, digitsBeforeCursor);
		dom.setSelectionRange(newPos, newPos);

		// Update hidden input
		this._setHiddenRaw(num);

		dispatch(dom, 'ashlar-number:input', { value: num, formatted: formatted });
	};

	AshlarNumber.prototype._setHiddenRaw = function (val) {
		if (this._hidden) {
			_inputValueDesc.set.call(this._hidden, String(val));
		}
	};

	AshlarNumber.prototype._setDisplayRaw = function (str) {
		if (this.isTextElement) {
			this.dom.textContent = String(str);
		} else {
			_inputValueDesc.set.call(this.dom, String(str));
		}
	};

	AshlarNumber.prototype._displayFormatted = function (num) {
		if (this.isTextElement) {
			this._formatTextContent();
		} else {
			const maxDecimals = this.dom.getAttribute('data-ashlar-number-decimals');
			this._setDisplayRaw(formatNumber(num, getLocale(this.dom), { maxDecimals }));
		}
	};

	// ─── Public API ───────────────────────────────────────────

	Object.defineProperty(AshlarNumber.prototype, 'value', {
		get: function () {
			if (this.isTextElement) {
				return this._rawValue;
			}
			const raw = _inputValueDesc.get.call(this._hidden);
			return raw === '' ? NaN : parseFloat(raw);
		},
		set: function (val) {
			const num = typeof val === 'number' ? val : parseFloat(val);
			if (this.isTextElement) {
				if (isNaN(num)) {
					this._rawValue = null;
					this.dom.textContent = '';
				} else {
					this._rawValue = num;
					this.dom.setAttribute('data-ashlar-value', String(num));
					this._formatTextContent();
				}
				return;
			}

			this._formReset.cancel();
			if (isNaN(num)) {
				this._setDisplayRaw('');
				this._setHiddenRaw('');
				this.dom.dispatchEvent(new Event('input', { bubbles: true }));
				return;
			}
			this._setHiddenRaw(num);
			const maxDecimals = this.dom.getAttribute('data-ashlar-number-decimals');
			this._setDisplayRaw(formatNumber(num, getLocale(this.dom), { maxDecimals }));
			this.dom.dispatchEvent(new Event('input', { bubbles: true }));
		}
	});

	Object.defineProperty(AshlarNumber.prototype, 'formatted', {
		get: function () {
			if (this.isTextElement) {
				return this.dom.textContent;
			}
			return _inputValueDesc.get.call(this.dom);
		}
	});

	AshlarNumber.prototype.destroy = function () {
		if (this.dom[DOM_ATTRIBUTE] !== this) return;
		_instances.delete(this);
		if (this._onLocaleChange) {
			document.removeEventListener('ashlar-core:locale-change', this._onLocaleChange);
		}
		if (this.isTextElement) {
			this.dom.removeEventListener('ashlar-count:start', this._onCountStart);
			this.dom.removeEventListener('ashlar-count:done', this._onCountDone);
		} else {
			this._formReset.dispose();
			this.dom.removeEventListener('input', this._onInput);
			this.dom.removeEventListener('keydown', this._onKeyDown);
			this.dom.removeEventListener('paste', this._onPaste);
			const rawVal = this._hidden ? _inputValueDesc.get.call(this._hidden) : '';
			if (this._hidden) {
				this.dom.name = this._hidden.name;
				this._hidden.remove();
				this._hidden = null;
			}
			delete this.dom.value;
			this.dom.type = 'number';
			this.dom.removeAttribute('inputmode');
			this.dom.value = rawVal;
		}
		delete this.dom[DOM_ATTRIBUTE];
	};

	function _onSubtreeChange(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || !inst.isTextElement || inst._animating) return;
		if (el.textContent !== inst._formattedText) {
			if (inst._autoValue) el.removeAttribute('data-ashlar-value');
			inst._initTextElement();
		}
	}

	// ─── Init ──────────────────────────────────────────────────

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarNumber, 'ashlar-number', {
		attributes: ATTRIBUTES,
		extraAttributes: ['lang'],
		onAttributeChange: _syncAttribute,
		onSubtreeChange: _onSubtreeChange
	});
})();
