---
name: websocket-connector
classification: simple
status: stable
domain: frontend
summary: A WebSocket push transport — delivers live server changes beside a REST connector, or carries reads, writes and pushes on its own.
source: components/websocket-connector/src/websocket-connector.js
tags: [network, websocket, realtime, sync]
---

# 🔌 websocket-connector

> **Classification:** 🌐 Simple component / Push Transport Driver  
> Applied to a connector element (`<li data-ashlar-websocket-connector data-ashlar-websocket-connector-url="wss://...">`) inside a `data-ashlar-data-coordinator`. Driven by the `data-ashlar-websocket-connector` attribute (`connect`/`disconnect`), it translates server pushes into `ashlar-websocket-connector:fetched` and answers connector CRUD/sync request events over JSON frames; connection status is emitted strictly via events (`:connecting`, `:connected`, `:disconnected`) — never mirrored to attributes.

---

## 1. Core Behavior & Responsibility

- **Opens and keeps a WebSocket** to `data-ashlar-websocket-connector-url` while the command attribute says `connect`; reconnects on an unexpected drop (1 s doubling to 30 s).
- **Turns server pushes into `ashlar-websocket-connector:fetched`** (`{ data, deleted, synced_at }`), which `data-coordinator` hands to `store.applySync`.
- **Answers the connector request events** (`request-sync`, `request-query`, `request-create`, `request-update`, `request-delete`, `request-bulk-delete`) over the socket, correlating each reply by `ref` and emitting the same response events as the REST connectors.
- **Announces connection status by events** (`:connecting`, `:connected`, `:disconnected`). The status is private state, never an attribute.
- Located in [`components/websocket-connector/src/websocket-connector.js`](../../components/websocket-connector/src/websocket-connector.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT hold a local cache** — delegated to [`data-store`](./data-store.md).
> - **Does NOT decide which connector takes requests** — [`data-coordinator`](./data-coordinator.md) prefers a REST/CouchDB connector and falls back to the socket.
> - **Does NOT render connection status** — page wiring listens to the status events and draws it.
> - **Does NOT answer `ashlar-api-connector:*` events** — its own namespace only.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<ul data-ashlar-data-coordinator="tasks" hidden>
	<li data-ashlar-data-store="tasks" id="tasks"></li>
	<li data-ashlar-websocket-connector data-ashlar-websocket-connector-url="wss://api.example.com/live"></li>
</ul>
```

### Variant 1: Live changes beside REST

The REST connector takes every request; the socket only pushes changes.

#### HTML Markup
```html
<ul data-ashlar-data-coordinator="tasks" hidden>
	<li data-ashlar-data-store="tasks" id="tasks"></li>
	<li data-ashlar-api-connector data-ashlar-api-base-url="https://api.example.com" data-ashlar-api-path="tasks"></li>
	<li data-ashlar-websocket-connector data-ashlar-websocket-connector-url="wss://api.example.com/live"></li>
</ul>
```

### Variant 2: Disconnected until told otherwise

#### HTML Markup
```html
<li data-ashlar-websocket-connector="disconnect" data-ashlar-websocket-connector-url="wss://api.example.com/live"></li>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-websocket-connector` | Connector | `"connect"` \| `"disconnect"` | `"connect"` | Command set from outside: opens or closes the socket. |
| `data-ashlar-websocket-connector-url` | Connector | `String` (`ws://…` / `wss://…`) | — | Endpoint. Changing it while connected reopens on the new URL. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-websocket-connector:request-sync` | Listens | No | Delta sync since a token. | `{ since, meta? }` |
| `ashlar-websocket-connector:request-query` | Listens | No | One page of a query. | `{ query, meta? }` |
| `ashlar-websocket-connector:request-create` | Listens | No | Create a record. | `{ data, tempId?, idempotencyKey?, meta? }` |
| `ashlar-websocket-connector:request-update` | Listens | No | Update a record. | `{ id, data, expected_version?, idempotencyKey?, meta? }` |
| `ashlar-websocket-connector:request-delete` | Listens | No | Delete a record. | `{ id, idempotencyKey?, meta? }` |
| `ashlar-websocket-connector:request-bulk-delete` | Listens | No | Delete several records. | `{ ids, idempotencyKey?, meta? }` |
| `ashlar-websocket-connector:connecting` | Emits | No | A connection attempt starts. | `{ url: String, attempt: Number }` |
| `ashlar-websocket-connector:connected` | Emits | No | The socket is open. | `{ url: String }` |
| `ashlar-websocket-connector:disconnected` | Emits | No | The socket closed, or a pending reconnect was cancelled. | `{ url: String, code: Number, reason: String, willReconnect: Boolean }` |
| `ashlar-websocket-connector:fetched` | Emits | No | A sync reply, a query page, or a server push (`meta: null`). | `{ data, since, meta }` / `{ data, total, filtered, offset, queryGen, meta }` |
| `ashlar-websocket-connector:created` | Emits | No | Create confirmed. | `{ record, tempId, message, meta }` |
| `ashlar-websocket-connector:updated` | Emits | No | Update confirmed. | `{ record, id, message, meta }` |
| `ashlar-websocket-connector:deleted` | Emits | No | Delete confirmed. | `{ response, id, message, meta }` |
| `ashlar-websocket-connector:bulk-deleted` | Emits | No | Bulk delete confirmed. | `{ response, ids, message, meta }` |
| `ashlar-websocket-connector:error` | Emits | No | A rejected request, or one that could not be delivered (`status: 0`). | `{ action, error, status, data, conflictData, meta }` |

---

## 4. CSS Styling & Behavioral Concept

- **Headless component:** no styles. Status visuals belong to the page, driven by the status events.
- **Wire protocol (JSON text frames):** request `{ ref, type, ...payload }`; reply `{ ref, ok: true, content, message }` or `{ ref, ok: false, status, error, data }`; push `{ type: "changes", data, deleted, synced_at }`.
- **Held requests:** while the command is `connect` and the socket is not open, requests wait and are sent in order on open. Under `disconnect` they fail at once with `status: 0`.
- **`synced_at` contract:** the push token is the same one the REST delta takes as `since`; beside REST, a push advances the store's `lastSyncedAt`.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard
- Headless driver. Accessibility structures are not applicable.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Status as an attribute:** do not mirror `connecting` / `connected` into a `data-ashlar-*` attribute. Listen to the events and write app-owned state (`data-status`) on your own element.
> 2. **Mixed content:** a `ws://` URL on an `https://` page throws in the browser; the connector reports `:disconnected { willReconnect: false }` and does not retry. Use `wss://`.
> 3. **Split token currencies:** if the socket's `synced_at` and the REST `since` differ, a push corrupts the next REST delta.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant Server
    participant Socket as websocket-connector
    participant Coordinator as data-coordinator
    participant Store as data-store

    Socket->>Server: open
    Server-->>Socket: open
    Socket->>Coordinator: :connected
    Coordinator->>Store: forceSync() (catch-up delta)
    Server-->>Socket: { type: "changes", data, deleted, synced_at }
    Socket->>Coordinator: :fetched { data: { data, deleted, synced_at }, meta: null }
    Coordinator->>Store: applySync(data, deleted, synced_at)
    Note over Server,Socket: connection drops
    Socket->>Coordinator: :disconnected { willReconnect: true }
    Socket->>Server: open (after 1 s, 2 s, 4 s … 30 s)
```

---

## 7. Related Components

- [`data-coordinator.md`](./data-coordinator.md) — Picks the request connector and runs the catch-up sync on `:connected`.
- [`data-store.md`](./data-store.md) — Receives pushed changes via `applySync`.
- [`api-connector.md`](./api-connector.md) — REST transport the socket runs beside.
