# Shared Query Architecture

How sorting, filtering and searching are owned in the data layer.

**The rule: the data source owns the query. Views render what it emits.**

A `data-store` is not a bag of records plus N private filters held by whoever
happens to be rendering it. It is a single observable record set — already
narrowed and ordered. Views do not query it; they render what it currently
emits, and they express *intent* to change it.

For the storage/transport/mapper split that this builds on, see
[Data Store & Coordinator Architecture](data-store-architecture.md).

---

## Why

Historically each view owned its own query. `ashlar-table` held private
`currentFilters` / `currentSearch` / `currentSort`, filtered in memory, and
pushed its private query out through `ashlar-table:request-data`. The coordinator
cached that query **per element**.

The consequence: two consumers of the same source are two independent queries.
A table and a chart over one store cannot agree on what "the current view of the
data" is, and a filter applied in the table is invisible to everything else.

---

## The shape

```mermaid
flowchart TD
    SEARCH["search<br/>data-ashlar-search=orders"]
    FILTER["filter<br/>data-ashlar-filter=orders"]
    SORT["sort<br/>data-ashlar-sort=orders"]
    COORD["data-coordinator<br/>fan-out"]
    STORE[("data-store id=orders<br/><b>query: filters, search, sort</b>")]
    TABLE["ashlar-table"]
    LIST["list"]
    CHART["chart"]

    SEARCH -->|"ashlar-search:change"| STORE
    FILTER -->|"ashlar-filter:change"| STORE
    SORT -->|"ashlar-sort:change"| STORE
    STORE -.->|"event bubbles"| COORD
    STORE -->|"query-changed"| COORD
    COORD -->|"set-data"| TABLE
    COORD -->|"set-data"| LIST
    COORD -->|"set-data"| CHART
```

Search, filter and sort address the **source**, not any single view. One change →
one `getAll` → every bound view refreshed.

---

## One filter click, end to end

```mermaid
sequenceDiagram
    participant F as filter
    participant S as data-store
    participant C as data-coordinator
    participant T as ashlar-table
    participant L as list

    F->>S: ashlar-filter:change {key, values, targetId}
    Note over S,C: event lands on the source and bubbles
    S->>S: merge into query
    S-->>C: ashlar-data-store:query-changed
    C->>S: getAll(query + per-view pagination)
    C->>T: ashlar-table:set-data
    C->>L: ashlar-list:set-data
    Note over T,L: both see the same set
```

`request-data` survives only for **initialization and paging**. Everything else
is push.

---

## Markup

```html
<section id="orders-module" data-ashlar-data-coordinator>
    <ul id="orders" data-ashlar-data-store hidden>…</ul>
    <table data-ashlar-table data-ashlar-table-source="orders">…</table>
</section>

<search aria-label="Search orders">
    <input type="search" placeholder="Search..." data-ashlar-search-for="orders">
    <button type="button" data-ashlar-search-clear aria-label="Clear search"><svg class="icon"><use href="#ashlar-icon-x"></use></svg></button>
</search>
<ul data-ashlar-filter="orders">…</ul>
<nav data-ashlar-sort="orders">
    <button type="button" data-ashlar-sort-field="total">Total</button>
</nav>
```

Reads address the **source** (`data-ashlar-table-source`, `data-ashlar-list-source`,
`data-ashlar-chart-source`, `data-ashlar-options`, `data-ashlar-stat`,
`data-ashlar-search-for`, `data-ashlar-filter`, `data-ashlar-sort`). Writes address the **coordinator**
(`ashlar-data-coordinator:request-*`, `data-ashlar-data-coordinator-scope`).

---

## What lives where

| Concern | Owner | Why |
|---|---|---|
| `filters`, `search` | source | Record scope is a property of the data, identical for every consumer. |
| `offset`, `limit`, `queryGen` | view | A windowed view holds the page positions in its own window cache (which owns `queryGen` and invalidation) and requests the pages it is missing. |
| `sort` | source | Windowed mode forces it: the window cache maps absolute positions to rows, so a single cache can encode only one ordering. A view sorting privately leaves those cached positions in place — `ensure()` finds nothing missing, returns without fetching, and the rows stay in the previous order. The only invalidation is a query change on the source (`cache.invalidate`). The control (a `<th>` button, a sidebar) dispatches intent via `ashlar-sort:change` and nothing more. |

`store.getAll(options)` stays a pure query engine — it does not read the stored
query. The store holds the query; the coordinator composes it with each view's
pagination and passes the result to `getAll`.

---

## Boundaries

- **SSR tables and lists are untouched.** SSR uses separate fields
  (`_searchTerm`, `_columnFilters`) and keeps filtering in memory. Nothing in
  this architecture applies to a table without a source binding.
- **`search` needs no code.** It already resolves its target with
  `getElementById` and dispatches a cancelable event *at* the target, carrying
  `targetId`. When the target is the source, the event lands there and bubbles
  to exactly one coordinator — routing comes from DOM containment.
- **`filter` needs no code.** It dispatches `ashlar-filter:change` at the target
  source, where it lands directly and bubbles to the owning coordinator — the
  same containment routing `search` relies on.
- **`sort` is new code.** It is a separate component, not an existing one rewritten. It draws its active state/indicator from the store's echo (`ashlar-data-store:query-changed`) rather than local state, meaning multiple sort controls targeting the same source will remain in sync.
- **`options` is exempt.** Option lists come from the domain (backend enum or
  lookup), never derived from the current record set — a dropdown must not shrink
  because a table is filtered.
- **Remote mode fans out per view.** When the coordinator falls back to a
  connector (store unavailable or not yet loaded), each bound view triggers its
  own connector request for an identical query. Correct, but N calls where 1
  would do.

