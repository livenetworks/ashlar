# filter

> Applied to a `<nav data-ashlar-filter="targetId">` control containing `<input type="checkbox">` filters with `data-ashlar-filter-value`
> and a `data-ashlar-filter-reset` sentinel. On checkbox `change`, it updates active values and keeps the sentinel in sync. It evaluates
> items on the target container or table by dataset attributes or column index, sets `data-ashlar-filter-hide` and `.hidden` on non-matching
> elements, and emits a cancelable `ashlar-filter:change` CustomEvent. A `<fieldset data-ashlar-filter-range>` with two inputs named
> `field[min]` / `field[max]` is a range root (data-store path only).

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
| `data-ashlar-filter-values` | Container root | *State*. Present only while the root is active, absent otherwise (never empty). Checkbox root: comma-joined, percent-encoded list of active values. Range root: `min..max` in typed units. Written by the component, read by `persist` for restore/save. |
| `data-ashlar-filter-range` | Range root (`<fieldset>`) | Opt-in. `number` (default) or `date`. Marks a range root whose two inputs are named `field[min]` / `field[max]`. Data-store path only. |
| `data-ashlar-filter-unit` | Range root | Timestamp unit of the record field for a `date` range: `s` (default) or `ms`. |
| `data-ashlar-filter-scale` | Range root | Multiplier from the typed value to the record value for a `number` range (default `1`; `1048576` for MB to bytes). |
| `name="field[min]"` / `name="field[max]"` | Inputs of a range root | Declares the field and the bound. Either one may be absent (open-ended control). |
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
	<div data-ashlar-popover id="filter-my-table-dept">
		<ul id="filter-my-table-dept-list" data-ashlar-filter="my-table">
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-reset checked> All</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Engineering"> Engineering</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Legal"> Legal</label></li>
		</ul>
	</div>
</th>
```

Author the popover immediately after its trigger: in a `<th>` the order is label, sort, funnel button, popover; in a toolbar, button then popover.

---

## Active-filter indicator (CSS only)

While this root holds values it carries `data-ashlar-filter-values`; without values the attribute is absent (never empty). A trigger whose popover is authored immediately after it lights up through `@mixin filter-active-state`: the column funnel gets `table-filter-active`, and any other `[data-ashlar-popover-for]` gets `filter-trigger-active` (an accent dot in the corner). No JS writes an indicator class. Mixins: `theme/config/mixins/_filter.scss`; generic binding: `theme/components/_filter.scss`. One popover may hold several roots (an "Advanced filters" toolbar popover); its trigger is active while any of them is.

---

## Range filter (data-store source)

The range root is a `<fieldset data-ashlar-filter data-ashlar-filter-range>` with two inputs named `field[min]` / `field[max]`. It works on the data-store path only (a `data-ashlar-data-coordinator` source). The field comes from the input names; use one field per range root.

```html
<th data-ashlar-table-col="updated_at" data-ashlar-table-filter-col="updated_at">
	Updated
	<ul data-ashlar-sort="docs" data-ashlar-sort-field="updated_at"><!-- sort buttons --></ul>
	<button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="filter-docs-updated" aria-label="Filter updated">
		<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
	</button>
	<div data-ashlar-popover id="filter-docs-updated">
		<fieldset data-ashlar-filter="docs" data-ashlar-filter-range="date" data-ashlar-query="updated">
			<legend>Updated</legend>
			<div class="form-element">
				<label for="filter-docs-updated-from">From</label>
				<input type="date" id="filter-docs-updated-from" name="updated_at[min]" data-ashlar-date>
			</div>
			<div class="form-element">
				<label for="filter-docs-updated-to">To</label>
				<input type="date" id="filter-docs-updated-to" name="updated_at[max]" data-ashlar-date>
			</div>
		</fieldset>
	</div>
</th>

<!-- Toolbar: button, then its popover. One popover may hold several roots. -->
<button type="button" class="btn btn-outline" data-ashlar-popover-for="filter-docs-advanced">Advanced filters</button>
<div data-ashlar-popover id="filter-docs-advanced">
	<fieldset data-ashlar-filter="docs" data-ashlar-filter-range="number" data-ashlar-query="pages">
		<legend>Pages</legend>
		<div class="form-element"><label for="pages-min">Min</label><input type="number" id="pages-min" name="pages[min]" min="0"></div>
		<div class="form-element"><label for="pages-max">Max</label><input type="number" id="pages-max" name="pages[max]" min="0"></div>
	</fieldset>
	<!-- Size typed in MB, records hold bytes -->
	<fieldset data-ashlar-filter="docs" data-ashlar-filter-range="number" data-ashlar-filter-scale="1048576" data-ashlar-query="size">
		<legend>Size (MB)</legend>
		<div class="form-element"><label for="size-min">Min</label><input type="number" id="size-min" name="size_bytes[min]" data-ashlar-number data-ashlar-number-decimals="2"></div>
		<div class="form-element"><label for="size-max">Max</label><input type="number" id="size-max" name="size_bytes[max]" data-ashlar-number data-ashlar-number-decimals="2"></div>
	</fieldset>
</div>
```

- **Conversion:** a `date` range reads the typed bounds, swaps them when reversed, and sends seconds (`data-ashlar-filter-unit="s"`, default) or milliseconds (`ms`): the lower bound is the start of the first day and the upper bound is the end of the last day, in local time. A `number` range multiplies the typed value by `data-ashlar-filter-scale` (default `1`; `1048576` turns MB into bytes).
- **Swap:** when the lower bound is greater than the upper one, the bounds are swapped before conversion. The inputs keep what was typed.
- **State, URL and hash:** `data-ashlar-filter-values`, `data-ashlar-query` and `data-ashlar-hash` hold `min..max` in typed units (`2026-01-01..2026-01-31`, `..20`, `1.5..`). An empty `data-ashlar-query` uses the field name as the parameter name.
- **Events:** two `ashlar-filter:change` events per change, one per bound, with keys `field[min]` / `field[max]` and values in record units (`[]` removes that bound). A root that never held a bound emits nothing.

A checkbox filter on an array field of a data-store record matches any of its elements ("any of").

---

## ⚠️ Common Pitfalls

- **Driving State Programmatically Without Events:** Changing `input.checked = true` using JavaScript does not trigger browser `change` listeners. You must explicitly dispatch the event:
  ```javascript
  input.checked = true;
  input.dispatchEvent(new Event('change', { bubbles: true }));
  ```
- **Missing `id` on Persisted Filters:** The `data-ashlar-persist` storage key relies on the filter element's ID (e.g. `<nav id="my-filter" data-ashlar-persist>`), unless an explicit `data-ashlar-persist="key"` value is given. If neither exists, `persist` warns once and skips persistence for that element.
- **Using `data-ashlar-filter-col` for ashlar-table column filters:** The `data-ashlar-filter-col` attribute (0-based column index for plain table row filtering) is for standalone `filter` targeting a plain `<table>` — not for the `ashlar-table` component. For `ashlar-table`, use `data-ashlar-filter="<tableId>"` on the `<ul>` and `data-ashlar-table-filter-col="<fieldName>"` on the `<th>`.
- **Range filters on unsupported paths:** SSR `ashlar-table`, SSR `list` and plain DOM / plain-table targets ignore range keys and warn once in dev mode. Range filters need a data-store source.
- **Range inputs need a `name`:** `field[min]` / `field[max]`; without it the root has nothing to read.
- **Parseable numbers only:** use `type="number"` or `data-ashlar-number`. Plain `type="text"` with "1,5" is not parsed; once a bound was set, the state echo clears such unparseable text from the input.
- **One query name per range root:** give each range root its own `data-ashlar-query` / `data-ashlar-hash` value when several roots share a target.
- **Clear resets committed state only:** clear / clear-all resets committed range state, so text typed into an enhanced date input but never committed (no blur, no pick) is not a filter and is left as typed.
- **Popover not right after its trigger:** it still filters, but the trigger never shows the active look.
- **`data-ashlar-hash` on a number range:** it writes `location.hash` on every keystroke, because number ranges also filter on `input`, so each keystroke adds a history entry. Prefer `data-ashlar-query`, which uses `replaceState`.
