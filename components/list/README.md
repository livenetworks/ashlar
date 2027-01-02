# list

> Applied to a list or grid container via `data-ashlar-list="name"`. In SSR mode, it coordinates direct DOM search,
> filter, and sort interactions on its child items. In data-driven mode (`data-ashlar-list-source="coordinator"`), it emits
> `ashlar-list:request-data` and listens for `ashlar-list:set-data` CustomEvents, clones `<template data-ashlar-template="name-row">`,
> updates both `{{ field }}` tokens and `fill()` bindings (`data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, `data-ashlar-class`), and mounts items into `[data-ashlar-list-body]` with optional virtual scroll windowing.

---

## 📦 Declarative Setup in HTML

### 1. Simple SSR List
For a server-rendered list where the backend outputs `<li>` elements directly:

```html
<search aria-label="Search documents">
    <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
    <input type="search" placeholder="Search..." data-ashlar-search-for="documents-list">
    <button type="button" data-ashlar-search-clear aria-label="Clear search">
        <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
    </button>
</search>

<ul id="documents-list" data-ashlar-list="documents" data-ashlar-search="">
    <li data-ashlar-item-id="1">Document A</li>
    <li data-ashlar-item-id="2">Document B</li>
</ul>
```

### 2. Data-Driven Grid List (with Virtual Scroll)
Opted-in by setting `data-ashlar-list-source` to the name of a `data-ashlar-data-coordinator` (or its child `data-ashlar-data-store` `id` when the coordinator's attribute value is empty). The search input targets the coordinator:

```html
<!-- Coordinator owns query state and routes between store and connector -->
<ul id="documents" data-ashlar-data-coordinator="documents" data-ashlar-search="" hidden>
    <li id="documents-store" data-ashlar-data-store></li>
</ul>

<search aria-label="Search documents">
    <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
    <input type="search" placeholder="Search..." data-ashlar-search-for="documents">
    <button type="button" data-ashlar-search-clear aria-label="Clear search">
        <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
    </button>
</search>

<section id="documents-grid" 
         data-ashlar-list="documents" 
         data-ashlar-list-source="documents" 
         data-ashlar-list-window="1000"
         data-ashlar-list-selectable>
    
    <!-- Items container -->
    <ul class="grid-layout" data-ashlar-list-body></ul>

    <!-- Row Template (Must contain an element with data-ashlar-item attribute) -->
    <template data-ashlar-template="documents-row">
        <li data-ashlar-item class="card-item">
            <header>
                <input type="checkbox" data-ashlar-item-select>
                <h3 data-ashlar-field="title"></h3>
            </header>
            <p>{{ description }}</p>
            <button type="button" data-ashlar-item-action="delete">Delete</button>
        </li>
    </template>

    <!-- Empty States -->
    <template data-ashlar-template="documents-empty">
        <div class="empty-state">No documents found.</div>
    </template>

    <template data-ashlar-template="documents-empty-filtered">
        <div class="empty-state">No matching documents found.</div>
    </template>
</section>
```

Rows are matched to records by `id`. A delivery (`set-data`, sort, search, window page, scroll) keeps the row of every record that is still shown and writes only the values that changed, so focus, typed text, listeners and component instances inside a row survive. `{{ field }}` text and attribute values, `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show` and `data-ashlar-class` all follow the record; a `null` value prints as an empty string. A record that loses a key gets a freshly built row.

---

When the list has no item template, it parses `record.html` as application markup. Supply this field only from a controlled renderer that escapes untrusted values and sanitizes any user-authored HTML. For ordinary records, bind structured fields through an item template. See [Fragment trust boundary](../../docs/architecture/security.md#5-ajax-fragment-trust-boundary).

## 🛠️ Attributes Reference

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-list` | Root wrapper | Component identifier. Target must carry a unique `id`. |
| `data-ashlar-list-source` | Root wrapper | Opt-in indicator for Data-Driven Mode (points to Store ID). |
| `data-ashlar-list-selectable` | Root wrapper | Enables checkbox-based item selections. |
| `data-ashlar-list-window="N"` | Root wrapper | Opt-in server-side sliding-window virtualization. `N` sets the resident-row cap (default 1000). Requires Data-Driven Mode. |
| `data-ashlar-list-window-page="N"` | Root wrapper | Chunk/page fetch size for windowed requests (default 200). |
| `data-ashlar-list-window-threshold="N"` | Root wrapper | Prefetch margin threshold in rows before reaching edge (default 25). |
| `data-ashlar-list-count="N"` | Root wrapper | Declares unfiltered grand total for windowed lists. |
| `data-ashlar-list-body` | Sub-element | Target container where items are rendered (falls back to root). |
| `data-ashlar-item` | Template element | Identifies an item root inside a template or hydrated markup. |
| `data-ashlar-item-id` | `[data-ashlar-item]` | Unique ID of the row item. |
| `data-ashlar-item-select` | `<input>` | Checkbox inside item template for row selection. |
| `data-ashlar-item-action="name"` | `<button>` | Item action button (dispatches `ashlar-list:item-action`). |
| `data-ashlar-list-select-all` | `<input>` | Selects every item that passes the current search and filter, including items outside the DOM; unchecking leaves filtered-out selections alone. Its `checked` and `indeterminate` states follow the filtered set. Hidden in windowed mode. |
| `data-ashlar-list-field="key"` | Sub-element | Maps element value (via `readValue()`) to record property for sorting/filtering. |
| `data-ashlar-list-total` | `<span>` | Target element to display total record count. |
| `data-ashlar-list-filtered` | `<span>` | Target element to display filtered count. |
| `data-ashlar-list-selected` | `<span>` | Target element to display active selection count. |
| `data-ashlar-list-empty` | `<template>` | Empty state template in SSR mode. |
| `data-ashlar-empty` | `<template>` | Generic empty state template in Data-Driven mode. |
| `data-ashlar-empty-when="initial\|search"` | Sub-element | Conditional empty state view inside `template[data-ashlar-empty]`. |

---

## ⚡ DOM Events

### Listened Events

* `ashlar-list:set-search` `{ query }`: Layer 1 command to set list search term.
* `ashlar-list:set-data` `{ data, total, filtered }`: Hydrates/renders the items in Data-Driven mode.
* `ashlar-list:set-loading` `{ loading: true|false }`: Toggles the loading dimming overlay class (`.ashlar-list--loading`).
* `ashlar-list:page-failed` `{ offset }`: Windowed mode — the coordinator reports the page fetch at `offset` failed.
* `ashlar-list:request-revalidate`: Windowed mode — asks the cache to revalidate the currently visible page after a local mutation.
* `ashlar-list:request-invalidate`: Windowed mode — invalidates window cache and resets to page 0.
* `ashlar-list:request-clear-filters`: Layer 1 command to clear search and active filters.
* `ashlar-list:request-clear-selection`: Layer 1 command to clear `selectedIds`, uncheck rendered items, update footer counters, and emit `ashlar-list:select` with `count: 0`.
* `ashlar-search:change` `{ term }`: Top-level search change. In Data-Driven mode, triggers query refetch via `_requestData()`. In SSR mode, filters in-memory records and updates DOM.
* `ashlar-filter:change` `{ key, values }`: SSR mode — filters in-memory records by field / data attributes.
* `ashlar-sort:change` `{ field, direction }`: In Data-Driven mode, sets `currentSort` and triggers query refetch via `_requestData()`. In SSR mode, sorts in-memory records and updates virtual scroll.

### Emitted Events

* `ashlar-list:request-data` `{ list, sort, filters, search }`: Requests data query from the Coordinator. When windowed, includes `{ offset, limit, queryGen }`.
* `ashlar-list:search` `{ list, query }`: Fired in Data-Driven mode when search term updates.
* `ashlar-list:ready` `{ total }`: Fired when initial markup parsing completes.
* `ashlar-list:rendered` `{ list, total, visible }`: Fired after items have been drawn to DOM.
* `ashlar-list:filter` `{ term, matched, total }`: Fired in SSR mode when search/filter narrows visible items.
* `ashlar-list:sorted` `{ field, direction, matched, total }`: Fired in SSR mode when items are sorted.
* `ashlar-list:item-click` `{ list, id, record }`: Fired when clicking item body (excluding buttons, anchors, inputs).
* `ashlar-list:item-action` `{ list, id, action, record }`: Fired when clicking `[data-ashlar-item-action]`.
* `ashlar-list:select` `{ list, selectedIds, count }`: Fired when selection updates.
* `ashlar-list:select-all` `{ list, selected: true|false }`: Fired when select-all triggers.
* `ashlar-list:empty` `{ term, total }`: Fired when the list becomes empty.
* `ashlar-list:clear-filters` `{ list }`: Fired in Data-Driven mode when filters are cleared.

---

## 🔧 Internals

Source: `components/list/src/list.js`.

### Spacer element matches container semantics

Virtual scroll needs top/bottom spacer elements to preserve scroll height without rendering off-screen rows. If `[data-ashlar-list-body]` is a `<ul>`/`<ol>`, spacers are `<li class="ashlar-list__spacer" aria-hidden="true">` to stay HTML5-valid and accessible; any other container gets `<div class="ashlar-list__spacer" aria-hidden="true">`.

### Scroll container

Any element may scroll the list: `[data-ashlar-list-body]`, the component itself, an ancestor, the page, or several of them one inside the other. They are found automatically and need no configuration; see [`createVirtualScroll`](../core/README.md#createvirtualscrollconfig). A list that gets its data inside a hidden panel is measured when the panel is shown.

`destroy()` of a server-rendered list above 200 items puts all items of the current filter and sort back.

### Slice / Windowed virtualization

When windowed virtualization is enabled (`data-ashlar-list-window`), `list` operates with slice rendering via `createWindowCache`. Only a sliding window of records is kept resident in the view. When the user scrolls, `list` renders placeholder items for records that are not yet loaded and dispatches `ashlar-list:request-data` with `{ offset, limit }` to fetch the missing slice from the coordinator.

### Row reuse

A template row carries its compiled `{{ }}` bindings (`_ashlarTokens`) and a copy of the record it last showed (`_ashlarSeen`). On every render of the data-driven plain, virtual and windowed paths `_itemsFor` indexes the rows in the body by `String(id)` of that copy (the n-th record with an id takes the n-th row that shows it; records without an id are matched by occurrence), compares the record with the copy and writes only what changed (`applyTokens` for `{{ }}`, `fill` for `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, `data-ashlar-class`). The comparison is with the copy, not with the previous object, so a record mutated in place and delivered again is still seen. A record that lost a key (a key the previous record had is gone or became `undefined`) gets a fresh row, because `fill` leaves a missing key alone. Selection (class and checkbox) is reconciled on every row in both directions. `_mount` then arranges the body with `reorderChildren` between the persistent spacers, so rows that stay in order are not touched and rows that move keep their focus where the browser has `Element.moveBefore`.

- **SSR & pre-delivery hybrid seed**: `_parseChildren()` keeps a direct reference to each authored DOM element (`entry.el`). Boot, search, filter, sort, virtual scrolling (`> 200`), and `destroy()` reuse `entry.el` via `reorderChildren` without re-parsing HTML, preserving focus, typed values, listeners, and nested components.
- **Data-driven `item.html` mode** (no row `<template>`): keyed via `htmlRecordKey(item, 'data-ashlar-item-id')` (`item.id`, root `data-ashlar-item-id`, or root `id`). Unaffected items (`el._ashlarHtml === item.html`) keep their exact DOM element across updates, reorders, inserts, deletes, and virtual/windowed scrolling. When a keyed item's `item.html` string changes, only that item is re-parsed; unkeyed `item.html` items keep visible elements while scrolling the same dataset and are replaced cleanly across distinct `set-data` payloads.
- **Generated-span fallback** (no `<template>`, no `item.html`): reuses keyed elements in place via `fill()` while the set of non-null property keys matches, rebuilding only items whose field shape changed.
- Duplicate ids: every record gets a row; when `isDevMode(tbody)` is true one `console.warn` per render names the keys.
- Two bindings on the same element and attribute (`{{ }}` and `data-ashlar-field`) are not defined.
- `destroy()` of a windowed list tears the window down (`_teardownWindow`): a batch queued before it neither renders nor dispatches `ashlar-list:rendered`, and the select-all checkbox it hid is shown again.

### `_parseChildren()`

Parses static children inside `[data-ashlar-list-body]` into `this._data` at mount (excluding existing spacers), extracting `searchText` and structured values via `readValue()` (`data-ashlar-value`), and measures the first child's height for `this._itemHeight`.
