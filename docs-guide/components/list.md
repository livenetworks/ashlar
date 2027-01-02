---
title: List
summary: Renders, searches, filters, sorts, selects, and virtually scrolls repeating item lists or card grids in either SSR or Data-Driven mode.
since: 3.0
category: UI Components
order: 41
---

# List

> Put `data-ashlar-list` on a wrapper containing a list body (`<ul>`, `<ol>`, or `<div>`) to handle search, filtering, sorting, multi-select, empty states, and automatic virtual scrolling above 200 items—either over server-rendered items or fed from a [`data-coordinator`](./data-coordinator.md).

## When to use it

- Card grids, activity feeds, contact directories, or repeating `<li>` lists needing search, filters, selection, or virtual scrolling for large datasets.
- Very large lists (thousands of items) using windowed paging via `data-ashlar-list-window`.
- Use [`table`](./table.md) instead when data belongs in aligned semantic columns (`<thead>`, `<th>`, `<td>`).

## Quick start

Server-rendered mode works out of the box on existing `<li>` elements with zero backend wiring:

```html
<div data-ashlar-list="team">
	<input type="search" data-ashlar-search="team" placeholder="Filter team…">

	<ul data-ashlar-list-body>
		<li data-ashlar-item data-role="engineering"><strong>Elena</strong> — Engineering</li>
		<li data-ashlar-item data-role="design"><strong>Mark</strong> — Design</li>
	</ul>

	<template data-ashlar-list-empty>
		<p>No team members match your filter.</p>
	</template>

	<p>
		Total: <span data-ashlar-list-total>0</span>
		<span hidden>(Showing <span data-ashlar-list-filtered></span>)</span>
	</p>
</div>
```

## How it works

`list` runs in one of two modes determined live by the presence of `data-ashlar-list-source`:

1. **SSR mode (no `data-ashlar-list-source`):** Reads existing child elements inside `[data-ashlar-list-body]` (or the root if no body element is present), indexing text plus `[data-ashlar-list-field]` / `[data-ashlar-field]` values and non-Ashlar `data-*` attributes (`data-role` becomes `fields.role`). Search (`ashlar-search:change`), filters (`ashlar-filter:change`), and sorting (`ashlar-sort:change`) execute locally in memory and reorder the DOM.
2. **Data-Driven mode (`data-ashlar-list-source="<name>"`):** Emits `ashlar-list:request-data` and renders rows received via `ashlar-list:set-data` using `<template data-ashlar-template="<listName>-row">` (or `template[data-ashlar-item]`). It preserves matching DOM elements by `id` across updates (`fill()` only touches changed keys), supports optional selection via `data-ashlar-list-selectable`, and emits `ashlar-list:item-click` / `ashlar-list:item-action` when rows or action buttons are clicked.

In **both** modes, lists exceeding `VIRTUAL_THRESHOLD` (200 items) automatically switch to fixed-height virtual scrolling using `.ashlar-list__spacer` placeholders (supporting multi-column CSS grids by reading `grid-template-columns` and `row-gap`). Adding `data-ashlar-list-window="<cap>"` in Data-Driven mode enables sliding-window server pagination via an internal `createWindowCache`, fetching page slices on scroll and hiding `[data-ashlar-list-select-all]`.

## Examples

### Data-Driven card grid with templates, selection, and empty states

Connect a list to a [`data-coordinator`](./data-coordinator.md) (or store ID) via `data-ashlar-list-source`:

```html
<div
	id="members_list"
	data-ashlar-list="members"
	data-ashlar-list-source="members-coord"
	data-ashlar-list-selectable>

	<label>
		<input type="checkbox" data-ashlar-list-select-all aria-label="Select all members">
		Select all
	</label>

	<ul data-ashlar-list-body></ul>

	<template data-ashlar-template="members-row">
		<li class="card" data-ashlar-item>
			<input type="checkbox" data-ashlar-item-select aria-label="Select member">
			<strong data-ashlar-field="name" data-ashlar-list-field="name"></strong>
			<span data-ashlar-field="email"></span>
			<button type="button" class="btn btn-sm btn-ghost" data-ashlar-item-action="archive">
				Archive
			</button>
		</li>
	</template>

	<template data-ashlar-template="members-empty">
		<div class="card">No members yet.</div>
	</template>

	<template data-ashlar-template="members-empty-filtered">
		<div class="card">
			<p>No members match your filters.</p>
			<button type="button" class="btn btn-sm" data-ashlar-search-clear>Clear</button>
		</div>
	</template>

	<footer>
		<span><span data-ashlar-list-total>0</span> members</span>
		<span>(<span data-ashlar-list-filtered>0</span> matching)</span>
		<span>(<span data-ashlar-list-selected>0</span> selected)</span>
	</footer>
</div>
```

### Large dataset with sliding window paging

Add `data-ashlar-list-window` to fetch only the slices near the viewport while capping resident records in memory:

```html
<div
	data-ashlar-list="logs"
	data-ashlar-list-source="logs-coord"
	data-ashlar-list-window="1000"
	data-ashlar-list-window-page="200"
	data-ashlar-list-window-threshold="25"
	data-ashlar-list-count="25000">
	<ul data-ashlar-list-body></ul>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-list` *(author)* | Root wrapper | String | `""` | Identifies the list instance (`name`) used for templates and event payloads. |
| `data-ashlar-list-source` *(author, observable)* | Root wrapper | Store or coordinator ID | Absent (SSR mode) | Switches live between SSR mode and Data-Driven mode. |
| `data-ashlar-list-selectable` *(author, observable)* | Root wrapper | Boolean (`"true"`/`"false"` or presence) | `false` | Enables row checkbox tracking, `selectedIds`, and `.ashlar-item-selected`. |
| `data-ashlar-list-window` *(author, observable)* | Root wrapper | Integer (`>= 10`) | `1000` (when present) | Activates Data-Driven sliding-window virtualization and sets cache capacity. |
| `data-ashlar-list-window-page` *(author, observable)* | Root wrapper | Integer (`>= 5`) | `200` | Page size requested per scroll slice (`limit`). |
| `data-ashlar-list-window-threshold` *(author, observable)* | Root wrapper | Integer (`>= 0`) | `25` | Prefetch margin in items before an unloaded window boundary. |
| `data-ashlar-list-count` *(author, observable)* | Root wrapper | Integer (`>= 0`) | — | Initial unfiltered grand total for windowed scrollbar sizing. |
| `data-ashlar-list-body` *(author)* | Child `<ul>`, `<ol>`, or `<div>` | Marker | Root element | Container where items and `.ashlar-list__spacer` placeholders are mounted. |
| `data-ashlar-item` *(author & runtime)* | Row element | Marker | — | Identifies each rendered or SSR item element. |
| `data-ashlar-item-id` *(author & runtime)* | `[data-ashlar-item]` | String | Record `id` | Stable item key used for DOM reuse and selection tracking. |
| `data-ashlar-list-field` *(author)* | Element inside `[data-ashlar-item]` | Property name string | — | Maps element value (via `readValue`) to record properties for SSR filter/sort and seed hydration. |
| `data-ashlar-field` *(author & runtime)* | Element inside row template | Property name string | — | Populated via `fill()` on Data-Driven renders; also read during SSR parsing. |
| `data-ashlar-item-select` *(author)* | `<input type="checkbox">` inside row | Marker | — | Toggles selection state for that item. |
| `data-ashlar-list-select-all` *(author)* | `<input type="checkbox">` inside root | Marker | — | Selects every item that passes the current search and filter, including items outside the DOM; unchecking leaves filtered-out selections alone. Its `checked` and `indeterminate` states follow the filtered set. Hidden in windowed mode. |
| `data-ashlar-item-action` *(author)* | Button inside row | Action string (e.g. `"delete"`) | — | Emits `ashlar-list:item-action` on click. |
| `data-ashlar-list-total` *(author)* | Text element | Marker | — | Formatted total count. |
| `data-ashlar-list-filtered` *(author)* | Text element | Marker | — | Formatted filtered count; parent element hides automatically when unfiltered. |
| `data-ashlar-list-selected` *(author)* | Text element | Marker | — | Formatted selection count; parent element hides when 0 selected. |
| `data-ashlar-list-empty` *(author)* | `<template>` | Marker | — | Empty state template for SSR mode and fallback in Data-Driven mode. |
| `data-ashlar-empty` *(author)* | `<template>` | Marker | — | Alternative fallback empty-state template in Data-Driven mode. |
| `data-ashlar-empty-when` *(author)* | Child inside fallback empty `<template>` | `"initial"` \| `"search"` | First child | Selects empty state content for initial empty lists vs filtered-out searches. |
| `data-ashlar-template` *(author)* | `<template>` | `<name>-row`, `<name>-empty`, `<name>-empty-filtered` | — | Named row and empty-state templates for Data-Driven rendering. |

### Events

| Event | Direction | Cancelable | `detail` | When it fires |
|---|---|---|---|---|
| `ashlar-list:set-data` | Listens | No | `{ data, total?, filtered?, search?, offset?, queryGen? }` | Feeds records (or a page slice in windowed mode) to a Data-Driven list. |
| `ashlar-list:set-loading` | Listens | No | `{ loading, queryGen? }` | Toggles `.ashlar-list--loading` and `aria-busy` on the root. |
| `ashlar-list:page-failed` | Listens | No | `{ offset, queryGen? }` | Releases an in-flight windowed offset so scrolling can retry it later. |
| `ashlar-list:request-revalidate` | Listens | No | — | Re-fetches the visible windowed slice after external mutations without clearing rows. |
| `ashlar-list:request-invalidate` | Listens | No | — | Drops windowed cache pages and requests fresh data from the source. |
| `ashlar-list:set-search` | Listens | No | `{ query }` (or `{ term }`) | Applies search in Data-Driven (`ashlar-list:search` + request) or SSR mode. |
| `ashlar-search:change` | Listens | Yes | `{ query }` / `{ term }` | Handled directly by `list` to update search term (`preventDefault()` stops propagation). |
| `ashlar-filter:change` | Listens | Yes | `{ key, values }` | SSR mode: filters records locally by field value list. Range keys (`field[min]` / `field[max]`) are ignored with a one-time dev warning; range filters need `data-ashlar-list-source`. |
| `ashlar-sort:change` | Listens | Yes | `{ field, direction }` | Data-Driven: updates `currentSort` and emits `ashlar-list:request-data`. SSR: sorts records locally. |
| `ashlar-list:request-clear-filters` | Listens | No | — | Resets search/filters (and SSR sort) and refreshes the list. |
| `ashlar-list:request-clear-selection` | Listens | No | — | Clears `selectedIds`, unchecks checkboxes, updates footer, and emits `select`. |
| `ashlar-list:request-data` | Emits | No | `{ list, sort, filters, search, queryGen, offset?, limit? }` | Requests initial or updated records in Data-Driven mode. |
| `ashlar-list:ready` | Emits | No | `{ total }` | After initial SSR child parsing or Data-Driven seed hydration completes. |
| `ashlar-list:rendered` | Emits | No | `{ list, total, visible }` | After items mount in Data-Driven or windowed mode. |
| `ashlar-list:search` | Emits | No | `{ list, query }` | Before requesting fresh data from `ashlar-list:set-search` in Data-Driven mode. |
| `ashlar-list:filter` | Emits | No | `{ term, matched, total }` | After SSR search, filter, or filter clear completes. |
| `ashlar-list:sorted` | Emits | No | `{ field, direction, matched, total }` | After SSR sorting completes. |
| `ashlar-list:item-click` | Emits | No | `{ list, id, record }` | When an item is clicked outside links, buttons, actions, and select checkboxes. |
| `ashlar-list:item-action` | Emits | No | `{ list, id, action, record }` | When clicking an element with `data-ashlar-item-action`. |
| `ashlar-list:select` | Emits | No | `{ list, selectedIds, count }` | Whenever row selection changes (individual, select-all, or clear). |
| `ashlar-list:select-all` | Emits | No | `{ list, selected }` | When `[data-ashlar-list-select-all]` is toggled. |
| `ashlar-list:empty` | Emits | No | `{ term, total }` | When empty state content (or an empty body) is mounted. |
| `ashlar-list:clear-filters` | Emits | No | `{ list }` | When `request-clear-filters` runs in Data-Driven mode. |

### JavaScript API

Instance attached at `el.ashlarList`.

| Member | Description |
|---|---|
| `name`, `source` | Live getters/setters backed by `data-ashlar-list` and `data-ashlar-list-source`. |
| `tbody` | Resolved `[data-ashlar-list-body]` container (or root element). |
| `isDataDriven`, `isUl`, `isLoaded` | Read-only mode/element/initial-load flags. |
| `totalCount`, `visibleCount` | Unfiltered total and currently matching record count. |
| `selectedIds` | `Set` of currently selected string item IDs. |
| `currentSort`, `currentFilters`, `currentSearch` | Active query state in Data-Driven mode. |
| `destroy()` | Tears down virtual scroll, restores SSR items if unmounted, restores hidden footer wrappers, and detaches listeners. |

## Accessibility

- Prefer semantic `<ul>` or `<ol>` for `[data-ashlar-list-body]` when items form a list of equal-level entries.
- Always give `[data-ashlar-item-select]` and `[data-ashlar-list-select-all]` clear accessible labels (`aria-label`).
- Note that virtual scrolling above 200 items unmounts off-screen rows from the DOM, so screen readers and browser Find (`Ctrl+F`) only see the currently rendered window. Use paginated [`table`](./table.md) if full-page DOM presence is required.
- For bulk actions using `selectedIds`, confirm via an explicit [`modal`](./modal.md) summarizing the impact rather than an inline single-button confirm.

## Common mistakes

- Putting variable-height cards into a list with more than 200 items → virtual scroll measures the first item height and multiplies it across all items, leaving blank gaps or jumpy scrollbars → keep card heights uniform (clamp multi-line text) when lists exceed 200 items.
- Placing `<span data-ashlar-list-filtered>` directly inside the `[data-ashlar-list]` root without a wrapper element → `list` hides `_filteredSpan.parentElement` only when it differs from the root → wrap `[data-ashlar-list-filtered]` and `[data-ashlar-list-selected]` in their own label `<span>` or `<p>`.
- Naming a row template `template[data-ashlar-template="row"]` when `data-ashlar-list="members"` is set → named templates must be prefixed with `<name>-row` (`members-row`) or use un-named `<template data-ashlar-item>`.
- Pointing a [Filter](./filter.md) range at a server-rendered list → the range keys are ignored and a dev warning appears once → feed the list from a [Data Coordinator](./data-coordinator.md) (`data-ashlar-list-source`).

## Related

- [Table](./table.md) — tabular grid with columns, sorting, and pagination.
- [Data Coordinator](./data-coordinator.md) — wires `data-ashlar-list-source` to stores and connectors.
- [Search](./search.md), [Filter](./filter.md), [Sort](./sort.md) — query controls that feed `list`.
