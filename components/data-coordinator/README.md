# `data-ashlar-data-coordinator`

> Applied to a parent container (`<ul data-ashlar-data-coordinator hidden>`) enclosing a `data-ashlar-api-connector` and, optionally, a
> `data-ashlar-data-store`. With a store it catches store staleness and pagination requests to dispatch fetch events to the connector,
> populating the store with server responses (`request-populate`); on store data mutations it executes local queries. Without a store,
> views are served from the connector's answers alone. In both topologies it dispatches `set-data` events directly to bound view
> elements (`data-ashlar-table-source`, `data-ashlar-list-source`).

---

## Declarative View Binding

Add these attributes to view elements to bind them to this coordinator. No app JS needed.

| Attribute | Applied To | Description |
|---|---|---|
| `data-ashlar-table-source="<name>"` | `[data-ashlar-table]` | Binds a table — receives `ashlar-table:set-data` automatically. |
| `data-ashlar-list-source="<name>"` | `[data-ashlar-list]` | Binds a list — receives `ashlar-list:set-data` automatically. |
| `data-ashlar-chart-source="<name>"` | `[data-ashlar-chart]` | Binds a chart; receives `ashlar-chart:set-data` automatically. |
| `data-ashlar-options="<name>"` | `<select>` | Populated by `options` via `ashlar-options:set-data`. |
| `data-ashlar-stat="<name>"` | Inline element | Receives count via `ashlar-stat:set-count`. |

`<name>` = the coordinator's name (see `data-ashlar-data-coordinator` in Attributes). A view addresses the coordinator, never a child, so the same attribute works whether or not a store child exists. Multiple coordinators on one page each serve only their own views — isolated by the `_owns(name)` check.

### Presenter / Binder Split

- **Presenters** (`store.setPresenters({computed})`) — registered on the store; computed display fields flow through `getAll → set-data` automatically.
- **Binder** (this coordinator) — delivers already-decorated records without knowing their shape.

Use `setPresenters` for fields like `updated_display`, `size_display`, `status_label`. The binder delivers them as-is.

Presenters live in the store. A coordinator without a store has none: records reach the view through `mapper.ingress` alone, so a computed field a template needs (`updated_display`, `status_label`, …) is produced by the mapper.

The coordinator listens on `this.dom` for `ashlar-data-store:ready`, `created`, `updated`, `deleted`, and `synced` (only when `changed`). `_refreshAll()` re-queries all bound view elements using their last cached query parameters. It runs at once on `ready` and `synced`. Writes (`created`, `updated`, `deleted`) are delivered once per block: the first event takes `store.settled`, and when it resolves one `_refreshAll()` covers every write queued up to then, so ten writes issued together reach each view once. A write queued later gets the next delivery. Without a store child, the connector's `:created`, `:updated`, `:deleted` and `:bulk-deleted` confirmations trigger the same `_refreshAll()`. With a store child they do not: the store's own events already do.

### Zero-JS Example

```html
<ul id="people-module" data-ashlar-data-coordinator hidden>
  <li id="people" data-ashlar-data-store></li>
  <li data-ashlar-api-connector data-ashlar-api-connector-path="/api/people"></li>
</ul>

<section data-ashlar-table="people"
         data-ashlar-table-source="people"
         id="people-table">
  <table>
    <thead>
      <tr>
        <th data-ashlar-table-col="name">
          Name
          <ul data-ashlar-sort="people-table" data-ashlar-sort-field="name" data-ashlar-sort-state="none">
            <li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
            <li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
          </ul>
        </th>
        <th data-ashlar-table-col="status">Status <button data-ashlar-table-col-filter …></button></th>
      </tr>
    </thead>
    <tbody data-ashlar-table-body></tbody>
  </table>
  <template data-ashlar-template="people-row">
    <tr data-ashlar-table-row>
      <td>{{ name }}</td>
      <td>{{ status_display }}</td>
    </tr>
  </template>
</section>

<select data-ashlar-options="people" data-ashlar-options-value="id" data-ashlar-options-label="name">
  <option value="">All</option>
</select>

<strong data-ashlar-stat="people" data-ashlar-stat-filter="status:active"></strong> active
```

No `<script>` block needed. The coordinator wires everything.

---

## 🧭 The 3-Tier Data Layer Anatomy

The coordinator acts as a parent wrapper enclosing the database cache and transport connector:

```html
<ul id="documents-module" data-ashlar-data-coordinator
    data-ashlar-data-coordinator-mapper="documents" hidden>
     
    <!-- Tier 1: Local Cache Database (IndexedDB - pure and network-blind) -->
    <li id="documents" data-ashlar-data-store 
        data-ashlar-data-store-indexes="status,updated_at">
    </li>

    <!-- Tier 2: Transport Gateway (API / REST Connector) -->
    <li data-ashlar-api-connector 
        data-ashlar-api-connector-base-url="https://api.livenetworks.com/v1"
        data-ashlar-api-connector-path="/documents">
    </li>
</ul>
```

---

## ⚙️ Attributes

| Attribute | Category | Description |
|-----------|----------|-------------|
| `id="name"` | Identity | Unique identifier of the coordinator (the coordinator name/domain/scope). |
| `data-ashlar-data-coordinator` | Selector | Marker attribute to declare the component. Its value is the coordinator's name; without a value, the `id` of its store child is used, and with no store child it owns no view. Views and query controls address **this** name, never a child's. |
| `data-ashlar-data-coordinator-mapper` | Mapping | Reference to an externally registered data mapper name (e.g. `documents`). Defaults to `id` if omitted. |
| `data-ashlar-data-coordinator-scope` | Scope | Opts an external `<form>` into this coordinator's write intake loop. |
| `data-ashlar-data-coordinator-search` | Query | Current search term, a plain string. Absent or empty means no search. |
| `data-ashlar-data-coordinator-filters` | Query | Active filters as a URL query string. A multi-value filter is a **repeated key**: `status=open&status=pending&type=invoice`. Absent means no filters. |
| `data-ashlar-data-coordinator-sort-field` | Query | Field the result set is sorted by. Meaningful only together with `-sort-direction`. |
| `data-ashlar-data-coordinator-sort-direction` | Query | `asc` or `desc`. Both sort attributes are removed together when sorting is cleared. |

### The query lives here, in the form a browser would produce

The coordinator is the only participant guaranteed to be present in its layer — the cache,
the transport and the queue are all optional. The address and the query state are therefore
**its own**, never a child's. A query is not a property of the cache; the cache is one thing
that can *answer* a query.

```html
<ul data-ashlar-data-coordinator="documents"
    data-ashlar-data-coordinator-search="acme"
    data-ashlar-data-coordinator-sort-field="updated_at"
    data-ashlar-data-coordinator-sort-direction="desc"
    data-ashlar-data-coordinator-filters="status=open&status=pending&type=invoice" hidden>
```

Without JavaScript, a form does a `GET` and the browser lays the values out in a URL query
string. JS only enhances: it takes that same thing and forwards it over AJAX. Every flip of
representation between those two points is an unnecessary chance to get it wrong, so the
attribute carries the form the browser itself would produce — parsed with native
`URLSearchParams`, and a multi-value filter is the repeated key a checkbox group submits on
its own. Sort is two axes rather than the connector's `sort_field` / `sort_dir`, because
those names are transport configuration (overridable per connector via `paramKeys`) and do
not belong in the coordinator's contract.

All four are read **live** at the moment of use — never parsed once and cached in a JS field.
An author may seed them in markup as the initial query, and a script or devtools may write
them directly: an attribute write is honoured exactly like an `ashlar-search:change` event,
because the reaction is declared on the attribute, not on the event. Writes are batched, so
clearing a sort (two attribute removals) re-queries once, not twice.

---

## 🔄 Dynamic Child & Mapper Discovery

The coordinator is built to be highly dynamic, reacting to runtime modifications in its DOM subtree.

1. **Child Discovery**: The coordinator automatically locates its child components by querying its DOM subtree:
   * **Store Cache**: Looks for `[data-ashlar-data-store]` and accesses `el.ashlarDataStore`. Optional: when absent, reads and writes go through the connector alone.
   * **Transport Connector**: The request connector is `[data-ashlar-api-connector]` or `[data-ashlar-couchdb-connector]` when present, otherwise `[data-ashlar-websocket-connector]`; the coordinator accesses the matching instance (`el.ashlarApiConnector`, `el.ashlarCouchDbConnector` or `el.ashlarWebsocketConnector`). The request event namespace (`ashlar-api-connector:*`, `ashlar-couchdb-connector:*` or `ashlar-websocket-connector:*`) is derived from whichever selector matched, not hardcoded. Responses are heard from all three namespaces, so a socket beside a REST connector still delivers its pushes (`:fetched`) to the store.
   * **Live Socket Catch-up**: On every `ashlar-websocket-connector:connected` the coordinator runs `store.forceSync()` — a delta since `lastSyncedAt` over the request connector — so changes missed while the socket was down are fetched.
   * **Offline Outbox (optional Child 3)**: Looks for `[data-ashlar-api-queue]` and accesses `el.ashlarApiQueue`. When present, write routing (below) enqueues instead of calling the connector directly. When absent, behavior is byte-for-byte the direct-connector path described in this document.

2. **Mapper Resolution**: The coordinator resolves mapping functions securely using the registry:
   * **External Registry (Recommended & Secure)**: Reads the `data-ashlar-data-coordinator-mapper` attribute — falling back to the host element's `id` when the attribute is absent — and looks up the mapper via `window.Ashlar.getDataMapper(name)`. Mappers are registered via `window.Ashlar.registerDataMapper(name, mapper)`.
   * **Inline Script Deprecation**: Nested `<script data-ashlar-mapper>` tags are deprecated and disabled due to XSS vulnerability risks (unsafe-eval).
   * **Fallback**: Defaults to a safe no-op mapper: `{ ingress: r => r, egress: r => r }`.

---

## ⚡ The Event Loop Orchestration

Because all events dispatched by the child components bubble up, the coordinator listens directly on its own DOM boundary. It manages the following flows seamlessly:

### Query Intake — `ashlar-search:change` / `ashlar-filter:change` / `ashlar-sort:change`

Query controls announce a **speech act**; the coordinator stores the resulting **state**. The
handlers do exactly one thing: write the attribute. They never re-query directly.

| Event | `detail` read | Written to |
|---|---|---|
| `ashlar-search:change` | `term` | `data-ashlar-data-coordinator-search` |
| `ashlar-filter:change` | `key`, `values` | merged into `data-ashlar-data-coordinator-filters` |
| `ashlar-sort:change` | `field`, `direction` | `-sort-field` + `-sort-direction` |

Each handler calls `preventDefault()` to claim the event, and diffs against the current
attribute value first — a filter reset that was never set, or a re-click producing the same
sort, is not a query change and does nothing.

`ashlar-filter:change` carries **one key** per control, so the attribute accumulates keys across
however many filter controls are bound. An empty `values` array removes that key; when the
last key goes, the attribute is removed rather than left as an empty string. A range control sends one event per bound (`field[min]`, `field[max]`), and both land as ordinary keys in `data-ashlar-data-coordinator-filters` (`updated_at%5Bmin%5D=…`). `ashlar-sort:change`
emits `direction: 'none'` to mean "sort removed", and `field` is `null` for a column-index
sort — both are treated as "no sort", since neither is a meaningful server sort key.

The re-query is **not** triggered from these handlers. It is declared once, as a reaction to
the four query attributes (`extraAttributes` + `onAttributeChange`), and batched — so one
sort change, which writes two attributes, still re-queries once.

#### URL Query Synchronization (`data-ashlar-query`)

Query controls (`search`, `filter`, `sort`) targeting the coordinator's store or table can carry `data-ashlar-query` (e.g. `data-ashlar-query="search"`, `data-ashlar-query="status"`, `data-ashlar-query="sort"`). The controls synchronize the browser's URL query string (`?search=term&status=active&sort=field.asc`) via `history.replaceState` while emitting bubbled events to the coordinator. On initial load or bookmarked visits, the controls automatically restore from the query string during boot (`queueBoot`) and seed the coordinator without requiring any bespoke page coordinator script.

### 0. Form Write Intake (native `submit`, claimed via `preventDefault()`)

The coordinator listens for the native `submit` event on `document`
(bubble phase — never capture, so `validate`'s own validation gate on
the form itself always runs first). On every submit bubbling through:

1. `if (e.defaultPrevented) return` — either `validate`'s validation
   gate blocked an invalid submit, or another coordinator already claimed it.
2. Reads `data-ashlar-data-coordinator-scope` off `e.target` (the form). Absent → the
   form never opted in; leave the native submit alone.
3. Claims it if either holds: scope value `=== this._name` (named
   override), or the scope is empty and the form is a DOM descendant of
   this coordinator (containment) — identical matching rules as before.
4. Resolves the effective method itself (hidden `_method` input if
   present and non-empty, else `form.method`) — a literal read, no
   fallback, mirroring `validate`'s own gate exactly.
5. Methods other than `POST`/`PUT`/`PATCH` are left untouched — the
   native submit proceeds (e.g. a `GET` search form nested in the
   coordinator).
6. Only now does it call `e.preventDefault()` — this IS the claim, there
   is no separate `claimed` flag to set.
7. Serializes the form itself (`serializeForm`, stripping `_method`/`_token`)
   and translates the raw `{ action, method, data }` into the same
   fan-out call as before — `POST` → `_fanOutCreate`; `PUT`/`PATCH` →
   `_fanOutUpdate` (reading `id`/`expected_version` off `data`). The
   coordinator generates the `tempId` itself for a create (no correlation
   map needed — see Fan-Out below). The form's current `action` attribute
   (`form.getAttribute('action')`) rides straight through as the
   mutation's transport `url` — no base/resolved distinction.

**Unclaimed scoped forms** (wrong scope name, or not contained in any
coordinator) fall through as an ordinary native submit — no console
warning, no silent JS interception. This is the progressive-enhancement
fallback.

### Coordinator-Namespaced Intake Events

The same fan-out is reachable directly (no form involved) via four
events dispatched on the coordinator's own element:

| Event | `detail` | 
|---|---|
| `ashlar-data-coordinator:request-create` | `{ data, action? }` |
| `ashlar-data-coordinator:request-update` | `{ id, data, expected_version?, action? }` |
| `ashlar-data-coordinator:request-delete` | `{ id }` |
| `ashlar-data-coordinator:request-bulk-delete` | `{ ids }` |

These are intentionally namespaced under the coordinator (not
`ashlar-data-store:request-*`) so there is no naming collision with the events the
store dispatches — no loop-guard logic is needed.

### 1. Parallel Fan-Out — the core write model

Every write intake (form or coordinator-namespaced event) reaches one of
four `_fanOut*` methods. Each one does **two things from the same
synchronous handler**, independently — the local store write is never
gated on the remote call succeeding, and vice versa:

```mermaid
sequenceDiagram
    participant Intake as form / ashlar-data-coordinator:request-*
    participant Coord as data-ashlar-data-coordinator
    participant Store as data-ashlar-data-store
    participant Gateway as data-ashlar-*-connector / api-queue

    Intake->>Coord: _fanOutCreate(children, data, action)
    par Local (only if a store child is present)
        Coord->>Store: Event: ashlar-data-store:request-create { tempId, data }
        Store-->>Coord: Event: ashlar-data-store:created (bubbles, refreshes bound views)
    and Remote (only if connector or queue child present)
        alt queue present
            Coord->>Gateway: Event: ashlar-api-queue:request-enqueue { chainKey:tempId, op:'create', payload:egress(data), meta:{tempId,action} }
        else connector present, no queue
            Coord->>Gateway: Event: ashlar-api-connector:request-create { data:egress(data), url:action, meta:{tempId} }
        end
    end
```

The local half is dispatched only when a store child exists; the remote half only when a queue or connector child exists. A store with no connector or queue is a valid offline-only setup: the fan-out dispatches the local `ashlar-data-store:request-*` event and stops there. No remote call, no toast; the record keeps its `_temp_`-prefixed id until a connector is added. A connector with no store is a valid transport-only setup: the remote request is the whole write (see Transport-only mode).

### 2. Sync (`ashlar-data-store:request-remote-sync`) — unchanged

Triggered when the store cache boots up or detects stale data. This is
the one `request-remote-*` event that still exists — sync has no
per-record reconciliation, so it was never part of the fan-out/no-pending
refactor:

```mermaid
sequenceDiagram
    participant Store as data-ashlar-data-store
    participant Coord as data-ashlar-data-coordinator
    participant Gateway as data-ashlar-*-connector
    
    Store->>Coord: Event: ashlar-data-store:request-remote-sync (since)
    Coord->>Gateway: Event: ashlar-api-connector:request-sync { since, meta }
    Gateway-->>Coord: Event: ashlar-api-connector:fetched { data, meta }
    Note over Coord: Applies Ingress Mapper:<br/>mapper.ingress(serverRawRecord)
    Coord->>Store: JS API: store.applySync(normalizedData, deletedIds, syncedAt)
```

### 3. Server Confirmation — ordinary update, id-swap on create

There is no `confirmMutation`/`revertMutation`/`resolveConflict` anymore.
A server response is reconciled with **an ordinary
`ashlar-data-store:request-update`** — for a create, the target `id` is the
`tempId` and the incoming `data.id` is the real server id, which the store
detects as an id-swap (rekey) automatically:

```mermaid
sequenceDiagram
    participant Gateway as data-ashlar-*-connector
    participant Coord as data-ashlar-data-coordinator
    participant Store as data-ashlar-data-store

    Gateway-->>Coord: Event: ashlar-api-connector:created { record, message, meta:{tempId} }
    Note over Coord: mapper.ingress(record)
    Coord->>Store: Event: ashlar-data-store:request-update { id: meta.tempId, data: serverRecord }
    Note over Store: data.id !== tempId -> rekey (id-swap), fires ashlar-data-store:updated
```

Update/delete/bulk-delete confirmations follow the same shape (ordinary
`ashlar-data-store:request-update`/no reconciliation needed for delete since the
optimistic delete already applied) — see "Error reconciliation policy"
below for what happens when the server instead responds with an error.

---

## 📥 Offline Outbox Write Routing (optional `api-queue` child)

When a `[data-ashlar-api-queue]` child is present, every fan-out write
(`create`/`update`/`delete`/`bulk-delete`) is routed through it instead of
calling the connector directly. When it is absent, the direct-connector
flow above applies unchanged. Presence is evaluated per-write inside each
`_fanOut*` method (`children.queue` takes priority over `children.connector`).

**Queue-present enqueue payloads:**

| op | `ashlar-api-queue:request-enqueue` detail |
|---|---|
| create | `{ chainKey: tempId, op:'create', targetId:null, payload: egress(data), expectedVersion:null, meta:{ tempId, action } }` |
| update | `{ chainKey: id, op:'update', targetId: id, payload: egress(data), expectedVersion, meta:{ id, action } }` |
| delete | `{ chainKey: id, op:'delete', targetId: id, payload:null, expectedVersion:null, meta:{ id } }` |
| bulk-delete | `{ chainKey: bulkKey, op:'bulk-delete', targetId:null, payload:{ ids }, expectedVersion:null, meta:{ bulkKey, ids } }` |

The store is **not** reconciled at enqueue time — reconciliation happens
only when the queue later commands the coordinator to send.

### Transport executor — `ashlar-api-queue:send`

The queue entry's opaque `meta.action` (the form's resource URL,
persisted across sessions) now rides into the connector request's `url`
field at send time; the connector executes the write against it, joined
with `data-ashlar-api-connector-base-url` exactly like the `path` fallback.

The coordinator listens for `ashlar-api-queue:send` on the queue element. It
maps `op` to the matching connector `:request-*` event (same egress/ingress flow as the
direct path) and, on resolution, drives both the store and the queue via the
ordinary `ashlar-data-store:request-update`/`ashlar-data-store:request-delete` reconciliation
described above (no `confirmMutation`):

| op | success → store | success → queue command |
|---|---|---|
| create | Correlated `ashlar-data-store:request-update { id: meta.tempId, data: ingress(record), requestId }` (id-swap); wait for matching `updated` | `resolve-create {entryId, oldKey:meta.tempId, newId:record.id}` (atomic remap + ack) |
| update | Correlated `ashlar-data-store:request-update { id: meta.id, data: ingress(record), requestId }`; wait for matching `updated` | `ack {entryId}` |
| delete | — (optimistic delete already applied, no reconciliation) | `ack {entryId}` |
| bulk-delete | — (optimistic delete already applied, no reconciliation) | `ack {entryId}` |

After create remap, the queue entry's `targetId` is the authoritative transport
identity. The coordinator does not fall back to a possibly stale `meta.id`.

> Remap also rewrites `meta.action` if it contains the old key as a
> substring (string replace) — keeps a persisted per-record URL in sync
> after a create resolves. See `components/api-queue/README.md`.

Create resolution waits for the correlated store update before advancing the
outbox. `resolve-create` then deletes the create entry and remaps all queued
siblings in one IndexedDB transaction, so no sibling can advance with the
stale temp id.

Correlated mutations use one coordinator-owned receipt registry keyed by
`requestId`. Store post-events settle the matching receipt through the normal
bubbling event protocol. There are no per-request listeners or fixed timeouts:
a slow but successful IndexedDB transaction can still acknowledge its queue
entry, while coordinator teardown rejects all outstanding receipts.

Every queued transport request carries `Idempotency-Key: <entryId>` through
the connector. Delivery remains at-least-once after a crash; a server that
honours this key can make the mutation effect exactly-once.

**On error**, see "Error reconciliation policy" below — the determinism
classification (auth / transient / deterministic) applies identically on
the queued and non-queued paths; only the queue command (`nack` reason)
differs.

---

## 🧭 Local-only mode (no connector child)

A coordinator wrapping **only** a `[data-ashlar-data-store]` child — no
connector, no queue — is a first-class, supported configuration, not a
degraded fallback:

```html
<ul id="drafts-module" data-ashlar-data-coordinator hidden>
  <li id="drafts" data-ashlar-data-store></li>
</ul>
```

Every `_fanOut*` method checks `children.queue` then `children.connector`
and simply **stops after the local dispatch** if neither exists. Writes
still go through the coordinator's intake (form or
`ashlar-data-coordinator:request-*`), still hit `ashlar-data-store:request-create`/
`request-update`/`request-delete`/`request-bulk-delete`, and still refresh
bound views — there is just no outbound network call and no toast. This is
the same code path a connector-equipped coordinator uses; adding a
connector later requires no change to the write intake side.

---

## 🧭 Transport-only mode (no store child)

A coordinator wrapping a connector and no `[data-ashlar-data-store]` is a first-class configuration:

```html
<ul data-ashlar-data-coordinator="people" hidden>
  <li data-ashlar-api-connector data-ashlar-api-path="/api/people"></li>
</ul>
```

- **Name.** The coordinator's name is required: a nameless coordinator falls back to its store child's `id`, and with no store child it owns no view.
- **Read.** A view's `request-data` is answered by the connector alone: the coordinator dispatches `ashlar-{kind}:set-loading {loading:true}` and `<connector>:request-query`; the `:fetched` answer passes through `mapper.ingress` and is delivered to the requesting view (`set-loading false` + `set-data` for table/list/chart, `ashlar-options:set-data` for options, `ashlar-stat:set-count` for stat).
- **Write.** The fan-out dispatches the remote request only. A view changes when the server confirms: the connector's `:created`, `:updated`, `:deleted` or `:bulk-deleted` makes the coordinator re-serve every bound view.
- **Queue.** `ashlar-api-queue:send` is executed against the connector without a store.
- **Records.** They pass through `mapper.ingress` only; computed display fields come from the mapper.
- A store whose IndexedDB initialization failed (`initializationError`) is treated the same way for reads, server answers and the post-write refresh.

---

## ⚠️ Error reconciliation policy

`connError` classifies every non-2xx connector response into exactly one
of three buckets by `detail.status` (never a fourth "unknown" bucket —
`status === 0` is treated as transient, the same as a 5xx):

| Bucket | Status | Store action | Queue action (if queued) |
|---|---|---|---|
| **Auth** | `401` / `419` | none — optimistic write stays | `nack {reason:'auth'}` (pauses that scope) |
| **Transient** | `0` (network) / `5xx` | none — optimistic write stays; never deleted | `nack {reason:'retry'}` (backoff ladder) |
| **Deterministic** | `409` (update) / other `4xx` / `3xx` | `409` update: ordinary `ashlar-data-store:request-update` with the server's `remote` record (server wins). `create`: `ashlar-data-store:request-delete` for the temp id (server rejected it outright). Other 4xx update/delete/bulk: left as-is, next sync reconciles. | `nack {reason:'drop'}` (never retried) |

**Never retried** = deterministic errors always `nack 'drop'` on the queued
path — a 4xx is never re-attempted, only sync eventually catches up.
**Never silently discards a local write on a transient/network failure** —
that is the core "no-pending" invariant: an optimistic write is only ever
removed by an explicit server rejection (create 4xx) or a genuine local
`ashlar-data-store:request-delete`, never by a retry-exhausted network error.

There is no `ashlar-data-store:sync-conflict` event and no `forceSync()` error
backstop — both were removed as part of this refactor (no grep-verified
consumer existed for either).

**Non-queued direct connector rollback (`!meta.queued`)** — When an offline queue is not present and a direct connector request fails, `data-coordinator` automatically rolls back the optimistic local store mutation to keep the client cache consistent: an `update` failure restores the pre-mutation `meta.snapshot` (`ashlar-data-store:request-update`), a `create` failure deletes the optimistic record via `meta.tempId` (`ashlar-data-store:request-delete`), and a `delete` failure re-creates the deleted record from `meta.snapshot` (`ashlar-data-store:request-create`).

---

---

## ⚠️ Error Handling

The coordinator emits `ashlar-data-coordinator:error` whenever a connector or reconciliation operation fails:
```javascript
// Detail: { operation: 'connector-error' | 'queue-failed' | ..., error, meta }
```
Displaying toast notifications or user-facing messages is the responsibility of the UI layer (`ui-coordinator` or the component initiating the action). The data coordinator remains purely headless and does not manage UI dictionaries or dispatch toasts.

A failed windowed page is also reported to its view: when a connector `:error` carries `meta.kind` and `meta.offset`, the coordinator dispatches `ashlar-{kind}:page-failed { offset }` on `meta.targetEl`. `ashlar-table` and `list` release that offset from their window cache; there is no automatic retry.

### Sync ownership

The coordinator — not the store — decides WHEN to sync:

* Listens for `ashlar-data-store:initialized` on its store child: if
  `!detail.hasCache` → `store.forceSync()` (initial load); else if the
  store is stale → `store.forceSync()`.
* **Race guard.** `ashlar-data-store:initialized` can fire before the coordinator
  finishes binding (async `_initStore`, SPA-injected subtree). During initialization,
  `_checkInitialSync()` awaits `store.ready` and evaluates the same condition
  directly from instance state instead of relying on the event alone.

If IndexedDB initialization fails, the coordinator does not start a cache sync.
The store exposes the failure as `initializationError`, and connector-backed
view reads use the remote source directly.

**Staleness & Autosync attributes:**

| Attribute | Description |
|---|---|
| `data-ashlar-data-coordinator-stale` | Seconds threshold before the store is considered stale; falls back to the store's own `data-ashlar-data-store-stale`; default 300; `0` = always stale (syncs on every start); `-1` / `never` = never stale. |
| `data-ashlar-data-coordinator-no-autosync` | Presence opts the coordinator out of automatic synchronization; falls back to the store's own `data-ashlar-data-store-no-autosync`. |

---

## 💡 JS API (On the element)

Access the coordinator instance programmatically via the `ashlarDataCoordinator` property:

```javascript
const coordinator = document.getElementById('documents-module').ashlarDataCoordinator;

// Refresh the resolved data mapper from the registry
coordinator.refreshMapper();

// Retrieve children objects (queue is null when no [data-ashlar-api-queue] child exists)
const { store, connector, queue } = coordinator.findChildren();

// Fetch currently resolved mapper functions
const { ingress, egress } = coordinator.mapper;
```

---

## 🔧 Internals — View-Binding Layer

Source: `components/data-coordinator/src/data-coordinator.js`. The write pipeline (fan-out, sync, queue, toasts) is documented above; this section covers the coordinator's second role — serving live data to bound view components with zero application JS.

### Binding attributes

| Attribute | Applied to | Served by |
|---|---|---|
| `data-ashlar-table-source="<name>"` | `[data-ashlar-table]` | `ashlar-table:set-data` |
| `data-ashlar-list-source="<name>"` | `[data-ashlar-list]` | `ashlar-list:set-data` |
| `data-ashlar-chart-source="<name>"` | `[data-ashlar-chart]` | `ashlar-chart:set-data` |
| `data-ashlar-options="<name>"` | `<select>` | `ashlar-options:set-data` |
| `data-ashlar-stat="<name>"` | inline element | `ashlar-stat:set-count` |

`<name>` must match the coordinator's name (`_owns(name)`; a coordinator carrying no name falls back to its child store's `id`, so without a store child the name is required). Every document-level handler checks `_owns(name)` first, so multiple coordinators on one page coexist without cross-talk.

### Presenter / binder split

Presenters (`store.setPresenters({computed})`) are registered once per store; computed display fields (`updated_display`, `status_label`, …) flow through `getAll → set-data` automatically. The coordinator is a pure binder — it transports whatever `getAll` produces to the requesting view element without transforming it.

When querying, the coordinator composes the final query payload: the view element provides pagination and sorting (`offset`, `limit`, `sort`), while the store cache provides the active filters and search terms (`filters`, `search`).

The binder awaits `store.ready` when a store child exists, then picks a source with `selectDataSource(store, connector)`: the local store when it is loaded and has no initialization error, otherwise the connector. With no store child, or a store whose IndexedDB initialization failed, the connector's answer is delivered directly to the requesting view (table/list/chart: `set-loading false` + `set-data`; options: `set-data`; stat: `set-count`) and is never forced through the store. Query failures clear loading and emit `ashlar-data-coordinator:error {operation:'query', kind, store, target, error}`.

### Refresh trigger

On `ashlar-data-store:ready`/`created`/`updated`/`deleted`, `synced` (only when `e.detail.changed`), and query attribute mutations on the coordinator, `_refreshAll()` re-queries every bound view element using its last cached query parameters (or defaults) — so a filter/sort/search a user set on a table survives a background sync. `ready` and `synced` refresh at once. `created`/`updated`/`deleted` settle their mutation receipt at once and are delivered once per block: the first event takes `store.settled` (the store's mutation chain as it stands), sets a pending flag, and when it resolves one `_refreshAll()` runs; events that arrive meanwhile belong to writes already in that snapshot, and writes queued after it get the next delivery, so a continuous stream cannot starve the views. A view connected while a delivery is pending still gets its own `request-data` answer, a view removed meanwhile gets nothing, and a destroyed coordinator delivers nothing. Query changes are batched separately (`request-invalidate` for windowed views) from data changes (`request-revalidate`). Without a store child the same re-query runs on the connector's `:created` / `:updated` / `:deleted` / `:bulk-deleted` confirmations.

### `data-ashlar-table-filter-options` — removed

Filter options are now static authored markup inside `[data-ashlar-popover]` blocks (domain-owned enum/lookup), not accumulated from the dataset. See `docs/architecture/reference.md#column-filter-architecture`.
