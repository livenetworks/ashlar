# table-columns

> Sub-component of [`table`](../README.md), attached to the same `data-ashlar-table` host with `data-ashlar-table-columns`.
> Hides and shows columns with native `hidden` on the header cell and the body cells at the same position.
> The visible state is the `data-ashlar-table-columns-hidden` attribute; there are zero private state mirrors and zero component events (it only sends the table's own `ashlar-table:request-relock` and `ashlar-table:collect-rows`).

---

## 🧭 Philosophy & Architecture

- **Attribute as state:** `data-ashlar-table-columns-hidden` lists hidden column names (comma-separated values matching `th[data-ashlar-table-col]`). Absent means all columns are visible. Set it from outside or persist it with `data-ashlar-persist`.
- **Author-written UI:** The trigger button, `popover`, optional `<search>` chrome, and checkbox list are authored directly in HTML with zero JS-created chrome.
- **Required columns:** Mark a required column's checkbox `checked disabled` in HTML; no JS guard is needed. If `data-ashlar-table-columns-hidden` names a required column, the attribute wins and the column hides while the disabled box stays as authored.
- **Row model unchanged:** Hidden columns remain in the table's row model, so search, sort, and filter continue to match their text.
- **Header boundary:** One header row (the last `thead` row) and no `colspan` header cells are supported.
- **Lock ownership:** The component never owns the column-width lock. It dispatches `ashlar-table:request-relock` only when a `<colgroup>` exists (every SSR table with rows gets an owned `<colgroup>` on its first parse, and a virtual or windowed table once its first rows render, so a hide there asks for a new lock). A table without a `<colgroup>` is never forced into a fixed layout by this component.

---

## ✅ Canonical Markup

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
			<tr>
				<td data-ashlar-label="Name">Ivan Stojanovski</td>
				<td data-ashlar-label="Email">ivan.stojanovski@example.com</td>
				<td data-ashlar-label="Phone">+389 70 100 403</td>
				<td data-ashlar-label="Department">Marketing</td>
				<td data-ashlar-label="Status"><span class="badge warning">On Leave</span></td>
			</tr>
		</tbody>
	</table>
</div>
```

---

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-table-columns` | Table host | Presence opts in to column visibility. Removing it destroys the component. |
| `data-ashlar-table-columns-hidden` | Table host | Comma-separated `data-ashlar-table-col` names of hidden columns; absent means all visible; persistable via `data-ashlar-persist`. |
| `data-ashlar-table-columns-toggle` | `<input type="checkbox">` | Value is the column name; `checked` means visible. |
| `data-ashlar-table-col` | `<th>` | Read from the table (owned by [`table`](../README.md)); identifies each column by name. |
| `data-ashlar-persist` | Table host | Opt-in persistence of `data-ashlar-table-columns-hidden` to `localStorage`. Requires `id` or explicit `data-ashlar-persist="key"`. |

### JavaScript API (`el.ashlarTableColumns`)

| Member | Type | Description |
| :--- | :--- | :--- |
| `destroy()` | `() => void` | Removes event listeners, clears `hidden` on every cell, including server-written rows outside the DOM, and releases `el.ashlarTableColumns`. |

---

## ⚡ DOM Events

No events of its own are emitted: `data-ashlar-table-columns-hidden` is the observable state surface. It sends only two events of the table: `ashlar-table:request-relock` and `ashlar-table:collect-rows`.

### Emitted Events

- **`ashlar-table:request-relock`**  
	Dispatched on the table host with no payload after an attribute apply, only when `table > colgroup` exists.
- **`ashlar-table:collect-rows`** `{ rows }`  
	Dispatched on the table host by `destroy()`. The table sets `detail.rows` to the rows the server wrote, also those outside the DOM; with no answer the `<tbody>` rows are used.

### Received Events

- **`ashlar-table:rows-rendered`**  
	Listened for on the table host with no payload; re-marks every rendered row from `data-ashlar-table-columns-hidden`.

---

## ⚠️ Common Pitfalls

- **Persistence needs a key:** `data-ashlar-persist` requires an `id` or `data-ashlar-persist="key"` on the table host; without either, nothing is saved.
- **Columns need `data-ashlar-table-col`:** Columns are matched by `data-ashlar-table-col` on the `<th>`; a header cell without it is never hidden.
- **Header shape:** Only one header row (the last `thead` row) and no `colspan` header cells are supported.
- **Do not combine with an authored `<colgroup>`:** An authored `<colgroup>` means the author owns the layout, and its `<col>` slots do not follow hidden cells, so column widths misalign.
- **Nested search clear button:** A `<search>` inside the column popover must put `data-ashlar-search-clear-for="<list id>"` on its clear button so it clears the popover list rather than the table search.
- **Removing `data-ashlar-table-columns` at runtime:** Shows the columns again, while leaving the current column-width lock until the table locks again.

---

## 🔧 Internals

Source: `components/table/columns/src/table-columns.js` and `components/table/columns/src/table-columns-model.js`. One instance per `[data-ashlar-table-columns]`, stored at `element.ashlarTableColumns`. Works alongside [`table-resize`](../resize/README.md) on the same table host with separate persistence keys per attribute.

A sub-component is a directory `components/<parent>/<sub>/` with `src/<parent>-<sub>.js`, discovered one level below a top-level component only; a sub-component of a sub-component is not discovered by the build, schema sync, events sync, manifest extraction or the source scan.

- **`_apply` flow:** Syncs non-disabled toggle checkboxes from `data-ashlar-table-columns-hidden`, marks every header cell in both directions, calls `_markRows(hidden)`, and dispatches `ashlar-table:request-relock` only when `table > colgroup` exists.
- **Toggle updates:** `_onToggle` computes the next list from the live `data-ashlar-table-columns-hidden` attribute plus the one toggled column name (`toggleHiddenColumn`), preserving unrelated or disabled entries. Removing the last name removes the attribute.
- **`rows-rendered` handling:** Marks every row currently in the DOM in both directions (idempotent) and never dispatches `ashlar-table:request-relock`.
- **Load-order independence:** A single catch-up `_apply()` pass runs in the constructor, so mounting order relative to `table` does not matter.
- **Row filter:** Only rows where `cells.length === ths.length` are touched, skipping spacer, placeholder, empty, and loading rows (each carries a single `colspan` cell).
- **Header lookup:** Uses core `columnHeaderCells`, shared with the table and `table-resize` (the last `<tr>` of `thead`).
- **Self-destroy & teardown:** Removing `data-ashlar-table-columns` triggers the attribute effect and calls `destroy()`, which removes listeners, asks the table for its server-written rows with `ashlar-table:collect-rows`, clears the `hidden` flags on them (on the `<tbody>` rows when nobody answers), and releases `el.ashlarTableColumns`.
