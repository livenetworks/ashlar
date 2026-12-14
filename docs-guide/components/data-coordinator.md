---
title: Data Coordinator
summary: Orchestrates a local Data Store, remote connectors, an offline API Queue, and bound UI views.
since: 3.0
order: 51
---

# Data Coordinator

> Wrap a [Data Store](./data-store.md), a connector, and an optional [API Queue](./api-queue.md) inside `data-ashlar-data-coordinator` to automatically synchronize local storage, remote requests, query state, and bound tables, lists, charts, options, and stats.

## When to use it

- CRUD views and dashboards backed by a local IndexedDB cache ([Data Store](./data-store.md)) and/or a remote API ([API Connector](./api-connector.md), [CouchDB Connector](./couchdb-connector.md), [WebSocket Connector](./websocket-connector.md)).
- When you have custom multi-step UI state across arbitrary components rather than standard collection + CRUD wiring, build a project coordinator instead.

## Quick start

```html
<ul data-ashlar-data-coordinator id="users" hidden>
	<li data-ashlar-data-store id="users-store" data-ashlar-data-store-search-fields="name,email"></li>
	<li data-ashlar-api-connector data-ashlar-api-path="/api/users" id="users-api"></li>
	<li data-ashlar-api-queue id="users-queue"></li>
</ul>

<div id="users-table" data-ashlar-table="users" data-ashlar-table-source="users">
	<table>
		<thead>
			<tr><th data-ashlar-table-col="name">Name</th></tr>
		</thead>
		<tbody></tbody>
	</table>
</div>
```

Views anywhere in the document bind to the coordinator by setting `data-ashlar-*-source="users"` (matching `data-ashlar-data-coordinator` or `id`, or falling back to the child store's `id`).

## How it works

1. **Read routing:** When a bound view ([Table](./table.md), [List](./list.md), [Chart](./chart.md), [Options](./options.md), [Stat](./stat.md)) requests data, the coordinator serves it once: from the local store when it can serve (`canServe` and not `data-ashlar-data-store-no-local-query`), or from the connector when no store is present or local queries are declined.
2. **Staleness & sync:** On init (or WebSocket reconnect), unless `no-autosync` is set, missing or stale caches trigger `ashlar-data-store:request-force-sync`, which runs delta sync through the connector and updates the store via `request-apply-sync`.
3. **Query composition:** Child [Search](./search.md), [Filter](./filter.md), and [Sort](./sort.md) controls emit `ashlar-search:change`, `ashlar-filter:change`, and `ashlar-sort:change`. The coordinator prevents local DOM filtering and writes its own `search`, `filters`, `sort-field`, and `sort-direction` attributes, which batch a refresh across all owned views.
4. **Parallel fan-out writes:** Forms with `data-ashlar-data-coordinator-scope` matching the coordinator (or inside it with empty scope), as well as `request-create` / `request-update` / `request-delete` / `request-bulk-delete` events, update the local store optimistically (with a `_temp_*` UUID on create) while sending the mutation through [API Queue](./api-queue.md) if present or straight to the connector.
5. **Reconciliation & rollback:** Successful creates swap `tempId` for the server ID in both the store and queue (`resolve-create`). `409` updates accept the server record; non-queued errors roll back optimistic store changes using snapshots; queued auth (`401`/`419`) or transient (`0`/`5xx`) failures nack the queue with `'auth'` or `'retry'`.

## Examples

### Binding forms and controls to the coordinator

Forms carrying `data-ashlar-data-coordinator-scope` are claimed by the coordinator on submit (do **not** add `data-ashlar-ajax` to them).

```html
<search>
	<input type="search" placeholder="Search users..." data-ashlar-search-for="users">
</search>

<form data-ashlar-form data-ashlar-data-coordinator-scope="users" action="/api/users" method="post">
	<div class="form-element">
		<label for="user-name">Name</label>
		<input id="user-name" name="name" type="text" required data-ashlar-validate>
	</div>
	<button type="submit" class="btn">Create user</button>
</form>
```

### Registering a domain mapper

Transform payloads between API format (`ingress`) and outgoing request format (`egress`) using Core's mapper registry instead of inline script tags.

```js
window.Ashlar.registerDataMapper('users', {
	ingress: (row) => ({ ...row, fullName: `${row.first} ${row.last}` }),
	egress: (formData) => ({ first: formData.first, last: formData.last })
});
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-data-coordinator` | wrapper | string (coordinator name) (author) | child store `id` | Activates the coordinator and sets the address views bind to. |
| `data-ashlar-data-coordinator-scope` | `<form>` | coordinator name \| presence (author) | — | Claims `POST`/`PUT`/`PATCH` form submissions for the matching coordinator. |
| `data-ashlar-data-coordinator-connector` | wrapper | CSS selector or element `id` (author) | auto-detected child | Explicitly points to the connector element if not auto-discovered inside the wrapper. |
| `data-ashlar-data-coordinator-mapper` | wrapper | mapper name (author) | `dom.id` | Selects a mapper registered with `registerDataMapper()`. |
| `data-ashlar-data-coordinator-stale` | wrapper | integer seconds \| `"never"` \| `"-1"` (author) | store setting or `300` | Cache staleness window before initial auto-sync. |
| `data-ashlar-data-coordinator-no-autosync` | wrapper | presence (author) | — | Disables automatic initial and reconnect syncing. |
| `data-ashlar-data-coordinator-search` | wrapper | string (author / runtime) | `""` | Active coordinator search term. |
| `data-ashlar-data-coordinator-filters` | wrapper | URL query string (author / runtime) | `""` | Active filters serialized as query pairs (`status=open&status=pending`). |
| `data-ashlar-data-coordinator-sort-field` | wrapper | string (author / runtime) | — | Active sort field name. |
| `data-ashlar-data-coordinator-sort-direction` | wrapper | `asc` \| `desc` (author / runtime) | `asc` | Active sort direction. |

### Events

All emitted events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-data-coordinator:request-create` | listens | no | `{ data, action? }` | Trigger optimistic create + remote write. |
| `ashlar-data-coordinator:request-update` | listens | no | `{ id, data, expected_version?, action? }` | Trigger optimistic update + remote write. |
| `ashlar-data-coordinator:request-delete` | listens | no | `{ id }` | Trigger optimistic delete + remote delete. |
| `ashlar-data-coordinator:request-bulk-delete` | listens | no | `{ ids }` | Trigger optimistic bulk delete + remote bulk delete. |
| `ashlar-data-coordinator:error` | emits | no | `{ operation, error, meta }` | When store init, query, queue failure, or connector reconciliation fails. |

Also bridges events between [Data Store](./data-store.md), [API Queue](./api-queue.md), connectors ([API Connector](./api-connector.md), [CouchDB Connector](./couchdb-connector.md), [WebSocket Connector](./websocket-connector.md)), query controls ([Search](./search.md), [Filter](./filter.md), [Sort](./sort.md)), and bound views ([Table](./table.md), [List](./list.md), [Chart](./chart.md), [Options](./options.md), [Stat](./stat.md)).

### JavaScript API

Available on the wrapper element as `el.ashlarDataCoordinator`.

| Member | Description |
|---|---|
| `mapper` | Active `{ ingress, egress }` mapper object. |
| `findChildren()` | Returns `{ storeEl, connectorEl, queueEl, store, connector, queue }`. |
| `refreshMapper()` | Reloads the mapper from `registerDataMapper`. |
| `destroy()` | Unbinds document/coordinator listeners, rejects pending mutation receipts, and cleans up. |

## Accessibility

This is a headless coordinator typically hidden with `hidden`. Accessibility is handled by the bound view components.

## Common mistakes

- Placing the store, connector, or queue outside the `[data-ashlar-data-coordinator]` wrapper → `findChildren()` searches descendants only (unless `data-ashlar-data-coordinator-connector` points elsewhere) → keep store, queue, and connector inside the wrapper.
- Adding both `data-ashlar-ajax` and `data-ashlar-data-coordinator-scope` to a `<form>` → `ajax` skips scoped forms; use only `data-ashlar-data-coordinator-scope`.
- Expecting `data-ashlar-data-coordinator` without an `id` or value to bind views → views match the coordinator name or child store `id` → give the coordinator a `data-ashlar-data-coordinator="name"` (and `id`).

## Related

- [Data Store](./data-store.md) — local IndexedDB cache.
- [API Connector](./api-connector.md) — REST transport driver.
- [API Queue](./api-queue.md) — offline outbox queue.
- [Table](./table.md) / [List](./list.md) / [Chart](./chart.md) — bound data views.
