# ashlar-table

> Applied to a table container via `<div data-ashlar-table id="...">` or `<table>`. In SSR mode, it indexes server-rendered
> `<tbody>` rows, intercepting `search`, `filter`, and `sort` CustomEvents to filter or reorder rows in the DOM.
> In data-driven mode (`data-ashlar-table-source="coordinator"`), it emits `ashlar-table:request-data` and listens for `ashlar-table:set-data`,
> cloning `<template data-ashlar-template="...-row">` (or `<template data-ashlar-table-row>`), binding cells via `{{ field }}` and `data-ashlar-table-cell-attr`, and mounting rows into `<tbody>` with virtual scrolling or sliding-window pagination.

---

## 🧭 Philosophical Modes

1. **Server-Rendered (SSR) Seed Mode (0ms Boot Lag)**:
   Instead of generating thousands of heavy `<tr><td>` elements on the server (which freezes browser HTML parsers), the server embeds an authoritative JSON array inside `<script type="application/json">` (or pairs with a seeded `data-store`). `ashlar-table` ingests this dataset instantly with zero network requests.
2. **Cheetah / Glide Style DOM Row Recycling Pool**:
   Instead of destroying and recreating DOM rows on scroll (`innerHTML` or `replaceChildren`), `ashlar-table` maintains a bounded pool of `<tr>` elements sized to the visible scrollport height, measured row height, and `BUFFER_ROWS = 15` (typically ~35–50 rows in a standard viewport), updating compiled binding descriptors in place. Measured scroll and update numbers are tracked in [benchmarks/reactivity/results/RESULTS.md](../../benchmarks/reactivity/results/RESULTS.md).
3. **Legacy Server-Rendered (SSR) Markup Mode**:
   Hydrates standard, backend-printed HTML tables in-place. Reads the existing `<tbody>` rows once on load and layers sorting, filtering, text searches, and scroll virtualization on top of pre-rendered markup.
4. **Data-Driven Mode**:
   Operates as a dynamic presenter engine. Clones templates, interpolates double-curly braces (`{{ field }}`), manages checkbox selection lists, updates footers, and coordinates dataset requests via AJAX coordinators.

---

## 🏛️ Layer 1 vs Layer 2 Architecture

`ashlar-table` strictly operates as a **Layer 1 Component** (Data & DOM presenter):
- Manages internal data arrays, virtual scroll rendering, sliding window cache, row template cloning, cell formatting, and selection state.
- Responds to command/request events (`ashlar-table:set-search`, `ashlar-table:set-data`, `ashlar-table:set-loading`, `ashlar-table:request-clear-filters`, `ashlar-table:request-clear-selection`).
- Emits lifecycle notifications (`ashlar-table:ready`, `ashlar-table:rendered`, `ashlar-table:filter`, `ashlar-table:sorted`, `ashlar-table:select`).

External UI controls (`search`, `filter`, filter header buttons, clear buttons, keyboard focus shortcuts) are orchestrated by **Layer 2 Coordinator** [`table-coordinator`](../table-coordinator/README.md).

---

## 📦 Minimal Blueprint

### 1. SSR / Markup Mode
```html
<div id="employees-table" data-ashlar-table>
  <template data-ashlar-table-empty>
    <article class="ashlar-table__empty-state">
      <h3>No matches found</h3>
      <button type="button" data-ashlar-table-clear>Clear filters</button>
    </article>
  </template>

  <table>
    <thead>
      <tr>
        <th>Name
          <ul data-ashlar-sort="employees-table"><li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li><li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li><li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li></ul>
        <!-- Icon mapping is state-based, not direction-based — see components/sort/README.md "Icon convention". -->
        </th>
        <th>Salary</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Dalibor Sojic</td>
        <td data-ashlar-value="120000">$120,000</td>
      </tr>
    </tbody>
  </table>
</div>
```

### 2. Data-Driven Mode
```html
<section data-ashlar-table="products" data-ashlar-table-source="products" id="products-table">
  <table>
    <thead>
      <tr>
        <th data-ashlar-table-col="name">Product Name</th>
        <th data-ashlar-table-col="category">Category</th>
      </tr>
    </thead>
    <tbody data-ashlar-table-body></tbody>
  </table>

  <!-- Initial Loading State Template -->
  <template data-ashlar-template="products-loading">
    <article data-ashlar-empty-state="loading">
      <svg class="icon ashlar-ajax-spinner" aria-hidden="true"><use href="#ashlar-icon-loader-2"></use></svg>
      <p>Loading products...</p>
    </article>
  </template>

  <!-- Row Template -->
  <template data-ashlar-template="products-row">
    <tr data-ashlar-table-row>
      <td>{{ name }}</td>
      <td>{{ category }}</td>
    </tr>
  </template>

  <footer>
    <span>Showing <span data-ashlar-table-filtered>0</span> of <strong data-ashlar-table-total>0</strong> products</span>
    <!-- Background Loading Indicator (hidden by default, displayed during re-fetching) -->
    <div data-ashlar-table-loading class="table-loading hidden" aria-hidden="true">
      <svg class="icon ashlar-ajax-spinner"><use href="#ashlar-icon-loader-2"></use></svg>
    </div>
  </footer>
</section>

### 3. Injected JSON Seed Mode (0ms Network, Recycled DOM Row Pool)
```html
<section data-ashlar-table-coordinator>
  <ul data-ashlar-data-coordinator="seed-docs" id="seed-table-coordinator" hidden>
    <li data-ashlar-data-store="seed-docs"
        data-ashlar-data-store-seed="seed-docs-data"
        data-ashlar-data-store-indexes="department,status,priority"
        data-ashlar-data-store-search-fields="title,department,owner,status,priority"
        id="seed-docs"></li>
  </ul>

  <!-- Injected JSON Dataset (e.g. 10,000 records) -->
  <script type="application/json" id="seed-docs-data">
    [
      { "id": 1, "title": "Security Policy", "department": "IT", "status": "Approved", "owner": "Alice", "file_size": 11112, "file_size_display": "10.9 KB", "updated_at": 1776339624, "updated_display": "2026-04-16" }
    ]
  </script>

  <!-- Table Viewport with Recycled DOM Row Pool -->
  <section data-ashlar-table="seed-docs"
           data-ashlar-table-source="seed-docs"
           data-ashlar-table-selectable
           id="seed-table"
           class="data-table-demo"
           style="max-height: 540px; overflow-y: auto;">
    <table>
      <thead>
        <tr>
          <th data-ashlar-table-col-select style="width: 40px;"></th>
          <th data-ashlar-table-col="title">Title</th>
          <th data-ashlar-table-col="department">Department</th>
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

    <!-- Row Template Cloned Once for the Pool (~38 rows) -->
    <template data-ashlar-template="seed-docs-row" data-ashlar-table-row>
      <tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
        <td><input type="checkbox" data-ashlar-table-row-select></td>
        <td><strong>{{ title }}</strong></td>
        <td>{{ department }}</td>
      </tr>
    </template>
  </section>
</section>
```
```

> Row templates support `{{ field }}` (text and attribute values) and
> `data-ashlar-table-cell-attr="field:attr"` (attributes) only. Both stay bound to
> the row: on every data change a value is written only when it differs from the
> last one written, and a `null` or missing value prints as an empty string (a
> cell attribute goes back to what the template carried). `data-ashlar-field` is
> **not** processed in rows (the row pipeline never calls `fill()`); it would
> sit inert in the DOM.

### 4. Windowed Data-Driven Mode

A bounded sliding window over a large remote dataset. The table sits in a bounded `overflow-y: auto` scroll container.

```html
<section id="docs-table" data-ashlar-table="docs" data-ashlar-table-source="docs"
         data-ashlar-table-selectable
         data-ashlar-table-window="1000" data-ashlar-table-window-page="200" data-ashlar-table-count="10000">
  <table>
    <thead>
      <tr>
        <th data-ashlar-table-col-select></th>
        <th data-ashlar-table-col="title">Title</th>
      </tr>
    </thead>
    <tbody data-ashlar-table-body></tbody>
  </table>
  <template data-ashlar-template="docs-row">
    <tr data-ashlar-table-row>
      <td><input type="checkbox" data-ashlar-table-row-select></td>
      <td>{{ title }}</td>
    </tr>
  </template>
</section>
```

---

When the table has no row template, it parses `record.html` as application markup. Supply this field only from a controlled renderer that escapes untrusted values and sanitizes any user-authored HTML. For ordinary records, bind structured fields through a row template. See [Fragment trust boundary](../../docs/architecture/security.md#5-ajax-fragment-trust-boundary).

## 🛠️ Attributes Reference

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-table` | Root wrapper | Component identifier. Target must carry a unique `id`. |
| `data-ashlar-table-source` | Root wrapper | Opt-in address for Data-Driven Mode: matches `data-ashlar-data-coordinator` (or its child `data-store` `id` when the coordinator has no explicit name). Observable at runtime. |
| `data-ashlar-table-selectable` | Root wrapper | Enables checkbox-based row selections. Observable at runtime. |
| `data-ashlar-table-sticky` | Root wrapper or `<table>` | Controls sticky positioning of `<thead>`, toolbar, and `<footer>`. Enabled by default; set `"false"` to opt out (`position: static`). |
| `data-ashlar-table-window` | Root wrapper | Opt-in sliding window for Data-Driven Mode; value = resident-row cap (default 1000). Requires `data-ashlar-table-source`. |
| `data-ashlar-table-window-page` | Root wrapper | Rows requested per page in windowed mode (default 200). |
| `data-ashlar-table-window-threshold` | Root wrapper | Prefetch margin in rows before an unloaded page boundary (default 25). |
| `data-ashlar-table-count` | Root wrapper | Declared unfiltered grand total for a windowed table. |
| `data-ashlar-table-resize` | Root wrapper | Opt-in column resize: `"independent"` (table width follows) or `"adjacent"` (next column gives or takes the difference). Absent, bare, or invalid leaves resize off. |
| `data-ashlar-table-widths` | Root wrapper | Comma-separated pixel widths, one per column-header cell; written once when a drag ends, persistable via `data-ashlar-persist`. |
| `data-ashlar-table-col-min` | `<th>` | Minimum width in pixels of a resizable column (default `max(40, computed CSS min-width)`). |
| `data-ashlar-table-col-max` | `<th>` | Maximum width in pixels of a resizable column (default none). |
| `data-ashlar-table-col-resize` | `<span>` inside `<th>` | Resize handle written into each resizable `<th>` by the table (`role="separator"`, `aria-orientation="vertical"`). |
| ~~`data-ashlar-table-search`~~ | — | **Removed.** Drive the search input with `data-ashlar-search-for="<tableId>"` — `ashlar-table` consumes `ashlar-search:change` directly in SSR mode only; data-driven mode relies on `ashlar-table-coordinator` to translate it into `ashlar-table:set-search`. |
| `data-ashlar-table-col="field"` | `<th>` | Maps column header to data object field keys. |
| `data-ashlar-value` | `<td>` | Raw machine value behind a formatted cell — sorting/filtering operate on this, not the displayed text. Read via `core.readValue`. |
| `data-ashlar-sort` | `<ul>` inside `<th>` | Sort control — see [`sort`](../sort/README.md). Omit `data-ashlar-sort-field` on SSR columns (index fallback); set it on data-driven columns (must match `data-ashlar-table-col`). |
| `data-ashlar-table-col-filter` | `<button>` | JS id hook — identifies the filter button in a `<th>`. Pair with `data-ashlar-popover-for` to open the filter popover. |
| `data-ashlar-table-col-select` | `<th>` | Header checkbox column selector. |
| `data-ashlar-table-row` | `<tr>` | Target row container in row templates. |
| `data-ashlar-table-row-select` | `<input>` | Selection checkbox in row templates. |
| `data-ashlar-table-row-action="name"`| `<button>` | Action button trigger in row templates. |
| `data-ashlar-table-loading` | Indicator / Template | Loading indicator element in footer (revealed during background re-fetch) or loading state template. |
| `data-ashlar-table-empty` | `<tr>` / Template | Written by ashlar-table on the rendered empty and loading placeholder row. sort and filter skip rows that carry it. Author it on a hand-written placeholder row in a plain table. On a `<template>` it holds the empty-state content. |

---

## ⚡ DOM Events

### Emitted Events

- **`ashlar-table:ready`** `{ total }`  
  Fired after the initial DOM rows are parsed.
- **`ashlar-table:request-data`** `{ table, sort, filters, search }` (windowed: also `{ offset, limit, queryGen }`)  
  Requests a fresh dataset when sort, filter, or search is changed (Data-Driven mode).
- **`ashlar-table:rendered`** `{ table, total, visible }`  
  Fired after a dynamic template render finishes drawing.
- **`ashlar-table:row-click`** `{ table, id, record }`  
  Fired when clicking on row contents.
- **`ashlar-table:row-action`** `{ table, id, action, record }`  
  Fired when clicking row buttons. The click continues to bubble, so the same
  button may additionally carry a document-delegated trigger such as
  `data-ashlar-modal-for` or `data-ashlar-fill-form`.

### Received Events

- **`ashlar-table:set-data`** `{ data, total, filtered, filterOptions }` (windowed: also `offset`, `queryGen`)  
  Applies the payload array and triggers rendering.
- **`ashlar-table:set-loading`** `{ loading }`  
  Toggles the visual loading dimmed state overlay.
- **`ashlar-table:request-invalidate`** `{ query }`  
  Sent by `data-coordinator` to windowed tables when the query changed; restarts the window at page 0.
- **`ashlar-table:request-revalidate`** `{ query }`  
  Sent by `data-coordinator` to windowed tables when the data changed; re-requests the current page.

- **`ashlar-table:page-failed`** `{ offset }`  
  Sent by `data-coordinator` to windowed tables when a page query failed; releases that offset from the window cache so the next scroll or resize pass can request it again (no automatic retry).
- **`ashlar-table:request-clear-selection`**  
  Clears `selectedIds`, unchecks rendered row checkboxes and the header select-all control, updates footer counters, and emits `ashlar-table:select` with `count: 0`.


---

## Column Filters

Column filters use static authored markup — a `[data-ashlar-popover]` block containing `[data-ashlar-filter]` checkboxes. `filter` dispatches cancelable `ashlar-filter:change` directly.

### What ashlar-table does

- **SSR Mode (`!this.isDataDriven`)**: `ashlar-table` listens for `ashlar-filter:change` directly on its root element. It calls `e.preventDefault()` (preventing `filter`'s default child-hiding DOM mutation), updates its in-memory `_columnFilters[key]`, runs `_applyFilterAndSort()`, `_render()`, and `_updateFooter()`, and dispatches `ashlar-table:filter`.
- **Data-Driven Mode (`this.isDataDriven`)**: `ashlar-table` does not filter locally — `data-store` intercepts `ashlar-filter:change` on the shared store, updates `query.filters[key]`, and `data-coordinator` re-serves updated datasets to the table via `ashlar-table:set-data`.
- **Header Indicator**: The funnel's active look is pure CSS: `[data-ashlar-table-col-filter]:has(+ [data-ashlar-popover] [data-ashlar-filter-values])`, applied by `@mixin table-filter` → `table-filter-active`. Author the filter popover immediately after the funnel button, inside the `<th>`.
- **URL Query Synchronization (`data-ashlar-query`)**: Adding `data-ashlar-query` to the search input (`data-ashlar-query="search"` or `q`), sort controls (`data-ashlar-query="sort"`), or column filter lists (`data-ashlar-query="department"`) synchronizes the table's state to browser URL search parameters (`?search=...&department=...&sort=...`) via `history.replaceState`. Works out-of-the-box in both SSR and Data-Driven modes without custom page coordinators.

### What ashlar-table does NOT do

- Does not generate filter dropdown markup.
- Does not track which options exist in the dataset.
- Does not handle mutual exclusion of checkboxes (`filter` owns that).

### Markup contract

```html
<!-- th attribute maps filter key → column -->
<th data-ashlar-table-filter-col="department">
	Department
	<button type="button"
	        data-ashlar-table-col-filter
	        data-ashlar-popover-for="filter-dept"
	        aria-label="Filter department">
		<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
	</button>
	<!-- Popover: immediately after its trigger, inside the <th> (native top layer: never moved, never clipped) -->
	<div data-ashlar-popover id="filter-dept">
		<search aria-label="Filter departments">
			<input type="search" data-ashlar-search-for="filter-dept-list" placeholder="Search...">
			<button type="button" data-ashlar-search-clear data-ashlar-search-clear-for="filter-dept-list" aria-label="Clear search"><svg class="icon"><use href="#ashlar-icon-x"></use></svg></button>
		</search>
		<ul id="filter-dept-list" data-ashlar-search="" data-ashlar-filter="my-table" data-ashlar-search-items="label">
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-reset checked> All</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Engineering"> Engineering</label></li>
		</ul>
	</div>
</th>
```

Options come from the domain (backend enum or lookup), never derived from the dataset. Include options that may have zero matches — they represent valid domain states.

### Clear-all

**SSR mode:** `data-ashlar-table-clear` on a button inside the table wrapper. Clears search term and all `[data-ashlar-filter]` containers targeting this table.

**Data-driven mode:** `data-ashlar-table-clear-all` on a button. Resets `currentFilters`, resets the search and the filter controls (including range roots), and calls `_requestData()`. The funnel's active look disappears because the filter removes `data-ashlar-filter-values`; no class is involved.

---

## Column Resize

Opt in with `data-ashlar-table-resize="independent"` or `data-ashlar-table-resize="adjacent"` on the table host. Absent, bare, or invalid values leave resize off (invalid values emit a dev warning).

- **Modes:**
  - `independent` — `<col>` widths are written in `px` and `table.style.width` follows their sum; the table may be narrower or wider than its host. The host switches to `overflow-x: auto` (trade-off: a non-virtual independent table's sticky header sticks to the host, not the page).
  - `adjacent` — `<col>` widths are percentages of their sum and table width stays untouched, so total width follows the host. The last column has no handle.
- **Widths attribute (`data-ashlar-table-widths`):** Comma-separated positive pixel numbers, one per column-header cell, indexed into the last `thead` row (`this.ths`). A wrong count, non-number, or value `<= 0` ignores the whole attribute without rewriting it. The attribute is written once at drag end, never per frame; columns without a box at commit keep their previous stored value, else their resolved minimum. Reordering columns invalidates positional widths.
- **Handles & min/max:** Every `<th>` in the last `thead` row gets a handle except `colSpan > 1`, `min >= max`, and the last cell in `adjacent` mode. Grouped upper `thead` rows get no handles; a `thead` whose last row has fewer `<th>` than columns (due to upper `rowspan`) is outside the contract. Default min is `max(40, computed CSS min-width)` so buttons are never squeezed out; default max is none.
- **Authored `<colgroup>`:** Adopted and written with `col.style.width` when resize is on; requires exactly one `<col>` per `<th>`, else warns and skips resize for that table. On `destroy()`, authored `<col>` widths stay.
- **Persistence:** Add `data-ashlar-persist` on the table host (requires an `id` or `data-ashlar-persist="key"`). Stored value beats an authored attribute; clamping happens only when applied.
- **Card mode:** `@mixin table-responsive` resets both `table-layout: auto !important` and `width: auto !important`.

---

## Virtual Scrolling & Large Datasets

For large datasets, `ashlar-table` automatically activates DOM row virtualization (`calculateVirtualWindow`) when the row count exceeds `VIRTUAL_THRESHOLD` (200 rows). It mounts top/bottom spacer elements and maintains a recycled pool of ~35–50 rows in the DOM corresponding to the active scroll viewport, providing smooth 60fps scrolling over tens of thousands of records. A data change matches the pool to the records by `id`, so rows keep their element, focus, typed text and component instances; scrolling recycles pool rows by position.

**Scroll container.** Any element may scroll the table: an element around the `<table>`, the component itself, an ancestor, the page, or several of them one inside the other. They are found automatically and need no configuration; see [`createVirtualScroll`](../core/README.md#createvirtualscrollconfig). A table that gets its data inside a hidden panel is measured when the panel is shown.

For remote datasets, an opt-in sliding window is available — see Windowed cache mechanics. The window lives in the table (`core.createWindowCache`), not in `data-store`: the table requests pages from its source by position and evicts rows that leave the window.

---

## 🔧 Internals

Source: `components/table/table.js`. Sort is a separate, co-loaded component — see `components/sort/sort.js`. Imports from `core`: `cloneTemplateScoped`, `dispatch`, `registerComponent`, `readValue`, `detectValueType`, `compareValues`, `compileTokens`, `applyTokens`, `reorderChildren`, `warnDuplicateKeys`, `createKeyPool`, `htmlRecordKey`, `createVirtualScroll`, `calculateVirtualWindow`, `keepScrollPosition`.

### Mode detection & lifecycle

- `this.isDataDriven` reflects the presence of `data-ashlar-table-source` and transitions live when that attribute is added, changed, or removed.
- **SSR**: reads `<tbody>` rows once at bootstrap, retains each authored `<tr>` element (`entry.el`) in `_data`, and re-sorts/filters those live elements via `reorderChildren` on `ashlar-search:change`, `ashlar-sort:change`, and `ashlar-filter:change`. No row template is needed at any number of rows: see [Row reuse](#row-reuse).
- **Data-driven**: `isLoaded = false` until the first `ashlar-table:set-data`. If `<tbody>` already has rows (hybrid), they're parsed synchronously first — instant local sort/filter/search response before the authoritative dataset arrives. When the background sync lands, `_vStart`/`_vEnd` reset to `-1` and virtual scroll re-initializes against the full dataset.
- **Loading state**: In Data-Driven mode with no initial rows, `_showLoadingState()` immediately renders the loading state template and sets `aria-busy="true"`, preventing empty-state flash before data arrives. When `_initialLoaded = true`, subsequent `ashlar-table:set-loading {loading:true}` events preserve existing rows, toggle `.ashlar-table--loading`, and display the `[data-ashlar-table-loading]` footer indicator. `ashlar-table:set-data` clears loading state automatically.

### DOM mutations

| Phase | Mutation |
|---|---|
| Initial load (data-driven) | Clones loading template into `<tbody>` with `colspan`, sets `aria-busy="true"` on wrapper |
| `set-loading` (subsequent) | `.ashlar-table--loading` on wrapper, toggles `[data-ashlar-table-loading]` in footer, sets `aria-busy` |
| `set-data` / sort / filter / search | data-driven: rows are matched to records by id and updated/reused in place, new records get a cloned template (or parsed `record.html`) row, rows of records that left are removed, `reorderChildren` moves only rows that changed place; SSR: authored `<tr>` elements reordered via `reorderChildren`; footer counters (`data-ashlar-table-total` / `-filtered` / `-selected`) updated; `[data-ashlar-table-loading]` hidden |
| sort click | `data-ashlar-sort-state` on the `[data-ashlar-sort]` element, owned entirely by `sort` — `ashlar-table` never touches it |

### Row reuse

In data-driven mode a row belongs to the record with its `id`. A delivery (`set-data`, a sort, a filter, a search, a window page, a scroll) keeps every row whose record is still shown:

- **Plain (up to 200 rows) and windowed**: rows already in the body are matched to records by `String(id)` (the n-th record with an id takes the n-th row that shows it; records without an id are matched by occurrence). A matched row is rewritten in place by `_bindRow`, an unmatched record gets a new row, rows of records that left are removed, and `reorderChildren` moves only the rows that changed place. Placeholders for rows that are not loaded yet are rebuilt on every render; they hold no state.
- **Virtual pool (over 200 rows)**: on a data change the pool is matched by id the same way and the rows left over are recycled for the new records; while scrolling, `_shiftRowPool` rotates the pool by position, so a scroll only rewrites the rows that entered the window.
- `_bindRow` is the only place that makes a row show a record, for new and reused rows alike: `applyTokens` writes the `{{ }}` bindings, then the `data-ashlar-table-cell-attr` bindings, the id attribute and the selection (class and checkbox, both directions). A binding is written only when its value differs from the last value it wrote, so an unchanged cell, a formatted `number` / `date` cell included, gets no DOM mutation.
- A `null` or missing value prints as an empty string; a cell attribute whose value becomes `null` or missing returns to what the template carried.
- A bound `value` attribute also sets the control's `.value`: a typed-in input shows a changed bound value and keeps its text while the bound value is unchanged.
- Duplicate ids: every record gets a row; when `isDevMode(tbody)` is true one `console.warn` per render names the keys.
- **Template rows without `{{ }}` tokens** (column-mapped via `<th data-ashlar-table-col="field">` and/or `data-ashlar-table-cell-attr`) are matched by `id` the same way and updated in place by `_bindRow`.
- **Data-driven `record.html` rows** (when no row `<template>` is authored) are keyed via `htmlRecordKey(record, 'data-ashlar-table-row-id')` (`record.id`, root `data-ashlar-table-row-id`, or root `id`). Unaffected rows (`tr._ashlarHtml === record.html`) keep their exact `<tr>` element, focus, typed text, listeners, selection, and nested components across plain, virtual (`> 200`), and windowed modes. When a keyed row's own `record.html` string changes, only that single `<tr>` is re-parsed; unkeyed `record.html` rows preserve visible elements while scrolling the same dataset and are replaced cleanly across distinct `set-data` payloads.
- **Rows from the server** retain the exact `<tr>` element the server wrote (`entry.el`) across boot, sort, search, filter, virtual scrolling (`> 200`), and `destroy()` (wrapped in `keepScrollPosition` outside virtual scroll). A server row is never recycled for another record, and selection is reconciled from `selectedIds` on every render. A table with a source shows its pre-rendered server rows the same way until its first `set-data` delivery replaces them.
- `destroy()` of a server-rendered table above 200 rows puts all rows of the current filter and sort back in the body.
- Two bindings on the same element and attribute (`{{ }}` and `data-ashlar-table-cell-attr`) are not defined.
- `destroy()` also stops the start-up `ashlar-table:request-data` of a table destroyed in the task it was built in.

### Sort integration (`sort`)

Sort is fully owned by the standalone [`sort`](../sort/README.md) component — `ashlar-table`
only listens for its `ashlar-sort:change` event on itself, in both modes:

- **SSR** — `e.preventDefault()`, re-sorts the in-memory `_data` cache using `row.values[colIndex]`
  (raw `readValue` per cell, type inferred once via `core.detectValueType`), re-renders, keeps
  emitting `ashlar-table:sorted`.
- **Data-driven** — `e.preventDefault()`, sets `currentSort = { field, direction }` (or `null` on
  `direction: 'none'`), calls `_requestData()`.

`ashlar-table` never writes `data-ashlar-sort-state` and never persists sort state — both are `sort`'s
own responsibility (`data-ashlar-persist` goes on the `[data-ashlar-sort]` element itself, not the table
wrapper — see `components/sort/README.md`).

### Search integration (`search`)

SSR mode also self-binds `ashlar-search:change` directly on itself, mirroring `ashlar-sort:change` above — an SSR table with a `[data-ashlar-search-for="<its own id>"]` input works standalone, no coordinator required. Only events dispatched on the table root (or on its own `<table>`) count: a search or filter host nested inside the table (a column filter popover's option list in a `<th>`) bubbles its own `ashlar-search:change` / `ashlar-filter:change` through the table, and the table ignores those. Give the option search's clear button `data-ashlar-search-clear-for="<option list id>"`: a bare `data-ashlar-search-clear` inside the table resolves to the table's own search. Data-driven mode relies on `ashlar-table-coordinator` translating `ashlar-search:change` into `ashlar-table:set-search` — do not wrap an SSR table in `[data-ashlar-table-coordinator]`, it will double-process search.

**Search-only SSR tables skip `ashlar-table` entirely.** If the table has no
sort, no column filters, and no `data-ashlar-table-source` — just pre-rendered
rows plus a search box — bind `search` directly to the `<table>`
(`data-ashlar-search`, `data-ashlar-search-items="tbody tr"`) and omit `data-ashlar-table`
altogether. See [`search`'s SSR table section](../search/README.md) and
`demo/admin/src/pages/table.html` for the canonical markup. `ashlar-table` is
only needed once sort, column filters (`data-ashlar-table-filter-col`), or
data-driven rows enter the picture — see `demo/admin/src/pages/table-filter.html`
and `demo/admin/src/pages/table-api.html`. The two shapes never combine on
the same target: `ashlar-table` calls `preventDefault()` unconditionally on
`ashlar-search:change`, and since `dispatchCancelable` bubbles, that supersedes
`search`'s own DOM-filter path the instant `data-ashlar-table` is present.

### MutationObserver flow (`ashlar-table.js`)

A single observer on `document.body`: new `data-ashlar-table` root injected → `new ashlarTable(node)`; elements injected inside a live root → local rescan (no full re-init); `data-ashlar-table-window`, `-window-page`, `-window-threshold` and `-count` changes on a live table are applied through the shared attribute observer (see Windowed cache mechanics).

### Column resize

The existing column width lock remains the only writer of an owned `<colgroup>`. When resize is on and `data-ashlar-table-widths` is valid, `_lockColumnWidths` builds `<col>` elements from `storedColumnLock(...)` instead of natural measurements, so relocks re-apply user widths and `_disableVirtualScroll` keeps the lock while stored widths exist.

- **Drag flow:** `createResize` (from `core/resize.js`) → `_startColumnDrag` (locks if needed, measures, computes `adjacentLimits` in adjacent mode) → `_moveColumnDrag` (rAF-batched `_paintColumnWidths`, inline `<col>` / `table.style.width` only) → `_endColumnDrag` (writes `data-ashlar-table-widths` once on commit; canceled drag restores start widths).
- **No events by design:** The committed `data-ashlar-table-widths` attribute is the observable state surface (`persist` and coordinators observe it directly); in-progress dragging is private runtime state shown only via `:active`.

### Virtual scroll row height

`_rowHeight` is measured once, from the first rows that exist (`_parseRows`, else `_enableVirtualScroll`). While virtual scrolling is active, a window `resize` and a change of the component's own width (a sidebar that opens, a hidden panel that is shown) set a flag in the same animation frame as scroll. The next `_renderVirtual` re-measures the pitch of the rendered block (first to last pool row) before it writes anything. If the pitch changed, for example because a media query turned rows into stacked cards, the window is recomputed and the scroll position moves so the record at the top of the viewport stays there. `calculateVirtualWindow` still assumes uniform rows, so the pitch is an average.

Column widths are locked so the rows swapped in and out while scrolling cannot move the columns: an owned `<colgroup>` with one `<col>` per column-header cell that has a box, plus inline `table-layout: fixed`. The widths are percentages when the measured cells fit the host and pixels when they overflow it. Server-rendered rows are locked when they are parsed, whatever their count (an SSR table, or the first rows of a data-driven table); a virtual or windowed table locks on its first rendered rows. A header row without a box (stacked cards, a hidden ancestor) defers the lock; a virtual or windowed table retries it on each width change and each newly rendered window.

While a table virtual-scrolls (more than 200 rows, or windowed), every animation frame compares the host's width and which column-header cells have a box with what the lock was measured for. When either changed (a side panel narrows the table, a container query hides a column), the lock is dropped, the natural widths of the rendered rows are measured and the columns are locked again in the same frame, before the pitch re-measure above, so nothing flashes. The width is read after the lock is in place, so a host whose width follows the table does not take its own lock for a change. A column hidden without any change to the table's size is picked up on the next scroll or resize. An SSR table that is not virtual-scrolling keeps its lock as it was taken. A data-driven table without server-rendered rows that renders 200 rows or fewer stays on automatic layout; one hydrated from server-rendered rows keeps the lock taken in `_parseRows`, and one that leaves virtual scrolling (200 rows or fewer, no results) drops its lock.

**Opting out.** An authored `<colgroup>`, even an empty one, is adopted as is: `ashlar-table` never locks, measures again or removes it, and the table keeps the layout its CSS gives. CSS `table-layout: fixed` (`table.table-fixed`, `--table-layout: fixed`) also skips the lock.

### Windowed cache mechanics

Backed by `core.createWindowCache` — the table owns the cache instance, not the full dataset:

- LRU eviction by touch-recency (not viewport distance) once resident rows exceed `windowSize`.
- `_renderWindowed()` builds the visible slice on every pass whose range changed (spacer rows, `tr.ashlar-table__placeholder` rows for non-resident logical rows, `_buildRow` rows for resident ones), then calls `cache.ensure(startRow, endRow)`. Placeholders are blank static rows, no shimmer.
- `requestPage` dispatches `ashlar-table:request-data` with `{offset, limit, queryGen}`; `cache.ingest()` consumes the matching `ashlar-table:set-data {offset, queryGen}` and splices the page in. A response whose `queryGen` doesn't match the cache's current generation is dropped — the guard against a stale sort/filter/search response landing after a newer query superseded it.
- Live reconfiguration routes through `configure()`/`setGrandTotal()`: enabling `data-ashlar-table-window` on an initialized non-windowed table seeds the cache from resident rows (honoring `data-ashlar-table-count` if present, else the resident count); removing it destroys the cache and re-issues a full `ashlar-table:request-data` (no `offset`/`limit`) to repopulate non-windowed.
- **Query changes**: `ashlar-sort:change`, `ashlar-search:change`/`ashlar-table:set-search`, `ashlar-table:request-clear-filters` and `ashlar-table:request-invalidate` call `cache.invalidate(query)`. New `queryGen`, page 0 requested, current rows stay visible (`.ashlar-table--loading`) until the first accepted response swaps them. `ashlar-table:request-revalidate` re-requests the page at the current scroll position.
- **Failed page**: `ashlar-table:page-failed {offset}` calls `cache.release(offset)`. No render, no automatic retry; the next `ensure()` pass over that range re-requests the page.
- **Selection**: per-row selection is keyed by record id and survives eviction. The header select-all is hidden (`hidden`) in windowed mode because only resident rows exist.
- **Footer**: `data-ashlar-table-total` = grand total, `data-ashlar-table-filtered` = logical (filtered) total.
- **Requires** data-driven mode; a `data-ashlar-table-window` on an SSR table is ignored.

### Filter options — `{value, label}` shape

`filterOptions` in `ashlar-table:set-data` accepts per-field arrays mixing plain strings (`'Draft'` — used as both raw value and label) and `{value, label}` objects (`{value:'true', label:'Active'}` — label renders in the dropdown, raw `value` is echoed verbatim in `ashlar-table:request-data` filters). This lets a column filter on a raw boolean/enum field (`data-ashlar-table-col="active"`) while displaying a human-readable computed field in the row template (`{{ status_display }}`) — no app-side label↔value translation needed.

### Sticky header/footer

`@include ashlar-table-toolbar` / `@include ashlar-table-footer` mixins (in `theme/components/_ashlar-table.scss`) pin the header/footer flush at the scroll container's bounds, with fallback rules targeting direct-child `[data-ashlar-table] > header` / `> footer`.
