---
name: data-table-sync
classification: pattern
status: stable
domain: frontend
summary: Full synchronized data table architecture integrating ashlar-table sliding-window virtualization, client-side sort, filter, search, data-store sync, and coordinator fan-out.
source: demo/admin/table-api.html
tags: [patterns, table, data-store, coordinator, search, sort, filter]
---

# 🔄 data-table-sync

---

## 1. Problem & Context

High-performance enterprise applications require data tables that deliver dynamic client-side filtering, sorting, searching, and background synchronization for large datasets without full page reloads.

The `data-table-sync` pattern coordinates:
- **`ashlar-table`:** View presenter managing virtualized sliding-window row rendering via templates. Row selection is the opt-in [`table-select`](../components/table-select.md) sub-component.
- **`data-store`:** IndexedDB / in-memory store maintaining local state and delta synchronization.
- **`ashlar-table-coordinator` / `data-coordinator`:** Mediator bridging search inputs, filter panels, and sort buttons to table and remote API fetches.

---

## 2. Complete HTML Markup

### Base HTML Markup

```html
<section id="users-panel" 
         data-ashlar-table-coordinator="users"
         data-ashlar-data-coordinator="users">

    <!-- Table Toolbar: Search, Filters, Stats -->
    <header class="table-toolbar">
        <search>
            <input type="search"
                   data-ashlar-search-for="users-table"
                   placeholder="Search users..."
                   aria-label="Search users">
        </search>
        
        <div class="filter-controls">
            <select data-ashlar-filter="users-table">
                <option value="">All Roles</option>
                <option value="admin">Administrator</option>
                <option value="editor">Editor</option>
            </select>
        </div>

        <div class="stats">
            <span>Total: <strong data-ashlar-stat="users">0</strong></span>
        </div>
    </header>

    <!-- Enhanced Table Container -->
    <div data-ashlar-table="users" id="users-table">
        <table>
            <thead>
                <tr>
                    <th data-ashlar-table-col="name">
                        <span>Name</span>
                        <ul data-ashlar-sort="users-table" data-ashlar-sort-field="name" data-ashlar-sort-state="none">
                            <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending">&uarr;</button></li>
                            <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending">&darr;</button></li>
                            <li><button type="button" data-ashlar-sort-dir="none" aria-label="Clear sort">&times;</button></li>
                        </ul>
                    </th>
                    <th data-ashlar-table-col="role">Role</th>
                    <th data-ashlar-table-col="status">Status</th>
                </tr>
            </thead>
            <tbody data-ashlar-table-body>
            </tbody>
        </table>

        <!-- Row Template -->
        <template data-ashlar-template="users-row">
            <tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
                <td>{{ name }}</td>
                <td>{{ role }}</td>
                <td><span class="badge {{ status_class }}">{{ status }}</span></td>
            </tr>
        </template>
    </div>
</section>
```

---

## 3. Included Components

| Component | Role in the Pattern |
|---|---|
| [`ashlar-table`](../components/table.md) | Manages table DOM, virtualized rows, and column sorting state |
| [`ashlar-table-coordinator`](../components/table-coordinator.md) | Connects search, filter, and sort UI triggers to table events |
| [`data-store`](../components/data-store.md) | Manages local IndexedDB record caching and queries |
| [`search`](../components/search.md) | Real-time search query input throttling and dispatching |
| [`filter`](../components/filter.md) | Multi-field criteria filter state emitter |
| [`sort`](../components/sort.md) | Tri-state ascending / descending / none sort trigger host |

---

## 4. Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Search as search (Input)
    participant Coord as ashlar-table-coordinator
    participant Table as ashlar-table (DOM)

    User->>Search: Types search query
    Search->>Search: setAttribute('data-ashlar-search', val)
    Search-->>Coord: ashlar-search:change { query }
    Coord-->>Table: ashlar-table:search { query }
    Table->>Table: Filter visible DOM rows
    Table-->>Coord: ashlar-table:set-search { count }
```

---

## 5. Common Pitfalls

> [!CAUTION]
> 1. **Coordinators Dispatch Events:** Coordinators must always dispatch CustomEvents (`ashlar-table:search`, `ashlar-table:filter`) rather than calling prototype methods directly.
> 2. **Sort Triggers:** Column sorting triggers belong inside `<ul data-ashlar-sort>` within the `<th>`. `ashlar-table` does not render sort buttons on its own.

---

## 6. Related Patterns & Components

- [`modal-crud`](./modal-crud.md) — Create/Edit modal integration with table rows.
- [`ashlar-table`](../components/table.md) — Table component API reference.
- [`ashlar-table-coordinator`](../components/table-coordinator.md) — Table coordinator API.
