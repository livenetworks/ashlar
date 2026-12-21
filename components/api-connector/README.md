# `data-ashlar-api-connector`

> Applied to a gateway element (`<li data-ashlar-api-connector data-ashlar-api-connector-path="/api/path">`) inside a coordinator. It listens for request CustomEvents (`ashlar-api-connector:request-query`, `create`, `update`, `delete`), attaches a forced `X-LN-Response: data` header, and issues RESTful `fetch()` calls. Upon resolution, it parses JSON payloads and emits `ashlar-api-connector:data` or mutation response events to the parent coordinator.

A zero-dependency, Local-First sync transport component that implements the Transport Gateway pattern of Ashlar.

This component encapsulates all connection parameters (base URLs, auth tokens, headers, paths) and provides a declarative, event-driven, or programmatic way to talk to any RESTful or JSON API backend. It isolates networking concerns completely, making your cache store (`data-ashlar-data-store`) and visual presentation layers fully network-agnostic.

---

## 🔒 Forced `X-LN-Response: data` Header

Every request (`fetchDelta`, `create`, `update`, `delete`, `bulkDelete`) sends
`X-LN-Response: data` in addition to any configured `data-ashlar-api-headers`.
This header is **forced** — it rides on all five verbs via a single internal
helper and cannot be removed or overridden by consumer-supplied headers. The
backend uses it to select a JSON "data" response mode; it doubles as a CSRF
guard.

Queued mutation commands may also provide `idempotencyKey`. The connector
forwards it as `Idempotency-Key`; direct/non-queued calls omit it. Servers
should persist the first result for a key so lease recovery can safely retry a
request after a client crash.

## ⚠️ Unified 4xx / 5xx Body Parsing

Every non-2xx response (not just 409) has its JSON body parsed best-effort
and attached to the rejected error as `err.data` (`null` if the body isn't
parseable JSON), alongside `err.status`. This means server validation
messages (422, etc.) survive on every verb, not just conflict responses.

## `update(id, payload, expectedVersion, url)` — optional third/fourth argument

`update` accepts an optional third argument. When provided (not `null`/
`undefined`), the connector merges it into the outgoing PUT body as
`expected_version`: `payload = Object.assign({}, payload, { expected_version: expectedVersion })`.
This is a single merge point — the `ashlar-api-connector:request-update` event
path passes `detail.expected_version` straight through to it, so there is
no second place version-locking logic lives. The optional fourth argument,
`url`, when present, is treated as the COMPLETE resource URL for that call
— it already carries the record id (e.g. a form's resolved `action`
`/documents/42`), so `update()` does NOT append the id again (symmetric
with `create()`). Only the `path` fallback (no `url` given) appends the id.

```javascript
// Programmatic call with version lock
connector.update(42, { title: 'Updated title' }, 3)
    .then(record => console.log('Updated record:', record));
```

---

## Declarative DOM Setup

Place the connector inside your parent coordinator element alongside your store:

```html
<ul data-ashlar-data-coordinator="documents" hidden>
    <!-- Storage Layer Cache (Blind to networking) -->
    <li data-ashlar-data-store 
        data-ashlar-data-store-indexes="status,updated_at">
    </li>

    <!-- Transport Gateway (REST / API Connector) -->
    <li data-ashlar-api-connector
         data-ashlar-api-base-url="https://api.livenetworks.com/v1"
         data-ashlar-api-path="/documents"
         data-ashlar-api-headers='{"Authorization": "Bearer tok_123"}'>
    </li>
</ul>
```

---

## Attributes

All attributes are dynamically observed. Any runtime changes to these attributes instantly update the connector's internal configurations.

| Attribute | Category | Description |
|-----------|----------|-------------|
| `data-ashlar-api-connector` | Selector | Creates the component instance. Optional value serves as name. |
| `data-ashlar-api-base-url` | Connection | The base URL of the API gateway (e.g. `https://api.example.com/v1` or `/api`). |
| `data-ashlar-api-path` | Connection | Resource path endpoint (e.g. `/documents`). |
| `data-ashlar-api-endpoint` | Connection | Alias for `data-ashlar-api-path`. |
| `data-ashlar-api-headers` | Credentials | JSON-formatted string of request headers (e.g. `{"Authorization": "Bearer tok_123"}`). |
| `data-ashlar-api-param-offset` | Parameters | Query parameter name for pagination offset (default: `'offset'`). |
| `data-ashlar-api-param-limit` | Parameters | Query parameter name for pagination page size (default: `'limit'`). |
| `data-ashlar-api-param-search` | Parameters | Query parameter name for text search filter (default: `'search'`). |
| `data-ashlar-api-param-sort-field` | Parameters | Query parameter name for sort field (default: `'sort_by'`). |
| `data-ashlar-api-param-sort-dir` | Parameters | Query parameter name for sort direction (default: `'sort_dir'`). |
| `data-ashlar-api-connector-query-debounce="ms"` | Connection | Debounce delay in milliseconds for `request-query` events. Default `200` ms. Set to `0` to disable. Mutations (create/update/delete) are never debounced. |

---

## JavaScript API Methods

You can access the instance methods directly on the element via the `.ashlarApiConnector` or `.ashlarConnector` properties:

```javascript
const connectorEl = document.querySelector('[data-ashlar-api-connector]');
const connector = connectorEl.ashlarApiConnector; // or connectorEl.ashlarConnector

// 1. Fetch changed records since a Unix timestamp (delta protocol)
connector.fetchDelta(1736952600)
    .then(data => console.log('Sync arrays loaded:', data));

// 2. Create a new record
connector.create({ title: 'New Document', status: 'Draft' })
    .then(record => console.log('Created record:', record));

// 3. Update an existing record
connector.update(42, { title: 'Updated Title' })
    .then(record => console.log('Updated record:', record));

// 4. Delete a record
connector.delete(42)
    .then(res => console.log('Deleted:', res));

// 5. Bulk Delete records
connector.bulkDelete([17, 23])
    .then(res => console.log('Bulk deleted:', res));

// 6. Cancel in-flight query / fetch
connector.cancel('query'); // or connector.cancel(targetEl)
```

---

## Filter parameters (remote contract)

- `filters` become `key=v1,v2` query parameters.
- Range bounds arrive as `field[min]=<record units>&field[max]=…` (Laravel: `$request->input('updated_at.min')`). Both are inclusive, and a missing bound is open.
- For an array column the server must apply "any of" to `tags=3,7`.

---

## Query Debounce

Remote query requests (`ashlar-api-connector:request-query`) are debounced per key using a **leading-edge-then-coalesce** strategy:

- The **first** query for an idle key fires immediately (no waiting).
- Rapid follow-up queries for the same key within the debounce window are coalesced: only the latest one fires when the window closes.
- An isolated query (e.g. initial page load, a single filter change) is always instant.

The delay defaults to **300 ms** and is overridable via `data-ashlar-api-connector-query-debounce="<ms>"` on the connector element. Set to `0` to disable debouncing entirely.

Mutations (`create`, `update`, `delete`, `bulk-delete`) are never debounced — they fire immediately every time.

Debounce timers and in-flight fetches are keyed per `meta.targetEl`. A query that carries an `offset` (one page of a windowed view) is keyed per `(targetEl, offset)` instead, so two different pages of one view run independently; a repeat of the same page still coalesces into the latest one and supersedes the earlier fetch. A query without `offset` keeps the per-`targetEl` key.

---

## DOM Events

### Commands (Dispatched TO the connector)

You can trigger mutations and fetches asynchronously by dispatching standard events directly on the connector DOM element.

| Event | `detail` Payload | Description |
|-------|------------------|-------------|
| `ashlar-api-connector:request-sync` | `{ since, meta }` | Triggers a delta fetch request. |
| `ashlar-api-connector:request-query` | `{ query, meta }` | Triggers a structured query/pagination request. |
| `ashlar-api-connector:request-cancel` | `{ targetEl?, key?, meta? }` | Aborts active in-flight request for target element or key. A paged request (`query.offset` set) is tracked per page and is not reached by `targetEl` alone. |
| `ashlar-api-connector:request-create` | `{ data, tempId, url, idempotencyKey?, meta }` | Triggers a creation request. |
| `ashlar-api-connector:request-update` | `{ id, data, expected_version, url, idempotencyKey?, meta }` | Triggers a PUT update (supports 409 conflict checks). |
| `ashlar-api-connector:request-delete` | `{ id, url, idempotencyKey?, meta }` | Triggers a deletion request. |
| `ashlar-api-connector:request-bulk-delete` | `{ ids, url, idempotencyKey?, meta }` | Triggers a bulk-deletion request. |

`url` is optional — when present, it replaces the connector's own `path`
for that call (still joined with `data-ashlar-api-base-url`). For `update`,
`delete`, and `bulk-delete`, a supplied `url` is the complete resource URL
already carrying the id — the connector does not append the id a second
time (create has no id to append; delete/bulk-delete currently receive no
url in practice). `meta` is
opaque, default `null`, echoed untouched on the response.

`url` is same-origin-relative by convention (it originates from a form's
HTML `action` attribute) and always passes through the same `buildUrl()`
join as `path` — `data-ashlar-api-base-url` still prepends when configured.

### Notifications (Emitted BY the connector)

The connector dispatches bubbles-enabled events to notify parent coordinators of response states.

| Event | `detail` Payload | Description |
|-------|------------------|-------------|
| `ashlar-api-connector:fetched` | `{ data, since, meta }` | Dispatched upon successful fetch completion. Echoes `detail.meta` from the triggering request untouched, `null` if not provided. |
| `ashlar-api-connector:created` | `{ record, tempId, message, meta }` | Dispatched upon successful server record confirmation. `record` is the unwrapped `content` (or the bare body — see envelope below). `message` is opaque, `null` if absent. Echoes `detail.meta` untouched, `null` if not provided. |
| `ashlar-api-connector:updated` | `{ record, id, message, meta }` | Dispatched upon successful server update confirmation. Same `record`/`message` unwrap as `:created`. Echoes `detail.meta` untouched, `null` if not provided. |
| `ashlar-api-connector:deleted` | `{ response, id, message, meta }` | Dispatched upon successful server deletion. `response` is the (possibly null) parsed body; `message` is `null` on a 204. Echoes `detail.meta` untouched, `null` if not provided. |
| `ashlar-api-connector:bulk-deleted`| `{ response, ids, message, meta }` | Dispatched upon successful server bulk deletion. Same `message` pass-through as the others. Echoes `detail.meta` untouched, `null` if not provided. |
| `ashlar-api-connector:error` | `{ action, error, status, ..., meta }` | Dispatched on failures. Includes `conflictData` if status is 409. `status` is always present (`0` for network failure). Echoes `detail.meta` from the triggering request untouched, `null` if not provided. |
| `ashlar-api-connector:config-changed` | `{ baseUrl, path, headers }` | Dispatched when configuration attributes are mutated. |

---

## Mutation Response Envelope

The three mutation response handlers (`create`/`update`/`delete`, and
`bulk-delete` for symmetry) presence-check the parsed JSON body for an
optional `{ message, content }` envelope, mirroring the unwrap `ajax`
already does for HTML fragment responses (`ajax.js:160` `if (data.content)`):

```json
{
  "message": { "type": "success", "title": "Saved", "body": "Document created" },
  "content": { "id": 42, "title": "New Document", "status": "Draft" }
}
```

- **`content`** — the record payload. `ashlar-api-connector:created`/`:updated`
  unwrap `body.content` (presence-checked with `!== undefined`) into
  `detail.record`; if the response has no `content` key, the bare body is
  used as-is (back-compat with a plain-record response).
- **`content` duality** — this is the *same* envelope shape `ajax` consumes,
  just with a different content type: `ajax` treats `content` as an
  `{ targetId: html }` map for DOM fragment swaps, while `api-connector`
  treats it as JSON record data. One envelope, two consumers, two
  interpretations of the payload.
- **`message` PRESENCE = toast opt-in.** If `message` is absent (or the whole
  body has no envelope), `detail.message` is `null` and nothing renders. There
  is no hardcoded toast text at the connector layer — the backend authors
  the entire user-facing string.
- **The connector passes `message` opaquely** — it does not read `message.type`/
  `title`/`body` itself. That happens one level up, in whichever consumer
  turns it into an `ashlar-toast:enqueue` (see `components/data-coordinator/README.md`
  → Toasts).
- **204 caveat.** `_resolve` returns `null` for a 204 response (no body to
  parse), so a DELETE answering `204 No Content` has no envelope and no
  `message` — no toast fires. A backend that wants a delete confirmation
  toast must answer `200 OK` with the envelope (`content` can be `null`).

Nothing else in the connector is touched by this: the JS API methods
(`create`/`update`/`delete`/`bulkDelete`), `_resolve`, config, and the error
path are unchanged — the unwrap happens only in the DOM-event handlers, at
the point the parsed body arrives.

---

## 3-Tier Integration Architecture (Coordinator Example)

Here is how a parent Coordinator links a Cache Store and the API Connector using
standard DOM events — parallel fan-out (local store write + remote connector
call happen from the same intake handler), no `_pending`/confirm/revert, and
success toasts riding the envelope's `message`:

```javascript
(function () {
    const parent = document.querySelector('[data-ashlar-data-coordinator="documents"]');
    const storeEl = parent.querySelector('[data-ashlar-data-store]');
    const connectorEl = parent.querySelector('[data-ashlar-api-connector]');

    if (!storeEl || !connectorEl) return;

    // 1. Storage needs remote sync -> forward request to Connector
    storeEl.addEventListener('ashlar-data-store:request-remote-sync', function (e) {
        connectorEl.dispatchEvent(new CustomEvent('ashlar-api-connector:request-sync', {
            detail: { since: e.detail.since }
        }));
    });

    // 2. Connector finishes sync -> feed delta back to Storage
    connectorEl.addEventListener('ashlar-api-connector:fetched', function (e) {
        const payload = e.detail.data;
        storeEl.ashlarDataStore.applySync(payload.data, payload.deleted || [], payload.synced_at);
    });

    // 3. Intake fans out in parallel: local optimistic write AND remote call,
    //    from the same handler — not chained off each other.
    const tempId = '_temp_' + crypto.randomUUID();
    storeEl.dispatchEvent(new CustomEvent('ashlar-data-store:request-create', { detail: { tempId, data: { title: 'New Document' } } }));
    connectorEl.dispatchEvent(new CustomEvent('ashlar-api-connector:request-create', {
        detail: { data: { title: 'New Document' }, tempId: tempId }
    }));

    // 4. Connector confirms creation -> ordinary id-swap update (no confirmMutation)
    connectorEl.addEventListener('ashlar-api-connector:created', function (e) {
        storeEl.dispatchEvent(new CustomEvent('ashlar-data-store:request-update', {
            detail: { id: e.detail.tempId, data: e.detail.record }
        }));
        // Success toast rides the envelope's message — no hardcoded string.
        if (e.detail.message) {
            window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
                detail: { type: e.detail.message.type || 'success', title: e.detail.message.title || '', message: e.detail.message.body || '' }
            }));
        }
    });

    // 5. Errors are classified deterministic vs transient — never a blind revert.
    //    status 0/5xx -> transient (retry via queue, or leave local on single attempt);
    //    status 401/419 -> auth (pause queue); status 409/4xx -> deterministic (never retry).
    connectorEl.addEventListener('ashlar-api-connector:error', function (e) {
        if (e.detail.action === 'create' && e.detail.status >= 400 && e.detail.status < 500) {
            storeEl.dispatchEvent(new CustomEvent('ashlar-data-store:request-delete', { detail: { id: e.detail.tempId } }));
        }
        // ... see data-coordinator README's "Error reconciliation policy" for the full table
    });
})();
```
