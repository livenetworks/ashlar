---
title: Table Coordinator
summary: Mediates filter active indicators, clear-all resets, keyboard '/' search focus, and plain-table empty states within a scoped table wrapper container.
since: 3.0
category: Coordinators
order: 12
---

# Table Coordinator

> Wrap a table along with its search bar, filter popovers, and reset buttons in `[data-ashlar-table-coordinator]`—Ashlar handles column filter badges (`.ashlar-filter-active`), reset buttons (`data-ashlar-table-clear`), pressing `/` to focus search, and empty-state visibility on plain SSR tables.

## When to use it

- Any table page combining [`table`](./table.md) (or a plain `<table>` enhanced only with [`search`](./search.md)/[`filter`](./filter.md)) with header column filters and toolbar reset controls.
- Hosting multiple independent tables on one page without global clear-button collisions.

## Quick start

Wrap your toolbar, table, and filter popovers in `<section data-ashlar-table-coordinator>`:

```html
<section class="section-card" data-ashlar-table-coordinator>
	<header>
		<search aria-label="Search employees">
			<input type="search" data-ashlar-search-for="employees-table" placeholder="Search… (Press /)">
			<button type="button" class="btn btn-sm btn-ghost" data-ashlar-search-clear>Clear</button>
		</search>
		<button type="button" class="btn btn-sm btn-outline" data-ashlar-table-clear>Reset filters</button>
	</header>

	<div id="employees-table" data-ashlar-table="employees">
		<table>
			<thead>
				<tr>
					<th>Name</th>
					<th data-ashlar-table-filter-col="role">
						<span>Role</span>
						<button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="role-filter" aria-label="Filter by role">Filter</button>
					</th>
				</tr>
			</thead>
			<tbody>
				<tr><td>Elena</td><td>Admin</td></tr>
			</tbody>
		</table>
	</div>

	<div id="role-filter" data-ashlar-popover>
		<ul data-ashlar-filter="employees-table">
			<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-reset checked> All</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-value="Admin"> Admin</label></li>
		</ul>
	</div>
</section>
```

## How it works

`table-coordinator` observes four scoped behaviors inside its host subtree:

1. **Header filter active class:** Listens for `ashlar-filter:change` inside the wrapper, locates the matching `<th>` (`data-ashlar-table-filter-col`, `-filter-col`, `-filter-key`, or `data-ashlar-field`), and toggles `.ashlar-filter-active` on its child `[data-ashlar-table-col-filter]` button.
2. **Scoped clear / reset:** Clicking `[data-ashlar-table-clear]` or `[data-ashlar-table-clear-all]` inside the wrapper strips `.ashlar-filter-active` across headers, resets `[data-ashlar-search]` / paired search inputs / `data-ashlar-data-coordinator-search`, checks any `[data-ashlar-filter-reset]` checkboxes inside linked filters, and dispatches `ashlar-table:request-clear-filters` directly to SSR `[data-ashlar-table]` instances (Data-Driven tables refresh automatically from their cleared source controls).
3. **Plain SSR empty-state observer:** When the enclosed `<table>` is *not* an `ashlar-table` (for example a plain search-only SSR table) and a `<template data-ashlar-table-empty>` exists inside the wrapper, `table-coordinator` watches `<tbody>` mutations (`data-ashlar-search-hide`, `data-ashlar-filter-hide`, `hidden`, `.hidden`, `display`) and shows or hides the cloned empty-state block directly after `.table-container` or `<table>` whenever rows exist and all non-empty rows are hidden.
4. **Global `/` search shortcut:** Registers one module-level `keydown` listener so pressing `/` outside `<input>`, `<textarea>`, or `contenteditable` elements focuses the first `[data-ashlar-table-coordinator] [data-ashlar-search-for]` (or document `[data-ashlar-search-for]`) input.

## Examples

### Empty state for a plain search-only SSR table

Use `table-coordinator` around a plain `<table>` enhanced only with [`search`](./search.md) and a `<template data-ashlar-table-empty>`:

```html
<section data-ashlar-table-coordinator>
	<search aria-label="Search invoices">
		<input type="search" data-ashlar-search-for="plain-invoices" placeholder="Filter invoices…">
	</search>

	<div class="table-container">
		<table id="plain-invoices" data-ashlar-search="" data-ashlar-search-items="tbody tr">
			<thead><tr><th>Invoice</th><th>Amount</th></tr></thead>
			<tbody>
				<tr><td>INV-101</td><td>$450</td></tr>
			</tbody>
		</table>
	</div>

	<template data-ashlar-table-empty>
		<p>No invoices match your search. <button type="button" class="btn btn-sm" data-ashlar-table-clear>Clear</button></p>
	</template>
</section>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-coordinator` *(author)* | Outer `<section>` or `<div>` wrapper | Marker | — | Scopes filter indicator syncing, reset actions, and plain-table empty states to descendant elements. |
| `data-ashlar-table-clear` *(author)* | `<button type="button">` | Trigger | — | Resets search inputs, filter controls, and `.ashlar-filter-active` badges for the enclosing table. |
| `data-ashlar-table-clear-all` *(author)* | `<button type="button">` | Trigger | — | Treated identically to `data-ashlar-table-clear` inside the enclosing coordinator subtree. |
| `data-ashlar-table-col-filter` *(author)* | Button inside `<th>` | Marker | — | Receives `.ashlar-filter-active` when filters for its column key have active values. |
| `data-ashlar-table-filter-col` *(author)* | `<th>` | Filter field key | Falls back to `data-ashlar-filter-col`, `-filter-key`, `-field` | Associates a table header with filter key events. |
| `data-ashlar-table-empty` *(author & runtime)* | `<template>` inside wrapper, or generated element | Marker | — | Cloned after `.table-container`/`<table>` on plain SSR tables when search/filter hides every row. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-filter:change` | *(listens)* | `{ key, values, targetId }` | Toggles `.ashlar-filter-active` on the matching `<th>` filter button and updates plain-table empty state. |
| `ashlar-table:request-clear-filters` | Emits *(SSR `ashlar-table` only)* | `{ table }` | Dispatched on clear button click when the resolved table has no `data-ashlar-table-source`. |

### JavaScript API

Instance attached at `el.ashlarTableCoordinator`.

| Member | Description |
|---|---|
| `destroy()` | Disconnects the empty-state `MutationObserver`, removes injected empty element if created, detaches listeners, and deletes `el.ashlarTableCoordinator`. |

## Accessibility

- Give `[data-ashlar-table-col-filter]` icon buttons an explicit `aria-label` (for example `"Filter status"`).
- Pressing `/` outside inputs, textareas, and `contenteditable` editors focuses the search input directly (`preventDefault()` prevents typing `/` into the field on focus).

## Common mistakes

- Placing filter popovers outside `<section data-ashlar-table-coordinator>` → `ashlar-filter:change` events emitted from detached popovers never bubble through the coordinator wrapper, so `.ashlar-filter-active` stays unlit and `Reset filters` fails to find `[data-ashlar-filter-reset]` → keep table, search, and filter popovers inside the same `[data-ashlar-table-coordinator]` wrapper.
- Nesting multiple tables with `[data-ashlar-search-for]` expecting `/` to pick which coordinator the mouse last hovered → `/` always focuses the first `[data-ashlar-table-coordinator] [data-ashlar-search-for]` in document order.

## Related

- [Table](./table.md) — underlying table renderer and event source.
- [Filter](./filter.md) and [Search](./search.md) — coordinated filter and query primitives.
- [Popover](./popover.md) — floating filter menus hosted inside `[data-ashlar-table-coordinator]`.
