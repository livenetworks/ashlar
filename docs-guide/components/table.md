---
title: Table
summary: Enhances server-rendered HTML tables or renders dynamic data-driven tables with sorting, filtering, selection, column resizing and visibility, and virtual or windowed scrolling.
since: 3.0
category: UI Components
order: 40
---

# Table

> Wrap a standard `<table>` in `<div data-ashlar-table="name">` to add sorting, filtering, search, and row selection. Start with plain **server-rendered HTML** (`<tbody>` rows from your backend), or add `data-ashlar-table-source` to switch into **data-driven mode** backed by a `<template>` and [Data Coordinator](./data-coordinator.md).

## Choose the right mode

You do not need every attribute on this page at once. Pick the level that matches your data:

| Scenario | Recommended setup |
|---|---|
| Plain table that **only** needs a text filter box | Skip `data-ashlar-table` — put `data-ashlar-search=""` and `data-ashlar-search-items="tbody tr"` directly on `<table>` (see [Search](./search.md)). |
| **Mode 1: Server-rendered table** (10–2,000 rows already in HTML) | `<div data-ashlar-table="name">` around your `<table>`. No `<template>` or JSON API required. |
| **Mode 2: Data-driven CRUD table** (rows from [Data Coordinator](./data-coordinator.md) or JSON) | Add `data-ashlar-table-source="<coordinator>"` and a `<template data-ashlar-template="<name>-row">`. |
| **Mode 3: Massive server dataset** (10,000+ rows paged on demand) | Data-driven mode plus `data-ashlar-table-window="1000"`. |
| Card grids or activity feeds (non-tabular) | Use [List](./list.md) instead. |

## Quick start (Mode 1: Server-rendered HTML)

If your server already renders `<tbody>` rows, wrap the `<table>` and drop [Sort](./sort.md) controls into any sortable `<th>`:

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
			<tr><td>John Doe</td><td data-ashlar-value="120000">$<data value="120000" data-ashlar-number>120,000</data></td></tr>
			<tr><td>Jane Smith</td><td data-ashlar-value="85000">$<data value="85000" data-ashlar-number>85,000</data></td></tr>
		</tbody>
	</table>
</div>
```

Adding `data-ashlar-value="120000"` on a formatted cell lets the table sort numerically (`85000` before `120000`) while displaying `"$120,000"` to the reader.

## How it works

### Mode 1: Server-Rendered (SSR) mode

When `data-ashlar-table-source` is absent, `Table` works directly with the `<tr>` elements already inside `<tbody>`:

- Reads each row's cells (preferring `data-ashlar-value` when present, and ignoring action columns during text search).
- Locks column widths with a `<colgroup>` it creates (plus inline `table-layout: fixed`) so headers stay stable while filtering or scrolling. An authored `<colgroup>` (even an empty one) or CSS `table-layout: fixed` opts out.
- Intercepts [Search](./search.md), [Filter](./filter.md), and [Sort](./sort.md) events targeting the table and filters or re-sorts rows locally in the browser using locale-aware text and number comparison.

### Mode 2: Data-Driven mode (`data-ashlar-table-source`)

Adding `data-ashlar-table-source="orders"` switches the table to render records supplied by a [Data Coordinator](./data-coordinator.md) (or any script listening for `ashlar-table:request-data` and replying with `ashlar-table:set-data`):

- On load (and whenever sort, search, or filters change), the table emits `ashlar-table:request-data`.
- When records arrive via `ashlar-table:set-data`, the table renders `<template data-ashlar-template="<name>-row">` using `{{ field }}` placeholders (and optional `data-ashlar-table-cell-attr="field:attr"` bindings).
- **In-place row reuse:** When a record updates, Ashlar matches the existing `<tr>` by record `id` and updates only the cells that changed — preserving keyboard focus, checkboxes, and child components instead of recreating the whole `<tbody>`.

### Scaling to large datasets

- **Automatic virtual scrolling (> 200 rows):** Once a table holds more than 200 rows, Ashlar automatically mounts only the rows near the visible viewport and uses spacer rows above and below so scrolling thousands of rows stays smooth (*virtual scrolling*).
- **Server sliding-window paging (`data-ashlar-table-window`):** When a dataset has 50,000 rows on the server and should not be downloaded all at once, adding `data-ashlar-table-window="1000"` fetches aligned 200-row pages on demand as the user scrolls and discards distant pages from memory (*sliding-window paging*, powered by [Window Cache](./window-cache.md)). Instead of traditional "Page 1, 2, 3" links, users scroll one continuous table while memory stays bounded.
- **Column widths while virtual scrolling:** a virtual or windowed table locks its columns on its first rendered rows. On each scroll frame it checks whether its own width, or the set of visible header cells, has changed (a side panel narrows it, a container query hides a column). If either changed, it measures and locks again in the same frame, so nothing flashes. A column hidden without any change to the table's size is picked up on the next scroll or resize. A data-driven table that drops back to 200 rows or fewer (or to no results) returns to automatic layout; a server-rendered table that is not virtual-scrolling keeps the lock it took when its rows were parsed.

## Examples

### Scenario 1: Server-rendered table with search, column filter, and reset

Wrap the toolbar, table, and filter popover in [Table Coordinator](./table-coordinator.md) so `/` search focus and Reset buttons work together:

```html
<section class="section-card" data-ashlar-table-coordinator>
	<header>
		<search aria-label="Search team">
			<input type="search" data-ashlar-search-for="team-table" placeholder="Search… (Press /)">
		</search>
		<button type="button" class="btn btn-sm btn-outline" data-ashlar-table-clear>Reset</button>
	</header>

	<div id="team-table" data-ashlar-table="team">
		<table>
			<thead>
				<tr>
					<th>Name</th>
					<th data-ashlar-table-filter-col="role">
						<span>Role</span>
						<button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="role-pop" aria-label="Filter role">Filter</button>
						<div id="role-pop" data-ashlar-popover>
							<ul data-ashlar-filter="team-table">
								<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-reset checked> All</label></li>
								<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-value="Admin"> Admin</label></li>
								<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-value="Editor"> Editor</label></li>
							</ul>
						</div>
					</th>
				</tr>
			</thead>
			<tbody>
				<tr><td>Elena Petrova</td><td>Admin</td></tr>
				<tr><td>Marko Iliev</td><td>Editor</td></tr>
			</tbody>
		</table>
	</div>
</section>
```

### Scenario 2: Data-driven CRUD table with row selection, actions, and counters

Pair the table with a [Data Coordinator](./data-coordinator.md). Notice `data-ashlar-sort-field="customer"` on the sort control (required in data-driven mode so the query knows which record field to sort), `data-ashlar-table-select` for checkboxes, and `data-ashlar-table-row-action` for row buttons:

```html
<div id="orders-table" data-ashlar-table="orders" data-ashlar-table-source="orders" data-ashlar-table-select>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-select-all></th>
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
			<td><input type="checkbox" data-ashlar-table-select-row aria-label="Select row"></td>
			<td>{{ customer }}</td>
			<td class="tabular-nums">{{ total }}</td>
			<td><button type="button" class="btn btn-sm btn-ghost" data-ashlar-table-row-action="edit">Edit</button></td>
		</tr>
	</template>

	<template data-ashlar-template="orders-loading"><p>Loading orders…</p></template>
	<template data-ashlar-template="orders-empty"><p>No orders yet.</p></template>
	<template data-ashlar-template="orders-empty-filtered">
		<p>No orders match your filters. <button type="button" class="btn btn-sm" data-ashlar-table-clear-all>Reset</button></p>
	</template>

	<footer>
		<span><span data-ashlar-table-total data-ashlar-number>0</span> total</span>
		<span class="hidden">(<span data-ashlar-table-filtered data-ashlar-number>0</span> matching)</span>
		<span class="hidden">(<span data-ashlar-table-select-count data-ashlar-number>0</span> selected)</span>
		<span data-ashlar-table-loading class="hidden">Refreshing…</span>
	</footer>
</div>
```

Clicking the **Edit** button emits `ashlar-table:row-action` with `{ table: 'orders', id, action: 'edit', record }`, which your coordinator can use to prefill a form and open a [Modal](./modal.md).

### Scenario 3: Sliding-window paging for 50,000+ server rows

Add `data-ashlar-table-window` in Data-Driven mode to keep at most `1000` rows in browser memory while fetching `200`-row slices on scroll:

```html
<div
	id="audit-table"
	data-ashlar-table="audit"
	data-ashlar-table-source="audit"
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

### Scenario 4: Resizable columns and a column picker

Resizing and column visibility are separate opt-ins, and each works in both SSR and Data-Driven mode. Put the column checkboxes inside the table wrapper; each one names the `data-ashlar-table-col` it controls:

```html
<div id="staff-table" data-ashlar-table="staff" data-ashlar-table-resize="independent" data-ashlar-table-columns data-ashlar-persist>
	<header>
		<button type="button" data-ashlar-popover-for="staff-columns">Columns</button>
		<div id="staff-columns" data-ashlar-popover>
			<ul aria-label="Columns">
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="name" checked disabled> Name</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="email" checked> Email</label></li>
			</ul>
		</div>
	</header>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-col="name" data-ashlar-table-resize-min="120">Name</th>
				<th data-ashlar-table-col="email">Email</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td>Ana Petrova</td>
				<td>ana@example.com</td>
			</tr>
		</tbody>
	</table>
</div>
```

- `independent` changes one column at a time and lets the table scroll sideways; `adjacent` trades width with the next column, so the table keeps its width.
- Column edges also move with the keyboard: <kbd>Tab</kbd> to a handle, then <kbd>←</kbd> / <kbd>→</kbd>. Releasing the key saves the width; <kbd>Escape</kbd> while holding it cancels.
- [Persist](./persist.md) (`data-ashlar-persist` plus an `id`) remembers both the widths and the hidden columns across reloads.
- A hidden column still takes part in search, sorting, and filtering.

## Contract

### Wrapper & mode attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table` | Root wrapper | string (author) | `""` | Table name and template prefix (`<name>-row`, `<name>-loading`, `<name>-empty`, `<name>-empty-filtered`). |
| `data-ashlar-table-source` | Root wrapper | coordinator or store `id` (author) | absent (SSR) | Switches the table from SSR mode to Data-Driven mode. |
| `data-ashlar-table-select` | Root wrapper | presence (author) | — | Opt-in row selection ([Table Select](./table-select.md)): row checkboxes, `data-ashlar-table-select-checked` on selected rows, and `selectedIds`. |
| `data-ashlar-table-select-all-label` | Root wrapper | string (author) | `"Select all"` | `aria-label` used when auto-creating the header select-all checkbox (live-observed). |
| `data-ashlar-table-resize` | Root wrapper | `"independent"` \| `"adjacent"` (author) | absent (off) | Opt-in column resizing ([Table Resize](./table-resize.md)). |
| `data-ashlar-table-resize-widths` | Root wrapper | comma-separated pixel widths, one per column (author / runtime) | — | Current column widths, written once when a drag or key resize ends. |
| `data-ashlar-table-resize-label` | Root wrapper | string (author) | `"Resize column"` | Label of the resize handles for screen readers; the column name is added to it (live-observed). |
| `data-ashlar-table-columns` | Root wrapper | presence (author) | — | Opt-in column visibility ([Table Columns](./table-columns.md)). |
| `data-ashlar-table-columns-hidden` | Root wrapper | comma-separated `data-ashlar-table-col` names (author / runtime) | absent (all visible) | Columns that are currently hidden. |
| `data-ashlar-table-sticky` | Root wrapper or `<table>` | `"true"` \| `"false"` (author) | `"true"` | Set `"false"` to opt out of sticky `<thead>` and `<tfoot>` positioning. |
| `data-ashlar-table-window` | Root wrapper | integer `>= 10` (author) | `1000` (if present) | Enables Data-Driven sliding-window server paging and caps cached rows. |
| `data-ashlar-table-window-page` | Root wrapper | integer `>= 5` (author) | `200` | Number of rows fetched per slice in windowed mode. |
| `data-ashlar-table-window-threshold` | Root wrapper | integer `>= 0` (author) | `25` | Rows before an unloaded boundary at which prefetching starts. |
| `data-ashlar-table-count` | Root wrapper | integer `>= 0` (author) | — | Initial unfiltered total when seeding page 0 of a windowed table in HTML. |

### Column, row, template & footer attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-body` | `<tbody>` | presence (author) | first `<tbody>` | Target `<tbody>` where rows and virtual spacers render. |
| `data-ashlar-table-col` | `<th>` | field name (author) | — | Maps a column to a record property name. |
| `data-ashlar-table-filter-col` | `<th>` | filter key (author) | falls back to `data-ashlar-filter-col`, `data-ashlar-filter-key`, then `data-ashlar-table-col` | Maps a column header to [Filter](./filter.md) keys. |
| `data-ashlar-table-col-filter` | `<button>` in `<th>` | presence (author) | — | Styled filter button; its active look is CSS on the filter's `data-ashlar-filter-values` — author its popover right after it. |
| `data-ashlar-table-select-all` | `<th>` or checkbox | presence (author) | — | Header select-all slot (auto-appends a checkbox if placed on `<th>`). Selects every row that passes the current filter, including rows outside the DOM; unchecking leaves filtered-out selections alone. Its `checked` and `indeterminate` states follow the filtered set. Hidden in windowed mode. |
| `data-ashlar-table-row` | `<tr>` | presence (author) | — | Marks a data row in templates or hydrated HTML. |
| `data-ashlar-table-row-id` | `[data-ashlar-table-row]` | record ID (author / runtime) | `record.id` | Unique key used for in-place DOM reuse and row selection. |
| `data-ashlar-table-select-row` | checkbox in row | presence (author) | — | Per-row selection checkbox. |
| `data-ashlar-table-row-action` | button in row | action name (author) | — | Emits `ashlar-table:row-action` on click without triggering `row-click`. |
| `data-ashlar-table-cell-attr` | node in row template | `field:attr` CSV (author) | — | Binds record fields directly onto safe element attributes (blocks `on*`/`srcdoc` and unsafe URL schemes). |
| `data-ashlar-value` | `<td>` or counter | raw value (author / runtime) | — | Machine-readable value used for accurate numeric/date sorting and counter formatting. |
| `data-ashlar-table-resize-min` | `<th>` | pixels (author) | `40` or the CSS `min-width`, whichever is larger | Minimum width of a resizable column. |
| `data-ashlar-table-resize-max` | `<th>` | pixels (author) | no limit | Maximum width of a resizable column. The same value as the minimum locks the column. |
| `data-ashlar-table-resize-handle` | `<span>` in `<th>` | presence (runtime) | — | Resize handle that `table-resize` adds to each resizable header cell. Use it for styling; do not write it yourself. |
| `data-ashlar-table-columns-toggle` | checkbox inside the wrapper | column name (author) | — | Shows or hides the column with the matching `data-ashlar-table-col`. |
| `data-ashlar-table-total`, `-filtered` | footer counter node | presence (author) | — | Displays total and filtered counts; hides the filtered counter's parent wrapper when no filter is active. |
| `data-ashlar-table-select-count` | footer counter node | presence (author) | — | Displays the selected count; hides its parent wrapper when nothing is selected (`table-select`). |
| `data-ashlar-table-loading` | footer node or `<template>` | presence (author) | — | Shown during background refreshes, or used as a generic loading template. |
| `data-ashlar-table-empty` | `<template>` or placeholder `<tr>` | presence (author / runtime) | — | Generic empty-state template; marked on mounted empty/loading rows so `sort` ignores them. |
| `data-ashlar-table-empty-when` | child of empty `<template>` | `"initial"` \| `"search"` (author) | first child | Picks initial empty message vs. no-search-matches message. |

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-table:set-data` | listens | no | `{ data, total?, filtered?, search?, offset?, queryGen? }` | Supplies full dataset or windowed slice in Data-Driven mode. |
| `ashlar-table:set-loading` | listens | no | `{ loading, queryGen? }` | Toggles `.ashlar-table--loading` and `[data-ashlar-table-loading]`. |
| `ashlar-table:request-revalidate` | listens | no | — | Re-fetches the visible windowed slice after a write. |
| `ashlar-table:request-invalidate` | listens | no | — | Clears cached window pages and requests page 0. |
| `ashlar-table:page-failed` | listens | no | `{ offset, queryGen? }` | Releases a failed windowed page offset so scrolling can retry it. |
| `ashlar-table:set-search` | listens | no | `{ query }` (or `{ term }`) | Applies a search query programmatically. |
| `ashlar-table:request-clear-filters` | listens | no | — | Clears active search and column filters. |
| `ashlar-table-select:request-clear` | listens | no | — | Unchecks all selected rows and clears `selectedIds` (`table-select`). |
| `ashlar-search:change` / `ashlar-filter:change` / `ashlar-sort:change` | listens | cancels default | query detail | Intercepted (`preventDefault()`) so `Table` handles local or Data-Driven querying (`ashlar-filter:change` in SSR mode only). Search and filter events count only when dispatched on the table root or its own `<table>`, so the bubbled copy from a host nested inside the table (an option search in a column popover) is ignored; a column filter still works because it also dispatches on its target. SSR mode ignores range keys (`field[min]` / `field[max]`) with a one-time dev warning. |
| `ashlar-table:request-data` | emits | no | `{ table, sort, filters, search, queryGen, offset?, limit? }` | Requests records or a windowed slice from the data source. |
| `ashlar-table:ready` | emits | no | `{ total }` | Fired after initial SSR parsing or seed hydration completes. |
| `ashlar-table:rendered` | emits | no | `{ table, total, visible }` | Fired after Data-Driven rows render. |
| `ashlar-table:search` | emits | no | `{ table, query }` | Fired before re-requesting data for a new search in Data-Driven mode. |
| `ashlar-table:clear-filters` | emits | no | `{ table }` | Fired before re-requesting data after a filter reset in Data-Driven mode. |
| `ashlar-table:filter` | emits | no | `{ term, matched, total }` | Fired after SSR search, column filtering, or a filter reset completes. |
| `ashlar-table:sorted` | emits | no | `{ column, direction, matched, total }` | Fired after SSR sorting completes. |
| `ashlar-table:row-click` | emits | no | `{ table, id, record }` | Fired on Data-Driven row click (ignoring links, buttons, and checkboxes). |
| `ashlar-table:row-action` | emits | no | `{ table, id, action, record }` | Fired when `[data-ashlar-table-row-action]` is clicked in Data-Driven mode. |
| `ashlar-table-select:change` | emits | no | `{ table, selectedIds, count }` | Fired when the row selection changes (`table-select`). |
| `ashlar-table-select:all` | emits | no | `{ table, selected }` | Fired when the header select-all changes, before `ashlar-table-select:change` (`table-select`). |
| `ashlar-table:empty` | emits | no | `{ term, total }` | Fired when empty-state content mounts in `<tbody>`. |

The table and its sub-components talk to each other through four more events on the wrapper. You need them only when you write your own sub-component:

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-table:rows-rendered` | emits | no | — | Fired each time the table rewrites the rows in `<tbody>`, including while scrolling a virtual table. Mark your rows again here. |
| `ashlar-table:lock-columns` | emits | no | `{ natural, hostWidth, adopted, lock }` | Fired when the table is about to fix its column widths. Set `detail.lock` to supply your own widths. |
| `ashlar-table:request-relock` | listens | no | — | Measures and fixes the column widths again. Send it after you show, hide, or resize a column. |
| `ashlar-table:collect-rows` | listens | no | `{ rows, filteredIds }` | Each field is filled only when present as a key on `detail`: `rows` gets every row the server wrote (until delivered data replaces them) and `filteredIds` gets the row ids that pass the filter (while virtual scrolling is active). A field the table does not fill in stays as you sent it: read the `<tbody>` instead. A windowed table does not answer. |

### JavaScript API

Available on the wrapper element as `el.ashlarTable`.

| Member | Description |
|---|---|
| `name`, `source` | Live getters/setters backed by `data-ashlar-table` and `data-ashlar-table-source`. |
| `table`, `tbody`, `thead`, `ths` | Cached references to `<table>`, `<tbody>`, `<thead>`, and `<th>` elements. |
| `isDataDriven`, `isLoaded` | Active mode and initial-load status booleans. |
| `totalCount`, `visibleCount` | Unfiltered total and currently matching row counts. |
| `selectedIds`, `selectedCount` | `Set` of selected row ID strings and its size (`selectedCount`), exposed on `tableEl.ashlarTableSelect`. |
| `currentSort`, `currentFilters`, `currentSearch` | Active Data-Driven query state. |
| `destroy()` | Tears down virtual/windowed scroll, removes the `<colgroup>` it created (an authored `<colgroup>` and your own inline `table-layout` stay), restores visibility, removes listeners, and detaches `el.ashlarTable`. |

## Accessibility

- Uses native `<table>`, `<thead>`, `<tbody>`, and `<th>` elements with `aria-busy="true"` while loading; virtual spacers and loading placeholders carry `aria-hidden="true"`.
- Column resize handles are keyboard-operable separators that announce the column and its width. Set `data-ashlar-table-resize-label` in the language of the page.
- Always confirm multi-row bulk actions (`selectedIds`) through a [Modal](./modal.md) summarizing affected items — never a single-button [Confirm](./confirm.md).
- Include real `<a href>` links or `<button data-ashlar-table-row-action>` buttons inside cells so every row action is reachable by keyboard (<kbd>Tab</kbd> / <kbd>Enter</kbd>).

## Common mistakes

- Omitting `data-ashlar-sort-field` on `<ul data-ashlar-sort>` in Data-Driven mode → Data-Driven queries sort records by field name rather than DOM column index → always specify `data-ashlar-sort-field="fieldName"` when `data-ashlar-table-source` is set.
- Placing `<span data-ashlar-table-filtered>` directly inside the `[data-ashlar-table]` root without an outer wrapper `<span>` → the table hides the counter's parent element when unfiltered → wrap filtered and selected counters in their own `<span>` as shown in Scenario 2.
- Putting both `data-ashlar-table` and `data-ashlar-search` on the same element for a simple text-only filter → use plain `<table data-ashlar-search data-ashlar-search-items="tbody tr">` when you only want simple row hiding.
- Giving the option search inside a column filter popover a bare `data-ashlar-search-clear` button → inside the table it resolves to the table's own search, so the clear button empties the table search instead of the option list → add `data-ashlar-search-clear-for="<option list id>"`.
- Pointing a [Filter](./filter.md) range at a server-rendered table → the range keys are ignored and a dev warning appears once → use Data-Driven mode with a [Data Store](./data-store.md).

## Related

- [Table Select](./table-select.md), [Table Resize](./table-resize.md), and [Table Columns](./table-columns.md) — opt-in sub-components sharing the table host.
- [Tutorial: Building a complete interface](../tutorial/05-complete-interface.md) — builds a full User Management table with search, filters, sorting, and actions.
- [Table Coordinator](./table-coordinator.md) — connects a table with its search bar, filter popovers, `/` shortcut, and reset buttons.
- [Data Coordinator](./data-coordinator.md) and [Data Store](./data-store.md) — data pipeline for Data-Driven tables.
- [Sort](./sort.md), [Filter](./filter.md), [Search](./search.md) — modular query controls.
