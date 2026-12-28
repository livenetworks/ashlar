# JS Components — Conventions and Patterns

## Ashlar Project Architecture (mandatory)

Every project using Ashlar JS components **MUST** follow three layers:

```
┌─────────────────────────────────────────────────────┐
│  Coordinator (project-specific)                      │
│  Catches UI actions → dispatches request events →    │
│  reacts to notification events with UI feedback      │
├─────────────────────────────────────────────────────┤
│  Components (reusable)                               │
│  State + CRUD + request listeners + notifications    │
├─────────────────────────────────────────────────────┤
│  Ashlar (library)                                 │
│  toggle, accordion, modal, toast...      │
└─────────────────────────────────────────────────────┘
```

### Three Rules

1. **Component = data layer.** Manages state, CRUD, its own DOM. Does NOT open modals, does NOT show toast, does NOT read external forms.
2. **Coordinator = UI wiring.** Catches buttons/forms, dispatches request events to components, reacts to notification events with UI feedback (toast, modal, highlight).
3. **Commands → request events. Queries → direct API.** The coordinator NEVER calls prototype methods for state mutations (`el.ashlarProfile.create()`). ALWAYS dispatches a request event (`ashlar-profile:request-create`). Reading state directly is allowed (`el.ashlarProfile.currentId`).

### Event flow

```
[User clicks button]
        ↓
[Coordinator] catches click on [data-ashlar-action="new-profile"]
        ↓
[Coordinator] reads input, dispatches request event:
    nav.dispatchEvent('ashlar-profile:request-create', { detail: { name } })
        ↓
[Component ashlar-profile] listens for request-create, calls self.create(name)
        ↓
[Component] changes state, renders DOM, dispatches notification:
    _dispatch(dom, 'ashlar-profile:created', { profileId, profile })
        ↓
[Coordinator] listens for ashlar-profile:created → shows toast, closes modal
```

### Workflow for new functionality

1. **Component**: add prototype method (clean — accept params, change state, dispatch notification event)
2. **Component**: add request listener in `_bindEvents` (calls the same prototype method)
3. **Coordinator**: add UI trigger (click / form submit → dispatch request event to component)
4. **Coordinator**: add UI reaction (listen to notification event → toast / modal / highlight)

### Test: "Is it a component or coordinator?"

| Question | If YES → | If NO → |
|---------|----------|----------|
| Changes its own state (CRUD)? | component | coordinator |
| Renders its own DOM (list, buttons)? | component | coordinator |
| Opens modal / shows toast? | coordinator | component |
| Reads input from form? | coordinator | component |
| Listens to `[data-ashlar-action="..."]` click? | coordinator | component |
| Listens to click on **its own child** element? | component | coordinator |
| Bridges two components (A:event → B:attribute)? | coordinator | — |

---

## IIFE Pattern (mandatory)

Every component is an IIFE (Immediately Invoked Function Expression) that self-registers via `registerComponent` from `core`; the IIFE body has no exports. The constructor function name is PascalCase 1:1 with `DOM_ATTRIBUTE` (never generic `_component`/`_constructor` or bare JS built-ins like `Date`/`Number`).

```javascript
import { registerComponent, dispatch, createBatcher } from '../core';

(function () {
    const DOM_SELECTOR = 'data-ashlar-{name}';
    const DOM_ATTRIBUTE = 'ashlar{Name}';

    // Guard against double loading
    if (window[DOM_ATTRIBUTE] !== undefined) return;

    const ATTRIBUTES = {
        'data-ashlar-{name}': { type: 'marker', description: 'Activates ashlar-{name}' }
    };

    function AshlarName(dom) {
        this.dom = dom;
        // ... init ...
    }

    AshlarName.prototype.destroy = function () {
        delete this.dom[DOM_ATTRIBUTE];
    };

    registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarName, 'ashlar-{name}', {
        attributes: ATTRIBUTES
    });
})();
```

### core shared helpers

| Import | Purpose |
|--------|---------|
| `registerComponent(selector, attr, ComponentFn, tag, opts)` | Auto-init via shared lifecycle observer, declared attribute `effects`, and `destroy()` teardown |
| `defineAttrs(inst, dom, spec)` / `attrSpec(ATTRIBUTES)` | Live getter-only properties backed directly by DOM attributes |
| `dispatch(el, name, detail)` | Fire non-cancelable bubbling CustomEvent |
| `dispatchCancelable(el, name, detail)` | Fire cancelable bubbling CustomEvent, returns event |
| `cloneTemplate(name, tag)` | Clone `<template data-ashlar-template="name">`, `WeakRef`-cached |
| `fill(root, data)` | Diff-checked declarative DOM binding via `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, `data-ashlar-class` |
| `fillTemplate(clone, data)` | One-shot `{{ key }}` replacement in cloned template text nodes and attributes |
| `buildDict(root, selector)` | Read hidden i18n elements once at init, return plain object, remove from DOM |
| `renderList(container, items, tpl, keyFn, fillFn, tag)` | Keyed in-place list reconciliation with DOM node and focus preservation |
| `createBatcher(renderFn, afterRender)` | Coalesce multiple sync state changes into one microtask render |

Import only what the component needs. Vite tree-shakes unused exports.

---

## Instance-based Pattern (recommended)

The component is **attached to a DOM element**. The API lives on the element, NOT on `window`.

```javascript
import { findElements } from '../core';

// window[DOM_ATTRIBUTE] is just the constructor function
function constructor(domRoot) {
    findElements(domRoot, DOM_SELECTOR, DOM_ATTRIBUTE, AshlarComponent);
}

function AshlarComponent(dom) {
    this.dom = dom;
    // ... init ...
}

// Prototype methods = public API
AshlarComponent.prototype.open = function () { ... };
AshlarComponent.prototype.close = function () { ... };
```

**Usage:**
```javascript
// Attribute is the contract — write data-ashlar-toggle to change state
document.getElementById('sidebar').setAttribute('data-ashlar-toggle', 'open');
document.getElementById('sidebar').setAttribute('data-ashlar-toggle', 'close');

// Constructor — only for non-standard cases (Shadow DOM, iframe)
// Dynamic AJAX HTML does NOT require manual init — MutationObserver handles it automatically
window.ashlarToggle(container);
```

---

## Attribute Bridge (mandatory)

Instance methods that change component state **must only call `setAttribute`**. The MutationObserver observes the attribute change and applies the actual state. Direct DOM manipulation inside instance methods is forbidden.

```javascript
// CORRECT — method is a thin setAttribute wrapper
AshlarComponent.prototype.open = function () {
    if (this.isOpen) return;
    this.dom.setAttribute(DOM_SELECTOR, 'open');
    // MutationObserver fires → _syncAttribute() applies state
};

// WRONG — method bypasses the attribute and stores state in a class
AshlarComponent.prototype.open = function () {
    this.isOpen = true;
    this.dom.classList.add('open');   // state in a class — forbidden (DOCTRINE §3)
    document.addEventListener('keydown', this._onEscape);
    dispatch(this.dom, 'ashlar-component:open', { target: this.dom });
};
```

**Why:** The attribute is the single source of truth. Any external code can trigger the same state change with `el.setAttribute(...)` and get identical behaviour. The component never has two code paths to the same state.

**Rule:** If a prototype method changes state, its entire body is `this.dom.setAttribute(...)`. All state logic lives in `_syncAttribute()` (or equivalent), called only by the MutationObserver.

**State lives in attributes, never in classes** ([DOCTRINE.md §3](../DOCTRINE.md)). CSS selects state from the attribute (`[data-ashlar-toggle="open"]`, `[data-ashlar-sort-state="asc"]`); hiding uses the native `hidden` attribute. Classes belong to the replaceable visual layer. The only exception is a transient animation class that the same code adds and removes within one animation cycle and never reads back (e.g. `toast`'s `.ashlar-enter` / `.ashlar-out`).

### Off-Doctrine: Checkbox State (The "Checkbox Hack")

While utilizing an `<input type="checkbox">` and the CSS sibling selector (`:checked ~ .menu`) is a common "pure CSS" pattern for toggling dropdowns or modals, it is **off-doctrine** for Ashlar components and must not be used:

1. **Non-Observable Programmatic Updates:** Changing `.checked = true` programmatically via JavaScript **does not** dispatch native browser `'change'` or `'input'` events. It also **does not** trigger the `MutationObserver` (which only watches attribute modifications in the HTML markup). This completely breaks the reactive attribute-driven bridge.
2. **Broken Encapsulation:** A checkbox lives inside or beside the component. To read or write state, external coordinators or other components would have to query the internal DOM structure (e.g., `modal.querySelector('input[type="checkbox"]').checked`), exposing private details.
3. **Accessibility (ARIA) Semantic Mismatch:** Modals, dropdown triggers, and popovers require specific ARIA roles (e.g., `role="dialog"`, `aria-haspopup="menu"`, `aria-expanded`). A checkbox natively announces itself as a checkbox, which confuses screen readers and causes accessibility regressions.

---

## Shared Lifecycle & Attribute Observers (mandatory)

`core` installs **two single shared `MutationObserver`s** on `document.body`:

1. **`childList` lifecycle observer** — automatically mounts matching elements when added (`AJAX`, `innerHTML`, `appendChild`, `<template>` clone), preserves instances moved within the same synchronous task, and calls `el[DOM_ATTRIBUTE].destroy()` when removed from the document.
2. **`attributes` observer** — dispatches host attribute mutations (after an `oldValue === currentValue` echo check) to reactions declared in `registerComponent`'s `attributes` table (`effect` / `onAttrChange`), or `extraAttributes` + `onAttributeChange` for native attributes (`datetime`, `lang`).

```javascript
const ATTRIBUTES = {
    'data-ashlar-example': {
        type: 'enum',
        values: ['open', 'close'],
        fallback: 'close',
        effect: function (dom) {
            if (dom.ashlarExample) dom.ashlarExample._syncAttribute();
        },
        description: 'Open or close state'
    }
};

registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarExample, 'ashlar-example', {
    attributes: ATTRIBUTES
});
```

**Rules:**
- **Never instantiate a private `MutationObserver` for attributes on your own host element** — doing so duplicates delivery and bypasses the shared echo guard and dev-time type validator (`docs/architecture/component-guide.md`).
- Declared `effect` handlers run for their exact `data-*` name under any prefix (`data-ashlar-*` in library components, `data-app-*` / `data-acme-*` in project components); undeclared `data-app-*` attributes run nothing.
- Native attributes (`datetime`, `lang`, `open`) do not start with `data-`; declare them in `extraAttributes` and handle them in `onAttributeChange`.

---

## Reactive Rendering Pattern

When a component has **multiple internal state properties** or frequent updates that drive DOM updates, use `createBatcher` + `fill()` from core. This eliminates manual querySelector chains and coalesces multiple synchronous state changes into a single DOM update.

### The core primitives

| Helper | Role |
|--------|------|
| `createBatcher(renderFn, afterRender)` | Coalesces sync state changes into one `renderFn` call via `queueMicrotask` |
| `fill(root, data)` | Writes state to DOM via `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, `data-ashlar-class` |

### Pattern

```javascript
import { createBatcher, fill, dispatch } from '../core';

function AshlarExample(dom) {
    this.dom = dom;
    const self = this;

    this.state = { key: null, value: null };

    this.queueRender = createBatcher(
        function () {
            if (!self._destroyed) {
                self._render();
            }
        },      // runs after current sync block
        function () {
            if (!self._destroyed) {
                self._afterRender();
            }
        }  // runs after render — dispatch events here
    );
}

AshlarExample.prototype._render = function () {
    fill(this.dom, this.state);
    // additional DOM logic derived from state
};

AshlarExample.prototype._afterRender = function () {
    dispatch(this.dom, 'ashlar-component:changed', { key: this.state.key });
};

AshlarExample.prototype.update = function (key, value) {
    this.state.key = key;
    this.state.value = value;
    this.queueRender(); // Multiple sync updates trigger exactly ONE render pass
};
```

When multiple properties change in the same sync block:

```javascript
this.state.key = 'status';
this.state.value = 'active';
this.queueRender();
// → microtask fires → _render() once → _afterRender() once
```

### `fill()` — limitations

`data-ashlar-field` writes `textContent`, while `data-ashlar-attr="value:prop"` sets both the attribute and the control's `.value` (`null` clears it). For populating full forms, use `populateForm` or `ashlarFill`.

### When to use

Use `createBatcher` when a component has **frequent or multiple state updates** (e.g. search input, filter checkboxes, sorting), and multiple updates can occur in the same synchronous cycle.

**Don't use it for:**
- Single boolean state — one `setAttribute(...)` write reacted to by the attribute effect is simpler
- Event-driven rendering — components that receive data via `set-data` events (ashlar-table)
- One-shot renders — clone template + fill once, no ongoing state

### Used in

Used in `search`, `filter`, `list`, and `data-coordinator` for microtask render coalescing. For the complete 13-section guide, benchmarks, and public API matrix, see [docs/reactive.md](../docs/reactive.md).

---

## CustomEvent Communication

Components do NOT know about each other. Communication ONLY via CustomEvent.

```javascript
import { dispatch } from '../core';

// Dispatch
dispatch(this.dom, 'ashlar-toggle:open', { target: this.dom });

// Listen (in another component or integration code)
document.addEventListener('ashlar-toggle:open', function (e) {
    console.log('Opened:', e.detail.target);
});
```

---

## Lifecycle Events

Every component with actions must emit **paired events**: `before-{action}` (cancelable) + `{action}` (post).

```javascript
import { dispatch, dispatchCancelable } from '../core';

// The method only writes the attribute (Attribute Bridge)
AshlarComponent.prototype.open = function () {
    this.dom.setAttribute(DOM_SELECTOR, 'open');
};

// The attribute effect owns the paired events
function _syncAttribute(el) {
    const instance = el[DOM_ATTRIBUTE];
    const shouldBeOpen = el.getAttribute(DOM_SELECTOR) === 'open';
    if (!instance || shouldBeOpen === instance.isOpen) return;

    const before = dispatchCancelable(el, 'ashlar-component:before-open', { target: el });
    if (before.defaultPrevented) {          // external code can cancel
        el.setAttribute(DOM_SELECTOR, 'close');   // revert the attribute
        return;
    }
    instance.isOpen = true;                 // read-only query mirror, never styled
    dispatch(el, 'ashlar-component:open', { target: el });
}
```

**Rules:**
- `before-{action}` — `cancelable: true`, fires **before** state change
- `{action}` — `cancelable: false`, fires **after** state change (fact, not prediction)
- Naming: `ashlar-{component}:before-{action}` and `ashlar-{component}:{action}`
- `detail` always contains `{ target: HTMLElement }` — the element where the action occurred

**Usage:**
```javascript
// Cancel conditionally
element.addEventListener('ashlar-toggle:before-open', function (e) {
    if (!userHasPermission()) e.preventDefault();
});

// React after the fact
document.addEventListener('ashlar-toggle:open', function (e) {
    analytics.track('panel-opened', e.detail.target.id);
});
```

### CustomEvent detail null checks

Components that dispatch their own events control the `detail` payload — accessing
`e.detail.x` directly is correct because `detail` is always set by the dispatcher.

When listening to events where `detail` might be absent (external events, request
events where callers may omit detail), use the guard pattern:

```javascript
// Guarded access — when detail may be null/undefined
const loading = e.detail && e.detail.x;

// Direct access — when this component dispatched the event
const target = e.detail.target;
```

The `e.detail && e.detail.x` pattern is the project convention. Do not use
`(e.detail || {}).x` or optional chaining (`e.detail?.x`).

---

## Trigger Re-init Guard

When a component listens for click events on trigger elements, it must set a guard to prevent duplicate listeners on repeated DOM scans (MutationObserver):

```javascript
function _attachTriggers(root) {
    const triggers = Array.from(root.querySelectorAll('[data-ashlar-{name}-for]'));
    triggers.forEach(function (btn) {
        if (btn[DOM_ATTRIBUTE + 'Trigger']) return;  // already initialized
        const handler = function (e) {
            if (e.ctrlKey || e.metaKey || e.button === 1) return;  // allow browser shortcuts
            e.preventDefault();
            // ...
        };
        btn.addEventListener('click', handler);
        btn[DOM_ATTRIBUTE + 'Trigger'] = handler;  // store handler ref for later removeEventListener
    });
}
```

In `destroy()`, remove the trigger listeners using the stored handler reference:

```javascript
AshlarComponent.prototype.destroy = function () {
    // ... other cleanup ...
    const triggers = document.querySelectorAll('[data-ashlar-{name}-for="' + this.dom.id + '"]');
    for (const btn of triggers) {
        if (btn[DOM_ATTRIBUTE + 'Trigger']) {
            btn.removeEventListener('click', btn[DOM_ATTRIBUTE + 'Trigger']);
            delete btn[DOM_ATTRIBUTE + 'Trigger'];
        }
    }
};
```

**Rules:**
- Guard: `btn[DOM_ATTRIBUTE + 'Trigger']` — truthy check works for both old boolean (`true`) and new handler reference (function)
- Store the handler function (not `true`) so `destroy()` can call `removeEventListener` with the exact reference
- Always allow ctrl/meta/middle-click before `e.preventDefault()`

---

## Component Dependencies

When a component depends on another (e.g. accordion → toggle):

1. **Listen only to post-action events** (`ashlar-toggle:open`) — not before-events, unless you need to cancel
2. **Communicate only via events or attributes** — dispatch `request-*` events to the target element, or write the target's `data-ashlar-*` attribute. NEVER reach into another component's instance to mutate state.
3. **Emit your own events** for your own actions (`ashlar-accordion:change`)
4. **Never import** another component — CustomEvent communication only

```javascript
// Correct — listens to post-action, sets attribute on siblings, emits own event
dom.addEventListener('ashlar-toggle:open', function (e) {
    dom.querySelectorAll('[data-ashlar-toggle]').forEach(function (el) {
        if (el !== e.detail.target && el.getAttribute('data-ashlar-toggle') === 'open') {
            el.setAttribute('data-ashlar-toggle', 'close');
        }
    });
    _dispatch(dom, 'ashlar-accordion:change', { target: e.detail.target });  // own event
});
```

---

## Coordinator/Mediator Pattern — Canonical Example

The architecture follows the **Mediator pattern** (GoF): components do not communicate with each other. The coordinator mediates all cross-component interactions.

### Canonical Example: accordion / toggle

The Ashlar library already implements this:

- **toggle** is a component (state layer): `data-ashlar-toggle` attribute is the single source of truth. MutationObserver detects attribute changes → runs the open/close pipeline (trigger ARIA, persistence), emits `ashlar-toggle:open` / `ashlar-toggle:close`. Style open state with `[data-ashlar-toggle="open"]`, never with a class. The component exposes no state-mutating method; consumers write the attribute.
- **accordion** is a coordinator (mediator): listens to `ashlar-toggle:open` from children, sets `data-ashlar-toggle="close"` on siblings. **Never** reaches into a sibling's instance — writes the attribute and lets each toggle's own observer run its own close pipeline. Emits its own `ashlar-accordion:change`.

```
[Toggle A opens — attribute set to "open"]
        ↓
    MutationObserver → open pipeline (ARIA) + ashlar-toggle:open event (bubbles up)
        ↓
[Accordion] catches it, sets data-ashlar-toggle="close" on B and C
        ↓
[Toggle B] observer detects attribute change → if was open → closes
[Toggle C] observer detects attribute change → already closed → no-op
```

Toggle **doesn't know** that other toggles exist. Accordion **doesn't know** about toggle's internal state. Communication = attribute changes + events only.

### Scaling to Project Level

The same pattern scales from library to application:

| Ashlar (library) | Project (application) | Role |
|---|---|---|
| toggle | ashlar-profile, ashlar-playlist, ashlar-deck | Component (state + events) |
| accordion | ln-mixer (coordinator) | Mediator (event wiring) |
| `ashlar-toggle:open` | `ashlar-profile:switched` | Notification event (fact) |
| `setAttribute('data-ashlar-toggle', 'close')` | `ashlar-deck:request-load` | Attribute change / Request event (command) |
| `ashlar-accordion:change` | toast / modal close | Coordinator reaction |

### Isolation Rules

1. **Component → sibling component: FORBIDDEN.** A component NEVER queries another component (`ashlarSettings.getApiUrl()`, `nav.ashlarProfile.getProfile()`). Only the coordinator knows about all of them.
2. **Component → storage/DB: FORBIDDEN.** A component does NOT call `ashlarDb.put()` or any storage backend. The coordinator decides which storage backend to call.
3. **Coordinator → component query: ALLOWED.** The coordinator reads state directly (`el.ashlarProfile.currentId`).
4. **Coordinator → component command: ONLY request events.** The coordinator dispatches `request-*` events, the component decides independently.

**Why?** Components become storage-agnostic and sibling-agnostic. Changing the backend (IndexedDB → API → localStorage) requires changes ONLY in the coordinator. Adding a new component requires changes ONLY in the coordinator.

---

## Auto-init via `registerComponent`

`registerComponent` handles initial DOM scanning (waiting for `document.body` and any active `holdInit()` boot gates) and continuous `MutationObserver` lifecycle mounting automatically — never write manual `DOMContentLoaded` or `_domObserver()` wrappers around registered components:

```javascript
registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarExample, 'ashlar-example', {
    attributes: ATTRIBUTES
});
```

---

## API Export Patterns

Components expose their API in one of three patterns, chosen based on how the component is used.

### 1. Global Constructor (default)

Most components: the constructor is registered on `window`. Instances live on DOM elements.

```javascript
window[DOM_ATTRIBUTE] = constructor;    // window.ashlarToggle, window.ashlarModal, ...
// Instance: el.ashlarToggle.destroy(), el.ashlarModal.destroy()
```

Use when: component has DOM instances, each element gets its own API.

### 2. Element API (per-instance closure)

ashlar-upload: a plain object with methods is attached to the container element. The closure captures instance-specific state (file map, DOM references).

```javascript
container.ashlarUploadAPI = { getFileIds, getFiles, clear, destroy };
```

Use when: instance state is complex (closures, Maps) and doesn't fit the prototype pattern. Multiple instances on the same page each get their own API object.

### 3. Global event listener (singleton)

ashlar-toast: no window registration. Pure event listener — the contract is two window events (`ashlar-toast:enqueue`, `ashlar-toast:clear`). Project code dispatches; toast listens.

```javascript
// In toast.js — no window[DOM_ATTRIBUTE] = api anywhere
window.addEventListener('ashlar-toast:enqueue', _onEnqueue);
window.addEventListener('ashlar-toast:clear',   _onClear);

// Usage from any component
window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
    detail: { type: 'success', message: 'Saved' }
}));
```

Use when: the component is a global service that other components should be able to invoke without having a reference to it. Pure event dispatch is portable across iframes, web components, and any script-loading order.

### Choosing a pattern

| Situation | Pattern |
|-----------|---------|
| Multiple instances, each with own DOM + state | Global constructor |
| Multiple instances, complex closure state | Element API |
| Single global service, no per-element instances | Global event listener |

Do NOT standardize to one pattern — each exists for architectural reasons.

---

## Naming

| Element | Convention | Example |
|---------|-----------|--------|
| Data attribute | `data-ashlar-{name}` | `data-ashlar-toggle` |
| Window constructor | `window.Ashlar.{Name}` | `window.Ashlar.ashlarToggle` |
| DOM instance | `element.ashlar{Name}` | `el.ashlarToggle` |
| Custom event | `ashlar-{name}:{action}` | `ashlar-toggle:open` |
| CSS class | `.ashlar-{name}__{element}` | `.ashlar-toggle__backdrop` |
| Initialized flag | `element.ashlar{Name}` | `el.ashlarToggle` |
| Private function | `_functionName` | `_render`, `_attachTriggers` |

---

## Co-located SCSS

If a component needs CSS, create `components/{name}/{name}.scss`:

```scss
@use '../../theme/config/mixins' as *;

// Use @include mixins and var(--token) values. Any transition
// that animates transform/opacity/width/height MUST be wrapped
// in @include motion-safe { ... }.
.ashlar-{name}__element {
    @include fixed;
    z-index: var(--z-overlay);
}
```

Add it to `components/index.js`:
```javascript
import './{name}/{name}.js';
import './ln-{name}/ln-{name}.scss';
```

---

## Request Events — Details

> Architecture is defined in [Ashlar Project Architecture](#ashlar-project-architecture-mandatory). This section covers technical details only.

### Implementation in Component

```javascript
// In _bindEvents — listen for request events on self
this.dom.addEventListener('ashlar-profile:request-create', function (e) {
    self.create(e.detail.name);  // calls the same prototype method
});
this.dom.addEventListener('ashlar-profile:request-remove', function (e) {
    self.remove(e.detail.id);
});
```

### Dispatching from Coordinator

```javascript
// Coordinator — dispatches request event (NOT direct API call)
nav.dispatchEvent(new CustomEvent('ashlar-profile:request-create', {
    detail: { name: 'My Profile' }
}));
```

### Naming

| Type | Format | Example | Bubbles |
|-----|--------|--------|---------|
| Request (incoming) | `ashlar-{name}:request-{action}` | `ashlar-profile:request-create` | `false` |
| Notification (outgoing) | `ashlar-{name}:{past-tense}` | `ashlar-profile:created` | `true` |
| Lifecycle before | `ashlar-{name}:before-{action}` | `ashlar-toggle:before-open` | `true`, cancelable |
| Lifecycle after | `ashlar-{name}:{action}` | `ashlar-toggle:open` | `true` |

### Commands vs Queries

| Type | Mechanism | Example |
|-----|-----------|--------|
| **Command** (changes state) | request event | `nav.dispatchEvent(new CustomEvent('ashlar-profile:request-remove', { detail: { id } }))` |
| **Query** (reads state) | direct access | `nav.ashlarProfile.currentId`, `sidebar.ashlarPlaylist.getTrack(idx)` |

### Request-Reply / Collector Pattern (Sync Gathering)

For commands that require synchronous feedback or list gathering (such as batch validation before submit):
- **Format:** `ashlar-{name}:request-{action}` with `e.detail` containing a mutable data structure (like an array).
- **Example:** `ashlar-validate:request-validate` with `detail: { invalidFields: [] }`.
- **Mechanism:** The caller dispatches the event on a common ancestor (like `<form>`). Listeners catch it synchronously, evaluate their state, and push results/references directly to the mutable array in `e.detail`.
- **Bubbling:** `true` (to allow components/listeners attached to form or ancestor nodes to catch it).

### Form Scoping and Validation Rules
- **Novalidate:** `validate` injects `novalidate` on its host `<form>` automatically — the moment a form contains at least one `data-ashlar-validate` field, native browser bubbles are silenced in favor of inline error lists. Authors never write `novalidate` by hand; a form with zero `data-ashlar-validate` fields keeps native browser validation as the default.

---

## Coordinator — Full Example

> The coordinator is a thin IIFE, project-specific. No own state, no own DOM. Just wiring.

```javascript
(function () {
    'use strict';
    if (window.myCoordinator !== undefined) return;
    window.myCoordinator = true;

    function _getNav() { return document.querySelector('[data-ashlar-profile]'); }
    function _getSidebar() { return document.querySelector('[data-ashlar-playlist]'); }

    function _init() {
        // 1. UI trigger → request event
        document.addEventListener('click', function (e) {
            if (e.target.closest('[data-ashlar-action="delete-profile"]')) {
                const nav = _getNav();
                if (nav && nav.ashlarProfile) {
                    nav.dispatchEvent(new CustomEvent('ashlar-profile:request-remove', {
                        detail: { id: nav.ashlarProfile.currentId }  // query is OK
                    }));
                }
            }
        });

        // 2. Local-first write form → data-coordinator claims the native
        // submit (preventDefault); react to the store outcome instead.
        // <form data-ashlar-form data-ashlar-data-coordinator-scope="profiles" method="post" action="/api/profiles">
        document.addEventListener('ashlar-data-store:created', function (e) {
            if (e.detail.store !== 'profiles') return;
            document.getElementById('modal-new-profile').setAttribute('data-ashlar-modal', 'close');
        });

        // 3. Notification → UI feedback
        document.addEventListener('ashlar-profile:created', function () {
            window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
                detail: { type: 'success', message: 'Profile created' }
            }));
        });

        // 4. Bridge: component A event → component B attribute
        document.addEventListener('ashlar-profile:switched', function (e) {
            const sidebar = _getSidebar();
            if (sidebar) {
                sidebar.setAttribute('data-ashlar-playlist-profile', e.detail.profileId);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', _init);
    } else {
        _init();
    }
})();
```

**The four jobs of a coordinator:**
1. **UI trigger → request event** — click/submit → dispatch request to component
2. **Form processing** — read input, validate, clear, close modal
3. **Notification → UI feedback** — toast, modal close, highlight
4. **Bridge** — event from component A → attribute/request on component B

For a subtree-scoped, store-backed custom coordinator registered with `registerComponent` (`ashlar-task-coordinator`), follow the complete tutorial in [docs/custom-coordinator.md](../docs/custom-coordinator.md).

---

## Template System — DOM Structure in HTML, Not in JS

**NEVER** build DOM structure with `createElement` chains in JS. Use the native HTML `<template>` element.

### Principle

DOM structure is an **HTML decision**, not a JS decision. The component only fills in the data.

### Zero Display Text in JS (mandatory)

JS components **NEVER** contain hardcoded strings intended for user display — no labels, messages, button text, status text, relative time words, or any translatable content. All display text lives in HTML templates where the server (Blade, backend) can translate it.

```
WRONG:  el.textContent = 'No results found';
WRONG:  el.textContent = '3 minutes ago';
WRONG:  const label = count === 1 ? 'item' : 'items';

RIGHT:  text comes from <template> → cloneTemplate → fill
RIGHT:  text comes from hidden dict elements → buildDict (error messages, labels)
RIGHT:  text comes from data-ashlar-* attribute set by server
RIGHT:  text comes from Intl API (dates, numbers — browser-native i18n)
```

**Exceptions:**
- `Intl` APIs and standardized measurement unit fallbacks are defined in [DOCTRINE.md](../DOCTRINE.md#4-html-template-system--zero-js-display-text).

If a component needs display text that Intl or universal unit symbols cannot provide, the text must come from HTML (template or dictionary).

```
HTML:  <template> defines structures (inert, not rendered)
HTML:  <ul hidden> with <li data-ashlar-{component}-dict="key"> defines translatable strings
JS:    clone → fill (structures) / buildDict (strings)
```

### Dictionary pattern (i18n strings)

For error messages, labels, and other translatable strings that aren't part of a template structure, use `buildDict` from ashlar-core:

```html
<!-- Hidden dict elements — server translates, JS reads once at init -->
<ul hidden>
    <li data-ashlar-upload-dict="remove">{{ __('Remove') }}</li>
    <li data-ashlar-upload-dict="error">{{ __('Error') }}</li>
    <li data-ashlar-upload-dict="invalid-type">{{ __('This file type is not allowed') }}</li>
</ul>
```

```js
import { buildDict } from '../core';

// Init — reads all elements, builds object, removes from DOM
const dict = buildDict(container, 'data-ashlar-upload-dict');

// Usage — O(1) property access
dict['remove']        // 'Remove'
dict['invalid-type']  // 'This file type is not allowed'
```

**Convention:** `data-ashlar-{component}-dict="key"` on `<li>` elements inside a single `<ul hidden>` in the component root. The `hidden` attribute on the `<ul>` hides the entire group. `buildDict` removes the elements after reading. Attribute name matches the component's naming pattern.

### HTML — define templates at the end of `<body>`, before `<script>` tags

```html
<!-- Templates -->
<template data-ashlar-template="track-item">
    <li data-ashlar-track>
        <span class="track-number" data-ashlar-drag-handle></span>
        <article class="track-info">
            <p class="track-name"></p>
            <p class="track-artist"></p>
        </article>
        <nav class="track-actions">
            <button type="button" data-ashlar-load-to="a">A</button>
            <button type="button" data-ashlar-load-to="b">B</button>
        </nav>
    </li>
</template>

<template data-ashlar-template="profile-btn">
    <button type="button" class="profile-btn" data-ashlar-profile-id></button>
</template>

<script src="..."></script>
```

### JS — `cloneTemplate` + `fill` / `fillTemplate` from core

```javascript
import { cloneTemplate, fill, fillTemplate } from '../core';
```

`cloneTemplate(name, componentTag)` caches the lookup and returns `tmpl.content.cloneNode(true)`.

### Usage — clone + fill (declarative)

Use `data-ashlar-field` for text, `data-ashlar-attr` for attributes:

```html
<template data-ashlar-template="track-item">
    <li data-ashlar-track>
        <span class="track-number" data-ashlar-field="number"></span>
        <article class="track-info">
            <p data-ashlar-field="title"></p>
            <p data-ashlar-field="artist"></p>
        </article>
    </li>
</template>
```

```javascript
AshlarPlaylist.prototype._buildTrackItem = function (track, idx) {
    const frag = cloneTemplate('track-item', 'ashlar-playlist');
    const li = frag.querySelector('[data-ashlar-track]');
    fill(li, { number: idx + 1, title: track.title, artist: track.artist });
    return li;
};
```

### Advanced `fill()` — attributes and presentation classes

Beyond text, `fill()` binds attributes (`data-ashlar-attr`) and toggles classes (`data-ashlar-class`). upload exercises all three in a single call:

```html
<template data-ashlar-template="ashlar-upload-item">
    <li class="ashlar-upload__item"
        data-ashlar-class="ashlar-upload__item--uploading:uploading, ashlar-upload__item--error:error, ashlar-upload__item--deleting:deleting">
        <svg class="icon" aria-hidden="true">
            <use data-ashlar-attr="href:iconHref" href="#ashlar-icon-file"></use>
        </svg>
        <span class="ashlar-upload__name" data-ashlar-field="name"></span>
        <span class="ashlar-upload__size" data-ashlar-field="sizeText"></span>
        <button type="button" class="ashlar-upload__remove"
                data-ashlar-upload-action="remove"
                data-ashlar-attr="aria-label:removeLabel, title:removeLabel">
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
        </button>
        <div class="ashlar-upload__progress">
            <div class="ashlar-upload__progress-bar"></div>
        </div>
    </li>
</template>
```

```javascript
const fragment = cloneTemplateScoped(container, 'ashlar-upload-item', 'upload');
const li = fragment.firstElementChild;
li.setAttribute('data-file-id', localId);
fill(li, {
    name: file.name,
    sizeText: '0%',
    iconHref: '#' + iconId,    // → <use href="#ashlar-icon-custom-file-pdf">
    removeLabel: dict.remove,  // → aria-label + title on button
    uploading: true,           // → adds ashlar-upload__item--uploading
    error: false,
    deleting: false
});
list.appendChild(li);

// Later, on XHR progress — update only what changed:
fill(li, { sizeText: percent + '%' });

// On upload success — flip presentation classes:
fill(li, { sizeText: formatSize(size), uploading: false });

// On upload error:
fill(li, { sizeText: dict.error, uploading: false, error: true });
```

One `fill()` call handles all three binding types at once:

- **`data-ashlar-field="name"`** → `textContent` assignment
- **`data-ashlar-attr="href:iconHref"`** → one or more attributes per element (`href` on `<use>`, `aria-label` + `title` on the button)
- **`data-ashlar-class="ashlar-upload__item--uploading:uploading, ..."`** → conditional class toggles driven by booleans

> **Presentation only.** `data-ashlar-class` renders a component's *private runtime status* (`uploading`, `error`) as visual variants. These classes are never read back (`classList.contains`), never set from outside, and never used for coordination — state that can be set from outside always lives in a `data-ashlar-*` attribute ([DOCTRINE.md §3](../DOCTRINE.md)).

State transitions are just successive `fill()` calls with different values — no imperative `classList.add/remove`, no manual `setAttribute`. The icon swap via `data-ashlar-attr="href:iconHref"` on a `<use>` element works because `icon` runs a MutationObserver on `<use href>` changes and auto-fetches the new sprite — the component never touches the icon loader directly.

**Behavioral hooks live on attributes, not classes** — `data-ashlar-upload-action="remove"` is a JS query hook, not a fill slot. Delegated click handlers on `.ashlar-upload__list` use `e.target.closest('[data-ashlar-upload-action="remove"]')` to locate the button, which also matches when the click lands on a nested `<svg>` / `<use>`. Keeping behavioral hooks off CSS class names means a project can rename or restyle classes without breaking JS.

**Imperative escape hatches** — two things `fill()` can't express cleanly:

1. `removeBtn.disabled = !uploaded` — the `disabled` boolean attribute doesn't round-trip through `data-ashlar-attr` (setting vs. removing).
2. `progressBar.style.width = percent + '%'` — a continuous animation value, not discrete state. Same precedent as `ashlar-table` virtual-scroll spacer heights.

Both are one-line assignments right after the `fill()` call and are the only non-declarative touches in the render path.

### Scoped templates — per-instance override

`cloneTemplate(name)` looks up a single global `<template>` at document root. For customizable components, use `cloneTemplateScoped(root, name, componentTag)` instead — it checks inside `root` first, then falls back to the global lookup. This lets projects override the layout per instance without forking the component:

```html
<!-- Default instance — uses the global or auto-injected template -->
<div data-ashlar-upload="/files/upload"></div>

<!-- Customized instance — scoped <template> inside the container -->
<div data-ashlar-upload="/files/upload">
    <template data-ashlar-template="ashlar-upload-item">
        <li class="ashlar-upload__item"
            data-ashlar-class="ashlar-upload__item--uploading:uploading, ashlar-upload__item--error:error, ashlar-upload__item--deleting:deleting">
            <svg class="icon ashlar-icon--lg" aria-hidden="true">
                <use data-ashlar-attr="href:iconHref" href="#ashlar-icon-file"></use>
            </svg>
            <article>
                <p class="ashlar-upload__name" data-ashlar-field="name"></p>
                <small class="ashlar-upload__size" data-ashlar-field="sizeText"></small>
            </article>
            <button type="button" class="ashlar-upload__remove"
                    data-ashlar-upload-action="remove"
                    data-ashlar-attr="aria-label:removeLabel, title:removeLabel">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
            </button>
            <div class="ashlar-upload__progress"><div class="ashlar-upload__progress-bar"></div></div>
        </li>
    </template>
    <div class="ashlar-upload__zone"><p>Drop files</p></div>
    <ul class="ashlar-upload__list"></ul>
</div>
```

Lookup order for `cloneTemplateScoped`:

1. **Scoped** — `<template>` inside the container element (per-instance)
2. **Global** — `<template>` anywhere at document root (shared default)
3. **Auto-injected default** *(optional)* — if the component ships a built-in default, inject it into `<body>` on first init when neither scoped nor global is present. This keeps zero-config usage working without forcing every project to copy-paste markup.

upload implements all three tiers. The auto-inject runs once per init via a helper:

```javascript
const DEFAULT_ITEM_TEMPLATE_HTML =
    '<template data-ashlar-template="ashlar-upload-item">' +
        /* ...default <li> markup... */
    '</template>';

function _ensureDefaultItemTemplate() {
    if (document.querySelector('[data-ashlar-template="ashlar-upload-item"]')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = DEFAULT_ITEM_TEMPLATE_HTML;
    document.body.appendChild(wrapper.firstElementChild);
}
```

The component calls `_ensureDefaultItemTemplate()` at the top of `_initUpload()`, before any `cloneTemplateScoped` call. `cloneTemplate`'s internal cache only stores truthy lookups, so inserting a template after a previous `null` lookup is safe — the next call picks it up.

**When to use which:**

| Component shape | Use |
|---|---|
| Single template reused across all instances, never customized | `cloneTemplate(name, tag)` |
| Instance layout may vary per project or per page | `cloneTemplateScoped(container, name, tag)` |
| Zero-config out of the box + optional per-instance override | scoped lookup + auto-injected default |

### Components using templates

| Component | Template(s) | Lookup | Notes |
|---|---|---|---|
| **upload** | `ashlar-upload-item` | `cloneTemplateScoped` | Scoped → global → auto-injected default on first init |
| **ashlar-table** | `{name}-row`, `{name}-empty`, `{name}-empty-filtered`, `column-filter` (also falls back to `{name}-column-filter`) | `cloneTemplateScoped` | Scoped-first per table instance |
| **translations** | `ashlar-translations-menu-item`, `ashlar-translations-badge` | `cloneTemplate` | Single global template, no per-instance override |

### Rules

1. **`<template data-ashlar-template="name">`** — naming convention
2. **Placement:** at the end of `<body>`, before `<script>` tags, in a `TEMPLATES` comment block
3. **`content.cloneNode(true)`** returns a DocumentFragment — query the root element with `querySelector`
4. **JS only fills:** `textContent`, `setAttribute`, presentation classes via `fill()` — does NOT create structure
5. **Conditions:** small conditional elements (1-2 spans for indicators) are OK as `createElement`
6. **One template, one function:** if the same structure is created in 2+ places, it must be a `<template>` + shared function

### Why

| createElement chains | `<template>` |
|---------------------|--------------|
| 60+ lines of JS for one `<li>` | 10 lines HTML + 8 lines JS |
| Structure hidden in JS | Structure visible in HTML |
| Duplication between methods | One definition, one function |
| Hard for designers | HTML — easy to change |

---

## Components (reference)

| Component | Pattern | Data Attr | Description |
|-----------|---------|-----------|------|
| core | Shared module | — | cloneTemplate, cloneTemplateScoped, dispatch, dispatchCancelable, fill, fillTemplate, renderList, buildDict, guardBody, findElements, createBatcher, createWindowCache |
| toggle | Instance | `data-ashlar-toggle` | Generic toggle (sidebar, collapse) |
| accordion | Instance | `data-ashlar-accordion` | Wrapper — only one toggle open at a time |
| tabs | Instance | `data-ashlar-tabs` | Tab navigation — URL hash (anchor triggers) or localStorage persist (button triggers) |
| nav | Instance | `data-ashlar-nav` | Active link highlighter |
| modal | Instance | `data-ashlar-modal` | Modal dialog |
| ui-coordinator | Coordinator | `data-ashlar-ui-coordinator` | UI mediator — modals, AJAX, forms, triggers, and toast notifications |
| toast | Functional | `data-ashlar-toast` | Toast notifications |
| upload | Functional | `data-ashlar-upload` | File upload |
| ajax | Functional | `data-ashlar-ajax` | AJAX navigation |
| progress | Functional | `data-ashlar-progress` | Progress bar |
| circular-progress | Instance | `data-ashlar-circular-progress` | Circular (ring) progress indicator |
| search | Instance | `data-ashlar-search` | Generic search (textContent filter) |
| filter | Instance | `data-ashlar-filter` | Generic filter (data attribute filter) |
| sort | Instance | `data-ashlar-sort` | Sort control primitive — 3-trigger cycle (none→asc→desc→none), search-precedent cancelable event; targets ashlar-table, list, or plain lists |
| ashlar-table | Instance | `data-ashlar-table` | Data table (search, filter, sort, and viewport row virtualization) |
| ashlar-table-select | Instance | `data-ashlar-table-select` | Opt-in row selection on an `ashlar-table` host |
| ashlar-table-resize | Instance | `data-ashlar-table-resize` | Opt-in column resizing on an `ashlar-table` host |
| ashlar-table-columns | Instance | `data-ashlar-table-columns` | Opt-in column visibility on an `ashlar-table` host |
| chart | Instance | `data-ashlar-chart` | SVG line/area dataset renderer with `data-coordinator` binding |
| sortable | Instance | `data-ashlar-sortable` | Drag & drop reorder |
| picklist | Instance | `data-ashlar-picklist` | Two-list checkbox selection |
| dropdown | Instance | `data-ashlar-dropdown` | Positioned dropdown menu (wraps toggle) |
| popover | Instance | `data-ashlar-popover` | Rich popover with viewport-aware positioning and ESC-stack management |
| key | Instance | `data-ashlar-key` | Keyboard shortcut primitive that triggers native click or focus behavior |
| link | Instance | `data-ashlar-link` | Clickable rows/containers |
| confirm | Instance | `data-ashlar-confirm` | Two-click confirmation for destructive actions |
| autosave | Instance | `data-ashlar-autosave` | Auto-save form to localStorage on blur/change |
| autoresize | CSS utility | `data-ashlar-autoresize` | Pure CSS textarea auto-resize (`field-sizing: content`, zero JS) |
| date | Instance | `data-ashlar-date` | Locale-aware date formatter with native picker and typing support |
| number | Instance | `data-ashlar-number` | Locale-aware number formatter (decimal, currency, percent) |
| time | Instance | `data-ashlar-time` | Relative and absolute time formatter, auto-updates on shared 60s tick |
| translations | Instance | `data-ashlar-translations` | Multi-language form field management |
| external-links | Utility | — | External links handler |
| http | Global service | — | Event-driven JSON fetch with abort support |

---

## Component Relationships

Components do not import each other. Every relationship below is
through one of two channels:

- **Events** — one component dispatches `ashlar-{a}:{action}`, another
  listens for it (`accordion` listens to `ashlar-toggle:open`).
- **Shared DOM state** — one component sets a `data-ashlar-*` attribute,
  another's MutationObserver reacts (accordion setting
  `data-ashlar-toggle="close"` on sibling toggles).

No component ever does `import '../toggle'` or reaches into
`otherEl.ashlarToggle` to mutate its state. If you catch yourself reaching
for an import or for a sibling's instance, re-read the Mediator section
above — write the attribute instead.

### toggle — the state primitive

`toggle` is the only open/close state primitive. Components that
need the "coordinator collapses siblings" pattern build on it:

```
toggle  (state: data-ashlar-toggle attribute, ashlar-toggle:open/close events)
  ├── accordion   coordinator — listens to ashlar-toggle:open on children,
  │                  sets data-ashlar-toggle="close" on siblings
  └── dropdown    wraps a child [data-ashlar-toggle] and adds viewport-aware
                     positioning on ashlar-toggle:open
```

`modal`, `popover`, and `tabs` are **not** built on `toggle`.
They each own an independent open/close state machine backed by their
own attribute (`data-ashlar-modal`, `data-ashlar-popover`, `data-ashlar-tabs-active`).
The "attribute is the single source of truth" pattern is shared; the
specific attribute is not.

### Form family — validate owns the submit gate

```
validate  (first field per form attaches the submit gate;
              every field self-registers its own request-validate
              listener)

form      (populate + RESTful action routing only — no submit
              listener, no validation awareness)

autosave  stores form state in localStorage; writes on blur/change,
             independently of both form and validate
```

None of the three import each other or call cross-instance methods.
`form.fill()` dispatches synthetic `input`/`change` on populated
fields; `validate`'s own field listeners react to those exactly as
they would to real user input. `autosave` does the same on restore.

### Data family — ashlar-table ↔ ashlar-data-store through the coordinator

```
ashlar-table                                   ashlar-data-store
      │                                        │
      │  ashlar-table:request-data  ──────────────▶│
      │  (sort, filters, search)               │  (reads IndexedDB)
      │                                        │
      │◀───────  ashlar-table:set-data             │
      │          (rows + totals)               │
      │                                        │
      │◀───────  ashlar-data-store:synced          │
      │          (coordinator re-queries)      │
                       ▲
                       │
                project coordinator
```

`ashlar-table` never imports or queries `ashlar-data-store`. It emits a request
event; the project coordinator catches it, calls `storeEl.ashlarStore.getAll(...)`,
and dispatches `ashlar-table:set-data` back. See
[docs/architecture/component-guide.md](../docs/architecture/component-guide.md#data-flow-with-ashlar-data-store)
for the full handshake.

`list` and `chart` use the same request/set-data handshake. None of
the renderers import or query the store directly; `data-coordinator` owns source selection and refresh.

### Rule

> **Relationships are through events, never imports.**

If two components need to know about each other's state, introduce a
coordinator between them. Components stay storage-agnostic and
sibling-agnostic; the coordinator is the only piece that knows the
whole stack.

---

> For the latest component skeleton and checklist →
> see [docs/architecture/component-guide.md](../docs/architecture/component-guide.md)
