// ─── Form Method Resolution ────────────────────────────────

export function resolveFormMethod(form) {
	const methodInput = form.querySelector('input[name="_method"]');
	const raw = (methodInput && methodInput.value !== '') ? methodInput.value : form.method;
	return (raw || '').toUpperCase();
}

// ─── Form Serialization ───────────────────────────────────

export function serializeForm(form, opts) {
	const typed = !!(opts && opts.typed);
	const exclude = opts && opts.exclude;
	const data = {};
	const elements = form.elements;

	const checkboxCounts = {};
	if (typed) {
		for (let i = 0; i < elements.length; i++) {
			const el = elements[i];
			if (el.name && el.type === 'checkbox' && !el.disabled) {
				checkboxCounts[el.name] = (checkboxCounts[el.name] || 0) + 1;
			}
		}
	}

	for (let i = 0; i < elements.length; i++) {
		const el = elements[i];
		if (!el.name || el.disabled || el.type === 'file' || el.type === 'submit' || el.type === 'button') continue;
		if (exclude && el.matches && el.matches(exclude)) continue;

		if (el.type === 'checkbox') {
			if (typed && checkboxCounts[el.name] === 1) {
				data[el.name] = el.checked;
			} else {
				if (!data[el.name]) data[el.name] = [];
				if (el.checked) data[el.name].push(el.value);
			}
		} else if (el.type === 'radio') {
			if (el.checked) data[el.name] = el.value;
		} else if (el.type === 'select-multiple') {
			data[el.name] = [];
			for (let j = 0; j < el.options.length; j++) {
				if (el.options[j].selected) data[el.name].push(el.options[j].value);
			}
		} else if (typed && el.type === 'hidden') {
			data[el.name] = el.value;
		} else if (typed && (el.type === 'number' || el.type === 'range')) {
			const n = Number(el.value);
			data[el.name] = (el.value === '' || isNaN(n)) ? null : n;
		} else {
			data[el.name] = el.value;
		}
	}

	return data;
}

// ─── Form Population ──────────────────────────────────────

export function coerceBool(value) {
	if (typeof value !== 'string') return !!value;
	const v = value.trim().toLowerCase();
	return v !== 'false' && v !== '0' && v !== '' && v !== 'off' && v !== 'no';
}

export function populateForm(form, data) {
	const elements = form.elements;
	const filled = [];

	const checkboxCounts = {};
	for (let i = 0; i < elements.length; i++) {
		const el = elements[i];
		if (el.name && el.type === 'checkbox') {
			checkboxCounts[el.name] = (checkboxCounts[el.name] || 0) + 1;
		}
	}

	for (let i = 0; i < elements.length; i++) {
		const el = elements[i];
		if (el.type === 'file' || el.type === 'submit' || el.type === 'button') continue;

		const matchKey = el.getAttribute('data-ashlar-fill-as') || el.name;
		if (!matchKey || !(matchKey in data)) continue;

		const value = data[matchKey];

		if (el.type === 'checkbox') {
			if (Array.isArray(value)) {
				el.checked = value.indexOf(el.value) !== -1;
			} else if (checkboxCounts[el.name] > 1) {
				const list = String(value).split(',').map(function (s) { return s.trim(); });
				el.checked = list.indexOf(el.value) !== -1;
			} else {
				el.checked = coerceBool(value);
			}
			filled.push(el);
		} else if (el.type === 'radio') {
			el.checked = el.value === String(value);
			filled.push(el);
		} else if (el.type === 'select-multiple') {
			if (Array.isArray(value)) {
				for (let j = 0; j < el.options.length; j++) {
					el.options[j].selected = value.indexOf(el.options[j].value) !== -1;
				}
			}
			filled.push(el);
		} else {
			el.value = value;
			if (el.tagName === 'SELECT' && value != null) {
				el.setAttribute('data-ashlar-value', value);
			}
			filled.push(el);
		}
	}

	return filled;
}

// ─── Value Property Interception ───────────────────────────

export function interceptValueProperty(dom, descriptor, { get, set }) {
	Object.defineProperty(dom, 'value', {
		get: function () {
			if (get) {
				return get.call(this);
			}
			return descriptor.get.call(this);
		},
		set: function (val) {
			if (set) {
				set.call(this, val, (originalVal) => descriptor.set.call(this, originalVal));
			} else {
				descriptor.set.call(this, val);
			}
		},
		configurable: true
	});
}

// ─── Deferred Form Reset ───────────────────────────────────

// The form a native reset restores `control` with: listed controls use their native
// `form` (including form="id"); other elements use their closest <form>.
function _resetOwner(control) {
	return control.form !== undefined ? control.form : (control.closest ? control.closest('form') : null);
}

const _resetBindings = new WeakMap();
const _resetDocs = new WeakSet();
let _nonListedResets = 0;

function _triggerReset(el, form, e) {
	const set = _resetBindings.get(el);
	if (!set || _resetOwner(el) !== form) return;
	set.forEach(function (b) { b.queue(e); });
}

function _onDocReset(e) {
	const form = e.target;
	if (!form) return;
	_triggerReset(form, form, e);
	if (form.elements) {
		for (let i = 0; i < form.elements.length; i++) _triggerReset(form.elements[i], form, e);
	}
	if (_nonListedResets > 0 && form.querySelectorAll) {
		const all = form.querySelectorAll('*');
		for (let i = 0; i < all.length; i++) _triggerReset(all[i], form, e);
	}
}

/**
 * Runs `callback` after a native reset of the control's owning form has restored
 * control values. `reset` fires BEFORE the browser restores defaults and is cancelable,
 * so the callback runs one macrotask later — once per burst of resets, and only if at
 * least one reset in the burst was not cancelled. Never runs after cancel()/dispose()
 * or while `control` is disconnected. Uses a single shared delegated `document` capture
 * listener backed by a WeakMap so detached controls cannot leak and each reset only
 * inspects the resetting form's controls. The owner is resolved when each reset fires,
 * so reparenting and form="id" changes need no rebinding.
 * Call cancel() when the component writes newer state the pending callback would overwrite.
 * @param {Element} control
 * @param {function():void} callback
 * @returns {{cancel: function():void, dispose: function():void}} dispose is idempotent
 */
export function bindFormReset(control, callback) {
	if (!_resetDocs.has(document)) {
		_resetDocs.add(document);
		document.addEventListener('reset', _onDocReset, true);
	}
	const nonListed = control.form === undefined;
	if (nonListed) _nonListedResets++;

	let resets = [];
	let timer = null;
	function cancel() {
		clearTimeout(timer);
		timer = null;
		resets = [];
	}
	function flush() {
		const applied = resets.some(function (e) { return !e.defaultPrevented; });
		cancel();
		if (applied && control.isConnected) callback();
	}
	const entry = {
		queue: function (e) {
			if (resets[resets.length - 1] === e) return;
			resets.push(e);
			if (timer === null) timer = setTimeout(flush, 0);
		}
	};
	let set = _resetBindings.get(control);
	if (!set) {
		set = new Set();
		_resetBindings.set(control, set);
	}
	set.add(entry);

	return {
		cancel: cancel,
		dispose: function () {
			cancel();
			if (set.delete(entry)) {
				if (!set.size) _resetBindings.delete(control);
				if (nonListed) _nonListedResets--;
			}
		}
	};
}

if (typeof window !== 'undefined') {
	window.Ashlar = window.Ashlar || {};
	window.Ashlar.coerceBool = coerceBool;
	window.Ashlar.populateForm = populateForm;
	window.Ashlar.serializeForm = serializeForm;
	window.Ashlar.resolveFormMethod = resolveFormMethod;
}
