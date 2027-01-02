# table-resize

> Sub-component of [`table`](../README.md), attached to the same `data-ashlar-table` host with `data-ashlar-table-resize="independent"` or `"adjacent"`.
> Injects handles into resizable header cells, updates inline `<col>` widths while one is dragged or moved with the arrow keys, and commits comma-separated pixel widths to `data-ashlar-table-resize-widths` when the resize ends.
> It keeps zero duplicate lock state: the table owns the `<colgroup>` lock, while `table-resize` supplies widths through `ashlar-table:lock-columns` and requests relocks through `ashlar-table:request-relock`.

---

## 🧭 Philosophy & Architecture

- **Opt-in sub-component:** `table-resize` activates only when `data-ashlar-table-resize="independent"` or `data-ashlar-table-resize="adjacent"` is authored on a `data-ashlar-table` host. A bare or invalid mode value leaves resize off (invalid values emit a dev warning).
- **Modes:**
	- `independent` — `<col>` widths are written in `px` and `table.style.width` follows their sum; the table may be narrower or wider than its host. The host switches to `overflow-x: auto` (trade-off: a non-virtual independent table's sticky header sticks to the host, not the page).
	- `adjacent` — `<col>` widths are percentages of their sum and table width stays untouched, so total width follows the host. The last column has no handle.
- **Widths attribute (`data-ashlar-table-resize-widths`):** Comma-separated positive pixel numbers, one per column-header cell, indexed into the last `thead` row (`this.ths`). A wrong count, non-number, or value `<= 0` ignores the whole attribute without rewriting it. The attribute is written once at the end of a drag or key resize, never per frame; columns without a box at commit keep their stored value, else their resolved minimum. Reordering columns invalidates positional widths.
- **Handles & min/max:** Every `<th>` in the last `thead` row gets a handle except `colSpan > 1`, `min >= max`, and the last cell in `adjacent` mode. Grouped upper `thead` rows get no handles; a `thead` whose last row has fewer `<th>` than columns (due to upper `rowspan`) is outside the contract. Default min is `max(40, computed CSS min-width)` so buttons are never squeezed out; default max is none.
- **Keyboard:** Each handle is a tab stop. <kbd>←</kbd> / <kbd>→</kbd> move the column edge 10px per keydown within the same limits as a drag, mirrored in RTL; releasing the key or leaving the handle commits, <kbd>Escape</kbd> while a key is down puts the widths back. One handle resizes at a time.
- **Separator semantics:** `aria-valuenow` is the width of the column in pixels, `aria-valuemin` / `aria-valuemax` its limits (in `adjacent` mode those of the pair). A column without a maximum has `aria-valuemax="9007199254740991"`, because a missing value means 100. The values are refreshed after every column lock, while a resize runs, and when the handle receives focus.
- **Name:** `aria-label` is `data-ashlar-table-resize-label` (default `Resize column`) and the first text of the header cell: `Resize column: Name`. Like a sort button, the handle is content of its `<th>`, so its name is also part of the name of that header cell.
- **Authored `<colgroup>`:** Adopted and written with `col.style.width` when resize is on; requires exactly one `<col>` per `<th>`, else warns and skips resize for that table. On `destroy()`, authored `<col>` widths stay.
- **Persistence:** Add `data-ashlar-persist` on the table host (requires an `id` or `data-ashlar-persist="key"`). Stored value beats an authored attribute; clamping happens only when applied.
- **Card mode:** `@mixin table-responsive` resets both `table-layout: auto !important` and `width: auto !important`.

---

## ✅ Canonical Markup

### Independent Mode (Persisted)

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

### Adjacent Mode (Authored Widths)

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

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-table-resize` | Table host | Opt-in column resize mode: `"independent"` or `"adjacent"`. Default off; bare or invalid values leave resize off. |
| `data-ashlar-table-resize-widths` | Table host | Comma-separated positive pixel widths, one per column-header cell; written once when a drag or key resize ends; persistable via `data-ashlar-persist`. |
| `data-ashlar-table-resize-label` | Table host | Accessible label of the handles, followed by the column name (default `Resize column`). |
| `data-ashlar-table-resize-min` | `<th>` | Minimum width in pixels of a resizable column. Default `max(40, computed CSS min-width)`. |
| `data-ashlar-table-resize-max` | `<th>` | Maximum width in pixels of a resizable column. Default none (`Infinity`). |
| `data-ashlar-table-resize-handle` | `<span>` inside `<th>` | Resize handle written into each resizable `<th>` by the component (`role="separator"`, `aria-orientation="vertical"`, `tabindex="0"`, `aria-label`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`). |
| `data-ashlar-persist` | Table host | Opt-in persistence of `data-ashlar-table-resize-widths` to `localStorage`. Requires `id` or explicit `data-ashlar-persist="key"`. |

### JavaScript API (`el.ashlarTableResize`)

| Member | Type | Description |
| :--- | :--- | :--- |
| `destroy()` | `() => void` | Removes the `ashlar-table:lock-columns` listener, disposes resize handles, and releases `el.ashlarTableResize`. |

---

## ⚡ DOM Events

No drag events are emitted: the committed `data-ashlar-table-resize-widths` attribute is the observable state surface.

### Emitted Events

- **`ashlar-table:request-relock`**  
	Dispatched on the table host with no payload; asks the table to measure and lock the columns immediately.

### Received Events

- **`ashlar-table:lock-columns`** `{ natural, hostWidth, adopted, lock }`  
	Listened for on the table host. Sets `detail.lock` to supply column widths when the table builds or adopts a lock.

---

## ⚠️ Common Pitfalls

- **Persistence needs a key:** `data-ashlar-persist` requires an `id` or `data-ashlar-persist="key"` on the table host; without either, widths are not saved.
- **Authored `<colgroup>` count:** An authored `<colgroup>` needs exactly one `<col>` per `<th>` in the last `thead` row; otherwise `table-resize` warns and skips resize for that table.
- **Widths are positional:** `data-ashlar-table-resize-widths` maps by index into the last `thead` row (`this.ths`). Reordering, inserting, or removing columns invalidates stored widths.
- **Removing `data-ashlar-table-resize` at runtime:** Destroys `table-resize` and removes its handles, leaving the current column widths locked until the table locks again.

---

## 🔧 Internals

Source: `components/table/resize/src/table-resize.js` and `components/table/resize/src/table-resize-model.js`. One instance per `[data-ashlar-table-resize]`, stored at `element.ashlarTableResize`. Imports `columnLock` from [column-lock.js](../../core/column-lock.js) and `createResize` from [resize.js](../../core/resize.js).

A sub-component is a directory `components/<parent>/<sub>/` with `src/<parent>-<sub>.js`, discovered one level below a top-level component only; a sub-component of a sub-component is not discovered by the build, schema sync, events sync, manifest extraction or the source scan.

### Lock seam flow

The table dispatches `ashlar-table:lock-columns` before every owned or adopted lock:

- When valid widths exist, `table-resize` answers with `storedColumnLock(stored, request.natural, this._mode, this._limits())` (verifying `<col>` count first when `request.adopted` is true).
- When resize is on without valid widths and the table's computed `table-layout` is `fixed` (not adopted), `table-resize` answers with `columnLock(request.natural, request.hostWidth)` from core so the table still gets the `<colgroup>` a drag needs.
- Otherwise `table-resize` leaves `detail.lock` unset and the table builds the natural lock itself.

The table also dispatches `ashlar-table:lock-columns` once from its constructor (probe mode: locks only when a listener supplies a lock), so stored widths apply whichever of the two components mounts first. Every relock, including each virtual-scroll relock, re-applies the user widths.

### Drag flow & teardown

- **Drag and key flow:** `createResize` (from [resize.js](../../core/resize.js)) owns pointer and arrow keys → `_startDrag` (refuses while another handle is live, requests a relock if no `<colgroup>` exists or `lock-columns` has not yet been seen, measures `offsetWidth`, computes `adjacentLimits` in adjacent mode) → `_moveDrag` (rAF-batched `_paint`, inline `<col>` and `table.style.width` only) → `_endDrag` (writes `data-ashlar-table-resize-widths` once on commit; a canceled drag restores the start widths and pre-drag inline `table.style.width`).
- **ARIA values:** `_syncAria` measures the header cells and writes the three values of every handle. It runs in a microtask after each `ashlar-table:lock-columns` and after the handles are built, and directly on `focus` (widths also change without a lock, for example with the host in an automatic layout). During a resize only `aria-valuenow` of the moving handle is written, from the size `createResize` reports. A commit never rebuilds the handles, so the focus stays.
- **Self-destroy:** Removing `data-ashlar-table-resize` triggers the attribute effect, which calls `destroy()`.
- **Destroy:** Removes the handles and the `ashlar-table:lock-columns` listener, releases `el.ashlarTableResize`, and dispatches nothing.
