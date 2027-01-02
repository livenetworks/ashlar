---
title: Table Select
summary: Adds opt-in row checkboxes, filter-aware select-all, and a live selection counter to any Ashlar table.
category: UI Components
since: 3.5
order: 40.1
---

# Table Select

> Add `data-ashlar-table-select` to a [Table](./table.md) wrapper to track selected row IDs across sorting, filtering, and virtual scrolling, mark selected rows with `data-ashlar-table-select-checked`, and keep a header select-all checkbox and footer counter in sync.

## When to use it

- Selecting one or more rows inside a [Table](./table.md) for bulk actions (export, archive, batch delete).
- Use [List](./list.md) (`data-ashlar-list-selectable`) for non-tabular card grids or feeds.
- Use [Picklist](./picklist.md) when moving items between an "available" pool and a "selected" list in a form.
- Always confirm multi-row bulk actions with a [Modal](./modal.md) summarizing the affected count (`selectedCount`) — reserve [Confirm](./confirm.md) for single-row actions only.

## Quick start

Add `data-ashlar-table-select` to the table wrapper, put `data-ashlar-table-select-all` on a header cell (a checkbox is created automatically), and mark each row with `data-ashlar-table-row`, `data-ashlar-table-row-id`, and a checkbox carrying `data-ashlar-table-select-row`:

```html
<div id="employees-table" data-ashlar-table="employees" data-ashlar-table-select>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-select-all></th>
				<th data-ashlar-table-col="name">Name</th>
				<th data-ashlar-table-col="salary">Salary</th>
			</tr>
		</thead>
		<tbody>
			<tr data-ashlar-table-row data-ashlar-table-row-id="1">
				<td><input type="checkbox" data-ashlar-table-select-row aria-label="Select Ana Petrova"></td>
				<td>Ana Petrova</td>
				<td data-ashlar-value="120000">$<data value="120000" data-ashlar-number>120,000</data></td>
			</tr>
			<tr data-ashlar-table-row data-ashlar-table-row-id="2">
				<td><input type="checkbox" data-ashlar-table-select-row aria-label="Select Marko Nikolov"></td>
				<td>Marko Nikolov</td>
				<td data-ashlar-value="95000">$<data value="95000" data-ashlar-number>95,000</data></td>
			</tr>
		</tbody>
	</table>
	<footer>
		<p>
			<span class="hidden">(<span data-ashlar-table-select-count data-ashlar-number></span> selected)</span>
		</p>
	</footer>
</div>
```

## How it works

`Table Select` is an opt-in sub-component that mounts on the same `data-ashlar-table` host element as [Table](./table.md) (it exposes `el.ashlarTableSelect` without adding coupling inside `Table` itself):

- **ID-keyed selection (`selectedIds`):** Selected rows are stored as string keys in a `Set` keyed by `data-ashlar-table-row-id`. Because selection is keyed by ID rather than DOM row nodes, checked rows stay selected across sorting, filtering, virtual-scroll recycling, and windowed page eviction.
- **Filter-aware select-all:** Clicking the header checkbox selects every row that passes the current search and filter — including off-DOM rows in virtual tables (> 200 rows). Unchecking removes only the rows passing the current filter; rows selected earlier that are currently hidden by the filter remain selected. Its `checked` and `indeterminate` states are computed over that same filtered set, and clicking it when 0 rows match keeps it unchecked.
- **Windowed tables:** When both `data-ashlar-table-window` and `data-ashlar-table-source` are present on the host, the select-all checkbox is hidden automatically because only resident pages exist in the browser.
- **Live updates without scroll overhead:** `Table Select` re-applies row marks on `ashlar-table:rows-rendered`, and recalculates the header checkbox state only on `ashlar-table:ready`, `ashlar-table:filter`, and `ashlar-table:rendered` (never on every scroll frame).
- **Silent reset on source change:** Changing `data-ashlar-table-source` replaces `selectedIds` with an empty `Set`, updates row marks, header checkbox, and footer counter, and emits no event.

It does **not** persist selection across reloads, render row checkboxes, or execute bulk actions.

## Examples

### Data-driven table with custom select-all label and bulk action clear

Pair `Table Select` with a [Data Coordinator](./data-coordinator.md) table, customize the generated header checkbox label with `data-ashlar-table-select-all-label`, and clear selection via `ashlar-table-select:request-clear` after a [Modal](./modal.md)-confirmed bulk action:

```html
<section id="docs-table"
         data-ashlar-table="docs"
         data-ashlar-table-source="docs"
         data-ashlar-table-select
         data-ashlar-table-select-all-label="Select all documents">
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-select-all></th>
				<th data-ashlar-table-col="title">Title</th>
			</tr>
		</thead>
		<tbody data-ashlar-table-body></tbody>
	</table>
	<footer>
		<p>
			<span class="hidden">(<span data-ashlar-table-select-count data-ashlar-number></span> selected)</span>
		</p>
	</footer>
	<template data-ashlar-template="docs-row">
		<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
			<td><input type="checkbox" data-ashlar-table-select-row aria-label="Select document"></td>
			<td>{{ title }}</td>
		</tr>
	</template>
</section>

<script>
	const tableHost = document.getElementById('docs-table');
	tableHost.addEventListener('ashlar-table-select:change', (e) => {
		console.log('Selected count:', e.detail.count, Array.from(e.detail.selectedIds));
	});
	// After a bulk action completes, ask the host to clear selection:
	// tableHost.dispatchEvent(new CustomEvent('ashlar-table-select:request-clear'));
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-select` *(author)* | Table host | presence | absent | Opts in to row selection; removing it destroys the component and resets marks. |
| `data-ashlar-table-select-row` *(author)* | `<input type="checkbox">` | presence | — | Row selection checkbox inside a `[data-ashlar-table-row]` row. |
| `data-ashlar-table-select-all` *(author)* | `<th>` or checkbox | presence | — | Selects or clears every row passing the current filter (auto-creates a checkbox when placed on `<th>`). |
| `data-ashlar-table-select-all-label` *(author)* | Table host | string | `"Select all"` | Accessible `aria-label` on a component-created select-all checkbox; live-observed. |
| `data-ashlar-table-select-count` *(author)* | Footer element | presence | — | Shows the selected count; its parent element is shown only while the count is above zero. |
| `data-ashlar-table-select-checked` *(runtime)* | `<tr>` | presence | absent | Written on each selected row by the component. |
| `data-ashlar-table-source` *(read)* | Table host | string | absent | Changing it clears selection silently and updates windowed select-all visibility. |
| `data-ashlar-table-window` *(read)* | Table host | integer | absent | Combined with `data-ashlar-table-source`, hides the select-all checkbox. |

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-table-select:change` | emits | no | `{ table, selectedIds, count }` | After a row toggle, select-all toggle, or `ashlar-table-select:request-clear`. |
| `ashlar-table-select:all` | emits | no | `{ table, selected }` | When the header select-all checkbox changes, immediately before `ashlar-table-select:change`. |
| `ashlar-table-select:request-clear` | listens | no | — | Clears `selectedIds`, resets checkboxes and counter, and emits `ashlar-table-select:change` with `count: 0`. Must target the table host itself. |
| `ashlar-table:collect-rows` | emits | no | `{ rows }` or `{ filteredIds }` | Requests off-DOM server rows (at construction / `destroy()`) or filtered IDs (for select-all) from [Table](./table.md). |
| `ashlar-table:rows-rendered` | listens | no | — | Re-marks every rendered row from `selectedIds`. |
| `ashlar-table:ready`, `filter`, `rendered` | listens | no | table payload | Recomputes select-all `checked` and `indeterminate` state. |

### JavaScript API

Available on the table wrapper element as `el.ashlarTableSelect`.

| Member | Description |
|---|---|
| `selectedIds` | `Set<string>` of currently selected row ID strings. |
| `selectedCount` | Read-only integer size of `selectedIds`. |
| `destroy()` | Removes listeners, restores authored checkbox state (or removes a created checkbox), clears row marks (including off-DOM server rows), resets the counter, and detaches `el.ashlarTableSelect`. |

## Accessibility

- A checkbox generated inside `<th data-ashlar-table-select-all>` receives `aria-label` from `data-ashlar-table-select-all-label` (fallback `"Select all"`). Update the attribute in the page language; changes apply live.
- Author a clear `aria-label` on every row checkbox (`input[data-ashlar-table-select-row]`).
- For bulk operations affecting multiple rows, present the exact `selectedCount` inside a confirmation [Modal](./modal.md).

## Common mistakes

- Omitting `data-ashlar-table-row` or `data-ashlar-table-row-id` on `<tr>` → checking the box reverts it immediately because no key exists → include both attributes on every selectable row.
- Dispatching `ashlar-table-select:request-clear` from a button or row inside the table → ignored by the host-target check → dispatch it directly on the `[data-ashlar-table]` wrapper element.
- Placing `<span data-ashlar-table-select-count>` directly inside the table host without its own wrapper `<span>` → the component hides the counter's parent element when 0 rows are selected → wrap it in an inner `<span>` or `<p>`.
- Assuming `selectedIds` only contains visible rows after select-all on a virtual table (> 200 rows) → it holds every row passing the current filter, including off-DOM rows → confirm bulk actions with `selectedCount` in a [Modal](./modal.md).

## Related

- [Table](./table.md) — parent host owning row rendering, filtering, and virtual scrolling.
- [Table Resize](./table-resize.md) — column resizing sub-component on the same host.
- [Table Columns](./table-columns.md) — column visibility sub-component on the same host.
- [Modal](./modal.md) — required confirmation overlay for multi-row bulk actions.
- [List](./list.md) — non-tabular list view with its own `ashlar-list:*` selection contract.
