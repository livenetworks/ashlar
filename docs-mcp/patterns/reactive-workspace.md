---
name: reactive-workspace
classification: pattern
status: stable
domain: frontend
summary: Multi-panel enterprise task workspace connecting an IndexedDB store, search/filter controls, keyed list, detail inspector, edit form, derived statistics, and activity timeline through one custom coordinator.
source: demo/reactive-showcase/index.html, demo/reactive-showcase/src/app/task-coordinator.js
tags: [patterns, reactive, coordinator, store, list, form, workspace, master-detail]
---

# ⚡ reactive-workspace

---

## 1. Problem & Context

When an enterprise screen combines a searchable/filterable task list, a master-detail inspector, a live create/edit form, derived KPI statistics, and an audit/activity timeline — with multiple components writing different fields of the same record — declarative click-to-modal triggers ([`modal-crud`](./modal-crud.md)) are not enough on their own.

The `reactive-workspace` pattern pairs Ashlar's built-in data layer ([`data-store`](../components/data-store.md) + [`data-coordinator`](../components/data-coordinator.md)) with **one subtree-scoped Layer 2 custom coordinator** (`ashlar-task-coordinator`) wrapping five completely independent child consumers:

- **Single Persistence Owner:** `data-store` owns all records (hydrated from inline JSON seed or empty IndexedDB) and merges concurrent partial updates by field.
- **Zero Sibling Coupling:** List, details, form, statistics, and activity panels never import or query one another; they announce readiness via `*:request-data`, emit user intent via `*:request-*`, and render payloads delivered via `*:set-*`.
- **Preserved In-Progress Edits:** Background store updates refresh `list`, `details`, `statistics`, and `activity` while leaving `form` untouched so active user typing survives status or inline-note changes.

---

## 2. Complete HTML Markup

### Base HTML Markup

```html
<section id="workspace-app" data-ashlar-task-coordinator aria-labelledby="workspace-title">
	<header>
		<h2 id="workspace-title">Product team tasks</h2>
	</header>

	<!-- Hidden Data Layer: Data Coordinator + Seeded IndexedDB Store -->
	<ul id="tasks-module" data-ashlar-data-coordinator="tasks" data-ashlar-search="" hidden>
		<li id="tasks-store"
		    data-ashlar-data-store
		    data-ashlar-data-store-indexes="status,priority,assignee"
		    data-ashlar-data-store-search-fields="title,description,assignee">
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
	<section id="task-statistics" data-ashlar-task-statistics data-ashlar-task-statistics-today="2026-12-14" aria-labelledby="statistics-title">
		<header>
			<h3 id="statistics-title">Statistics</h3>
			<p>Showing <strong data-ashlar-field="shown">0</strong> of <strong data-ashlar-field="total">0</strong> tasks. Computed <output data-ashlar-field="computed">0</output> times.</p>
		</header>
		<ul aria-label="Tasks by status">
			<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Todo</span><strong data-ashlar-stat-value data-ashlar-field="todo">0</strong></article></li>
			<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Active</span><strong data-ashlar-stat-value data-ashlar-field="active">0</strong></article></li>
			<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Review</span><strong data-ashlar-stat-value data-ashlar-field="review">0</strong></article></li>
			<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Done</span><strong data-ashlar-stat-value data-ashlar-field="done">0</strong></article></li>
			<li><article data-ashlar-stat-card data-tone="overdue"><span data-ashlar-stat-label>Overdue</span><strong data-ashlar-stat-value data-ashlar-field="overdue">0</strong></article></li>
		</ul>
		<p><progress max="100" value="0" data-ashlar-attr="value:percent" aria-label="Completion of the tasks shown"></progress> <output data-ashlar-field="percent">0</output>% complete</p>
		<ul data-ashlar-task-statistics-workload aria-label="Open tasks per person"></ul>
		<template data-ashlar-template="task-workload-row">
			<li><span data-ashlar-field="name"></span> <strong data-ashlar-field="open"></strong></li>
		</template>
	</section>

	<!-- Declarative Search, Filters & Consumer 2: Keyed Task List -->
	<section id="task-board" aria-labelledby="board-title">
		<header>
			<h3 id="board-title">Tasks</h3>
			<search aria-label="Search tasks">
				<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
				<input type="search" placeholder="Search title, description, person" data-ashlar-search-for="tasks-module">
				<button type="button" data-ashlar-search-clear aria-label="Clear search">
					<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
				</button>
			</search>
		</header>
		<ul id="filter-status" data-ashlar-filter="tasks-module" aria-label="Filter by status">
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-reset checked> All</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="todo"> Todo</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="active"> Active</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="review"> Review</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="done"> Done</label></li>
		</ul>
		<section id="task-list" data-ashlar-list="tasks" data-ashlar-list-source="tasks" data-ashlar-task-list aria-label="Task list">
			<ul data-ashlar-list-body></ul>
			<template data-ashlar-template="tasks-row">
				<li data-ashlar-item>
					<strong data-ashlar-field="title"></strong>
					<span data-ashlar-field="status" data-ashlar-attr="data-status:status"></span>
					<span data-ashlar-field="priority" data-ashlar-attr="data-priority:priority"></span>
					<span data-ashlar-field="assignee"></span>
					<time data-ashlar-field="due" data-ashlar-attr="datetime:due"></time>
					<input type="text" placeholder="Next step" aria-label="Next step" data-ashlar-task-list-note data-ashlar-attr="value:note">
				</li>
			</template>
		</section>
	</section>

	<!-- Consumer 3: Task Details Inspector -->
	<article id="task-details" data-ashlar-task-details aria-labelledby="details-title">
		<header><h3 id="details-title">Task details</h3></header>
		<section data-state="empty" data-ashlar-empty-state="no-data">
			<h4>No task selected</h4>
			<p>Select a row to see it here.</p>
		</section>
		<section data-state="task">
			<h4 data-ashlar-field="title"></h4>
			<p data-ashlar-field="description"></p>
			<dl>
				<dt>Status</dt><dd data-ashlar-field="status" data-ashlar-attr="data-status:status"></dd>
				<dt>Priority</dt><dd data-ashlar-field="priority" data-ashlar-attr="data-priority:priority"></dd>
				<dt>Assigned to</dt><dd data-ashlar-field="assignee"></dd>
				<dt>Due</dt><dd><time data-ashlar-field="due" data-ashlar-attr="datetime:due"></time></dd>
				<dt>Next step</dt><dd data-ashlar-field="note"></dd>
			</dl>
			<ul aria-label="Set status">
				<li><button type="button" data-ashlar-task-details-status="todo" aria-pressed="false">Todo</button></li>
				<li><button type="button" data-ashlar-task-details-status="active" aria-pressed="false">Active</button></li>
				<li><button type="button" data-ashlar-task-details-status="review" aria-pressed="false">Review</button></li>
				<li><button type="button" data-ashlar-task-details-status="done" aria-pressed="false">Done</button></li>
			</ul>
			<button type="button" data-ashlar-confirm="Click again to delete" data-ashlar-task-details-delete>Delete task</button>
		</section>
	</article>

	<!-- Consumer 4: Validated Create / Edit Form -->
	<form id="task-form" data-ashlar-form data-ashlar-task-form action="tasks" method="post" aria-labelledby="form-title">
		<header><h3 id="form-title"><span data-ashlar-mode="new">New task</span><span data-ashlar-mode="edit">Edit task</span></h3></header>
		<div class="form-element">
			<label for="task-title">Title</label>
			<input id="task-title" name="title" required data-ashlar-validate>
			<ul data-ashlar-validate-errors>
				<li hidden data-ashlar-validate-error="required">A title is required</li>
			</ul>
		</div>
		<div class="form-element">
			<label for="task-description">Description</label>
			<textarea id="task-description" name="description" rows="3"></textarea>
		</div>
		<div class="form-element">
			<label for="task-due">Due date</label>
			<input id="task-due" name="due" type="date" required data-ashlar-validate>
			<ul data-ashlar-validate-errors>
				<li hidden data-ashlar-validate-error="required">A due date is required</li>
			</ul>
		</div>
		<ul class="form-actions">
			<li><button type="button" data-ashlar-task-form-new>New task</button></li>
			<li><button type="submit">Save task</button></li>
		</ul>
	</form>

	<!-- Consumer 5: Activity Timeline -->
	<section id="task-activity" data-ashlar-task-activity aria-labelledby="activity-title">
		<header><h3 id="activity-title">Activity</h3></header>
		<ol></ol>
		<template data-ashlar-template="task-activity-row">
			<li>
				<time data-ashlar-field="clock" data-ashlar-attr="datetime:at"></time>
				<h4><span data-ashlar-field="kind"></span> <span data-ashlar-field="title"></span></h4>
				<p data-ashlar-field="fields"></p>
			</li>
		</template>
	</section>
</section>
```

---

## 3. Included Components

| Component | Role in the Pattern |
|---|---|
| [`data-store`](../components/data-store.md) | IndexedDB persistence, inline JSON seed hydration, secondary index & search queries, field-level update merging, and `settled` batch boundary. |
| [`data-coordinator`](../components/data-coordinator.md) | Connects `search` and `filter` to `data-store`, coalesces synchronous write blocks over `store.settled`, and delivers `ashlar-list:set-data`. |
| [`list`](../components/list.md) | Renders task rows with keyed in-place DOM reuse (preserving focus in inline note inputs) and shared virtual scrolling above 200 items. |
| [`search`](../components/search.md) | Point-to-point search input targeting `tasks-module` via `data-ashlar-search-for`. |
| [`filter`](../components/filter.md) | Point-to-point checkbox filter groups targeting `tasks-module` via `data-ashlar-filter`. |
| [`form`](../components/form.md) | Form prefill/reset receiver (`ashlarFill`) for new vs. edit task modes. |
| [`validate`](../components/validate.md) | Constraint validation gate preventing invalid submits before `ashlar-task-form` emits `request-create` / `request-update`. |
| [`confirm`](../components/confirm.md) | Two-click in-place confirmation gate on the single-task delete button in `ashlar-task-details`. |
| [`ashlar-fill`](../components/fill.md) | Diff-checked DOM field/attribute population (`fill`) and form fan-out (`ashlarFill`). |
| [`reactive`](../components/reactive.md) | Microtask render batcher (`createBatcher`) used by `ashlar-task-statistics` and `ashlar-task-activity`. |

---

## 4. Data Flow

1. **Boot & Handshake:** Each child consumer dispatches `ashlar-task-*:request-data` on construction. The enclosing `ashlar-task-coordinator` awaits `store.ready` and replies with `set-task`, `set-tasks`, or `set-entries`.
2. **Selection Bridge:** Clicking a row emits `ashlar-task-list:request-select`, causing the coordinator to set `data-ashlar-task-coordinator-selected="<id>"`. Its declared attribute `effect` mirrors `data-ashlar-task-*-task` onto list, details, and form, and sends `set-task` to details and form.
3. **Write & Coalesced Refresh:** Actions in list (`note`), details (`status` / delete), or form (`title`, `description`, `priority`, `assignee`, `due`) emit `request-*` events to `ashlar-task-coordinator`, which dispatches `ashlar-data-coordinator:request-*`. `data-store` commits to IndexedDB; `data-coordinator` waits once on `store.settled` and updates `list`; on `ashlar-list:rendered`, `ashlar-task-coordinator` refreshes `details`, `statistics`, and `activity`.

---

## 5. Common Pitfalls

> [!CAUTION]
> 1. **Listening on `document` instead of `this.dom`:** Attaching coordinator listeners to `document` breaks multi-instance isolation. Always bind to `this.dom` and guard `e.target.closest('[data-ashlar-task-coordinator]') === this.dom`.
> 2. **Sending unowned fields on update:** If `ashlar-task-form` serializes and sends stale `status` or `note` fields, it will overwrite concurrent edits from `ashlar-task-details` or `ashlar-task-list`. Keep field ownership disjoint across writers.
> 3. **Refreshing the edit form on every store write:** Including `ashlar-task-form` in post-render `_refresh()` resets inputs while the user is typing. Refresh `ashlar-task-form` only when `selected` changes (`_follow()`).
> 4. **Adding IndexedDB stores after page load:** All `data-store` elements must exist in HTML at initial load because IndexedDB fixes object stores on database open.

---

## 6. Related Patterns & Components

- [`custom-coordinator`](../guides/custom-coordinator.md) — Full 11-step tutorial and JavaScript implementation for this pattern.
- [`reactive-architecture`](../guides/reactive-architecture.md) — Complete DOM-first reactive model, benchmarks, and known limitations.
- [`modal-crud`](./modal-crud.md) — Zero-JS declarative modal create/edit pattern when custom cross-panel coordination is not needed.
- [`data-table-sync`](./data-table-sync.md) — Synchronizing `ashlar-table`, `sort`, `filter`, and `search`.
- [`workspace-shell`](./workspace-shell.md) — Three-column `100dvh` enterprise-edge layout shell.
