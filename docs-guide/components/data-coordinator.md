---
title: Data Coordinator
summary: Connects a local Data Store, a network connector, an optional offline queue, scoped forms, and live UI views into one data pipeline.
since: 3.0
category: Coordinators
order: 13
---

# Data Coordinator

> **Coordinator** — `data-ashlar-data-coordinator` sits between your UI views ([Table](./table.md), [List](./list.md), [Stat](./stat.md), [Form](./form.md)) and your data layer ([Data Store](./data-store.md), [API Connector](./api-connector.md), [API Queue](./api-queue.md)), keeping local records, server requests, and on-screen views in sync without custom fetch glue.

```text
  Forms / Search / Filter / Sort
                │
                ▼
┌─────────────────────────────────────────┐
│  Data Coordinator (id="users")          │
│  ├── Data Store     (local browser DB)  │
│  ├── API Connector  (talks to server)   │
│  └── API Queue      (optional offline)  │
└───────────────┬─────────────────────────┘
                │ updates automatically
                ▼
    Table  ·  List  ·  Chart  ·  Stat
```

## When to use it

- Screens that list, search, filter, create, edit, or delete records from an API ([API Connector](./api-connector.md), [CouchDB Connector](./couchdb-connector.md), [WebSocket Connector](./websocket-connector.md)), optionally cached locally in the browser ([Data Store](./data-store.md)).
- Dashboards where several views (for example a [Table](./table.md) and two [Stat](./stat.md) KPI counters) share the same dataset and should all update together after a change.
- When you are coordinating UI behavior across unrelated widgets (such as opening a modal when a row is clicked), write a small project coordinator instead — see [Core concepts](../concepts.md#5-coordinators-making-independent-components-work-together).

## Quick start

Declare the coordinator once (usually `hidden`), then point any view at it using `data-ashlar-*-source="users"`:

```html
<ul data-ashlar-data-coordinator="users" id="users-coordinator" hidden>
	<li data-ashlar-data-store id="users" data-ashlar-data-store-search-fields="name,email"></li>
	<li data-ashlar-api-connector data-ashlar-api-path="/api/users" id="users-api"></li>
</ul>

<div id="users-table" data-ashlar-table="users" data-ashlar-table-source="users">
	<table>
		<thead>
			<tr><th data-ashlar-table-col="name">Name</th></tr>
		</thead>
		<tbody></tbody>
	</table>
	<template data-ashlar-template="users-row">
		<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
			<td>{{ name }}</td>
		</tr>
	</template>
</div>
```

Views anywhere on the page bind to the coordinator by matching its `data-ashlar-data-coordinator` value (or `id`, falling back to the child store's `id`).

## How it works

### 1. The everyday flow: what happens when a user saves a record

Before introducing any technical terms, trace what happens when a user submits a "Create user" form linked to `users`:

1. **The user submits the form.** The coordinator intercepts the submission because the form carries `data-ashlar-data-coordinator-scope="users"`.
2. **The UI updates right away.** Instead of freezing the screen while waiting for the network, Ashlar immediately inserts the new user into the local [Data Store](./data-store.md) with a temporary ID, and the [Table](./table.md) redraws instantly. *(Updating the local interface before the server replies is called an **optimistic update**.)*
3. **The request goes to the server.** At the same time, the coordinator passes the new record to your [API Connector](./api-connector.md) (or places it in [API Queue](./api-queue.md) if you enabled offline support).
4. **The server replies.** Your backend saves the record and returns the official JSON object (including its real database `id`).
5. **Local and server records are aligned.** The coordinator swaps the temporary ID for the server's real ID in the local store and refreshes any bound views. *(Aligning the temporary local record with the server response is called **reconciliation**.)*

If the server rejects the request instead (for example with a `500` or `422` error when no offline queue is active), the coordinator restores the local store to how it looked before step 2 — a **rollback** — and emits `ashlar-data-coordinator:error`.

> **UX tip — local commit vs. server confirmation:** `ashlar-data-store:created` / `:updated` fire at step 2 (*local commit*, before the server answers), while `ashlar-api-connector:created` / `:updated` fire at step 4 (*server confirmation*). Close dialogs on local commit for instant responsiveness, but trigger `"Saved"` confirmation toasts on the connector's confirmation event (or label early offline notices `"Queued for sync"`) so users never see a false success toast right before a rollback.

### 2. Loading and keeping data fresh

- **Serving reads:** When a [Table](./table.md), [List](./list.md), [Chart](./chart.md), [Options](./options.md), or [Stat](./stat.md) asks for data, the coordinator serves it from the local [Data Store](./data-store.md) if a usable cache is present. If you omit `Data Store` (or add `data-ashlar-data-store-no-local-query`), it queries the remote connector directly instead.
- **Background refresh (delta sync):** On startup (unless `data-ashlar-data-coordinator-no-autosync` is set), if the local cache is empty or older than the staleness window (`300` seconds by default), the coordinator asks the connector for changes since the last sync timestamp (*delta sync*) and merges them into the store.

### 3. Shared search, filtering, and sorting

When [Search](./search.md), [Filter](./filter.md), or [Sort](./sort.md) controls point at the coordinator, typing or clicking a filter updates `data-ashlar-data-coordinator-search`, `-filters`, `-sort-field`, and `-sort-direction` on the coordinator element and refreshes all bound views together in one batched pass. Each [Filter](./filter.md) control sends one key. A range filter sends one key per bound (`updated_at[min]`, `updated_at[max]`), and both are stored in `data-ashlar-data-coordinator-filters` like any other key (`updated_at%5Bmin%5D=1767225600`). A bound that is cleared removes its key.

### 4. Offline survival and conflict handling

- **Offline outbox ([API Queue](./api-queue.md)):** Adding `<li data-ashlar-api-queue id="users-queue"></li>` inside the coordinator records pending writes in IndexedDB so creates, edits, and deletes survive dropped connections or page reloads. Transient network errors (`0`, `5xx`) retry automatically with backoff; authentication failures (`401`, `419`) pause the queue until the user signs back in.
- **Version conflicts (`409`):** If an update returns HTTP `409` with the server's current record, the coordinator accepts the server's version into the local store so the UI reflects reality.

## Examples

### Connecting a search box and a create form

Add `data-ashlar-data-coordinator-scope="users"` to the `<form>` so the coordinator handles submission (do **not** add `data-ashlar-ajax` on the same form):

```html
<search aria-label="Search users">
	<input type="search" placeholder="Search users…" data-ashlar-search-for="users">
</search>

<form data-ashlar-form data-ashlar-data-coordinator-scope="users" action="/api/users" method="post">
	<div class="form-element">
		<label for="user-first-name">First name</label>
		<input id="user-first-name" name="firstName" type="text" required data-ashlar-validate>
		<div data-ashlar-validate-errors>
			<p class="error hidden" data-ashlar-validate-error="valueMissing">First name is required.</p>
		</div>
	</div>
	<div class="form-element">
		<label for="user-last-name">Last name</label>
		<input id="user-last-name" name="lastName" type="text" required data-ashlar-validate>
		<div data-ashlar-validate-errors>
			<p class="error hidden" data-ashlar-validate-error="valueMissing">Last name is required.</p>
		</div>
	</div>
	<button type="submit" class="btn">Create user</button>
</form>
```

### Reshaping data between your API and UI (optional mapper)

If your server returns field names that differ from what your templates or forms use, register a **mapper** (`ingress` transforms incoming API rows; `egress` transforms outgoing form data).

Form field names are the local record's field names (what `ingress` returns), and `egress` converts that local shape into the server payload:

```js
window.Ashlar.registerDataMapper('users', {
	ingress: (row) => ({ id: row.id, firstName: row.first_name, lastName: row.last_name }),
	egress: (record) => ({ first_name: record.firstName, last_name: record.lastName })
});
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-data-coordinator` | wrapper | string (coordinator name) (author) | child store `id` | Activates the coordinator and sets the address views bind to. |
| `data-ashlar-data-coordinator-scope` | `<form>` | coordinator name \| presence (author) | — | Claims `POST`/`PUT`/`PATCH` form submissions for the matching coordinator. |
| `data-ashlar-data-coordinator-connector` | wrapper | CSS selector or element `id` (author) | auto-detected child | Explicitly points to the connector element if not placed inside the wrapper. |
| `data-ashlar-data-coordinator-mapper` | wrapper | mapper name (author) | `dom.id` | Selects a mapper registered with `registerDataMapper()`. |
| `data-ashlar-data-coordinator-stale` | wrapper | integer seconds \| `"never"` \| `"-1"` (author) | store setting or `300` | Cache age in seconds before an initial background sync runs. `0` syncs on every start; `"never"` or `"-1"` never treats the cache as stale. |
| `data-ashlar-data-coordinator-no-autosync` | wrapper | presence (author) | — | Disables automatic startup and WebSocket-reconnect syncing. |
| `data-ashlar-data-coordinator-search` | wrapper | string (author / runtime) | `""` | Active coordinator search term. |
| `data-ashlar-data-coordinator-filters` | wrapper | URL query string (author / runtime) | `""` | Active filters serialized as query pairs (`status=open&status=pending`). |
| `data-ashlar-data-coordinator-sort-field` | wrapper | string (author / runtime) | — | Active sort field name. |
| `data-ashlar-data-coordinator-sort-direction` | wrapper | `asc` \| `desc` (author / runtime) | `asc` | Active sort direction. |

### Events

All emitted events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-data-coordinator:request-create` | listens | no | `{ data, action? }` | Trigger an optimistic local create plus remote write. |
| `ashlar-data-coordinator:request-update` | listens | no | `{ id, data, expected_version?, action? }` | Trigger an optimistic local update plus remote write. |
| `ashlar-data-coordinator:request-delete` | listens | no | `{ id }` | Trigger an optimistic local delete plus remote delete. |
| `ashlar-data-coordinator:request-bulk-delete` | listens | no | `{ ids }` | Trigger an optimistic bulk delete plus remote bulk delete. |
| `ashlar-data-coordinator:error` | emits | no | `{ operation, error, meta }` | Fired when store initialization, querying, queue delivery, or server reconciliation fails. |

The coordinator also mediates events automatically between [Data Store](./data-store.md), [API Queue](./api-queue.md), connectors ([API Connector](./api-connector.md), [CouchDB Connector](./couchdb-connector.md), [WebSocket Connector](./websocket-connector.md)), query controls ([Search](./search.md), [Filter](./filter.md), [Sort](./sort.md)), and bound views ([Table](./table.md), [List](./list.md), [Chart](./chart.md), [Options](./options.md), [Stat](./stat.md)).

### JavaScript API

Available on the wrapper element as `el.ashlarDataCoordinator`.

| Member | Description |
|---|---|
| `mapper` | Active `{ ingress, egress }` mapper object. |
| `findChildren()` | Returns `{ storeEl, connectorEl, queueEl, store, connector, queue }`. |
| `refreshMapper()` | Reloads the mapper registered via `registerDataMapper`. |
| `destroy()` | Unbinds listeners, rejects pending mutation receipts, and cleans up. |

## Accessibility

`data-coordinator` is a headless element typically marked `hidden`. Accessibility is handled by the visible forms, controls, and views bound to it.

## Common mistakes

- Placing the store, connector, or queue outside the `[data-ashlar-data-coordinator]` wrapper → child auto-discovery searches descendants only (unless `data-ashlar-data-coordinator-connector` points elsewhere) → keep store, connector, and queue nested inside the coordinator element.
- Putting both `data-ashlar-ajax` and `data-ashlar-data-coordinator-scope` on the same `<form>` → use only `data-ashlar-data-coordinator-scope` when the coordinator owns the form.
- Leaving off both `id` and a value on `data-ashlar-data-coordinator` → views have no address to match in `data-ashlar-table-source` → give the coordinator a clear name such as `data-ashlar-data-coordinator="users" id="users"`.

## Related

- [Tutorial: Working with data](../tutorial/04-working-with-data.md) — step-by-step walkthrough building a screen with Data Coordinator.
- [Data Store](./data-store.md) — local browser IndexedDB cache.
- [API Connector](./api-connector.md) — REST HTTP driver.
- [API Queue](./api-queue.md) — durable outbox queue for offline writes.
- [Table](./table.md) / [List](./list.md) / [Stat](./stat.md) — views that bind to a coordinator.
