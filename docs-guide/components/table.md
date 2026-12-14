---
title: Table
summary: Renders high-performance SSR and Data-Driven tables with virtual row recycling, sliding-window server paging, column sorting, filtering, selection, and loading/empty states.
since: 3.0
order: 40
---

# Table

> Wrap a `<table>` in `<div data-ashlar-table="name">`—in SSR mode it parses server-rendered `<tbody>` rows for local search, column filtering, sorting, selection, and virtual scrolling; add `data-ashlar-table-source` to switch live into Data-Driven mode backed by [`data-coordinator`](./data-coordinator.md) or custom JSON templates.

## When to use it

- Structured tabular grids needing column sorting ([`sort`](./sort.md)), column filtering ([`filter`](./filter.md)), row multi-select, sticky headers, or smooth scrolling over hundreds/thousands of rows.
- Very large server datasets using sliding-window virtualization (`data-ashlar-table-window`).
- Plain server-rendered tables that *only* need text search (no sort, no filters, no data source) do not need `data-ashlar-table`—bind [`search`](./search.md) directly on `<table>` (`data-ashlar-search` + `data-ashlar-search-items="tbody tr"`).
- Non-tabular cards or feed items belong in [`list`](./list.md).

## Quick start

Server-rendered mode works immediately on existing `<tbody>` markup (omit `data-ashlar-sort-field` on `<ul data-ashlar-sort>` inside `<th>` so it falls back to `th.cellIndex`, and use `data-ashlar-value` on formatted numbers/dates for accurate sorting):

```html
<div id="employees-table" data-ashlar-table="employees">
	<template data-ashlar-table-empty>
		<p>No matching employees. <button type="button" class="btn btn-sm" data-ashlar-table-clear>Reset</button></p>
	</template>

	<table>
		<thead>
			<tr>
				<th>
					<span>Name</span>
					<ul data-ashlar-sort="employees-table" data-ashlar-sort-state="none">
						<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending">Sort</button></li>
						<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending">↑</button></li>
						<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort">↓</button></li>
					</ul>
				</th>
				<th>
					<span>Salary</span>
					<ul data-ashlar-sort="employees-table" data-ashlar-sort-state="none">
						<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending">Sort</button></li>
						<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending">↑</button></li>
						<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort">↓</button></li>
					</ul>
				</th>
			</tr>
		</thead>
		<tbody>
			<tr><td>John Doe</td><td data-ashlar-value="120000">$120,000</td></tr>
			<tr><td>Jane Smith</td><td data-ashlar-value="85000">$85,000</td></tr>
		</tbody>
	</table>
</div>
```

## How it works

`table` runs in **SSR mode** by default and switches live to **Data-Driven mode** whenever `data-ashlar-table-source` is present:

- **SSR mode:** Parses `<tbody>` rows (including `[data-ashlar-value]` values via `readValue()`, action-excluded search text, and non-Ashlar `data-*` row attributes), locks column widths via `<colgroup>` so virtual scrolling stays jitter-free, and handles `ashlar-search:change`, `ashlar-filter:change`, and `ashlar-sort:change` locally using locale-aware `Intl.Collator` and typed numeric comparison (`detectValueType`).
- **Data-Driven mode (`data-ashlar-table-source="<id>"`):** Emits `ashlar-table:request-data` and waits for `ashlar-table:set-data` (`{ data, total, filtered, search?, offset?, queryGen? }`). Rows render from `<template data-ashlar-template="<name>-row">` using `{{ field }}` tokens, `data-ashlar-table-cell-attr="field:attr"` attribute bindings, column-matched `th[data-ashlar-table-col]` cell text, or raw `record.html` when no row template exists. Matching rows by `id` reuses DOM nodes in place, preserving focus and child components and writing only changed fields.
- **Virtual & Windowed scrolling:** Datasets larger than `200` rows automatically activate viewport row recycling with `.ashlar-table__spacer` rows. Adding `data-ashlar-table-window="<cap>"` in Data-Driven mode backs the scrollport with an LRU `createWindowCache`, fetching aligned pages on demand, rendering `.ashlar-table__placeholder` rows while slices load, and hiding the global select-all checkbox (per-row selection persists across eviction).

## Examples

### Data-Driven table with row template, selection, and loading/empty templates

Pair a table with a [`data-coordinator`](./data-coordinator.md), sort headers carrying `data-ashlar-sort-field`, a row template, and footer counters:

```html
<section data-ashlar-table-coordinator>
	<div id="orders-table" data-ashlar-table="orders" data-ashlar-table-source="orders-coord" data-ashlar-table-selectable>
		<table>
			<thead>
				<tr>
					<th data-ashlar-table-col-select></th>
					<th data-ashlar-table-col="customer">
						<span>Customer</span>
						<ul data-ashlar-sort="orders-table" data-ashlar-sort-field="customer" data-ashlar-sort-state="none">
							<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending">Sort</button></li>
							<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending">↑</button></li>
							<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort">↓</button></li>
						</ul>
					</th>
					<th data-ashlar-table-col="total">Total</th>
					<th>Actions</th>
				</tr>
			</thead>
			<tbody data-ashlar-table-body></tbody>
		</table>

		<template data-ashlar-template="orders-row">
			<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
				<td><input type="checkbox" data-ashlar-table-row-select aria-label="Select row"></td>
				<td>{{ customer }}</td>
				<td class="tabular-nums">{{ total }}</td>
				<td><button type="button" class="btn btn-sm btn-ghost" data-ashlar-table-row-action="view">View</button></td>
			</tr>
		</template>

		<template data-ashlar-template="orders-loading">
			<p>Loading orders…</p>
		</template>

		<template data-ashlar-template="orders-empty">
			<p>No orders found.</p>
		</template>

		<template data-ashlar-template="orders-empty-filtered">
			<p>No orders match your filters. <button type="button" class="btn btn-sm" data-ashlar-table-clear-all>Reset</button></p>
		</template>

		<footer>
			<span><span data-ashlar-table-total data-ashlar-number>0</span> total</span>
			<span class="hidden">(<span data-ashlar-table-filtered data-ashlar-number>0</span> matching)</span>
			<span class="hidden">(<span data-ashlar-table-selected data-ashlar-number>0</span> selected)</span>
			<span data-ashlar-table-loading class="hidden">Refreshing…</span>
		</footer>
	</div>
</section>
```

### Windowed server-side scrolling for massive tables

Enable `data-ashlar-table-window` in Data-Driven mode to bound resident DOM and JS memory:

```html
<div
	id="audit-table"
	data-ashlar-table="audit"
	data-ashlar-table-source="audit-coord"
	data-ashlar-table-window="1000"
	data-ashlar-table-window-page="200"
	data-ashlar-table-window-threshold="25"
	data-ashlar-table-count="50000">
	<table>
		<thead><tr><th data-ashlar-table-col="event">Event</th></tr></thead>
		<tbody data-ashlar-table-body></tbody>
	</table>
	<template data-ashlar-template="audit-row">
		<tr data-ashlar-table-row><td>{{ event }}</td></tr>
	</template>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table` *(author)* | Root wrapper | Table name string | `""` | Identifies the table instance and template prefix (`<name>-row`, `<name>-loading`, `<name>-empty`). |
| `data-ashlar-table-source` *(author, observable)* | Root wrapper | Store or coordinator ID | Absent (SSR mode) | Switches live between SSR mode and Data-Driven mode. |
| `data-ashlar-table-selectable` *(author, observable)* | Root wrapper | Boolean (`"true"`/`"false"` or presence) | `false` | Enables row checkbox tracking, `.ashlar-row-selected`, and `selectedIds`. |
| `data-ashlar-table-select-all-label` *(author)* | Root wrapper | Label string | `[data-ashlar-table-dict="select-all"]` or `"Select all"` | `aria-label` assigned if `table` auto-creates the header select-all checkbox inside `<th data-ashlar-table-col-select>`. |
| `data-ashlar-table-sticky` *(author, CSS)* | Root wrapper or `<table>` | `"true"` \| `"false"` | `true` | Opt out (`"false"`) to disable sticky `<thead>` and `<tfoot>` positioning in theme CSS. |
| `data-ashlar-table-window` *(author, observable)* | Root wrapper | Integer (`>= 10`) | `1000` (when present) | Activates Data-Driven sliding-window paging and caps resident cached rows. |
| `data-ashlar-table-window-page` *(author, observable)* | Root wrapper | Integer (`>= 5`) | `200` | Rows fetched per page slice in windowed mode. |
| `data-ashlar-table-window-threshold` *(author, observable)* | Root wrapper | Integer (`>= 0`) | `25` | Prefetch margin in rows before an unloaded slice boundary. |
| `data-ashlar-table-count` *(author, observable)* | Root wrapper | Integer (`>= 0`) | — | Initial unfiltered total when seeding page 0 of a windowed table in SSR HTML. |
| `data-ashlar-table-body` *(author)* | `<tbody>` | Marker | First `<tbody>` | Target body container where rows and virtual spacers mount. |
| `data-ashlar-table-col` *(author)* | `<th>` | Field name string | — | Maps column header index to a record property (used by SSR field sorts, cell fallback rendering, and initial seed parsing). |
| `data-ashlar-table-filter-col` *(author)* | `<th>` | Filter key string | Falls back to `data-ashlar-filter-col`, `-filter-key`, or `-table-col` | Maps column header to [`filter`](./filter.md) keys. |
| `data-ashlar-table-col-filter` *(author)* | `<button>` inside `<th>` | Marker | — | Hook styled by theme CSS and toggled with `.ashlar-filter-active` by [`table-coordinator`](./table-coordinator.md). |
| `data-ashlar-table-col-select` *(author)* | `<th>` or its `<input type="checkbox">` | Marker | — | Header select-all checkbox slot (if placed directly on `<th>`, `table` appends a checkbox automatically). |
| `data-ashlar-table-row` *(author)* | `<tr>` | Marker | — | Identifies each row in templates or hydrated markup. |
| `data-ashlar-table-row-id` *(author & runtime)* | `[data-ashlar-table-row]` | Record ID string | `record.id` | Key for row DOM reuse and selection tracking. |
| `data-ashlar-table-row-select` *(author)* | `<input type="checkbox">` inside row | Marker | — | Row selection checkbox trigger. |
| `data-ashlar-table-row-action` *(author)* | Button inside row | Action string (e.g. `"edit"`) | — | Emits `ashlar-table:row-action` on click without firing `row-click`. |
| `data-ashlar-table-cell-attr` *(author)* | Element inside row template | Comma-separated `field:attr` pairs | — | Writes and diffs DOM attributes directly from record values without template re-parses. |
| `data-ashlar-value` *(author & runtime)* | `<td>` or counter | Raw string/number | — | Machine-readable sort/filter cell value (`readValue`), or output on footer counters (`_totalSpan`, `_filteredSpan`, `_selectedSpan`). |
| `data-ashlar-table-total`, `-filtered`, `-selected` *(author)* | Footer text/number elements | Marker | — | Displays counts (cooperates with `ashlarNumber` when `data-ashlar-number` is present); hides wrapper parent when filtered/selected is inapplicable. |
| `data-ashlar-table-loading` *(author)* | Footer indicator or `<template>` | Marker | — | Background loading element revealed on subsequent refreshes, or generic fallback loading template. |
| `data-ashlar-table-empty` *(author & runtime)* | `<template>` or placeholder `<tr>` | Marker | — | Authored on generic empty template; written by JS onto mounted loading/empty rows so `sort` skips them. |
| `data-ashlar-table-empty-when` *(author)* | Child inside `<template data-ashlar-table-empty>` | `"initial"` \| `"search"` | First child | Selects empty content before vs after search/filter in Data-Driven mode. |
| `data-ashlar-table-dict` *(author)* | Hidden dictionary item | `"select-all"` | `"Select all"` | Provides translated fallback label for auto-created select-all checkboxes. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-table:set-data` | *(listens)* | `{ data, total?, filtered?, search?, offset?, queryGen? }` | Supplies dataset or windowed slice to Data-Driven table. |
| `ashlar-table:set-loading` | *(listens)* | `{ loading, queryGen? }` | Controls loading state, `.ashlar-table--loading`, and `[data-ashlar-table-loading]`. |
| `ashlar-table:request-revalidate` | *(listens)* | `—` | Refetches the visible windowed viewport slice after mutations. |
| `ashlar-table:request-invalidate` | *(listens)* | `—` | Drops windowed cache pages and re-requests page 0. |
| `ashlar-table:page-failed` | *(listens)* | `{ offset, queryGen? }` | Releases a failed windowed offset so scrolling can request it again. |
| `ashlar-table:set-search` | *(listens)* | `{ query }` (or `{ term }`) | Applies search in Data-Driven (`ashlar-table:search` + request) or SSR mode. |
| `ashlar-table:request-clear-filters` | *(listens)* | `—` | Resets search and column filters and refreshes rows. |
| `ashlar-table:request-clear-selection` | *(listens)* | `—` | Clears `selectedIds`, unchecks checkboxes, updates footer, and emits `select`. |
| `ashlar-search:change` | *(listens, cancels)* | `{ term }` / `{ query }` | Handled directly in both SSR and Data-Driven modes (`preventDefault()` stops DOM search). |
| `ashlar-filter:change` | *(listens, cancels)* | `{ key, values, targetId }` | SSR mode: applies column filters locally and calls `preventDefault()`. |
| `ashlar-sort:change` | *(listens, cancels)* | `{ field, column, direction, targetId }` | Cancels default DOM sort; re-sorts locally in SSR mode or requests sorted data in Data-Driven mode. |
| `ashlar-table:request-data` | Emits | `{ table, sort, filters, search, queryGen, offset?, limit? }` | Requests records or windowed slices in Data-Driven mode. |
| `ashlar-table:ready` | Emits | `{ total }` | After initial SSR row parsing or initial seed hydration finishes. |
| `ashlar-table:rendered` | Emits | `{ table, total, visible }` | After `set-data` or windowed cache renders rows. |
| `ashlar-table:search` | Emits | `{ table, query }` | Before requesting fresh data from `set-search` in Data-Driven mode. |
| `ashlar-table:filter` | Emits | `{ term, matched, total }` | After SSR search, filter, or filter clear finishes. |
| `ashlar-table:sorted` | Emits | `{ column, direction, matched, total }` | After SSR local sort finishes. |
| `ashlar-table:clear-filters` | Emits | `{ table }` | Before requesting fresh data on `request-clear-filters` in Data-Driven mode. |
| `ashlar-table:row-click` | Emits | `{ table, id, record }` | On row `click` in Data-Driven mode (excluding anchors, buttons, action buttons, and select checkboxes). |
| `ashlar-table:row-action` | Emits | `{ table, id, action, record }` | On clicking `[data-ashlar-table-row-action]` in Data-Driven mode. |
| `ashlar-table:select` | Emits | `{ table, selectedIds, count }` | Whenever selected row IDs change. |
| `ashlar-table:select-all` | Emits | `{ table, selected }` | When header select-all checkbox changes. |
| `ashlar-table:empty` | Emits | `{ term, total }` | When empty-state markup mounts in `<tbody>`. |

### JavaScript API

Instance attached at `el.ashlarTable`.

| Member | Description |
|---|---|
| `name`, `source` | Live getters/setters backed by `data-ashlar-table` and `data-ashlar-table-source`. |
| `table`, `tbody`, `thead`, `ths` | Cached references to `<table>`, body, head, and column header elements. |
| `isDataDriven`, `isLoaded` | Mode and initial-load flags. |
| `totalCount`, `visibleCount` | Unfiltered total and visible record counts. |
| `selectedIds`, `selectedCount` | `Set` of selected ID strings and computed size getter. |
| `currentSort`, `currentFilters`, `currentSearch` | Active Data-Driven query parameters. |
| `destroy()` | Tears down virtual/windowed scroll, restores authored `<colgroup>` / visibility, unbinds listeners, and deletes `el.ashlarTable`. |

## Accessibility

- Uses native `<table>`, `<thead>`, `<tbody>`, and `<th>` semantics with `aria-busy="true"` while loading.
- Virtual spacers (`.ashlar-table__spacer`) and loading placeholders (`.ashlar-table__placeholder`) carry `aria-hidden="true"`.
- Always confirm multi-row bulk actions using `selectedIds` via an explicit [`modal`](./modal.md), never a single-button [`confirm`](./confirm.md).
- Pair formatted numbers/dates in SSR `<td>` cells with `data-ashlar-value` so sorting remains exact without hurting visible text.

## Common mistakes

- Mixing `data-ashlar-table` and `data-ashlar-search` directly on the same `<table>` when only simple search is wanted → `table` intercepts `ashlar-search:change` with `preventDefault()`, bypassing `search`'s simpler DOM hiding → omit `data-ashlar-table` for plain search-only tables, or wrap in `<div data-ashlar-table>` properly.
- Rendering `<span data-ashlar-table-filtered>` directly as a child of the `[data-ashlar-table]` root instead of inside its own wrapper `<span>` → `table` hides `_filteredSpan.parentElement` only when it is not the root → wrap filtered and selected counters in dedicated wrapper spans/paragraphs.
- Expecting Data-Driven `ashlar-table:row-click` to trigger on `Enter` keypress → `table.js` listens to `click` on `tbody` only → put real `<a href>` (via [`link`](./link.md)) or `<button data-ashlar-table-row-action>` controls inside cells for keyboard users.

## Related

- [Table Coordinator](./table-coordinator.md) — wires search inputs, header `.ashlar-filter-active` indicators, clear buttons, `/` shortcut, and plain-table empty states.
- [Data Coordinator](./data-coordinator.md) and [Data Store](./data-store.md) — source pipeline for Data-Driven tables.
- [Sort](./sort.md), [Filter](./filter.md), [Search](./search.md) — modular column and query controls.
