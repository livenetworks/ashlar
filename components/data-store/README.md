# data-store

> Applied to a hidden element via `data-ashlar-data-store id="name"`. It initializes and queries an IndexedDB database
> (`ashlar_data_store` by default, or `data-ashlar-data-store-db="…"`) with automatic schema upgrades and optional AES-GCM encryption. It is completely blind to the network:
> listening for mutation and sync CustomEvents (`ashlar-data-store:request-create`, `request-update`, `request-delete`, `request-bulk-delete`, `request-force-sync`, `request-apply-sync`, `request-apply-query`, `request-sync-failed`),
> answering reads via async query methods (`getAll`, `getById`, `count`, `aggregate`), and emitting `ashlar-data-store:request-remote-sync` when a sync is requested.

---

## 📦 Declarative Setup in HTML

```html
<ul id="documents"
    data-ashlar-data-store
    data-ashlar-data-store-stale="300"
    data-ashlar-data-store-indexes="status,department,updated_at"
    data-ashlar-data-store-search-fields="title,owner"
    hidden>
</ul>
```

### ⚡ Server-Rendered (SSR) Instant Seed
Embed authoritative server data directly in a `<script type="application/json">` child (or point to it via `data-ashlar-data-store-seed="#my-seed"`). The store parses the array on initialization and serves reads with zero network latency:

```html
<ul id="tenants"
    data-ashlar-data-store
    data-ashlar-data-store-indexes="status,package_id"
    data-ashlar-data-store-search-fields="name,slug"
    hidden>
    <script type="application/json">
      [
        {"id": 1, "name": "Acme Corp", "slug": "acme", "status": "active"},
        {"id": 2, "name": "Globex", "slug": "globex", "status": "pending"}
      ]
    </script>
</ul>
```

The seed answers `getAll`, `getById`, `count` and `aggregate` from memory until it has been stored in IndexedDB; IndexedDB answers them from then on, and the four always agree. `ready` resolves at once with `source: 'seed'`, so the first paint does not wait for IndexedDB. Writes wait until the seed is stored, so a write made right after start is never lost or applied under the seed. An empty array is a valid empty seed. A seed that is not valid JSON, or not an array, is ignored and the store starts without one.

If the seed cannot be stored (IndexedDB unavailable, quota, transaction error), reads keep answering from the seed and every write is refused: `ashlar-data-store:mutation-error` for a request event, `{ ok: false, error }` plus `ashlar-data-store:sync-error` for `applySync`.

---

## 🌐 Declarative Attributes

| Attribute | Description | Default |
|---|---|---|
| `id="name"` | Unique identifier of the store (the store name). | *Required* |
| `data-ashlar-data-store` | Marker attribute to declare the component. | *Required* |
| `data-ashlar-data-store-db="…"` | IndexedDB database name (namespace). All data-store elements on a page must use the same value. | `"ashlar_data_store"` |
| `data-ashlar-data-store-seed="…"` | Selector or element ID of an external seed script block containing an initial JSON records array. | *Optional* |
| `data-ashlar-data-store-stale="N"` | Seconds before cache is considered stale. `0` = always stale. Set to `never` or `-1` to disable staleness. | `300` |
| `data-ashlar-data-store-indexes="…"` | Comma-separated list of IndexedDB index fields. | `""` |
| `data-ashlar-data-store-search-fields="…"` | Comma-separated list of text-search fields for local query search matching. | `""` |
| `data-ashlar-data-store-no-local-query` | Leave queries to the server: the store stops answering reads from its own records. Read live, so it can be flipped per situation. | *Absent* |
| `data-ashlar-data-store-frozen` | **Runtime-written, dev-only.** Set by the component itself when `data-ashlar-data-store`, `-db`, or `-indexes` is edited after init; surfaced as a dev-only diagnostic banner (`[data-ashlar-debug]`). Not authored. | *Absent* |

---

## 🗄️ Dynamic IndexedDB Schema Management

`data-store` registers and operates on a single page-wide IndexedDB database (`ashlar_data_store` by default, or the name given in `data-ashlar-data-store-db`).

- **Origin Isolation (`data-ashlar-data-store-db`):** Browser IndexedDB is scoped per **origin**, not per URL path. When multiple Ashlar apps are hosted on the same origin (e.g. `/app-a` and `/app-b`), set a distinct `data-ashlar-data-store-db` per app so their stores and schema versions do not collide.
- **Page-Wide Agreement:** All `[data-ashlar-data-store]` elements on the same page share one connection. The first store that initializes fixes the database name (trimmed; blank values fall back to `ashlar_data_store` with a dev warning). Any subsequent store on the page declaring a different value logs a dev-mode warning and uses the already-open database.
- **No Automatic Migration:** Switching `data-ashlar-data-store-db` opens a fresh empty database (repopulated via SSR seed or `fullReload` / remote sync). Ashlar never renames or deletes the old database automatically — if you want to clean up the previous database, call `indexedDB.deleteDatabase('ashlar_data_store')` explicitly.
- **Dynamic Schema Discovery:** Upon initialization, the component scans the document for all `[data-ashlar-data-store]` elements. It collects their store names and index definitions.
- **Auto Upgrade:** If new stores or indexes are declared in the HTML markup, the component closes the active connection, increments the database version, and dynamically creates the missing stores and indexes in `onupgradeneeded`.
- **Initialization Failure:** If the browser does not support IndexedDB, or if database open/upgrade operations fail/are blocked, the component fails initialization, sets `initializationError`, and dispatches `ashlar-data-store:initialization-error`. There is no in-memory fallback; consumers are responsible for handling storage unavailability.

---

## 🔒 At-Rest AES-GCM Encryption

The store supports local record encryption to secure cached data in IndexedDB:

- **Activation:** Set a storage key by calling `window.Ashlar.setStorageKey(key, options)` or `window.Ashlar.ashlarDataStore.setStorageKey(key, options)` (aliases of `setCryptoKey`). Without `options.method`, the key is derived with unsalted SHA-256 for 3.x backward compatibility; new deployments should pass `{ method: 'pbkdf2', salt: '<app-specific-salt>' }`.
- **Indexable Payload:** Only the data properties of the record are encrypted using `AES-GCM` (using helper methods from `core`). The record's primary identifier `id` is preserved in plain text to allow IndexedDB index lookups and queries.
- **Automatic Decryption:** All queries and retrievals automatically decrypt records if a storage key is active.

---

## 🛠️ JS API (Access via `el.ashlarDataStore`)

Access the database layer directly via the `ashlarDataStore` property on the store container element:

```javascript
const storeEl = document.getElementById('documents');
const store = storeEl.ashlarDataStore;
```

### 1. In-Memory Query Engine

Queries execute against in-memory copies of the IndexedDB records for near-zero latency:

```javascript
const { data, total, filtered } = await store.getAll({
  sort: { field: 'updated_at', direction: 'desc' },
  filters: { status: ['Approved', 'Pending'] },
  search: 'ISO 27001',
  offset: 0,
  limit: 50
});
```

- **Natural Sorting:** Sorting uses `Intl.Collator` configured with `{ numeric: true, sensitivity: 'base' }` for natural alphabetical/numeric ordering. `null` and `undefined` values are correctly sorted to the end of the collection (or the beginning if sorting descending).
- **Filtering:** Exact, case-insensitive match, OR within a key, AND across keys. An array field matches if any element matches. `field[min]` / `field[max]` keys are inclusive numeric bounds on the first value (numbers or non-blank numeric strings; a blank or non-numeric limit matches nothing), and records without a finite number in that field are excluded while the bound is active.

```javascript
const { data } = await store.getAll({
	filters: { status: ['Approved'], 'updated_at[min]': ['1767225600'] }
});
```
- **Text Search:** Compares the lowercase query string against the lowercase values of fields declared under `data-ashlar-data-store-search-fields`.

### 2. Presenters / Decorators

Configure computed virtual fields that are dynamically appended to records when queried:

```javascript
store.setPresenters({
  computed: {
    size_display: record => (record.file_size / 1024).toFixed(1) + ' MB',
    full_name: record => `${record.first_name} ${record.last_name}`
  }
});
```

### 3. Public Properties & Methods

| Property/Method | Type / Return Type | Description |
|---|---|---|
| `getAll(options)` | `Promise<Object>` | Retrieves records. Options support `sort` (`{ field, direction }`), `filters` (`{ field: Array }`), `search` (`String`), `offset`, `limit`. Returns `{ data, total, filtered }`. |
| `getById(id)` | `Promise<Object\|null>` | Returns a single record (decorated with presenters) or `null`. |
| `count(filters)` | `Promise<Number>` | Returns the total count of records. If filters are provided, returns the filtered count. |
| `aggregate(field, fn)` | `Promise<Number>` | Performs aggregation. `fn` must be `'count'`, `'sum'`, or `'avg'`. |
| `settled` | `Promise<void>` (read-only) | Resolves when all local mutations, sync/page commits, and `fullReload` / `clearAll` resets queued up to the moment `settled` was read have finished (`created`, `updated`, `deleted`, or `mutation-error`). Does not wait for downstream DOM rendering or outbound network transport. Never rejects; read it again for operations queued later. |
| `setPresenters(presenters)` | `void` | Registers presenters (decorators) for computed fields. |
| `applySync(upserted, deleted, syncedAt, meta)` | `Promise<{ ok: boolean, error?: string }>` | Feeds synchronization delta updates into the cache. Resolves `{ ok: true }` on success, or `{ ok: false, error }` on failure while dispatching `ashlar-data-store:sync-error`. |
| `forceSync()` | `void` | Dispatches `ashlar-data-store:request-remote-sync` with the current last sync timestamp. |
| `fullReload()` | `Promise<void>` | Waits for a pending seed, clears the IndexedDB store, drops the seed, resets sync metadata, and triggers a sync. |
| `destroy()` | `void` | Cleans up the instance, removes event listeners, and deletes the DOM reference. |

---

## ⚡ DOM Events

### Mutation Commands (Listened to by the Store)

All mutations must be routed via DOM events. **Never invoke write methods directly.** The caller is responsible for supplying a `tempId` (e.g. `'_temp_' + crypto.randomUUID()`) when creating records:

```javascript
// Create record optimistically
store.dispatchEvent(new CustomEvent('ashlar-data-store:request-create', {
  detail: { 
    tempId: '_temp_abc123', 
    data: { title: 'New Document', status: 'Draft' } 
  }
}));

// Update record optimistically
// Note: If data.id is different from the target id, the store performs an atomic id-swap (rekey)
store.dispatchEvent(new CustomEvent('ashlar-data-store:request-update', {
  detail: { 
    id: '_temp_abc123', 
    data: { id: 42, title: 'Server Confirmed Document' } 
  }
}));

// Delete record optimistically
store.dispatchEvent(new CustomEvent('ashlar-data-store:request-delete', {
  detail: { id: 42 }
}));

// Bulk delete records optimistically
store.dispatchEvent(new CustomEvent('ashlar-data-store:request-bulk-delete', {
  detail: { ids: [42, 43, 44] }
}));
```

Every mutation command may include an opaque `requestId`. The store serializes
the write, persists record-count metadata, and then echoes that id on exactly
one terminal notification: `created` / `updated` / `deleted`, or
`mutation-error`. The protocol has no wall-clock timeout; lifecycle owners must
cancel their own pending receipts when they are destroyed.

An empty bulk-delete is an explicit no-op: it returns a resolved mutation,
emits `deleted {ids: []}`, and does not rewrite record-count metadata because
no local state changed.

For coordinator-to-store Command & Query Separation (CQS), the store also listens for:
- `ashlar-data-store:request-force-sync`: invokes `forceSync()` (`ashlar-data-store:request-remote-sync`) when not already syncing.
- `ashlar-data-store:request-apply-sync` `{ records, deletedIds, syncedAt, meta, respondWith? }`: queues `applySync()` in the FIFO write chain.
- `ashlar-data-store:request-apply-query` `{ records, meta, respondWith? }`: queues `applyQuery()` in the FIFO write chain and passes the decorated records promise to `respondWith(promise)`.

---

### Notifications (Emitted by the Store)

These events bubble up and can be listened to by coordinators or rendering views (`ashlar-table` / `list`):

| Event | `e.detail` payload | Description |
|---|---|---|
| `ashlar-data-store:initialized` | `{ store, hasCache, lastSyncedAt, count }` | Emitted once after IndexedDB connection opens. The instance's `ready` promise resolves after this state is committed. |
| `ashlar-data-store:initialization-error` | `{ store, error }` | IndexedDB could not be initialized. `ready` still resolves after `initializationError` is set, allowing a coordinator to route reads to its connector. |
| `ashlar-data-store:ready` | `{ store, count, source }` | Emitted when data is ready. `source` is `'cache'` (init) or `'server'` (first sync). |
| `ashlar-data-store:loaded` | `{ store, count }` | Emitted on initial load sync completion (first sync). |
| `ashlar-data-store:created` | `{ store, record, tempId, requestId? }` | Emitted after optimistic creation. |
| `ashlar-data-store:updated` | `{ store, record, previous, requestId? }` | Emitted after optimistic update or id-swap rekey. |
| `ashlar-data-store:deleted` | `{ store, id \| ids, requestId? }` | Emitted after optimistic delete or bulk delete. |
| `ashlar-data-store:synced` | `{ store, added, deleted, changed }` | Emitted after subsequent delta sync merges. |
| `ashlar-data-store:sync-error` | `{ store, error, status? }` | A sync failed (remote fetch or local storage commit). `status` is present on remote HTTP failures and omitted on local commit failures. |
| `ashlar-data-store:blocked` | `{ db }` | Emitted on document if an IndexedDB version upgrade is blocked by open connections in other tabs. |
| `ashlar-data-store:mutation-error` | `{ store, action, requestId, error }` | A serialized local mutation failed. `requestId` lets a coordinator correlate reconciliation failures. |

### Global System Events

| Event | Target | `e.detail` payload | Description |
|---|---|---|---|
| `ashlar-data-store:quota-exceeded` | `document` | `{ error }` | Emitted globally on `document` if database storage exceeds browser quotas. |

---

## 🌐 Global API (On `window.Ashlar.ashlarDataStore`)

| Static Method | Description |
|---|---|
| `window.Ashlar.ashlarDataStore.clearAll()` | Waits for pending seeds, then clears all records and metadata from all stores in the IndexedDB database and drops every seed. |
| `window.Ashlar.ashlarDataStore.setStorageKey(key)` | Sets the global cryptographic key for record encryption. |

---

## 🔧 Internals

Source: `components/data-store/data-store.js`.

### Shared IndexedDB connection

The page holds one `IDBDatabase` connection (`ashlar_data_store` by default, or the trimmed `data-ashlar-data-store-db` of the first initialized store) shared by every `[data-ashlar-data-store]` instance; each store scopes its own transactions by name via a shared `_getDb()`. `clearAll()` and `ashlar-data-store:blocked` (`{ db }`) operate on that configured database. A module-level `_stores` registry (`{name: instance}`) exists purely for lookup — it does not drive any cross-store sync.

### No self-sync

`_initStore` only emits `ashlar-data-store:initialized` — in every branch (cache present, empty, schema-mismatch-after-clear) — it never triggers a remote sync itself. Deciding WHEN to sync (on init, on `online`, on `visibilitychange`) is entirely `data-coordinator`'s job; the store keeps no visibility/online listeners of its own. `_triggerRemoteSync` (which dispatches `ashlar-data-store:request-remote-sync`) is reachable only through the two public commands `forceSync()` / `fullReload()` — always consumer-initiated, never automatic.

### Instance state

`storeEl.ashlarDataStore` carries `ready` (initialization promise),
`isInitialized` (metadata inspection completed), `initializationError` (the
IndexedDB failure, or `null`), `hasCache` (a local snapshot
exists, including an intentionally empty snapshot), `isLoaded` (the snapshot
is queryable), `isSyncing` (a remote-sync request is outstanding — set when
the store emits `ashlar-data-store:request-remote-sync`, cleared on `applySync`),
`lastSyncedAt` (the last sync watermark, passed to the coordinator as the
`since` field of that request event — the store itself never fetches), and
`totalCount`.

Local mutations are serialized per store instance. After the record write,
the store recounts and persists `_meta` before emitting the post-event. The
mutation chain waits for `ready` and for a seed to be stored; an unavailable
store, or a seed that could not be stored, emits `mutation-error`
instead of reporting a no-op write as successful.
Reconciliation commands may include a `requestId`; the same id is returned on
`created`/`updated`/`deleted` or `mutation-error`. `settled` is the tail of the
mutation chain: the coordinator reads it to deliver one refresh for a block of writes.

`hasCache` is deliberately not derived from `record_count`. A synchronized or
optimistically-mutated snapshot with zero rows is still authoritative local
state; treating it as "no cache" would allow a remote query to resurrect rows
that were just deleted. Only initialization without metadata, schema reset,
`clearAll`, and `fullReload` transition the instance back to no-snapshot state.

### Encryption pipeline

When a storage key is active: `_putRecord`/`_putBulk` keep `id` in plaintext (IndexedDB keys/indexes must stay queryable) and encrypt the rest of the payload with a fresh random 12-byte IV — `{ id, encrypted: true, iv, data }`. An unsynced record is identified solely by its `_temp_`-prefixed `id` (itself plaintext) — there is no separate pending/sync-state marker field. `_getAllRecords`/`_getRecord` decrypt in memory before a record reaches the in-memory sort/filter/search engine, so query behavior is identical whether encryption is active or not.

### DOM mutations

The store renders nothing. Its only DOM-side effects: attaches `request-*` listeners on the store element, writes `dom.ashlarDataStore = instance`, and dispatches `ashlar-data-store:*` events on the store element (`quota-exceeded` dispatches on `document` instead).

### Mutation error reconciliation

`data-store` has no concept of "confirm" or "revert" — a `request-update`/`request-delete` is applied unconditionally to the local cache. Reconciling server-side mutation errors (retry, drop, conflict-server-wins, auth-pause) is `data-coordinator`'s job — see [`components/data-coordinator/README.md`](../data-coordinator/README.md) §Error reconciliation policy.

### At-rest encryption reference

For encryption threat model and operational guidance, see [Security Architecture & Best Practices](../../docs/architecture/security.md).
