---
title: Data Store
summary: Local-first IndexedDB cache supporting inline JSON seeds, queries, aggregations, presenters, and AES-GCM encryption.
since: 3.0
order: 50
---

# Data Store

> Put `data-ashlar-data-store` on a hidden element with an `id` to store records locally in IndexedDB (`ashlar_data_store`), answer filtered/sorted queries, and accept optimistic writes and server delta syncs.

## When to use it

- Caching datasets locally in the browser for instant filtering/sorting, offline survival, or optimistic UI mutations.
- Usually wrapped inside a [Data Coordinator](./data-coordinator.md), though it can also be seeded and queried standalone.
- If you never want local caching and only want live server queries, omit `data-store` or add `data-ashlar-data-store-no-local-query`.

## Quick start

```html
<div
	id="tasks"
	data-ashlar-data-store
	data-ashlar-data-store-indexes="status,priority"
	data-ashlar-data-store-search-fields="title,owner"
	hidden>
</div>
```

## How it works

The store's IndexedDB object store name is taken from the element's `id`. On boot, all `[data-ashlar-data-store]` elements on the page are checked against IndexedDB `ashlar_data_store` and upgraded if any store or index is missing. Schema attributes (`id` and `data-ashlar-data-store-indexes`) are fixed once opened; editing them after init sets `data-ashlar-data-store-frozen` as a dev diagnostic.

Reads (`getAll`, `getById`, `count`, `aggregate`) run over local records and apply any presenters set via `setPresenters({ computed })`. When `window.Ashlar.setStorageKey(secret)` has been called, payloads are encrypted with 256-bit AES-GCM via [Crypto](./crypto.md), leaving only `id` unencrypted as the IndexedDB key.

Writes (`request-create`, `request-update`, `request-delete`, `request-bulk-delete`, `applySync`, `applyQuery`, `fullReload`) run in a serialized promise chain (`store.settled` resolves when all currently queued writes finish).

## Examples

### Server-rendered JSON seed for zero-latency first paint

Embed a `<script type="application/json">` array (inside the store, or referenced via `data-ashlar-data-store-seed`). Reads answer from the seed immediately while IndexedDB persists in the background.

```html
<ul id="tenants" data-ashlar-data-store data-ashlar-data-store-search-fields="name,slug" hidden>
	<script type="application/json">
		[
			{ "id": 1, "name": "Acme Corp", "slug": "acme" },
			{ "id": 2, "name": "Globex", "slug": "globex" }
		]
	</script>
</ul>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-data-store` | store element | presence (author) | — | Initializes the store; the element's `id` names the IndexedDB object store. |
| `data-ashlar-data-store-indexes` | store element | comma-separated field names (author) | `""` | IndexedDB indexes created during database upgrade. |
| `data-ashlar-data-store-seed` | store element | element `id` or CSS selector (author) | — | Points to an external `<script type="application/json">` seed array. |
| `data-ashlar-data-store-stale` | store element | integer seconds \| `"never"` \| `"-1"` (author) | `300` | Staleness threshold read by [Data Coordinator](./data-coordinator.md). |
| `data-ashlar-data-store-search-fields` | store element | comma-separated field names (author) | `""` | Record fields scanned during local `search` queries. |
| `data-ashlar-data-store-no-local-query` | store element | presence \| boolean (author) | `false` | Declines local query serving so the coordinator fetches from the remote connector. |
| `data-ashlar-data-store-frozen` | store element | attribute name (runtime) | — | Written in runtime if `data-ashlar-data-store` or `-indexes` is edited after init. |

### Events

All emitted events bubble (`bubbles: true`). (`quota-exceeded` and `blocked` dispatch on `document`.)

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-data-store:request-create` | listens | no | `{ tempId, data, requestId? }` | Optimistically insert a record keyed by `tempId`. |
| `ashlar-data-store:request-update` | listens | no | `{ id, data, requestId? }` | Update or rekey an existing record (`data.id` may replace `id`). |
| `ashlar-data-store:request-delete` | listens | no | `{ id, requestId? }` | Delete one record. |
| `ashlar-data-store:request-bulk-delete` | listens | no | `{ ids, requestId? }` | Delete multiple records. |
| `ashlar-data-store:request-force-sync` | listens | no | — | Emits `request-remote-sync` if not already syncing. |
| `ashlar-data-store:request-apply-sync` | listens | no | `{ records, deletedIds, syncedAt, meta?, respondWith? }` | Queue `applySync()` in the mutation chain. |
| `ashlar-data-store:request-apply-query` | listens | no | `{ records, meta?, respondWith? }` | Queue `applyQuery()` in the mutation chain. |
| `ashlar-data-store:request-sync-failed` | listens | no | `{ error, status }` | Clears `isSyncing` and emits `sync-error`. |
| `ashlar-data-store:request-remote-sync` | emits | no | `{ since }` | Asks the coordinator to pull remote changes since `lastSyncedAt`. |
| `ashlar-data-store:initialized` | emits | no | `{ store, hasCache, lastSyncedAt, count, source? }` | After init finishes (cache or seed). |
| `ashlar-data-store:ready` | emits | no | `{ store, count, source, meta? }` | When cache, seed, or initial server sync is ready to read (`source`: `'seed'` \| `'cache'` \| `'server'`). |
| `ashlar-data-store:loaded` | emits | no | `{ store, count, meta }` | On first `applySync` completion. |
| `ashlar-data-store:synced` | emits | no | `{ store, added, deleted, changed, meta }` | On subsequent `applySync` completions. |
| `ashlar-data-store:created` | emits | no | `{ store, record, tempId, requestId? }` | After local create commits. |
| `ashlar-data-store:updated` | emits | no | `{ store, record, previous, requestId? }` | After local update commits. |
| `ashlar-data-store:deleted` | emits | no | `{ store, id \| ids, requestId?, missing? }` | After local delete or bulk delete commits. |
| `ashlar-data-store:mutation-error` | emits | no | `{ store, action, requestId?, error }` | When a queued local mutation fails. |
| `ashlar-data-store:sync-error` | emits | no | `{ store, error, status? }` | When `applySync` fails or `request-sync-failed` arrives. |
| `ashlar-data-store:initialization-error` | emits | no | `{ store, error }` | When IndexedDB fails to open. |
| `ashlar-data-store:quota-exceeded` | emits | no | `{ error }` | On `document` when browser storage quota is exceeded. |
| `ashlar-data-store:blocked` | emits | no | `{ db }` | On `document` when another tab blocks an IndexedDB version upgrade. |

### JavaScript API

Available on the store element as `el.ashlarDataStore`, plus static helpers on `window.Ashlar.ashlarDataStore`.

| Member | Description |
|---|---|
| `ready` / `settled` | `ready`: init promise; `settled`: read-only getter returning a promise for all currently queued writes (never rejects). |
| `isLoaded` / `canServe` / `isInitialized` / `hasCache` / `isSyncing` / `lastSyncedAt` / `totalCount` / `initializationError` / `noLocalQuery` | Runtime store status flags and counters. |
| `getAll(options?)` | Queries `{ filters, search, sort, offset, limit }`; resolves `{ data, total, filtered }`. |
| `getById(id)` | Resolves one decorated record or `null`. |
| `count(filters?)` | Resolves total or filtered record count. |
| `aggregate(field, fn)` | Computes `'count'`, `'sum'`, or `'avg'`. |
| `setPresenters(presenters)` | Registers `{ computed: { fieldName: (rec) => val } }` field decorators. |
| `applySync(upserted, deletedIds, syncedAt, meta?)` | Merges delta records and deletions into IndexedDB. |
| `applyQuery(upserted, meta?)` | Caches fetched page records without marking cache as fully loaded. |
| `forceSync()` / `fullReload()` | Triggers sync, or clears the store and forces a full re-sync. |
| `destroy()` | Aborts in-flight write tx if possible, clears timers, removes listeners, and detaches. |
| `window.Ashlar.ashlarDataStore.clearAll()` | Clears all open stores and metadata in `ashlar_data_store`. |
| `window.Ashlar.ashlarDataStore.setStorageKey(secret, options?)` | Sets the AES-GCM key (alias of `window.Ashlar.setStorageKey`). |

## Accessibility

Add `hidden` to the store container so it has no layout box and stays out of keyboard and screen reader trees.

## Common mistakes

- Omitting `id` on `[data-ashlar-data-store]` → the store logs a missing-id warning and cannot create an IndexedDB store → always give it a unique `id`.
- Leaving `data-ashlar-data-store-search-fields` empty → local text search returns zero matches across fields → list searchable fields explicitly.
- Dispatching `request-create` without `tempId` → `data-store` does not generate IDs → always supply `tempId` (for example from `uuid()`).

## Related

- [Data Coordinator](./data-coordinator.md) — wires stores to connectors, queues, and views.
- [API Queue](./api-queue.md) — durable outbox for offline mutations.
- [Crypto](./crypto.md) — AES-GCM encryption used when a storage key is set.
