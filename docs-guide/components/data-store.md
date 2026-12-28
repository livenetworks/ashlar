---
title: Data Store
summary: Browser-side IndexedDB cache for application records with instant local querying, inline JSON seeding, and optional AES-GCM encryption.
since: 3.0
category: Data & Network
order: 10
---

# Data Store

> **Data infrastructure** — Put `data-ashlar-data-store` on a hidden element with an `id` to cache application records locally in the browser's IndexedDB (`ashlar_data_store` by default, configurable per page via `data-ashlar-data-store-db`), answer instant search/filter/sort queries, and hold optimistic changes before the server responds.

## When to use it

- Keeping a working set of records in the browser so searching, filtering, sorting, and counting happen immediately without a network round-trip on every keystroke.
- Surviving page reloads and offline gaps when paired with [Data Coordinator](./data-coordinator.md) and [API Queue](./api-queue.md).
- If a dataset must always be queried live from the server without local caching (for example a 100,000-row audit log), either omit `Data Store` or add `data-ashlar-data-store-no-local-query`.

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

In most applications, place this element inside a [Data Coordinator](./data-coordinator.md) so syncing, form saves, and view updates happen automatically.

## How it works

1. **Automatic database setup:** The element's `id` becomes the IndexedDB object-store name inside the configured database (`ashlar_data_store` by default, or the name set via `data-ashlar-data-store-db`). On page load, Ashlar checks all `[data-ashlar-data-store]` elements and creates any missing stores or `data-ashlar-data-store-indexes` automatically. Once opened, `id`, `-indexes`, and `-db` are fixed for that session (changing them later sets `data-ashlar-data-store-frozen` as a dev warning). All stores on a page share one database name; if a later store declares a different `-db`, it warns in dev mode and shares the active connection.
2. **Instant local reads:** Views query the store via events or `getAll({ filters, search, sort, offset, limit })`, `getById(id)`, `count()`, and `aggregate()`. Any computed display fields registered via `setPresenters()` are attached on read. Filters compare exactly and ignore case: the values inside one key are alternatives (OR), different keys must all match (AND), and an array field (such as `tags`) matches when any of its elements matches. A key written `field[min]` or `field[max]` is an inclusive numeric bound on `field`, and only its first value is used. While a bound is active, records without a number in that field are left out, and a blank or non-numeric limit matches nothing.
3. **Ordered writes (`store.settled`):** Local creates, updates, deletes, and server sync merges run one after another in an internal queue so concurrent edits never overwrite each other out of order. Reading `store.settled` returns a `Promise` that resolves once all currently queued writes finish.
4. **Optional encryption at rest:** If your application sets a runtime key via `window.Ashlar.setStorageKey(secret)`, record payloads are encrypted in IndexedDB using 256-bit AES-GCM ([Crypto](./crypto.md)), leaving only `id` unencrypted as the lookup key.

## Examples

### Inline JSON seed for instant first paint

If your server renders the initial dataset inside a `<script type="application/json">` tag, `Data Store` serves reads from that JSON immediately on first paint while saving it to IndexedDB in the background:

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

### Querying with filters and a range

Read from the store after `ready` resolves. For records shaped like `{ id, name, plan, created_at }` (with `created_at` in Unix seconds), this returns Pro or Enterprise tenants created on or after 1 January 2026 (UTC):

```js
const store = document.getElementById('tenants').ashlarDataStore;
await store.ready;
const { data, filtered } = await store.getAll({
	filters: { plan: ['pro', 'enterprise'], 'created_at[min]': ['1767225600'] },
	sort: { field: 'name', direction: 'asc' }
});
```

A [Filter](./filter.md) range root produces exactly these `field[min]` / `field[max]` keys, so you rarely write them by hand.

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-data-store` | store element | presence (author) | — | Initializes the store; the element's `id` names the IndexedDB object store. |
| `data-ashlar-data-store-db` | store element | non-empty string (author) | `"ashlar_data_store"` | Sets the page-wide IndexedDB database name (useful when multiple apps share one origin). |
| `data-ashlar-data-store-indexes` | store element | comma-separated field names (author) | `""` | IndexedDB indexes created during database upgrade. |
| `data-ashlar-data-store-seed` | store element | element `id` or CSS selector (author) | — | Points to an external `<script type="application/json">` seed array. |
| `data-ashlar-data-store-stale` | store element | integer seconds \| `"never"` \| `"-1"` (author) | `300` | Staleness threshold in seconds read by [Data Coordinator](./data-coordinator.md). `0` = always stale; `"never"` or `"-1"` = never stale. |
| `data-ashlar-data-store-search-fields` | store element | comma-separated field names (author) | `""` | Record fields scanned during local `search` queries. |
| `data-ashlar-data-store-no-local-query` | store element | presence \| boolean (author) | `false` | Declines local query serving so the coordinator fetches from the remote connector. |
| `data-ashlar-data-store-frozen` | store element | attribute name (runtime) | — | Set by runtime if `data-ashlar-data-store`, `-db`, or `-indexes` is mutated after init. |

### Events

All emitted events bubble (`bubbles: true`). (`quota-exceeded` and `blocked` dispatch on `document`.)

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-data-store:request-create` | listens | no | `{ tempId, data, requestId? }` | Insert a local record keyed by `tempId`. |
| `ashlar-data-store:request-update` | listens | no | `{ id, data, requestId? }` | Update or rekey an existing record (`data.id` may replace `id`). |
| `ashlar-data-store:request-delete` | listens | no | `{ id, requestId? }` | Delete one record. |
| `ashlar-data-store:request-bulk-delete` | listens | no | `{ ids, requestId? }` | Delete multiple records. |
| `ashlar-data-store:request-force-sync` | listens | no | — | Emits `request-remote-sync` if not already syncing. |
| `ashlar-data-store:request-apply-sync` | listens | no | `{ records, deletedIds, syncedAt, meta?, respondWith? }` | Queues `applySync()` in the write chain. |
| `ashlar-data-store:request-apply-query` | listens | no | `{ records, meta?, respondWith? }` | Queues `applyQuery()` in the write chain. |
| `ashlar-data-store:request-sync-failed` | listens | no | `{ error, status }` | Clears `isSyncing` and emits `sync-error`. |
| `ashlar-data-store:request-remote-sync` | emits | no | `{ since }` | Asks the coordinator to pull server changes since `lastSyncedAt`. |
| `ashlar-data-store:initialized` | emits | no | `{ store, hasCache, lastSyncedAt, count, source? }` | Fired after init finishes (cache or seed). |
| `ashlar-data-store:ready` | emits | no | `{ store, count, source, meta? }` | Fired when cache, seed, or initial server sync is ready to read (`'seed'` \| `'cache'` \| `'server'`). |
| `ashlar-data-store:loaded` | emits | no | `{ store, count, meta }` | Fired on first `applySync` completion. |
| `ashlar-data-store:synced` | emits | no | `{ store, added, deleted, changed, meta }` | Fired on subsequent `applySync` completions. |
| `ashlar-data-store:created` | emits | no | `{ store, record, tempId, requestId? }` | Fired after a local create commits. |
| `ashlar-data-store:updated` | emits | no | `{ store, record, previous, requestId? }` | Fired after a local update commits. |
| `ashlar-data-store:deleted` | emits | no | `{ store, id \| ids, requestId?, missing? }` | Fired after a local delete or bulk delete commits. |
| `ashlar-data-store:mutation-error` | emits | no | `{ store, action, requestId?, error }` | Fired when a queued local write fails. |
| `ashlar-data-store:sync-error` | emits | no | `{ store, error, status? }` | Fired when `applySync` fails or `request-sync-failed` arrives. |
| `ashlar-data-store:initialization-error` | emits | no | `{ store, error }` | Fired when IndexedDB fails to open. |
| `ashlar-data-store:quota-exceeded` | emits | no | `{ error }` | Dispatched on `document` when browser storage quota is full. |
| `ashlar-data-store:blocked` | emits | no | `{ db }` | Dispatched on `document` when another open tab blocks a schema upgrade. |

### JavaScript API

Available on the element as `el.ashlarDataStore`, plus static helpers on `window.Ashlar.ashlarDataStore`.

| Member | Description |
|---|---|
| `ready` / `settled` | `ready`: init promise; `settled`: promise resolving after all currently queued writes finish (never rejects). |
| `isLoaded` / `canServe` / `isInitialized` / `hasCache` / `isSyncing` / `lastSyncedAt` / `totalCount` / `initializationError` / `noLocalQuery` | Read-only runtime status flags and counters. |
| `getAll(options?)` | Queries `{ filters, search, sort, offset, limit }`; resolves `{ data, total, filtered }`. |
| `getById(id)` | Resolves one record (with any registered presenters applied) or `null`. |
| `count(filters?)` | Resolves the total, or the number of records matching `filters` (same rules as `getAll`). |
| `aggregate(field, fn)` | Computes `'count'`, `'sum'`, or `'avg'`. |
| `setPresenters(presenters)` | Registers `{ computed: { fieldName: (rec) => val } }` display decorators. |
| `applySync(upserted, deletedIds, syncedAt, meta?)` | Merges server delta records and deletions into IndexedDB. |
| `applyQuery(upserted, meta?)` | Caches fetched page slices without marking the full dataset loaded. |
| `forceSync()` / `fullReload()` | Triggers a delta sync, or clears the store and forces a full re-sync. |
| `destroy()` | Aborts in-flight write transactions if possible, clears timers, removes listeners, and detaches. |
| `window.Ashlar.ashlarDataStore.clearAll()` | Clears all stores and metadata in the active IndexedDB database (call on user logout). |
| `window.Ashlar.ashlarDataStore.setStorageKey(secret, options?)` | Sets the in-memory AES-GCM encryption key (alias of `window.Ashlar.setStorageKey`). |

## Accessibility

Always mark the store element `hidden` so it stays out of visual layout, keyboard focus, and assistive technology trees.

## Common mistakes

- Omitting `id` on `[data-ashlar-data-store]` → the store cannot name its IndexedDB object store and logs a warning → always give it a unique `id`.
- Leaving `data-ashlar-data-store-search-fields` blank → local text searches match zero fields → list searchable fields explicitly (for example `"name,email"`).
- Dispatching `ashlar-data-store:request-create` manually without `tempId` → `Data Store` expects the caller (such as [Data Coordinator](./data-coordinator.md)) to pass `tempId` (for instance from `window.Ashlar.uuid()`).

## Related

- [Data Coordinator](./data-coordinator.md) — connects stores to API connectors, queues, forms, and views.
- [API Queue](./api-queue.md) — durable outbox for offline writes.
- [Crypto](./crypto.md) — AES-GCM encryption used when a storage key is configured.
