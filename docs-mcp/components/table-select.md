---
name: table-select
classification: simple
status: stable
domain: frontend
summary: Opt-in row selection for a table host: row checkboxes, a select-all checkbox and a footer counter; selected rows carry a state attribute and the selected ids are readable on the instance.
source: components/table/select/src/table-select.js
tags: [table, selection, checkbox, select-all]
---

# ☑ table-select

> **Classification:** 🟢 Simple sub-component of [`table`](./table.md) (same `data-ashlar-table` host)  
> Opt in with `data-ashlar-table-select` on a `data-ashlar-table` host.
> Tracks selected row ids in `selectedIds`, marks selected rows with `data-ashlar-table-select-checked`, manages the header select-all control and footer count, and re-applies state on `ashlar-table:rows-rendered`.

---

## 1. Core Behavior & Responsibility

`table-select` provides opt-in row selection for a [`table`](./table.md) host. Its source lives at [`../../components/table/select/src/table-select.js`](../../components/table/select/src/table-select.js), with pure set helpers in [`../../components/core/selection.js`](../../components/core/selection.js) (re-exported by [`../../components/table/select/src/table-select-model.js`](../../components/table/select/src/table-select-model.js)).

* **Keyed by `data-ashlar-table-row-id`:** Stores selected ids in `selectedIds` (`Set<string>`), so selection survives sort, filter, row recycling, and windowed eviction.
* **Attribute state on `<tr>`:** Writes `data-ashlar-table-select-checked` on selected rows (only when the state changes), derived directly from `selectedIds`.
* **Re-marking on `rows-rendered`:** Listens for `ashlar-table:rows-rendered` on the table host and updates row attributes and row checkboxes idempotently in both directions.
* **Header select-all:** Binds an authored checkbox inside `[data-ashlar-table-select-all]` or creates one inside a `<th data-ashlar-table-select-all>` labelled by `data-ashlar-table-select-all-label` (default `Select all`). It covers every row that passes the table's current filter, including rows outside the DOM; unchecking removes only those ids, and its checked/indeterminate state is computed over the same rows.
* **Windowed select-all hiding:** Reads `data-ashlar-table-window` and `data-ashlar-table-source` live from the host and hides select-all when both are present because only resident rows exist.
* **Silent source reset:** Observes `data-ashlar-table-source` on the host; a change clears `selectedIds`, updates rows and counter, and emits no event.
* **Footer counter ownership:** Writes the count into `[data-ashlar-table-select-count]` and toggles visibility on its parent element when it is not the host itself.
* **Host clear command:** Listens for `ashlar-table-select:request-clear` on the table host to clear `selectedIds`, reset rendered rows and counter, and emit `ashlar-table-select:change` with `count: 0`.
* **Initial selection:** At construction, rows whose checkbox is checked are selected, including rows [`table`](./table.md) keeps out of the DOM (asked for with `ashlar-table:collect-rows`; unanswered, the `<tbody>` is read).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT own rows or rendering:** [`table`](./table.md) owns row parsing, templates, sorting, filtering, virtual scrolling, and emits `ashlar-table:rows-rendered`.
> - **Does NOT confirm or run bulk actions:** Use [`modal`](./modal.md) and a coordinator for multi-row operations (single-row low-impact actions use [`confirm`](./confirm.md)).
> - **Does NOT persist selection:** `selectedIds` lives in memory only and is not persisted.
> - **Does NOT handle [`list`](./list.md):** `list` maintains its own `ashlar-list:*` selection contract.
> - **Does NOT select id-less rows:** Rows without `data-ashlar-table-row-id` revert their checkbox to unchecked.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

*(SSR table with created select-all checkbox and footer counter)*

```html
<div id="employees-table" data-ashlar-table data-ashlar-table-select>
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-select-all></th>
				<th>Name</th>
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

### Variant 1: Data-Driven Row Template and Windowed Host

Combine `data-ashlar-table-select` with `data-ashlar-table-source` and `data-ashlar-table-window`. The select-all checkbox is hidden while both attributes are present; per-row selection survives page eviction.

#### HTML Markup

```html
<section id="docs-table"
         data-ashlar-table="docs"
         data-ashlar-table-source="docs"
         data-ashlar-table-select
         data-ashlar-table-select-all-label="Select all documents"
         data-ashlar-table-window="1000"
         data-ashlar-table-window-page="200">
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-select-all></th>
				<th data-ashlar-table-col="title">Title</th>
			</tr>
		</thead>
		<tbody data-ashlar-table-body></tbody>
	</table>
	<footer class="ashlar-table__footer">
		<p>
			<span class="hidden">(<span data-ashlar-table-select-count data-ashlar-number></span> selected)</span>
		</p>
	</footer>
	<template data-ashlar-template="docs-row">
		<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
			<td><input type="checkbox" data-ashlar-table-select-row aria-label="Select row"></td>
			<td>{{ title }}</td>
		</tr>
	</template>
</section>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-select` | Table host | `Marker` | Absent | Opt-in row selection on a table host; removing it destroys the component. |
| `data-ashlar-table-select-row` | `<input type="checkbox">` | `Trigger` | — | Row selection checkbox inside a `[data-ashlar-table-row]` element. |
| `data-ashlar-table-select-all` | `<th>` or checkbox | `Trigger` | — | Header cell or checkbox that selects every row that passes the table filter. |
| `data-ashlar-table-select-all-label` | Table host | `String` | `"Select all"` | Accessibility label of the checkbox created inside a `<th data-ashlar-table-select-all>`. Live-observed: mutating it updates a component-created checkbox immediately. |
| `data-ashlar-table-select-count` | Footer element | `Marker` | — | Footer element showing the selected row count; its parent element hides at `0`. |
| `data-ashlar-table-select-checked` | `<tr>` | `Marker` | Absent | Written by the component on each selected row. |
| `data-ashlar-table` | Table host | `String` | `""` | Read from [`table`](./table.md); echoed as `detail.table` on emitted events. |
| `data-ashlar-table-body` | `<tbody>` | `Marker` | First `<tbody>` | Read from [`table`](./table.md); scopes row queries and the `change` listener. |
| `data-ashlar-table-row` | `<tr>` | `Marker` | — | Read from [`table`](./table.md); identifies selectable rows. |
| `data-ashlar-table-row-id` | `<tr>` | `String` | — | Read from [`table`](./table.md); string key stored in `selectedIds`. |
| `data-ashlar-table-source` | Table host | `String` | Absent | Read from [`table`](./table.md); changing it clears selection without an event and updates select-all visibility. |
| `data-ashlar-table-window` | Table host | `String` | Absent | Read from [`table`](./table.md); hides select-all when present with `data-ashlar-table-source`. |

### Programmatic JS API (`element.ashlarTableSelect`)

| Property / Method | Type | Description |
|---|---|---|
| `element.ashlarTableSelect.selectedIds` | `Set<string>` | Selected row id strings. |
| `element.ashlarTableSelect.selectedCount` | `Number` (read only) | Size of `selectedIds`. |
| `element.ashlarTableSelect.destroy()` | `Function` | Removes listeners, restores or removes the select-all control, resets its rows (including those the table keeps out of the DOM) and the footer counter, and releases `element.ashlarTableSelect`. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-table:collect-rows` | Emits | No | Dispatched on the table host. [`table`](./table.md) sets `detail.rows` to the server-written rows (read at construction and on `destroy()`) and `detail.filteredIds` to the ids that pass the filter (read for the select-all click and the header state). Unanswered, the `<tbody>` is read. | `{ rows: HTMLTableRowElement[]\|null, filteredIds: String[]\|null }` |
| `ashlar-table:rows-rendered` | Listens | No | Fired by [`table`](./table.md) after rewriting rows in `<tbody>`; re-marks every rendered row. | *(no payload)* |
| `ashlar-table:ready` | Listens | No | Fired by [`table`](./table.md) after it parsed the initial rows; the select-all state is computed again. | `{ total: Number }` |
| `ashlar-table:filter` | Listens | No | Fired by [`table`](./table.md) after a local search, filter or clear (SSR mode); the select-all state is computed again. | `{ term: String, matched: Number, total: Number }` |
| `ashlar-table:rendered` | Listens | No | Fired by [`table`](./table.md) after a delivery was rendered (Data-Driven mode); the select-all state is computed again. | `{ table: String, total: Number, visible: Number }` |
| `ashlar-table-select:request-clear` | Listens | No | Clears `selectedIds`, unchecks rendered row checkboxes and select-all, updates the counter, and emits `ashlar-table-select:change` with `count: 0`. | *(no payload)* |
| `ashlar-table-select:change` | Emits | No | Dispatched on the table host after a row toggle, select-all toggle, or `ashlar-table-select:request-clear`. | `{ table: String, selectedIds: Set, count: Number }` |
| `ashlar-table-select:all` | Emits | No | Dispatched on the table host when the header select-all control changes, before `ashlar-table-select:change`. | `{ table: String, selected: Boolean }` |

---

## 4. State & Persistence

- **In memory only:** Selection is not persisted to `localStorage`, IndexedDB, or the URL.
- **Single source of state:** `selectedIds` (`Set<string>`) is the single state; `data-ashlar-table-select-checked` on each `<tr>`, checkbox `checked` properties, select-all `checked`/`indeterminate`, and the footer counter are derived from it.
- **Identity & survival:** Keyed by `data-ashlar-table-row-id`, so selection survives sort, filter, row recycling, and windowed page eviction.
- **Cleared on source change:** Changing `data-ashlar-table-source` clears `selectedIds` silently without emitting an event.

---

## 5. CSS Styling & Behavioral Concept

No stylesheet is injected by JS. In [`../../theme/components/_table.scss`](../../theme/components/_table.scss), `[data-ashlar-table-select-checked]` applies `@mixin table-row-selected`. In [`../../theme/config/mixins/_table.scss`](../../theme/config/mixins/_table.scss), `th[data-ashlar-table-select-all]` sets `inline-size: 3rem`. Row selection writes attributes and checkbox properties only; no inline styles are written by JS.

---

## 6. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- When `table-select` creates the select-all checkbox inside `<th data-ashlar-table-select-all>`, it sets `aria-label` from `data-ashlar-table-select-all-label` (fallback `Select all`).
- Author an explicit `aria-label` on each row checkbox (`input[data-ashlar-table-select-row]`).

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Missing `data-ashlar-table-row-id`:** Rows without `data-ashlar-table-row` and `data-ashlar-table-row-id` cannot be stored in `selectedIds`; checking their box reverts it to unchecked.
> 2. **Presence-only host attribute:** `data-ashlar-table-select` checks presence only; remove the attribute to disable selection and trigger `destroy()`.
> 3. **Host-targeted `request-clear`:** Dispatch `ashlar-table-select:request-clear` on the table host; events dispatched on a descendant are ignored by the `e.target !== dom` guard.
> 4. **Silent clear on source change:** Changing `data-ashlar-table-source` clears selection without firing `ashlar-table-select:change`; coordinators showing a count must re-read `selectedCount`.
> 5. **Teardown resets controls:** `destroy()` resets every row checkbox to unchecked (also in rows the table keeps out of the DOM), removes `data-ashlar-table-select-checked`, and restores the select-all control to its authored state (removing a created checkbox).
> 6. **Footer counter parent visibility:** The parent element of `[data-ashlar-table-select-count]` is shown only while the count is above zero; `destroy()` clears the counter and restores the parent's authored visibility.
> 7. **`list` is separate:** [`list`](./list.md) uses its own `ashlar-list:*` selection contract and is unaffected by `table-select`.

---

## 7. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
	autonumber
	actor User
	participant Select as table-select
	participant Table as table
	participant DOM as Host / tbody

	Select->>Table: dispatch ashlar-table:collect-rows { rows: null }
	Table-->>Select: rows (server-written, also outside the DOM)
	User->>Select: change on [data-ashlar-table-select-row]
	Select->>DOM: update selectedIds, toggle data-ashlar-table-select-checked, sync select-all & count
	Select-->>DOM: dispatch ashlar-table-select:change { table, selectedIds, count }
	User->>Select: change on select-all
	Select->>Table: dispatch ashlar-table:collect-rows { filteredIds: null }
	Table-->>Select: filteredIds (ids that pass the filter, also outside the DOM)
	Select->>DOM: update selectedIds, _markRows(), sync count
	Select-->>DOM: dispatch ashlar-table-select:all, then ashlar-table-select:change
	Table->>Select: dispatch ashlar-table:rows-rendered (virtual / render frame)
	Select->>DOM: _markRows() in both directions
	Table->>Select: dispatch ashlar-table:ready / filter / rendered
	Select->>DOM: _updateAll()
	DOM-->>Select: data-ashlar-table-source attribute changed
	Select->>DOM: _syncWindowed(), selectedIds = new Set(), _markRows(), _updateAll(), _syncCount()
	DOM->>Select: dispatch ashlar-table-select:request-clear (on host)
	Select->>DOM: selectedIds = new Set(), _markRows(), _updateAll(), _syncCount()
	Select-->>DOM: dispatch ashlar-table-select:change (count: 0)
```

---

## 8. Related Components

- [`table`](./table.md) — owns rows, rendering, and dispatches `ashlar-table:rows-rendered`.
- [`table-columns`](./table-columns.md) — column visibility sub-component on the same host.
- [`table-resize`](./table-resize.md) — column resize sub-component on the same host.
- [`confirm`](./confirm.md) — single-element in-place confirmation (pairs with a footer count label only when scoped to single items).
- [`modal`](./modal.md) — mandatory confirmation dialog for bulk actions on `selectedIds`.
- [`list`](./list.md) — non-tabular list view with its own `ashlar-list:*` selection contract.
- Source Code: [`../../components/table/select/src/table-select.js`](../../components/table/select/src/table-select.js)
