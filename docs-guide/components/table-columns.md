---
title: Table Columns
summary: Lets users show or hide columns in any Ashlar table using checkboxes, native hidden attributes, and optional localStorage persistence.
category: UI Components
since: 3.5
order: 40.3
---

# Table Columns

> Add `data-ashlar-table-columns` to a [Table](./table.md) wrapper and wire checkboxes with `data-ashlar-table-columns-toggle="<col>"`. Hidden column names are stored in `data-ashlar-table-columns-hidden`, and matching `<th>` and `<td>` cells toggle using the native `hidden` attribute.

## When to use it

- Giving users a column chooser popover to hide secondary columns on wide tables (with optional persistence via [Persist](./persist.md)).
- Use [Filter](./filter.md) or [Search](./search.md) instead when hiding *rows* by data values rather than *columns*.
- Use [Table Resize](./table-resize.md) instead when adjusting column widths.

## Quick start

Add `data-ashlar-table-columns` on the table host (plus `data-ashlar-persist` and an `id` to remember choices across reloads), name each header cell with `data-ashlar-table-col`, and place matching checkboxes inside the wrapper:

```html
<div id="team-table" data-ashlar-table="team" data-ashlar-table-columns data-ashlar-persist>
	<header>
		<button type="button" data-ashlar-popover-for="team-cols-pop" aria-label="Choose columns">Columns</button>
		<div id="team-cols-pop" data-ashlar-popover>
			<ul aria-label="Columns">
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="name" checked disabled> Name</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="email" checked> Email</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="phone" checked> Phone</label></li>
			</ul>
		</div>
	</header>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-col="name">Name</th>
				<th data-ashlar-table-col="email">Email</th>
				<th data-ashlar-table-col="phone">Phone</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td>Ana Petrova</td>
				<td>ana@example.com</td>
				<td>+389 70 100 401</td>
			</tr>
		</tbody>
	</table>
</div>
```

## How it works

`Table Columns` is an opt-in sub-component sharing the `data-ashlar-table` host with [Table](./table.md):

- **Attribute-driven state:** `data-ashlar-table-columns-hidden` holds comma-separated `data-ashlar-table-col` names of hidden columns (absent means every column is visible). Toggling any checkbox updates the attribute, which synchronizes non-disabled checkboxes and toggles native `hidden` on matching `<th>` and `<td>` cells.
- **Virtual & windowed tables:** Whenever [Table](./table.md) rewrites rows (`ashlar-table:rows-rendered`), `Table Columns` re-marks every rendered row in place. Rows with a single `colspan` cell (virtual spacers, placeholders, empty, and loading rows) are skipped automatically.
- **Relock only when locked:** After updating visibility, `Table Columns` dispatches `ashlar-table:request-relock` only when `table > colgroup` exists, leaving auto-layout tables untouched. On virtual/windowed tables, relocking also re-measures row height if hiding a wrapping column changes row heights.
- **Hidden columns remain searchable:** Hidden columns stay in the table's row model, so [Search](./search.md), [Filter](./filter.md), and [Sort](./sort.md) continue to match their values.
- **Clean teardown:** Removing `data-ashlar-table-columns` or calling `destroy()` removes `hidden` from every header and body cell, including server-written rows that virtual scrolling or a filter keeps out of the DOM.

It does **not** render the toolbar button or popover (you author those in HTML), persist choices by itself (add [Persist](./persist.md)), or emit its own custom events.

## Examples

### Searchable column picker popover with initial hidden column

For wide tables, place a [Search](./search.md) box inside the [Popover](./popover.md) targeting the checkbox list. Always add `data-ashlar-search-clear-for="<list-id>"` on its clear button so it clears the column list instead of the table search:

```html
<div id="orders-table" data-ashlar-table="orders" data-ashlar-table-columns data-ashlar-table-columns-hidden="notes">
	<header>
		<button type="button" data-ashlar-popover-for="orders-cols-pop" aria-label="Choose columns">Columns</button>
		<div id="orders-cols-pop" data-ashlar-popover>
			<search aria-label="Search columns">
				<input type="search" placeholder="Find column…" data-ashlar-search-for="orders-cols-list">
				<button type="button" data-ashlar-search-clear data-ashlar-search-clear-for="orders-cols-list" aria-label="Clear column search">×</button>
			</search>
			<ul id="orders-cols-list" aria-label="Columns" data-ashlar-search="" data-ashlar-search-items="label">
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="order" checked disabled> Order</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="customer" checked> Customer</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="notes"> Notes</label></li>
			</ul>
		</div>
	</header>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-col="order">Order</th>
				<th data-ashlar-table-col="customer">Customer</th>
				<th data-ashlar-table-col="notes">Notes</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td>#1042</td>
				<td>Ana Petrova</td>
				<td>Deliver before noon</td>
			</tr>
		</tbody>
	</table>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-columns` *(author)* | Table host | presence | absent | Opts in to column visibility; removing it destroys the component and shows all columns. |
| `data-ashlar-table-columns-hidden` *(author / runtime)* | Table host | comma-separated `data-ashlar-table-col` names | absent (all visible) | Hidden column names; empty list removes the attribute. Persistable via [Persist](./persist.md). |
| `data-ashlar-table-columns-toggle` *(author)* | `<input type="checkbox">` | column name | — | Shows or hides the column whose header carries the matching `data-ashlar-table-col`. |
| `data-ashlar-table-col` *(read)* | `<th>` | column name | — | Identifies columns; header cells without it are never hidden. |
| `data-ashlar-persist` *(author)* | Table host | presence or key string | absent | Saves and restores `data-ashlar-table-columns-hidden` in `localStorage`. |

### Events

`Table Columns` emits no events of its own (`data-ashlar-table-columns-hidden` is its observable state surface).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-table:rows-rendered` | listens | no | — | Re-marks every rendered row from `data-ashlar-table-columns-hidden`. |
| `ashlar-table:request-relock` | emits | no | — | Asks [Table](./table.md) to rebuild `<colgroup>` after visibility changes when one exists. |
| `ashlar-table:collect-rows` | emits | no | `{ rows }` | Called on `destroy()` to clear `hidden` flags on off-DOM server-written rows. |

### JavaScript API

Available on the table wrapper element as `el.ashlarTableColumns`.

| Member | Description |
|---|---|
| `destroy()` | Removes listeners, clears `hidden` on every header and body cell (including off-DOM server rows), and detaches `el.ashlarTableColumns`. |

## Accessibility

- Native `hidden` removes hidden `<th>` and `<td>` cells from both layout and the accessibility tree.
- Give the picker trigger button an explicit accessible name (for example `aria-label="Choose columns"`), label the checkbox list (`aria-label="Columns"`), and wrap each checkbox in a `<label>`.

## Common mistakes

- Omitting `data-ashlar-table-col` on a `<th>` → toggling has no matching header position and the column never hides → add `data-ashlar-table-col="name"` on every toggleable header cell.
- Putting a bare `data-ashlar-search-clear` button inside the column picker popover → clears the main table search instead of the column option list → add `data-ashlar-search-clear-for="<list-id>"`.
- Combining `Table Columns` with an authored `<colgroup>` → authored `<col>` slots do not follow hidden columns and widths misalign → let [Table](./table.md) manage the `<colgroup>` automatically.
- Expecting `checked disabled` to block programmatic hiding → `data-ashlar-table-columns-hidden` always wins if it explicitly names that column → avoid adding required column names to the attribute.

## Related

- [Table](./table.md) — parent host owning row rendering, filtering, and `<colgroup>` locking.
- [Table Resize](./table-resize.md) — column resizing sub-component that can share the same host and `data-ashlar-persist`.
- [Table Select](./table-select.md) — row selection sub-component on the same host.
- [Popover](./popover.md) — floating overlay container for the column picker.
- [Search](./search.md) — optional column-list filter inside the picker popover.
- [Persist](./persist.md) — `localStorage` persistence for `data-ashlar-table-columns-hidden`.
