# filter

> Applied to a `<nav data-ashlar-filter="targetId">` control containing `<input type="checkbox">` filters with `data-ashlar-filter-value`
> and a `data-ashlar-filter-reset` sentinel. On checkbox `change`, it updates active values and keeps the sentinel in sync. It evaluates
> items on the target container or table by dataset attributes or column index, sets `data-ashlar-filter-hide` and `.hidden` on non-matching
> elements, and emits a cancelable `ashlar-filter:change` CustomEvent.

---

## 🧭 Philosophy & Architecture

1. **Declarative State Model:** The component has no custom imperative state-change methods. Filter state is driven entirely by native checkboxes. External scripts update selections by writing `input.checked = true` and dispatching a standard bubbled `change` event.
2. **Sentinel Rules:** The `data-ashlar-filter-reset` ("All") checkbox is kept in sync automatically through mutual exclusion and collapse rules:
   - **Check sentinel** → unchecks all value inputs (resets to All).
   - **Uncheck last value** → re-checks the sentinel (never allows empty selection).
   - **Check all values** → collapses to sentinel: unchecks all values, re-checks sentinel.
3. **Plain Table Column Filtering:** By defining `data-ashlar-filter-col="N"`, the component filters plain HTML `<table>` rows by column cell text with AND logic across columns and OR logic within columns.
4. **Local State Persistence:** Adding the `data-ashlar-persist` attribute saves the active filter values (`data-ashlar-filter-values`) to `localStorage` under `ashlar:{id}:data-ashlar-filter-values` (global by default), or `ashlar:{id}:{path}:data-ashlar-filter-values` when `data-ashlar-persist-scope="page"` is present. The filter *key* is never persisted — only the active values.
5. **Decoupled Two-Host Bridge:** Dispatches cancelable `ashlar-filter:change` events. Consumers (such as `ashlar-table` in SSR mode or `data-store`) call `e.preventDefault()` to claim filtering and prevent default DOM item hiding.

---

## 📦 Minimal Blueprint

### Generic List Attribute Filter (Zero-JS)
Bind the filter to a container `id`. Target items declare attributes matching the filter key.
```html
<nav data-ashlar-filter="employees-list">
  <!-- Reset Sentinel -->
  <label><input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-reset checked> All</label>
  <!-- Values -->
  <label><input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-value="design"> Design</label>
  <label><input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-value="dev"> Development</label>
</nav>

<ul id="employees-list">
  <li data-category="design">Ana Petrova — UI Designer</li>
  <li data-category="dev">Marko Nikolov — Developer</li>
</ul>
```

### Table Column Filter with Plain HTML Table
Filters plain `<table>` rows by Column Index `2` (Department) and saves state to storage.
```html
<nav id="dept-filter" data-ashlar-filter="users-table" data-ashlar-filter-col="2" data-ashlar-persist>
  <label><input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-reset checked> All Departments</label>
  <label><input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="Engineering"> Engineering</label>
  <label><input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="Design"> Design</label>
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

---

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-filter` | Container root | Component root. Value is the `id` of the target container whose items are filtered. |
| `data-ashlar-filter-key` | `<input type="checkbox">` | The field name representing the target dataset attribute (e.g. `category` matches `data-category`). |
| `data-ashlar-filter-value` | `<input type="checkbox">` | The value to match. Active checkboxes show matching items; others are hidden. |
| `data-ashlar-filter-reset` | `<input type="checkbox">` | Marks the reset ("All") sentinel. |
| `data-ashlar-filter-col` | Container root | Opt-in. 0-based column index to filter plain `<table>` rows by column cell text. |
| `data-ashlar-persist` | Container root | Opt-in. Persists active checkbox selections (`data-ashlar-filter-values`) in `localStorage`. |
| `data-ashlar-persist-scope` | Container root | Opt-in, independent attribute. `"page"` scopes the persisted key to the current URL pathname. |
| `data-ashlar-hash` | Container root | Opt-in. Synchronizes active filters to URL hash fragment (e.g. `#users-filter:status:active,pending`). Value is custom namespace; if empty defaults to `[targetId]-filter`. |
| `data-ashlar-query` | Container root | Opt-in. Synchronizes active filter values to URL query parameter (e.g. `?category=design,dev` or `?status=active`). Value is parameter name (if omitted, falls back to `data-ashlar-filter-col` or `data-ashlar-filter-key`). Interoperable with browser back/forward history (`popstate`). |
| `data-ashlar-filter-values` | Container root | *State*. Comma-joined, percent-encoded list of currently active filter values. Written by the component, read by `persist` for restore/save. |
| `data-ashlar-filter-hide` | Children of target | *State*. Automatically toggled on non-matching elements (`display: none !important`). |
| `data-ashlar-table-empty` | Table rows | Rows carrying this attribute are skipped when filtering plain-table rows. ashlar-table writes it on its empty and loading placeholder row; author it on a hand-written placeholder row in a plain table. |


---

## ⚡ DOM Events

### `ashlar-filter:change`
Fired when any filter selection is modified.
- **Cancelable**: Yes (`preventDefault`)
- **Payload (`detail`)**: `{ key: string, values: string[], targetId: string }`

### `ashlar-filter:reset`
Fired when the reset sentinel is activated.
- **Payload (`detail`)**: `{ targetId: string }`

---

## Table Column Filter with Popover

The canonical composition for table per-column filters.

```html
<th data-ashlar-table-filter-col="department">
	Department
	<button type="button"
	        data-ashlar-table-col-filter
	        data-ashlar-popover-for="filter-my-table-dept"
	        aria-label="Filter department">
		<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
	</button>
</th>

<div data-ashlar-popover id="filter-my-table-dept">
	<ul id="filter-my-table-dept-list" data-ashlar-filter="my-table">
		<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-reset checked> All</label></li>
		<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Engineering"> Engineering</label></li>
		<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Legal"> Legal</label></li>
	</ul>
</div>
```

---

## ⚠️ Common Pitfalls

- **Driving State Programmatically Without Events:** Changing `input.checked = true` using JavaScript does not trigger browser `change` listeners. You must explicitly dispatch the event:
  ```javascript
  input.checked = true;
  input.dispatchEvent(new Event('change', { bubbles: true }));
  ```
- **Missing `id` on Persisted Filters:** The `data-ashlar-persist` storage key relies on the filter element's ID (e.g. `<nav id="my-filter" data-ashlar-persist>`), unless an explicit `data-ashlar-persist="key"` value is given. If neither exists, `persist` warns once and skips persistence for that element.
- **Using `data-ashlar-filter-col` for ashlar-table column filters:** The `data-ashlar-filter-col` attribute (0-based column index for plain table row filtering) is for standalone `filter` targeting a plain `<table>` — not for the `ashlar-table` component. For `ashlar-table`, use `data-ashlar-filter="<tableId>"` on the `<ul>` and `data-ashlar-table-filter-col="<fieldName>"` on the `<th>`.
