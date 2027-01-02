---
name: table-columns
classification: simple
status: stable
domain: frontend
summary: Opt-in column visibility for a table host: toggle checkboxes write a hidden-column list attribute, and the header and body cells of those columns are hidden.
source: components/table/columns/src/table-columns.js
tags: [table, columns, visibility, hidden]
---

# ▥ table-columns

> **Classification:** 🟢 Simple sub-component of [`table`](./table.md) (same `data-ashlar-table` host)  
> Opt in with `data-ashlar-table-columns` on a `data-ashlar-table` host.
> Hides and shows columns using native `hidden` on `<th>` and matching `<td>` cells by header position, driven by `data-ashlar-table-columns-hidden`.

---

## 1. Core Behavior & Responsibility

`table-columns` provides opt-in column visibility for a [`table`](./table.md) host. Its source lives at [`../../components/table/columns/src/table-columns.js`](../../components/table/columns/src/table-columns.js) with pure helpers in [`../../components/table/columns/src/table-columns-model.js`](../../components/table/columns/src/table-columns-model.js).

* **Attribute as state:** `data-ashlar-table-columns-hidden` stores comma-separated `data-ashlar-table-col` names of hidden columns (absent means all visible). Checkbox `change` events update the attribute from the live list plus the toggled column name; the attribute effect syncs non-disabled checkboxes and re-applies visibility.
* **Native `hidden` by header index:** Marks `<th>` elements of the last `thead` row and corresponding `<td>` cells at the same index in both directions.
* **Row filter:** Touches only rows whose `cells.length` equals the header cell count, skipping spacer, placeholder, empty, and loading rows.
* **Re-marking on `rows-rendered`:** Listens for `ashlar-table:rows-rendered` on the table host and re-marks every rendered row idempotently without requesting a relock.
* **Relock only with a `<colgroup>`:** Dispatches `ashlar-table:request-relock` after an attribute apply only when `table > colgroup` exists, leaving auto-layout tables untouched.
* **Required columns:** A column authored with `checked disabled` has no special guard; if `data-ashlar-table-columns-hidden` names it, the attribute wins and the column hides.
* **Row model unchanged:** Hidden columns remain in the table's row model, so search, sort, and filter continue to match their text.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT own the column-width lock:** [`table`](./table.md) owns `<colgroup>` creation, measurement, and relocking.
> - **Does NOT persist by itself:** [`persist`](./persist.md) reads and saves `data-ashlar-table-columns-hidden` in `localStorage` when `data-ashlar-persist` is present on the host.
> - **Does NOT filter, search, or sort:** Hidden columns stay in the table's row model for search, sort, and filter.
> - **Does NOT render the toolbar or checkboxes:** The trigger button, [`popover`](./popover.md), optional [`search`](./search.md), and checkbox list are author markup.
> - **Does NOT emit events of its own:** `data-ashlar-table-columns-hidden` is the observable state surface. It sends only two events of the table: `ashlar-table:request-relock` and `ashlar-table:collect-rows`.
> - **Does NOT work without a `table` host:** It relies on `ashlar-table:rows-rendered` and `ashlar-table:request-relock` on the [`table`](./table.md) host.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

*(SSR persisted table with popover column picker)*

```html
<div id="cols-ssr" data-ashlar-table data-ashlar-table-columns data-ashlar-persist>
	<header>
		<button type="button" data-ashlar-popover-for="cols-ssr-popover" aria-label="Choose columns">
			<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-settings"></use></svg>
		</button>
		<div data-ashlar-popover id="cols-ssr-popover">
			<search aria-label="Search columns">
				<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
				<input type="search" placeholder="Search..." data-ashlar-search-for="cols-ssr-list">
				<button type="button" data-ashlar-search-clear data-ashlar-search-clear-for="cols-ssr-list" aria-label="Clear search">
					<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
				</button>
			</search>
			<ul id="cols-ssr-list" aria-label="Columns" data-ashlar-search="" data-ashlar-search-items="label">
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="name" checked disabled> Name</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="email" checked> Email</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="phone" checked> Phone</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="department" checked> Department</label></li>
				<li><label><input type="checkbox" data-ashlar-table-columns-toggle="status" checked> Status</label></li>
			</ul>
		</div>
	</header>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-col="name">Name</th>
				<th data-ashlar-table-col="email">Email</th>
				<th data-ashlar-table-col="phone">Phone</th>
				<th data-ashlar-table-col="department">Department</th>
				<th data-ashlar-table-col="status">Status</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td data-ashlar-label="Name">Ana Petrova</td>
				<td data-ashlar-label="Email">ana.petrova@example.com</td>
				<td data-ashlar-label="Phone">+389 70 100 401</td>
				<td data-ashlar-label="Department">Engineering</td>
				<td data-ashlar-label="Status"><span class="badge success">Active</span></td>
			</tr>
			<tr>
				<td data-ashlar-label="Name">Marko Nikolov</td>
				<td data-ashlar-label="Email">marko.nikolov@example.com</td>
				<td data-ashlar-label="Phone">+389 70 100 402</td>
				<td data-ashlar-label="Department">Design</td>
				<td data-ashlar-label="Status"><span class="badge error">Inactive</span></td>
			</tr>
		</tbody>
	</table>
</div>
```

### Variant 1: Required Column and Virtual / Data-Driven Host

Author required column checkboxes as `checked disabled`. On virtual or data-driven tables, set `data-ashlar-table-columns` on the same host (with an optional initial `data-ashlar-table-columns-hidden`); recycled rows are re-marked whenever `ashlar-table:rows-rendered` fires.

#### HTML Markup
```html
<div id="cols-virtual" data-ashlar-table data-ashlar-table-columns>
	<header>
		<button type="button" data-ashlar-popover-for="cols-virtual-popover" aria-label="Choose columns">
			<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-settings"></use></svg>
		</button>
		<div data-ashlar-popover id="cols-virtual-popover">
			<search aria-label="Search columns">
				<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
				<input type="search" placeholder="Search..." data-ashlar-search-for="cols-virtual-list">
				<button type="button" data-ashlar-search-clear data-ashlar-search-clear-for="cols-virtual-list" aria-label="Clear search">
					<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
				</button>
			</search>
			<ul id="cols-virtual-list" aria-label="Columns" data-ashlar-search="" data-ashlar-search-items="label">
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
			<!-- 240+ authored rows or data-driven template rows -->
		</tbody>
	</table>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-columns` | Table host | `Marker` | Absent | Opt-in column visibility on a table host; removing it destroys the component. |
| `data-ashlar-table-columns-hidden` | Table host | `List` | Absent (all visible) | Comma-separated `data-ashlar-table-col` names of hidden columns; persistable via `data-ashlar-persist`. |
| `data-ashlar-table-columns-toggle` | `<input type="checkbox">` | `String` | — | Column name toggled by this checkbox (`checked` = visible). |
| `data-ashlar-table-col` | `<th>` | `String` | — | Column name, read from [`table`](./table.md). Headers without it are never hidden. |
| `data-ashlar-persist` | Table host | Presence \| `String` (key) | Absent | Opt-in persistence for `data-ashlar-table-columns-hidden`. Uses `el.id` when bare or the attribute value as key. |
| `data-ashlar-persist-scope` | Table host | `"page"` | Absent (global) | Scopes the persisted key to the current URL pathname. |

### Programmatic JS API (`element.ashlarTableColumns`)

| Property / Method | Type | Description |
|---|---|---|
| `element.ashlarTableColumns.destroy()` | `Function` | Removes event listeners, clears `hidden` on every cell, including server-written rows outside the DOM, and deletes `element.ashlarTableColumns`. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-table:rows-rendered` | Listens | No | Fired by [`table`](./table.md) after rewriting rows in `<tbody>`; re-marks every rendered row in both directions without requesting a relock. | *(no payload)* |
| `ashlar-table:request-relock` | Emits | No | Requests [`table`](./table.md) to measure and apply the column-width lock after an attribute apply when `table > colgroup` exists. | *(no payload)* |
| `ashlar-table:collect-rows` | Emits | No | Dispatched on the table host by `destroy()`. [`table`](./table.md) sets `detail.rows` to the server-written rows, including those outside the DOM; with no answer the `<tbody>` rows are used. | `{ rows: HTMLTableRowElement[]\|null }` |

---

## 4. State & Persistence

- **Storage:** `localStorage` via [`persist`](./persist.md) when `data-ashlar-persist` is present on the table host.
- **Key format:** `ashlar:{id}:data-ashlar-table-columns-hidden` (global), or `ashlar:{id}:{pathname}:data-ashlar-table-columns-hidden` with `data-ashlar-persist-scope="page"`.
- **Written when:** Every change of `data-ashlar-table-columns-hidden`. An empty list removes both the attribute and the stored key.
- **Restore & invalidation:** A stored value beats an authored `data-ashlar-table-columns-hidden` attribute (`persist` restores before construction). A stored name with no matching `data-ashlar-table-col` header is ignored. Can share one `data-ashlar-persist` host with [`table-resize`](./table-resize.md) (separate keys per attribute).

---

## 5. CSS Styling & Behavioral Concept

No component stylesheet is injected. Visibility relies on the native `hidden` attribute, mapped to `display: none !important` by the library `[hidden]` rule in [`../../theme/base/_reset.scss`](../../theme/base/_reset.scss). Hidden header cells have no layout box, so the table's column-width lock excludes them automatically when measuring.

---

## 6. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- Native `hidden` removes hidden `<th>` and `<td>` cells from both rendering and the accessibility tree.
- Give the settings trigger button an explicit `aria-label` (for example `aria-label="Choose columns"`).
- Put `aria-label="Columns"` on the checkbox `<ul>`, and label each checkbox via its enclosing `<label>`.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Persistence requires a key:** `data-ashlar-persist` needs an `id` or `data-ashlar-persist="key"` on the table host; without either, nothing is saved.
> 2. **Columns require `data-ashlar-table-col`:** Matching uses `data-ashlar-table-col` on the `<th>`; a header cell without it is never hidden.
> 3. **Header structure:** Only one header row (the last `thead` row) and no `colspan` header cells are supported.
> 4. **Authored `<colgroup>` incompatibility:** Do not combine `table-columns` with an authored `<colgroup>` (an authored colgroup means the author owns the layout, and its `<col>` slots do not follow hidden cells, so widths misalign).
> 5. **Nested search clear button:** A `<search>` inside the column popover must carry `data-ashlar-search-clear-for="<list id>"` on its clear button.
> 6. **Selector removal leaves the lock:** Removing `data-ashlar-table-columns` at runtime shows columns again while keeping the current column-width lock until [`table`](./table.md) locks again.

---

## 7. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
	autonumber
	actor User
	participant Cols as table-columns
	participant Table as table
	participant DOM as Host / colgroup

	User->>Cols: change on [data-ashlar-table-columns-toggle]
	Cols->>DOM: setAttribute / removeAttribute data-ashlar-table-columns-hidden
	DOM-->>Cols: attribute effect triggers _apply (persist saves)
	Cols->>DOM: sync checkboxes, toggle hidden on th and matching td
	opt table > colgroup exists
		Cols->>Table: dispatch ashlar-table:request-relock
		Table->>DOM: re-measure and rebuild <colgroup>
	end
	Table->>Cols: dispatch ashlar-table:rows-rendered (virtual/render frame)
	Cols->>DOM: _markRows() in both directions (no relock)
```

---

## 8. Related Components

- [`table`](./table.md) — owns the row model, column-width lock, and dispatches `ashlar-table:rows-rendered`.
- [`table-resize`](./table-resize.md) — column resize sub-component that can share the same host and `data-ashlar-persist`.
- [`persist`](./persist.md) — persists `data-ashlar-table-columns-hidden` in `localStorage` when `data-ashlar-persist` is present.
- [`popover`](./popover.md) — hosts the author-written column picker panel.
- [`search`](./search.md) — optional column-list filter inside the picker popover.
- Source Code: [`../../components/table/columns/src/table-columns.js`](../../components/table/columns/src/table-columns.js)
