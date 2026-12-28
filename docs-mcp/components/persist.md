---
name: persist
classification: simple
status: stable
domain: frontend
summary: Registry-driven, no-instance component that restores and saves an owning component's state attribute to localStorage.
source: components/persist/src/persist.js
tags: [persist, localstorage, state, storage]
---

# 🟢 persist

> **Classification:** 🟢 Simple component (no instance, no `DOM_ATTRIBUTE` — a document-level sink)  
> Applied as a declarative decorator attribute (`data-ashlar-persist`) to an element owned by a persist-enabled component.
> On initialization, it reads stored state from `localStorage.getItem(storageKey)` and applies it via `el.setAttribute(attr, value)`.
> A `MutationObserver` watches the component's state attribute: whenever it changes, it synchronizes the new value back to
> `localStorage.setItem(storageKey, value)` with zero imperative JS API calls.

---

## 1. Core Behavior & Responsibility

`persist` restores and saves a single state attribute to `localStorage`
for the components that opt in, via a declarative `options.persist` block
each owning component passes to `registerComponent(...)` — not by hand-called
function invocations.

The JavaScript source is located at [persist.js](../../components/persist/src/persist.js).

**`data-ashlar-persist` only has an effect on an element owned by a component
that declares `options.persist` — currently `toggle`, `tabs`,
`sort`, `search`, `filter`, `table-resize`, `table-columns`. On any other element the attribute is a
silent no-op** — there is no bare, hand-wired usage; `persist` never
reads or writes an element that isn't already an instance of one of those
seven components.

Key responsibilities include:
- **Namespaced Key Generation (`_resolveKey`):** Formats key names using the
  pattern `ashlar:{id}:{attr}` (or `ashlar:{id}:{pathname}:{attr}` when
  `data-ashlar-persist-scope="page"` is present) to guarantee per-element and,
  optionally, per-page isolation.
- **Safe Storage Access (`_checkStorage`):** Performs availability checks
  before reading or writing to `localStorage`, gracefully no-opping in
  restricted environments (private browsing, disabled storage).
- **Restore-before-construct:** Writes the owning component's declared
  state attribute onto the element via `setAttribute`, synchronously,
  before that element's own component instance is constructed.
- **Hash-aware save gating:** Skips both restore and save entirely when the
  owning component reports an active URL hash for that element.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Autosave Engine:** Form draft saving is handled independently by [`autosave`](./autosave.md) using the `ashlar-autosave:` prefix. `persist` is for a single declared state attribute, not form draft buffers.
> - **IndexedDB Storage:** Domain data records and offline caches belong in IndexedDB via [`data-store`](./data-store.md).
> - **Composite/object values:** Persisted values are raw attribute strings only — no JSON serialization of composite shapes.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Any of the seven owning components opts in by adding `data-ashlar-persist` to the
element that already carries its own marker attribute:

```html
<!-- Uses element id as storage key (global) -->
<section id="sidebar" data-ashlar-toggle="close" data-ashlar-persist></section>

<!-- Explicit key override (global, no id needed) -->
<section data-ashlar-toggle="close" data-ashlar-persist="sidebar-section"></section>
```

### Variant 1: Page-Scoped Persistence

`data-ashlar-persist-scope="page"` is a second, independent attribute — it only
changes the key shape of an element that already has `data-ashlar-persist`.

```html
<ul data-ashlar-sort="orders-table" data-ashlar-sort-field="name"
    data-ashlar-persist="name-sort" data-ashlar-persist-scope="page">
  ...
</ul>
```

### Variant 2: Persistent Alert Banner

```html
<div id="promo-banner" data-ashlar-toggle="open" data-ashlar-persist>
  <span>Promo code active!</span>
  <button type="button" data-ashlar-toggle-for="promo-banner" data-ashlar-toggle-action="close">&times;</button>
</div>
```

There is no Programmatic JS API. `persistGet`/`persistSet`/`persistRemove`/
`persistClear` do not exist — the attribute is the sole contract.

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-persist` | Element owned by a persist-declaring component | Presence \| `String` (key) | Absent | Opt-in. Bare = use `el.id` as the storage key. `data-ashlar-persist="key"` = explicit key override. No effect on any other element. |
| `data-ashlar-persist-scope` | Same element as `data-ashlar-persist` | `"page"` | Absent (global) | Opt-in, independent attribute. Scopes the persisted key to the current URL pathname instead of the global default. |

### Events API

`persist` dispatches no events of its own. It writes the owning
component's own state attribute directly, which drives that component's
existing attribute-sync pipeline and event dispatch — see the owning
component's own doc (`toggle.md`, `tabs.md`, `sort.md`,
`search.md`, `filter.md`, `table-resize.md`, `table-columns.md`) for the resulting event sequence.

---

## 4. State & Persistence Concept

### Storage Key Format

Global by default:

```
ashlar:{id}:{attr}
```

Page-scoped, via `data-ashlar-persist-scope="page"`:

```
ashlar:{id}:{pathname}:{attr}
```

- **`ashlar:`** Global ashlar namespace prefix.
- **`{id}`:** The `data-ashlar-persist="key"` value if non-empty, else the
  element's own `id`.
- **`{pathname}`:** Normalized lowercase `location.pathname`, trailing
  slash stripped, falls back to `/`.
- **`{attr}`:** The owning component's declared `persist.attr` (e.g.
  `data-ashlar-toggle`, `data-ashlar-tabs-active`, `data-ashlar-sort-state`,
  `data-ashlar-search`, `data-ashlar-filter-values`, `data-ashlar-table-resize-widths`, `data-ashlar-table-columns-hidden`).

#### Example Key
`ashlar:name-sort:/admin/orders:data-ashlar-sort-state`

This orphans every key written under the previous
`ashlar:{component}:{pathname}:{id}` format — never read again, harmless
leftover localStorage.

### Hash wins

When the owning component's `persist.hashActive(el)` returns `true`,
`persist` skips both restore and save for that element — the URL hash is
authoritative, never double-written to both hash and `localStorage`.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- **Element Identification Required:** if an opted-in element has neither a
  `data-ashlar-persist` value nor an `id`, `persist` prints
  `[persist] Element requires id or data-ashlar-persist="key"` and skips
  persistence for that element.
- **Common Pitfall — Not owned by a persist-declaring component:** adding
  `data-ashlar-persist` to any element other than one of the seven owning
  components' host elements is a silent no-op — `persist` never inspects
  arbitrary elements.
- **Table column widths (`data-ashlar-table-resize-widths`):**
  - Stored value beats an authored `data-ashlar-table-resize-widths` (`persist` restores before the constructor).
  - A stored value with the wrong column count or a non-number is ignored by `table-resize` and is neither rewritten nor removed.
  - Stored widths are clamped to the current min/max only when applied (the attribute keeps the stored string until the next drag ends).
  - The table host needs an `id` or `data-ashlar-persist="key"`; without `data-ashlar-persist`, nothing is stored.
- **Table column visibility (`data-ashlar-table-columns-hidden`):**
  - A stored value beats an authored `data-ashlar-table-columns-hidden` (restore runs before the constructor).
  - A name in the stored list that matches no `data-ashlar-table-col` header is ignored by `table-columns`.
  - An empty list removes the attribute and the stored key.
  - The table host needs an `id` or `data-ashlar-persist="key"`; without `data-ashlar-persist`, nothing is stored. The same host can persist `data-ashlar-table-resize-widths` too: each attribute has its own key.
- **Common Pitfall — Storage Quota Exceeded:** the save handler silently
  catches `localStorage` write failures (quota, private mode), preventing
  application crashes.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant Boot as findElements (core)
    participant Sink as persist sink
    participant Storage as localStorage
    participant Owner as Owning component (e.g. sort)

    Boot->>Sink: _persistSink(el, selector)
    Sink->>Sink: look up registry.persist entry by selector
    Sink->>Storage: getItem(key)
    Storage-->>Sink: saved value
    Sink->>Boot: el.setAttribute(persist.attr, saved)
    Boot->>Owner: new ComponentClass(el)

    Owner->>Owner: state attribute changes later (user interaction)
    Owner-->>Sink: shared attribute observer delivers mutation
    Sink->>Storage: setItem(key, newValue)
```

---

## 7. Related Components

- [`core`](./core.md) — Exposes `setPersistSink`, the nullable sink
  `findElements` calls into.
- [`toggle`](./toggle.md) — Declares `persist: { attr: data-ashlar-toggle, hashActive: null }`.
- [`tabs`](./tabs.md) — Declares `persist` for `data-ashlar-tabs-active`, hash-gated.
- [`sort`](./sort.md) — Declares `persist` for `data-ashlar-sort-state`, hash-gated.
- [`search`](./search.md) — Declares `persist` for `data-ashlar-search`, hash-gated.
- [`filter`](./filter.md) — Declares `persist` for `data-ashlar-filter-values`, hash-gated.
- [`table-resize`](./table-resize.md) — Declares `persist: { attr: data-ashlar-table-resize-widths, hashActive: null }`.
- [`table-columns`](./table-columns.md) — Declares `persist: { attr: data-ashlar-table-columns-hidden, hashActive: null }`.
- [`autosave`](./autosave.md) — Independent form draft storage using `ashlar-autosave:` keys.
