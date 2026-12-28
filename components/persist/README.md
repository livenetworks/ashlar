# persist

> Applied as a declarative decorator attribute (`data-ashlar-persist`) to an element owned by a persist-enabled component.
> On initialization, it reads stored state from `localStorage.getItem(storageKey)` and applies it via `el.setAttribute(attr, value)`.
> A `MutationObserver` watches the component's state attribute: whenever it changes, it synchronizes the new value back to
> `localStorage.setItem(storageKey, value)` with zero imperative JS API calls.

`data-ashlar-persist` only has an effect on an element owned by a component that
declares `options.persist` — currently `toggle`, `tabs`, `sort`,
`search`, `filter`, `table-resize`, `table-columns`. On any other element the attribute is a silent
no-op.

---

## 🧭 Philosophy

Persistence used to be five components hand-calling `persistGet`/`persistSet`
from `core/persist.js` inside their own constructors and attribute-sync
handlers — coupling every persistence-aware component to that module's exact
function signatures and JSON-value shape. `persist` inverts this: each
owning component declares a `persist: { attr, hashActive }` block when it
calls `registerComponent(...)`, and `persist` does the restoring and
saving from the outside, through the same shared `findElements` funnel every
component instance is already constructed through. No owning component
imports anything from `persist`, and `persist` never imports any
owning component.

---

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-persist` | Any element owned by a persist-declaring component | Opt-in. Bare = use `el.id` as the storage key. `data-ashlar-persist="key"` = explicit key override. |
| `data-ashlar-persist-scope` | Same as `data-ashlar-persist` | Opt-in, independent attribute. `"page"` scopes the stored key to the current URL pathname. Absent = global (same key on every page). |

There is no Programmatic JS API — `persistGet`/`persistSet`/`persistRemove`/
`persistClear` do not exist. The attribute is the sole contract.

### Storage key format

Global by default:

```
ashlar:{id}:{attr}
```

Page-scoped, via `data-ashlar-persist-scope="page"`:

```
ashlar:{id}:{pagePath}:{attr}
```

- `id` — the `data-ashlar-persist="key"` value if non-empty, else `el.id`. Missing
  both → `console.warn('[persist] Element requires id or data-ashlar-persist="key"', el)`, persistence skipped.
- `attr` — the owning component's declared `persist.attr` (e.g.
  `data-ashlar-toggle`, `data-ashlar-tabs-active`, `data-ashlar-sort-state`,
  `data-ashlar-search`, `data-ashlar-filter-values`, `data-ashlar-table-resize-widths`, `data-ashlar-table-columns-hidden`).
- `pagePath` — `location.pathname`, lowercase, trailing slash stripped, or
  `/` for root.

This orphans every key written under the previous
`ashlar:{component}:{pathname}:{id}` format — harmless leftover localStorage,
never read again.

Persisted values are raw attribute strings — no `JSON.stringify`/`parse`.
The restore/save unit is always "one DOM attribute's string value," not the
old composite objects (`{field,column,direction,targetId}` for sort,
`{key,values}` for filter).

### Hash wins

When the owning component's `persist.hashActive(el)` returns `true`,
`persist` skips both restore and save for that element entirely — the URL
hash is authoritative, never double-written to both hash and `localStorage`.
This is a behaviour change for `search`/`filter`, which previously
wrote both; `tabs` was already fully hash-gated on save, `sort` only on
restore.

---

## ⚠️ Common Pitfalls

- **Persisting without a stable key.** `data-ashlar-persist` with no value falls
  back to `el.id`; an element with neither silently skips persistence
  (`console.warn`s once).
- **Expecting `data-ashlar-persist-scope="page"` alone to persist anything.**
  It only changes the key shape of an element that already has
  `data-ashlar-persist` — it's not a standalone opt-in.
- **Expecting a composite persisted value.** Every owner persists exactly one
  attribute's string value now, not an object.

### Table column widths (`data-ashlar-table-resize-widths`)

- A stored value beats an authored `data-ashlar-table-resize-widths` (restore runs before the constructor).
- A stored value with the wrong column count or a non-number is ignored by `table-resize` and is neither rewritten nor removed.
- Stored widths are clamped to the current min/max only when applied (the attribute keeps the stored string until the next drag ends).
- The table host needs an `id` or `data-ashlar-persist="key"`; without `data-ashlar-persist`, nothing is stored.

### Table column visibility (`data-ashlar-table-columns-hidden`)

- A stored value beats an authored `data-ashlar-table-columns-hidden` (restore runs before the constructor).
- A name in the stored list that matches no `data-ashlar-table-col` header is ignored by `table-columns`.
- An empty list removes the attribute and the stored key.
- The table host needs an `id` or `data-ashlar-persist="key"`; without `data-ashlar-persist`, nothing is stored. The same host can persist `data-ashlar-table-resize-widths` too: each attribute has its own key.

---

## 🔧 Internals

Source: `components/persist/src/persist.js`. No `DOM_SELECTOR`,
`DOM_ATTRIBUTE`, or instance — registry-driven, sink-filling module.
Structurally closest existing precedent: `components/debug/src/gate.js`
(nullable sink, single module-level idempotency guard, no instance).

### The sink

`core` exposes a nullable `setPersistSink(sink)`, mirroring
`setDebugSink` exactly. `findElements` — the single funnel every component
instance in the library is constructed through (boot sweep, each
component's own `childList` observer, and the shared observer's legacy
upgrade path) — calls `window.Ashlar._persistSink(el, selector)` for any
element carrying `data-ashlar-persist`, immediately before constructing that
element's owning component instance. `persist` fills the slot with
`_persistSink`, which looks up the matching entry in `registry.persist`
(populated by `registerComponent`'s `persist:` option) by `selector`, and —
unless `persist.hashActive(el)` is true — writes the stored value onto `el`
with `setAttribute`, synchronously, before the owner's constructor runs.

### Ordering — no boot gate

`_registerAttrEntry(...)` always runs before that same component's own
`boot()` — see `core`'s `registerComponent`. So by the time any
owner's `findElements` call reaches the sink, that owner's own `persist:`
declaration is already in `registry.persist`, regardless of what order the
other four owners import in. `persist` only needs to precede the *first*
owner's import so `setPersistSink(...)` has already run — a plain
import-order invariant (`components/index.js` imports `persist` before
`tabs`, the earliest of the five owners), not a gate on anything else's
boot timing.

### Path 3 — elements inserted after initial boot

A node inserted later by `include`, `router`, or an `ashlar-table` render
hits the same owning component's `childList` observer, which calls the same
`findElements`, which runs the same sink check. Restores correctly for
free — no separate mechanism, no gap.

### Save-path wiring

Wired lazily, the first time the sink is invoked for a given `persist.attr`
— not at `persist`'s own module evaluation, since no owner has
registered yet at that point. `observeAttributes([persist.attr], ...)` is
called once per `persist.attr`, guarded by a module-level `_wiredAttrs` Set.
The save handler re-derives the key, checks `hashActive`, and writes or
removes the `localStorage` entry on every subsequent mutation of that
attribute.

### Destroy

None — no per-element instance to tear down. This module installs a
document-level sink for the life of the page, same category as `debug`'s
gate.
