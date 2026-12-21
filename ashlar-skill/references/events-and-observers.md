# Events, Observers & Static Scanner Contracts

> **Verified against:** `components/core/events.js`, `components/core/lifecycle.js`, `components/core/locale.js`, `scripts/sync-schemas.mjs`, and `scripts/sync-events.mjs` (`v3.2.2`).

---

## 1. The DOM Is the Event Bus

Components never import sibling components and never share a global JS event emitter. All inter-component communication uses standard bubbling `CustomEvent`s (`{ bubbles: true }`), giving natural DOM-tree scoping so multiple instances coexist without ID collisions.

### Event Naming Taxonomy

| Kind | Pattern | Helper | Example |
| --- | --- | --- | --- |
| **Command (request)** | `ashlar-{name}:request-{action}` | `dispatch(el, name, detail)` | `ashlar-modal:request-open`, `ashlar-data-store:request-create` |
| **Cancelable pre-event** | `ashlar-{name}:before-{action}` | `dispatchCancelable(el, name, detail)` | `ashlar-toggle:before-open`, `ashlar-router:before-navigate` |
| **Post-fact notification** | `ashlar-{name}:{action}` | `dispatch(el, name, detail)` | `ashlar-modal:open`, `ashlar-tabs:change` |
| **Data-store / query fan-out** | `ashlar-{view}:set-data`, `ashlar-{view}:set-loading` | `dispatch(el, name, detail)` | `ashlar-table:set-data` |
| **Colon-less fill fan-out** | `ashlar-fill` | `ashlarFill(container, record)` | Dispatched on `[data-ashlar-form], [data-ashlar-fillable]` |
| **Window-targeted service** | `ashlar-toast:enqueue`, `ashlar-toast:clear` | `dispatch(window, name, detail)` | Global toast stack |

*(For project-specific components and coordinators, use your own prefix, e.g., `app-task:request-archive`, `app-task:archived`.)*

### Dispatch Helpers (`components/core/events.js`)

```javascript
// Non-cancelable bubbling CustomEvent (also notifies _debugSink if active)
dispatch(element, 'ashlar-modal:open', { modalId: el.id, target: el });

// Cancelable bubbling CustomEvent — returns the Event object
const before = dispatchCancelable(element, 'ashlar-modal:before-close', { modalId: el.id, target: el });
if (before.defaultPrevented) {
	el.setAttribute('data-ashlar-modal', 'open'); // revert attribute if driven by observer
	return;
}
```

- Note: `dispatchCancelable` is exported from `components/core/index.js` but **not** attached to `window.Ashlar`. On script-tag IIFE pages, construct `const ev = new CustomEvent(name, { bubbles: true, cancelable: true, detail }); el.dispatchEvent(ev);`.
- Emit `before-*` events **only when the transition is logically cancelable** by an external listener or coordinator (`docs/architecture/component-coding-standards.md` §4).

### Mandatory Detail Guard Pattern

Always validate `e.detail` before reading payload fields on external listeners:

```javascript
element.addEventListener('ashlar-search:change', function (e) {
	if (!e.detail || typeof e.detail.term === 'undefined') return;
	// Safe to handle verified payload
});
```

---

## 2. Shared Attribute Observer Pipeline (`components/core/lifecycle.js`)

Ashlar installs **one** shared `MutationObserver` on `document.body` (`{ attributes: true, subtree: true, attributeOldValue: true }`, stored internally at `window.Ashlar._attrObserver`). Components must **never** instantiate their own `MutationObserver` to watch attributes on their own host element.

*(Documented exception: `table-coordinator.js:112` observes its plain SSR `tbody` subtree for filter/search/hidden row visibility to toggle an empty state clone.)*

### Exact Mutation Dispatch Pipeline (`_handleAttrMutation`)

1. **Fast bailout:** If attribute is not `data-ashlar-*`, has no `byAttr` entry, has no `byReactive` entry (under `data-*`), and is not declared with active dev mode on `mut.target` → return immediately (zero DOM reads).
2. **Echo guard:** `if (mut.oldValue === el.getAttribute(name)) return;` — same-value `setAttribute()` writes are suppressed centrally.
3. **Dev-mode validation:** If `isDeclared && isDevMode(el)`, runs `validateAttrValue` for every component declaring that attribute.
4. **Debug sink:** If `window.Ashlar._debugSink` is installed, emits `('attr', name, el, { oldValue, newValue })`.
5. **Exact-name reactive path (`registry.byReactive`):** Runs declared `effect(el, name, oldValue)` (or `onAttrChange` when paired with `attributes`) for **any `data-*` prefix** — both `data-ashlar-*` and project `data-app-*`! Skips elements lacking `el[entry.attribute]`.
6. **Wildcard reactive path (`registry.reactiveWildcard`):** Unscoped `onAttrChange` (no `attributes` table) receives **`data-ashlar-*` only**.
7. **Raw / legacy `byAttr` path:** Runs raw `observeAttributes` handlers (`handler(el, name, oldValue)`), legacy `onAttributeChange(el, name)` for initialized elements (used by `extraAttributes`), or `findElements` + `onInit(el)` when a selector attribute is newly added to an element.

### Dynamic `attributeFilter` Computation

From `components/core/lifecycle.js:139-185`:

- In **production** (no `hasActiveDebug()` and no unscoped wildcard `onAttrChange`), `_computeAttrFilter()` restricts the observer's `attributeFilter` to the exact `Set` of registered, reactive, and declared attribute names.
- Whenever a component registers, disposes an `observeAttributes` handle, or toggles the debug sink, `_scheduleAttrFilterRefresh()` queues a microtask calling `obs.takeRecords()`, disconnects, re-observes with the recomputed filter, and replays any drained mutations.
- **Implication:** Prefer declaring `attributes` with `effect` (never unscoped `onAttrChange` without `attributes`) so production keeps the narrow `attributeFilter`.

### Watching Native Non-`data-*` Attributes (`datetime`, `lang`, `open`, `href`)

Because `registry.byReactive` checks `name.indexOf('data-') === 0` (`lifecycle.js:205`), **native HTML attributes never fire `effects`**. Pass them via `extraAttributes` and `onAttributeChange`:

```javascript
registerComponent('data-ashlar-time', 'ashlarTime', AshlarTime, 'ashlar-time', {
	attributes: ATTRIBUTES,
	extraAttributes: ['datetime', 'lang'],
	onAttributeChange: _onAttributeChange
});
```

### Raw Attribute Observation & `<html lang>` Observation

- **`observeAttributes(names, handler)`:** For non-instance services (`persist.js`) that own their own lifecycle. No instance gate, no `data-ashlar-` prefix gate. Returns an idempotent `dispose()` function.
- **`ensureLocaleObserver(callback)` (`components/core/locale.js`):** Separate `MutationObserver` watching `document.documentElement` (`lang` and `dir`), because `<html>` sits outside `document.body`.

---

## 3. Static Scanner Invariants (Mandatory for Library Repo)

`npm test` runs automated static scanners over `components/*/src/*.js` and `components/core/*.js`. **Constructed names fail CI.**

### A. Attribute Scanner (`scripts/sync-schemas.mjs`)

- Every key inside `const *ATTRIBUTES = { ... }` must be a **static string literal** (`'data-ashlar-foo-bar'`).
- Attribute names passed to `attrStr`/`attrInt`/etc., `getAttribute`/`setAttribute`, and `defineAttrs` must be string literals or a `const`/`let`/`var` bound to a literal — **never concatenated** (`'data-ashlar-' + key`) or template-interpolated.
- `sync:schemas` skips compiled bundles (`components/<name>/<name>.js`) and preserves hand-authored keys in `*.schema.json`.

### B. Event Scanner (`scripts/sync-events.mjs`)

`scanDynamicGuard` scans all calls to `dispatch`, `dispatchCancelable`, `_dispatchMaybeDeferred`, `addEventListener`, `removeEventListener`, `requestData`, and `CustomEvent`:

- Event names must be **static string literals** matching `ashlar-<kebab>:<kebab>`, inline ternaries of static literals, or simple identifiers declared within the preceding 300 characters bound to a static literal.
- Concatenation (`'ashlar-' + kind + ':set-data'`) or template interpolation **hard-fails** `npm run sync:events:check` unless the file is explicitly registered in `DYNAMIC_ALLOWLIST` inside `scripts/sync-events.mjs` (currently only `data-coordinator.js` and `data-store.js`).
- Events without a colon (`ashlar-fill`) must be listed in `COLONLESS_ALLOWLIST` (`template.js`, `form.js`, `repeater.js`, `translations.js`).
- Every emitted and listened event in JS must have a matching row in `docs-mcp/components/<name>.md` under `### Events API` (0 undocumented, 0 phantom).
