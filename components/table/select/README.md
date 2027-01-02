# table-select

> Sub-component of [`table`](../README.md), attached to the same `data-ashlar-table` host with `data-ashlar-table-select`.
> Wires row checkboxes, a header select-all checkbox, and a footer selection counter; selected rows carry `data-ashlar-table-select-checked`.
> The selection is `selectedIds` (a `Set` of row id strings on `el.ashlarTableSelect`), and row attributes and checkboxes are derived from it.

---

## 🧭 Philosophy & Architecture

- **Keyed by row id:** Selection entries are stored in `selectedIds` by `data-ashlar-table-row-id`, so selection survives sort, filter, row recycling, and windowed eviction.
- **Select-all follows the filter:** The header checkbox covers every row that passes the table's current filter and search, including rows virtual scrolling keeps out of the DOM. Unchecking removes only those ids; ids selected earlier and now filtered out stay selected. Its checked and indeterminate states are computed over the same rows.
- **Attribute state:** Selected rows carry `data-ashlar-table-select-checked`, derived from `selectedIds` rather than a CSS class.
- **Author-written controls:** Row checkboxes and the header select-all cell are authored in HTML. A `<th data-ashlar-table-select-all>` receives a generated checkbox labelled by `data-ashlar-table-select-all-label` on the host (default `Select all`).
- **Windowed tables:** When both `data-ashlar-table-window` and `data-ashlar-table-source` are present on the host, the select-all checkbox is hidden because only resident rows exist.
- **Source changes:** A change of `data-ashlar-table-source` clears `selectedIds`, resets rendered marks, and updates the counter without emitting an event.
- **Self-destroy & read boundary:** Removing `data-ashlar-table-select` destroys the component. Read selection state from `el.ashlarTableSelect.selectedIds` and `el.ashlarTableSelect.selectedCount`.

---

## ✅ Canonical Markup

### SSR / Markup Mode

```html
<div id="employees-table" data-ashlar-table data-ashlar-table-select>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-select-all></th>
				<th>Name
					<ul data-ashlar-sort="employees-table">
						<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
						<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
						<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
					</ul>
				</th>
				<th>Salary</th>
			</tr>
		</thead>
		<tbody>
			<tr data-ashlar-table-row data-ashlar-table-row-id="1">
				<td><input type="checkbox" data-ashlar-table-select-row aria-label="Select row"></td>
				<td>Dalibor Sojic</td>
				<td data-ashlar-value="120000">$<data value="120000" data-ashlar-number>120,000</data></td>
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

### Data-Driven Row Template

```html
<section data-ashlar-table="seed-docs"
         data-ashlar-table-source="seed-docs"
         data-ashlar-table-select
         data-ashlar-table-select-all-label="Select all documents"
         id="seed-table">
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-select-all></th>
				<th data-ashlar-table-col="title">Title</th>
				<th data-ashlar-table-col="department">Department</th>
			</tr>
		</thead>
		<tbody data-ashlar-table-body></tbody>
	</table>

	<footer class="ashlar-table__footer">
		<p>
			<span class="hidden"><span data-ashlar-table-filtered></span> / </span>
			<span data-ashlar-table-total data-ashlar-number></span> items
			<span class="hidden">(<span data-ashlar-table-select-count data-ashlar-number></span> selected)</span>
		</p>
	</footer>

	<template data-ashlar-template="seed-docs-row" data-ashlar-table-row>
		<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
			<td><input type="checkbox" data-ashlar-table-select-row aria-label="Select row"></td>
			<td><strong>{{ title }}</strong></td>
			<td>{{ department }}</td>
		</tr>
	</template>
</section>
```

---

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-table-select` | Table host | Presence opts in to row selection. Removing it destroys the component. |
| `data-ashlar-table-select-row` | `<input type="checkbox">` | Row selection checkbox inside a `[data-ashlar-table-row]` row. |
| `data-ashlar-table-select-all` | `<th>` or `<input type="checkbox">` | Header cell or checkbox that toggles selection for every row that passes the table's current filter, including rows outside the DOM. |
| `data-ashlar-table-select-all-label` | Table host | Accessible `aria-label` for the checkbox created inside a `<th data-ashlar-table-select-all>` cell (default `Select all`). Live-observed: mutating it updates a component-created checkbox immediately. |
| `data-ashlar-table-select-count` | Footer element | Displays the number of selected rows; its parent element is shown only while the count is above zero. |
| `data-ashlar-table-select-checked` | `<tr>` (written by component) | Presence marker written on each selected row. |
| `data-ashlar-table` | Table host | Read from [`table`](../README.md); passed as `detail.table` on emitted events. |
| `data-ashlar-table-body` | `<tbody>` | Read from [`table`](../README.md); scopes row queries and the delegated `change` listener. |
| `data-ashlar-table-row` | `<tr>` | Read from [`table`](../README.md); identifies selectable rows. |
| `data-ashlar-table-row-id` | `<tr>` | Read from [`table`](../README.md); string key stored in `selectedIds`. |
| `data-ashlar-table-source` | Table host | Read from [`table`](../README.md); a change clears selection silently and updates windowed select-all visibility. |
| `data-ashlar-table-window` | Table host | Read from [`table`](../README.md); when present alongside `data-ashlar-table-source`, hides the select-all checkbox. |

### JavaScript API (`el.ashlarTableSelect`)

| Member | Type | Description |
| :--- | :--- | :--- |
| `selectedIds` | `Set<string>` | Set of selected row id strings. |
| `selectedCount` | `number` (read only) | Current size of `selectedIds`. |
| `destroy()` | `() => void` | Removes listeners, restores or removes the select-all control, resets its rows (including those the table keeps out of the DOM) and the footer counter, and releases `el.ashlarTableSelect`. |

---

## ⚡ DOM Events

### Emitted Events

- **`ashlar-table-select:change`** `{ table, selectedIds, count }`  
	Dispatched on the table host after a row toggle, a select-all toggle, or `ashlar-table-select:request-clear`.
- **`ashlar-table-select:all`** `{ table, selected }`  
	Dispatched on the table host when the header select-all checkbox changes, immediately before `ashlar-table-select:change`.
- **`ashlar-table:collect-rows`** `{ rows, filteredIds }`  
	Dispatched on the table host. At construction and on `destroy()` the component reads `rows`: the server-written rows, including those outside the DOM. For the select-all click and the header state it reads `filteredIds`: the ids that pass the filter. Unanswered, it reads the `<tbody>`.

### Received Events

- **`ashlar-table-select:request-clear`**  
	Listened for on the table host with no payload; clears `selectedIds`, unchecks rendered row checkboxes and the header control, updates the footer counter, and emits `ashlar-table-select:change` with `count: 0`.
- **`ashlar-table:rows-rendered`**  
	Listened for on the table host with no payload; re-marks every rendered row from `selectedIds`.
- **`ashlar-table:ready`**, **`ashlar-table:filter`**, **`ashlar-table:rendered`**  
	Listened for on the table host; the rows that pass the filter changed, so the select-all state is computed again.

---

## ⚠️ Common Pitfalls

- **Rows need id attributes:** A row must carry `data-ashlar-table-row` and `data-ashlar-table-row-id`; checking a box on a row without an id reverts it to unchecked.
- **Presence-only host attribute:** `data-ashlar-table-select` checks presence only; remove the attribute to disable selection and destroy the instance.
- **Target the table host for `request-clear`:** Dispatch `ashlar-table-select:request-clear` directly on the table host; events dispatched on descendant elements are ignored.
- **Silent clear on source change:** Changing `data-ashlar-table-source` clears `selectedIds` without emitting `ashlar-table-select:change`; a coordinator displaying a count reads `selectedCount` again after a source change.
- **Teardown resets authored checkboxes:** Destroying the component unchecks every row checkbox (also in rows the table keeps out of the DOM), clears `data-ashlar-table-select-checked`, and restores the select-all control to its authored `checked`, `indeterminate`, and `hidden` state (removing a created checkbox).
- **Footer counter wrapper visibility:** The parent element of `[data-ashlar-table-select-count]` is shown only while something is selected, and `destroy()` clears the counter and restores the parent element's authored visibility.
- **Separate contract for `list`:** `list` maintains its own selection contract (`ashlar-list:*`) and is unaffected by `table-select`.

---

## 🔧 Internals

Source: `components/table/select/src/table-select.js`, with pure selection helpers in [selection.js](../../core/selection.js) (re-exported by `components/table/select/src/table-select-model.js`). One instance per `[data-ashlar-table-select]`, stored at `element.ashlarTableSelect`. Works alongside [`table-columns`](../columns/README.md) and [`table-resize`](../resize/README.md) on the same table host.

A sub-component is a directory `components/<parent>/<sub>/` with `src/<parent>-<sub>.js`, discovered one level below a top-level component only; a sub-component of a sub-component is not discovered by the build, schema sync, events sync, manifest extraction or the source scan.

- **`_markRows` and `_updateAll`:** `_markRows` toggles `data-ashlar-table-select-checked` (via `_mark`, only on state change) and syncs row checkboxes in both directions (idempotent). `_updateAll` computes `checked` and `indeterminate` via `calculateSelectionState` over `_filteredIds`, the same ids a select-all click uses. A virtual-scroll frame runs `_markRows` only, so scrolling never walks all ids.
- **Load-order independence:** The constructor catch-up pass runs `_readAuthored`, `_syncWindowed`, `_markRows`, `_updateAll`, and `_syncCount`, so load order relative to `table` does not matter. `_readAuthored` collects checked boxes from `_allRows`: the rows [`table`](../README.md) returns for `ashlar-table:collect-rows`, else the rows in the `<tbody>`. It runs once; rows parsed later are not collected.
- **Windowed select-all:** `_syncWindowed` reads `data-ashlar-table-window` and `data-ashlar-table-source` live from the host and hides or restores the select-all control via core `setHidden` / `restoreHidden`.
- **Source reset:** `_onSource` runs `_syncWindowed`, clears `selectedIds`, re-marks rows, and updates the footer counter without emitting an event.
- **Footer counter ownership:** `_syncCount` writes the selected count via core `setNumberValue` and hides or shows the counter's parent element when it is not the host itself.
- **Guards & self-destroy:** Host event listeners (`ashlar-table:rows-rendered`, `ashlar-table-select:request-clear`) guard with `e.target !== dom`; the constructor claims `dom[DOM_ATTRIBUTE]` first, `destroy()` returns early when `this.dom[DOM_ATTRIBUTE] !== this`, dispatches nothing, and releases `dom[DOM_ATTRIBUTE]` last. Removing `data-ashlar-table-select` triggers `_applySelect` and calls `destroy()`.
