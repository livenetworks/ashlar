---
name: list
classification: simple
status: stable
domain: frontend
summary: A high-performance presenter component for rendering lists, cards, or grids with virtual scrolling, client-side sorting, filtering, searching, and selection.
source: components/list/src/list.js
tags: [lists, cards, virtual-scrolling, sorting, selection]
---

# 📋 list

> **Classification:** 🟢 Simple component / Presenter (Layer 1 - Presenter Component)  
> Applied to a list or grid container via `data-ashlar-list="name"`. In SSR mode, it coordinates direct DOM search,
> filter, and sort interactions on its child items. In data-driven mode (`data-ashlar-list-source="store"`), it listens for
> `ashlar-list:set-data` CustomEvents, clones `<template data-ashlar-template="name-row">`, where `{{ field }}` bindings and `fill()` attributes both follow the record on every delivery,
> and mounts rendered items into `[data-ashlar-list-body]` with optional virtual scroll windowing.

---

## 1. Core Behavior & Responsibility

`list` is a robust presenter component designed for rendering lists, card layouts, sections, or grids of data. It operates in two fundamental modes:

1. **SSR (Server-Side Rendered) Mode:** Hydrates pre-existing markup directly inside the container or a body wrapper element (`[data-ashlar-list-body]`). It parses existing DOM elements on initialization to support local in-memory search, filtering, and virtual scrolling.
2. **Data-Driven Mode:** Acts as a client-side template renderer. When supplied with a dataset, it clones a specified item template (`<template data-ashlar-template="...-row">`) where `{{ field }}` bindings and `fill()` attributes both follow the record on every delivery, coordinates selection/actions, and dynamically manages empty state overlays.

For lists containing more than 200 items, `list` automatically activates virtual scrolling, rendering only the items in the viewport plus a small buffer of extra items to keep rendering times low and conserve memory.

Rows are matched to records by `id` across template, SSR (`entry.el` retention without HTML re-parsing), `data[i].html` (`htmlRecordKey` reuse for unchanged `html`), and generated-span modes: a record that is still shown keeps its row, so focus, typed text, listeners, and nested components survive, and only changed values are written. See [Row reuse](../../components/list/README.md#row-reuse).

The JavaScript source is located at [list.js](../../components/list/src/list.js).

### Sort Integration (`sort`)

Sorting is provided by [`sort`](./sort.md), composed as a `<ul data-ashlar-sort="listId">`
control targeting the list's own `id` — `list` never renders a sort trigger itself. Listening
behavior differs by mode:

* **Data-Driven mode** (`data-ashlar-list-source` present): listens for `ashlar-sort:change` on its own
  root. An event carrying a `field` (`data-ashlar-sort-field` was authored on the control) is
  intercepted — `preventDefault()` is called, `currentSort` is updated, and the list re-sorts
  `_filteredData` locally by `row[field]` and re-renders (non-windowed), or calls `_requestData()`
  to fetch the freshly-sorted page (windowed, `data-ashlar-list-window`). An event with
  `field === null` (the `th.cellIndex`-only fallback — meaningless for a list, which has no
  columns) is **ignored entirely**: `preventDefault()` is never called, so `sort`'s own default
  DOM-reorder fallback runs instead. Always author `data-ashlar-sort-field` when targeting a
  Data-Driven list.
* **SSR mode** (no `data-ashlar-list-source`): `list` listens to `ashlar-sort:change`. When an event carrying a `field` (`field !== null`) is received, `list` intercepts it (`preventDefault()`), re-sorts its in-memory parsed dataset, and updates the virtual scroll view (preventing DOM reorder destruction during virtual scrolling). When `field === null` (index-only sort), `list` ignores the event, allowing `sort`'s default DOM-reorder fallback to run.

> [!CAUTION]
> **`data-ashlar-list-field` is not `data-ashlar-sort-field`, and neither one is `data-ashlar-field`.** Three
> attributes, three different jobs:
> - `data-ashlar-sort-field` (on the `<ul data-ashlar-sort>` control) names which record property the
>   click intends to sort by — the control's own input, forwarded verbatim as `field` on the
>   `ashlar-sort:change` payload.
> - `data-ashlar-list-field` (on a sub-element inside each `[data-ashlar-item]` row) tells `list`'s own
>   `_parseChildren()` which record property that sub-element's value represents — read in both
>   Data-Driven and SSR modes via `readValue()` to extract structured record fields for in-memory
>   sorting and filtering.
> - `data-ashlar-field` (generic, from `core`) is what `sort`'s OWN default DOM-reorder fallback
>   reads per item when `list` does not intercept an index-only `field === null` event.
>
> When `list` intercepts (`field` set), the sort key is `row.fields[field]` or `row[field]` on the
> in-memory record. Author matching field names in `data-ashlar-sort-field` and `data-ashlar-list-field` so
> they agree in value.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **No direct API/Network calls:** It does not fetch data itself. When sorting or searching is triggered in Data-Driven mode, it emits `ashlar-list:request-data` and delegates the fetching to coordinators like [`data-coordinator`](./data-coordinator.md).
> - **No primary state storage:** The component represents a visual presentation window of the data. Modifying items must be done at the database/store layer, and updated datasets are pushed back to the list using `ashlar-list:set-data`.
> - **No confirmation dialogs:** Triggering actions via `item-action` buttons emits events but never opens dialogs directly. Action validation and confirmation (e.g. showing a [`modal`](./modal.md)) must be handled by Layer 2 coordinators.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (SSR Mode)

In SSR mode, the list is functional immediately with the server-rendered markup. Sort and search filters are run locally.

```html
<search aria-label="Search documents">
  <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
  <input type="search" placeholder="Search..." data-ashlar-search-for="ssr-documents-list">
  <button type="button" data-ashlar-search-clear aria-label="Clear search">
    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
  </button>
</search>

<ul data-ashlar-sort="ssr-documents-list" data-ashlar-sort-field="title" data-ashlar-sort-state="none">
  <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
  <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
  <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
</ul>

<ul id="ssr-documents-list" data-ashlar-list="ssr-documents">
  <li data-ashlar-item data-ashlar-item-id="1">
    <span data-ashlar-list-field="title" data-ashlar-field="title">Document A</span>
  </li>
  <li data-ashlar-item data-ashlar-item-id="2">
    <span data-ashlar-list-field="title" data-ashlar-field="title">Document B</span>
  </li>
</ul>

<!-- Empty state template for SSR -->
<template data-ashlar-list-empty>
  <li class="empty-state">No items found.</li>
</template>
```

### Variant 1: Data-Driven Mode with Selection and Virtual Scroll

In Data-Driven mode, the list requests data via coordinator events and populates rows using templates:

```html
<div data-ashlar-list="users_list" 
     data-ashlar-list-source="api/users" 
     data-ashlar-list-selectable
     id="users_list">
     
  <!-- Toolbar for Search and Stats -->
  <div class="list-controls">
    <!-- Global select-all checkbox -->
    <input type="checkbox" data-ashlar-list-select-all />
    
    <search aria-label="Search users">
      <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
      <input type="search" data-ashlar-search-for="users_list" placeholder="Search..." />
      <button type="button" data-ashlar-search-clear aria-label="Clear search">
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
      </button>
    </search>

    <ul data-ashlar-sort="users_list" data-ashlar-sort-field="name" data-ashlar-sort-state="none">
      <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
      <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
      <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
    </ul>
    
    <!-- Footer / Stats spans -->
    <div>
      Total: <span data-ashlar-list-total></span>
      <span class="hidden">
        (Filtered: <span data-ashlar-list-filtered></span>)
      </span>
      <span class="hidden">
        (Selected: <span data-ashlar-list-selected></span>)
      </span>
    </div>
  </div>

  <!-- List body target container (can be ul, ol, or div) -->
  <ul class="list-body" data-ashlar-list-body></ul>

  <!-- Item row template -->
  <template data-ashlar-template="users_list-row">
    <li class="user-card" data-ashlar-item>
      <input type="checkbox" data-ashlar-item-select />
      <strong data-ashlar-field="name" data-ashlar-list-field="name"></strong>
      <span data-ashlar-field="email" data-ashlar-list-field="email"></span>
      
      <button type="button" data-ashlar-item-action="delete">Delete</button>
    </li>
  </template>

  <!-- Option A: Named Empty State Templates -->
  <template data-ashlar-template="users_list-empty">
    <div class="empty-state">
      <h3>No users</h3>
      <p>Add your first user to get started.</p>
    </div>
  </template>

  <template data-ashlar-template="users_list-empty-filtered">
    <div class="empty-state">
      <h3>No matches found</h3>
      <p>Try searching for something else or clearing filters.</p>
      <button type="button" data-ashlar-search-clear class="btn">Clear Search</button>
    </div>
  </template>

  <!-- Option B: Universal Fallback Template -->
  <!--
  <template data-ashlar-empty>
    <div>
      <div data-ashlar-empty-when="initial" class="empty-state">
        <h3>No data</h3>
        <p>Enter your first records.</p>
      </div>
      <div data-ashlar-empty-when="search" class="empty-state">
        <h3>No results</h3>
        <p>Try searching for a different term.</p>
      </div>
    </div>
  </template>
  -->
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-list` | Root container | `String` | - | Identifies the list component and names the generated events. |
| `data-ashlar-list-source` | Root container | `String` | - | Enables Data-Driven mode. Addresses a `data-ashlar-data-coordinator` name (or its child store `id` when unnamed). Observable — adding, changing, or removing it switches mode and source live. |
| `data-ashlar-list-selectable` | Root container | `Flag` | - | Enables selection logic and row select checkbox listeners. Observable at runtime. |
| `data-ashlar-list-window` | Root container | `Number` | - | Opt-in server-side sliding-window virtualization. Sets the resident-item cap (`windowSize`) for the internal `core.createWindowCache` instance. Observable — adding/removing it toggles windowed mode ON/OFF live, no re-init; changing the value while windowed reconfigures the live cache. |
| `data-ashlar-list-window-page` | Root container | `Number` | `200` | Configures the chunk/page fetch size (`pageSize` / `limit`) for page-aligned server requests. Observable — applies to the live cache without re-init. |
| `data-ashlar-list-window-threshold` | Root container | `Number` | `25` | Prefetch margin threshold in items before reaching unloaded page boundaries. Observable — applies to the live cache without re-init. |
| `data-ashlar-list-count` | Root container | `Number` | - | Declares the unfiltered grand total (windowed mode). Observable — applies to the live cache via `setGrandTotal()` without re-init. |
| `data-ashlar-list-body` | Root container | `Flag` | - | Designates the target container where list rows are appended. Falls back to root. |
| `data-ashlar-item` | Template element | `Flag` | - | Identifies a row/card element inside a template or hydrated list. |
| `data-ashlar-item-id` | `[data-ashlar-item]` | `String` | - | Unique ID of the row item (mapped from the data record). |
| `data-ashlar-item-select` | `<input>` | `Flag` | - | Checkbox inside the row template for toggling row selection. |
| `data-ashlar-list-select-all` | `<input>` | `Flag` | - | Selects every item that passes the current search and filter, including items outside the DOM; unchecking leaves filtered-out selections alone. Its `checked` and `indeterminate` states follow the filtered set. Hidden in windowed mode. |
| `data-ashlar-list-field` | Sub-element | `String` | - | Placed on elements within a row to map their value (via `readValue()`) to a property of the parsed record for local sorting/filtering. |
| `data-ashlar-item-action` | `<button>` | `String` | - | Declares a named action on the item. Click bubbles up as `ashlar-list:item-action`. |
| `data-ashlar-list-total` | `<span>` | `Flag` | - | Displays total number of records. |
| `data-ashlar-list-filtered` | `<span>` | `Flag` | - | Displays filtered visible count. Parent element is hidden when no filters are active. |
| `data-ashlar-list-selected` | `<span>` | `Flag` | - | Displays active selection count. Parent element is hidden when selection is 0. |
| `data-ashlar-list-empty` | `<template>` | `Flag` | - | Template (`template[data-ashlar-list-empty]`) for the empty state in SSR mode. |
| `data-ashlar-empty` | `<template>` | `Flag` | - | Generic fallback template (`template[data-ashlar-empty]`) for empty states in Data-Driven mode. |
| `data-ashlar-empty-when` | Sub-element | `"initial"` \| `"search"` | - | Placed inside `template[data-ashlar-empty]` to show a specific block when list is empty initially (`initial`) vs when search returned no results (`search`). |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-list:set-data` | Listens | No | Populates the list with a dataset, removes loading overlays, and triggers render. Windowed mode (`data-ashlar-list-window`) additionally reads `offset`/`queryGen` off the payload, routing it into the internal window cache. | `{ data: Array, total: Number, filtered: Number, offset?: Number, queryGen?: Number }` |
| `ashlar-list:set-loading` | Listens | No | Controls the visual loading state of the list. | `{ loading: Boolean }` |
| `ashlar-list:page-failed` | Listens | No | Windowed mode (`data-ashlar-list-window`): the coordinator reports that the page fetch at `offset` failed. The component releases that offset from its window cache's in-flight set so a later `ensure()` pass can request it again; there is no automatic retry. | `{ offset: Number }` |
| `ashlar-list:request-revalidate` | Listens | No | Windowed mode (`data-ashlar-list-window`): the coordinator asks the component to refresh through its window cache after a local mutation. The cache refetches the page covering the current viewport rather than page 0, and the resident rows stay visible until the replacement arrives. | *(no payload)* |
| `ashlar-list:request-invalidate` | Listens | No | Windowed mode (`data-ashlar-list-window`): invalidates the window cache and resets to page 0. | *(no payload)* |
| `ashlar-list:set-search` | Listens | No | Applies a search term. Data-Driven mode emits `ashlar-list:search` and requests fresh data; SSR mode filters in memory and emits `ashlar-list:filter`. | `{ query: String }` (`term` is read when `query` is absent) |
| `ashlar-list:request-clear-filters` | Listens | No | Resets all active filters and search term. In Data-Driven mode, dispatches `ashlar-list:clear-filters` and requests fresh data; in SSR mode, re-evaluates in-memory filters. | *(no payload)* |
| `ashlar-list:request-clear-selection` | Listens | No | Clears `selectedIds`, unchecks rendered item checkboxes and select-all, updates footer counters, and emits `ashlar-list:select` with `count: 0`. | *(no payload)* |
| `ashlar-search:change` | Listens | Yes | In SSR mode, filters in-memory records by search tokens and updates the virtual view. In Data-Driven mode, `search` targets the Store directly. | `{ term: String, targetId: String }` |
| `ashlar-filter:change` | Listens | Yes | In SSR mode, filters in-memory records by key/values and updates the virtual view. In Data-Driven mode, `filter` targets the Store directly. | `{ key: String, values: Array, targetId: String }` |
| `ashlar-sort:change` | Listens | Yes | In Data-Driven mode with `field !== null`, sets `currentSort`, re-sorts `_filteredData` locally (non-windowed) or calls `_requestData()` for fresh slice (windowed). In SSR mode, sorts in-memory records by field/value and updates the virtual view. | `{ field: String\|null, column: Number\|null, direction: 'asc'\|'desc'\|'none', targetId: String }` |
| `ashlar-list:request-data` | Emits | No | Dispatched on initialization or parameter changes (sort, search, filter) to request data. Windowed mode (`data-ashlar-list-window`) additionally emits `offset`/`limit`/`queryGen`. | `{ list: String, sort: Object, filters: Object, search: String, offset?: Number, limit?: Number, queryGen?: Number }` |
| `ashlar-list:ready` | Emits | No | Dispatched after hydration or initial SSR item parsing completes. | `{ total: Number }` |
| `ashlar-list:rendered` | Emits | No | Dispatched after items are appended/redrawn in the DOM. | `{ list: String, total: Number, visible: Number }` |
| `ashlar-list:filter` | Emits | No | Dispatched in SSR mode when search/filter narrows visible items. | `{ term: String, matched: Number, total: Number }` |
| `ashlar-list:search` | Emits | No | Emitted when receiving an `ashlar-list:set-search` command, before requesting fresh data (Data-Driven mode). | `{ list: String, query: String }` |
| `ashlar-list:sorted` | Emits | No | Dispatched in SSR mode when items are sorted. | `{ field: String, direction: String, matched: Number, total: Number }` |
| `ashlar-list:item-click` | Emits | No | Dispatched on item click (ignoring action button, checkbox, and link clicks). | `{ list: String, id: String, record: Object }` |
| `ashlar-list:item-action` | Emits | No | Dispatched when clicking a button marked with `data-ashlar-item-action`. | `{ list: String, id: String, action: String, record: Object }` |
| `ashlar-list:select` | Emits | No | Dispatched when item selection changes. | `{ list: String, selectedIds: Set, count: Number }` |
| `ashlar-list:select-all` | Emits | No | Dispatched when the global "Select All" checkbox status changes. | `{ list: String, selected: Boolean }` |
| `ashlar-list:empty` | Emits | No | Dispatched when the empty state template is drawn. | `{ term: String, total: Number }` |
| `ashlar-list:clear-filters` | Emits | No | Dispatched to instruct coordinator/store to reset active filters. | `{ list: String }` |

---

## 4. CSS Styling & Behavioral Concept

Virtual scrolling counts with one height for all items. When the list body is a grid, `list` reads the number of columns and the row gap from its computed style, and the spacers take a full row above and below the rendered items.

**Scroll container.** Any element may scroll the list: `[data-ashlar-list-body]`, the `[data-ashlar-list]` root, an ancestor, the page, or several of them one inside the other. They are found automatically; no attribute, class or height is required. A list that gets its data inside a hidden tab or a closed dialog is measured when it is shown.

### CSS Classes & Layout Contract
- `.ashlar-list__spacer`: Empty element generated by JavaScript in place of the items that are not rendered above and below the visible area.
- `.ashlar-list__placeholder`: Element generated by JavaScript in place of an item whose page is not loaded yet (windowed mode).
- `.ashlar-item-selected`: Applied to selected `[data-ashlar-item]` rows for active highlights.
- `.ashlar-list--loading`: Temporary class applied to root container when data is fetching.

```scss
/* components/list/list.scss (excerpt) */
.ashlar-list--loading [data-ashlar-list-body] {
    opacity: 0.5;
    pointer-events: none;
}

.ashlar-list__spacer {
    grid-column: 1 / -1; /* Spans full grid width in Grid layout */
    pointer-events: none;
}
```

To scroll the list inside its own frame, limit the height of one of these elements in the project's stylesheet:

```scss
#users_list [data-ashlar-list-body] {
    max-height: 600px;
    overflow-y: auto;
}
```

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard
- **Virtual Scroll Accessibility Constraints:** Virtual scroll dynamic rendering adds and removes nodes from the DOM. Consequently, screen readers cannot query the entire dataset at once. For layouts where accessibility is critical, prefer using a paginated [`ashlar-table`](./table.md) rather than a virtualized scrolling list.
- **Selection Semantics:** Always add proper `aria-label` tags to checkboxes (`data-ashlar-item-select`, `data-ashlar-list-select-all`) and make sure action buttons have clean labels.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Items of Different Heights:** Virtual scroll measures one item and counts every item as equally high. With items of very different heights the scrollbar is not exact and part of the visible area can stay empty.
>    * **Fix:** Give the items one height in lists of more than 200 items, for example by limiting the text to a fixed number of lines.
> 2. **Bulk Actions Confirmation Gating:** Gating high-impact or bulk operations (e.g. deleting all selected items via `selectedIds`) with a simple in-place `confirm` is forbidden. High-risk bulk operations MUST invoke an explicit [`modal`](./modal.md) listing the affected items and requiring positive button confirmation.
> 3. **Windowed Select-All:** When `data-ashlar-list-window` is active, the global "select all" checkbox (`data-ashlar-list-select-all`) is automatically hidden — a windowed list cannot select items it has never fetched. Per-item selection (`data-ashlar-item-select`) still works and survives LRU eviction.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant User
    participant DOM as [data-ashlar-list]
    participant List as list JS
    participant Coord as Coordinator

    DOM->>List: Initialize component
    List->>Coord: Emit ashlar-list:request-data { sort, filters, search }
    List->>DOM: Add class .ashlar-list--loading
    
    Coord-->>List: Emit ashlar-list:set-data { data: [350 items...] }
    List->>List: _applyFilterAndSort()
    
    Note over List, DOM: Over 200 items: Virtual scroll activates
    List->>DOM: Render visible range + .ashlar-list__spacer placeholders
    
    User->>DOM: Scroll quickly downward
    DOM->>List: Throttled scroll event (via requestAnimationFrame)
    List->>DOM: Recalculate range and update spacers
    
    User->>DOM: Click action button inside row
    List->>Coord: Emit ashlar-list:item-action { list, id, action: 'delete', record }
```

### Lifecycle Sequence (Windowed Mode)

```mermaid
sequenceDiagram
    autonumber
    participant User as User / Scroll
    participant List as list Component
    participant Cache as createWindowCache
    participant Coord as App Coordinator

    User->>List: Scroll viewport
    List->>Cache: ensure(startRow, endRow)
    Cache->>Cache: Stamp resident items, compute missing range
    Cache->>Coord: requestPage → emit 'ashlar-list:request-data' { offset, limit, queryGen }
    Coord-->>List: Emit 'ashlar-list:set-data' { data, offset, queryGen }
    List->>Cache: ingest(detail)
    alt queryGen matches current generation
        Cache->>Cache: Splice page at offset, LRU-evict if over windowSize
        Cache->>List: onChange → repaint
    else queryGen stale
        Cache->>Cache: Drop response
    end
```

---

## 7. Related Components

- [`search`](./search.md) — Dispatches `ashlar-search:change` to update the list's search criteria.
- [`filter`](./filter.md) — Feeds multi-criteria options to the list.
- [`sort`](./sort.md) — provides the sort trigger control; see §1 "Sort Integration" for the Data-Driven vs SSR listening difference.
- [`ashlar-table`](./table.md) — Paginated tabular alternative suitable for data-grid layout constraints.
- [`data-coordinator`](./data-coordinator.md) — Bridges data store fetching automatically.

---
Component source file: [list.js](../../components/list/src/list.js)
