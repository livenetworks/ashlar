---
title: CouchDB Connector
summary: Network driver that bridges Data Coordinator events to CouchDB _changes delta sync and revisioned document operations.
since: 3.0
category: Data & Network
order: 12
---

# CouchDB Connector

> `data-ashlar-couchdb-connector` connects a [Data Coordinator](./data-coordinator.md) to a CouchDB or PouchDB endpoint, handling `_changes` delta sync, automatic `_rev` lookup, and `id` ↔ `_id` mapping.

## When to use it

- Syncing a local-first [Data Store](./data-store.md) with an Apache CouchDB database or compatible proxy.
- For standard REST JSON APIs, use [API Connector](./api-connector.md).
- For real-time push streams, use [WebSocket Connector](./websocket-connector.md).

## Quick start

```html
<section data-ashlar-data-coordinator id="notes-coordinator">
	<div data-ashlar-data-store id="notes-store"></div>
	<div
		data-ashlar-couchdb-connector
		data-ashlar-couchdb-url="http://127.0.0.1:5984"
		data-ashlar-couchdb-db="notes"
		id="notes-connector">
	</div>
</section>
```

## How it works

On mount (and when URL, database, auth, or header attributes change), the connector builds its request configuration with `credentials: 'same-origin'` and listens for `ashlar-couchdb-connector:request-*` events.

- **Delta sync (`fetchDelta`):** queries `GET /{url}/{db}/_changes?include_docs=true&feed=normal` (plus `&since=...`), maps `doc._id` to `id`, separates deleted doc IDs into `deleted`, and returns `synced_at: last_seq`. Only active delta fetches use an `AbortController` aborted on `destroy()`; mutations are allowed to complete.
- **Revisions:** `update` and `delete` use `payload._rev` (or `expected_version` / `rev`) if supplied; otherwise they fetch the document first (`GET /{db}/{id}`) to read `_rev` and send `If-Match` or `?rev=`. HTTP `409` responses emit `ashlar-couchdb-connector:error` with `conflictData`.
- **Bulk delete:** resolves current `_rev` values via `POST /{db}/_all_docs` and sends `{ docs: [{ _id, _rev, _deleted: true }] }` to `POST /{db}/_bulk_docs`.
- **Idempotency & envelopes:** mutation requests forward `idempotencyKey` via an `Idempotency-Key` header and unwrap proxy `{ content, message }` envelopes if present.

## Examples

### Custom headers via JSON

```html
<div
	data-ashlar-couchdb-connector
	data-ashlar-couchdb-url="/couch-proxy"
	data-ashlar-couchdb-db="invoices"
	data-ashlar-couchdb-headers='{"X-Workspace": "eu-west"}'>
</div>
```

## Contract

### Attributes

Changing any configuration attribute reloads config and emits `ashlar-couchdb-connector:config-changed`.

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-couchdb-connector` | connector element | presence (author) | — | Initializes the CouchDB connector. |
| `data-ashlar-couchdb-url` | connector element | URL string (author) | `""` | Base server URL (or same-origin proxy path). |
| `data-ashlar-couchdb-db` | connector element | string (author) | `""` | Target CouchDB database name. |
| `data-ashlar-couchdb-auth` | connector element | `Authorization` header string (author) | `""` | Optional auth header value (triggers a security warning; prefer session cookies). |
| `data-ashlar-couchdb-headers` | connector element | JSON object string (author) | `""` | Extra HTTP headers parsed via `JSON.parse`. |

### Events

All emitted events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-couchdb-connector:request-sync` | listens | no | `{ since?, meta? }` | Pull `_changes` since `since` sequence. |
| `ashlar-couchdb-connector:request-create` | listens | no | `{ data, tempId?, idempotencyKey?, meta? }` | Create a document via `POST /{db}`. |
| `ashlar-couchdb-connector:request-update` | listens | no | `{ id, data, expected_version?, idempotencyKey?, meta? }` | Update a document via `PUT /{db}/{id}`. |
| `ashlar-couchdb-connector:request-delete` | listens | no | `{ id, rev?, idempotencyKey?, meta? }` | Delete a document via `DELETE /{db}/{id}?rev=...`. |
| `ashlar-couchdb-connector:request-bulk-delete` | listens | no | `{ ids, idempotencyKey?, meta? }` | Bulk delete documents via `_all_docs` + `_bulk_docs`. |
| `ashlar-couchdb-connector:config-changed` | emits | no | `{ url, db, auth, headers }` | After init or config reload (`auth` is `'[REDACTED]'` if set). |
| `ashlar-couchdb-connector:fetched` | emits | no | `{ data, since, meta }` | After `_changes` resolves (`data` contains `{ data, deleted, synced_at }`). |
| `ashlar-couchdb-connector:created` | emits | no | `{ record, tempId?, message, meta }` | After create succeeds with assigned `id` and `_rev`. |
| `ashlar-couchdb-connector:updated` | emits | no | `{ record, id, message, meta }` | After update succeeds with new `_rev`. |
| `ashlar-couchdb-connector:deleted` | emits | no | `{ response, id, message, meta }` | After delete succeeds. |
| `ashlar-couchdb-connector:bulk-deleted` | emits | no | `{ response, ids, message, meta }` | After `_bulk_docs` deletion succeeds. |
| `ashlar-couchdb-connector:error` | emits | no | `{ action, error, status, data?, conflictData?, id?, ids?, tempId?, since?, meta }` | On HTTP failure (`AbortError` on sync is silent; `409` sets `conflictData`). |

### JavaScript API

Available on the element as `el.ashlarCouchDbConnector` (and alias `el.ashlarConnector`).

| Member | Description |
|---|---|
| `url` / `db` / `auth` / `headers` | Current resolved configuration. |
| `refreshConfig()` | Re-reads attributes and emits `config-changed`. |
| `fetchDelta(since)` | Returns a `Promise` resolving `{ data, deleted, synced_at }`. |
| `create(payload, idempotencyKey)` | Returns a `Promise` resolving the created record. |
| `update(id, payload, idempotencyKey)` | Returns a `Promise` resolving the updated record. |
| `delete(id, rev, idempotencyKey)` | Returns a `Promise` resolving the delete response. |
| `bulkDelete(ids, idempotencyKey)` | Returns a `Promise` resolving `{ ok, results?, deletedCount }`. |
| `destroy()` | Aborts any in-flight delta fetch, removes listeners, and detaches the instance. |

## Accessibility

This is a headless connector with no DOM output.

## Common mistakes

- Putting Basic Auth credentials into `data-ashlar-couchdb-auth` or `data-ashlar-couchdb-headers` → visible in HTML/DOM to any script → terminate auth behind a same-origin proxy using `HttpOnly` cookies.
- Passing semicolon-delimited headers instead of JSON → `parseHeaders` uses `JSON.parse` → pass valid JSON.
- Connecting directly to a cross-origin CouchDB port without CORS configured → browser blocks preflight/cookie requests → enable CORS or use a same-origin proxy.

## Related

- [Data Coordinator](./data-coordinator.md) — coordinates stores, queues, and connectors.
- [API Connector](./api-connector.md) — RESTful JSON connector.
- [Data Store](./data-store.md) — local IndexedDB cache.
