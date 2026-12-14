---
title: "4. Working with data"
summary: Add a local-first Data Store, REST API Connector, and Data Coordinator — with clear boundaries between local commit, server confirmation, and sync failure.
since: 3.0
category: Tutorial
order: 4
---

# 4. Working with data

> **Series: Building an application with Ashlar (Part 4 of 6)**
> Previous: [3. Connecting components](./03-connecting-components.md)

Up to Part 3, our User Management page displayed two hardcoded `<tr>` rows. Now we will connect it to real data using Ashlar's local-first data layer:

- **[Data Store](../components/data-store.md)** — caches user records locally in IndexedDB so searching, filtering, and sorting run immediately in the browser.
- **[API Connector](../components/api-connector.md)** — communicates with your REST endpoint (`/api/users`) over HTTP.
- **[Data Coordinator](../components/data-coordinator.md)** — wraps both, claims form submissions, applies immediate local updates, and reconciles server responses.

## 1. Declare the data pipeline in HTML

**Add this** hidden `[data-ashlar-data-coordinator]` block inside `.app-content-wrapper` (right above `.page-header`). Including an optional `<script type="application/json">` seed inside `#users` renders the initial rows on first paint before any network call finishes:

```html
<ul data-ashlar-data-coordinator="users" id="users-coordinator" hidden>
	<li
		data-ashlar-data-store
		id="users"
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

> **Prototyping locally without a backend yet?** Add `data-ashlar-data-coordinator-no-autosync` to `#users-coordinator` and omit `#users-api` temporarily. `Data Store` will run entirely in IndexedDB from the JSON seed across page reloads. *(Note: without `#users-api`, only `ashlar-data-store:*` local commit events fire — server confirmation events begin firing once `#users-api` is connected.)*

## 2. Claim the form with `data-ashlar-data-coordinator-scope`

**Replace** the opening `<form>` tag inside `#user-modal` (keep all fields and buttons from Parts 1–2) to add `data-ashlar-data-coordinator-scope="users"`:

```html
<form
	id="user-form"
	data-ashlar-form
	data-ashlar-data-coordinator-scope="users"
	action="/api/users"
	method="post"
	data-ashlar-form-action-edit="/api/users/:id">
	<!-- Keep hidden id, validated name & email, role, status, and footer buttons from Part 2 -->
</form>
```

**Important:** Never combine `data-ashlar-ajax` and `data-ashlar-data-coordinator-scope` on the same `<form>`. `Data Coordinator` now owns submission for `#user-form`.

## 3. Local commit vs. server confirmation vs. sync failure

When a user clicks **Save user** and all [Validate](../components/validate.md) rules pass, Ashlar distinguishes **three separate moments** — and keeping them distinct in your UI avoids misleading feedback:

| Stage | Event that fires | What actually happened | Honest UI reaction |
|---|---|---|---|
| **1. Local commit** *(optimistic update)* | `ashlar-data-store:created` / `:updated` / `:deleted` | The change is written to local IndexedDB (using a temporary `_temp_...` ID on create). Views refresh immediately. **The server has not confirmed it yet.** | Close `#user-modal` so the screen feels responsive, **without** claiming `"Saved to server"` yet. |
| **2. Server confirmation** *(reconciliation)* | `ashlar-api-connector:created` / `:updated` / `:deleted` | The backend returned `2xx`. `Data Coordinator` swaps `_temp_...` for the server's real `id` in IndexedDB and updates views. | Show the `"User created"` / `"User updated"` success **Toast** (as we wired in Part 3). |
| **3. Sync failure** *(rollback or retry)* | `ashlar-api-connector:error` + `ashlar-data-coordinator:error` | The backend rejected the request (`4xx`/`5xx`) or the network dropped. Without an offline queue, `Data Coordinator` **rolls back** the optimistic local change automatically. | Re-open the form on validation errors (`422`) or display a persistent error toast (we wire this in Part 6). |

*(If your product intentionally chooses to display an immediate toast at Stage 1 instead of Stage 2 — for example in an offline-first field app — word it honestly as a provisional state such as `"Queued for sync"` rather than `"User created"`.)*

## 4. Forward single-row delete actions to the coordinator

Forms handle `POST` (create) and `PUT` (update), while row deletion is driven by a button event.

**Add this** listener inside the IIFE in `users-coordinator.js` (keeping the modal-close and toast listeners from Part 3):

```js
	const coordinator = document.getElementById('users-coordinator');

	// Add this: handle row actions emitted by the table (Part 5)
	document.addEventListener('ashlar-table:row-action', (e) => {
		if (!e.detail || e.detail.table !== 'users') return;
		if (e.detail.action === 'delete' && coordinator) {
			coordinator.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-delete', {
				detail: { id: e.detail.record.id }
			}));
		}
	});
```

**Expected result:** `#users` initializes its IndexedDB store in the background, seeds the two initial records on first load, and keeps `#users` synchronized with `GET / POST / PUT / DELETE /api/users`. (For custom URL query parameters, headers, or non-standard envelopes, see the [API Connector reference](../components/api-connector.md).)

## Next step

Our data pipeline is live, but our `<table>` is still showing the two static rows from Part 1 instead of reading from `#users`. Continue to **[5. Building a complete interface](./05-complete-interface.md)** to bind KPI counters, a Data-Driven `Table`, `Search`, `Filter`, and `Sort` directly to `"users"`.
