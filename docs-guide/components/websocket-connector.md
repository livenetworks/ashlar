---
title: WebSocket Connector
summary: Real-time bidirectional connector implementing Ashlar's request/response and change-stream protocol over WebSockets with exponential backoff reconnects.
since: 3.0
category: Data & Network
order: 13
---

# WebSocket Connector

> Real-time transport adapter that bridges Ashlar's declarative store events (`ashlar-websocket-connector:request-*`) over a persistent `ws://` or `wss://` socket, with request correlation and automatic reconnection.

WebSocket Connector speaks the same action and error lifecycle events as [API Connector](./api-connector.md) and [CouchDB Connector](./couchdb-connector.md), allowing a [Data Coordinator](./data-coordinator.md) and [Data Store](./data-store.md) to operate over live WebSockets and receive server-pushed record updates without polling.

## When to use it

- Collaborative or live dashboards where server-pushed updates (`changes`) must appear immediately without manual refreshes.
- Swapping transport from HTTP polling to persistent WebSockets while keeping store, coordinator, table, and form code unchanged.
- Declarative connect/disconnect control by mutating a single DOM attribute (`data-ashlar-websocket-connector`).

**Do not use it** if standard REST requests cover your backend API cleanly — [API Connector](./api-connector.md) needs no persistent socket server.

## Quick start

```html
<div
	id="tasks-ws"
	data-ashlar-websocket-connector="connect"
	data-ashlar-websocket-connector-url="wss://example.com/ws/tasks"
></div>
```

When placed inside a scope alongside a [Data Coordinator](./data-coordinator.md), outgoing `request-sync`, `request-query`, `request-create`, `request-update`, `request-delete`, and `request-bulk-delete` events are framed over the socket automatically.

## How it works

1. **Observable connection state:** `data-ashlar-websocket-connector` defaults to `"connect"`. When both `"connect"` and a non-empty `data-ashlar-websocket-connector-url` are present, the connector creates a `WebSocket` and emits `ashlar-websocket-connector:connecting`.
2. **Dynamic URL and disconnect control:** Setting `data-ashlar-websocket-connector="disconnect"` cancels pending reconnect timers and closes the socket cleanly (`willReconnect: false`). Changing `data-ashlar-websocket-connector-url` while `"connect"` is active tears down the current socket and connects to the new URL immediately.
3. **Request queuing vs rejection:** Requests received while the socket is still connecting (`command === "connect"`) are held in an internal queue and flushed as soon as `onopen` fires. Requests sent while `command === "disconnect"` fail immediately with `:error` (`status: 0, error: "disconnected"`).
4. **Ref correlation and wire format:** Outgoing requests send JSON `{ ref, type, ...payload }` and wait for a matching `{ ref, ok: true, content, message? }` or `{ ref, ok: false, status, error, data }` frame.
5. **Server-pushed change streams:** Unrequested frames with `{ type: "changes", data, deleted, synced_at }` emit `ashlar-websocket-connector:fetched` (`{ data: { data, deleted, synced_at }, since: null, meta: null }`), letting downstream stores merge live changes immediately.
6. **Exponential backoff:** Unexpected disconnects when `command === "connect"` schedule retries starting at `1000ms` and doubling up to `30000ms` (`willReconnect: true`). Synchronous `WebSocket` constructor errors (such as `ws://` on an `https://` page) fail held requests and emit `:disconnected` with `willReconnect: false` without retrying.

## Examples

### Connecting a store and toggling offline mode

```html
<div
	id="notes-coordinator"
	data-ashlar-data-coordinator
	data-ashlar-store-id="notes-store"
	data-ashlar-connector-id="notes-ws"
>
	<div id="notes-store" data-ashlar-data-store></div>
	<div
		id="notes-ws"
		data-ashlar-websocket-connector="connect"
		data-ashlar-websocket-connector-url="wss://example.com/ws/notes"
	></div>
</div>
```

To pause or resume the socket from another control or script, toggle the attribute:

```js
const wsEl = document.getElementById('notes-ws');
wsEl.setAttribute('data-ashlar-websocket-connector', 'disconnect');
// Later:
wsEl.setAttribute('data-ashlar-websocket-connector', 'connect');
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-websocket-connector` | Connector element *(author / runtime, observable)* | `"connect" \| "disconnect"` | `"connect"` | Connection command; mutating this attribute opens or closes the socket. |
| `data-ashlar-websocket-connector-url` | Connector element *(author / runtime, observable)* | `ws://` or `wss://` URL string | `""` | WebSocket endpoint URL; updating while `"connect"` closes the old socket and opens the new URL. |

### Events

All outbound events bubble (`bubbles: true`).

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-websocket-connector:request-sync` | No *(inbound)* | `{ since?, meta? }` | Sends `{ ref, type: "sync", ... }` over the socket. |
| `ashlar-websocket-connector:request-query` | No *(inbound)* | Query payload `{ ...query, meta? }` | Sends `{ ref, type: "query", ... }` over the socket. |
| `ashlar-websocket-connector:request-create` | No *(inbound)* | `{ data, tempId?, meta? }` | Sends `{ ref, type: "create", ... }` over the socket. |
| `ashlar-websocket-connector:request-update` | No *(inbound)* | `{ id, data, expectedVersion?, meta? }` | Sends `{ ref, type: "update", ... }` over the socket. |
| `ashlar-websocket-connector:request-delete` | No *(inbound)* | `{ id, meta? }` | Sends `{ ref, type: "delete", ... }` over the socket. |
| `ashlar-websocket-connector:request-bulk-delete` | No *(inbound)* | `{ ids, meta? }` | Sends `{ ref, type: "bulk-delete", ... }` over the socket. |
| `ashlar-websocket-connector:connecting` | No | `{ url: string, attempt: number }` | Fires as each initial or backoff connection attempt starts. |
| `ashlar-websocket-connector:connected` | No | `{ url: string }` | Fires when the socket opens and any held requests are flushed. |
| `ashlar-websocket-connector:disconnected` | No | `{ url: string, code: number, reason: string, willReconnect: boolean }` | Fires when the socket closes or fails construction. |
| `ashlar-websocket-connector:fetched` | No | `{ data, since, meta }` | Fires on `sync`/`query` replies or unrequested `{ type: "changes" }` push frames. |
| `ashlar-websocket-connector:created` | No | `{ data, tempId, message?, meta }` | Fires on `{ ok: true }` reply to `create`. |
| `ashlar-websocket-connector:updated` | No | `{ id, data, message?, meta }` | Fires on `{ ok: true }` reply to `update`. |
| `ashlar-websocket-connector:deleted` | No | `{ id, message?, meta }` | Fires on `{ ok: true }` reply to `delete`. |
| `ashlar-websocket-connector:bulk-deleted` | No | `{ ids, message?, meta }` | Fires on `{ ok: true }` reply to `bulk-delete`. |
| `ashlar-websocket-connector:error` | No | `{ action, error, status, data, conflictData, since, id, ids, tempId, meta }` | Fires on `{ ok: false }` server replies or socket failures while offline/closing. |

### JavaScript API

Exposed on both `el.ashlarWebsocketConnector` and `el.ashlarConnector`:

| Member | Description |
|---|---|
| `command` | Getter/setter reading and writing `data-ashlar-websocket-connector` (`"connect"` or `"disconnect"`). |
| `url` | Getter/setter reading and writing `data-ashlar-websocket-connector-url`. |
| `namespace` | Constant string `"ashlar-websocket-connector"` used by coordinators to match connector events. |
| `destroy()` | Cancels reconnect timers, rejects held requests, closes any open socket without retrying, and removes element references. |

## Accessibility

WebSocket Connector renders no visible UI. When connectivity status affects user edits, listen for `:connecting`, `:connected`, `:disconnected`, and `:error` to update a live region (`aria-live="polite"`) or trigger [Toast](./toast.md) feedback.

## Common mistakes

- **Using `http://` or `ws://` on HTTPS pages:** Mixed-content blocks fail `new WebSocket()` synchronously and emit `:disconnected` with `willReconnect: false` without retrying. Use `wss://` on HTTPS origins.
- **Omitting `ref` or `ok` in server replies:** Correlated responses require matching `ref` plus `ok: true` (with `content`) or `ok: false` (with `error`/`status`).
- **Expecting queued writes while explicitly disconnected:** Requests only queue during active `"connect"` handshakes; setting `data-ashlar-websocket-connector="disconnect"` fails incoming requests immediately.

## Related

- [Data Coordinator](./data-coordinator.md)
- [Data Store](./data-store.md)
- [API Connector](./api-connector.md)
- [CouchDB Connector](./couchdb-connector.md)
