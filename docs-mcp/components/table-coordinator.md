---
name: table-coordinator
classification: coordinator
status: stable
domain: frontend
summary: A wrapper coordinator component that encapsulates and coordinates child search, filter popovers, and table primitives on the page without requiring named scopes or explicit target IDs.
source: components/table-coordinator/src/table-coordinator.js
tags: [table, coordinator, search, filter, keyboard-shortcuts]
---

# 🧭 ashlar-table-coordinator

> **Classification:** 🟡 Coordinator Component  
> Applied to a wrapper element (`<div data-ashlar-table-coordinator>`) enclosing a table, search controls, and filter popovers. It listens for `ashlar-filter:change` within its host to resync the plain-table empty state, intercepts `click` on `[data-ashlar-table-clear]` to reset search inputs and uncheck filter checkboxes, and captures page `'/'` `keydown` to focus the search input. It acts strictly as a Layer 2 mediator, never rendering table rows or holding query caches.

---

## 1. Core Behavior & Responsibility

The `ashlar-table-coordinator` component is a Layer 2 mediator attached to a wrapper container (`<div data-ashlar-table-coordinator>`). It encapsulates and coordinates its child [`search`](./search.md), [`filter`](./filter.md), clear buttons, and target [`ashlar-table`](./table.md) primitives without requiring named scopes or explicit target IDs.

The JavaScript source is located at [ashlar-table-coordinator.js](../../components/table-coordinator/src/table-coordinator.js).

Key responsibilities include:
- **Child Component Coordination:** Coordinating child search inputs, filter popovers, and table primitives enclosed within the wrapper container.
- **Multiple Coordinators Per Page:** Allowing multiple `data-ashlar-table-coordinator` wrappers to coexist independently on the exact same page without ID collisions or cross-table interference.
- **Empty-state resync:** Catches `ashlar-filter:change` in the wrapper and resyncs the plain-table empty state; the funnel's active look is CSS (§4).
- **Clear Actions Handler:** Intercepting clicks on `[data-ashlar-table-clear]` and `[data-ashlar-table-clear-all]` inside the wrapper, symmetrically resetting linked search inputs and `data-ashlar-search` state host attributes, checking filter reset checkboxes, removing `data-ashlar-filter-values` from range roots, and dispatching `ashlar-table:request-clear-filters` to an SSR table.
- **Keyboard Shortcut:** Capturing keydown `'/'` to focus the search input inside the active wrapper container (safely ignored when focus is inside an `<input>`, `<textarea>`, or `contenteditable` surface like `editor`).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Internal Table Rendering:** It does not render table rows or calculate virtual scrolling (handled entirely by [`ashlar-table`](./table.md)).
> - **Backend Data Fetching:** It does not initiate HTTP requests directly (table data queries route through `ashlar-table` and [`data-coordinator`](./data-coordinator.md)).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Wrapper Coordinator Pattern)

Below is the canonical production pattern where `data-ashlar-table-coordinator` wraps the search bar, table primitive, and filter popovers as a single cohesive unit. The wrapper may equally be an outer element enclosing the card and its popovers rather than the card itself — the contract requires only that the table, its filter popovers, and its clear buttons are descendants of the coordinator host, not any specific shape of container.

```html
<!-- Table Coordinator Wrapper -->
<section class="section-card" data-ashlar-table-coordinator>

    <!-- Header Toolbar with Search & Reset -->
    <header class="page-header">
        <search aria-label="Search employees">
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
            <input type="search" placeholder="Search employees... (Press '/')" data-ashlar-search-for="employee-table">
            <button type="button" data-ashlar-search-clear aria-label="Clear search">
                <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
            </button>
        </search>
        <button type="button" class="btn" data-ashlar-table-clear>
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter-off"></use></svg>
            <span>Reset Filters</span>
        </button>
    </header>

    <!-- Table Primitive -->
    <div data-ashlar-table id="employee-table">
        <!-- Empty State Template -->
        <template data-ashlar-table-empty>
            <article class="ashlar-table__empty-state">
                <svg class="ashlar-icon ashlar-icon--xl" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
                <h3>No employees found</h3>
                <p>Try adjusting your search terms or filters.</p>
                <button type="button" class="btn" data-ashlar-table-clear>Clear all</button>
            </article>
        </template>

        <!-- Table Element -->
        <table>
            <thead>
                <tr>
                    <th>
                        <span>Name</span>
                        <ul data-ashlar-sort="employee-table" data-ashlar-sort-state="none">
                            <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
                            <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
                            <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
                        </ul>
                    </th>
                    <th data-ashlar-table-filter-col="dept">
                        <span>Department</span>
                        <ul data-ashlar-sort="employee-table" data-ashlar-sort-state="none">
                            <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
                            <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
                            <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
                        </ul>
                        <button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="filter-dept-popover" aria-label="Filter department">
                            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
                        </button>
                        <div data-ashlar-popover id="filter-dept-popover">
                            <ul data-ashlar-filter="employee-table">
                                <li><label><input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-reset checked> All Departments</label></li>
                                <li><label><input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="Design"> Design</label></li>
                                <li><label><input type="checkbox" data-ashlar-filter-key="dept" data-ashlar-filter-value="Engineering"> Engineering</label></li>
                            </ul>
                        </div>
                    </th>
                    <th data-ashlar-table-filter-col="status">
                        <span>Status</span>
                        <button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="filter-status-popover" aria-label="Filter status">
                            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
                        </button>
                        <div data-ashlar-popover id="filter-status-popover">
                            <ul data-ashlar-filter="employee-table">
                                <li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-reset checked> All Statuses</label></li>
                                <li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="Active"> Active</label></li>
                                <li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="On Leave"> On Leave</label></li>
                            </ul>
                        </div>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td data-ashlar-label="Name">Ana Petrova</td>
                    <td data-ashlar-label="Department">Engineering</td>
                    <td data-ashlar-label="Status"><span class="badge success">Active</span></td>
                </tr>
                <tr>
                    <td data-ashlar-label="Name">Marko Nikolov</td>
                    <td data-ashlar-label="Department">Design</td>
                    <td data-ashlar-label="Status"><span class="badge warning">On Leave</span></td>
                </tr>
            </tbody>
        </table>
    </div>

</section>
```

### Variant 1: Multiple Table Coordinators on One Page

Multiple `data-ashlar-table-coordinator` wrappers can safely exist on the same page. Each wrapper isolates its child search and filters from other tables:

```html
<!-- Table 1 Coordinator: Active Employees -->
<section class="section-card" data-ashlar-table-coordinator>
    <header class="page-header">
        <h2>Active Employees</h2>
        <search aria-label="Search active employees">
            <input type="search" placeholder="Search active..." data-ashlar-search-for="active-employees-table">
        </search>
    </header>
    <div data-ashlar-table id="active-employees-table">
        <!-- Table 1 content -->
    </div>
</section>

<!-- Table 2 Coordinator: Archived Records -->
<section class="section-card" data-ashlar-table-coordinator>
    <header class="page-header">
        <button type="button" class="btn btn-outline" data-ashlar-table-clear>Reset Filters</button>
    </header>

    <!-- Table Component -->
    <table id="my-table" data-ashlar-table="items" data-ashlar-search="">
        <thead>
            <tr>
                <th data-ashlar-table-filter-col="category">
                    Category
                    <button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="filter-cat" aria-label="Filter category">
                        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
                    </button>
                    <div data-ashlar-popover id="filter-cat">
                        <ul data-ashlar-filter="my-table">
                            <li><label><input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-reset checked> All</label></li>
                            <li><label><input type="checkbox" data-ashlar-filter-key="category" data-ashlar-filter-value="engineering"> Engineering</label></li>
                        </ul>
                    </div>
                </th>
            </tr>
        </thead>
        <tbody>
            <tr data-category="engineering"><td>Engineering</td></tr>
        </tbody>
    </table>
</section>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-table-coordinator` | Wrapper | Flag | Required | Declares the wrapper container that coordinates child search, filter, and table elements. |
| `data-ashlar-search-for` | Input / Host | Table / Target ID | Required | Targets the element (by its `id`) whose items the search filters. |
| `data-ashlar-filter` | `<ul>` / Form | Table / Target ID | Required | Filter popover/form coordinated by the parent wrapper. |
| `data-ashlar-table-clear` | Button | Flag | — | Button trigger that resets search and filters for the child table inside the wrapper. |
| `data-ashlar-table-clear-all` | Button | Flag | — | Button trigger that resets search and filters globally across all tables. |
| `data-ashlar-table-filter-col` | `<th>` | Key String | Required | Maps a `<th>` to a filter key. Read by `ashlar-table` (SSR column filters) and by the filter's plain-table path, not by this coordinator. |
| `data-ashlar-table-col-filter` | Button | Flag | — | Funnel button inside `<th>`; its popover follows it immediately; active look is CSS (§4). |
| `data-ashlar-filter-key` | Checkbox | Key String | Required | Specifies the filter field key for checkbox inputs inside `[data-ashlar-filter]`. |
| `data-ashlar-filter-value` | Checkbox | Value String | Required | Specifies the filter field value matched against table dataset rows. |
| `data-ashlar-filter-reset` | Checkbox | Flag | — | Checkbox marked `checked` when all filter options for a column are cleared. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-filter:change` | Listens | No | Caught inside the wrapper to resync the plain-table empty state. | `{ key: String, values: Array, targetId: String }` |
| `click` | Listens | No | Caught on `[data-ashlar-table-clear]` / `[data-ashlar-table-clear-all]` inside wrapper. | Native MouseEvent |
| `keydown` | Listens | No | Caught on `document` to focus search inside active wrapper on `'/'`. | Native KeyboardEvent |
| `ashlar-table:request-clear-filters` | Emits | No | Dispatched to child SSR `[data-ashlar-table]` element on clear button click. | `{ table: String }` |

---

## 4. CSS Styling & Behavioral Concept

The `ashlar-table-coordinator` component is completely unstyled and contains no layout CSS. The funnel's active look is pure CSS: `[data-ashlar-table-col-filter]:has(+ [data-ashlar-popover] [data-ashlar-filter-values])`, applied by `@mixin table-filter` → `table-filter-active`. Author the filter popover immediately after the funnel button, inside the `<th>`. The coordinator writes no indicator.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Search Shortcut:** Pressing `/` anywhere on the page automatically moves focus to `[data-ashlar-search-for]` inputs inside the active wrapper container. It is automatically ignored when the active element is an input, textarea, or `isContentEditable` element (e.g. `editor`).
- **Icon Labels:** Filter and sort buttons in `<th>` carry explicit `aria-label` attributes.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Omitting Wrapper Container:** Always place `data-ashlar-table-coordinator` on the parent container wrapping your `data-ashlar-table` and `data-ashlar-filter` popovers so clear actions are coordinated automatically without ID conflicts.
> 2. **Missing `ul/li` Wrap:** Filter options inside popovers MUST be wrapped in `<ul>/<li>` containers according to project DOM rules (`<ul data-ashlar-filter><li><label><input type="checkbox"...></label></li></ul>`).
> 3. **Popover Placement:** A popover that does not follow the funnel button immediately never makes the funnel show the active look.
> 4. **`/` Shortcut Order:** Author the toolbar search before the table: a column filter popover's option search sits inside the `<th>`, so it would otherwise be the first match.
> 5. **Clear Button Composition:** For detached or data-driven layouts, reset buttons can compose both table and search clear triggers: `<button type="button" data-ashlar-table-clear data-ashlar-search-clear-for="storeId">Reset All</button>`.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FilterPopover as Child Filter Popover [data-ashlar-filter]
    participant Coord as ashlar-table-coordinator [data-ashlar-table-coordinator]
    participant Table as Child Table / Store

    User->>FilterPopover: Select Checkbox
    FilterPopover->>Coord: Emit ashlar-filter:change { key, values, targetId }
    Coord->>Coord: Resync plain-table empty state
    FilterPopover->>Table: dispatchCancelable ashlar-filter:change { key, values, targetId }
    Table->>Table: Re-filter dataset & re-render view
```

---

## 7. Related Components

- [`ashlar-table`](./table.md) — Table primitive receiving search and filter events.
- [`search`](./search.md) — Search bar input.
- [`filter`](./filter.md) — Column filter popover component.
- [`popover`](./popover.md) — Floating popover container holding filter lists.
- [`data-coordinator`](./data-coordinator.md) — Data store & form write coordinator.
