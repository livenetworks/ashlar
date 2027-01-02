---
name: api-connector
classification: simple
status: stable
domain: frontend
summary: A stateless RESTful API network connection driver.
source: components/api-connector/src/api-connector.js
tags: [network, REST, sync, fetch, debounce]
---

# 🔗 api-connector

> **Classification:** 🌐 Simple component / Remote DB Connection Driver  
> Applied to a gateway element (`<li data-ashlar-api-connector data-ashlar-api-connector-path="/api/path">`) inside a coordinator. It listens for request CustomEvents (`ashlar-api-connector:request-query`, `create`, `update`, `delete`), attaches a forced `X-LN-Response: data` header, and issues RESTful `fetch()` calls. Upon resolution, it parses JSON payloads and emits `ashlar-api-connector:fetched` or mutation response events to the parent coordinator.

---

## 1. Core Behavior & Responsibility

- Serves as the standard RESTful remote API network client connector for the local-first architecture.
- Translates incoming CustomEvents database commands into standard HTTP fetch requests.
- Appends required JSON configuration headers and dynamic `X-LN-Response: data` flags to queries.
- Dispatches responses or request errors as bubbled CustomEvents back to the DOM tree.
- Decouples remote storage paths from UI layers.
- Located in [`components/api-connector/src/api-connector.js`](../../components/api-connector/src/api-connector.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT preserve local cache copies** — delegated to [`data-store`](./data-store.md).
> - **Does NOT maintain outbox retries** — delegated to [`api-queue`](./api-queue.md).
> - **Does NOT track query states** — delegated to coordinators.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<div data-ashlar-api-connector="products"
     data-ashlar-api-base-url=""
     data-ashlar-api-path="/api/v1/products"
     id="products-connector">
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-api-connector` | Wrapper | `String` | — | Initializes the component and declares the driver namespace. |
| `data-ashlar-api-base-url` | Wrapper | `String` | — | Base HTTP URL address of backend API endpoint. |
| `data-ashlar-api-path` | Wrapper | `String` | — | Targeted query path resource name. |
| `data-ashlar-api-endpoint` | Wrapper | `String` | — | Alias for `data-ashlar-api-path`. |
| `data-ashlar-api-headers` | Wrapper | `String` | — | Comma-separated list or JSON object of custom HTTP headers. |
| `data-ashlar-api-param-offset` | Wrapper | `String` | `"offset"` | Configures URL parameter key for pagination offset (e.g. `"offset"`, `"skip"`, `"page_offset"`). |
| `data-ashlar-api-param-limit` | Wrapper | `String` | `"limit"` | Configures URL parameter key for page size limit (e.g. `"limit"`, `"take"`, `"page_size"`). |
| `data-ashlar-api-param-search` | Wrapper | `String` | `"search"` | Configures URL parameter key for search query term (e.g. `"search"`, `"q"`, `"query"`). |
| `data-ashlar-api-param-sort-field` | Wrapper | `String` | `"sort_by"` | Configures URL parameter key for sorting field name (e.g. `"sort_by"`, `"sort_field"`, `"order_by"`). |
| `data-ashlar-api-param-sort-dir` | Wrapper | `String` | `"sort_dir"` | Configures URL parameter key for sorting direction (e.g. `"sort_dir"`, `"order"`, `"dir"`). |
| `data-ashlar-api-connector-query-debounce` | Wrapper | `Integer` | `200` | Debounce delay in milliseconds before dispatching query requests. |

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarApiConnector.refreshConfig` | `()` | `void` | Reloads URL, path, and header configurations. |
| `element.ashlarApiConnector.cancel` | `(key?: String)` | `Boolean` | Aborts active in-flight request for the given key/element. |
| `element.ashlarApiConnector.fetchDelta` | `(since: String, targetEl?: Element)` | `Promise` | Fetches delta updates since sequence tag. |
| `element.ashlarApiConnector.query` | `(queryParams: Object, targetEl?: Element)` | `Promise` | Sends query request with pagination and filters. A call with `queryParams.offset` and a `targetEl` is tracked per `(targetEl, offset)`. |
| `element.ashlarApiConnector.create` | `(payload: Object, url?: String, idempotencyKey?: String)` | `Promise` | Sends POST request. |
| `element.ashlarApiConnector.update` | `(id: ID, payload: Object, expectedVersion?: Int, url?: String, idempotencyKey?: String)` | `Promise` | Sends PUT update. |
| `element.ashlarApiConnector.delete` | `(id: ID, url?: String, idempotencyKey?: String)` | `Promise` | Sends DELETE request. |
| `element.ashlarApiConnector.bulkDelete` | `(ids: Array, url?: String, idempotencyKey?: String)` | `Promise` | Sends POST/DELETE bulk request. |
| `element.ashlarApiConnector.destroy` | `()` | `void` | Aborts in-flight requests and unbinds all listeners. |

Per-call `url`: an absolute one (`https://host/tasks`, `//host/tasks`) is used as it is; any other is joined to `data-ashlar-api-base-url`. It is the complete resource URL: `update` and `delete` do not append the id to it, and `bulkDelete` does not append `bulk-delete`. The same holds for `detail.url` of the request events.

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-api-connector:request-sync` | Listens | No | Triggers delta updates query. | `{ since?: String, meta?: Object }` |
| `ashlar-api-connector:request-query` | Listens | No | Triggers structured query/pagination fetch. Debounce and in-flight cancellation are keyed per `meta.targetEl`; a query with `query.offset` set is keyed per `(targetEl, offset)`, so distinct pages of one view never supersede each other. | `{ query?: Object, meta?: Object }` |
| `ashlar-api-connector:request-cancel` | Listens | No | Aborts in-flight fetch or query for the target element/key. A paged request (`query.offset` set) is tracked per `(targetEl, offset)` and is not reached by `targetEl` alone. | `{ targetEl?: Element, key?: String, meta?: Object }` |
| `ashlar-api-connector:request-create` | Listens | No | Triggers document create request. | `{ data: Object, tempId: String, url?: String, idempotencyKey?: String, meta?: Object }` |
| `ashlar-api-connector:request-update` | Listens | No | Triggers document PUT edit. | `{ id: ID, data: Object, expected_version?: Int, url?: String, idempotencyKey?: String, meta?: Object }` |
| `ashlar-api-connector:request-delete` | Listens | No | Triggers document DELETE. | `{ id: ID, url?: String, idempotencyKey?: String, meta?: Object }` |
| `ashlar-api-connector:request-bulk-delete` | Listens | No | Triggers bulk document deletes. | `{ ids: Array, url?: String, idempotencyKey?: String, meta?: Object }` |
| `ashlar-api-connector:fetched` | Emits | No | Dispatched upon delta sync or query responses. | `{ data: Array, total?: Number, filtered?: Number, offset?: Number, queryGen?: Number, since?: String, meta: Object }` |
| `ashlar-api-connector:created` | Emits | No | Dispatched upon successful document creation. | `{ record: Object, tempId: String, message: String, meta: Object }` |
| `ashlar-api-connector:updated` | Emits | No | Dispatched upon successful document edit. | `{ record: Object, id: ID, message: String, meta: Object }` |
| `ashlar-api-connector:deleted` | Emits | No | Dispatched upon successful document deletion. | `{ response: Object, id: ID, message: String, meta: Object }` |
| `ashlar-api-connector:bulk-deleted` | Emits | No | Dispatched upon successful bulk deletion. | `{ response: Object, ids: Array, message: String, meta: Object }` |
| `ashlar-api-connector:error` | Emits | No | Dispatched upon HTTP or network errors (silent on AbortError). A failed page query carries the request's `meta` (including `kind` and `offset`). | `{ action: String, error: String, status: Int, conflictData?: Object, meta: Object }` |
| `ashlar-api-connector:config-changed` | Emits | No | Dispatched whenever `refreshConfig()` reloads URL, path, and header configuration (including on init). | `{ baseUrl: String, path: String, headers: Object, paramKeys: Object }` |

### Remote Filter Contract

- `filters` become `key=v1,v2` query parameters.
- Range bounds arrive as `field[min]=<record units>&field[max]=…` (Laravel: `$request->input('updated_at.min')`). Both are inclusive, and a missing bound is open. The server must apply the same semantics as the data-store.
- For an array column the server must apply "any of" to `tags=3,7`.

---

## 4. CSS Styling & Behavioral Concept

- **Headless Component:** `api-connector` is a logical wrapper with no UI footprint. It registers no styles or visual stylesheet.
- **Envelope Response unwrap:** Unwraps response envelopes checking if backend wraps payloads into `{message, content}` structures.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard
- Headless driver. Accessibility structures are not applicable.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Credentials leak:** Storing authorization secrets in `data-ashlar-api-headers` is highly discouraged due to XSS vulnerability. Always use HttpOnly session cookies.
> 2. **Cross-Origin Cookie issues:** Because `credentials` is set to `same-origin`, cookies will not be sent to external hosts. Use a Backend Proxy Gateway on the same host if required.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant Coordinator as data-coordinator
    participant Connector as api-connector JS
    participant Fetch as window.fetch
    participant Server as Backend API

    Coordinator->>Connector: dispatch ashlar-api-connector:request-update { id: 5, data: {...}, expected_version: 2 }
    Connector->>Connector: Refresh headers & config
    Connector->>Fetch: Call fetch('/v1/users/5', { method: 'PUT', headers, body })
    Fetch->>Server: Send HTTP PUT
    
    alt HTTP Success (200 OK)
        Server-->>Fetch: Return updated JSON record
        Fetch-->>Connector: Resolve JSON
        Connector->>Coordinator: dispatch ashlar-api-connector:updated { record, id: 5 }
    else HTTP Conflict (409 Conflict)
        Server-->>Fetch: Return conflict JSON { current_version: 3, ... }
        Fetch-->>Connector: Reject with error info
        Connector->>Coordinator: dispatch ashlar-api-connector:error { action: 'update', status: 409, conflictData }
    end
```

---

## 7. Related Components

- [`data-coordinator.md`](./data-coordinator.md) — Connects this driver to local cache stores.
- [`http.md`](./http.md) — HTTP engine wrapping fetch calls.
