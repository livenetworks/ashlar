---
name: table
classification: simple
status: stable
domain: frontend
summary: A high-performance table component supporting server-side rendering (SSR), data-driven templates, virtual scrolling, sorting, and row selection.
source: components/table/src/table.js
tags: [tables, data-grid, virtual-scrolling, sorting, selection]
---

# 📊 ashlar-table

> **Classification:** 🟢 Simple component / Presenter (Layer 1 - Data Grid View)  
> Applied to a table container via `<div data-ashlar-table id="...">` or `<table>`. In SSR mode, it indexes server-rendered
> `<tbody>` rows, intercepting `search`, `filter`, and `sort` CustomEvents to filter or reorder rows in the DOM.
> In data-driven mode (`data-ashlar-table-source="coordinator"`), it emits `ashlar-table:request-data` and listens for `ashlar-table:set-data` events,
> clones `<template data-ashlar-table-row>`, binds cells via `{{ field }}` and `data-ashlar-table-cell-attr`, and mounts rendered rows into `<tbody>` with sliding-window virtual scrolling.

---

## 1. Core Behavior & Responsibility

`ashlar-table` is a high-performance presenter component in the Ashlar design system, built for tabular data display. It operates in multiple specialized modes:

1. **Server-Rendered (SSR) Seed Mode (0ms Boot Lag):** Instead of emitting thousands of bulky HTML `<tr><td>` tags from the server, the backend injects an authoritative JSON array inside `<script type="application/json">` (or pairs with a seeded `data-store`). `ashlar-table` parses the seed instantly with zero network latency.
2. **Cheetah / Glide Style DOM Row Recycling Pool:** Instead of destroying and recreating DOM rows during scroll, `ashlar-table` maintains a bounded pool of `<tr>` elements sized to the visible scrollport height, measured row height, and `BUFFER_ROWS = 15` (typically ~35–50 rows in a standard viewport), updating compiled binding descriptors in place. Scrolling recycles rows by position, while a data change matches rows by `id` first and recycles only the rest.
3. **Legacy SSR Markup Mode:** Hydrates pre-existing markup in `<tbody>` sent from the server. It retains each authored `<tr>` element (`entry.el`) and enables instant client-side sorting, column filtering, search, and virtual scrolling on the existing DOM elements without HTML re-parsing.
4. **Data-Driven Mode:** Functions as a dynamic template engine. When provided with a dataset, it clones a specified row template (`<template data-ashlar-template="...-row">`), performs safe XSS interpolation using double curly braces (`{{ field }}`), `data-ashlar-table-cell-attr`, or `<th data-ashlar-table-col>` column mappings (or renders keyed `record.html` rows when no row `<template>` is authored), and updates stats counters in the footer. Rows are matched to records by `id`: a record that is still shown keeps its row, so focus, typed text, listeners, and nested components survive, and only changed values are written. See [Row reuse](../../components/table/README.md#row-reuse).

The JavaScript source is located at [ashlar-table.js](../../components/table/src/table.js). Column sorting is delegated entirely to [`sort`](./sort.md) — `ashlar-table` never renders or owns a sort trigger button itself; it only listens for `ashlar-sort:change` on its own root and reacts (see §3 Events API).

### Orthogonality Doctrine (What the component does NOT do)
* **No direct network/API calls:** It does not fetch data itself. When sorting, filtering, or searching changes in Data-Driven mode, it merely emits a `ashlar-table:request-data` event. The app coordinator (e.g., [`data-coordinator`](./data-coordinator.md)) handles the transport layer.
* **No primary state storage:** The component represents a visual window onto the data. State modifications must be propagated back via the `ashlar-table:set-data` event.
* **No filter UI generation:** It does not generate dropdown menus or filter checkboxes. Filter panels are independent DOM trees managed by [`filter`](./filter.md), which dispatches `ashlar-filter:change`. In SSR mode, `ashlar-table` consumes `ashlar-filter:change` directly with `preventDefault()`; in Data-Driven mode, `data-store` owns the query filters and re-serves the table.
* **No sort control UI:** It does not render or own sort trigger buttons. Column sort UI is composed via [`sort`](./sort.md) inside the `<th>`; `ashlar-table` only consumes the `ashlar-sort:change` event that control dispatches.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (SSR Mode)

In SSR mode, the table is functional immediately with the server-rendered markup. Sort UI is composed via [`sort`](./sort.md), nested inside each `<th>` — omit `data-ashlar-sort-field` here so the control falls back to `th.cellIndex` (SSR/DOM-only path). Read `sort`'s README "Icon convention" before copying this markup: the visible trigger button always performs the NEXT action, but the icon it carries reports the CURRENT state — the `dir="desc"` button carries an up-arrow, that is not a typo.

```html
<div id="employees-table" data-ashlar-table="employees">
  <!-- Empty State Template -->
  <template data-ashlar-table-empty>
    <div class="ashlar-table__empty-state">
      <h3>No matches found</h3>
      <button type="button" class="btn btn-ghost" data-ashlar-table-clear>Clear Filters</button>
    </div>
  </template>

  <table>
    <thead>
      <tr>
        <th>
          <span>Name</span>
          <ul data-ashlar-sort="employees-table" data-ashlar-sort-state="none">
            <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
          </ul>
        </th>
        <th>
          <span>Salary</span>
          <ul data-ashlar-sort="employees-table" data-ashlar-sort-state="none">
            <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
          </ul>
        </th>
        <th>
          <span>Hired</span>
          <ul data-ashlar-sort="employees-table" data-ashlar-sort-state="none">
            <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
          </ul>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>John Doe</td>
        <td data-ashlar-value="120000">$<data value="120000" data-ashlar-number>120,000</data></td>
        <td data-ashlar-value="1798492800"><time datetime="2026-12-28" data-ashlar-date>28.12.2026</time></td>
      </tr>
      <tr>
        <td>Joanna Doe</td>
        <td data-ashlar-value="85000">$<data value="85000" data-ashlar-number>85,000</data></td>
        <td data-ashlar-value="1710504000"><time datetime="2024-03-15" data-ashlar-date>15.03.2024</time></td>
      </tr>
    </tbody>
  </table>
</div>
```

On a formatted cell, `data-ashlar-value` on the `<td>` holds the raw value used for sorting and filtering, and an inner semantic element displays it:

- **Numbers:** `<data value="…">` with [`data-ashlar-number`](./number.md). The formatter replaces the whole text of its element, so keep a currency symbol or unit outside the `<data>`.
- **Calendar dates:** `<time datetime="YYYY-MM-DD">` with [`data-ashlar-date`](./date.md). For a moment in time ("2 hours ago"), use [`data-ashlar-time`](./time.md) instead. `data-ashlar-value` on the `<td>` is an integer Unix timestamp in seconds.

Both raw values are needed: sorting and filtering read the `<td>`, the formatter reads the inner element.

> [!NOTE]
> **Search-only SSR tables skip `ashlar-table` entirely.** If the table has no
> sort, no column filters, and no `data-ashlar-table-source` — just pre-rendered
> rows plus a search box — bind [`search`](./search.md) directly to the
> `<table>` (`data-ashlar-search`, `data-ashlar-search-items="tbody tr"`) and omit
> `data-ashlar-table` altogether. See `demo/admin/src/pages/table.html`. `ashlar-table`
> is only needed once sort, column filters (`data-ashlar-table-filter-col`), or
> data-driven rows enter the picture — see `demo/admin/src/pages/table-filter.html`
> and `demo/admin/src/pages/table-api.html`. The two shapes never combine on
> the same target: `ashlar-table` calls `preventDefault()` unconditionally on
> `ashlar-search:change`, and since the event bubbles, that supersedes `search`'s
> own DOM-filter path the instant `data-ashlar-table` is present.

---

### Variant 1: Data-Driven Mode

Use when the table queries a store and connects through a coordinator rather than hydrating static SSR markup.

#### HTML Markup

```html
<div data-ashlar-data-coordinator id="products-coordinator">
  <div data-ashlar-data-store id="products"></div>
  <div data-ashlar-api-connector data-ashlar-api-path="/api/products" id="products-connector"></div>

  <div id="products-table" data-ashlar-table="products" data-ashlar-table-source="products">
    <table>
      <thead>
        <tr>
          <th data-ashlar-table-col="name">
            <span>Product</span>
            <ul data-ashlar-sort="products-table" data-ashlar-sort-field="name" data-ashlar-sort-state="none" data-ashlar-query="sort">
              <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
            </ul>
          </th>
          <th data-ashlar-table-col="price">
            <span>Price</span>
            <ul data-ashlar-sort="products-table" data-ashlar-sort-field="price" data-ashlar-sort-state="none" data-ashlar-query="sort">
              <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
            </ul>
          </th>
        </tr>
      </thead>
      <tbody data-ashlar-table-body></tbody>
    </table>

    <!-- Initial Loading State Template -->
    <template data-ashlar-template="products-loading">
      <article data-ashlar-empty-state="loading">
        <svg class="ashlar-icon ashlar-ajax-spinner" aria-hidden="true"><use href="#ashlar-icon-loader-2"></use></svg>
        <p>Loading products...</p>
      </article>
    </template>

    <!-- Row Template -->
    <template data-ashlar-template="products-row">
      <tr data-ashlar-table-row>
        <td>{{ name }}</td>
        <td>{{ price }}</td>
      </tr>
    </template>

    <footer>
      <span>Showing <span data-ashlar-table-filtered>0</span> of <strong data-ashlar-table-total>0</strong> products</span>
      <!-- Background Loading Indicator (hidden by default, displayed during re-fetching) -->
      <div data-ashlar-table-loading class="table-loading hidden" aria-hidden="true">
        <svg class="ashlar-icon ashlar-ajax-spinner"><use href="#ashlar-icon-loader-2"></use></svg>
      </div>
    </footer>
  </div>
</div>
```

---

### Variant 2: Injected JSON Seed Mode (0ms Network, Cheetah-Style DOM Row Pool)

Use when the backend embeds the entire dataset (e.g. 10,000 records) into `<script type="application/json">` or pairs with a seeded `data-store`. Eliminates secondary network roundtrips completely while maintaining fluid 60 FPS scrolling through a recycled DOM row pool (~38 `<tr>` elements).

#### HTML Markup

```html
<!-- Table Coordinator & Declarative Store Layer (NO API CONNECTOR NEEDED) -->
<section data-ashlar-table-coordinator>
  <ul data-ashlar-data-coordinator="seed-docs" id="seed-table-coordinator" hidden>
    <li data-ashlar-data-store="seed-docs"
        data-ashlar-data-store-seed="seed-docs-data"
        data-ashlar-data-store-indexes="department,status,priority"
        data-ashlar-data-store-search-fields="title,department,owner,status,priority"
        id="seed-docs"></li>
  </ul>

  <!-- Authoritative Injected JSON Payload (e.g. 10,000 records) -->
  <script type="application/json" id="seed-docs-data">
    [
      { "id": 1, "title": "Security Policy", "department": "IT", "status": "Approved", "owner": "Alice", "file_size": 11112, "file_size_display": "10.9 KB", "updated_at": 1776339624, "updated_display": "2026-04-16" }
    ]
  </script>

  <!-- Table Viewport with Recycled DOM Row Pool -->
  <section data-ashlar-table="seed-docs"
           data-ashlar-table-source="seed-docs"
           data-ashlar-table-select
           id="seed-table"
           class="data-table-demo"
           style="max-height: 540px; overflow-y: auto;">
    <table>
      <thead>
        <tr>
          <th data-ashlar-table-select-all style="width: 40px;"></th>
          <th data-ashlar-table-col="title">
            <span>Title</span>
            <ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="title" data-ashlar-sort-state="none" data-ashlar-query="sort">
              <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
            </ul>
          </th>
          <th data-ashlar-table-col="department">
            <span>Department</span>
            <ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="department" data-ashlar-sort-state="none" data-ashlar-query="sort">
              <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
              <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
            </ul>
          </th>
        </tr>
      </thead>
      <tbody data-ashlar-table-body></tbody>
    </table>

    <footer class="ashlar-table__footer">
      <p>
        <span class="hidden"><span data-ashlar-table-filtered></span> / </span>
        <span data-ashlar-table-total data-ashlar-number></span> items
      </p>
    </footer>

    <!-- Row Template Cloned Once for the Pool (~38 rows total) -->
    <template data-ashlar-template="seed-docs-row" data-ashlar-table-row>
      <tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
        <td><input type="checkbox" data-ashlar-table-select-row></td>
        <td><strong>{{ title }}</strong></td>
        <td>{{ department }}</td>
      </tr>
    </template>
  </section>
</section>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table` | Root container | `String` | - | Identifies the table. The value names generated events. Must have a unique `id`. |
| `data-ashlar-table-source` | Root container | `String` | - | Enables Data-Driven mode. Value maps to the target data store ID. |
| `data-ashlar-table-select` | Root container | Presence | Absent | Opt-in row selection, provided by the [`table-select`](./table-select.md) sub-component (row, select-all, count and state attributes are documented there). |
| `data-ashlar-table-sticky` | Root container or `<table>` | `Boolean` | `true` | Keeps `<thead>`, toolbar, and bounded `<footer>` sticky by default; set `"false"` to opt out (`position: static`). |
| `data-ashlar-table-window` | Root container | `Integer` (min 10) | `1000` (bare attribute) | Opt-in server-side sliding window (Data-Driven mode only; ignored on an SSR table). Value is the resident-row cap: the table requests pages by position and evicts rows that leave the window. The [`table-select`](./table-select.md) select-all checkbox is hidden; selection survives eviction. |
| `data-ashlar-table-window-page` | Root container | `Integer` (min 5) | `200` | Rows requested per page in windowed mode. |
| `data-ashlar-table-window-threshold` | Root container | `Integer` (min 0) | `25` | Prefetch margin in rows before an unloaded page boundary in windowed mode. |
| `data-ashlar-table-count` | Root container | `Integer` (min 0) | - | Declared unfiltered grand total for a windowed table seeded with resident rows. |
| `data-ashlar-table-resize` | Root container | `'independent'\|'adjacent'` | `""` (off) | Opt-in column resize, provided by the [`table-resize`](./table-resize.md) sub-component (mode, widths, min/max and handle attributes are documented there). |
| `data-ashlar-table-columns` | Root container | Presence | Absent | Opt-in column visibility, provided by the [`table-columns`](./table-columns.md) sub-component (hidden-list and toggle attributes are documented there). |
| `data-ashlar-table-col` | `<th>` | `String` | - | Maps a table header to a JSON payload field. |
| `data-ashlar-value` | `<td>` | `String` | - | Raw machine-readable value used for sorting and filtering in place of formatted cell text (read via `readValue()` in `core`). |
| `data-ashlar-table-col-filter` | `<button>` | - | - | Funnel button in `<th>`. Its active look is CSS: `[data-ashlar-table-col-filter]:has(+ [data-ashlar-popover] [data-ashlar-filter-values])` (`@mixin table-filter` → `table-filter-active`). Author the filter popover immediately after it, inside the `<th>`. |
| `data-ashlar-table-row` | `<tr>` | - | - | Identifies the row element inside a row template. |
| `data-ashlar-table-row-id` | `<tr>` | `String` | - | Rendered unique ID of the row, populated from record. |
| `data-ashlar-table-row-action` | `<button>` | `String` | - | Trigger button for actions. Click bubbles to `ashlar-table:row-action` and stops propagation to select/row clicks. |
| `data-ashlar-table-total` | `<span>`, `<data>` | - | - | Holds total count in footer, setting machine-readable `data-ashlar-value` and delegating formatting to `data-ashlar-number`. |
| `data-ashlar-table-filtered` | `<span>`, `<data>` | - | - | Holds filtered count in footer, setting machine-readable `data-ashlar-value` and delegating formatting to `data-ashlar-number`. The immediate parent element is automatically shown/hidden based on active filters. |
| `data-ashlar-table-filter-col` | `<th>` | `String` | - | Maps column header to a filter key. Required for column filtering. |
| `data-ashlar-table-loading` | Indicator element (in footer) / Template | `Marker` | - | Marks a background loading indicator element (automatically toggled during re-fetch) or a generic loading template (`template[data-ashlar-table-loading]`). |
| `data-ashlar-table-empty` | `<tr>` / Template | `Marker` | - | Written by ashlar-table on the rendered empty and loading placeholder row. sort and filter skip rows that carry it. Author it on a hand-written placeholder row in a plain table. On a `<template>` it holds the empty-state content. |
| `data-ashlar-table-clear` | `<button>` | - | - | Resets local search inputs and column filters in SSR mode. |
| `data-ashlar-table-clear-all` | `<button>` | - | - | Resets all active filters and triggers a new data request in Data-Driven mode. |
| `data-ashlar-table-cell-attr` | Template element | `String` | - | Comma-separated `field:attribute` mappings for row template attribute binding, compiled and diff-written directly by `ashlar-table`. |
| `data-ashlar-table-empty-when` | Template element | `initial`\|`search` | - | Targets empty state variant to show based on search vs initial load. |

---

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-table:set-data` | Listens | No | Populates the table with a raw dataset (Data-Driven mode). Triggers rendering and updates total/filtered counts. Windowed mode splices the page into the window cache at `offset`; a page whose `queryGen` is stale is dropped. | `{ data: Array, total: Number, filtered: Number }`; windowed: also `{ offset: Number, queryGen: Number }` |
| `ashlar-table:set-loading` | Listens | No | Updates loading state (Data-Driven mode). Prior to initial data load, renders the loading template into `<tbody>` and sets `aria-busy="true"`. During subsequent queries, preserves existing rows, toggles `.ashlar-table--loading`, and reveals the `[data-ashlar-table-loading]` footer spinner. Windowed mode ignores `{ loading: true }` after the first load: a scroll page fetch is shown by placeholder rows, and a query change dims the table itself. | `{ loading: Boolean }` |
| `ashlar-table:request-invalidate` | Listens | No | Windowed mode only. Sent by [`data-coordinator`](./data-coordinator.md) on a query change: the window restarts at page 0 under a new `queryGen`; current rows stay visible until the first accepted page. | `{ query: Object }` |
| `ashlar-table:request-revalidate` | Listens | No | Windowed mode only. Sent by `data-coordinator` on a data change: re-requests the page at the current scroll position under a new `queryGen`; rows stay visible until the swap. | `{ query: Object }` |
| `ashlar-table:page-failed` | Listens | No | Windowed mode only. Sent by [`data-coordinator`](./data-coordinator.md) when a page query failed at the connector: the table releases that offset from its window cache's in-flight set so a later scroll pass can request it again; there is no automatic retry. | `{ offset: Number }` |
| `ashlar-table:set-search` | Listens | No | Applies a search term. Data-Driven mode emits `ashlar-table:search` and requests fresh data; SSR mode filters in memory and emits `ashlar-table:filter`. | `{ query: String }` (`term` is read when `query` is absent) |
| `ashlar-table:request-clear-filters` | Listens | No | Resets active filters and search term. In Data-Driven mode, emits `ashlar-table:clear-filters` and requests fresh data; in SSR mode, clears local search and column filters. | *(no payload)* |
| `ashlar-table:request-relock` | Listens | No | Drops an owned column-width lock and measures and locks again; an authored `<colgroup>` is adopted again. A virtual or windowed table also measures its row height again in the next frame. Sent by sub-components such as [`table-resize`](./table-resize.md). | *(no payload)* |
| `ashlar-table:collect-rows` | Listens | No | Pull request, unanswered by a windowed table. The table sets `detail.rows` to every `<tr>` the server wrote, including those outside the DOM and whatever the filter (`null` once a `set-data` delivery replaced them), and, while virtual scrolling is active, `detail.filteredIds` to the row ids that pass the current filter. Sent by [`table-select`](./table-select.md) and [`table-columns`](./table-columns.md). | `{ rows: HTMLTableRowElement[]\|null, filteredIds: String[]\|null }` |
| `ashlar-search:change` | Listens | Yes | Consumed directly on itself in SSR mode only, triggering local in-memory search matching. In Data-Driven mode `ashlar-table-coordinator` intercepts this event on the search input's target and dispatches `ashlar-table:set-search` instead. The table calls `preventDefault()`. | `{ term: String }` |
| `ashlar-filter:change` | Listens | Yes | Consumed directly on itself in SSR mode only (`!this.isDataDriven`), applying column filters to the in-memory `_data` cache. The table calls `preventDefault()`. | `{ key: String, values: Array, targetId: String }` |
| `ashlar-sort:change` | Listens | Yes | Column sort intent from [`sort`](./sort.md). SSR mode re-orders in-memory rows locally and dispatches `ashlar-table:sorted`; Data-Driven mode sets `currentSort` and dispatches a fresh `ashlar-table:request-data`. `ashlar-table` always calls `preventDefault()`, superseding `sort`'s own default DOM-reorder fallback. | `{ field: String\|null, column: Number\|null, direction: 'asc'\|'desc'\|'none', targetId: String }` |
| `ashlar-table:ready` | Emits | No | Fired once after initial row hydration/parsing completes (SSR and Data-Driven modes). | `{ total: Number }` |
| `ashlar-table:rendered` | Emits | No | Fired after `ashlar-table:set-data` finishes rendering (Data-Driven mode). | `{ table: String, total: Number, visible: Number }` |
| `ashlar-table:rows-rendered` | Emits | No | Fired after the table rewrote the rows in `<tbody>` (SSR and data-driven renders, virtual-scroll frames whose window changed, windowed renders, the sample row a windowed table measures); not for the empty or loading state. Sub-components such as [`table-columns`](./table-columns.md) re-mark every rendered row. | *(no payload)* |
| `ashlar-table:request-data` | Emits | No | Requests a fresh data payload from the coordinator whenever sort/filter/search state changes, including the initial mount (Data-Driven mode). Windowed mode emits one request per page. | `{ table: String, sort: Object\|null, filters: Object, search: String }`; windowed: also `{ offset: Number, limit: Number, queryGen: Number }` |
| `ashlar-table:sorted` | Emits | No | Emitted after applying a local sort (SSR mode). | `{ column: Number, direction: String\|null, matched: Number, total: Number }` |
| `ashlar-table:filter` | Emits | No | Emitted after applying search, column filter, or clear actions locally (SSR mode). | `{ term: String, matched: Number, total: Number }` |
| `ashlar-table:search` | Emits | No | Emitted when receiving an `ashlar-table:set-search` command (dispatched by `ashlar-table-coordinator` in response to `ashlar-search:change`), before requesting fresh data (Data-Driven mode). | `{ table: String, query: String }` |
| `ashlar-table:clear-filters` | Emits | No | Emitted on clear-all button click, before requesting fresh data (Data-Driven mode). | `{ table: String }` |
| `ashlar-table:row-click` | Emits | No | Emitted on row left-click or `Enter` keypress (Data-Driven mode). | `{ table: String, id: String, record: Object }` |
| `ashlar-table:row-action` | Emits | No | Emitted on a row action button click (Data-Driven mode). | `{ table: String, id: String, action: String, record: Object }` |
| `ashlar-table:empty` | Emits | No | Emitted when the empty-state template is rendered (SSR and Data-Driven modes). | `{ term: String, total: Number }` |
| `ashlar-table:lock-columns` | Emits | No | Fired every time the table builds or adopts a column-width lock. A listener sets `detail.lock` to supply the widths; the table uses it when set, else the measured natural widths. | `{ natural: Number[], hostWidth: Number, adopted: Boolean, lock: Object\|null }` (`lock`: `{ columns: String, cols: String[], tableWidth: String }`) |

---

## 4. CSS Styling & Behavioral Concept

Styles are divided according to **Separation of Concerns**:
1. **Visual Styling Layer:** Handled by [_ashlar-table.scss](../../theme/config/mixins/_ashlar-table.scss).
2. **Behavioral State Layer:** Defined in the component styles [ashlar-table.scss](../../components/table/table.scss).

### Core SCSS Mixins
* `@mixin ashlar-table`: Styles border radii, `--table-cell-max-width` (`20rem`) cell truncation, and sticky `<thead>`. By default, `[data-ashlar-table]` is an un-trapped block host (`display: block; overflow: clip; max-block-size: none`) so `<thead>` and `.ashlar-table__toolbar` stick to the outer page/section scroller. When virtualized or windowed (`:is([data-ashlar-table-window], :has(.ashlar-table__spacer))`), it switches to a bounded scrollport (`overflow: auto`, `max-block-size: var(--table-max-block-size, min(calc(100dvh - var(--app-header-height, 3.5rem) - 5rem), 44rem))`) with `minmax(100%, max-content)` grid tracks, pinned `100cqi` toolbar/footer chrome, sticky `<footer>`/`<tfoot>` at `inset-block-end: 0`, and mobile card fallback (`display: block; overflow: clip; max-block-size: none` below `md`).
* `@mixin ashlar-table-footer`: Styles `.ashlar-table__footer` / `<footer>` (flush static bottom bar on page-scroll tables; sticky at `inset-block-end: 0` inside bounded `[data-ashlar-table]` scrollports) aligned to `--table-cell-padding-x`.
* `@mixin ashlar-table-empty-state`: Centers and shapes empty search placeholders.
* `@mixin ashlar-table-spacer-row`: Applied to `.ashlar-table__spacer` virtual scroll mock elements to hide paddings, borders, and backgrounds.

---

### Behavioral Concepts

#### 1. Virtual Scrolling
Automatically activates when rows exceed `VIRTUAL_THRESHOLD = 200`.
* **Row Measurement:** Component measures the `offsetHeight` of the first row on render, and the rendered rows again when the window is resized, the component's own width changes or the columns are locked again on request (a column is hidden, shown or resized). The record at the top of the visible area stays there. A table that gets its data inside a hidden tab or a closed dialog is measured when it is shown.
* **Scroll Container:** Any element may scroll the table: an element around the `<table>`, the `[data-ashlar-table]` root, an ancestor, the page, or several of them one inside the other. They are found automatically; no attribute, class or height is required.
* **Buffering:** Renders `BUFFER_ROWS = 15` offscreen rows above and below the visible area to prevent scroll flashing; at the top of the table both buffers are below it. Dynamically changes heights of `.ashlar-table__spacer` rows at the top and bottom of `<tbody>` to keep scrollbars accurate.
* **Server-Rendered Rows:** Above 200 rows each row in the visible area is built from the HTML the server wrote, with all its attributes. No row template is needed. A row keeps its element while it stays near the visible area; a selected row that leaves it comes back selected.

```html
<tbody data-ashlar-table-body>
  <!-- Top spacer matching heights of hidden top items -->
  <tr class="ashlar-table__spacer" aria-hidden="true">
    <td colspan="3" style="height: 1200px;"></td>
  </tr>
  
  <!-- Visible viewport rows -->
  <tr data-ashlar-table-row data-ashlar-table-row-id="101">...</tr>
  <tr data-ashlar-table-row data-ashlar-table-row-id="102">...</tr>
  
  <!-- Bottom spacer matching heights of hidden bottom items -->
  <tr class="ashlar-table__spacer" aria-hidden="true">
    <td colspan="3" style="height: 3400px;"></td>
  </tr>
</tbody>
```

#### 2. Width Locking (`_lockColumnWidths`)
To stop columns moving as virtual scrolling swaps rows in and out, `ashlar-table` writes an owned `<colgroup>` with one `<col>` per column-header cell that has a box, plus inline `table-layout: fixed`: fluid percentages (`%`) when the measured cells fit the host, pixels (`px`) when they overflow it. Server-rendered rows are locked when parsed (any count), a virtual or windowed table on its first rendered rows; a header row without a box (stacked cards, hidden ancestor) defers it (retried on each width change and newly rendered window).
* **Re-lock:** while the table virtual-scrolls or is windowed, each animation frame compares the host's width and which header cells have a box with what the lock was measured for. On a change (a side panel narrows the table, a container query hides a column) the lock is dropped, natural widths are measured and the columns are locked again in the same frame — no flash, no work while only scrolling. A column hidden with no size change is picked up on the next scroll or resize. An SSR table that is not virtual-scrolling keeps its lock as taken; a data-driven table that leaves virtual scrolling (≤ 200 rows, no results) drops it and returns to automatic layout.
* **Opt-out:** an authored `<colgroup>` (even an empty one) is adopted as is — never locked, re-measured or removed. CSS `table-layout: fixed` (`.table-fixed` / `--table-layout: fixed`) also skips the lock. The table asks `ashlar-table:lock-columns` before every lock and writes a supplied lock into an adopted `<colgroup>`'s `<col>` elements.

#### 3. Locale-Aware Sorting
Text comparisons utilize `Intl.Collator` read from the document `<html lang>` tag (case-insensitive, ignoring diacritics). Status counters in the footer are localized via `Intl.NumberFormat`.

#### 4. Column Resize
Column resize is provided by the [`table-resize`](./table-resize.md) sub-component; it supplies widths through `ashlar-table:lock-columns` and asks for a new lock through `ashlar-table:request-relock`.

#### 5. Column Visibility
Column visibility is provided by the [`table-columns`](./table-columns.md) sub-component; it re-marks rows on `ashlar-table:rows-rendered` and asks for a new lock through `ashlar-table:request-relock` when a `<colgroup>` exists.

#### 6. Row Selection
Row selection is provided by the [`table-select`](./table-select.md) sub-component; it re-marks rows on `ashlar-table:rows-rendered` and emits `ashlar-table-select:change`.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard Navigation

* **Semantic Structure:** Leverages native `<table>` semantics for screen readers, updating `aria-busy` on the table host during loading transitions.
* **Search Focus Shortcut:** When wrapped in `[data-ashlar-table-coordinator]`, pressing `/` (Forward slash) moves focus instantly to the associated search input.
* **Ignored Spacers:** Virtual scroll spacer and placeholder elements are hidden from assistive technology via `aria-hidden="true"`.

---

### Common Pitfalls & Anti-patterns

> [!WARNING]
> 1. **Missing `<ul data-ashlar-sort>` in header:** Column sorting is provided entirely by [`sort`](./sort.md), composed inside the `<th>` (see markup above). `ashlar-table` never renders a sort control itself — an `<th>` without a `data-ashlar-sort` descendant is simply not sortable; no diagnostic is raised.
> 2. **Manual DOM Injection:** In Data-Driven mode, do not append table rows manually. Modifying dataset collections must go through the coordinator via `ashlar-table:set-data` events to preserve virtual scrolling and selected states.
> 3. **Unformatted SSR Sort:** Column sorting on dates or formatted currencies will fail if done via raw text. Always define `data-ashlar-value` attributes with raw values on `<td>` cells for proper sorting.
> 4. **Nested search / filter hosts:** Only events dispatched on the table root (or on its own `<table>`) count: a search or filter host nested inside the table (a column filter popover's option list in a `<th>`) bubbles its own `ashlar-search:change` / `ashlar-filter:change` through the table, and the table ignores those. Give the option search's clear button `data-ashlar-search-clear-for="<option list id>"`: a bare `data-ashlar-search-clear` inside the table resolves to the table's own search.


---

## 6. Flow Diagram & Lifecycle

### Lifecycle Sequence (Data-Driven Mode)

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Keyboard
    participant Coord as App Coordinator
    participant Table as ashlar-table Component
    participant DOM as DOM Tbody ([data-ashlar-table-body])

    Coord->>Table: Emit 'ashlar-table:set-data' with items array
    Note over Table: Runs internal _applyFilterAndSort()
    
    alt Array length > VIRTUAL_THRESHOLD (200)
        Table->>Table: Enable virtual scrolling (_enableVirtualScroll)
        Table->>DOM: Render visible viewport records + top/bottom spacers
    else Normal rendering
        Table->>Table: Disable virtual scrolling
        Table->>DOM: Render all array rows in tbody (_renderAll)
    end
    
    Table->>Coord: Emit 'ashlar-table:rendered'

    User->>DOM: Scroll table viewport
    DOM->>Table: Fire scroll listener (throttled via requestAnimationFrame)
    Table->>DOM: Recalculate visible indices and update spacer heights / rows
```

### Lifecycle Sequence (Windowed Mode)

```mermaid
sequenceDiagram
    autonumber
    participant User as User / Scroll
    participant Table as ashlar-table Component
    participant Cache as createWindowCache
    participant Coord as App Coordinator

    User->>Table: Scroll viewport
    Table->>Cache: ensure(startRow, endRow)
    Cache->>Cache: Stamp resident rows, compute missing range
    Cache->>Coord: requestPage → emit 'ashlar-table:request-data' { offset, limit, queryGen }
    Coord-->>Table: Emit 'ashlar-table:set-data' { data, offset, queryGen }
    Table->>Cache: ingest(detail)
    alt queryGen matches current generation
        Cache->>Cache: Splice page at offset, LRU-evict if over windowSize
        Cache->>Table: onChange → repaint
    else queryGen stale
        Cache->>Cache: Drop response
    end
```

---

### Table Rendering State Machine

```mermaid
stateDiagram-v2
    [*] --> Uninitialized : Element inserted in DOM tree
    Uninitialized --> Ready : Script parsed and registers component

    state Ready {
        [*] --> Idle : Awaiting data / Hydrating SSR rows
        Idle --> Loading : Receive ashlar-table:set-loading (true)
        Loading --> Idle : Receive ashlar-table:set-loading (false)
        
        Idle --> Rendering : Receive ashlar-table:set-data
        
        state Rendering {
            [*] --> CheckThreshold
            CheckThreshold --> RenderAll : Rows < 200
            CheckThreshold --> RenderVirtual : Rows >= 200
            
            RenderAll --> SuccessRender : Render done
            RenderVirtual --> SuccessRender : Viewport viewport render done
            
            CheckThreshold --> EmptyState : Empty dataset array
        }
        
        SuccessRender --> Idle
        EmptyState --> Idle
    }

    Ready --> [*] : Component destroy() method called
```

---

## 7. Related Components

* [`search`](./search.md) — drives table text matching via `ashlar-search:change` events.
* [`filter`](./filter.md) — controls column filter logic and active dropdown menus; dispatches `ashlar-filter:change`, consumed directly by SSR `ashlar-table` and `data-store`.
* [`sort`](./sort.md) — provides the column sort trigger buttons and dispatches `ashlar-sort:change`, which `ashlar-table` intercepts to reorder or re-request data.
* [`data-coordinator`](./data-coordinator.md) — generic coordinator bridging store datasets and connectors to `ashlar-table` inputs.
* [`data-store`](./data-store.md) — caches query collections and updates views.
* [`table-resize`](./table-resize.md) — column resize sub-component; supplies column widths through `ashlar-table:lock-columns`.
* [`table-columns`](./table-columns.md) — column visibility sub-component; re-marks rows on `ashlar-table:rows-rendered`.
* [`table-select`](./table-select.md) — row selection sub-component; re-marks rows on `ashlar-table:rows-rendered`.
