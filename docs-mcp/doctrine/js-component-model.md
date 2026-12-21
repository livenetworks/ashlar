---
name: js-component-model
classification: doctrine
status: stable
domain: frontend
summary: JavaScript component architecture of Ashlar - IIFE registration, the Attribute Bridge, MutationObserver auto-initialization, and event-driven data flow.
source: docs/architecture/component-guide.md, components/core/README.md, components/COMPONENTS.md
tags: [doctrine, javascript, components, events, reactive]
---

# ⚙️ JavaScript Component Model

## Summary

This document describes the JavaScript component architecture of Ashlar. It explains the three-layer pattern (Component vs. Coordinator), IIFE encapsulation, the Attribute Bridge pattern (Attribute as Single Source of Truth), automatic initialization via `MutationObserver`, the reactive rendering pipeline, and strict naming conventions for events and APIs.

---

## 1. The Three-Layer Architecture

Ashlar application logic is separated into three distinct layers to ensure modularity, separation of concerns, and clean testing boundaries:

```
┌────────────────────────────────────────────────────────┐
│  1. Coordinator (Project UI Mediator / Controller)     │
│  Listens to DOM triggers → dispatches request events →  │
│  reacts to notification events to show toasts/modals   │
├────────────────────────────────────────────────────────┤
│  2. Components (Reusable DOM & State Modules)          │
│  Owns state, CRUD, internal template rendering, and DOM│
├────────────────────────────────────────────────────────┤
│  3. Ashlar Core (Library Primitives)                │
│  Low-level helpers: core, fill(), buildDict(), etc. │
└────────────────────────────────────────────────────────┘
```

### Component vs. Coordinator Rule (Command & Query Separation)
- **Component (State & DOM):** Manages local state and its own DOM tree. It must **never** open a modal, trigger a toast notification, read an external form, or import sibling components.
- **Coordinator (Wiring):** Mediates between components and UI feedback. It catches triggers (e.g., button clicks or form submits), reads inputs, and orchestrates actions.
- **Commands (Mutations):** A coordinator must **never** call state-mutation prototype methods directly (e.g., `el.ashlarProfile.create()` is forbidden). It must instead dispatch a custom request event (`ashlar-profile:request-create`).
- **Queries (Reading):** A coordinator is allowed to query a component's current state properties directly (e.g., reading `el.ashlarProfile.currentId`).

### Coordinator Mindset: Wrapper-Level Scoping & Child Component Orchestration
- **Wrapper Encapsulation:** A Coordinator component resides on a parent container element (e.g. `<div data-ashlar-table-coordinator>`, `<ul data-ashlar-accordion>`, `<section data-ashlar-data-coordinator>`) and orchestrates child components within its DOM subtree.
- **Role-Based Definition (Naming Convention):** A coordinator is defined by its architectural role (wrapper-level mediator orchestrating child components), not by a mandatory `-coordinator` suffix. While complex system mediators use explicit `-coordinator` suffixes (e.g., `data-ashlar-table-coordinator`, `data-ashlar-data-coordinator`, `data-ashlar-ui-coordinator`), structural UI coordinators use natural component names (e.g., `data-ashlar-accordion` coordinating child `toggle` items, `data-ashlar-tabs`).
- **Unscoped Coexistence:** Coordinators operate at the wrapper level without requiring explicit scope names or target ID linkages. This allows multiple coordinator blocks (e.g., multiple table/filter sections or multiple accordions) to run concurrently on the same page without ID collisions or cross-component interference.
- **Child Orchestration:** The coordinator listens to events from child components (`search`, `filter`, `toggle`, `form`) inside its wrapper and bridges commands directly to sibling child primitives (`ashlar-table`, `data-store`).

### Local Encapsulation vs. Window-Level Scope Boundaries (Multi-Instance Isolation)
- **Local Multi-Instance Isolation:** Components that can be instantiated multiple times on a page (`<form>`, `validate`, `autosave`, `accordion`, `tabs`) are strictly self-contained. For example, `validate` operates as an encapsulated child of its parent `<form>`. A page can have $N$ independent forms or modal instances, each operating with complete autonomy over its own lifecycle, DOM state, and submit gates.
- **Window-Level Scope Boundary:** A window-level coordinator (like `ui-coordinator`) is strictly reserved for shared, window-wide UI services (hash routing for modals `#modal-id`, toast dispatching, global AJAX success/error toast mediation, upload notifications). It **must never** couple with, inspect, or manage the internal validation/submission state of local forms or multi-instance components. Anything that can be multi-instantiated belongs to its own local wrapper/form lifecycle.

### Overlay Exception
Overlay components (modal, dropdown, popover, tooltip) get exactly three document-level touchpoints, paired to the open/close lifecycle: dismissal listeners (Escape/outside-click), focus management, and one `data-ashlar-*` state attribute on `<body>`. Listeners attach on open, detach on close — they remain sensors that funnel into the component's own attribute state machine, never actuators on foreign DOM. Prefer native top-layer primitives (`<dialog>.showModal()`, Popover API) over hand-rolled stacking.

---

## 2. Component Structure and IIFE Encapsulation

Every component is written as an Immediately Invoked Function Expression (IIFE) that self-registers via `registerComponent` from `core`.

### Non-Negotiable Architecture Rules:
1. **Paired Selectors & Constructor Naming:** The HTML hook `data-ashlar-{name}` corresponds directly to the JavaScript instance identifier `el.ashlar{Name}` (e.g., `data-ashlar-modal` maps to `el.ashlarModal`), and the constructor function name is PascalCase 1:1 with `DOM_ATTRIBUTE` (e.g., `function AshlarModal(dom)`).
2. **DOM-Bound Instances:** Component instances reside directly on the DOM element (`el.ashlar{Name}`), not in a global JavaScript registry. Multiple instances coexist safely on the same page.
3. **The `destroy()` Contract:** Every component must implement a prototype `destroy()` method to clean up memory. It must disconnect observers, remove all event listeners added to parent elements or document hooks, remove shared pool memberships, and delete the DOM element reference.
4. **The Async Cancellation & Destroyed Invariant:** Any component performing asynchronous operations (`fetch`, IndexedDB, streaming, timers) MUST maintain an `AbortController`. When `destroy()` is called, in-flight operations MUST be aborted immediately (`this._abortController.abort()`) and timers cleared (a timer owned by a core disposer such as `bindFormReset` satisfies this when the disposer is called from `destroy()`). A destroyed component MUST NOT mutate the DOM, dispatch CustomEvents, or commit asynchronous state updates. Data-consuming components MUST use generation tracking (`queryGen`) to discard stale responses.

### Global Service Variant
A component with no own DOM — no instances, no observer — is a document-level listener that any element dispatches to (`window` registration = `true`, in place of an instance constructor).

---

## 3. The Attribute Bridge Pattern & Observable Control Plane

> **Core Axiom:** *The DOM is the public/observable state surface (Control Plane), while JS maintains implementation state and local-first application data.*

### State Tiers — What Lives Where

| State Tier | Primary Location | Examples | Inspectability |
|---|---|---|---|
| **Public Control State** | DOM Attributes (`data-ashlar-*`) | Open/closed, active tab, sort direction, search term, mode | Inspectable & mutable directly via DevTools / DOM APIs |
| **Application Data Layer** | `data-store` + IndexedDB | Records, row caches, sync queues, conflict logs | Stored in Layer 3 / IndexedDB |
| **Operational Mechanics** | JavaScript Memory | In-flight promises, `AbortController`, `queryGen`, `createBatcher` queues | Internal runtime mechanics |

To maintain the HTML DOM as the single source of truth for all UI control state, Ashlar enforces the **Attribute Bridge Pattern** across all components:

### The Two-Host Pattern (Control vs. State Host)
Components with separate triggers/inputs and targets use a decoupled two-host architecture:
1. **Control / Trigger (`data-ashlar-{name}-for="targetId"`)**:
   - Resides on the user control (e.g. `<input data-ashlar-search-for="my-table">`, `<button data-ashlar-modal-for="user-modal">`, `<button data-ashlar-toggle-for="details">`).
   - Owns user interactions (keystrokes, debounce, clear buttons, clicks).
   - **Does NOT mutate target state directly in JS**: It strictly writes to the target DOM attribute (e.g. `target.setAttribute('data-ashlar-search', value)` or `target.setAttribute('data-ashlar-modal', 'open')`).
2. **State Host (`data-ashlar-{name}="state"`)**:
   - Resides on the target container/element (e.g. `<table id="my-table" data-ashlar-search="">`, `<div id="user-modal" data-ashlar-modal="closed">`).
   - Owns the true state property (`this.term`, `this.isOpen`).
   - Reacts to its own attribute changes through the shared core attribute observer — declared as `effects` (per-attribute handlers) or a catch-all `onAttrChange` passed to `registerComponent`, or through `observeAttributes` for a component that manages its own lifecycle.

### Attribute-Driven Commands vs. Event-Driven Notifications
- **Commands & Requests (Mutations):** Come strictly through **Attributes** via `setAttribute` (or request events from coordinators). Modifying the HTML attribute is how anything in the system asks a component to change. The core's shared attribute observer catches this change, filters out no-op writes centrally (a same-value `setAttribute` produces no reaction — components do not need a private "did it really change" guard), fires the component's declared reaction, updates internal state, and syncs controls.
- **Events (Lifecycle & Intent Announcements):**
  - **Before / Intent Events (`ashlar-{name}:before-{action}` / cancelable hooks like `ashlar-search:change`):** Announces *"I am preparing to act / search / close — does an external consumer want to take over or cancel?"*. Calling `event.preventDefault()` allows coordinators or parent components (like `ashlar-table` or `data-store`) to handle the action.
  - **After / Notification Events (`ashlar-{name}:{action}`):** Announces *"Action completed / state has transitioned"*. Bubbles up for coordinators, analytics, or UI feedback.

### Two-Way Attribute-to-Control Synchronization
When an attribute is modified directly on the State Host (e.g. via deep-linking, coordinator, or DevTools), the State Host automatically updates all matching controls via reverse ID query:
```js
function _syncControls(target, value) {
    if (!target.id) return;
    const controls = document.querySelectorAll('[' + CONTROL_SELECTOR + '="' + target.id + '"]');
    for (const control of controls) {
        const input = _resolveInput(control);
        if (input && input.value !== value) input.value = value;
    }
}
```

#### Correct State Transition (Attribute Bridge):
```js
// `isOpen` is a live getter, never a stored copy. The constructor installs it:
//   defineAttrs(this, dom, {
//       isOpen: [(el, name) => el.getAttribute(name) === 'open', 'data-ashlar-toggle']
//   });

AshlarToggle.prototype.open = function () {
    this.dom.setAttribute('data-ashlar-toggle', 'open');
    // The shared core observer dispatches to this component's declared
    // effects / onAttrChange -> updates DOM, dispatches events
};
```

### Why the "Checkbox Hack" is Forbidden
Using hidden checkboxes (`<input type="checkbox">`) to toggle styling state is strictly forbidden. 
1. Setting `.checked = true` programmatically in JS does **not** trigger native browser `input`/`change` events, nor does it fire `MutationObserver` attribute watches.
2. It breaks encapsulation by exposing internal inputs to external controllers.
3. It violates semantic accessibility (ARIA) standards.

### Visual Diagnostics vs. Runtime Warnings
Consistent with the Attribute Bridge, JS never sets styles directly (`el.style.*`) — it toggles classes/attributes and lets SCSS style the resulting state. (Accepted exception on record: `date`'s hidden native picker.)
- **Structural HTML Diagnostics**: Static DOM errors (missing IDs, invalid nesting, empty targets) surface visually via a CSS `::after` affordance (`*-dev.scss` / `dev-dom-error`) under `[data-ashlar-debug]`.
- **Runtime Type Contract Validation**: Dynamic attribute violations (unrecognized enum values, out-of-bounds numbers, malformed JSON) emit a `[component-name]`-prefixed `console.warn` in dev mode and fall back safely to declared defaults — never throw across handlers, never `alert`/`confirm`/`prompt`.

### Typed Attribute Contracts & Dev-Time Validation

Every component explicitly defines its public attribute contract via an `ATTRIBUTES` map passed into `attrSpec()` and `registerComponent()`. This establishes a single source of truth for runtime readers, development-time type assertions, and automated schema generation. See concrete contracts in [components/modal/src/modal.js](../../components/modal/src/modal.js) and [components/scroll/src/scroll.js](../../components/scroll/src/scroll.js):

```javascript
// Illustrated from modal (enum + trigger):
const MODAL_ATTRIBUTES = {
    'data-ashlar-modal':       { type: 'enum', values: ['open', 'close'], fallback: 'close', effect: _syncAttribute, description: 'Control state of modal dialog' },
    'data-ashlar-modal-close': { type: 'trigger', description: 'Click dismiss trigger inside modal' }
};

// Illustrated from scroll (string + enum + integer):
const SCROLL_ATTRIBUTES = {
    'data-ashlar-scroll':          { type: 'string', description: 'Target element ID or CSS selector to scroll into view' },
    'data-ashlar-scroll-behavior': { type: 'enum', values: ['smooth', 'auto'], fallback: 'smooth', description: 'Scroll animation behavior transition' },
    'data-ashlar-scroll-delay':    { type: 'integer', fallback: 450, min: 0, description: 'Delay in milliseconds before shifting keyboard focus' }
};
const ATTR_SPEC = attrSpec(MODAL_ATTRIBUTES);
```

#### Closed Type Taxonomy
Attribute types are strictly restricted to the following closed vocabulary:
- `'enum'`: Bounded set of allowed strings defined in `values` (e.g. `['open', 'close']`). Bare attributes (`value === ''`) with a declared `fallback` are accepted as the default/idle state.
- `'integer'`: Parsed integer string; supports optional `min` and `max` constraints.
- `'float'`: Parsed decimal/floating-point number.
- `'boolean'`: Boolean presence or flag attribute. Evaluates presence and recognizes explicit values: `""` (bare attribute), `"true"`, and `"1"` as `true`; `"false"` and `"0"` as `false`. In dev mode, `validateAttrValue` emits a warning on unrecognized arbitrary strings.
- `'string'`: Generic string or identifier.
- `'list'`: Comma- or space-separated list of tokens.
- `'json'`: JSON-serialized object or array.
- `'trigger'`: Interactive trigger element targeting another component.
- `'marker'`: Valueless mounting or designation hook on a DOM element.

#### Dev-Mode Guarding
Validation is dynamically guarded by dev mode (`window.Ashlar.debug === true`, or `data-ashlar-debug` present on `<body>` or an observed container inside `<body>`, scoping dev validation to that container's subtree). Note that `<html>` is outside the observed subtree and is not a valid debug host. In production environments where debug mode is inactive, the `hasActiveDebug()` fast-path gate immediately bypasses attribute collection and validation loops.

#### Automated Schema Sync
All component attribute definitions are synchronized to their respective `.schema.json` files and the centralized attribute catalog via `npm run sync:schemas`. The CI checks synchronization freshness using `npm run sync:schemas:check`.

### Frozen Attributes
A **frozen attribute** is a constructor-only attribute — one that physically cannot be re-read at runtime (e.g. an IndexedDB schema fixed at open time). When a frozen attribute is edited after init, the component writes `data-ashlar-{component}-frozen` on its own host, with the attempted attribute name as the value, and a co-located `*-dev.scss` rule surfaces it through the `dev-dom-error` mixin under `[data-ashlar-debug]`. Never `console.warn` for this case — it is a CSS-only dev affordance. This convention is binding on every component that acquires a frozen attribute; see `data-store` for the reference implementation (`_markFrozen`, `data-store-dev.scss`).

---

## 4. MutationObserver and Auto-Initialization

Dynamic HTML injected into the page (via AJAX, router transitions, or raw `innerHTML` replacements) is automatically initialized by a document-level `MutationObserver`.

### Rules:
- One shared attribute observer, installed once on `document.body` with no per-name filter, delivers attribute mutations under it. Cost is kept minimal by fast O(1) index checks before any debug lookup or DOM read: undeclared non-`data-ashlar-*` attributes bail out immediately; declared `effects` (or `onAttrChange` paired with an `attributes` table) dispatch by exact attribute name across any `data-*` prefix (`registry.byReactive`), while an unscoped `onAttrChange` catch-all remains restricted to `data-ashlar-*` attributes (`registry.reactiveWildcard`). When an attribute matches, an echo guard (`mut.oldValue === el.getAttribute(name)`) filters out same-value writes centrally, and dev validation checks `isDevMode(el)` only for declared attributes. A component never installs its own filtered `MutationObserver` for attributes on its own host element.
- Double-initialization is prevented by checking the presence of the instance property (e.g., `if (el.ashlarName) return`).
- **Instant Inspector Activation:** Because the observer tracks target attribute additions globally across the document tree, a developer can dynamically add a component selector (e.g. `data-ashlar-toggle="close"`) to any element directly inside the browser's developer tools inspector, and the framework will instantly bootstrap the component instance without requiring a page refresh.

### The Three Core Assertions of DOM-First Architecture
1. **Control State Lives on the DOM (No Inaccessible Closures):**
   Component control state — open/closed, active, sort direction, mode, validation status — is never trapped inside private closures or hidden memory trees. It lives openly and visibly on the DOM element's attributes (`data-ashlar-*`). Application data (records, caches, sync queues) lives in `data-store` and IndexedDB; operational mechanics (in-flight requests, observers, query generations, batchers) live in JS memory. Those are runtime internals, not application state, and never belong on attributes.
2. **Declarative, Testable & Reproducible:**
   Any control state — a search term, an open modal, an expanded accordion, a deep-linked view — can be authored, inspected, automated, restored, or server-rendered from HTML attributes alone, with no orchestration script. Application data is restored by the store from its own cache, not from markup.
3. **DevTools Inspector as the Control Plane:**
   Editing any `data-ashlar-*` attribute on a component's own host element in the browser's DevTools Inspector immediately activates the component's reaction in real time — no page refresh, no rebuilt instance. The shared attribute observer dispatches to the component's declared `effects` / `onAttrChange` (or `observeAttributes` handler), which synchronizes the internal engine, updates the DOM, syncs matching controls (`[data-ashlar-*-for]`), and dispatches lifecycle events. This is host-scoped: attributes on a component's *descendants* (e.g. `data-ashlar-table-col` on a `<th>`) are read live at render time rather than pushed reactively — editing one takes effect on the next render, not instantly.

### Hydration Polarity (SSR)
Server-rendered content is authored as full markup; JS hydration adds behavior only. `<template>` + fill is reserved for runtime data — not for content that already exists in the server-rendered page. Content is visible without JS; transient enter-states (`.ashlar-enter`) are the exception, not the default.

---

## 5. Reactive Rendering Pattern

When a component manages state changes that update the DOM, it uses microtask batching (`createBatcher`) combined with `fill` or `renderList` to coalesce synchronous mutations into a single DOM update.

```
State Mutation (state.key = 'value')
        ↓
Microtask Queue (createBatcher coalesces updates)
        ↓
One Render (fill() updates DOM once per tick)
```

- **Coalescing:** Multiple synchronous state writes in the same execution tick are batched. The DOM renders exactly once in the next microtask, preventing layout thrashing.
- **Batcher:** The batched render loop completes by triggering an `afterRender` callback, which dispatches notification events.

---

## 6. Shared Resource Pools and Caching

To optimize memory usage, components must share heavy resources at the module level rather than instantiating them per-instance:

- **Shared Intervals:** Components requiring ticks (like [`time`](../components/time.md) for relative timestamps) must use a single module-level `setInterval` loop. The ticker iterates over a registered `Set` of active instances and cleans up orphaned elements using `document.body.contains(instance.dom)`.
- **Formatter Cache:** Native localization formatters (e.g. `Intl.DateTimeFormat` or `Intl.RelativeTimeFormat`) are expensive to initialize. Cache them globally by key:
```js
const _formatters = {};
function _getFormatter(locale, options) {
    const key = locale + ':' + JSON.stringify(options);
    if (!_formatters[key]) {
        _formatters[key] = new Intl.DateTimeFormat(locale, options);
    }
    return _formatters[key];
}
```

---

## 7. URL Hash State Synchronization Doctrine (`data-ashlar-hash`)

Ashlar components support opt-in URL hash synchronization (`data-ashlar-hash`) to enable shareable URLs, deep-linking, and browser back/forward history navigation without violating component isolation.

### Core Architectural Principles:
1. **Isolated Multi-Namespace Ownership:**
   - URL fragment grammar: `#namespaceA:valueA&namespaceB:valueB`.
   - Each component owns exactly ONE namespace, reads/writes only its own segment, and **strictly preserves foreign segments** during mutations (`hashSet(ns, value)`).
   - Multi-Table & Multi-Control Coexistence: Multiple tables, search inputs, filter bars, tabs, and modals can sync to the URL simultaneously without collision:
     `#users-search:john&users-filter:dept:design&users-sort:created-at.desc&orders-sort:total.asc&modal:edit-item`
2. **Namespace Resolution Strategy:**
   - When authored with an explicit string (`data-ashlar-hash="q"`), that exact namespace is used.
   - When authored as a boolean flag (`data-ashlar-hash` or empty), the namespace defaults to `[targetId]-[defaultSuffix]` (e.g. `users-table-sort`, `users-table-search`, `users-table-filter`).
3. **Codec & Value Separation (Zero Hyphen Collision):**
   - **Sort Codec (`hashSortEncode` / `hashSortDecode`):** Uses dot separator with suffix parsing (`field.asc`, `field.desc`, e.g. `price.asc`, `created-at.desc`, `billing-address-zip.asc`). Suffix parsing prevents collisions with hyphens, underscores, or numbers in field names.
   - **Filter Codec (`hashFilterEncode` / `hashFilterDecode`):** Uses key-value colon with comma lists (`key:val1,val2`, e.g. `category:design,dev`).
   - **Deletion on Reset:** When a sort is cleared (`none`), search query is emptied (`""`), or filter is reset, the component deletes its namespace from the hash (`hashSet(ns, null)`), leaving foreign segments intact.
4. **Boot Priority Matrix:**
   - **1. URL Hash (`hashGet`):** Highest authority. Deep-linked or bookmarked URLs override local caches.
   - **2. LocalStorage (`data-ashlar-persist`):** Intermediate authority. Restores past user session when no URL hash is present.
   - **3. Authored HTML Markup:** Fallback default when neither hash nor storage exists.
5. **Reactive Browser History Navigation:**
   - Components attach `window.addEventListener('hashchange')` to synchronize DOM states when the user clicks the browser Back or Forward buttons.

---

## 8. URL Search Query Synchronization Doctrine (`data-ashlar-query`)

Data-layer components (`search`, `filter`, `sort`) support opt-in URL query parameter synchronization (`data-ashlar-query`) to enable REST API compliance, shareable search strings, and bookmarkable table states without interfering with hash-based overlays (`#modal-id`, `#tab-panel`).

### Core Architectural Principles:
1. **Query vs. Hash Decoupling:**
   - URL hash (`#`) is reserved for visual UI overlays, modals, and tab switches.
   - URL query (`?`) is reserved for dataset parameters (`?q=term&status=active,pending&sort=amount.desc`).
   - If both `data-ashlar-hash` and `data-ashlar-query` are authored on the same element, `data-ashlar-hash` takes precedence.
2. **History ReplaceState (No Keystroke Flooding):**
   - Query updates are written via `window.history.replaceState` (`querySet`).
   - Rapid keystrokes in search or filter toggles do NOT pollute the browser history stack.
   - Back and forward history navigation is preserved and observed via `window.addEventListener('popstate')`.
3. **Parameter Resolution & Fallback:**
   - Explicit parameter names: `data-ashlar-query="search"`, `data-ashlar-query="q"`.
   - Automatic fallback: If authored bare (`data-ashlar-query` or empty string), `resolveQueryParam` infers the parameter name from control names, `data-ashlar-filter-col`, `data-ashlar-filter-key`, or standard defaults (`'sort'`, `'q'`).
4. **Boot Precedence:**
   - `data-ashlar-hash` > `data-ashlar-query` > `data-ashlar-persist` > authored DOM markup.

---

## 9. Naming Conventions

All naming must follow strict, predictable conventions:

| Target | Pattern | Example |
|---|---|---|
| State Host Attribute | `data-ashlar-{name}` | `data-ashlar-modal`, `data-ashlar-search` |
| Control Pointer Attribute | `data-ashlar-{name}-for` | `data-ashlar-modal-for="id"`, `data-ashlar-search-for="id"` |
| Hash Sync Attribute | `data-ashlar-hash` | `data-ashlar-hash`, `data-ashlar-hash="q"` |
| Query Sync Attribute | `data-ashlar-query` | `data-ashlar-query`, `data-ashlar-query="q"` |
| Storage Persist Attribute | `data-ashlar-persist` | `data-ashlar-persist`, `data-ashlar-persist="key"` |
| JS State Instance | `el.ln{Name}` | `el.ashlarModal`, `el.ashlarSearch` |
| JS Control Instance | `el.ln{Name}Control` | `el.ashlarSearchControl`, `el.ashlarModalTrigger` |
| Before Event (cancelable) | `ashlar-{name}:before-{action}` | `ashlar-modal:before-close` |
| After Event (notification) | `ashlar-{name}:{action}` | `ashlar-modal:close` |
| Request Event (mutation) | `ashlar-{name}:request-{action}` | `ashlar-data-store:request-create` |
| Dictionary Attribute | `data-ashlar-{name}-dict` | `data-ashlar-upload-dict` |
| Template Identifier | `data-ashlar-template="{tmpl}"` | `data-ashlar-template="row"` |

