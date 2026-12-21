# State Management & Reactivity Reference

> **Verified against:** `components/core/attrs.js`, `components/core/reactive.js`, `components/core/loop-watch.js`, `components/core/lifecycle.js`, and `docs/reactive.md` (`v3.2.2`).

---

## 1. The Four Reactive Mechanisms

Ashlar contains **no Virtual DOM, no `new Proxy` wrappers, no signals, and no automatic JS dependency graph**. Instead, reactivity is split into four explicit mechanisms:

| Mechanism | Source of Truth | Change Detection | When DOM Updates |
| --- | --- | --- | --- |
| **1. Attribute State** | Host element `data-ashlar-*` or declared `data-{project}-*` attributes | Automatic via single shared `MutationObserver` on `document.body` | Observer microtask (or coalesced via `createBatcher`) |
| **2. Explicit JS State** | Plain properties on component instance (`this.state`, `this._data`) | Manual — mutate plain objects (~22 ns), then call `this.scheduleRender()` | Next microtask (once per sync block) |
| **3. Shared Data** | `data-store` (IndexedDB) | Store events (`created`, `updated`, `deleted`, `synced`) coalesced via `store.settled` | Once per settled write block |
| **4. DOM Lifecycle** | Presence inside `document.body` | Automatic via single shared `childList` `MutationObserver` | Observer microtask (`new ComponentFn(el)` / `destroy()`) |

---

## 2. Three Non-Overlapping State Tiers

1. **Public Control State (DOM Attributes):** State that can be authored, inspected in DevTools, driven by CSS, or written from outside (`open`/`close`, active tab key, sort field/direction, search term, modal mode, window size).
   - *Rule:* The attribute is the Single Source of Truth. Components obey it; they never keep drifting JS copies.
   - *Form:* Mutually exclusive states use valued attributes (`data-ashlar-sort-state="asc"`); independent booleans use bare/flag attributes (`data-ashlar-{name}-{flag}`).
2. **Application Data Layer (`data-store` + IndexedDB):** Record sets, caches, sync queues, and metadata live in `data-store` / `api-queue`, never serialized as HTML attributes.
3. **Operational Mechanics & Transient Runtime Status (JS Memory):** `AbortController`, `_queryGen`, debounce timers, `createBatcher` handles, and in-flight connection/loading/uploading/dragover status stay private in JS. Announce status transitions via `CustomEvent`s — writing `"connected"` into an attribute would not connect anything.

---

## 3. Typed Attribute Contracts (`ATTRIBUTES`, `attrSpec`, `defineAttrs`)

From `components/core/attrs.js`, every component declares its host attribute contract once in an `ATTRIBUTES` map with **static string literal keys** (required by `scripts/sync-schemas.mjs`):

```javascript
const ATTRIBUTES = {
	'data-app-panel':       { type: 'marker', description: 'Mounts panel component' },
	'data-app-panel-mode':  { prop: 'mode', type: 'enum', values: ['view', 'edit'], fallback: 'view', effect: _onMode, description: 'Display mode' },
	'data-app-panel-limit': { prop: 'limit', type: 'integer', fallback: 25, min: 1, max: 500, description: 'Visible row cap' },
	'data-app-panel-auto':  { prop: 'autoRefresh', type: 'boolean', fallback: false, description: 'Enable automatic refresh' }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);

function AppPanel(dom) {
	this.dom = dom;
	defineAttrs(this, dom, ATTR_SPEC);
	// `this.mode`, `this.limit`, `this.autoRefresh` re-read `dom` live on every access.
	// Assigning `this.mode = 'edit'` throws TypeError in strict mode (getter-only!).
}
```

### Closed 9-Type Taxonomy & Auto-Inferred Readers

When `read` is omitted, `attrSpec(table)` automatically selects the typed reader from `type`:

| `type` | Inferred Reader | Exact Behavior & Edge Cases |
| --- | --- | --- |
| `'enum'` | `attrEnum(values, fallback)` | Cached factory keyed by `values.join('|') + '::' + fallback`. Returns `fallback` unless raw value is in `values`. Bare `""` with declared `fallback` passes dev validation. |
| `'integer'` | `attrInt(el, name, fallback)` | `parseInt(raw, 10)`; returns `fallback` on `NaN`. **`"0"` stays `0`** (unlike `parseInt(...) \|\| 1000`). Supports `min` / `max` dev validation. |
| `'float'` | `attrFloat(el, name, fallback)` | `parseFloat(raw)`; returns `fallback` on `NaN`. |
| `'boolean'` | `attrBool(el, name, fallback)` | Absent (`null`) → `!!fallback`; `'false'` or `'0'` (trimmed, lowercased) → `false`; any other present value (`""`, `'true'`, `'1'`) → `true`. Dev validator warns on arbitrary strings. |
| `'string'` | `attrStr(el, name, fallback)` | Absent (`null`) → `fallback`; otherwise raw string. |
| `'list'` | `attrList(el, name)` | Comma-separated string → trimmed non-empty array. **Allocates a new array per read — do not call inside per-row render loops.** |
| `'json'` | `attrJson(el, name, fallback)` | `JSON.parse(raw)` inside `try/catch`; returns `fallback` when empty or invalid JSON. |
| `'trigger'` | `attrStr` *(usually no `prop`)* | Marks an interactive trigger element (e.g., `data-ashlar-modal-close`). Skipped by `validateAttrValue`. |
| `'marker'` | `attrStr` *(usually no `prop`)* | Valueless mount/hook attribute (e.g., `data-ashlar-form`). Skipped by `validateAttrValue`. |

**Entry fields:** `{ prop, read, type, values, fallback, min, max, effect, description }`.

**Important `attrEffects` detail:** `attrEffects(table)` returns `null` (not `{}`) when zero entries declare `effect`, preventing pure-getter components from being pushed into `registry.reactive` (`attrs.js:241-245`).

### Getter-Only Enforcement (`defineAttrs`)

`defineAttrs(instance, dom, spec)` defines properties with `get` and **no `set`**. In ES modules (strict mode), attempting `this.mode = 'edit'` throws `TypeError`, structurally preventing drifting JS copies. Always mutate via `this.dom.setAttribute(...)`.

### When a Committed-State Tracker Is Legitimate

Components with **cancelable `before-*` transitions** (`toggle.js`, `modal.js`, `tabs.js`) intentionally keep a read-only committed tracker (e.g., `this.isOpen`, `this.activeKey`, `this.term`) for three reasons verified directly in `toggle.js:84-87` and `tabs.js:126-149`:

1. Cancelable `before-*` event listeners observe the pre-transition state.
2. When `before.defaultPrevented` is `true`, reverting `el.setAttribute(DOM_SELECTOR, prev)` hits the `shouldBeOpen === instance.isOpen` guard and stops without re-entering a loop.
3. Coordinators can query `el.ashlarModal.isOpen` / `el.ashlarToggle.isOpen` as a read-only CQS property.

Do **not** create private mirrors for non-cancelable config attributes — use `defineAttrs`.

### Frozen Attributes (Constructor-Only Schema)

Attributes that physically cannot be re-applied after init (e.g., IndexedDB DB name or indexes in `data-store.js:660-668`, which require a `versionchange` transaction) use a `_markFrozen(el, attrName)` effect:

```javascript
function _markFrozen(el, attrName) {
	el.setAttribute('data-ashlar-data-store-frozen', attrName);
}
```

A co-located `*-dev.scss` rule displays a visual `dev-dom-error` affordance under `[data-ashlar-debug]`. **Never `console.warn` for frozen attributes** — it is a CSS-only dev affordance (`docs-mcp/doctrine/js-component-model.md`).

---

## 4. Microtask Render Batching (`createBatcher`)

From `components/core/reactive.js`:

```javascript
import { createBatcher, fill, dispatch } from '@livenetworks/ashlar/components/core/index.js';

function CounterPanel(dom) {
	this.dom = dom;
	this._destroyed = false;
	this.state = { count: 0, status: 'idle' };

	this.scheduleRender = createBatcher(
		() => {
			if (!this._destroyed) fill(this.dom, this.state);
		},
		() => {
			if (!this._destroyed) dispatch(this.dom, 'app-counter:rendered', { count: this.state.count });
		}
	);
}
```

### Coalescing & Mixed-Write Ordering

- Calling `scheduleRender()` sets `pending = true` and queues one `queueMicrotask`. Subsequent calls in the same synchronous block are no-ops.
- When the microtask executes, `pending` resets to `false`, `renderFn()` runs once against the final state, and `afterRender()` fires immediately afterward.
- **Mixed JS + attribute mutation order matters:** Calling `schedule()` *before* `setAttribute()` in the same synchronous block queues the batcher microtask ahead of the `MutationObserver` microtask, causing **two** renders. Always call `setAttribute()` *first* (or let the attribute's `effect` call `this.scheduleRender()`) to coalesce into **one** render.

### Runaway-Loop Diagnostics (`components/core/loop-watch.js`)

In development mode (`window.Ashlar.debug === true` or active debug sink — `hasDebugFlag()`), `core` tracks microtask rounds per `(element, attribute)` effect and per `renderFn`:

- Resets via `setTimeout(_clear, 0)` on the next browser macrotask.
- At **`LIMIT = 100`** consecutive rounds without yielding to a macrotask, logs one `warn()` identifying the likely self-writing effect or self-scheduling render.
- **Never halts or delays execution.** In production, `beginRound()` returns `null` after a single boolean check.

---

## 5. Dev-Time Attribute Validation

In dev mode (`window.Ashlar.debug === true`, or inside a `[data-ashlar-debug]` subtree excluding `<html>`), `validateAttrValue` checks both initial DOM values at `registerComponent` boot and subsequent mutations in `_handleAttrMutation`:

- Validates `boolean`, `enum`, `integer` (`min`/`max`), `float`, and `json`.
- Emits `[componentTag]`-prefixed warnings via `warn()` and safely falls back to `fallback`.
- Completely bypassed in production by `hasActiveDebug()` / `isDevMode(el)`.
