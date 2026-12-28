---
name: data-store
classification: simple
status: stable
domain: frontend
summary: Zero-dependency local-first database cache store backed by browser IndexedDB.
source: components/data-store/src/data-store.js
tags: [data, store, database, indexeddb, offline-first]
---

# 🗄️ data-store

> **Classification:** 🟢 Simple component / Local Database Cache  
> Applied to a hidden element via `data-ashlar-data-store id="name"`. It initializes and queries an IndexedDB database
> (`ashlar_data_store` by default, configurable via `data-ashlar-data-store-db`) with automatic schema upgrades and optional AES-GCM encryption. It is completely blind to the network:
> listening for mutation/sync CustomEvents (`ashlar-data-store:request-create`, `request-update`, `request-delete`, `request-bulk-delete`, `request-sync-failed`),
> serving reads via async query methods (`getAll`, `getById`, `count`, `aggregate`), and emitting `ashlar-data-store:request-remote-sync` when cached data needs synchronization.

---

## 1. Core Behavior & Responsibility

- **Local IndexedDB Cache:** Acts as a pure client-side database cache, maintaining records locally and running fast in-memory query operations.
- **Optimistic Mutations:** Updates the local IndexedDB database immediately on mutation request events and triggers instant UI updates, bypassing network latency.
- **At-Rest Encryption:** Secures cached data payload using AES-GCM encryption if a storage key is set, keeping only the primary `id` in plain text.
- **Dynamic Schema Discovery:** Auto-registers database tables and indexes based on elements declared in the HTML markup.
- **Query Engine Semantics:** Filters are exact and case-insensitive: OR within a key, AND across keys. An array field matches when any of its elements matches ("any of"). Keys named `field[min]` / `field[max]` are inclusive numeric bounds on the first value (a number or a non-blank numeric string); a blank or non-numeric limit matches nothing, and records without a finite number in that field are excluded while the bound is active.
- Source path: [data-store.js](../../components/data-store/src/data-store.js)

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **No Network Communication:** The store is completely blind to REST routes, sockets, and endpoints. Backend syncing is orchestrating by [data-coordinator](./data-coordinator.md).
> - **No ID Generation:** The store does not generate UUIDs or primary keys. The caller is responsible for supplying a `tempId` upon record creation.
> - **No Visual Interface:** It has no DOM rendering or styling.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<div data-ashlar-data-store
     data-ashlar-data-store-indexes="status,department,updated_at"
     data-ashlar-data-store-search-fields="title,owner"
     data-ashlar-data-store-stale="300"
     id="documents">
</div>
```

### Variant 1: Cache Never Stale

Use for configuration settings or static data tables.

#### HTML Markup
```html
<div data-ashlar-data-store data-ashlar-data-store-stale="never" id="settings"></div>
```

### Variant 2: Full 3-Tier Synchronization Configuration

Use when synchronizing with a REST backend API.

#### HTML Markup
```html
<ul data-ashlar-data-coordinator hidden>
    <!-- Tier 1: Local Cache -->
    <li data-ashlar-data-store 
        data-ashlar-data-store-indexes="due_date,priority"
        data-ashlar-data-store-search-fields="title,description"
        id="tasks">
    </li>
    <!-- Tier 2: Backend Connector -->
    <li data-ashlar-api-connector 
        data-ashlar-api-base-url="/api" 
        data-ashlar-api-path="/tasks">
    </li>
</ul>
```

### Variant 3: Server-Rendered (SSR) Instant Seed (Zero-Network Fetch)

Use when backend pre-populates dataset into the initial page response. The seed answers reads from memory until it is stored in IndexedDB, and IndexedDB answers from then on. `ready` resolves at once (`source: 'seed'`), while writes wait until the seed is stored. If the seed cannot be stored, reads keep working from memory and writes are refused through `ashlar-data-store:mutation-error` (or `ashlar-data-store:sync-error` for `applySync`). See [data-store README](../../components/data-store/README.md).

#### HTML Markup
```html
<ul id="tenants"
    data-ashlar-data-store
    data-ashlar-data-store-indexes="package_id,active"
    data-ashlar-data-store-search-fields="name,slug"
    hidden>
    <script type="application/json">
      [
        {"id": 1, "name": "Acme Corp", "slug": "acme", "package_id": 2, "active": 1},
        {"id": 2, "name": "Globex", "slug": "globex", "package_id": 1, "active": 1}
      ]
    </script>
</ul>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-data-store` | Root | Flag / Valueless | *Required* | Activates the store. The store name is defined by the element's `id`. |
| `data-ashlar-data-store-db` | Root | `String` | `"ashlar_data_store"` | IndexedDB database name (namespace). All data-store elements on a page must use the same value. |
| `data-ashlar-data-store-seed` | Root | `String` | *Optional* | Selector or element ID of an external seed script block. |
| `data-ashlar-data-store-stale` | Root | `Integer` \| `"never"` \| `-1` | `300` | Seconds before data is considered stale. `0` = always stale; `never` / `-1` = never stale. |
| `data-ashlar-data-store-indexes` | Root | `String` | `""` | Comma-separated IndexedDB index fields. |
| `data-ashlar-data-store-search-fields` | Root | `String` | `""` | Comma-separated list of text fields for search. |
| `data-ashlar-data-store-no-local-query` | Root | Flag / Valueless | *Absent* | Opts out of answering reads from the local cache; queries wait for the server. |
| `data-ashlar-data-store-frozen` | Root | `String` | *Absent* | **Runtime-written, dev-only.** Set by the component when `data-ashlar-data-store`, `-db`, or `-indexes` is edited after init, naming the attribute that was touched. Surfaced as a diagnostic under `[data-ashlar-debug]`. Never authored. |

### Programmatic JS API

Exposed on the root element via `el.ashlarDataStore`:

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `getAll` | `(options: Object)` | `Promise<Object>` | Query engine returning `{ data, total, filtered }`. Supports `sort`, `filters`, `search`, `offset`, `limit`. |
| `getById` | `(id: ID)` | `Promise<Object\|null>` | Returns a single record (decorated with presenters) or `null`. |
| `count` | `(filters?: Object)` | `Promise<Number>` | Returns total or filtered record count. |
| `aggregate` | `(field: String, fn: String)` | `Promise<Number>` | Aggregation. `fn` can be `'count'`, `'sum'`, or `'avg'`. |
| `settled` | *(read-only property)* | `Promise<void>` | Resolves when all local mutations, sync/page commits, and `fullReload` / `clearAll` resets queued up to the moment `settled` was read have finished (`created`, `updated`, `deleted`, or `mutation-error`). Does not wait for downstream DOM rendering or network transport. Never rejects; read it again for later operations. |
| `setPresenters` | `(presenters: Object)` | `void` | Registers computed virtual field decorators. |
| `applySync` | `(upserted: Array, deleted: Array, syncedAt: Number)` | `Promise<void>` | Merges backend sync delta updates into the store cache. |
| `forceSync` | `()` | `void` | Triggers a background sync event request. |
| `fullReload` | `()` | `Promise<void>` | Waits for a pending seed, clears the IndexedDB store, drops the seed, resets sync metadata, and triggers a sync. |
| `destroy` | `()` | `void` | Cleans up the store listeners and DOM references. |

#### Global static methods on `window.Ashlar.ashlarDataStore`:

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `window.Ashlar.ashlarDataStore.clearAll` | `()` | `Promise<void>` | Waits for pending seeds, clears all registered stores and metadata in the database, and drops every seed. |
| `window.Ashlar.ashlarDataStore.setStorageKey` | `(key: String, options?: Object)` | `Promise<void>` | Sets the global AES-GCM encryption key (alias of [`setCryptoKey`](./crypto.md); defaults to `'sha256'` in 3.x, pass `{ method: 'pbkdf2', salt: '...' }` for new deployments). |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-data-store:request-create` | Listens | No | Optimistically writes a new record. | `{ tempId: String, data: Object }` |
| `ashlar-data-store:request-update` | Listens | No | Optimistically updates a record or rekeys ID. | `{ id: ID, data: Object }` |
| `ashlar-data-store:request-delete` | Listens | No | Optimistically deletes a record. | `{ id: ID }` |
| `ashlar-data-store:request-bulk-delete` | Listens | No | Optimistically deletes multiple records. | `{ ids: Array }` |
| `ashlar-data-store:request-force-sync` | Listens | No | Triggers `forceSync()`, emitting `ashlar-data-store:request-remote-sync` if no sync is currently in flight. | *(no payload)* |
| `ashlar-data-store:request-apply-sync` | Listens | No | Queues a remote delta sync commit (`applySync`) in the store's serialized write chain. | `{ records: Array, deletedIds: Array, syncedAt: Number, meta?: Object, respondWith?: Function }` |
| `ashlar-data-store:request-apply-query` | Listens | No | Queues a fetched query page commit (`applyQuery`) in the store's serialized write chain and hands the decorated records promise to `respondWith`. | `{ records: Array, meta?: Object, respondWith?: Function }` |
| `ashlar-data-store:request-sync-failed` | Listens | No | The coordinator reports a failed connector sync. Clears `isSyncing` and re-emits it as `ashlar-data-store:sync-error`. | `{ error: String, status: Number }` |
| `ashlar-data-store:request-remote-sync` | Emits | No | Triggers network sync request. | `{ since: Number\|null }` |
| `ashlar-data-store:initialized` | Emits | No | Emitted when store IndexedDB is configured. | `{ store: String, hasCache: Boolean, lastSyncedAt: Number\|null, count: Number }` |
| `ashlar-data-store:ready` | Emits | No | Emitted when data is ready for viewing. | `{ store: String, count: Number, source: 'cache'\|'server' }` |
| `ashlar-data-store:loaded` | Emits | No | Emitted on initial load sync completion. | `{ store: String, count: Number }` |
| `ashlar-data-store:created` | Emits | No | Emitted after optimistic creation is done. | `{ store: String, record: Object, tempId: String }` |
| `ashlar-data-store:updated` | Emits | No | Emitted after optimistic update/rekey is done. | `{ store: String, record: Object, previous: Object }` |
| `ashlar-data-store:deleted` | Emits | No | Emitted after optimistic deletion is done. | `{ store: String, id: ID }` \| `{ store: String, ids: Array }` |
| `ashlar-data-store:synced` | Emits | No | Emitted after subsequent delta sync completes. | `{ store: String, added: Number, deleted: Number, changed: Boolean }` |
| `ashlar-data-store:quota-exceeded` | Emits | No | Emitted on `document` if database storage runs out of quota. | `{ error: Error }` |
| `ashlar-data-store:initialization-error` | Emits | No | IndexedDB could not be opened. `ready` still resolves, so a coordinator routes reads to its connector. | `{ store: String, error: Error }` |
| `ashlar-data-store:sync-error` | Emits | No | A connector sync or local cache commit failed; `isSyncing` is cleared so a later retry can run. | `{ store: String, error: String, status?: Number }` |
| `ashlar-data-store:blocked` | Emits | No | Emitted on `document` if an IndexedDB version upgrade is blocked by open connections in other tabs. | `{ db: String }` |
| `ashlar-data-store:mutation-error` | Emits | No | A local mutation failed. `requestId` correlates it with the coordinator's request. | `{ store: String, action: String, requestId: String, error: Error }` |

---

## 4. State & Persistence

- **Storage:** Standard browser `IndexedDB` (database name: `ashlar_data_store` by default, or the trimmed `data-ashlar-data-store-db` of the first initialized store) and a metadata store (`_meta`). All stores on a page share this single database connection.
- **Key format:** Stores are created dynamically matching the `data-ashlar-data-store` name. Keys in `_meta` match the store name.
- **Written when:** Written during optimistic write requests (`request-create`, `request-update`, `request-delete`, `request-bulk-delete`) and backend sync payloads (`applySync`). Writes wait for any pending seed to finish storing before executing.
- **Invalidation / versioning:** The store schema version is tracked. On a `SCHEMA_VERSION` mismatch, the cache store is cleared and its metadata reset — the IndexedDB database version itself is not bumped by this. The database version is only incremented separately, in `_openDatabase`, when a required object store or index is missing.

---

## 5. CSS Styling & Behavioral Concept

`data-store` is a headless component and carries no visual styling or layout classes. The root DOM element acts strictly as an Event Bus node in the DOM tree, and must be hidden from presentation using `.hidden` / `display: none`.

---

## 6. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- Since it has no visual surface, it must always be hidden from accessibility trees using `aria-hidden="true"` or `hidden` attributes to avoid interfering with keyboard focus sequences.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Missing Search Fields:** Omitting the `data-ashlar-data-store-search-fields` attribute will cause the local query search engine to fail to scan columns and return empty queries.
> 2. **Omission of tempId:** Failing to pass a `tempId` in `ashlar-data-store:request-create` payload fails because the store has no built-in auto-UUID fallback.
> 3. **Automatic Rollback Expectation:** The store does not snapshot or rollback automatically. If backend API requests fail, the coordinator is responsible for issuing a compensatory `request-delete` event to remove the optimistic record.
> 4. **Origin-Scoped IndexedDB & Page-Wide DB Agreement:** IndexedDB is scoped by **origin**, not path. Multi-app deployments on the same origin (e.g. `/app-a`, `/app-b`) should isolate caches using `data-ashlar-data-store-db`. Every `[data-ashlar-data-store]` element on a page must use the same value — the first store fixes the name, and conflicting later stores emit a dev warning and reuse the already-open connection. Changing the DB name starts a fresh empty database without migrating or deleting the old one (call `indexedDB.deleteDatabase('ashlar_data_store')` explicitly if cleanup is required).

---

## 7. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant UI as "UI (form/ashlar-table)"
    participant Coord as data-coordinator
    participant Store as "data-store (IndexedDB)"
    participant Server as Server API

    Note over Store: Initialize store and open ashlar_data_store
    Store-->>UI: emit ashlar-data-store:initialized (cache status report)

    UI->>Coord: Form Submit (intercepted)
    par Optimistic Write
        Coord->>Store: dispatch ashlar-data-store:request-create { tempId, data }
        Store->>Store: Encrypt payload (AES-GCM if key exists) + put IDB
        Store-->>UI: emit ashlar-data-store:created (UI updates instantly)
    and Remote POST
        Coord->>Server: HTTP POST /api/resources { data }
    end

    alt Sync Success (2xx)
        Server-->>Coord: returns record { id: 101, ... }
        Coord->>Store: dispatch ashlar-data-store:request-update { id: tempId, data: serverRecord }
        Store->>Store: id-swap transaction (put new key + delete tempId)
        Store-->>UI: emit ashlar-data-store:updated (UI maps tempId to 101)
    else Sync Error (4xx)
        Server-->>Coord: 400 Bad Request
        Coord->>Store: dispatch ashlar-data-store:request-delete { id: tempId }
        Store->>Store: deletes temp record from IDB
        Store-->>UI: emit ashlar-data-store:deleted (UI drops temp row)
    end
```

---

## 8. Related Components

- [data-coordinator](./data-coordinator.md) — Coordinates backend synchronizations and writes.
- [ashlar-table](./table.md) — Renders store database queries inside a data grid.
- [list](./list.md) — Renders store queries as repeating list items.
- [form](./form.md) — Dispatches data mutations.
