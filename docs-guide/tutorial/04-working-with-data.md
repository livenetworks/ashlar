---
title: "4. Working with data"
summary: Add a local-first Data Store, REST API Connector, and Data Coordinator so forms and views read, create, update, and delete real records.
since: 3.0
category: Tutorial
order: 4
---

# 4. Working with data

> **Series: Building an application with Ashlar (Part 4 of 6)**
> Previous: [3. Connecting components](./03-connecting-components.md)

Up to Part 3, our User Management page worked on two hardcoded `<tr>` rows. Now we will connect it to real data using Ashlar's local-first data layer:

- **[Data Store](../components/data-store.md)** — caches user records locally in the browser's IndexedDB so searching, filtering, and sorting happen immediately.
- **[API Connector](../components/api-connector.md)** — talks to your REST endpoint (`/api/users`) using standard `fetch()` calls.
- **[Data Coordinator](../components/data-coordinator.md)** — sits around both of them, intercepts form submissions, updates the local cache immediately, and reconciles server responses.

## 1. Declare the data pipeline in HTML

Place a hidden `[data-ashlar-data-coordinator]` block inside your page. You can optionally include an initial `<script type="application/json">` seed inside the store so the very first paint renders immediately without waiting for a network round-trip:

```html
<ul data-ashlar-data-coordinator="users" id="users" hidden>
	<li
		data-ashlar-data-store
		id="users-store"
		data-ashlar-data-store-indexes="role,status"
		data-ashlar-data-store-search-fields="name,email">
		<script type="application/json">
			[
				{
					"id": 1,
					"name": "Ada Lovelace",
					"email": "ada@example.org",
					"role": "Admin",
					"status": "active",
					"joined": "2026-02-14"
				},
				{
					"id": 2,
					"name": "Alan Turing",
					"email": "alan@example.org",
					"role": "Editor",
					"status": "invited",
					"joined": "2026-03-01"
				}
			]
		</script>
	</li>

	<li
		data-ashlar-api-connector
		data-ashlar-api-path="/api/users"
		id="users-api">
	</li>
</ul>
```

> **Trying this without a backend yet?** Add `data-ashlar-data-coordinator-no-autosync` to `<ul data-ashlar-data-coordinator="users">` and omit the `<li data-ashlar-api-connector>` while prototyping locally — `Data Store` will run 100% in the browser from the JSON seed and persist your edits in IndexedDB across reloads!

## 2. Claim the form with `data-ashlar-data-coordinator-scope`

Add one attribute — `data-ashlar-data-coordinator-scope="users"` — to `#user-form` inside our modal from Part 2:

```html
<form
	id="user-form"
	data-ashlar-form
	data-ashlar-data-coordinator-scope="users"
	action="/api/users"
	method="post"
	data-ashlar-form-action-edit="/api/users/:id">
	<!-- fields from Part 2 -->
</form>
```

**Important:** Do **not** put `data-ashlar-ajax` on a form that has `data-ashlar-data-coordinator-scope`. The data coordinator now owns submission for this form.

## 3. What happens when you click "Save user"?

Here is the complete sequence that runs automatically when all [Validate](../components/validate.md) rules pass:

1. **Form serialization:** `Data Coordinator` reads the fields of `#user-form` and checks its HTTP method (`POST` when creating; `PUT` when `#user-form` was filled with an existing user `id`).
2. **Immediate local update (*optimistic update*):**
   - On **Create**, Ashlar inserts the new user into `#users-store` right away under a temporary ID (`_temp_...`).
   - On **Edit**, Ashlar updates user `1` in `#users-store` right away while keeping a snapshot of the previous record.
   - `#users-store` emits `ashlar-data-store:created` or `ashlar-data-store:updated` — which triggers our Part 3 project coordinator to close `#user-modal` and show a success toast immediately!
3. **Server request:** At the same time, `#users-api` sends `POST /api/users` or `PUT /api/users/1` with JSON body `{ name, email, role, status }`.
4. **Server alignment (*reconciliation*):** When the server returns `{ "id": 3, "name": "Grace Hopper", ... }`, `Data Coordinator` replaces the temporary `_temp_...` record with real ID `3` in IndexedDB and refreshes every view bound to `"users"`. If the server returns an error instead, Ashlar rolls back the temporary change so your local cache never stays out of sync with the server.

## 4. Handling single-row deletion

Forms handle create and update, while row deletion is triggered by an event. Extend `users-coordinator.js` from Part 3 with six lines so clicking a row's confirmed **Delete** button asks `#users` to delete that record:

```js
const usersCoordinator = document.getElementById('users');

document.addEventListener('ashlar-table:row-action', (e) => {
	if (!e.detail || e.detail.table !== 'users') return;
	if (e.detail.action === 'delete' && usersCoordinator) {
		usersCoordinator.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-delete', {
			detail: { id: e.detail.record.id }
		}));
	}
});
```

## What your REST endpoint speaks

`API Connector` works with ordinary JSON REST conventions out of the box:

| Operation | HTTP request sent by `API Connector` | Expected response |
|---|---|---|
| Initial / delta sync | `GET /api/users` (or `?since=<timestamp>`) | Array of records, or `{ data: [...], deletedIds?: [...], since?: "..." }` |
| Create | `POST /api/users` | Created record JSON (`{ id, name, ... }`) |
| Update | `PUT /api/users/:id` | Updated record JSON |
| Delete | `DELETE /api/users/:id` | `200 OK` or `204 No Content` |
| Bulk delete (Part 6) | `DELETE /api/users/bulk-delete` (`{ ids }`) | `200 OK` |

## Next step

Our data pipeline is ready. Continue to **[5. Building a complete interface](./05-complete-interface.md)** to bind live KPI stat cards, a Data-Driven `Table`, instant `Search`, a `Popover` status `Filter`, column `Sort`, and large-dataset scrolling to `"users"`.
