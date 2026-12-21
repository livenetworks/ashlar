# Component Lifecycle & Cleanup Reference

> **Verified against:** `components/core/lifecycle.js`, `components/include/src/include.js`, `components/persist/src/persist.js`, `components/core/events.js`, and `components/router/src/router.js` (`v3.2.2`).

---

## 1. Registration & Boot Sequence (`registerComponent`)

`registerComponent(selector, attribute, ComponentFn, componentTag, options = {})` wires both the shared attribute observer and the shared `childList` lifecycle observer, attaches the constructor to `window.Ashlar[attribute]`, and schedules the initial DOM sweep:

```javascript
registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarExample, 'ashlar-example', {
	attributes: ATTRIBUTES,          // Typed schema + per-attr `effect` map
	// effects: { 'data-x': fn },    // Alternative if no `attributes` table
	// onAttrChange: fn,             // Catch-all (data-ashlar-* if no `attributes`)
	// extraAttributes: ['lang'],    // Native non-`data-*` attributes
	// onAttributeChange: fn,        // Handler for `extraAttributes` / legacy path
	// onInit: fn,                   // Called after sweep & on matching attr add
	// onSubtreeChange: fn,          // (host, mutation) for childList edits inside host
	// subtreeQuery: '[...]',        // Optional override for lifecycle selector
	// persist: { attr, hashActive } // Hooks into components/persist
});
```

### Boot Timing

1. If `document.readyState === 'loading'`, `boot()` waits for `DOMContentLoaded`.
2. Otherwise (`defer` / ES module / late script), `boot()` runs **synchronously** during `registerComponent()`.
3. If `pendingCount() > 0` (an active boot hold exists), `boot()` defers `constructor(document.body)` into `queueBoot(...)` until all holds release.
4. `constructor(domRoot)` calls `findElements(root, selector, attribute, ComponentFn)`, runs dev-mode `validateAttrValue` on every matching attribute if `hasActiveDebug()`, and invokes `onInit(root)`.

### `_initElement(el, entry)` Pre-Mount Hook Order

From `components/core/lifecycle.js:6-17`:

1. Guards against double-initialization: `if (!el[entry.attribute])`.
2. **Persistence restore before constructor:** If `window.Ashlar._persistSink` exists and `el.hasAttribute('data-ashlar-persist')`, calls `_persistSink(el, entry.selector)` so `localStorage` state is written to the host attribute **before** `new ComponentFn(el)` reads it.
3. Instantiates `el[entry.attribute] = new entry.ComponentFn(el)` inside a `try/catch` so one failing node never aborts the sweep for sibling components.

---

## 2. Boot Gate API (`include` & Async Template Loading)

From `components/core/lifecycle.js:47-86` and `components/include/src/include.js`:

| Function | Behavior |
| --- | --- |
| `holdInit()` | Increments `window.Ashlar._bootHolds`. |
| `releaseInit()` | Decrements `_bootHolds` (clamped at `0`). When it hits `0`, drains and executes `window.Ashlar._bootQueue` FIFO. |
| `pendingCount()` | Returns current `_bootHolds` count. |
| `queueBoot(fn)` | If `_bootHolds > 0`, enqueues `fn`; otherwise schedules `setTimeout(fn, 0)`. |

**Key rules:**
- `include` calls `holdInit()` **only after** verifying `this.url` is non-empty, tracks `this._held = true`, and releases the gate in all three terminal paths: `then` (loaded), `catch` (error), and `destroy()`.
- `include` deduplicates fetches in a module-level `_fetchCache = new Map()`, deletes the entry on error so a later host can retry, and parses fetched HTML via a throwaway `<template>` so `<tr>`/`<td>`/`<option>` nodes are preserved.
- Because `components/index.js` imports `include` before every other `registerComponent` caller, `include`'s sweep raises the gate before downstream components sweep.

---

## 3. Shared `childList` Lifecycle Observer

Ashlar installs **one** `MutationObserver` on `document.body` (`{ childList: true, subtree: true }`, stored internally at `window.Ashlar._lifecycleObserver`).

### Automatic Mount, Move Preservation & Unmount

- **Mount (`addedNodes`):** Every added element node (`nodeType === 1`) and its descendants (skipped when `!node.firstElementChild && !node.children.length`) are tested against every registered `entry.query`. Matching elements instantiate via `_initElement` and trigger `onInit(el)`.
- **`[contenteditable]` Fast Bailout (`lifecycle.js:311-317`):** `childList` mutations inside `contenteditable` elements are ignored entirely so rich-text typing never mounts or destroys components. Keep interactive Ashlar widgets outside editable surfaces (`editor` toolbars sit outside the editable body).
- **Subtree Hook (`onSubtreeChange`):** For each entry registering `onSubtreeChange`, `core` finds the nearest ancestor matching `entry.query` (or `mutation.target` itself) and invokes `entry.onSubtreeChange(host, mutation)`.
- **Same-Task Move Preservation:** On `removedNodes`, `core` checks `if (node.nodeType !== 1 || document.contains(node)) continue;` (and `_destroyItem` re-checks `if (!document.contains(item))`). Moving an initialized element to a new parent within the same synchronous task preserves its live JS instance without tearing down and re-initializing.
- **Automatic Unmount (`destroy()`):** When a node genuinely leaves the document, `_destroyItem` invokes `inst.destroy()` inside a `try/catch` and runs `delete item[entry.attribute]`.

### Bulk DOM Moves: `withoutLifecycle(fn)`

When performing synchronous bulk DOM reordering (sorting, `reorderChildren`, virtual scroll pool recycling), wrap the operation in `withoutLifecycle(fn)` (`lifecycle.js:408-436`):

1. Drains pending mutations via `obs.takeRecords()` and processes them first so no genuine mounts/unmounts are lost.
2. Disconnects `_lifecycleObserver`.
3. Runs synchronous `fn()` inside `try { ... } finally { obs.observe(document.body, { childList: true, subtree: true }); }`.

**Rule:** `fn` passed to `withoutLifecycle` must be strictly synchronous — never `async`.

### Bespoke Non-Instance Lifecycle: `observeLifecycle(entry)`

For services that cannot use `registerComponent` (e.g., `ui-coordinator` watching `[data-ashlar-modal]` nodes appear), call:

```javascript
const dispose = observeLifecycle({
	query: '[data-ashlar-modal]', // Required — missing query throws Error
	onInit: (el) => { /* ... */ },
	onSubtreeChange: (host, mutation) => { /* optional */ },
	onDestroy: (el) => { /* optional */ }
});
```

Registering the same `entry` object twice is a no-op returning the existing idempotent `dispose()` function (`WeakMap`-backed).

---

## 4. The Destroyed Component Invariant & `destroy()` Checklist

> **Test for complete teardown:** *Would this listener, timer, attribute, class, or DOM node exist if this component had never run?* If not, `destroy()` must remove it.

Every component with a `destroy()` method must guarantee:

1. **Idempotency Guard:** Start with `if (!this.dom[DOM_ATTRIBUTE]) return;` and set `this._destroyed = true`.
2. **Zero Post-Destroy Side Effects:** A destroyed component must never mutate DOM nodes, commit async results, or dispatch CustomEvents.
3. **Never Emit `:destroyed`:** Components do **not** dispatch `ashlar-{name}:destroyed`. If teardown notification is needed, the caller performing the teardown (e.g., `router` / coordinator) publishes it.
4. **Abort In-Flight Async Work:** Call `this._abortController.abort()` (or iterate `this._inflight.forEach(c => c.abort())` as in `api-connector.js:435-440`). Ignore `err.name === 'AbortError'` in `.catch()` handlers.
5. **Clear Timers & Observers:** Clear all `setTimeout`, `setInterval`, `requestAnimationFrame` handles, disconnect any internal child `MutationObserver` / `ResizeObserver` / `IntersectionObserver`, and destroy owned helpers (e.g., virtual scroll controllers, window caches).
6. **Detach All Event Listeners:** Remove every listener registered on `this.dom`, `this.dom.form`, `document`, and `window` (`hashchange`, `popstate`, `online`, `click`, `keydown`). For shared module-scope listeners, decrement the active `instances` `Set` and remove the listener when `instances.size === 0`.
7. **Remove Foreign Traces & Runtime Additions:**
   - Remove ARIA attributes placed on foreign triggers (e.g., `aria-expanded` on `[data-ashlar-toggle-for="..."]`).
   - Release shared `<body>` state only when no other open instance needs it (verified pattern in `modal.js:153-162`: checks for other `[data-ashlar-modal="open"]` before removing `ashlar-modal-open`).
   - Remove created DOM elements (e.g., empty-state clones in `table-coordinator.js:284-287`).
   - Restore SSR rows/hidden states if virtualized or modified (`restoreHidden`).
8. **Preserve Authored Host Attributes:** Do **not** delete or revert an authored attribute (like `data-ashlar-toggle="open"`) on teardown; stop managing it and leave its current value intact.
9. **Delete DOM Back-Reference:** Finish with `delete this.dom[DOM_ATTRIBUTE];` (and any alias such as `delete this.dom[DOM_ALIAS]`).

---

## 5. Async Generation Tracking (`_queryGen` & `staleDelivery`)

For data-consuming components (`table`, `list`, windowed views), aborting requests alone does not prevent stale custom/coordinator event deliveries. Maintain a monotonic integer `_queryGen` counter and gate incoming deliveries with `staleDelivery(view, detail)` (`components/core/events.js:129-137`):

```javascript
// Core implementation behavior:
// 1. detail?.queryGen == null -> false (untagged direct deliveries stay valid)
// 2. Non-safe integer or < 0 -> true (drop)
// 3. Windowed view -> true unless gen === view._cache.queryGen
// 4. Plain view -> true if gen < view._queryGen; otherwise advances view._queryGen = gen
```

Increment `this._queryGen++` whenever a query resets, invalidates, or switches modes (`data-ashlar-table-window`).

---

## 6. Router Outlet Teardown

During client-side navigation, `router.js:249-283` (`_teardownOutlet`) actively runs cleanup before calling `target.replaceChildren(...)`:

1. Scans `[target, ...target.querySelectorAll('*')]` and calls `el[key].destroy()` for every own property starting with `'ashlar'` that exposes a `.destroy()` function.
2. Closes any open shell-level `[data-ashlar-popover="open"]` whose `inst.trigger` was inside the outgoing outlet subtree.

*(Note: Custom project components using a non-`ashlar` property prefix are still destroyed by the shared `_lifecycleObserver` once `replaceChildren()` detaches their DOM nodes.)*
