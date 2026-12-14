---
title: "5. Building a complete interface"
summary: Bind KPI stat tiles, a Data-Driven Table, real-time Search, a Popover column Filter, and column Sort controls to your Data Coordinator.
since: 3.0
category: Tutorial
order: 5
---

# 5. Building a complete interface

> **Series: Building an application with Ashlar (Part 5 of 6)**
> Previous: [4. Working with data](./04-working-with-data.md)

Now that `#users-coordinator` ([Data Coordinator](../components/data-coordinator.md)) manages our `"users"` store, any view on the page can subscribe to `"users"`. Whenever a record changes, every bound view refreshes together in one coordinated pass.

## 1. Add live KPI counters (`Stat`)

**Add this** summary grid inside `.app-content-wrapper`, right between `#team-guidelines` and the table card (keep `#users-coordinator`, `.page-header`, and `#team-guidelines` from Parts 2–4):

```html
<section class="grid-2" aria-label="Workspace summary">
	<article data-ashlar-stat-card aria-live="polite">
		<h2>Total members</h2>
		<strong class="is-loading tabular-nums" data-ashlar-stat="users">—</strong>
	</article>

	<article data-ashlar-stat-card aria-live="polite">
		<h2>Active members</h2>
		<strong
			class="is-loading tabular-nums"
			data-ashlar-stat="users"
			data-ashlar-stat-filter="status:active">
			—
		</strong>
	</article>
</section>
```

**Expected result:** As soon as `#users` loads its seed or syncs with `/api/users`, both [Stat](../components/stat.md) counters display the live totals (`2` and `1`) and remove `.is-loading`.

## 2. Upgrade the static table to a Data-Driven `Table`

**Replace** the entire `<section class="section-card">` table block from Parts 1–2 with this [Table Coordinator](../components/table-coordinator.md) section. It connects five components around `"users"`:

- [Search](../components/search.md) (`data-ashlar-search-for="users-table"`, plus <kbd>/</kbd> keyboard focus from `Table Coordinator`).
- Data-Driven [Table](../components/table.md) (`data-ashlar-table="users" data-ashlar-table-source="users" data-ashlar-table-selectable data-ashlar-search=""`).
- Column [Sort](../components/sort.md) controls (`data-ashlar-sort-field="name"` and `"joined"`).
- A [Popover](../components/popover.md) checkbox [Filter](../components/filter.md) on the **Status** column.

```html
<section class="section-card" data-ashlar-table-coordinator>
	<header class="ashlar-table__toolbar">
		<search aria-label="Search users">
			<input type="search" data-ashlar-search-for="users-table" placeholder="Search name or email… (Press /)">
			<button type="button" class="btn btn-sm btn-ghost" data-ashlar-search-clear aria-label="Clear search">Clear</button>
		</search>
		<div>
			<button type="button" class="btn btn-sm btn-outline" data-ashlar-table-clear>Reset filters</button>
			<button
				type="button"
				id="bulk-delete-btn"
				class="btn btn-sm btn-outline hidden"
				data-ashlar-modal-for="bulk-delete-modal">
				Delete selected
			</button>
		</div>
	</header>

	<div
		id="users-table"
		data-ashlar-table="users"
		data-ashlar-table-source="users"
		data-ashlar-table-selectable
		data-ashlar-search="">
		<table>
			<thead>
				<tr>
					<th data-ashlar-table-col-select></th>
					<th data-ashlar-table-col="name">
						<span>Name</span>
						<ul data-ashlar-sort="users-table" data-ashlar-sort-field="name" data-ashlar-sort-state="none">
							<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort name ascending">Sort</button></li>
							<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort name descending">↑</button></li>
							<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove name sort">↓</button></li>
						</ul>
					</th>
					<th data-ashlar-table-col="role">Role</th>
					<th data-ashlar-table-col="status" data-ashlar-table-filter-col="status">
						<span>Status</span>
						<button
							type="button"
							data-ashlar-table-col-filter
							data-ashlar-popover-for="status-filter-pop"
							aria-label="Filter by status">
							Filter
						</button>
					</th>
					<th data-ashlar-table-col="joined">
						<span>Joined</span>
						<ul data-ashlar-sort="users-table" data-ashlar-sort-field="joined" data-ashlar-sort-state="none">
							<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort joined date ascending">Sort</button></li>
							<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort joined date descending">↑</button></li>
							<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove joined date sort">↓</button></li>
						</ul>
					</th>
					<th>Actions</th>
				</tr>
			</thead>
			<tbody data-ashlar-table-body></tbody>
		</table>

		<template data-ashlar-template="users-row">
			<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
				<td><input type="checkbox" data-ashlar-table-row-select aria-label="Select user"></td>
				<td>
					<strong>{{ name }}</strong><br>
					<small>{{ email }}</small>
				</td>
				<td>{{ role }}</td>
				<td><span class="badge">{{ status }}</span></td>
				<td><time data-ashlar-table-cell-attr="joined:datetime" data-ashlar-date="medium">{{ joined }}</time></td>
				<td>
					<button type="button" class="btn btn-sm btn-ghost" data-ashlar-table-row-action="edit">Edit</button>
					<button
						type="button"
						class="btn btn-sm btn-ghost"
						data-ashlar-table-row-action="delete"
						data-ashlar-confirm>
						<span data-ashlar-confirm-idle>Delete</span>
						<span data-ashlar-confirm-active hidden>Confirm?</span>
					</button>
				</td>
			</tr>
		</template>

		<template data-ashlar-template="users-empty">
			<p>No workspace members yet. Click <strong>Add user</strong> to invite someone.</p>
		</template>

		<template data-ashlar-template="users-empty-filtered">
			<p>No members match your search or filters. <button type="button" class="btn btn-sm" data-ashlar-table-clear-all>Reset</button></p>
		</template>

		<footer class="ashlar-table__footer">
			<span><span data-ashlar-table-total data-ashlar-number>0</span> members</span>
			<span class="hidden">(<span data-ashlar-table-filtered data-ashlar-number>0</span> matching)</span>
			<span class="hidden">(<span data-ashlar-table-selected data-ashlar-number>0</span> selected)</span>
			<span data-ashlar-table-loading class="hidden">Syncing…</span>
		</footer>
	</div>

	<!-- Keep filter popovers inside data-ashlar-table-coordinator so events bubble through it -->
	<div id="status-filter-pop" data-ashlar-popover>
		<ul data-ashlar-filter="users-table">
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-reset checked> All statuses</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="active"> Active</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="invited"> Invited</label></li>
		</ul>
	</div>
</section>
```

## 3. Handle the row `edit` action in `users-coordinator.js`

Because Data-Driven rows already hold the full record object in memory, `data-ashlar-table-row-action="edit"` emits `{ table: 'users', action: 'edit', record }`.

**Replace** the `ashlar-table:row-action` listener in `users-coordinator.js` from Part 4 so it handles both `edit` and `delete`:

```js
	const form = document.getElementById('user-form');

	document.addEventListener('ashlar-table:row-action', (e) => {
		if (!e.detail || e.detail.table !== 'users') return;

		if (e.detail.action === 'edit' && form && modal) {
			window.Ashlar.ashlarFill(form, e.detail.record);
			modal.setAttribute('data-ashlar-modal-mode', 'edit');
			modal.setAttribute('data-ashlar-modal', 'open');
		}

		if (e.detail.action === 'delete' && coordinator) {
			coordinator.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-delete', {
				detail: { id: e.detail.record.id }
			}));
		}
	});
```

**Expected result:**

- **In-place DOM updates:** Editing Ada's role updates only the changed cell inside `<tr data-ashlar-table-row-id="1">` rather than rebuilding `<tbody>`, keeping focus and checkboxes intact.
- **Coordinated filtering:** Pressing <kbd>/</kbd> focuses the search box; filtering by **Invited** highlights the **Status** filter button (`.ashlar-filter-active`) and shows `(1 matching)` in the footer; clicking **Reset filters** clears both search and status filters together.

*(For every table, filter, and sort attribute option, see the [Table](../components/table.md), [Filter](../components/filter.md), and [Sort](../components/sort.md) references.)*

## Navigating large datasets: when to use local store vs. server windowing

Instead of adding manual "Page 1 · 2 · 3" pagination links when a directory grows, Ashlar scales the exact same `users-row` template in two stages:

1. **Built-in virtual scrolling (`> 200` rows — fixed runtime threshold):** As soon as a table has more than `200` visible rows, `Table` automatically recycles off-screen `<tr>` nodes so the browser only mounts rows near the viewport.
2. **Choosing between local `Data Store` caching and `data-ashlar-table-window` server paging:**
   - **Small-to-medium collections (often hundreds up to ~5,000–10,000 compact rows)** work well cached locally in `Data Store`, giving instant zero-latency search and offline filtering.
   - **Large collections (often 10,000 to 100,000+ rows)** should skip full client caching (`data-ashlar-data-store-no-local-query` or no `Data Store`) and add `data-ashlar-table-window="1000"` and `data-ashlar-table-window-page="200"` on `#users-table` so the server filters, sorts, and delivers 200-row slices on scroll while distant pages are evicted from memory.

> **Sizing note:** Those row counts are **architectural guidelines, not fixed performance guarantees**. The practical crossover point depends on **record payload size** (a compact 5-field user record vs. a 50-field object), **network bandwidth for the initial sync**, **client device memory and IndexedDB quota**, and **how many interactive controls each visible row renders**.

## Next step

Our interface is feature-complete. Continue to **[6. Making it production-ready](./06-production-ready.md)** to add offline write queuing, modal bulk-delete confirmation, server `422` and network error handling, dev-mode contract checks, and logout cleanup.
