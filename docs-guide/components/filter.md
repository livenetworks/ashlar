---
title: Filter
summary: Checkbox filter groups with an "All" reset sentinel and numeric or date range filters, with URL/localStorage persistence and table, list, or data-store filtering.
since: 3.0
category: UI Components
order: 43
---

# Filter

> Put `data-ashlar-filter="<targetId>"` around checkbox controls (`data-ashlar-filter-key` + `data-ashlar-filter-value` and an optional `data-ashlar-filter-reset` sentinel) to filter lists or plain tables directly or delegate filtering to [Table](./table.md) and [Data Coordinator](./data-coordinator.md). A `<fieldset data-ashlar-filter-range>` with two inputs named `field[min]` / `field[max]` is a range filter; ranges work only on a [Data Store](./data-store.md) source.

## When to use it

- Multi-choice category or column filters where options within a group combine with OR logic and separate groups combine with AND logic.
- Numeric or date ranges (dates from/to, page counts, file sizes) on records held in a [Data Store](./data-store.md): use a range root (see [Range filter on a data-store source](#range-filter-on-a-data-store-source)).
- For free-text search, use [Search](./search.md).
- For moving items between available and chosen lists in a form, use [Picklist](./picklist.md).

## Quick start

```html
<ul data-ashlar-filter="employees-list">
	<li>
		<label>
			<input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-reset checked>
			All
		</label>
	</li>
	<li>
		<label>
			<input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="design">
			Design
		</label>
	</li>
	<li>
		<label>
			<input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="dev">
			Development
		</label>
	</li>
</ul>

<ul id="employees-list">
	<li data-dept="design">Ana — UI Designer</li>
	<li data-dept="dev">Marko — Developer</li>
</ul>
```

## How it works

`filter` owns checkbox state and the active filter value list (`data-ashlar-filter-values`):

1. **Sentinel rules:** Checking the `data-ashlar-filter-reset` input ("All") unchecks all value checkboxes. Checking a value unchecks the sentinel; unchecking the last value (or checking *every* value when a sentinel exists) automatically snaps back to the sentinel.
2. **Events:** On change, `filter` dispatches `ashlar-filter:change` (`{ key, values, targetId }`) on its own host (bubbling to [Table Coordinator](./table-coordinator.md)) and then dispatches a **cancelable** `ashlar-filter:change` on `#targetId`. When clearing active filters, it also emits `ashlar-filter:reset`. A range root sends two events per change, one per bound (see the range example below).
3. **Fallback DOM hiding:** If the target (such as [Table](./table.md), [List](./list.md), or [Data Coordinator](./data-coordinator.md)) calls `e.preventDefault()`, `filter` skips DOM hiding. Otherwise, it filters plain `<table>` column cells (matched by `data-ashlar-filter-col`, popover trigger `<th>`, header attributes, or header text) or child `data-<key>` attributes on non-table containers by setting `data-ashlar-filter-hide="true"`.
4. **Persistence & URL sync:** Supports [Persist](./persist.md) (`data-ashlar-persist`), [Hash](./hash.md) (`data-ashlar-hash`), and URL query parameters (`data-ashlar-query`).
5. **Active-filter look (CSS only):** while a root holds values it carries `data-ashlar-filter-values`; with no values the attribute is absent, never empty. A trigger whose popover is authored **immediately after it** lights up through CSS: the column funnel (`data-ashlar-table-col-filter`) gets an accent icon and a corner dot, and any other `[data-ashlar-popover-for]` trigger gets an accent dot in its corner. No JavaScript writes an indicator class. One popover may hold several roots, and its trigger stays lit while any of them is active.
6. **Range roots:** a root with `data-ashlar-filter-range` reads its two inputs by `name` (`field[min]`, `field[max]`), converts what was typed into record units, and sends the bounds as the filter keys `field[min]` / `field[max]`. Only the [Data Store](./data-store.md) path understands those keys. [Table](./table.md) and [List](./list.md) in server-rendered mode, and plain lists or tables, ignore them and warn once in dev mode. On a data-store source, a checkbox filter on an array field (such as `tags`) matches when any element matches.

## Examples

### Composing a column filter popover with Table

Put the [Popover](./popover.md) inside the `<th data-ashlar-table-filter-col="status">`, **immediately after** its trigger button, with a `data-ashlar-filter` list pointing at the table's `id`. Do **not** add `data-ashlar-filter-col` when targeting `[data-ashlar-table]`.

```html
<th data-ashlar-table-filter-col="status">
	Status
	<button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="status-pop" aria-label="Filter status">Filter</button>
	<div data-ashlar-popover id="status-pop">
		<ul id="status-filter" data-ashlar-filter="orders-table" data-ashlar-query="status">
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-reset checked> All</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="open"> Open</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="closed"> Closed</label></li>
		</ul>
	</div>
</th>
```

In a `<th>` the order is label, sort controls, funnel button, popover. The popover opens in the browser's top layer, so the header never clips it.

### Filtering a plain HTML table by column index

```html
<nav data-ashlar-filter="staff-table" data-ashlar-filter-col="1">
	<ul>
		<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-reset checked> All</label></li>
		<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-value="Admin"> Admin</label></li>
	</ul>
</nav>
```

### Range filter on a data-store source

Two range roots share one "Advanced filters" popover: a date range on `updated_at` (Unix seconds) and a size range typed in MB on `size_bytes`. The view, the filters and the store all point at the store `docs`.

```html
<ul data-ashlar-data-coordinator="docs" id="docs-coordinator" hidden>
	<li data-ashlar-data-store id="docs">
		<script type="application/json">
			[
				{ "id": 1, "title": "Budget 2026", "updated_at": 1767571200, "size_bytes": 524288 },
				{ "id": 2, "title": "Annual report", "updated_at": 1769990400, "size_bytes": 7340032 }
			]
		</script>
	</li>
</ul>

<button type="button" class="btn btn-outline" data-ashlar-popover-for="docs-advanced">Advanced filters</button>
<div data-ashlar-popover id="docs-advanced">
	<fieldset data-ashlar-filter="docs" data-ashlar-filter-range="date" data-ashlar-query="updated">
		<legend>Updated</legend>
		<div class="form-element">
			<label for="docs-updated-from">From</label>
			<input type="date" id="docs-updated-from" name="updated_at[min]" data-ashlar-date>
		</div>
		<div class="form-element">
			<label for="docs-updated-to">To</label>
			<input type="date" id="docs-updated-to" name="updated_at[max]" data-ashlar-date>
		</div>
	</fieldset>
	<fieldset data-ashlar-filter="docs" data-ashlar-filter-range="number" data-ashlar-filter-scale="1048576" data-ashlar-query="size">
		<legend>Size (MB)</legend>
		<div class="form-element">
			<label for="docs-size-min">Min</label>
			<input type="number" id="docs-size-min" name="size_bytes[min]" min="0" step="0.1">
		</div>
		<div class="form-element">
			<label for="docs-size-max">Max</label>
			<input type="number" id="docs-size-max" name="size_bytes[max]" min="0" step="0.1">
		</div>
	</fieldset>
</div>

<div id="docs-table" data-ashlar-table="docs" data-ashlar-table-source="docs">
	<table>
		<thead><tr><th data-ashlar-table-col="title">Title</th></tr></thead>
		<tbody data-ashlar-table-body></tbody>
	</table>
	<template data-ashlar-template="docs-row">
		<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}"><td>{{ title }}</td></tr>
	</template>
</div>
```

- **Conversion:** a `date` range sends Unix seconds (`data-ashlar-filter-unit="s"`, the default) or milliseconds (`"ms"`). "From" becomes the start of that day and "To" the end of that day, in local time. A `number` range multiplies what was typed by `data-ashlar-filter-scale` (default `1`; `1048576` turns MB into bytes).
- **Reversed bounds** are swapped before conversion. The inputs keep what was typed.
- **State and URL:** `data-ashlar-filter-values`, the `data-ashlar-query` parameter and the `data-ashlar-hash` value hold `min..max` in typed units (`2026-01-01..2026-01-31`, `..20`, `1.5..`). [Persist](./persist.md), the URL and the back button therefore restore the inputs. An empty `data-ashlar-query` uses the field name as the parameter name.
- **Events:** each change sends two `ashlar-filter:change` events, one per bound, such as `{ key: 'updated_at[min]', values: ['1767225600'], targetId: 'docs' }`, with values in record units. `values: []` removes that bound. A root that never held a bound sends nothing. Going back to both bounds empty also sends `ashlar-filter:reset`.
- **Clearing:** a [Table Coordinator](./table-coordinator.md) Reset button removes `data-ashlar-filter-values` from range roots, which empties their inputs and removes both bounds.

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-filter` | wrapper (`<ul>`, `<nav>`, range `<fieldset>`) | target element `id` (author) | — | ID of the target list, table, or coordinator store to filter. |
| `data-ashlar-filter-key` | `<input type="checkbox">` | field name (author) | — | Key sent in `ashlar-filter:change` and matched against `data-<key>` on list items. |
| `data-ashlar-filter-value` | `<input type="checkbox">` | string (author) | `""` | Filter value matched when checked (empty value also acts as reset). |
| `data-ashlar-filter-reset` | `<input type="checkbox">` | presence (author) | — | Marks the "All" sentinel checkbox. |
| `data-ashlar-filter-col` | wrapper | 0-based column index or name (author) | — | Column index used when filtering a plain HTML `<table>`. |
| `data-ashlar-filter-range` | range root (`<fieldset>`) | `"number"` \| `"date"` (author) | `"number"` (also when empty) | Marks a range root whose two inputs are named `field[min]` / `field[max]`, and sets how the typed bounds are read. Data-store path only. |
| `data-ashlar-filter-unit` | range root | `"s"` \| `"ms"` (author) | `"s"` | Timestamp unit of the record field for a `date` range. |
| `data-ashlar-filter-scale` | range root | number greater than `0` (author) | `1` | Multiplier from the typed value to the record value for a `number` range (`1048576`: MB → bytes). Zero, negative or non-numeric values count as `1`. |
| `name="field[min]"` / `name="field[max]"` | inputs of a range root | native `name` (author) | — | Declares the record field and the bound. Either input may be left out for an open-ended range. |
| `data-ashlar-hash` | wrapper | namespace \| presence (author) | — | Syncs filter state to the URL hash fragment. |
| `data-ashlar-query` | wrapper | param name \| presence (author) | — | Syncs filter state to a URL query parameter (`?key=a,b`) and `popstate`. |
| `data-ashlar-filter-values` | wrapper | checkbox root: comma-joined, percent-encoded values; range root: `min..max` in typed units (runtime; author it for an initial state) | absent | Present only while the root is active, never empty. Restored by [Persist](./persist.md), the URL query and the hash; CSS reads it to light the trigger whose popover follows it. |
| `data-ashlar-filter-hide` | target child / `<tr>` | `"true"` \| `"collapse"` \| `"none"` (runtime) | — | Set to `"true"` by runtime on filtered-out rows/children (`display: none !important`). |
| `data-ashlar-filter-target` | target element | target `id` (runtime) | — | Set on `#targetId` by runtime so newly added rows are re-filtered. |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-filter:change` | emits | **yes** (on target) | `{ key, values, targetId }` | Dispatched on wrapper (non-cancelable) and on `#targetId` (cancelable; `preventDefault()` skips DOM hiding). A range root sends two per change, keys `field[min]` / `field[max]`, values in record units (`[]` removes the bound). |
| `ashlar-filter:reset` | emits | no | `{ targetId }` | Dispatched when active values clear back to none / sentinel. |

### JavaScript API

Available on the filter wrapper element as `el.ashlarFilter`.

| Member | Description |
|---|---|
| `targetId` / `colIndex` | Live target ID and resolved plain-table column index. |
| `nsKey` / `hashEnabled` | Hash namespace and whether URL hash sync is active. |
| `queryParam` / `queryEnabled` | Query parameter key and whether URL query sync is active. |
| `rangeType` / `rangeUnit` / `rangeScale` | Live readers of the range attributes: `rangeType` is `null` without `data-ashlar-filter-range`, otherwise `'date'` or `'number'`; `rangeUnit` is `'s'` or `'ms'`; `rangeScale` is the attribute as a number (`1` when absent or non-numeric). |
| `destroy()` | Clears plain-table filter entries, removes listeners, and detaches the instance. |

## Accessibility

Uses native `<input type="checkbox">` controls inside `<label>` wrappers for built-in keyboard navigation and screen reader announcements. When placed inside a [Popover](./popover.md), label the trigger button clearly (for example `aria-label="Filter status"`).

## Common mistakes

- Setting `input.checked = true` in JS without dispatching `change` → `filter` never notices programmatic property writes → dispatch `input.dispatchEvent(new Event('change', { bubbles: true }))`.
- Adding `data-ashlar-filter-col` when targeting `[data-ashlar-table]` → `filter` emits `key` for `ashlar-table`; keep `data-ashlar-filter-col` strictly for plain `<table>` elements.
- Using `data-ashlar-persist` without an `id` or key value → `persist` cannot compute a storage key → add `id="..."` or `data-ashlar-persist="key"`.
- Authoring a filter popover anywhere but immediately after its trigger → it still filters, but the trigger never shows the active look → put the popover right after the button (inside the `<th>` for a column funnel).
- Pointing a range root at a server-rendered table or list, or at a plain container → the range keys are ignored and a dev warning appears once → feed the view from a [Data Store](./data-store.md) through a [Data Coordinator](./data-coordinator.md).
- Leaving out `name="field[min]"` / `name="field[max]"` on range inputs → the root has nothing to read → name both inputs after the record field.
- Using `type="text"` for a number bound → text such as `1,5` is not parsed, and once a bound was set the state echo clears it → use `type="number"` or [`data-ashlar-number`](./number.md).
- Expecting Reset to clear a date typed into a `data-ashlar-date` input but never committed (no pick, no blur) → uncommitted text is not a filter, so it stays as typed → pick the date or leave the field to commit it.
- Giving several range roots on one target the same `data-ashlar-query` / `data-ashlar-hash` value → they overwrite each other's URL state → give each root its own value.
- Using `data-ashlar-hash` on a number range → number ranges also filter on `input`, so every keystroke writes `location.hash` and adds a history entry → prefer `data-ashlar-query`.

## Related

- [Table](./table.md) — consumes `ashlar-filter:change` for column filtering.
- [Table Coordinator](./table-coordinator.md) — wires child filters, search, and tables automatically.
- [Search](./search.md) — text search paired with filters.
- [Persist](./persist.md) — saves `data-ashlar-filter-values` to `localStorage`.
- [Data Store](./data-store.md) — evaluates range and "any of" filters locally.
- [Date](./date.md) and [Number](./number.md) — enhanced inputs for range bounds.
