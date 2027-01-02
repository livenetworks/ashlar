---
title: Table Resize
summary: Adds pointer and keyboard column resizing to any Ashlar table, with per-column limits and optional localStorage persistence.
category: UI Components
since: 3.5
order: 40.2
---

# Table Resize

> Add `data-ashlar-table-resize="independent"` or `"adjacent"` to a [Table](./table.md) wrapper to inject focusable resize handles into column headers. Users can drag column edges with a pointer or move them with the arrow keys, while widths commit once at the end to `data-ashlar-table-resize-widths`.

## When to use it

- Letting users widen or narrow table columns (with optional persistence via [Persist](./persist.md)).
- Use `independent` when the table should grow wider than its container and scroll horizontally.
- Use `adjacent` when the table should keep its container width by trading width with the next visible column.
- Use [Table Columns](./table-columns.md) instead to show or hide entire columns.

## Quick start

Add `data-ashlar-table-resize="independent"` (plus `data-ashlar-persist` and an `id` to remember widths across reloads) to the table wrapper:

```html
<div id="staff-table" data-ashlar-table="staff" data-ashlar-table-resize="independent" data-ashlar-persist>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-col="name" data-ashlar-table-resize-min="120">Name</th>
				<th data-ashlar-table-col="department" data-ashlar-table-resize-min="120" data-ashlar-table-resize-max="280">Department</th>
				<th data-ashlar-table-col="code" data-ashlar-table-resize-min="100" data-ashlar-table-resize-max="100">Code</th>
				<th data-ashlar-table-col="location">Location</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td>Ana Petrova</td>
				<td>Engineering</td>
				<td>ENG-01</td>
				<td>Skopje</td>
			</tr>
		</tbody>
	</table>
</div>
```

Setting `data-ashlar-table-resize-min` and `data-ashlar-table-resize-max` to the same value (`100`) locks that column and omits its resize handle.

## How it works

`Table Resize` is an opt-in sub-component sharing the `data-ashlar-table` host with [Table](./table.md). The table owns the `<colgroup>` lock, while `Table Resize` supplies widths through `ashlar-table:lock-columns` and paints live inline `<col>` widths during a resize:

- **Two resize modes:**
  - `independent` writes `<col>` widths in `px` and sets `table.style.width` to their sum; the host enables horizontal scrolling (`overflow-x: auto`).
  - `adjacent` writes `<col>` widths as percentages of their sum and leaves table width controlled by its host. The last column has no handle because there is no neighbor to trade width with.
- **Pointer and keyboard resizing:** Each handle supports pointer dragging (with pointer capture) and keyboard resizing (<kbd>Tab</kbd> to focus, <kbd>←</kbd> / <kbd>→</kbd> to move 10px per keydown, mirrored in RTL). Releasing the key or blurring the handle commits once; pressing <kbd>Escape</kbd> while resizing restores the starting widths without writing the attribute.
- **One attribute write per resize:** `data-ashlar-table-resize-widths` stores comma-separated positive pixel widths (one per header cell in the last `thead` row) and is written once when a resize ends — never on every animation frame. Invalid strings (wrong count, non-numbers, `<= 0`) are ignored without rewriting the attribute.
- **Minimum and maximum limits:** Default minimum width is `max(40, computed CSS min-width)` so header controls are never crushed; default maximum is unbounded (`Infinity`).
- **Virtual-scroll row height sync:** Committing widths triggers `ashlar-table:request-relock`, causing virtual and windowed tables to re-measure row heights on the next frame if text wraps differently.

It does **not** persist widths by itself (add [Persist](./persist.md)) or reorder columns.

## Examples

### Adjacent mode with authored initial widths and translated handle label

Pre-populate widths with `data-ashlar-table-resize-widths` and customize the screen-reader label prefix with `data-ashlar-table-resize-label` (live-observed if your app switches languages):

```html
<div id="projects-table"
     data-ashlar-table="projects"
     data-ashlar-table-resize="adjacent"
     data-ashlar-table-resize-widths="180,220,140,120"
     data-ashlar-table-resize-label="Column width">
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-col="project" data-ashlar-table-resize-min="120">Project</th>
				<th data-ashlar-table-col="owner" data-ashlar-table-resize-min="100">Owner</th>
				<th data-ashlar-table-col="budget">Budget</th>
				<th data-ashlar-table-col="due">Due</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td>Portal Redesign</td>
				<td>Ana Petrova</td>
				<td><data value="42000">42,000</data></td>
				<td><time datetime="2026-03-15">2026-03-15</time></td>
			</tr>
		</tbody>
	</table>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-resize` *(author)* | Table host | `"independent"` \| `"adjacent"` | absent (off) | Enables column resizing in independent or adjacent mode. |
| `data-ashlar-table-resize-widths` *(author / runtime)* | Table host | comma-separated positive px numbers | `""` | Positional column widths written once when a resize ends; persistable via [Persist](./persist.md). |
| `data-ashlar-table-resize-label` *(author)* | Table host | string | `"Resize column"` | Prefix for each handle's `aria-label` (joined with the column header text); live-observed. |
| `data-ashlar-table-resize-min` *(author)* | `<th>` | float (px) | `max(40, CSS min-width)` | Minimum width of a resizable column. |
| `data-ashlar-table-resize-max` *(author)* | `<th>` | float (px) | `Infinity` | Maximum width of a resizable column; equal to `min` disables its handle. |
| `data-ashlar-table-resize-handle` *(runtime)* | `<span>` inside `<th>` | presence | — | Generated focusable separator handle (`role="separator"`, `aria-orientation="vertical"`). |
| `data-ashlar-persist` *(author)* | Table host | presence or key string | absent | Saves and restores `data-ashlar-table-resize-widths` in `localStorage`. |

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-table:lock-columns` | listens | no | `{ natural, hostWidth, adopted, lock }` | Supplies stored/clamped column widths to [Table](./table.md) when locking. |
| `ashlar-table:request-relock` | emits | no | — | Requests [Table](./table.md) to rebuild the column lock and re-measure virtual row heights. |

### JavaScript API

Available on the table wrapper element as `el.ashlarTableResize`.

| Member | Description |
|---|---|
| `destroy()` | Removes injected handles and listeners, and detaches `el.ashlarTableResize`. |

## Accessibility

- Each handle is a keyboard-focusable `role="separator"` with `aria-orientation="vertical"`, `tabindex="0"`, `aria-valuenow` (current pixel width), `aria-valuemin`, and `aria-valuemax` (`9007199254740991` when unbounded).
- `aria-label` combines `data-ashlar-table-resize-label` (default `"Resize column"`) with the column's first text node (for example `"Resize column: Name"`). Set `data-ashlar-table-resize-label` in the language of your page.
- Arrow keys move the column edge 10px per keydown (mirrored in RTL), <kbd>Escape</kbd> cancels while a key resize is active, and focused handles display a high-contrast outline (`:focus-visible`).

## Common mistakes

- Adding `data-ashlar-persist` without an `id` or explicit key string → widths are not saved across reloads → add `id="..."` or `data-ashlar-persist="my-table"`.
- Reordering or inserting columns while reusing old saved widths → widths are matched by column index and no longer align → clear or reset `data-ashlar-table-resize-widths` when schema changes.
- Using an authored `<colgroup>` with a different number of `<col>` elements than `<th>` cells in the last `thead` row → `Table Resize` warns and skips resizing → keep a 1:1 `<col>` count.

## Related

- [Table](./table.md) — parent host owning the `<colgroup>` column-width lock.
- [Table Columns](./table-columns.md) — column visibility sub-component that can share the same host and `data-ashlar-persist`.
- [Table Select](./table-select.md) — row selection sub-component on the same host.
- [Persist](./persist.md) — `localStorage` persistence for `data-ashlar-table-resize-widths`.
