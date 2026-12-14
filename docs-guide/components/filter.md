---
title: Filter
summary: Checkbox-driven filter groups with an "All" reset sentinel, URL/localStorage persistence, and table or list filtering.
since: 3.0
category: UI Components
order: 43
---

# Filter

> Put `data-ashlar-filter="<targetId>"` around checkbox controls (`data-ashlar-filter-key` + `data-ashlar-filter-value` and an optional `data-ashlar-filter-reset` sentinel) to filter lists or plain tables directly or delegate filtering to [Table](./table.md) and [Data Coordinator](./data-coordinator.md).

## When to use it

- Multi-choice category or column filters where options within a group combine with OR logic and separate groups combine with AND logic.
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
2. **Events:** On change, `filter` dispatches `ashlar-filter:change` (`{ key, values, targetId }`) on its own host (bubbling to [Table Coordinator](./table-coordinator.md)) and then dispatches a **cancelable** `ashlar-filter:change` on `#targetId`. When clearing active filters, it also emits `ashlar-filter:reset`.
3. **Fallback DOM hiding:** If the target (such as [Table](./table.md), [List](./list.md), or [Data Coordinator](./data-coordinator.md)) calls `e.preventDefault()`, `filter` skips DOM hiding. Otherwise, it filters plain `<table>` column cells (matched by `data-ashlar-filter-col`, popover trigger `<th>`, header attributes, or header text) or child `data-<key>` attributes on non-table containers by setting `data-ashlar-filter-hide="true"`.
4. **Persistence & URL sync:** Supports [Persist](./persist.md) (`data-ashlar-persist`), [Hash](./hash.md) (`data-ashlar-hash`), and URL query parameters (`data-ashlar-query`).

## Examples

### Composing a column filter popover with Table

Pair [Popover](./popover.md) in a `<th data-ashlar-table-filter-col="status">` with a `data-ashlar-filter` list pointing at the table's `id`. Do **not** add `data-ashlar-filter-col` when targeting `[data-ashlar-table]`.

```html
<th data-ashlar-table-filter-col="status">
	Status
	<button type="button" data-ashlar-popover-for="status-pop" aria-label="Filter status">Filter</button>
</th>

<div data-ashlar-popover id="status-pop">
	<ul id="status-filter" data-ashlar-filter="orders-table" data-ashlar-query="status">
		<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-reset checked> All</label></li>
		<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="open"> Open</label></li>
		<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="closed"> Closed</label></li>
	</ul>
</div>
```

### Filtering a plain HTML table by column index

```html
<nav data-ashlar-filter="staff-table" data-ashlar-filter-col="1">
	<ul>
		<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-reset checked> All</label></li>
		<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-value="Admin"> Admin</label></li>
	</ul>
</nav>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-filter` | wrapper (`<ul>`, `<nav>`) | target element `id` (author) | — | ID of the target list, table, or coordinator store to filter. |
| `data-ashlar-filter-key` | `<input type="checkbox">` | field name (author) | — | Key sent in `ashlar-filter:change` and matched against `data-<key>` on list items. |
| `data-ashlar-filter-value` | `<input type="checkbox">` | string (author) | `""` | Filter value matched when checked (empty value also acts as reset). |
| `data-ashlar-filter-reset` | `<input type="checkbox">` | presence (author) | — | Marks the "All" sentinel checkbox. |
| `data-ashlar-filter-col` | wrapper | 0-based column index or name (author) | — | Column index used when filtering a plain HTML `<table>`. |
| `data-ashlar-hash` | wrapper | namespace \| presence (author) | — | Syncs filter state to the URL hash fragment. |
| `data-ashlar-query` | wrapper | param name \| presence (author) | — | Syncs filter state to a URL query parameter (`?key=a,b`) and `popstate`. |
| `data-ashlar-filter-values` | wrapper | encoded CSV (author / runtime) | — | Runtime-maintained active values; restored by [Persist](./persist.md) or authored initial state. |
| `data-ashlar-filter-hide` | target child / `<tr>` | `"true"` \| `"collapse"` \| `"none"` (runtime) | — | Set to `"true"` by runtime on filtered-out rows/children (`display: none !important`). |
| `data-ashlar-filter-target` | target element | target `id` (runtime) | — | Set on `#targetId` by runtime so newly added rows are re-filtered. |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-filter:change` | emits | **yes** (on target) | `{ key, values, targetId }` | Dispatched on wrapper (non-cancelable) and on `#targetId` (cancelable; `preventDefault()` skips DOM hiding). |
| `ashlar-filter:reset` | emits | no | `{ targetId }` | Dispatched when active values clear back to none / sentinel. |

### JavaScript API

Available on the filter wrapper element as `el.ashlarFilter`.

| Member | Description |
|---|---|
| `targetId` / `colIndex` | Live target ID and resolved plain-table column index. |
| `nsKey` / `hashEnabled` | Hash namespace and whether URL hash sync is active. |
| `queryParam` / `queryEnabled` | Query parameter key and whether URL query sync is active. |
| `destroy()` | Clears plain-table filter entries, removes listeners, and detaches the instance. |

## Accessibility

Uses native `<input type="checkbox">` controls inside `<label>` wrappers for built-in keyboard navigation and screen reader announcements. When placed inside a [Popover](./popover.md), label the trigger button clearly (for example `aria-label="Filter status"`).

## Common mistakes

- Setting `input.checked = true` in JS without dispatching `change` → `filter` never notices programmatic property writes → dispatch `input.dispatchEvent(new Event('change', { bubbles: true }))`.
- Adding `data-ashlar-filter-col` when targeting `[data-ashlar-table]` → `filter` emits `key` for `ashlar-table`; keep `data-ashlar-filter-col` strictly for plain `<table>` elements.
- Using `data-ashlar-persist` without an `id` or key value → `persist` cannot compute a storage key → add `id="..."` or `data-ashlar-persist="key"`.

## Related

- [Table](./table.md) — consumes `ashlar-filter:change` for column filtering.
- [Table Coordinator](./table-coordinator.md) — wires child filters, search, and tables automatically.
- [Search](./search.md) — text search paired with filters.
- [Persist](./persist.md) — saves `data-ashlar-filter-values` to `localStorage`.
