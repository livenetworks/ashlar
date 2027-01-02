---
title: API Connector
summary: Stateless REST fetch driver for syncing, querying, creating, updating, and deleting records over HTTP.
since: 3.0
category: Data & Network
order: 11
---

# API Connector

> `data-ashlar-api-connector` turns CustomEvent commands from a coordinator into `fetch()` requests against a REST endpoint and emits the parsed JSON responses back up the DOM.

## When to use it

- Connecting a [Data Coordinator](./data-coordinator.md) to a standard JSON REST API.
- For CouchDB `_changes` and `_rev` sync, use [CouchDB Connector](./couchdb-connector.md).
- For real-time server pushes over a persistent socket, pair or replace with [WebSocket Connector](./websocket-connector.md).

## Quick start

```html
<section data-ashlar-data-coordinator id="users-coordinator">
	<div data-ashlar-data-store id="users-store"></div>
	<div
		data-ashlar-api-connector
		data-ashlar-api-base-url="/api/v1"
		data-ashlar-api-path="/users"
		id="users-api">
	</div>
	<div data-ashlar-api-queue id="users-queue"></div>
</section>
```

## How it works

The connector has no UI and stores no records locally. It listens on its own element for `ashlar-api-connector:request-*` events, sends JSON requests with `credentials: 'same-origin'`, `Accept: application/json`, and `Content-Type: application/json`, and dispatches response events when `fetch()` settles.

- **Delta sync (`fetchDelta`):** `GET <base>/<path>?since=<cursor>`. Cancels any previous sync for the same view key.
- **Queries (`query`):** Debounced by `data-ashlar-api-connector-query-debounce` (default `200` ms; `0` runs immediately). Non-paged queries cancel previous in-flight queries per `meta.targetEl`; paged queries (`offset != null`) are tracked per `(targetEl, offset)` so fetching page 2 never aborts page 1.
- **Filter parameters:** each active filter key becomes one query parameter with its values joined by commas (`status=open,pending`). Keys without values are left out. A [Filter](./filter.md) range sends its bounds as keys of their own, in record units: `updated_at[min]=1767225600&updated_at[max]=1769990399` (sent URL-encoded as `updated_at%5Bmin%5D=…`; Laravel reads it as `$request->input('updated_at.min')`). Your server must apply the same rules as the local [Data Store](./data-store.md): values inside one key are alternatives (OR), keys combine with AND, both bounds are inclusive, a missing bound is open, and a filter on an array column matches when any element matches (`tags=3,7`).
- **Writes:** `create` sends `POST`, `update` sends `PUT` (including `expected_version` when provided), `delete` sends `DELETE` to `<base>/<path>/<id>`, and `bulk-delete` sends `DELETE` with `{ ids }` to `<base>/<path>/bulk-delete`. A `url` passed with a write is the complete URL: nothing is appended to it, and a relative one is joined to the base URL. An `idempotencyKey` adds an `X-Idempotency-Key` header. Responses wrapped in `{ content, message }` are unwrapped automatically.

## Examples

### Custom query parameter names and debounce

Match an existing backend's query parameter conventions without custom JavaScript.

```html
<div
	data-ashlar-api-connector
	data-ashlar-api-base-url="https://app.example.com/api"
	data-ashlar-api-path="/invoices"
	data-ashlar-api-param-offset="skip"
	data-ashlar-api-param-limit="take"
	data-ashlar-api-param-search="q"
	data-ashlar-api-param-sort-field="order_by"
	data-ashlar-api-param-sort-dir="order_dir"
	data-ashlar-api-connector-query-debounce="300">
</div>
```

### Custom headers

Pass extra headers as a JSON object string:

```html
<div
	data-ashlar-api-connector
	data-ashlar-api-path="/items"
	data-ashlar-api-headers='{"X-Tenant": "acme"}'>
</div>
```

## Contract

### Attributes

Changing any attribute below automatically reloads configuration and emits `ashlar-api-connector:config-changed`.

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-api-connector` | connector element | presence (author) | — | Initializes the REST API connector on the element. |
| `data-ashlar-api-base-url` | connector element | URL string (author) | `""` | Base URL prepended to paths. |
| `data-ashlar-api-path` | connector element | path string (author) | `""` | Resource path appended to the base URL. |
| `data-ashlar-api-endpoint` | connector element | path string (author) | `""` | Alias for `data-ashlar-api-path` when `data-ashlar-api-path` is not set. |
| `data-ashlar-api-headers` | connector element | JSON object string (author) | — | Extra HTTP headers parsed via `JSON.parse`. |
| `data-ashlar-api-param-offset` | connector element | string (author) | `"offset"` | Query parameter name for pagination offset. |
| `data-ashlar-api-param-limit` | connector element | string (author) | `"limit"` | Query parameter name for page size. |
| `data-ashlar-api-param-search` | connector element | string (author) | `"search"` | Query parameter name for text search. |
| `data-ashlar-api-param-sort-field` | connector element | string (author) | `"sort_field"` | Query parameter name for sort field. |
| `data-ashlar-api-param-sort-dir` | connector element | string (author) | `"sort_dir"` | Query parameter name for sort direction. |
| `data-ashlar-api-connector-query-debounce` | connector element | integer `>= 0` (author) | `200` | Milliseconds to wait before sending `request-query`. |

### Events

All emitted events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-api-connector:request-sync` | listens | no | `{ since?, meta? }` | Fetch delta changes since cursor. |
| `ashlar-api-connector:request-query` | listens | no | `{ query?, meta? }` | Run a debounced filtered/sorted/paged query. |
| `ashlar-api-connector:request-cancel` | listens | no | `{ targetEl?, key?, meta? }` | Abort an in-flight sync or query. |
| `ashlar-api-connector:request-create` | listens | no | `{ data, tempId?, url?, idempotencyKey?, meta? }` | Send a `POST` create request. |
| `ashlar-api-connector:request-update` | listens | no | `{ id, data, expected_version?, url?, idempotencyKey?, meta? }` | Send a `PUT` update request. |
| `ashlar-api-connector:request-delete` | listens | no | `{ id, url?, idempotencyKey?, meta? }` | Send a `DELETE` request for one record. |
| `ashlar-api-connector:request-bulk-delete` | listens | no | `{ ids, url?, idempotencyKey?, meta? }` | Send a `DELETE` request with `{ ids }` to `.../bulk-delete`, or to `url` as given. |
| `ashlar-api-connector:config-changed` | emits | no | `{ baseUrl, path, headers, paramKeys }` | After init or when configuration attributes change. |
| `ashlar-api-connector:fetched` | emits | no | `{ data, since?, total?, filtered?, offset?, queryGen?, meta }` | After a successful sync or query response. |
| `ashlar-api-connector:created` | emits | no | `{ record, tempId?, message, meta }` | After a successful create (`2xx`). |
| `ashlar-api-connector:updated` | emits | no | `{ record, id, message, meta }` | After a successful update (`2xx`). |
| `ashlar-api-connector:deleted` | emits | no | `{ response, id, message, meta }` | After a successful delete (`2xx`). |
| `ashlar-api-connector:bulk-deleted` | emits | no | `{ response, ids, message, meta }` | After a successful bulk delete (`2xx`). |
| `ashlar-api-connector:error` | emits | no | `{ action, error, status, data, conflictData?, id?, ids?, tempId?, since?, meta }` | HTTP error or network failure (`AbortError` is silent). `conflictData` is populated on `update` with status `409`. |

### JavaScript API

Available on the element as `el.ashlarApiConnector` (and alias `el.ashlarConnector`).

| Member | Description |
|---|---|
| `baseUrl` / `path` / `headers` / `paramKeys` / `queryDebounce` | Current resolved configuration. |
| `refreshConfig()` | Re-reads configuration attributes and emits `config-changed`. |
| `cancel(key)` | Aborts the in-flight request for `key`; returns `true` if aborted. |
| `fetchDelta(since, targetEl)` | Returns a `Promise` for `GET` delta sync. |
| `query(queryParams, targetEl)` | Returns a `Promise` for `GET` structured query. |
| `create(payload, url, idempotencyKey)` | Returns a `Promise` for `POST`. |
| `update(id, payload, expectedVersion, url, idempotencyKey)` | Returns a `Promise` for `PUT`. |
| `delete(id, url, idempotencyKey)` | Returns a `Promise` for `DELETE`. |
| `bulkDelete(ids, url, idempotencyKey)` | Returns a `Promise` for `DELETE .../bulk-delete`, or for `url` as given. |
| `destroy()` | Aborts in-flight requests, clears debounce timers, and removes listeners. |

## Accessibility

This is a headless network driver with no rendered UI.

## Common mistakes

- Passing bearer secrets inside `data-ashlar-api-headers` → visible in HTML/DOM to any script → prefer `HttpOnly` session cookies with `same-origin` requests.
- Passing semicolon-delimited headers instead of JSON → `parseHeaders` uses `JSON.parse` and logs an error → pass a valid JSON object string.
- Expecting `request-update` with an explicit `url` to append `id` → explicit `url` is used verbatim as the full resource URL → include the record ID in `url` when overriding it.

## Related

- [Data Coordinator](./data-coordinator.md) — wires connectors, stores, and queues together.
- [API Queue](./api-queue.md) — durable IndexedDB outbox for offline writes.
- [CouchDB Connector](./couchdb-connector.md) — CouchDB adapter for the same coordinator events.
- [WebSocket Connector](./websocket-connector.md) — live push channel and socket transport.
