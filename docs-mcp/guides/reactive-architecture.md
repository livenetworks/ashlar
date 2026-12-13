---
name: reactive-architecture
classification: guide
status: stable
domain: frontend
summary: Comprehensive guide to Ashlar's DOM-first reactive architecture - attribute observation, explicit JS state scheduling, createBatcher, shared data, keyed list reuse, benchmarks, and limitations.
source: components/ln-core/index.js, components/ln-core/lifecycle.js, components/ln-core/reactive.js, components/ln-core/template.js, docs/reactive.md
tags: [reactive, dom-first, state, batching, renderList, fill, store, coordinator, performance]
---

# ⚡ Reactive Architecture Guide

## Summary

This guide defines Ashlar's DOM-first reactive model for developers and AI coding agents. It explains how attribute observation, explicit JavaScript state scheduling (`createBatcher`), local-first shared data (`ln-data-store` + `ln-data-coordinator`), custom coordinators, lifecycle management, and keyed DOM reconciliation (`fill`, `renderList`, `ln-list`, `ln-table`) work together without a Virtual DOM, `Proxy` engine, or automatic JavaScript dependency tracker.

---

## 1. Reactive Architecture

Ashlar separates reactivity into four explicit, standards-based mechanisms:

| Mechanism | Source of Truth | Change Detection | Update Timing |
|---|---|---|---|
| **Attribute State** | Host DOM attribute (`data-ln-*` or declared `data-{project}-*`) | Automatic — single shared `MutationObserver` on `document.body` | Observer microtask (or next `createBatcher` microtask) |
| **JavaScript State** | Instance properties (`this.state`, `this.tasks`) | None — mutating JS fields triggers nothing | Explicit `this.schedule()` call via [`createBatcher`](../components/ln-reactive.md) (`queueMicrotask`) |
| **Shared Data** | [`ln-data-store`](../components/ln-data-store.md) (IndexedDB) | Store events coalesced by [`ln-data-coordinator`](../components/ln-data-coordinator.md) over `store.settled` | Once per settled block of store writes |
| **Lifecycle** | Presence in `document.body` | Automatic — single shared `childList` `MutationObserver` on `document.body` | Observer microtask (`new ComponentFn(el)` / `inst.destroy()`) |

There is **no** `Proxy` state wrapper, signal primitive, automatic JavaScript dependency tracker, or Virtual DOM in Ashlar.

### Public vs. Internal `ln-core` APIs

Custom code reaches [`ln-core`](../components/ln-core.md) by one of two supported routes (never load both on the same page):
1. **Bundled ES Module:** `import { ... } from '@livenetworks/ashlar/components/ln-core/index.js'`
2. **Script-Tag / IIFE Bundle (`dist/ashlar.iife.js`):** `const { ... } = window.lnCore`

- **Public on both `ln-core/index.js` and `window.lnCore`:** `registerComponent`, `defineAttrs`, `attrSpec`, `attrStr`, `attrInt`, `attrFloat`, `attrBool`, `attrEnum`, `attrList`, `attrJson`, `createBatcher`, `dispatch`, `fill`, `lnFill`, `fillTemplate`, `renderList`, `serializeForm`, `populateForm`, `coerceBool`, `resolveFormMethod`, `hash*` / `query*` codecs, `registerDataMapper`, `getDataMapper`, `registerLocaleFallback`, `getLocaleFallback`, `observeLifecycle`, `withoutLifecycle`, `uuid`.
- **Public ES Module exports only (not on `window.lnCore`):** `dispatchCancelable`, `cloneTemplate`, `cloneTemplateScoped`, `buildDict`, `getLocale`, `readValue`, `isVisible`. (On script-tag pages, clone templates via `tmpl.content.cloneNode(true)`.)
- **Library-Internal exports (not for application code):** `observeAttributes`, `compileTokens`, `applyTokens`, `createKeyPool`, `htmlRecordKey`, `reorderChildren`, `warnDuplicateKeys`, `createVirtualScroll`, `calculateVirtualWindow`, `keepScrollPosition`, `createWindowCache`, `requestData`.
- **Private runtime fields (`window.lnCore._*`):** `_attrRegistry`, `_lifecycleRegistry`, `_lifecycleObserver`, `_subtreeRegistry`, `_debugSink`, `_persistSink`, `_bootHolds`, `_bootQueue` — internal engine mechanics; never access directly.

---

## 2. DOM-First State

State is partitioned into three tiers:
1. **Public Control State → DOM Attributes:** Modes, active IDs, open/closed flags, search terms, filters, and error markers live on HTML attributes. Use `defineAttrs(this, dom, attrSpec(ATTRIBUTES))` to expose live getters that read `getAttribute()` on every access with zero stale copies.
2. **Application Data → [`ln-data-store`](../components/ln-data-store.md):** Domain collections, secondary indexes, and sync queues live in IndexedDB.
3. **Operational Mechanics → JS Memory:** `AbortController`, `queryGen`, timers, `createBatcher` schedulers, and transient render arrays stay on the component instance.

---

## 3. Attribute Observation

One shared attribute `MutationObserver` on `document.body` dispatches all attribute reactions. Never instantiate a private `MutationObserver` for attributes on a component's own host element.

- **Declared `data-*` attributes (any prefix):** An `effect` declared in `registerComponent`'s `attributes` table runs for its exact `data-*` name (`data-ln-*`, `data-app-*`, `data-acme-*`) after an echo check (`oldValue === el.getAttribute(name)` skips no-ops). Undeclared `data-app-*` attributes run nothing.
- **Unscoped `onAttrChange`:** Without an `attributes` table, `onAttrChange` receives `data-ln-*` names only.
- **Native attributes (`datetime`, `lang`, `open`, `href`):** Listed in `extraAttributes` and handled via `onAttributeChange` (see [`ln-time`](../components/ln-time.md)).

---

## 4. Explicit JavaScript State Updates

Assigning `this.state.count++` or `this.items.push(row)` is a raw JavaScript mutation (~22 ns) that triggers no observers. Whenever local JavaScript state changes must update the DOM, the component explicitly calls its `schedule()` function from `createBatcher`.

---

## 5. Render Batching

[`createBatcher(renderFn, afterRender)`](../components/ln-reactive.md) coalesces any number of synchronous `schedule()` calls into one `queueMicrotask` flush, running `renderFn()` once and `afterRender()` immediately afterwards.

- Pair attribute `effect` callbacks with `schedule()` so multiple synchronous attribute mutations also coalesce into a single render.
- **Loop diagnostics (dev-only):** When `window.lnDebug === true` or [`ln-debug`](../components/ln-debug.md) is active on `[data-ln-debug]`, 100 consecutive rounds of a self-scheduling render or self-writing effect without a browser macrotask emit one `console.warn` naming the function or `(element, attribute)`. Execution is never stopped.

---

## 6. Shared Data

Independent components never import or reference siblings. Multiple writers can update different fields of the same record concurrently because `ln-data-store` merges partial `request-update` payloads on a serialized IndexedDB transaction chain before notifying consumers.

---

## 7. Data Store and Coordinator

- **Inline JSON Seed Consistency:** When [`ln-data-store`](../components/ln-data-store.md) starts with `<script type="application/json">`, `store.ready` resolves immediately and all four read methods (`getAll`, `count`, `getById`, `aggregate`) read the seed consistently until IndexedDB storage completes, after which the seed is dropped and IndexedDB answers all reads. Every write path awaits pending seed persistence first.
- **Batched Write Delivery (`store.settled`):** `ln-data-store` exposes a non-rejecting `store.settled` promise that resolves once all currently queued writes finish. [`ln-data-coordinator`](../components/ln-data-coordinator.md) awaits `store.settled` on the first `created` / `updated` / `deleted` event so 10 or 100 synchronous writes trigger **one** refresh per view.
- **Unnamed Coordinator Fallback:** A bare `data-ln-data-coordinator` without a name falls back to the `id` of its `[data-ln-data-store]` child.

---

## 8. Building a Custom Coordinator

Build a Layer 2 custom coordinator when orchestrating domain workflows across independent child views (selection mirroring, multi-writer field routing, activity logs, conditional form prefill, error alerts):
- Scope all listeners and queries to `this.dom` (`e.target.closest('[data-acme-coord]') === this.dom`).
- Follow Command & Query Separation: query `store.getById` / `store.getAll` directly, but dispatch `ln-data-coordinator:request-*` for mutations.
- Let child consumers self-announce via bubbling `*:request-data` events on mount and deliver payloads via `*:set-*` events.

Full 11-step tutorial: [Building a Custom Coordinator](./custom-coordinator.md).

---

## 9. Custom Coordinator Complete Example

See [Building a Custom Coordinator §4](./custom-coordinator.md) and the [Reactive Workspace Pattern](../patterns/reactive-workspace.md) for the complete executable markup, `ln-task-coordinator.js`, `ln-task-details.js`, and `ln-task-statistics.js` from `demo/reactive-showcase/`.

---

## 10. Lifecycle and Cleanup

The shared `childList` lifecycle observer auto-mounts registered components on insertion, preserves instances moved within the same synchronous task (`document.contains(node)`), and invokes `inst.destroy()` on removal.

Every `destroy()` implementation must:
1. Abort any `AbortController`, clear timers, tear down virtual/windowed controllers, and mark the instance destroyed / delete `this.dom[KEY]`.
2. Remove all listeners and runtime-added host/foreign attributes, restoring SSR rows if virtualized.
3. Never mutate the DOM or dispatch events after `destroy()`.

---

## 11. Rendering and Keyed Lists

- **[`fill(root, data)`](../components/ln-fill.md):** Diff-checked writes for `data-ln-field`, `data-ln-attr`, `data-ln-show`, and `data-ln-class`. `undefined` and missing keys are skipped; `null` clears (`textContent = ''`, `removeAttribute`, `.value = ''`); `''` writes empty string. `data-ln-attr="value:prop"` syncs `.value`. Skips nested `[data-ln-fillable]` and `[data-ln-render-key]` subtrees.
- **`renderList(container, items, tpl, keyFn, fillFn, tag)`:** Matches rows via a `Map` on `data-ln-render-key` (safe for `"constructor"`, `"__proto__"`, numbers), reuses existing DOM nodes in place (preserving focus, caret, typed text, listeners, and child components), moves only out-of-order rows via `reorderChildren` (LIS + `Element.moveBefore` where available), renders all duplicate-key items while warning in dev mode, and leaves the container untouched if `keyFn` or `fillFn` throws.
- **[`ln-list`](../components/ln-list.md) & [`ln-table`](../components/ln-table.md):** Reconcile rows in place by record `id` across plain, SSR (`entry.el` retention without HTML re-parsing), `data[i].html` (`htmlRecordKey` reuse for unchanged `html`), shared virtual-scroll (`> 200` rows), and windowed (`data-ln-list-window` / `data-ln-table-window`) modes. `ln-table` template rows use `{{ field }}`, `data-ln-table-cell-attr`, or `<th data-ln-table-col>` (never `fill()`); `ln-list` rows support both `{{ field }}` and `fill()`.
- **Template Cache:** `cloneTemplate` caches via `Map` + `WeakRef` and re-queries automatically if a `<template>` is replaced or disconnected.

---

## 12. Performance Considerations

Measured medians in Chrome 158 (Intel i5-1250P, 5 rounds; full report in `benchmarks/reactivity/results/RESULTS.md`):
- **Raw JS mutation:** ~22.5 ns per assignment (coalesced flush 0.27 ms).
- **10,000 live DOM rows (`renderList`, non-windowed):** Updating 1 row takes **58.6 ms script / 67.9 ms total** with 1 text write and focus preserved (down from 824 ms total before keyed in-place reuse); swapping 2 rows takes **37.8 ms script / 47.3 ms total** (2 moves); replacing all 10,000 where 1 differs takes **31.8 ms script / 40.9 ms total**.
- **Virtual/windowed `ln-list` (~82 resident DOM rows — separate topology):** At 10,000 records, initial creation takes **8.03 ms script / 13.9 ms total**, and updating 1 row takes **0.62 ms script / 0.63 ms total**. Use `ln-list` / `ln-table` (automatic virtual scroll > 200 rows) or `data-ln-*-window` for large datasets.

---

## 13. Known Limitations

- **No implicit JS reactivity or memoised computed values:** Always call `schedule()` after mutating JS fields; derived functions re-run on each render pass.
- **`fill()` checks all bindings in scope:** `O(bindings)` comparisons to achieve `O(changed)` DOM writes; scope `fill()` to the smallest container.
- **`undefined` skips, `null` clears:** Pass `null` or `''` (never `undefined`) to clear a `fill()` field.
- **Sync ordering:** Calling `schedule()` before `setAttribute()` in one sync block runs two renders; call `setAttribute()` first (or schedule from the attribute's `effect`) for one render.
- **Loop diagnostics warn only:** Dev mode warns once at 100 rounds without stopping the loop.
- **`[contenteditable]` ignored by lifecycle observer:** Components are intentionally not mounted or destroyed inside editable rich-text bodies.
- **Data coordinator query read:** Parse `data-ln-data-coordinator-search` and `data-ln-data-coordinator-filters` (`URLSearchParams`) when a custom coordinator needs the active filter query.
- **`data[i].html` opaque markup boundary:** Keyed `data[i].html` rows (`record.id` or root `data-ln-*-id` / `id`) preserve unaffected DOM elements, but a row whose `record.html` string changed is re-parsed as a unit, and unkeyed `data[i].html` rows are replaced across distinct `set-data` payloads. Prefer `<template>` bindings for in-place intra-row updates.

---

## Related Documents

- [Building a Custom Coordinator](./custom-coordinator.md)
- [Coordinator Authoring Guide](./coordinator-authoring.md)
- [Component Authoring Guide](./component-authoring.md)
- [Reactive Workspace Pattern](../patterns/reactive-workspace.md)
- [JS Component Model Doctrine](../doctrine/js-component-model.md)
- [Data Flow Doctrine](../doctrine/data-flow.md)
- [`ln-core`](../components/ln-core.md)
- [`ln-reactive`](../components/ln-reactive.md)
- [`ln-fill`](../components/ln-fill.md)
- [`ln-data-store`](../components/ln-data-store.md)
- [`ln-data-coordinator`](../components/ln-data-coordinator.md)
