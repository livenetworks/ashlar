# Ashlar Anti-Patterns Catalog (❌ vs. ✅)

> Every mistake below represents a real architectural violation or subtle bug observed in Ashlar development or likely to be introduced by agents carrying framework habits.

---

## 1. Wrong Imports & Hallucinated Globals

```javascript
// ❌ Incorrect: non-existent global, wrong package entry, or loading both bundles
window.ashlarCore.registerComponent(...);
import { fill, registerComponent } from '@livenetworks/ashlar'; // dist/ashlar.js is side-effect-only!
// Loading both ES module imports AND <script src="dist/ashlar.iife.js"> overwrites core registries!

// ✅ Correct (ES module app)
import { fill, registerComponent } from '@livenetworks/ashlar/components/core/index.js';

// ✅ Correct (Script-tag page loading dist/ashlar.iife.js)
const { fill, registerComponent } = window.Ashlar;

// ✅ Correct (Inside Ashlar library components/<name>/src/<name>.js)
import { fill, registerComponent } from '../../core';
```

---

## 2. Manual Instantiation & Custom Boot Registries

```javascript
// ❌ Incorrect: breaks MutationObserver ownership and double-init guards
const modal = new AshlarModal(document.getElementById('user-modal'));
window.App = { initPage() { /* manual queries */ } };

// ✅ Correct: declarative markup + registerComponent auto-boot
// <dialog id="user-modal" data-ashlar-modal>...</dialog>
registerComponent('data-app-widget', 'appWidget', AppWidget, 'app-widget', { attributes: ATTRIBUTES });
```

---

## 3. Framework-Inspired Patterns (React / Vue / Angular / Web Components)

```javascript
// ❌ Incorrect: Shadow DOM, customElements, Proxy reactivity, pseudo-class coordinator
customElements.define('user-card', class extends HTMLElement { ... });
const state = new Proxy({ count: 0 }, { set(t, k, v) { render(); return true; } });
function UserCoordinator() {}
UserCoordinator.prototype.mount = function () { /* ... */ };
UserCoordinator.prototype.unmount = function () { /* ... */ };

// ✅ Correct: plain DOM component or lean IIFE coordinator (~20–60 lines)
(function () {
	'use strict';
	document.addEventListener('ashlar-router:navigated', function (e) {
		if (!e.detail || !e.detail.route || e.detail.route.pattern !== '/users') return;
		window.Ashlar.ashlarFill(e.detail.target, { title: 'Users' });
	});
})();
```

Also avoid **phantom race-condition guards** (`if (!el) return;` chains for structurally guaranteed live elements emitting bubbling events). Guard `this._destroyed` strictly inside **async** callbacks (`fetch`, IndexedDB, timers, microtasks).

---

## 4. Violating Command & Query Separation (CQS)

```javascript
// ❌ Incorrect: coordinator calling prototype mutation methods directly
document.getElementById('user-modal').ashlarModal.open();
document.getElementById('users').ashlarDataStore.create(payload);

// ✅ Correct: mutate via setAttribute or request events; direct reads are OK
const modal = document.getElementById('user-modal');
if (!modal.ashlarModal.isOpen) { // Query: allowed
	modal.dispatchEvent(new CustomEvent('ashlar-modal:request-open', { bubbles: true }));
}
```

---

## 5. Sibling Imports & Reinventing Core Helpers

```javascript
// ❌ Incorrect: sibling cross-component import or custom search tokenizer
import { showToast } from '../../toast/src/toast.js';
function myTokenizer(q) { return q.toLowerCase().split(/\s+/); }

// ✅ Correct: bubbling CustomEvent + lifted core primitives (2-Consumer Lifting Rule)
dispatch(window, 'ashlar-toast:enqueue', { type: 'success', message: 'Saved' });
import { tokenizeSearchQuery, matchesSearchTokens } from '../../core/matching.js';
```

---

## 6. Duplicating Observers & Mis-Wiring Native Attributes

```javascript
// ❌ Incorrect: private host attribute MutationObserver
const obs = new MutationObserver(() => this._sync());
obs.observe(this.dom, { attributes: true });

// ❌ Incorrect: expecting native HTML attribute to trigger `ATTRIBUTES` effect
const ATTRIBUTES = { 'datetime': { effect: _reformat } }; // Never fires! effects index `data-*` only!

// ✅ Correct: declared data-* effects + extraAttributes/onAttributeChange for native attrs
registerComponent('data-ashlar-time', 'ashlarTime', AshlarTime, 'ashlar-time', {
	attributes: ATTRIBUTES,
	extraAttributes: ['datetime', 'lang'],
	onAttributeChange: _onAttributeChange
});
```

---

## 7. Dynamic Attribute or Event Name Construction (Breaks CI)

```javascript
// ❌ Incorrect: invisible to sync-schemas.mjs & rejected by sync-events.mjs
el.getAttribute('data-ashlar-' + suffix);
dispatch(el, `ashlar-${kind}:set-data`, payload);

// ✅ Correct: static string literals
el.getAttribute('data-ashlar-table-source');
dispatch(el, 'ashlar-table:set-data', payload);
```

---

## 8. Drifting JS State Mirrors & Leaking Runtime Status into Attributes

```javascript
// ❌ Incorrect: mirroring config attribute into mutable field
function MyWidget(dom) {
	this.mode = dom.getAttribute('data-app-mode'); // drifts on DevTools / setAttribute edits!
}
// ❌ Incorrect: exposing internal runtime status as control attribute
dom.setAttribute('data-ashlar-socket', 'connecting'); // writing it cannot connect anything!

// ✅ Correct: getter-only defineAttrs for control state; events for runtime status
defineAttrs(this, dom, attrSpec(ATTRIBUTES));
dispatch(dom, 'app-socket:connecting', {});
```

---

## 9. Building DOM Trees & Display Text in JavaScript

```javascript
// ❌ Incorrect: createElement chains / innerHTML string templates / hardcoded UI copy
const div = document.createElement('div');
div.innerHTML = `<h3>${user.name}</h3><button>Delete</button>`; // XSS risk + hardcoded English!

// ✅ Correct: <template data-ashlar-template> + fill() + <ul hidden> dictionary
const frag = cloneTemplateScoped(this.dom, 'user-card', 'app-users');
fill(frag, { name: user.name, deleteLabel: this.dict['btn-delete'] });
container.appendChild(frag);
```

---

## 10. The `ashlar-table` Row Template Trap & `fill()` Root Exclusion

```html
<!-- ❌ Incorrect: silent no-op! ashlar-table never calls fill() on row templates -->
<template data-ashlar-template="doc-row">
	<tr><td data-ashlar-field="title"></td></tr>
</template>

<!-- ✅ Correct: use {{ field }} and data-ashlar-table-cell-attr -->
<template data-ashlar-template="doc-row">
	<tr><td data-ashlar-table-cell-attr="title:data-title">{{ title }}</td></tr>
</template>
```

```javascript
// ❌ Incorrect: fill() skips its own root element!
const li = cloneTemplate('toast-item').firstElementChild;
fill(li, { type: 'success', message: 'Saved' }); // data-ashlar-attr="class:type" on <li> NOT applied!

// ✅ Correct: fill the DocumentFragment BEFORE extracting firstElementChild; add transient classes AFTER
const frag = cloneTemplate('toast-item');
fill(frag, { type: 'success', message: 'Saved' });
const li = frag.firstElementChild;
li.classList.add('ashlar-enter');
```

---

## 11. Data-Layer Wiring Mistakes

```html
<!-- ❌ Incorrect: stale docs attributes + mixing ajax & coordinator + targeting table instead of source -->
<ul data-ashlar-data-coordinator data-ashlar-data-mapper="docs">
	<li data-ashlar-data-store="docs" data-ashlar-store-indexes="status"></li>
	<li data-ashlar-rest-connector data-ashlar-rest-base-url="/api"></li>
</ul>
<input data-ashlar-search-for="docs-table">
<form data-ashlar-ajax data-ashlar-data-coordinator-scope="docs"></form>

<!-- ✅ Correct: verified v3.2.2 attributes + source targeting + no ajax on coordinator forms -->
<ul id="docs-module" data-ashlar-data-coordinator="docs" data-ashlar-data-coordinator-mapper="docs" hidden>
	<li id="docs" data-ashlar-data-store data-ashlar-data-store-indexes="status"></li>
	<li data-ashlar-api-connector data-ashlar-api-base-url="/api" data-ashlar-api-path="/docs"></li>
</ul>
<input data-ashlar-search-for="docs">
<form data-ashlar-data-coordinator-scope="docs" data-ashlar-form></form>
```

Also never `await` Web Crypto (`encryptData`) inside an open IndexedDB transaction (`TransactionInactiveError`).

---

## 12. Putting Persistent Elements Inside SPA Outlet

```html
<!-- ❌ Incorrect: route swap destroys modals, stores, and toast hosts -->
<main data-ashlar-outlet>
	<dialog id="edit-modal" data-ashlar-modal>...</dialog>
	<ul id="users" data-ashlar-data-store hidden></ul>
</main>

<!-- ✅ Correct: keep modals, stores, coordinators, and toasts in the persistent zone -->
<main data-ashlar-outlet></main>
<dialog id="edit-modal" data-ashlar-modal>...</dialog>
<ul id="users-module" data-ashlar-data-coordinator="users" hidden>
	<li id="users" data-ashlar-data-store></li>
</ul>
<ul id="toast-container" data-ashlar-toast></ul>
```

---

## 13. Incomplete `destroy()` & Memory Leaks

```javascript
// ❌ Incorrect: leaks global listener, timer, ARIA on foreign trigger, emits :destroyed, deletes authored attr
MyComp.prototype.destroy = function () {
	this.dom.removeAttribute('data-my-comp'); // WRONG: authored attr must stay!
	dispatch(this.dom, 'ashlar-my-comp:destroyed', {}); // WRONG: never emit :destroyed!
};

// ✅ Correct: idempotent, aborts async, clears timers, removes listeners & foreign ARIA, deletes ref
MyComp.prototype.destroy = function () {
	if (!this.dom[DOM_ATTRIBUTE]) return;
	this._destroyed = true;
	if (this._abortController) this._abortController.abort();
	clearTimeout(this._timer);
	window.removeEventListener('hashchange', this._onHashChange);
	this.dom.removeEventListener('ashlar-my-comp:request-open', this._onOpen);
	if (this.dom.id) {
		document.querySelectorAll('[data-my-comp-for="' + this.dom.id + '"]').forEach(t => t.removeAttribute('aria-expanded'));
	}
	delete this.dom[DOM_ATTRIBUTE];
};
```

---

## 14. HTML, UX & Styling Anti-Patterns

- **Checkbox Hack:** `<input type="checkbox">` hidden for toggle state — use `data-ashlar-toggle` (`MutationObserver`, teleportation, ARIA).
- **Bulk `confirm`:** Using in-place `confirm` for multi-item/bulk delete — use `<dialog data-ashlar-modal>`.
- **Unobfuscated public contacts:** Raw `<a href="mailto:...">` / `tel:` without `data-ashlar-obfuscator`.
- **Markup anti-patterns:** Bare `<div>` wrappers, sibling `<div>`s instead of `<ul>/<li>`, click handlers on `<div>`/`<span>`, inline `style="..."`, utility/feature-prefixed one-off classes (`.login-header`, `.auth-lang-picker`).
- **Styling anti-patterns:** Raw hex colors (`#215da0`, `#ffffff`), styling bare `[data-ashlar-modal]` init hooks, reading `--color-neutral-*` or `--bg-*` inside mixins, rebinding `--bg-*` on components (`.card { --bg-base: ... }`), changing colors inside `data-ashlar-skin`, negative `:not(:has(...))` selectors, physical `padding-left`/`margin-right`, or animating `height`/`max-height`.
- **Scope creep:** Modifying public attributes, events, JS APIs, or adding runtime npm dependencies without an explicit user requirement.
- **Shared-infra regressions:** Changing `core/`, `theme/config/`, or `scripts/` to fix a single component when the fix belongs in that component's own scope.
