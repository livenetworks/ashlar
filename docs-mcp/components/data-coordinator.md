---
name: data-coordinator
classification: coordinator
status: stable
domain: frontend
summary: Orchestrates local IndexedDB cache sync with remote database drivers and queues.
source: components/data-coordinator/src/data-coordinator.js
tags: [data, synchronization, local-first]
---

# 🌐 data-coordinator

> **Classification:** ⚙️ Coordinator (Coordinator / Orchestrator)  
> Applied to a parent container (`<ul data-ashlar-data-coordinator hidden>`) enclosing a `data-ashlar-api-connector` and, optionally, a
> `data-ashlar-data-store`. With a store it catches store staleness and pagination requests to dispatch fetch events to the connector,
> populating the store with server responses (`request-populate`); on store data mutations it executes local queries. Without a store,
> views are served from the connector's answers alone. In both topologies it dispatches `set-data` events directly to bound view
> elements (`data-ashlar-table-source`, `data-ashlar-list-source`).

---

## 1. Core Behavior & Responsibility

- Serves as the central mediator of the Local-First data layer (offline-ready database synchronization).
- Orchestrates and binds child database/transport components within its DOM sub-graph (e.g. [`data-store`](./data-store.md), [`api-connector`](./api-connector.md) / [`couchdb-connector`](./couchdb-connector.md), [`api-queue`](./api-queue.md)).
- Intercepts native form submit actions globally on forms with a matching `data-ashlar-data-coordinator-scope` to route writes.
- Dispatches write operations in a **parallel fan-out** layout: triggers the local database mutation (when a store child exists) and the remote connector/queue upload (when one exists) simultaneously.
- Located in [`components/data-coordinator/src/data-coordinator.js`](../../components/data-coordinator/src/data-coordinator.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT store records in memory or IndexedDB** — delegated to [`data-store`](./data-store.md).
> - **Does NOT initiate fetch/XHR network requests** — delegated to remote connectors.
> - **Does NOT maintain the offline transaction log** — delegated to [`api-queue`](./api-queue.md).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<ul data-ashlar-data-coordinator id="users-coordinator" hidden>
    <!-- Local database storage (IndexedDB) -->
    <li data-ashlar-data-store id="users"></li>
    
    <!-- Remote connection endpoint (REST) -->
    <li data-ashlar-api-connector data-ashlar-api-connector-path="/api/users" id="users-connector"></li>
    
    <!-- Offline transaction queue -->
    <li data-ashlar-api-queue id="users-queue"></li>
</ul>
```

### Variant 1: Connection to View Components

View elements (e.g., [`ashlar-table`](./table.md), `list`, [`chart`](./chart.md)) can reside anywhere in the DOM. They communicate with the coordinator via bubbled document queries.

#### HTML Markup
```html
<!-- Logical data definition -->
<ul data-ashlar-data-coordinator hidden>
    <li data-ashlar-data-store id="users"></li>
    <li data-ashlar-api-connector data-ashlar-api-connector-path="/api/users"></li>
</ul>

<!-- UI View component consuming data -->
<div id="users-table" data-ashlar-table="users" data-ashlar-table-source="users">
    <table>
        <!-- Populated automatically -->
    </table>
</div>
```

### Variant 2: URL Query String Synchronization (`data-ashlar-query`)

Data-layer query controls ([`search`](./search.md), [`filter`](./filter.md), [`sort`](./sort.md)) target the store element by ID (`id="users"`). Adding `data-ashlar-query` synchronizes state directly to the browser's URL query string (`?search=term&status=active&sort=created_at.desc`) without needing a custom page coordinator.

```html
<!-- Search bar with URL sync -->
<search>
    <input type="search" placeholder="Search..." data-ashlar-search-for="users" data-ashlar-query="search">
</search>

<!-- Sortable table headers with URL sync -->
<th data-ashlar-table-col="name">
    Name
    <ul data-ashlar-sort="users" data-ashlar-sort-field="name" data-ashlar-query="sort">
        <li><button type="button" data-ashlar-sort-dir="asc">Asc</button></li>
        <li><button type="button" data-ashlar-sort-dir="desc">Desc</button></li>
    </ul>
</th>

<!-- Filter popover with URL sync -->
<div data-ashlar-popover id="status-popover">
    <ul data-ashlar-filter="users" data-ashlar-query="status">
        <li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="active"> Active</label></li>
        <li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="pending"> Pending</label></li>
    </ul>
</div>
```

When users type, filter, or sort, `search`/`filter`/`sort` update the URL parameters via `history.replaceState` and dispatch bubbled CustomEvents. The coordinator intercepts them on `self.dom`, updates its internal query state (`data-ashlar-data-coordinator-search`, `-filters`, `-sort-field`), and triggers a re-query through the connector. On page load / bookmark visits, the controls automatically read the query string during boot (`queueBoot`) and seed the coordinator.

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-data-coordinator` | Wrapper | `String` | the store child's `id` | Activates the coordinator. Its value is the coordinator's **name** — the address every view and query control binds to; without a value, the store child's `id` is used, and with no store child it owns no view. |
| `data-ashlar-data-coordinator-mapper` | Wrapper | `String` | — | Optional custom data mapper function key name. |
| `data-ashlar-data-coordinator-scope` | `<form>` | `String` | — | Opts an external form into this coordinator's write intake loop. |
| `data-ashlar-data-coordinator-stale` | Wrapper | `Number` | `300` | Stale cache window in seconds. `0` = always stale; `-1` / `never` = never stale. Falls back to `data-ashlar-data-store-stale`. |
| `data-ashlar-data-coordinator-no-autosync` | Wrapper | Flag | — | Disables automatic sync on visibility or online recovery events. |
| `data-ashlar-data-coordinator-search` | Wrapper | `String` | — | Current search term. Read live; author-seedable. |
| `data-ashlar-data-coordinator-filters` | Wrapper | `String` (URL query) | — | Active filters as a URL query string, parsed with `URLSearchParams`. A multi-value filter is a **repeated key**: `status=open&status=pending&type=invoice`. |
| `data-ashlar-data-coordinator-sort-field` | Wrapper | `String` | — | Field the result set is sorted by. Meaningful only with `-sort-direction`. |
| `data-ashlar-data-coordinator-sort-direction` | Wrapper | `asc` \| `desc` | — | Sort direction. Both sort attributes are removed together when sorting is cleared. |
| `data-ashlar-table-source` | `[data-ashlar-table]` | `String` (Coordinator name) | — | Binds a table to this coordinator; receives `ashlar-table:set-data`. |
| `data-ashlar-list-source` | `[data-ashlar-list]` | `String` (Coordinator name) | — | Binds a list to this coordinator; receives `ashlar-list:set-data`. |
| `data-ashlar-chart-source` | `[data-ashlar-chart]` | `String` (Coordinator name) | — | Binds a chart to this coordinator; receives `ashlar-chart:set-data`. |
| `data-ashlar-options` | `<select>` | `String` (Coordinator name) | — | Populated with records via `ashlar-options:set-data`. |
| `data-ashlar-stat` | Inline Element | `String` (Coordinator name) | — | Receives record count via `ashlar-stat:set-count`. |

> **The query is the coordinator's state, not the cache's.** The coordinator is the only
> participant guaranteed to be present in its layer; the cache, the transport and the queue
> are optional. The four query attributes therefore live on the coordinator's own host and
> are read live at the moment of use. The serialisation is the one a browser produces by
> itself: without JavaScript a form does a `GET` and lays the values out in a URL query
> string, so the attribute carries exactly that and JS only forwards it. Sort is two axes
> rather than the connector's `sort_field` / `sort_dir`, because those names are transport
> configuration (overridable per connector via `paramKeys`) and do not belong here.
>
> **`*-source` names the coordinator, not the store.** A view binds to the coordinator's
> name and never has to know whether a cache exists behind it — swapping to a
> transport-only topology changes no view attribute.

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarDataCoordinator.refreshMapper` | `()` | `void` | Dynamically updates the configuration of the registered mapper. |
| `element.ashlarDataCoordinator.destroy` | `()` | `void` | Restores bindings and unbinds child listeners. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-data-coordinator:request-create` | Listens | No | Intake event to create a record via fan-out. | `{ data: Object }` |
| `ashlar-data-coordinator:request-update` | Listens | No | Intake event to update a record via fan-out. | `{ id: ID, data: Object, expected_version?: String }` |
| `ashlar-data-coordinator:request-delete` | Listens | No | Intake event to delete a record. | `{ id: ID }` |
| `ashlar-data-coordinator:request-bulk-delete` | Listens | No | Intake event to delete multiple records. | `{ ids: Array }` |
| `ashlar-data-store:initialized` | Listens | No | Triggers sync if cache is empty or stale. | `{ target: HTMLElement }` |
| `ashlar-data-store:request-remote-sync` | Listens | No | Requests remote delta synchronization. | `{ since: String }` |
| `ashlar-api-queue:send` | Listens | No | Processes outbound offline queue writes. | `{ entryId: ID, op: String, payload: Object }` |
| `ashlar-table:request-data` | Listens | No | Query from a table to fetch items. | `{ target: HTMLElement }` |
| `ashlar-search:change` | Listens | No | The user changed the search term. The handler writes `data-ashlar-data-coordinator-search` and nothing else; the re-query is a declared reaction to that attribute. | `{ term: String, tokens: Array, targetId: String, fields: Array }` |
| `ashlar-filter:change` | Listens | No | The user changed one filter. Carries **one key** per control; merged into `data-ashlar-data-coordinator-filters`. An empty `values` array removes that key. | `{ key: String, values: Array, targetId: String }` |
| `ashlar-sort:change` | Listens | No | The user changed the sort. Writes `-sort-field` + `-sort-direction`. `direction: 'none'`, or a `null` `field` (column-index sort), is treated as "no sort" and removes both. | `{ field: String\|null, column: Number\|null, direction: 'asc'\|'desc'\|'none', targetId: String }` |
| `ashlar-api-queue:request-enqueue` | Emits | No | Enqueues a transaction if offline. | `{ chainKey: String, op: String, payload: Object }` |
| `ashlar-api-queue:ack` / `nack` | Emits | No | Confirms or rejects a queue message. | `{ entryId: ID, reason?: String }` |
| `ashlar-toast:enqueue` | Emits | No | Dispatched to `window` for success/error alerts. | `{ message: String, type: String }` |
| `ashlar-data-coordinator:error` | Emits | No | A reconciliation step or a view query failed. | `{ operation: String, error, meta: Object\|null }` \| `{ operation: 'query', kind: String, store: String, target: HTMLElement, error }` |

**View-Binder Contract**

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-list:request-data` | Listens | No | Query from a list to fetch items (same handling as `ashlar-table:request-data`). | `{ target: HTMLElement, sort, filters, search }` |
| `ashlar-chart:request-data` | Listens | No | Query from a chart to fetch an ordered dataset. | `{ target: HTMLElement, sort, filters, search }` |
| `ashlar-options:request-data` | Listens | No | Query from an `<select>`/options binder to fetch all records. | `{ target: HTMLElement }` |
| `ashlar-stat:request-count` | Listens | No | Query from a stat/counter binder to fetch a record count. | `{ target: HTMLElement, filters?: Object }` |
| `ashlar-{kind}:set-data` | Emits | No | Pattern row — `{kind}` is `table`, `list`, or `chart`, matching the requesting view's own namespace. Delivers the resolved query result: from the store when it can serve the read, otherwise the connector's `:fetched` answer. | `{ data: Array, total: Number, filtered: Number, offset?: Number, queryGen?: Number }` |
| `ashlar-{kind}:set-loading` | Emits | No | Pattern row — `{kind}` is `table`, `list`, or `chart`. Dispatched instead of `set-data` while the store hasn't finished loading yet. | `{ loading: Boolean }` |
| `ashlar-{kind}:page-failed` | Emits | No | Pattern row — `{kind}` is `table` or `list`. Dispatched to the requesting view when a connector `:error` arrives for a view query whose `meta` carries `offset` (a windowed page), so the view can release that offset for a later request. There is no automatic retry. | `{ offset: Number }` |
| `ashlar-{kind}:request-revalidate` | Emits | No | Pattern row — `{kind}` is `table` or `list`. Sent to a windowed view on a store change in place of `set-data`: the view refreshes through its own window cache rather than being served store rows. | *(no payload)* |
| `ashlar-{kind}:request-invalidate` | Emits | No | Pattern row — `{kind}` is `table` or `list`. Sent to a windowed view when the coordinator's query changes: the view drops its window and restarts from page 0. | *(no payload)* |
| `ashlar-options:set-data` | Emits | No | Delivers all records to a bound options binder. | `{ data: Array }` |
| `ashlar-stat:set-count` | Emits | No | Delivers the resolved count to a bound stat binder. | `{ count: Number }` |
| `ashlar-data-store:ready` / `:loaded` / `:created` / `:updated` / `:deleted` | Listens | No | Store change notifications — `ready` refreshes all bound views at once, while `created` / `updated` / `deleted` are delivered once per block of writes: the first event waits for `store.settled`, then one refresh covers all writes queued up to then. Non-windowed views are re-queried and re-served using their last cached query; windowed views (carrying `data-ashlar-table-window` / `data-ashlar-list-window`) instead receive `ashlar-{kind}:request-revalidate` and refresh through their own window cache. | *(handler-internal; no detail consumed)* |
| `ashlar-data-store:synced` | Listens | No | Same re-serve as above, but only when `detail.changed` is true. | `{ changed: Boolean }` |

**Write-Pipeline / Infrastructure Wiring**

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-data-store:request-create` / `:request-update` / `:request-delete` / `:request-bulk-delete` | Emits | No | Dispatched to the store child as the local-write half of the parallel fan-out. | `{ tempId?, id?, ids?, data? }` (shape per op) |
| `ashlar-data-store:request-force-sync` / `:request-apply-sync` / `:request-apply-query` | Emits | No | CQS commands dispatched to the store child to request a remote sync or commit fetched sync/query payloads. | `{ records?, deletedIds?, syncedAt?, meta?, respondWith? }` |
| `ashlar-api-connector:request-create` / `:request-update` / `:request-delete` / `:request-bulk-delete` | Emits | No | Dispatched to the connector child — direct path (no queue) or the queued-transport path via `ashlar-api-queue:send`. | `{ data?, id?, ids?, url?, meta: Object }` |
| `ashlar-api-connector:request-sync` | Emits | No | Dispatched to the connector on `ashlar-data-store:request-remote-sync`, to trigger the delta fetch. | `{ since: String, meta: Object }` |
| `ashlar-data-store:request-sync-failed` | Emits | No | Dispatched to the store when the connector's sync fails. | `{ error: String, status: Number }` |
| `ashlar-api-queue:request-remap` | Emits | No | Re-keys a queued chain from a temp ID to the server-issued ID once a create resolves. | `{ oldKey: String, newId: ID }` |
| `ashlar-api-queue:resolve-create` | Emits | No | A queued create was confirmed by the server — the queue deletes the entry and remaps its siblings in one transaction. | `{ entryId: ID, oldKey: String, newId: ID }` |
| `ashlar-data-store:mutation-error` | Listens | No | Rejects the pending store-mutation receipt matched by `requestId`. | `{ store: String, action: String, requestId: String, error: Error }` |
| `ashlar-api-queue:failed` | Listens | No | Terminal retry-exhaustion notification from the queue — emits `ashlar-data-coordinator:error` with `operation: 'queue-failed'`. | `{ entryId: ID, chainKey: String, attempts: Number }` |
| `ashlar-api-connector:fetched` / `:created` / `:updated` / `:deleted` / `:bulk-deleted` / `:error` | Listens | No | Connector response handling (also namespaced under `ashlar-couchdb-connector:...` and `ashlar-websocket-connector:...` — generalized across concrete connector implementations). Reconciles the store, fires toasts, and drives queue ack/nack. A socket beside a REST connector delivers its pushes here as `:fetched`. With no store child, a view query's `:fetched` answer is delivered straight to the requesting view and `:created` / `:updated` / `:deleted` / `:bulk-deleted` confirmations re-serve all bound views. An `:error` whose `meta` carries `kind` and `offset` is additionally reported to that view as `ashlar-{kind}:page-failed`. | *(shape per response — see [`api-connector.md`](./api-connector.md) Events API)* |
| `ashlar-websocket-connector:connected` | Listens | No | Catch-up after a (re)opened socket: dispatches `ashlar-data-store:request-force-sync`, a delta since `lastSyncedAt` over the request connector. | `{ url: String }` |

**Read routing**

A query is answered once: by the store when it holds records that can answer it and has not declined local queries (`data-ashlar-data-store-no-local-query`), otherwise by the connector. **Absence of a participant is a topology, not an error.**

**Without a store.** The coordinator serves reads from the connector alone: `set-loading true`, `request-query`, then the ingress-mapped `:fetched` answer delivered as `set-loading false` + `set-data` (options: `ashlar-options:set-data`; stat: `ashlar-stat:set-count`). Writes dispatch the remote request only, and a connector confirmation re-serves the bound views. A store whose IndexedDB initialization failed is treated the same way.

---

## 4. CSS Styling & Behavioral Concept

- **Headless Component:** The coordinator is a logical orchestrator with the `hidden` attribute in DOM and has no visual styling or styles sheet associated.
- **Form Submit Integration:**
  Listens to the native `submit` event on `document` (bubble phase):
  1. Checks if `e.defaultPrevented` is true (e.g. blocked by `validate` invalid checks).
  2. Resolves `data-ashlar-data-coordinator-scope` matching its namespace, or matches descendants.
  3. Identifies effective method (e.g., hidden `_method` or form method POST/PUT/PATCH).
  4. Serializes form data via `serializeForm(form)` and routes payload through the parallel write pipeline.
- **Error Taxonomy & Conflict Policy:**
  - `401` / `419` Auth -> Pauses the queue, triggers auth required toast.
  - `409` Conflict (Update) -> Server-wins rule: replaces local cache entry with `remote` document data from response.
  - Non-queued Connector Errors (`!meta.queued`) -> Automatic optimistic rollback: `update` restores `meta.snapshot` via `ashlar-data-store:request-update`, `create` deletes the optimistic `tempId` via `ashlar-data-store:request-delete`, and `delete` restores `meta.snapshot` via `ashlar-data-store:request-create`.
  - Deterministic `4xx` (Queued) -> Drop mutation (rejected): create error deletes the optimistic temp record.
  - Transient network errors -> Outbox queue retries.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard
- The coordinator does not render any interactive surface. Data display accessibility is managed by consuming view modules (e.g. `ashlar-table`).

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Co-locating children outside sub-graph:** The coordinator searches its immediate DOM tree children for stores, queues, and connectors. Do not place these nodes outside the coordinator wrapper.
> 2. **Evaluation of script mappers:** Script-based inline mappers `<script data-ashlar-mapper>` are deprecated due to XSS vulnerability. Always register custom mappers securely via `window.Ashlar.registerDataMapper(...)`.
> 3. **Computed fields without a store:** Presenters (`setPresenters`) live in `data-store`. A coordinator with no store child delivers records through `mapper.ingress` only, so a computed display field a template needs must come from the mapper.

---

## 6. Flow Diagram & Lifecycle

### A. View Query & Remote Sync Cycle (Read Flow)

```mermaid
sequenceDiagram
    participant Table as ashlar-table
    participant Store as data-store
    participant Coord as data-coordinator
    participant Conn as api-connector
    participant API as Backend PHP API

    Note over Table, API: Single Source of Truth: Table binds strictly to data-store
    Table->>Store: Query request (data-ashlar-table-source="name")
    Store->>Coord: Event: ashlar-data-store:request-remote-sync
    Coord->>Conn: Event: ashlar-api-connector:request-query
    Conn->>API: window.fetch(url) (Network Tab)
    API-->>Conn: HTTP 200 OK (JSON Data)
    Conn-->>Coord: Event: ashlar-api-connector:fetched
    Coord->>Store: store.applySync(normalizedData) (Single Source of Truth)
    Store-->>Table: Event: ashlar-table:set-data (Delivered directly from Store)
```

Without a store child, the **Store** participant drops out: **Coord** delivers the connector's answer straight to the table.

### B. Form Write Intake & Parallel Fan-Out Cycle (Write Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Dev as HTML / UI
    participant Form as form (scoped)
    participant Coord as data-coordinator
    participant Store as data-store (IndexedDB)
    participant Conn as api-connector (HTTP)

    Note over Dev, Conn: Form Write Intake → Parallel Fan-Out
    Dev->>Form: submit (data-ashlar-data-coordinator-scope, method POST)
    Form-->>Coord: native submit bubbles (unclaimed by form gate)
    Coord->>Coord: preventDefault() — claim
    Coord->>Coord: serializeForm() + resolveFormMethod()
    par Local Write (instant, optimistic)
        Coord->>Store: Event: ashlar-data-store:request-create { tempId, data }
        Store->>Store: IndexedDB put (no pending marker — _temp_ prefix is the only marker)
    and Remote Request (parallel, async)
        Coord->>Conn: Event: ashlar-api-connector:request-create { data: egressData, url: action, meta }
    end
    alt HTTP 200/201 OK
        Conn-->>Coord: Event: ashlar-api-connector:created { record, message, meta }
        Coord->>Store: Event: ashlar-data-store:request-update { id: meta.tempId, data: record } (id-swap reconciliation)
        Coord->>Coord: _toastFromMessage(message) → window "ashlar-toast:enqueue"
    else HTTP Error / Offline
        Conn-->>Coord: Event: ashlar-api-connector:error { status, meta }
        Coord->>Coord: classify error (auth/transient/deterministic) → action & toast
    end
```

---

## 7. Related Components

- [`data-store.md`](./data-store.md) — The local cache storage.
- [`api-queue.md`](./api-queue.md) — Manages the offline mutation queue.
- [`api-connector.md`](./api-connector.md) — Executes standard RESTful endpoints requests.
- [`couchdb-connector.md`](./couchdb-connector.md) — Alternative CouchDB-specific connection driver.
- [`websocket-connector.md`](./websocket-connector.md) — Push transport; beside a REST connector it only delivers live changes, alone it takes every request.
- [`table.md`](./table.md) — Consumes data queries provided by this coordinator.
