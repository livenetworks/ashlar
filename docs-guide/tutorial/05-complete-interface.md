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

Now that `#users` ([Data Coordinator](../components/data-coordinator.md)) manages our user collection, any view on the page can subscribe to it by referencing `"users"`. When a user is created, edited, or deleted, every bound view refreshes automatically in one coordinated pass.

## 1. Add live KPI counters (`Stat`)

Drop two [Stat](../components/stat.md) cards above the table — one for total workspace members and one filtered to `status:active`:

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

As soon as `#users-store` initializes (and after every create, edit, or delete), `#users` updates both numbers automatically and removes `.is-loading`.

## 2. Build the searchable, filterable, sortable `Table`

Replace the static Part 1 table card with a [Table Coordinator](../components/table-coordinator.md) wrapping:

- A `<search>` toolbar ([Search](../components/search.md)) targeting `#users-table` — pressing <kbd>/</kbd> anywhere on the page focuses it automatically.
- A **Reset filters** button (`data-ashlar-table-clear`).
- A Data-Driven [Table](../components/table.md) (`data-ashlar-table="users" data-ashlar-table-source="users" data-ashlar-table-selectable`).
- Column [Sort](../components/sort.md) controls (`data-ashlar-sort-field="name"` and `data-ashlar-sort-field="joined"`).
- A [Popover](../components/popover.md) checkbox [Filter](../components/filter.md) on the **Status** column header.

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

	<div id="users-table" data-ashlar-table="users" data-ashlar-table-source="users" data-ashlar-table-selectable>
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

		<!-- Row template: cloned once per row, then reused in-place by record id -->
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
					<button
						type="button"
						class="btn btn-sm btn-ghost"
						data-ashlar-modal-for="user-modal"
						data-ashlar-modal-mode="edit"
						data-ashlar-fill-form="user-form"
						data-ashlar-fill-id="{{ id }}"
						data-ashlar-fill-name="{{ name }}"
						data-ashlar-fill-email="{{ email }}"
						data-ashlar-fill-role="{{ role }}"
						data-ashlar-fill-status="{{ status }}">
						Edit
					</button>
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

	<!-- Status column filter popover (kept inside data-ashlar-table-coordinator) -->
	<div id="status-filter-pop" data-ashlar-popover>
		<ul data-ashlar-filter="users-table">
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-reset checked> All statuses</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="active"> Active</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="invited"> Invited</label></li>
		</ul>
	</div>
</section>
```

## How all of these pieces cooperate

1. **Zero-JS Edit wiring:** Because `users-row` stamps `data-ashlar-fill-*` attributes onto each row's **Edit** button, clicking **Edit** fills `#user-form` and opens `#user-modal` in `"edit"` mode with zero extra JavaScript.
2. **In-place DOM updates:** When you edit Ada's role from `Admin` to `Editor`, `Table` finds `<tr data-ashlar-table-row-id="1">` and updates only the changed cell text — focus and row selection checkboxes stay untouched.
3. **Scoped filter coordination:** Keeping `#status-filter-pop` inside `<section data-ashlar-table-coordinator>` means checking **Active** automatically lights up `.ashlar-filter-active` on the **Status** header button, and clicking **Reset filters** clears both the search input and the checkbox filter together.

## Navigating large datasets: virtual scrolling vs. pagination

In traditional web apps, tables add manual "Page 1 · 2 · 3" widgets once a list grows beyond 50 items. Ashlar handles growing datasets in two progressive stages without changing your row template:

- **200 to ~10,000 rows (automatic virtual scrolling):** As soon as `#users-store` holds more than 200 matching rows, `Table` automatically recycles off-screen `<tr>` nodes so the browser only paints the rows visible in the viewport.
- **10,000 to 100,000+ rows (server sliding-window paging):** When the dataset is too large to cache in `Data Store` all at once, add `data-ashlar-data-store-no-local-query` (or omit `Data Store`) and place `data-ashlar-table-window="1000"` and `data-ashlar-table-window-page="200"` on `#users-table`. As the user scrolls, Ashlar fetches 200-row pages(`?offset=0&limit=200`, `?offset=200&limit=200`, …) on demand and evicts distant pages from memory automatically.

## Next step

Our interface is feature-complete. Continue to **[6. Making it production-ready](./06-production-ready.md)** to add offline write queuing, safe bulk-delete confirmation, server error handling, development contract checks, and lifecycle cleanup.
