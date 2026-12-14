---
name: filter
classification: simple
status: stable
domain: frontend
summary: A zero-dependency, event-driven generic list and table filter primitive that manages item visibility states through checkbox controls.
source: components/filter/src/filter.js
tags: [filter, list, table, accessibility, persistent]
---

# 🎯 filter

> **Classification:** 🟢 Simple component  
> Applied to a `<nav data-ashlar-filter="targetId">` control containing `<input type="checkbox">` filters with `data-ashlar-filter-value`
> and a `data-ashlar-filter-reset` sentinel. On checkbox `change`, it updates active values and keeps the sentinel in sync. It evaluates
> items on the target container or table by dataset attributes or column index, sets `data-ashlar-filter-hide` and `.hidden` on non-matching
> elements, and emits a cancelable `ashlar-filter:change` CustomEvent.

---

## 1. Core Behavior & Responsibility

The `filter` component is a zero-dependency, event-driven primitive that manages item visibility states in lists or tables using declarative checkbox controls. It enables multi-criteria filtering (OR logic for options within the same category, and AND logic across different categories/columns).

The JavaScript source is located at [filter.js](../../components/filter/src/filter.js).

Key responsibilities include:
- **Checkbox State Synchronization:** Handles mutual exclusion rules for reset ("All") sentinels and value inputs automatically.
- **Client-side Filtering:** Automatically filters target elements (cards/lists) by matching child attributes (`data-[key]`) and toggling `data-ashlar-filter-hide="true"`.
- **Plain Table Filtering:** Filters plain `<table>` rows by scanning column cell text using a 0-based column index (`data-ashlar-filter-col`).
- **State Persistence:** Saves and restores selected filter values in `localStorage` across page reloads when opted-in (`data-ashlar-persist`).
- **Two-Host Bridge Notification:** Emits cancelable `ashlar-filter:change` events with `{ bubbles: true }` on both the filter container (for UI coordinators) and the target element (for data presenters/stores).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **No direct API/Network calls:** It operates strictly on DOM elements or dispatches events; it does not perform AJAX/fetch requests.
> - **No DOM-scraping for options:** Filter options are authored in markup (or rendered by domain templates/`options`), never dynamically derived by scraping table DOM cells.
> - **No direct DOM changes when claimed:** When a consumer (like `ashlar-table` in SSR mode or `data-store`) calls `e.preventDefault()`, `filter` skips default DOM hiding.
> - **No direct inline CSS hiding:** It does not apply `display: none` styles via JavaScript. Instead, it toggles the `data-ashlar-filter-hide="true"` attribute and relies on Vanilla CSS rules for visual hiding.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Generic List Filtering)

Binds the filter control to a list container. Target items declare matching `data-*` attributes.

```html
<ul data-ashlar-filter="employees-list">
  <!-- Reset Sentinel -->
  <li>
    <label>
      <input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-reset checked>
      All
    </label>
  </li>

  <!-- Value Filters -->
  <li>
    <label>
      <input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-value="design">
      Design
    </label>
  </li>
  <li>
    <label>
      <input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-value="dev">
      Development
    </label>
  </li>
</ul>

<ul id="employees-list">
  <li data-category="design">Ana Petrova — UI Designer</li>
  <li data-category="dev">Marko Nikolov — Developer</li>
</ul>
```

### Variant 1: Plain Table Filter by Column Index (`data-ashlar-filter-col`)

Filters plain `<table>` rows by scanning column cell text at index `2` (Department).

```html
<nav data-ashlar-filter="users-table" data-ashlar-filter-col="2" data-ashlar-persist>
  <ul>
    <li>
      <label>
        <input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-reset checked>
        All Departments
      </label>
    </li>
    <li>
      <label>
        <input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="Engineering">
        Engineering
      </label>
    </li>
    <li>
      <label>
        <input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="Design">
        Design
      </label>
    </li>
  </ul>
</nav>

<table id="users-table">
  <thead>
    <tr><th>ID</th><th>Name</th><th>Department</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>Ana Petrova</td><td>Engineering</td></tr>
    <tr><td>2</td><td>Marko Nikolov</td><td>Design</td></tr>
  </tbody>
</table>
```

### Variant 2: Composition with Popover in `ashlar-table`

The canonical composition for table per-column filters. `filter` dispatches events, and `ashlar-table` or `data-store` handles filtration.

```html
<!-- Table Header column with filter button -->
<th data-ashlar-table-filter-col="department">
  Department
  <button type="button"
          data-ashlar-table-col-filter
          data-ashlar-popover-for="filter-dept-popover"
          aria-label="Filter department">
    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
  </button>
</th>

<!-- Popover container outside of the table -->
<div data-ashlar-popover id="filter-dept-popover">
  <ul id="filter-dept-list" data-ashlar-filter="my-table">
    <li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-reset checked> All</label></li>
    <li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Engineering"> Engineering</label></li>
    <li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Design"> Design</label></li>
  </ul>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-filter` | Container root (`<ul>` / `<nav>`) | `String` | — *(required)* | Target container `id` (list, plain table, or store) whose elements are filtered. |
| `data-ashlar-filter-key` | `<input type="checkbox">` | `String` | — | Field name/key to match (corresponds to `data-[key]` on target children, or the filter key for table column filtering). |
| `data-ashlar-filter-value` | `<input type="checkbox">` | `String` | `""` | Value to match. Checked inputs keep matching items visible (OR logic within the same key). |
| `data-ashlar-filter-reset` | `<input type="checkbox">` | Flag | — | Marks the reset sentinel input ("All"). Checking it unchecks every value input in the group. |
| `data-ashlar-filter-col` | Container root | `Number` | — | 0-based column index to filter rows in a plain HTML `<table>` by cell content. |
| `data-ashlar-persist` | Container root | Flag \| `String` | — | Enables `localStorage` persistence of `data-ashlar-filter-values`, keyed by the container's `id` or by the attribute's string value. |
| `data-ashlar-persist-scope` | Container root | `"page"` | Absent (global) | Opt-in, independent attribute. Scopes the persisted key to the current URL pathname. |
| `data-ashlar-hash` | Container root | Flag \| `String` | — | Opt-in. Synchronizes active filters to URL hash fragment (e.g. `#users-filter:status:active,pending`). Value is custom namespace; if empty defaults to `[targetId]-filter`. |
| `data-ashlar-query` | Container root | Flag \| `String` | — | Opt-in. Synchronizes active filters to URL query parameter (e.g. `?category=design,dev` or `?status=active`). Value specifies parameter name (defaults to column name or filter key). Interoperable with browser back/forward history (`popstate`). |
| `data-ashlar-filter-values` | Container root | `String` | — | Component-written state attribute: the comma-joined, percent-encoded list of currently active filter values. Read by `persist` for restore/save. |
| `data-ashlar-filter-hide` | Target children / rows | `"true"` | — | Written by the component on elements that fail the active filters. |
| `data-ashlar-table-empty` | Table rows | `Marker` | - | Rows carrying this attribute are skipped when filtering plain-table rows. ashlar-table writes it on its empty and loading placeholder row; author it on a hand-written placeholder row in a plain table. |

> [!NOTE]
> `data-ashlar-filter-hide` is a component-written **state marker**, not a consumer configuration attribute — never author it in markup. It is listed here only to document the DOM the component produces.

### Programmatic JS API (`element.ashlarFilter`)

| Property / Method | Type | Description |
|---|---|---|
| `element.ashlarFilter.targetId` | `String` | Target element ID. |
| `element.ashlarFilter.colIndex` | `Number \| null` | Column index for plain table row filtering, or `null`. |
| `element.ashlarFilter.nsKey` | `String \| null` | The resolved hash namespace, or `null` if hash sync is not enabled. |
| `element.ashlarFilter.hashEnabled` | `Boolean` | True if URL hash synchronization is active on this instance. |
| `element.ashlarFilter.destroy()` | `Function` | Removes listeners, cleans up plain table filter entries, and tears down the instance. |


### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-filter:change` | Emits | Yes (`preventDefault`) | Fired on both the filter root and target whenever the filter selection changes. Consumers calling `preventDefault()` claim filtration and prevent default DOM item hiding. | `{ key: String, values: String[], targetId: String }` |
| `ashlar-filter:reset` | Emits | No | Fired only when transitioning from an active filter state back to the reset sentinel ("All"). | `{ targetId: String }` |

---

## 4. CSS Styling & Behavioral Mechanics

### CSS Styling rules

Vanilla CSS rule to handle the visual hiding of items is defined in `filter.scss`:

```css
[data-ashlar-filter-hide="true"] {
  display: none !important;
}
```

Visual pills/chips variants for lists of filter checkboxes are supported using form layout styles:
- `.pills` / `.pills-outline` / `.pills-segmented` / `.pills-switch` applied to `<ul>` list groups.
- `.pill` / `.pill-outline` for single checkbox item labels.

### Sentinel Logic (Reset Rules)

The reset sentinel checkbox acts as an automatic coordinator:
1. **Checking Sentinel:** Unchecks all value checkboxes in the group.
2. **Checking Value:** Unchecks the sentinel.
3. **Collapse to Sentinel:** If all values in the group are checked, it automatically unchecks them and re-checks the sentinel to simplify filters.
4. **Enforcing Selection:** If the last active value is unchecked, the sentinel is automatically re-checked (preventing an empty selection state).

### Performance and Persistence
- **Batching:** Render calls are batched via a microtask queue (`createBatcher`) to prevent excessive layout recalculations during rapid sequential input changes.
- **Persistence:** If `data-ashlar-persist` is defined, `data-ashlar-filter-values` is persisted in `localStorage` under `ln:<id>:data-ashlar-filter-values` (global), or `ln:<id>:<path>:data-ashlar-filter-values` when `data-ashlar-persist-scope="page"` is present. The filter *key* is never persisted — only the active values.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard Navigation
- **Semantic Inputs:** The component relies on native `<input type="checkbox">` elements, which naturally support `Tab` focusing and `Space` toggling.
- **Labels:** Ensure every checkbox input is wrapped in a `<label>` or linked via `aria-label` / `aria-labelledby`.
- **Popover Trigger:** When housed in a popover, the filter trigger button must contain a `data-ashlar-popover-for="<id>"` and appropriate `aria-label="Filter..."`.

### Common Pitfalls (Anti-Patterns)

> [!CAUTION]
> **1. Updating `input.checked` Programmatically Without Dispatching Events**
> Modifying `input.checked = true` using JavaScript does not trigger browser `change` listeners. You must explicitly dispatch the event:
> ```javascript
> input.checked = true;
> input.dispatchEvent(new Event('change', { bubbles: true }));
> ```

> [!WARNING]
> **2. Missing ID on Persisted Filters**
> When using `data-ashlar-persist`, the container must declare an `id` or specify a key value in the attribute (e.g. `data-ashlar-persist="key"`). Otherwise, persistence fails and a console warning is emitted.

> [!IMPORTANT]
> **3. Incorrectly using `data-ashlar-filter-col` with `ashlar-table`**
> The `data-ashlar-filter-col` attribute is strictly for plain HTML tables. Do not use it when targeting an `ashlar-table` component. For `ashlar-table`, use `data-ashlar-filter="<tableId>"` on the filter `<ul>` and `data-ashlar-table-filter-col="<columnName>"` on the `<th>`.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Filter as filter (Control)
    participant Coord as ashlar-table-coordinator (UI)
    participant Target as Target Element (List / Table / Store)

    User->>Filter: Clicks on a filter checkbox
    Note over Filter: Processes Sentinel ("All") logic and<br/>schedules asynchronous rendering (_queueRender)
    Filter->>Coord: dispatch 'ashlar-filter:change' (Two-Host Bridge for .ashlar-filter-active)
    Coord->>Coord: Toggles .ashlar-filter-active on matching <th>

    Filter->>Target: dispatchCancelable 'ashlar-filter:change' { key, values, targetId }

    alt Consumer calls e.preventDefault() (ashlar-table SSR / data-store)
        Target-->>Filter: defaultPrevented = true
        Note over Target: Target handles filtration internally
    else Standard DOM filtering
        alt Plain table (data-ashlar-filter-col)
            Filter->>Target: _filterTableRows() by column index
        else Standard list/container
            Filter->>Target: Updates data-ashlar-filter-hide="true" on non-matching children
        end
    end
```

---

## 7. Related Components

- [table.md](./table.md) — Table component that consumes `ashlar-filter:change`.
- [table-coordinator.md](./table-coordinator.md) — Coordinator managing header indicator states.
- [search.md](./search.md) — Search input primitive that works orthogonally alongside `filter`.
- [popover.md](./popover.md) — Popover container used to host column filter dropdowns.
- [toggle.md](./toggle.md) — Simple state toggler.
