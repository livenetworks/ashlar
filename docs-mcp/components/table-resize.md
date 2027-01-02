---
name: table-resize
classification: simple
status: stable
domain: frontend
summary: Opt-in column resize for a table host: pointer and keyboard handles in the header cells, widths stored in an attribute and applied through the table's column lock.
source: components/table/resize/src/table-resize.js
tags: [table, resize, columns, widths]
---

# ↔ table-resize

> **Classification:** 🟢 Simple sub-component of [`table`](./table.md) (same `data-ashlar-table` host)  
> Opt in with `data-ashlar-table-resize="independent"` or `"adjacent"` on a `data-ashlar-table` host.
> Injects handles into resizable `<th>` elements, paints inline `<col>` widths while one is dragged or moved with the arrow keys, and commits comma-separated pixel widths to `data-ashlar-table-resize-widths` when the resize ends.
> It supplies widths through `ashlar-table:lock-columns` and requests relocks through `ashlar-table:request-relock`; the table owns the `<colgroup>` lock.

---

## 1. Core Behavior & Responsibility

`table-resize` provides opt-in column resizing for a [`table`](./table.md) host. Its source lives at [`../../components/table/resize/src/table-resize.js`](../../components/table/resize/src/table-resize.js) with pure helpers in [`../../components/table/resize/src/table-resize-model.js`](../../components/table/resize/src/table-resize-model.js).

* **Modes:** `independent` writes `<col>` widths in `px` and sets `table.style.width` to their sum (the host switches to `overflow-x: auto`). `adjacent` writes `<col>` widths as percentages of their sum and leaves table width untouched; the last column has no handle. Absent, bare, or invalid mode values leave resize off.
* **Handles:** Writes a focusable `<span data-ashlar-table-resize-handle role="separator" aria-orientation="vertical" tabindex="0">` with a name and ARIA values into each `<th>` of the last `thead` row except `colSpan > 1`, cells with `min >= max`, and the last cell in `adjacent` mode. Default minimum width is `max(40, computed CSS min-width)`; default maximum is `Infinity`.
* **Widths attribute:** `data-ashlar-table-resize-widths` holds comma-separated positive pixel numbers, one per column-header cell. Invalid values (wrong count, non-number, `<= 0`) are ignored without rewriting the attribute. Written once when a resize ends (pointerup, keyup or blur), never per frame.
* **Lock seam:** Listens to `ashlar-table:lock-columns` on the table host and fills `detail.lock` with `storedColumnLock(...)` when valid widths exist (after checking `<col>` count on an adopted `<colgroup>`), or with `columnLock(natural, hostWidth)` when resize is on without valid widths on a CSS `table-layout: fixed` non-adopted table. Dispatches `ashlar-table:request-relock` on mount/attribute sync when widths or a `<colgroup>` exist, and at the start of a resize when no `<colgroup>` exists or `lock-columns` has not yet fired.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT own the `<colgroup>` lock:** [`table`](./table.md) creates, adopts, updates, and removes the `<colgroup>` element; `table-resize` only answers `ashlar-table:lock-columns` and paints live inline widths during an active drag.
> - **Does NOT persist by itself:** [`persist`](./persist.md) reads and saves `data-ashlar-table-resize-widths` in `localStorage` when `data-ashlar-persist` is present on the host.
> - **Does NOT work without a `table` host:** It relies on `table` dispatching `ashlar-table:lock-columns` and handling `ashlar-table:request-relock`.
> - **Does NOT emit drag events:** The committed `data-ashlar-table-resize-widths` attribute is the observable state surface.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

*(Independent mode with persistence)*

```html
<div id="resize-independent" data-ashlar-table data-ashlar-table-resize="independent" data-ashlar-persist>
	<table>
		<thead>
			<tr>
				<th>
					Name
					<ul data-ashlar-sort="resize-independent">
						<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
						<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
						<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
					</ul>
				</th>
				<th data-ashlar-table-resize-min="120" data-ashlar-table-resize-max="280">Department</th>
				<th data-ashlar-table-resize-min="100" data-ashlar-table-resize-max="100">Code</th>
				<th>Status</th>
				<th>Location</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td data-ashlar-label="Name">Ana Petrova</td>
				<td data-ashlar-label="Department">Engineering</td>
				<td data-ashlar-label="Code">ENG-01</td>
				<td data-ashlar-label="Status"><span class="badge success">Active</span></td>
				<td data-ashlar-label="Location">Skopje</td>
			</tr>
		</tbody>
	</table>
</div>
```

### Variant 1: Adjacent Mode with Authored Widths and Limits

Space is traded between a column and its right neighbor while the table width follows its host.

#### HTML Markup
```html
<div id="resize-adjacent" data-ashlar-table data-ashlar-table-resize="adjacent" data-ashlar-table-resize-widths="180,220,140,140,120">
	<table>
		<thead>
			<tr>
				<th data-ashlar-table-resize-min="120">Project</th>
				<th data-ashlar-table-resize-min="100">Owner</th>
				<th>Phase</th>
				<th>Budget</th>
				<th>Due</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td data-ashlar-label="Project">Portal Redesign</td>
				<td data-ashlar-label="Owner">Ana Petrova</td>
				<td data-ashlar-label="Phase">Build</td>
				<td data-ashlar-label="Budget"><data value="42000">42,000</data></td>
				<td data-ashlar-label="Due"><time datetime="2026-03-15">2026-03-15</time></td>
			</tr>
		</tbody>
	</table>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-resize` | Table host | `'independent'\|'adjacent'` | `""` (off) | Opt-in column resize mode: `independent` (table width follows) or `adjacent` (next column gives or takes the difference). |
| `data-ashlar-table-resize-widths` | Table host | `String` | `""` | Comma-separated positive pixel widths, one per column-header cell; written once when a drag or key resize ends, persistable via `data-ashlar-persist`. |
| `data-ashlar-table-resize-label` | Table host | `String` | `"Resize column"` | Accessibility label of the handles, followed by the column name (`Resize column: Name`). |
| `data-ashlar-table-resize-min` | `<th>` | `Float` | `max(40, CSS min-width)` | Minimum width in pixels of a resizable column. |
| `data-ashlar-table-resize-max` | `<th>` | `Float` | `Infinity` | Maximum width in pixels of a resizable column. |
| `data-ashlar-table-resize-handle` | `<span>` inside `<th>` | `Marker` | — | Resize handle injected into each resizable `<th>` (`role="separator"`, `aria-orientation="vertical"`, `tabindex="0"`, `aria-label`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`). |
| `data-ashlar-persist` | Table host | Presence \| `String` (key) | Absent | Opt-in persistence for `data-ashlar-table-resize-widths`. Uses `el.id` when bare or the attribute value as key. |
| `data-ashlar-persist-scope` | Table host | `"page"` | Absent (global) | Scopes the persisted key to the current URL pathname. |

### Programmatic JS API (`element.ashlarTableResize`)

| Property / Method | Type | Description |
|---|---|---|
| `element.ashlarTableResize.destroy()` | `Function` | Removes the `ashlar-table:lock-columns` listener, disposes resize handles, and deletes `element.ashlarTableResize`. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-table:lock-columns` | Listens | No | Fired by [`table`](./table.md) before every owned or adopted column-width lock. Sets `detail.lock` to supply column widths. | `{ natural: Number[], hostWidth: Number, adopted: Boolean, lock: Object\|null }` |
| `ashlar-table:request-relock` | Emits | No | Requests [`table`](./table.md) to measure and apply the column-width lock. | *(no payload)* |

---

## 4. State & Persistence

- **Storage:** `localStorage` via [`persist`](./persist.md) when `data-ashlar-persist` is present on the table host.
- **Key format:** `ashlar:{id}:data-ashlar-table-resize-widths` (global), or `ashlar:{id}:{pathname}:data-ashlar-table-resize-widths` with `data-ashlar-persist-scope="page"`.
- **Written when:** Once when a drag or key resize ends and the rounded comma-separated width string differs from the current attribute value.
- **Restore & invalidation:** A stored value beats an authored `data-ashlar-table-resize-widths` attribute (`persist` restores before construction). A stored value with the wrong column count or a non-number is ignored and neither rewritten nor removed. Clamping to min/max happens only when applied; the attribute keeps the stored string until the next drag ends.

---

## 5. CSS Styling & Behavioral Concept

- **Handle styling:** `@mixin ashlar-table-resize-handle` in [`../../theme/config/mixins/_ashlar-table.scss`](../../theme/config/mixins/_ashlar-table.scss), bound to `[data-ashlar-table-resize-handle]` in [`../../theme/components/_ashlar-table.scss`](../../theme/components/_ashlar-table.scss).
- **Independent scroll host:** `&[data-ashlar-table-resize="independent"]` in [`../../theme/config/mixins/_ashlar-table.scss`](../../theme/config/mixins/_ashlar-table.scss) sets `overflow-x: auto` on the table host so tables wider than the host scroll horizontally.
- **Card mode:** Responsive stacked card mode (`@mixin table-responsive`) resets both `table-layout: auto !important` and `width: auto !important`.

---

## 6. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- Each injected handle `<span data-ashlar-table-resize-handle>` is a focusable `role="separator"` with `aria-orientation="vertical"` (WAI-ARIA window splitter pattern).
- <kbd>←</kbd> / <kbd>→</kbd> move the column edge 10px per keydown, mirrored in RTL and clamped like a drag; in `adjacent` mode the neighbour gives or takes the difference. Releasing the key or leaving the handle commits once; <kbd>Escape</kbd> while a key is down restores the widths. Arrows with a modifier key are ignored.
- `aria-valuenow` is the column width in pixels, `aria-valuemin` / `aria-valuemax` its limits. A column without a maximum has `aria-valuemax="9007199254740991"`, because a missing value means 100. The values are refreshed after each column lock, during a resize, and when a handle receives focus.
- `aria-label` joins `data-ashlar-table-resize-label` (fallback `Resize column`) and the first text of the header cell. `data-ashlar-table-resize-label` is live-observed, so changing it updates existing handle labels immediately. Like a sort button, the handle contributes its name to the name of its `<th>`.
- Pointer and keys are handled by `createResize` from `core/resize.js`, with `touch-action: none` and `user-select: none` on the handle.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Persistence requires a key:** `data-ashlar-persist` needs an `id` or `data-ashlar-persist="key"` on the table host; without either, widths are not saved.
> 2. **Authored `<colgroup>` count:** An authored `<colgroup>` must contain one `<col>` per `<th>` in the last `thead` row, or `table-resize` warns and skips resize for that table.
> 3. **Positional widths:** `data-ashlar-table-resize-widths` maps by index into the last `thead` row (`this.ths`). Reordering, inserting, or removing a column invalidates stored widths; upper `rowspan` cells leaving fewer `<th>` in the last row are outside the contract.
> 4. **Selector removal leaves widths locked:** Removing `data-ashlar-table-resize` at runtime destroys `table-resize` and removes its handles, leaving the current column widths locked until [`table`](./table.md) locks again.

---

## 7. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
	autonumber
	actor User
	participant Resize as table-resize
	participant Table as table
	participant DOM as Host / colgroup

	User->>Resize: pointerdown or arrow keydown on [data-ashlar-table-resize-handle]
	alt No colgroup yet or lock-columns not yet seen
		Resize->>Table: dispatch ashlar-table:request-relock
		Table->>Table: unlock owned lock, clear adopted ref
		Table->>Resize: dispatch ashlar-table:lock-columns { natural, hostWidth, adopted, lock: null }
		Resize-->>Table: fill detail.lock (storedColumnLock or fixed-layout columnLock)
		Table->>DOM: write <colgroup>/<col> and inline layout/width
	end
	User->>Resize: pointermove or repeated keydown
	Resize->>DOM: paint inline <col> widths and table.style.width (rAF-batched)
	User->>Resize: pointerup, keyup or blur
	Resize->>DOM: setAttribute('data-ashlar-table-resize-widths', ...)
	DOM-->>Resize: attribute effect triggers _syncWidths
	Resize->>Table: dispatch ashlar-table:request-relock
	Table->>Resize: dispatch ashlar-table:lock-columns
	Resize-->>Table: fill detail.lock with storedColumnLock
	Table->>DOM: re-apply lock
```

---

## 8. Related Components

- [`table`](./table.md) — owns the `<colgroup>` column-width lock and dispatches `ashlar-table:lock-columns`.
- [`persist`](./persist.md) — persists `data-ashlar-table-resize-widths` in `localStorage` when `data-ashlar-persist` is present.
- Source Code: [`../../components/table/resize/src/table-resize.js`](../../components/table/resize/src/table-resize.js)
