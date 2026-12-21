---
title: Table Coordinator
summary: Mediates clear-all resets, keyboard '/' search focus, and plain-table empty states within a scoped table wrapper container.
since: 3.0
category: Coordinators
order: 12
---

# Table Coordinator

> Wrap a table along with its search bar, filter popovers, and reset buttons in `[data-ashlar-table-coordinator]`—Ashlar handles reset buttons (`data-ashlar-table-clear`), pressing `/` to focus search, and empty-state visibility on plain SSR tables. The column funnel lights up through CSS from the filter's own state.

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
						<div id="role-filter" data-ashlar-popover>
							<ul data-ashlar-filter="employees-table">
								<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-reset checked> All</label></li>
								<li><label><input type="checkbox" data-ashlar-filter-key="role" data-ashlar-filter-value="Admin"> Admin</label></li>
							</ul>
						</div>
					</th>
				</tr>
			</thead>
			<tbody>
				<tr><td>Elena</td><td>Admin</td></tr>
			</tbody>
		</table>
	</div>
</section>
```

## How it works

`table-coordinator` observes four scoped behaviors inside its host subtree:

1. **Header filter indicator (CSS, not this coordinator):** the funnel's active look is pure CSS on the filter root's `data-ashlar-filter-values`, read through the button + popover adjacency. Author the popover immediately after the funnel button, inside the `<th>`. The coordinator never touches the button.
2. **Scoped clear / reset:** Clicking `[data-ashlar-table-clear]` or `[data-ashlar-table-clear-all]` inside the wrapper resets `[data-ashlar-search]` / paired search inputs / `data-ashlar-data-coordinator-search`, checks any `[data-ashlar-filter-reset]` checkboxes inside linked filters, clears range filters (removes their `data-ashlar-filter-values`), and dispatches `ashlar-table:request-clear-filters` directly to SSR `[data-ashlar-table]` instances (Data-Driven tables refresh automatically from their cleared source controls).
3. **Plain SSR empty-state observer:** When the enclosed `<table>` is *not* an `ashlar-table` (for example a plain search-only SSR table) and a `<template data-ashlar-table-empty>` exists inside the wrapper, `table-coordinator` watches `<tbody>` mutations (`data-ashlar-search-hide`, `data-ashlar-filter-hide`, `hidden`, `.hidden`, `display`) and shows or hides the cloned empty-state block directly after `.table-container` or `<table>` whenever rows exist and all non-empty rows are hidden.
4. **Global `/` search shortcut:** Registers one module-level `keydown` listener so pressing `/` outside `<input>`, `<textarea>`, or `contenteditable` elements focuses the first `[data-ashlar-table-coordinator] [data-ashlar-search-for]` (or document `[data-ashlar-search-for]`) input. Author the toolbar search before the table: a column filter popover's option search sits inside the `<th>` and would otherwise be the first match.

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
| `data-ashlar-table-coordinator` *(author)* | Outer `<section>` or `<div>` wrapper | Marker | — | Scopes reset actions and plain-table empty states to descendant elements. |
| `data-ashlar-table-clear` *(author)* | `<button type="button">` | Trigger | — | Resets search inputs and filter controls for the enclosing table. |
| `data-ashlar-table-clear-all` *(author)* | `<button type="button">` | Trigger | — | Treated identically to `data-ashlar-table-clear` inside the enclosing coordinator subtree. |
| `data-ashlar-table-col-filter` *(author)* | Button inside `<th>` | Marker | — | Funnel button; its popover follows it immediately, and its active look is CSS. |
| `data-ashlar-table-filter-col` *(author)* | `<th>` | Filter field key | Falls back to `data-ashlar-filter-col`, `-filter-key`, `-table-col` | Associates a table header with a filter key. Read by `ashlar-table` and the filter's plain-table path, not by this coordinator. |
| `data-ashlar-table-empty` *(author & runtime)* | `<template>` inside wrapper, or generated element | Marker | — | Cloned after `.table-container`/`<table>` on plain SSR tables when search/filter hides every row. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-filter:change` | *(listens)* | `{ key, values, targetId }` | Updates the plain-table empty state. |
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

- Authoring a filter popover anywhere but immediately after its funnel button → the funnel never shows the active look, because CSS reads the popover that follows the button → put it inside the `<th>`, right after the button.
- Nesting multiple tables with `[data-ashlar-search-for]` expecting `/` to pick which coordinator the mouse last hovered → `/` always focuses the first `[data-ashlar-table-coordinator] [data-ashlar-search-for]` in document order.
- Authoring the toolbar search after the table while column popovers contain an option search → `/` focuses the first `[data-ashlar-search-for]` in document order, which is now inside a `<th>` → put the toolbar search before the table.
- Authoring an extra filter for the same source outside the wrapper (an "Advanced filters" popover) while column filters for it sit inside → Reset clears only the inside ones, because filter roots outside the wrapper are looked up only when none inside it target the source → put every filter for that source inside the wrapper.

## Related

- [Table](./table.md) — underlying table renderer and event source.
- [Filter](./filter.md) and [Search](./search.md) — coordinated filter and query primitives.
- [Popover](./popover.md) — floating filter menus, authored right after their trigger button.
