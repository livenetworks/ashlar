# Component & Coordinator Development Guide

> Real authoring patterns verified against `components/toggle/src/toggle.js`, `components/modal/src/modal.js`, `components/tabs/src/tabs.js`, `components/search/src/search.js`, `components/table-coordinator/src/table-coordinator.js`, and `docs/architecture/component-coding-standards.md`.

---

## 1. Component Directory Anatomy (Library Repository)

Every JS component lives under `components/<name>/`:

```text
components/<name>/
├── src/
│   ├── <name>.js            # Main DOM shell (NOT ashlar-<name>.js or ln-<name>.js)
│   ├── <name>-model.js      # Optional pure, zero-DOM domain logic & algorithms
│   └── <name>.scss          # Optional functional state-only CSS (-> ashlar-core.css)
├── <name>.js                # GENERATED standalone IIFE bundle (skipped by sync:schemas)
├── <name>-dev.scss          # Optional dev visual linter rules (-> ashlar-dev.css)
├── <name>.schema.json       # Partly GENERATED attribute contract (via npm run sync:schemas)
└── README.md                # Component usage & architecture docs
```

**Important fact:** `scripts/build.mjs:173` specifically compiles `components/<name>/src/<name>.js` into `components/<name>/<name>.js`. Using any other entry filename prevents standalone bundle generation.

---

## 2. The Pragmatic Two-Tier Model Principle (`*-model.js`)

Split logic into `src/<name>-model.js` based on **algorithmic complexity and unit-test value**, not dogma:

- **Extract `*-model.js` when the component has:** complex string parsing/tokenization, math/date/formatting calculations, non-trivial sorting/filtering/comparison, or rich edge-case domain rules (verified examples: `autosave`, `chart`, `count`, `data-store`, `date`, `filter`, `key`, `marquee`, `number`, `obfuscator`, `progress`, `repeater`, `reveal`, `router`, `scrollspy`, `slug`, `sort`, `stat`, `table`, `tabs`, `theme`, `time`, `translations`, `typewriter`, `upload`, `validate`).
- **Keep single-file when the component is a lean DOM trigger/coordinator** consuming `core` helpers (verified examples: `accordion`, `ajax`, `circular-progress`, `confirm`, `dropdown`, `editor`, `external-links`, `fill`, `form`, `include`, `link`, `list`, `modal`, `nav`, `options`, `persist`, `picklist`, `popover`, `scroll`, `search`, `sortable`, `table-coordinator`, `toast`, `toggle`, `tooltip`, `ui-coordinator`).

**Model Boundary Rules:**
1. Zero globals (`window`, `document`, `localStorage`, `DOM`). Pure inputs → outputs.
2. **No Speculative Code:** Every exported function must have an active caller in the DOM shell or system.
3. **2-Consumer Lifting Rule:** If 2+ components need the helper, lift it to `components/core/` instead of cross-importing.
4. Unit-test the model directly with `node --test tests/<name>.test.js`.

---

## 3. Canonical Component Implementation Template (v3.2.2)

For **consumer apps**, replace `'../../core'` with `'@livenetworks/ashlar/components/core/index.js'` (ES module build) or destructure from `window.Ashlar` (script-tag `dist/ashlar.iife.js` build). Use your own project prefix (`data-app-*`, `app*`, `app-*:`) for custom components.

```javascript
import {
	registerComponent,
	attrSpec,
	defineAttrs,
	dispatch,
	dispatchCancelable,
	shouldIgnoreClick,
	isTargetDisabled
} from '../../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-example';
	const DOM_ATTRIBUTE = 'ashlarExample'; // PascalCase constructor matches 1:1
	const TRIGGER_ATTRIBUTE = 'data-ashlar-example-for';

	// Double-load guard (required for standalone + master bundle coexistence)
	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// Typed Attribute Contract (SSOT — keys MUST be static string literals)
	const ATTRIBUTES = {
		'data-ashlar-example': {
			prop: 'state',
			type: 'enum',
			values: ['open', 'close'],
			fallback: 'close',
			effect: _syncAttribute,
			description: 'Visibility state of the example panel'
		},
		'data-ashlar-example-for': {
			type: 'string',
			description: 'Target element ID controlled by this trigger'
		}
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	// Shared module-scope resource pool (lazy document click listener)
	const instances = new Set();
	let clickListener = null;

	function _ensureClickListener() {
		if (clickListener) return;
		clickListener = function (e) {
			if (shouldIgnoreClick(e)) return;
			const trigger = e.target.closest('[' + TRIGGER_ATTRIBUTE + ']');
			if (!trigger || isTargetDisabled(trigger)) return;
			const targetId = trigger.getAttribute(TRIGGER_ATTRIBUTE);
			if (!targetId) return;
			const target = document.getElementById(targetId);
			if (!target || !target[DOM_ATTRIBUTE]) return;
			e.preventDefault();
			const next = target.getAttribute(DOM_SELECTOR) === 'open' ? 'close' : 'open';
			target.setAttribute(DOM_SELECTOR, next);
		};
		document.addEventListener('click', clickListener);
	}

	function _maybeRemoveClickListener() {
		if (instances.size > 0 || !clickListener) return;
		document.removeEventListener('click', clickListener);
		clickListener = null;
	}

	function _syncTriggerAria(el, isOpen) {
		if (!el.id) return;
		const triggers = document.querySelectorAll('[' + TRIGGER_ATTRIBUTE + '="' + el.id + '"]');
		for (let i = 0; i < triggers.length; i++) {
			triggers[i].setAttribute('aria-expanded', isOpen ? 'true' : 'false');
		}
	}

	// Constructor name matches DOM_ATTRIBUTE in PascalCase
	function AshlarExample(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC); // live getter-only props (this.state)

		// Committed state tracker: lets cancelable before-* handlers see pre-transition state
		this.isOpen = this.state === 'open';
		this._destroyed = false;

		const self = this;
		this._onRequestOpen = function () { self.dom.setAttribute(DOM_SELECTOR, 'open'); };
		this._onRequestClose = function () { self.dom.setAttribute(DOM_SELECTOR, 'close'); };

		this.dom.addEventListener('ashlar-example:request-open', this._onRequestOpen);
		this.dom.addEventListener('ashlar-example:request-close', this._onRequestClose);

		_syncTriggerAria(dom, this.isOpen);
		instances.add(this);
		_ensureClickListener();
		return this;
	}

	// Prototype methods write the DOM attribute; the shared observer runs _syncAttribute
	AshlarExample.prototype.open = function () {
		this.dom.setAttribute(DOM_SELECTOR, 'open');
	};

	AshlarExample.prototype.close = function () {
		this.dom.setAttribute(DOM_SELECTOR, 'close');
	};

	AshlarExample.prototype.destroy = function () {
		if (!this.dom[DOM_ATTRIBUTE]) return;
		this._destroyed = true;
		this.dom.removeEventListener('ashlar-example:request-open', this._onRequestOpen);
		this.dom.removeEventListener('ashlar-example:request-close', this._onRequestClose);

		// Remove traces created on foreign triggers (ARIA hygiene)
		if (this.dom.id) {
			const triggers = document.querySelectorAll('[' + TRIGGER_ATTRIBUTE + '="' + this.dom.id + '"]');
			for (let i = 0; i < triggers.length; i++) {
				triggers[i].removeAttribute('aria-expanded');
			}
		}

		instances.delete(this);
		_maybeRemoveClickListener();
		delete this.dom[DOM_ATTRIBUTE];
	};

	function _syncAttribute(el) {
		const inst = el[DOM_ATTRIBUTE];
		if (!inst || inst._destroyed) return;
		const shouldBeOpen = el.getAttribute(DOM_SELECTOR) === 'open';
		if (shouldBeOpen === inst.isOpen) return;

		if (shouldBeOpen) {
			const before = dispatchCancelable(el, 'ashlar-example:before-open', { target: el });
			if (before.defaultPrevented) {
				el.setAttribute(DOM_SELECTOR, 'close');
				return;
			}
			inst.isOpen = true;
			_syncTriggerAria(el, true);
			dispatch(el, 'ashlar-example:open', { target: el });
		} else {
			const before = dispatchCancelable(el, 'ashlar-example:before-close', { target: el });
			if (before.defaultPrevented) {
				el.setAttribute(DOM_SELECTOR, 'open');
				return;
			}
			inst.isOpen = false;
			_syncTriggerAria(el, false);
			dispatch(el, 'ashlar-example:close', { target: el });
		}
	}

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarExample, 'ashlar-example', {
		attributes: ATTRIBUTES
	});
})();
```

> **Note on `toggle.js` nuance:** Real `components/toggle/src/toggle.js:116-125` currently does *not* call `removeAttribute('aria-expanded')` on foreign triggers during `destroy()`, even though `DOCTRINE.md` §5 explicitly requires removing foreign ARIA traces. Always include the cleanup loop above in new or updated components.

---

## 4. Naming Conventions *(Established Convention)*

| Artifact | Pattern | Example |
| --- | --- | --- |
| State host attribute | `data-ashlar-{name}` *(or `data-{app}-{name}`)* | `data-ashlar-modal`, `data-ashlar-search` |
| Control / trigger attribute | `data-ashlar-{name}-for` | `data-ashlar-modal-for="user-modal"` |
| Instance property on DOM | `el.ashlar{PascalName}` *(or `el.{app}{PascalName}`)* | `el.ashlarModal`, `el.ashlarSearch` |
| Control instance property | `el.ashlar{PascalName}Control` | `el.ashlarSearchControl` |
| Constructor function name | PascalCase matching `DOM_ATTRIBUTE` 1:1 | `function AshlarModal(dom)`, `function AshlarSearchControl(dom)` |
| Cancelable pre-event | `ashlar-{name}:before-{action}` | `ashlar-modal:before-close` |
| Post-fact notification event | `ashlar-{name}:{action}` | `ashlar-modal:close` |
| Command request event | `ashlar-{name}:request-{action}` | `ashlar-data-store:request-create` |
| i18n dictionary item | `data-ashlar-{name}-dict="key"` | `<li data-ashlar-upload-dict="error-size">` |
| Template identifier | `data-ashlar-template="{name}"` | `<template data-ashlar-template="row">` |

Never name a constructor generically (`_component`, `_constructor`) or shadow JS built-ins (`function Date()`, `function Number()`).

---

## 5. The Two-Host Pattern (Control Host vs. State Host)

When a user control (button, search input) is separate from the stateful element (panel, table, store), decouple them into two hosts (verified in `components/search/src/search.js` and `components/toggle/src/toggle.js`):

1. **Control Host (`data-ashlar-{name}-for="targetId"`):** Listens to user events (`click`, `input`), resolves `document.getElementById(targetId)`, and writes the target's attribute via `target.setAttribute(DOM_SELECTOR, value)`. **Never** calls methods on `target.ashlar*`.
2. **State Host (`id="targetId" data-ashlar-{name}="..."`):** Reacts via its `ATTRIBUTES` `effect`, updates internal/ARIA state, emits lifecycle events, and syncs all matching controls back via reverse ID query:
   ```javascript
   function _syncControls(target, term) {
   	if (!target.id) return;
   	const controls = document.querySelectorAll('[data-ashlar-search-for="' + target.id + '"]');
   	for (const control of controls) {
   		const input = control.matches('input, textarea') ? control : control.querySelector('input, textarea');
   		if (input && input.value !== term) input.value = term;
   	}
   }
   ```
   *(If `target.id` can contain special CSS characters, escape with `CSS.escape(target.id)` as `ui-coordinator.js:100` and `table-coordinator.js:173` do.)*

---

## 6. Shared Resource Pools

Share expensive resources at module scope rather than per instance:

- **Delegated click listeners:** One `document` listener created when the first instance mounts (`instances.size === 1`) and detached when the last instance is destroyed (`instances.size === 0`) — see `toggle.js:26-52` and `modal.js:39-68`.
- **Shared timers:** One module-level `setInterval` iterating an active `Set` of instances (e.g., `time` relative timestamps). Clean up orphaned instances if `!document.body.contains(inst.dom)`.
- **Cached `Intl` formatters / collators:** Cache `Intl.NumberFormat`, `Intl.DateTimeFormat`, and `Intl.Collator` keyed by resolved locale (+ options), as in `table.js:89-94`.
- **WeakRef template cache:** `cloneTemplate` caches `<template>` references in a `Map<string, WeakRef<Element>>` so removed templates can be garbage-collected.

---

## 7. Authoring Layer 2 Coordinators

### A. Lightweight Route / Feature Coordinator (Default for Apps)

Use a plain IIFE (~20–60 lines), never a pseudo-class:

```javascript
(function () {
	'use strict';

	document.addEventListener('ashlar-router:navigated', function (e) {
		if (!e.detail || !e.detail.route || e.detail.route.pattern !== '/reports/:id') return;
		window.Ashlar.fillTemplate(e.detail.target, { id: e.detail.params.id });
	});

	// Feedback reacting to store events lives at persistent scope (outside route teardowns)
	document.addEventListener('ashlar-data-coordinator:error', function (e) {
		if (!e.detail || !e.detail.error) return;
		window.Ashlar.dispatch(window, 'ashlar-toast:enqueue', {
			type: 'error',
			title: 'Sync failed',
			message: e.detail.error.message || String(e.detail.error)
		});
	});
})();
```

### B. Wrapper-Scoped Custom Coordinator (Multi-Instance Workspaces)

When a complex workspace can appear multiple times on a page:

- Mount on a semantic wrapper via `registerComponent('data-acme-workspace', 'acmeWorkspace', AcmeWorkspace, 'acme-workspace', { attributes })`.
- Attach listeners to `this.dom` (never `document`), guard nested wrappers with `e.target.closest('[data-acme-workspace]') === this.dom`, and scope queries to `this.dom.querySelectorAll(...)`.
- Let `data-acme-workspace-*` selection attributes drive child follow attributes via `effect`.
- Read store state (`store.getById` / `store.getAll` after `store.ready`), but issue all writes by dispatching `ashlar-data-coordinator:request-*` events.
- Have child consumers announce readiness by dispatching `*:request-data` on mount so both initial and dynamically injected children receive state automatically.

### C. Global Window-Level Service Variant

For services without per-element instances (e.g., `toast`, `http`, `persist`), attach listeners once with a double-load flag (`window.Ashlar._persistBound`) or `guardBody(...)`. Never couple global coordinators (`ui-coordinator`) to internal validation or submission state of individual local forms.
