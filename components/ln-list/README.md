# ln-list

> Applied to a list or grid container via `data-ln-list="name"`. In SSR mode, it coordinates direct DOM search,
> filter, and sort interactions on its child items. In data-driven mode (`data-ln-list-source="coordinator"`), it emits
> `ln-list:request-data` and listens for `ln-list:set-data` CustomEvents, clones `<template data-ln-template="name-row">`,
> updates both `{{ field }}` tokens and `fill()` bindings (`data-ln-field`, `data-ln-attr`, `data-ln-show`, `data-ln-class`), and mounts items into `[data-ln-list-body]` with optional virtual scroll windowing.

---

## 📦 Declarative Setup in HTML

### 1. Simple SSR List
For a server-rendered list where the backend outputs `<li>` elements directly:

```html
<search aria-label="Search documents">
    <svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-search"></use></svg>
    <input type="search" placeholder="Search..." data-ln-search-for="documents-list">
    <button type="button" data-ln-search-clear aria-label="Clear search">
        <svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-x"></use></svg>
    </button>
</search>

<ul id="documents-list" data-ln-list="documents" data-ln-search="">
    <li data-ln-item-id="1">Document A</li>
    <li data-ln-item-id="2">Document B</li>
</ul>
```

### 2. Data-Driven Grid List (with Virtual Scroll)
Opted-in by setting `data-ln-list-source` to the name of a `data-ln-data-coordinator` (or its child `data-ln-data-store` `id` when the coordinator's attribute value is empty). The search input targets the coordinator:

```html
<!-- Coordinator owns query state and routes between store and connector -->
<ul id="documents" data-ln-data-coordinator="documents" data-ln-search="" hidden>
    <li id="documents-store" data-ln-data-store></li>
</ul>

<search aria-label="Search documents">
    <svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-search"></use></svg>
    <input type="search" placeholder="Search..." data-ln-search-for="documents">
    <button type="button" data-ln-search-clear aria-label="Clear search">
        <svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-x"></use></svg>
    </button>
</search>

<section id="documents-grid" 
         data-ln-list="documents" 
         data-ln-list-source="documents" 
         data-ln-list-window="1000"
         data-ln-list-selectable>
    
    <!-- Items container -->
    <ul class="grid-layout" data-ln-list-body></ul>

    <!-- Row Template (Must contain an element with data-ln-item attribute) -->
    <template data-ln-template="documents-row">
        <li data-ln-item class="card-item">
            <header>
                <input type="checkbox" data-ln-item-select>
                <h3 data-ln-field="title"></h3>
            </header>
            <p>{{ description }}</p>
            <button type="button" data-ln-item-action="delete">Delete</button>
        </li>
    </template>

    <!-- Empty States -->
    <template data-ln-template="documents-empty">
        <div class="empty-state">No documents found.</div>
    </template>

    <template data-ln-template="documents-empty-filtered">
        <div class="empty-state">No matching documents found.</div>
    </template>
</section>
```

Rows are matched to records by `id`. A delivery (`set-data`, sort, search, window page, scroll) keeps the row of every record that is still shown and writes only the values that changed, so focus, typed text, listeners and component instances inside a row survive. `{{ field }}` text and attribute values, `data-ln-field`, `data-ln-attr`, `data-ln-show` and `data-ln-class` all follow the record; a `null` value prints as an empty string. A record that loses a key gets a freshly built row.

---

## 🛠️ Attributes Reference

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ln-list` | Root wrapper | Component identifier. Target must carry a unique `id`. |
| `data-ln-list-source` | Root wrapper | Opt-in indicator for Data-Driven Mode (points to Store ID). |
| `data-ln-list-selectable` | Root wrapper | Enables checkbox-based item selections. |
| `data-ln-list-window="N"` | Root wrapper | Opt-in server-side sliding-window virtualization. `N` sets the resident-row cap (default 1000). Requires Data-Driven Mode. |
| `data-ln-list-window-page="N"` | Root wrapper | Chunk/page fetch size for windowed requests (default 200). |
| `data-ln-list-window-threshold="N"` | Root wrapper | Prefetch margin threshold in rows before reaching edge (default 25). |
| `data-ln-list-count="N"` | Root wrapper | Declares unfiltered grand total for windowed lists. |
| `data-ln-list-body` | Sub-element | Target container where items are rendered (falls back to root). |
| `data-ln-item` | Template element | Identifies an item root inside a template or hydrated markup. |
| `data-ln-item-id` | `[data-ln-item]` | Unique ID of the row item. |
| `data-ln-item-select` | `<input>` | Checkbox inside item template for row selection. |
| `data-ln-item-action="name"` | `<button>` | Item action button (dispatches `ln-list:item-action`). |
| `data-ln-list-select-all` | `<input>` | Global select-all checkbox for list items. |
| `data-ln-list-field="key"` | Sub-element | Maps element value (via `readValue()`) to record property for sorting/filtering. |
| `data-ln-list-total` | `<span>` | Target element to display total record count. |
| `data-ln-list-filtered` | `<span>` | Target element to display filtered count. |
| `data-ln-list-selected` | `<span>` | Target element to display active selection count. |
| `data-ln-list-empty` | `<template>` | Empty state template in SSR mode. |
| `data-ln-empty` | `<template>` | Generic empty state template in Data-Driven mode. |
| `data-ln-empty-when="initial\|search"` | Sub-element | Conditional empty state view inside `template[data-ln-empty]`. |

---

## ⚡ DOM Events

### Listened Events

* `ln-list:set-search` `{ query }`: Layer 1 command to set list search term.
* `ln-list:set-data` `{ data, total, filtered }`: Hydrates/renders the items in Data-Driven mode.
* `ln-list:set-loading` `{ loading: true|false }`: Toggles the loading dimming overlay class (`.ln-list--loading`).
* `ln-list:page-failed` `{ offset }`: Windowed mode — the coordinator reports the page fetch at `offset` failed.
* `ln-list:request-revalidate`: Windowed mode — asks the cache to revalidate the currently visible page after a local mutation.
* `ln-list:request-invalidate`: Windowed mode — invalidates window cache and resets to page 0.
* `ln-list:request-clear-filters`: Layer 1 command to clear search and active filters.
* `ln-list:request-clear-selection`: Layer 1 command to clear `selectedIds`, uncheck rendered items, update footer counters, and emit `ln-list:select` with `count: 0`.
* `ln-search:change` `{ term }`: Top-level search change. In Data-Driven mode, triggers query refetch via `_requestData()`. In SSR mode, filters in-memory records and updates DOM.
* `ln-filter:change` `{ key, values }`: SSR mode — filters in-memory records by field / data attributes.
* `ln-sort:change` `{ field, direction }`: In Data-Driven mode, sets `currentSort` and triggers query refetch via `_requestData()`. In SSR mode, sorts in-memory records and updates virtual scroll.

### Emitted Events

* `ln-list:request-data` `{ list, sort, filters, search }`: Requests data query from the Coordinator. When windowed, includes `{ offset, limit, queryGen }`.
* `ln-list:search` `{ list, query }`: Fired in Data-Driven mode when search term updates.
* `ln-list:ready` `{ total }`: Fired when initial markup parsing completes.
* `ln-list:rendered` `{ list, total, visible }`: Fired after items have been drawn to DOM.
* `ln-list:filter` `{ term, matched, total }`: Fired in SSR mode when search/filter narrows visible items.
* `ln-list:sorted` `{ field, direction, matched, total }`: Fired in SSR mode when items are sorted.
* `ln-list:item-click` `{ list, id, record }`: Fired when clicking item body (excluding buttons, anchors, inputs).
* `ln-list:item-action` `{ list, id, action, record }`: Fired when clicking `[data-ln-item-action]`.
* `ln-list:select` `{ list, selectedIds, count }`: Fired when selection updates.
* `ln-list:select-all` `{ list, selected: true|false }`: Fired when select-all triggers.
* `ln-list:empty` `{ term, total }`: Fired when the list becomes empty.
* `ln-list:clear-filters` `{ list }`: Fired in Data-Driven mode when filters are cleared.

---

## 🔧 Internals

Source: `components/ln-list/src/ln-list.js`.

### Spacer element matches container semantics

Virtual scroll needs top/bottom spacer elements to preserve scroll height without rendering off-screen rows. If `[data-ln-list-body]` is a `<ul>`/`<ol>`, spacers are `<li class="ln-list__spacer" aria-hidden="true">` to stay HTML5-valid and accessible; any other container gets `<div class="ln-list__spacer" aria-hidden="true">`.

### Scroll container

Any element may scroll the list: `[data-ln-list-body]`, the component itself, an ancestor, the page, or several of them one inside the other. They are found automatically and need no configuration; see [`createVirtualScroll`](../ln-core/README.md#createvirtualscrollconfig). A list that gets its data inside a hidden panel is measured when the panel is shown.

`destroy()` of a server-rendered list above 200 items puts all items of the current filter and sort back.

### Slice / Windowed virtualization

When windowed virtualization is enabled (`data-ln-list-window`), `ln-list` operates with slice rendering via `createWindowCache`. Only a sliding window of records is kept resident in the view. When the user scrolls, `ln-list` renders placeholder items for records that are not yet loaded and dispatches `ln-list:request-data` with `{ offset, limit }` to fetch the missing slice from the coordinator.

### Row reuse

A template row carries its compiled `{{ }}` bindings (`_lnTokens`) and a copy of the record it last showed (`_lnSeen`). On every render of the data-driven plain, virtual and windowed paths `_itemsFor` indexes the rows in the body by `String(id)` of that copy (the n-th record with an id takes the n-th row that shows it; records without an id are matched by occurrence), compares the record with the copy and writes only what changed (`applyTokens` for `{{ }}`, `fill` for `data-ln-field`, `data-ln-attr`, `data-ln-show`, `data-ln-class`). The comparison is with the copy, not with the previous object, so a record mutated in place and delivered again is still seen. A record that lost a key (a key the previous record had is gone or became `undefined`) gets a fresh row, because `fill` leaves a missing key alone. Selection (class and checkbox) is reconciled on every row in both directions. `_mount` then arranges the body with `reorderChildren` between the persistent spacers, so rows that stay in order are not touched and rows that move keep their focus where the browser has `Element.moveBefore`.

- **SSR & pre-delivery hybrid seed**: `_parseChildren()` keeps a direct reference to each authored DOM element (`entry.el`). Boot, search, filter, sort, virtual scrolling (`> 200`), and `destroy()` reuse `entry.el` via `reorderChildren` without re-parsing HTML, preserving focus, typed values, listeners, and nested components.
- **Data-driven `item.html` mode** (no row `<template>`): keyed via `htmlRecordKey(item, 'data-ln-item-id')` (`item.id`, root `data-ln-item-id`, or root `id`). Unaffected items (`el._lnHtml === item.html`) keep their exact DOM element across updates, reorders, inserts, deletes, and virtual/windowed scrolling. When a keyed item's `item.html` string changes, only that item is re-parsed; unkeyed `item.html` items keep visible elements while scrolling the same dataset and are replaced cleanly across distinct `set-data` payloads.
- **Generated-span fallback** (no `<template>`, no `item.html`): reuses keyed elements in place via `fill()` while the set of non-null property keys matches, rebuilding only items whose field shape changed.
- Duplicate ids: every record gets a row; when `isDevMode(tbody)` is true one `console.warn` per render names the keys.
- Two bindings on the same element and attribute (`{{ }}` and `data-ln-field`) are not defined.
- `destroy()` of a windowed list tears the window down (`_teardownWindow`): a batch queued before it neither renders nor dispatches `ln-list:rendered`, and the select-all checkbox it hid is shown again.

### `_parseChildren()`

Parses static children inside `[data-ln-list-body]` into `this._data` at mount (excluding existing spacers), extracting `searchText` and structured values via `readValue()` (`data-ln-value`), and measures the first child's height for `this._itemHeight`.
