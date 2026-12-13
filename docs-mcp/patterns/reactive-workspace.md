---
name: reactive-workspace
classification: pattern
status: stable
domain: frontend
summary: Multi-panel enterprise task workspace connecting an IndexedDB store, search/filter controls, keyed list, detail inspector, edit form, derived statistics, and activity timeline through one custom coordinator.
source: demo/reactive-showcase/index.html, demo/reactive-showcase/src/app/ln-task-coordinator.js
tags: [patterns, reactive, coordinator, store, list, form, workspace, master-detail]
---

# ⚡ reactive-workspace

---

## 1. Problem & Context

When an enterprise screen combines a searchable/filterable task list, a master-detail inspector, a live create/edit form, derived KPI statistics, and an audit/activity timeline — with multiple components writing different fields of the same record — declarative click-to-modal triggers ([`modal-crud`](./modal-crud.md)) are not enough on their own.

The `reactive-workspace` pattern pairs Ashlar's built-in data layer ([`ln-data-store`](../components/ln-data-store.md) + [`ln-data-coordinator`](../components/ln-data-coordinator.md)) with **one subtree-scoped Layer 2 custom coordinator** (`ln-task-coordinator`) wrapping five completely independent child consumers:

- **Single Persistence Owner:** `ln-data-store` owns all records (hydrated from inline JSON seed or empty IndexedDB) and merges concurrent partial updates by field.
- **Zero Sibling Coupling:** List, details, form, statistics, and activity panels never import or query one another; they announce readiness via `*:request-data`, emit user intent via `*:request-*`, and render payloads delivered via `*:set-*`.
- **Preserved In-Progress Edits:** Background store updates refresh `list`, `details`, `statistics`, and `activity` while leaving `form` untouched so active user typing survives status or inline-note changes.

---

## 2. Complete HTML Markup

### Base HTML Markup

```html
<section id="workspace-app" data-ln-task-coordinator aria-labelledby="workspace-title">
	<header>
		<h2 id="workspace-title">Product team tasks</h2>
	</header>

	<!-- Hidden Data Layer: Data Coordinator + Seeded IndexedDB Store -->
	<ul id="tasks-module" data-ln-data-coordinator="tasks" data-ln-search="" hidden>
		<li id="tasks-store"
		    data-ln-data-store
		    data-ln-data-store-indexes="status,priority,assignee"
		    data-ln-data-store-search-fields="title,description,assignee">
			<script type="application/json">[
				{"id":"t-01","title":"Design REST API for task export","description":"Define endpoints, payloads and error codes.","status":"active","priority":"high","assignee":"Ana Petrova","due":"2026-12-18","note":""},
				{"id":"t-02","title":"Fix API rate limiter bug","description":"Requests are rejected after the first burst.","status":"active","priority":"urgent","assignee":"Marko Nikolov","due":"2026-12-10","note":""}
			]</script>
		</li>
	</ul>

	<section id="task-error" role="alert">
		<p>A change could not be saved. The list shows what the store holds.</p>
	</section>

	<!-- Consumer 1: Derived KPI Statistics -->
	<section id="task-statistics" data-ln-task-statistics data-ln-task-statistics-today="2026-12-14" aria-labelledby="statistics-title">
		<header>
			<h3 id="statistics-title">Statistics</h3>
			<p>Showing <strong data-ln-field="shown">0</strong> of <strong data-ln-field="total">0</strong> tasks. Computed <output data-ln-field="computed">0</output> times.</p>
		</header>
		<ul aria-label="Tasks by status">
			<li><article data-ln-stat-card><span data-ln-stat-label>Todo</span><strong data-ln-stat-value data-ln-field="todo">0</strong></article></li>
			<li><article data-ln-stat-card><span data-ln-stat-label>Active</span><strong data-ln-stat-value data-ln-field="active">0</strong></article></li>
			<li><article data-ln-stat-card><span data-ln-stat-label>Review</span><strong data-ln-stat-value data-ln-field="review">0</strong></article></li>
			<li><article data-ln-stat-card><span data-ln-stat-label>Done</span><strong data-ln-stat-value data-ln-field="done">0</strong></article></li>
			<li><article data-ln-stat-card data-tone="overdue"><span data-ln-stat-label>Overdue</span><strong data-ln-stat-value data-ln-field="overdue">0</strong></article></li>
		</ul>
		<p><progress max="100" value="0" data-ln-attr="value:percent" aria-label="Completion of the tasks shown"></progress> <output data-ln-field="percent">0</output>% complete</p>
		<ul data-ln-task-statistics-workload aria-label="Open tasks per person"></ul>
		<template data-ln-template="task-workload-row">
			<li><span data-ln-field="name"></span> <strong data-ln-field="open"></strong></li>
		</template>
	</section>

	<!-- Declarative Search, Filters & Consumer 2: Keyed Task List -->
	<section id="task-board" aria-labelledby="board-title">
		<header>
			<h3 id="board-title">Tasks</h3>
			<search aria-label="Search tasks">
				<svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-search"></use></svg>
				<input type="search" placeholder="Search title, description, person" data-ln-search-for="tasks-module">
				<button type="button" data-ln-search-clear aria-label="Clear search">
					<svg class="ln-icon" aria-hidden="true"><use href="#ln-icon-x"></use></svg>
				</button>
			</search>
		</header>
		<ul id="filter-status" data-ln-filter="tasks-module" aria-label="Filter by status">
			<li><label><input type="checkbox" data-ln-filter-key="status" data-ln-filter-reset checked> All</label></li>
			<li><label><input type="checkbox" data-ln-filter-key="status" data-ln-filter-value="todo"> Todo</label></li>
			<li><label><input type="checkbox" data-ln-filter-key="status" data-ln-filter-value="active"> Active</label></li>
			<li><label><input type="checkbox" data-ln-filter-key="status" data-ln-filter-value="review"> Review</label></li>
			<li><label><input type="checkbox" data-ln-filter-key="status" data-ln-filter-value="done"> Done</label></li>
		</ul>
		<section id="task-list" data-ln-list="tasks" data-ln-list-source="tasks" data-ln-task-list aria-label="Task list">
			<ul data-ln-list-body></ul>
			<template data-ln-template="tasks-row">
				<li data-ln-item>
					<strong data-ln-field="title"></strong>
					<span data-ln-field="status" data-ln-attr="data-status:status"></span>
					<span data-ln-field="priority" data-ln-attr="data-priority:priority"></span>
					<span data-ln-field="assignee"></span>
					<time data-ln-field="due" data-ln-attr="datetime:due"></time>
					<input type="text" placeholder="Next step" aria-label="Next step" data-ln-task-list-note data-ln-attr="value:note">
				</li>
			</template>
		</section>
	</section>

	<!-- Consumer 3: Task Details Inspector -->
	<article id="task-details" data-ln-task-details aria-labelledby="details-title">
		<header><h3 id="details-title">Task details</h3></header>
		<section data-state="empty" data-ln-empty-state="no-data">
			<h4>No task selected</h4>
			<p>Select a row to see it here.</p>
		</section>
		<section data-state="task">
			<h4 data-ln-field="title"></h4>
			<p data-ln-field="description"></p>
			<dl>
				<dt>Status</dt><dd data-ln-field="status" data-ln-attr="data-status:status"></dd>
				<dt>Priority</dt><dd data-ln-field="priority" data-ln-attr="data-priority:priority"></dd>
				<dt>Assigned to</dt><dd data-ln-field="assignee"></dd>
				<dt>Due</dt><dd><time data-ln-field="due" data-ln-attr="datetime:due"></time></dd>
				<dt>Next step</dt><dd data-ln-field="note"></dd>
			</dl>
			<ul aria-label="Set status">
				<li><button type="button" data-ln-task-details-status="todo" aria-pressed="false">Todo</button></li>
				<li><button type="button" data-ln-task-details-status="active" aria-pressed="false">Active</button></li>
				<li><button type="button" data-ln-task-details-status="review" aria-pressed="false">Review</button></li>
				<li><button type="button" data-ln-task-details-status="done" aria-pressed="false">Done</button></li>
			</ul>
			<button type="button" data-ln-confirm="Click again to delete" data-ln-task-details-delete>Delete task</button>
		</section>
	</article>

	<!-- Consumer 4: Validated Create / Edit Form -->
	<form id="task-form" data-ln-form data-ln-task-form action="tasks" method="post" aria-labelledby="form-title">
		<header><h3 id="form-title"><span data-mode="new">New task</span><span data-mode="edit">Edit task</span></h3></header>
		<div class="form-element">
			<label for="task-title">Title</label>
			<input id="task-title" name="title" required data-ln-validate>
			<ul data-ln-validate-errors>
				<li hidden data-ln-validate-error="required">A title is required</li>
			</ul>
		</div>
		<div class="form-element">
			<label for="task-description">Description</label>
			<textarea id="task-description" name="description" rows="3"></textarea>
		</div>
		<div class="form-element">
			<label for="task-due">Due date</label>
			<input id="task-due" name="due" type="date" required data-ln-validate>
			<ul data-ln-validate-errors>
				<li hidden data-ln-validate-error="required">A due date is required</li>
			</ul>
		</div>
		<ul class="form-actions">
			<li><button type="button" data-ln-task-form-new>New task</button></li>
			<li><button type="submit">Save task</button></li>
		</ul>
	</form>

	<!-- Consumer 5: Activity Timeline -->
	<section id="task-activity" data-ln-task-activity aria-labelledby="activity-title">
		<header><h3 id="activity-title">Activity</h3></header>
		<ol></ol>
		<template data-ln-template="task-activity-row">
			<li>
				<time data-ln-field="clock" data-ln-attr="datetime:at"></time>
				<h4><span data-ln-field="kind"></span> <span data-ln-field="title"></span></h4>
				<p data-ln-field="fields"></p>
			</li>
		</template>
	</section>
</section>
```

---

## 3. Included Components

| Component | Role in the Pattern |
|---|---|
| [`ln-data-store`](../components/ln-data-store.md) | IndexedDB persistence, inline JSON seed hydration, secondary index & search queries, field-level update merging, and `settled` batch boundary. |
| [`ln-data-coordinator`](../components/ln-data-coordinator.md) | Connects `ln-search` and `ln-filter` to `ln-data-store`, coalesces synchronous write blocks over `store.settled`, and delivers `ln-list:set-data`. |
| [`ln-list`](../components/ln-list.md) | Renders task rows with keyed in-place DOM reuse (preserving focus in inline note inputs) and shared virtual scrolling above 200 items. |
| [`ln-search`](../components/ln-search.md) | Point-to-point search input targeting `tasks-module` via `data-ln-search-for`. |
| [`ln-filter`](../components/ln-filter.md) | Point-to-point checkbox filter groups targeting `tasks-module` via `data-ln-filter`. |
| [`ln-form`](../components/ln-form.md) | Form prefill/reset receiver (`lnFill`) for new vs. edit task modes. |
| [`ln-validate`](../components/ln-validate.md) | Constraint validation gate preventing invalid submits before `ln-task-form` emits `request-create` / `request-update`. |
| [`ln-confirm`](../components/ln-confirm.md) | Two-click in-place confirmation gate on the single-task delete button in `ln-task-details`. |
| [`ln-fill`](../components/ln-fill.md) | Diff-checked DOM field/attribute population (`fill`) and form fan-out (`lnFill`). |
| [`ln-reactive`](../components/ln-reactive.md) | Microtask render batcher (`createBatcher`) used by `ln-task-statistics` and `ln-task-activity`. |

---

## 4. Data Flow

1. **Boot & Handshake:** Each child consumer dispatches `ln-task-*:request-data` on construction. The enclosing `ln-task-coordinator` awaits `store.ready` and replies with `set-task`, `set-tasks`, or `set-entries`.
2. **Selection Bridge:** Clicking a row emits `ln-task-list:request-select`, causing the coordinator to set `data-ln-task-coordinator-selected="<id>"`. Its declared attribute `effect` mirrors `data-ln-task-*-task` onto list, details, and form, and sends `set-task` to details and form.
3. **Write & Coalesced Refresh:** Actions in list (`note`), details (`status` / delete), or form (`title`, `description`, `priority`, `assignee`, `due`) emit `request-*` events to `ln-task-coordinator`, which dispatches `ln-data-coordinator:request-*`. `ln-data-store` commits to IndexedDB; `ln-data-coordinator` waits once on `store.settled` and updates `ln-list`; on `ln-list:rendered`, `ln-task-coordinator` refreshes `details`, `statistics`, and `activity`.

---

## 5. Common Pitfalls

> [!CAUTION]
> 1. **Listening on `document` instead of `this.dom`:** Attaching coordinator listeners to `document` breaks multi-instance isolation. Always bind to `this.dom` and guard `e.target.closest('[data-ln-task-coordinator]') === this.dom`.
> 2. **Sending unowned fields on update:** If `ln-task-form` serializes and sends stale `status` or `note` fields, it will overwrite concurrent edits from `ln-task-details` or `ln-task-list`. Keep field ownership disjoint across writers.
> 3. **Refreshing the edit form on every store write:** Including `ln-task-form` in post-render `_refresh()` resets inputs while the user is typing. Refresh `ln-task-form` only when `selected` changes (`_follow()`).
> 4. **Adding IndexedDB stores after page load:** All `ln-data-store` elements must exist in HTML at initial load because IndexedDB fixes object stores on database open.

---

## 6. Related Patterns & Components

- [`custom-coordinator`](../guides/custom-coordinator.md) — Full 11-step tutorial and JavaScript implementation for this pattern.
- [`reactive-architecture`](../guides/reactive-architecture.md) — Complete DOM-first reactive model, benchmarks, and known limitations.
- [`modal-crud`](./modal-crud.md) — Zero-JS declarative modal create/edit pattern when custom cross-panel coordination is not needed.
- [`data-table-sync`](./data-table-sync.md) — Synchronizing `ln-table`, `ln-sort`, `ln-filter`, and `ln-search`.
- [`workspace-shell`](./workspace-shell.md) — Three-column `100dvh` enterprise-edge layout shell.
