---
name: custom-coordinator
classification: guide
status: stable
domain: frontend
summary: Step-by-step developer tutorial on building an application-level custom coordinator (ashlar-task-coordinator) with data-store, data-coordinator, DOM-first attributes, and batched consumers.
source: demo/reactive-showcase/src/app/task-coordinator.js, demo/reactive-showcase/src/app/task-details.js, demo/reactive-showcase/src/app/task-statistics.js
tags: [coordinator, reactive, store, tutorial, architecture, dom-first]
---

# 🎛️ Building a Custom Coordinator

## Summary

This tutorial teaches developers and AI coding agents how to design, build, and test a complete application-level custom coordinator (`ashlar-task-coordinator`) in Ashlar. It covers the boundaries between components, coordinators, and stores; the distinction between automatic DOM attribute observation and explicit JavaScript `createBatcher` scheduling; an 11-step walkthrough of the shipped Reactive Workspace; executable code; and architecture diagrams.

---

## 1. Core Architectural Concepts

Ashlar applications compose complex multi-panel interfaces out of six cooperating mechanisms without a Virtual DOM, `Proxy` state wrapper, or automatic JavaScript dependency tracker:

- **Component:** An autonomous DOM unit registered via `registerComponent` from [`core`](../components/core.md). Its instance lives on its host element (`el[KEY]`), manages only its own DOM subtree and ARIA attributes, emits bubbling `CustomEvent` notifications or requests, and never imports or queries sibling components.
- **Coordinator:** An application-level component mounted on a parent wrapper (`<section data-ashlar-task-coordinator>`) that connects independent child consumers. It listens on `this.dom` (never `document`), routes write requests to [`data-coordinator`](../components/data-coordinator.md), mirrors selection attributes onto child consumers, and serves record snapshots via `set-*` events.
- **Store:** [`data-store`](../components/data-store.md), an IndexedDB persistence and query engine providing indexed filtering, multi-field search, field-merging updates on a serialized mutation chain, inline JSON seed hydration, and `ready` / `settled` promises.
- **Shared Data:** Records stored once in `data-store` and delivered consistently to independent consumers (`list`, detail views, edit forms, KPI statistics, activity logs).
- **Reactive Update:** Either an attribute mutation observed automatically by the single shared `MutationObserver` on `document.body`, or a store/event callback that updates local JavaScript fields and schedules a microtask render.
- **DOM-First State:** Externally observable control state (selected ID, error presence, filter parameters, active date) resides in HTML `data-*` attributes and is read live via `defineAttrs` + `attrSpec` getters with zero mirrored JS copies.

### Automatic Attribute Observation vs. Explicit JS Scheduling

| Mechanism | Source of Truth | Change Detection | Render Trigger |
|---|---|---|---|
| **DOM Attribute State** | HTML attribute on host element (`data-ashlar-*` or declared `data-{project}-*`) | **Automatic** — single shared `MutationObserver` on `document.body` invokes declared `effect` | `effect(el, name, oldValue)` runs in observer microtask (and calls `schedule()` when paired with `createBatcher`) |
| **JavaScript Instance State** | Properties on `this` (`this.tasks = []`, `this.log = []`) | **None** — assigning `this.tasks = next` triggers nothing automatically | **Explicit** — component calls `this.schedule()` returned by [`createBatcher`](../components/reactive.md) |

---

## 2. Architecture Flows

### 2.1 Shared Data Write & Coalesced Delivery

```mermaid
sequenceDiagram
    participant Consumer as ashlar-task-details
    participant Coord as ashlar-task-coordinator
    participant DataCoord as data-coordinator
    participant Store as data-store
    participant List as list
    participant Stats as ashlar-task-statistics

    Consumer->>Coord: bubbles ashlar-task-details:request-update {id, data}
    Coord->>DataCoord: dispatch ashlar-data-coordinator:request-update {id, data}
    DataCoord->>Store: dispatch ashlar-data-store:request-update {id, data}
    Store-->>Coord: bubbles ashlar-data-store:updated (records activity, clears error attr)
    Store-->>DataCoord: bubbles ashlar-data-store:updated (waits once on store.settled)
    DataCoord->>Store: store.getAll(query)
    DataCoord->>List: dispatch ashlar-list:set-data {data, total, filtered}
    List-->>Coord: bubbles ashlar-list:rendered
    Coord->>Store: getById(selected) & getAll(query)
    Coord->>Consumer: dispatch ashlar-task-details:set-task {task}
    Coord->>Stats: dispatch ashlar-task-statistics:set-tasks {tasks, total, filtered}
```

### 2.2 Attribute Mutation → Shared Observer → Declared Effect

```mermaid
flowchart LR
    Set["el.setAttribute('data-ashlar-task-coordinator-selected', 't-03')"]
    Obs["Shared attribute MutationObserver on document.body"]
    Echo{"oldValue === current?"}
    Lookup["registry.byReactive.get(name)"]
    Run["Declared effect: follow(el)"]

    Set --> Obs --> Echo
    Echo -- "Yes" --> Noop["Stop"]
    Echo -- "No" --> Lookup --> Run
```

### 2.3 JavaScript State → `schedule()` → `createBatcher` → Render

```mermaid
sequenceDiagram
    participant Handler as Event Handler
    participant Comp as Component Instance
    participant Batcher as createBatcher (queueMicrotask)
    participant DOM as fill() / renderList()

    Handler->>Comp: this.tasks = e.detail.tasks
    Handler->>Batcher: this.draw() (queues microtask once)
    Batcher->>Comp: microtask flush -> this.render()
    Comp->>DOM: diff-checked fill() and keyed renderList()
```

### 2.4 Component Insertion & Removal → Lifecycle Observer

```mermaid
flowchart TD
    ChildMut["childList mutation under document.body"]
    Added["Added Element matching selector"]
    Init["el[KEY] = new ComponentFn(el)"]
    Removed["Removed Element matching selector"]
    Moved{"document.contains(node)?"}
    Teardown["el[KEY].destroy() and delete el[KEY]"]

    ChildMut --> Added --> Init
    ChildMut --> Removed --> Moved
    Moved -- "Yes (same-task move)" --> Preserve["Keep instance"]
    Moved -- "No" --> Teardown
```

---

## 3. Eleven-Step Tutorial (`ashlar-task-coordinator`)

> [!NOTE]
> The showcase inside this repository uses `data-ashlar-task-*` because it ships under `demo/reactive-showcase/`. In external applications, use a project prefix such as `data-acme-task-*` (`acmeTaskCoordinator`). Declared `ATTRIBUTES` effects run for any `data-*` prefix; see [Project prefixes](../../components/core/README.md#project-prefixes).

### Step 1 — Define the Responsibility
Keep persistence in [`data-store`](../components/data-store.md) + [`data-coordinator`](../components/data-coordinator.md), DOM rendering inside individual consumers (`ashlar-task-list`, `ashlar-task-details`, `ashlar-task-form`, `ashlar-task-statistics`, `ashlar-task-activity`), and cross-component orchestration inside `ashlar-task-coordinator`. Assign distinct fields per writer so concurrent updates merge cleanly in `data-store`:
- `ashlar-task-form` writes `title`, `description`, `priority`, `assignee`, `due`.
- `ashlar-task-details` writes `status`.
- `ashlar-task-list` writes `note`.

### Step 2 — Define the Coordinator
Register via `registerComponent` with a typed `ATTRIBUTES` contract (`data-ashlar-task-coordinator`, `data-ashlar-task-coordinator-selected` with `effect: follow`, and `data-ashlar-task-coordinator-error`), live getters via `defineAttrs(this, dom, attrSpec(ATTRIBUTES))`, and a subtree listener guard:

```javascript
TaskCoordinator.prototype._on = function (name, handler) {
	const listener = e => {
		if (e.target.closest('[data-ashlar-task-coordinator]') === this.dom) handler(e);
	};
	this.dom.addEventListener(name, listener);
	this._listeners.push([name, listener]);
};
```

### Step 3 — Connect the Store
Nest `<li id="tasks-store" data-ashlar-data-store>` inside `<ul id="tasks-module" data-ashlar-data-coordinator="tasks" data-ashlar-search="" hidden>`. Bind [`search`](../components/search.md) (`data-ashlar-search-for="tasks-module"`) and [`filter`](../components/filter.md) (`data-ashlar-filter="tasks-module"`) declaratively by ID. Follow Command & Query Separation (CQS):
- **Queries:** Read `store.ready`, `store.getById(id)`, and `store.getAll(this._query())`. Because `data-coordinator` exposes no public query getter method, `_query()` parses its documented `data-ashlar-data-coordinator-search` and `data-ashlar-data-coordinator-filters` attributes via `URLSearchParams`.
- **Commands:** Dispatch `ashlar-data-coordinator:request-create`, `request-update`, and `request-delete` on the `[data-ashlar-data-coordinator]` child element.

### Step 4 — Connect Consumers
Map every consumer role in a declarative `CONSUMERS` array (`selector`, `request`, `follows`, `set`, `detail`, `refresh`). Each consumer dispatches `ashlar-task-*:request-data` at the end of its constructor; the coordinator catches it on `this.dom` and calls `_serve(consumer, e.target)`, mirroring `follows` attributes and dispatching `set-*` after checking `this.dom[KEY] === this && this.dom.contains(el)`.

### Step 5 — Handle Actions
Consumers emit bubbling intent events (`ashlar-task-list:request-select`, `ashlar-task-details:request-update`, `ashlar-task-details:request-delete`, `ashlar-task-form:request-create`, `ashlar-task-form:request-update`, `ashlar-task-form:request-new`). Pair single-item delete buttons with [`confirm`](../components/confirm.md) (`data-ashlar-confirm`) so confirmation is handled declaratively before the click reaches the consumer's request dispatcher. For `request-delete`, read the task title with `store.getById(id)` before dispatching `request-delete` so the activity log can record the deleted task's title.

### Step 6 — Handle Shared Data Changes
Listen to `ashlar-data-store:created`, `updated`, and `deleted` to append entries to the bounded `this.log` array, remove `data-ashlar-task-coordinator-error`, and clear `selected` when the active task is deleted. Listen to `ashlar-data-store:mutation-error`, `ashlar-data-store:initialization-error`, and `ashlar-data-coordinator:error` to set `data-ashlar-task-coordinator-error`. Use `ashlar-list:rendered` (fired after `data-coordinator` coalesces writes over `store.settled` and updates [`list`](../components/list.md)) to refresh `details`, `statistics`, and `activity` — deliberately omitting `ashlar-task-form` from `refresh: true` so active user typing in the form is preserved.

### Step 7 — Handle Local JavaScript State
In consumers with local array payloads (`ashlar-task-statistics`, `ashlar-task-activity`), create a microtask scheduler via `this.draw = createBatcher(() => this.render())`. Assigning `this.tasks = e.detail.tasks` mutates plain JS memory without side effects; calling `this.draw()` coalesces synchronous updates into one `render()` pass.

### Step 8 — Handle DOM Attribute State
Mutate observable control state strictly through attributes (`setAttribute` / `removeAttribute`). Setting `data-ashlar-task-coordinator-selected` triggers `effect: follow` via the shared body attribute observer, updating `data-ashlar-task-*-task` across consumers identically whether triggered by user clicks or DevTools edits.

### Step 9 — Handle Derived Presentation
Compute counts, overdue totals, completion percentages, and per-assignee workloads using ordinary pure functions (`countBy`, `isOverdue`, `workloadOf`, `summarize`) inside `render()`. Ashlar provides no automatic memoisation; `store.settled` write coalescing, `createBatcher`, and diff-checked [`fill`](../components/fill.md) / `renderList` keep recomputation fast and DOM writes minimal.

### Step 10 — Cleanup
Implement `destroy()` on both the coordinator and every consumer:
- Remove all registered event listeners.
- Remove coordinator-written host and child attributes (`data-ashlar-task-coordinator-error`, `consumer.follows`, `aria-pressed`, `aria-current`, `data-ashlar-task-statistics-computed`).
- Clear consumer fields (`fill(this.dom, blank)` with `null` values; `renderList(..., [])`).
- Delete `this.dom[KEY]` and guard async `.then()` callbacks with `this.dom[KEY] === this && this.dom.contains(el)`.

### Step 11 — Test the Coordinator
Run real browser tests against the compiled bundle covering initialization, multi-consumer selection sync, concurrent multi-writer field preservation, CRUD updates, error banner recovery, dynamic consumer insertion into `#task-extras`, consumer removal cleanup, and `ashlarTaskCoordinator.destroy()` teardown (`node tests/headless/task-coordinator.mjs` and `node tests/headless/reactive-workspace.mjs`).

---

## 4. Complete Executable Reference

### HTML Shell

```html
<section id="workspace-app" data-ashlar-task-coordinator>
	<ul id="tasks-module" data-ashlar-data-coordinator="tasks" data-ashlar-search="" hidden>
		<li id="tasks-store"
		    data-ashlar-data-store
		    data-ashlar-data-store-indexes="status,priority,assignee"
		    data-ashlar-data-store-search-fields="title,description,assignee">
			<script type="application/json">[
				{"id":"t-01","title":"Design REST API","description":"Define endpoints.","status":"active","priority":"high","assignee":"Ana Petrova","due":"2026-12-18","note":""}
			]</script>
		</li>
	</ul>

	<section id="task-error" role="alert"><p>A change could not be saved.</p></section>

	<section id="task-statistics" data-ashlar-task-statistics data-ashlar-task-statistics-today="2026-12-14">
		<p>Showing <strong data-ashlar-field="shown">0</strong> of <strong data-ashlar-field="total">0</strong> (<output data-ashlar-field="percent">0</output>%)</p>
		<ul data-ashlar-task-statistics-workload></ul>
		<template data-ashlar-template="task-workload-row">
			<li><span data-ashlar-field="name"></span> <strong data-ashlar-field="open"></strong></li>
		</template>
	</section>

	<search aria-label="Search tasks">
		<input type="search" data-ashlar-search-for="tasks-module" placeholder="Search tasks">
		<button type="button" data-ashlar-search-clear aria-label="Clear search">&times;</button>
	</search>

	<section id="task-list" data-ashlar-list="tasks" data-ashlar-list-source="tasks" data-ashlar-task-list>
		<ul data-ashlar-list-body></ul>
		<template data-ashlar-template="tasks-row">
			<li data-ashlar-item>
				<strong data-ashlar-field="title"></strong>
				<span data-ashlar-field="status"></span>
				<input type="text" aria-label="Next step" data-ashlar-task-list-note data-ashlar-attr="value:note">
			</li>
		</template>
	</section>

	<article id="task-details" data-ashlar-task-details>
		<h4 data-ashlar-field="title"></h4>
		<p data-ashlar-field="description"></p>
		<ul>
			<li><button type="button" data-ashlar-task-details-status="todo">Todo</button></li>
			<li><button type="button" data-ashlar-task-details-status="active">Active</button></li>
			<li><button type="button" data-ashlar-task-details-status="review">Review</button></li>
			<li><button type="button" data-ashlar-task-details-status="done">Done</button></li>
		</ul>
		<button type="button" data-ashlar-confirm="Click again to delete" data-ashlar-task-details-delete>Delete task</button>
	</article>

	<form id="task-form" data-ashlar-form data-ashlar-task-form action="tasks" method="post">
		<label for="task-title">Title</label>
		<input id="task-title" name="title" required>
		<label for="task-due">Due date</label>
		<input id="task-due" name="due" type="date" required>
		<ul>
			<li><button type="button" data-ashlar-task-form-new>New task</button></li>
			<li><button type="submit">Save task</button></li>
		</ul>
	</form>

	<section id="task-activity" data-ashlar-task-activity>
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

### Coordinator Implementation (`ashlar-task-coordinator.js`)

```javascript
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.Ashlar;

	const KEY = 'ashlarTaskCoordinator';
	const ERROR = 'data-ashlar-task-coordinator-error';
	const LOG_LIMIT = 50;
	const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];

	const CONSUMERS = [
		{ selector: '[data-ashlar-task-list]', request: 'ashlar-task-list:request-data', follows: 'data-ashlar-task-list-task' },
		{ selector: '[data-ashlar-task-details]', request: 'ashlar-task-details:request-data', follows: 'data-ashlar-task-details-task', set: 'ashlar-task-details:set-task', detail: 'task', refresh: true },
		{ selector: '[data-ashlar-task-form]', request: 'ashlar-task-form:request-data', follows: 'data-ashlar-task-form-task', set: 'ashlar-task-form:set-task', detail: 'task' },
		{ selector: '[data-ashlar-task-statistics]', request: 'ashlar-task-statistics:request-data', set: 'ashlar-task-statistics:set-tasks', detail: 'tasks', refresh: true },
		{ selector: '[data-ashlar-task-activity]', request: 'ashlar-task-activity:request-data', set: 'ashlar-task-activity:set-entries', detail: 'entries', refresh: true }
	];

	const ATTRIBUTES = {
		'data-ashlar-task-coordinator': { type: 'marker', description: 'Coordinates the task consumers inside it' },
		'data-ashlar-task-coordinator-selected': { prop: 'selected', type: 'string', fallback: '', effect: follow, description: 'Id of the selected task' },
		'data-ashlar-task-coordinator-error': { type: 'boolean', description: 'Present from a failed write until the next successful one' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function follow(el) {
		el[KEY]._follow();
	}

	function TaskCoordinator(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.log = [];
		this._seq = 0;
		this._titles = new Map();
		this._listeners = [];

		this._on('ashlar-task-list:request-select', e => this._select(e.detail.id));
		this._on('ashlar-task-list:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ashlar-task-details:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ashlar-task-details:request-delete', e => this._remove(e.detail.id));
		this._on('ashlar-task-form:request-create', e => this._write('create', { data: Object.assign({ status: 'todo', note: '' }, e.detail.data) }));
		this._on('ashlar-task-form:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ashlar-task-form:request-new', () => this._select(''));
		for (const consumer of CONSUMERS) this._on(consumer.request, e => this._serve(consumer, e.target));

		this._on('ashlar-list:rendered', () => this._refresh());
		this._on('ashlar-data-store:created', e => this._record('created', e.detail));
		this._on('ashlar-data-store:updated', e => this._record('updated', e.detail));
		this._on('ashlar-data-store:deleted', e => this._record('deleted', e.detail));
		this._on('ashlar-data-store:mutation-error', () => this._fail());
		this._on('ashlar-data-store:initialization-error', () => this._fail());
		this._on('ashlar-data-coordinator:error', () => this._fail());
	}

	TaskCoordinator.prototype._on = function (name, handler) {
		const listener = e => {
			if (e.target.closest('[data-ashlar-task-coordinator]') === this.dom) handler(e);
		};
		this.dom.addEventListener(name, listener);
		this._listeners.push([name, listener]);
	};

	TaskCoordinator.prototype._store = function () {
		return this.dom.querySelector('[data-ashlar-data-store]').ashlarDataStore;
	};

	TaskCoordinator.prototype._select = function (id) {
		if (id) this.dom.setAttribute('data-ashlar-task-coordinator-selected', id);
		else this.dom.removeAttribute('data-ashlar-task-coordinator-selected');
	};

	TaskCoordinator.prototype._write = function (action, detail) {
		dispatch(this.dom.querySelector('[data-ashlar-data-coordinator]'), 'ashlar-data-coordinator:request-' + action, detail);
	};

	TaskCoordinator.prototype._remove = function (id) {
		this._store().getById(id).then(task => {
			this._titles.set(id, task ? task.title : '');
			this._write('delete', { id });
		});
	};

	TaskCoordinator.prototype._query = function () {
		const module = this.dom.querySelector('[data-ashlar-data-coordinator]');
		const params = new URLSearchParams(module.getAttribute('data-ashlar-data-coordinator-filters') || '');
		const filters = {};
		for (const key of new Set(params.keys())) filters[key] = params.getAll(key);
		return { search: module.getAttribute('data-ashlar-data-coordinator-search') || '', filters };
	};

	TaskCoordinator.prototype._detail = function (kind) {
		if (kind === 'entries') return Promise.resolve({ entries: this.log.slice() });
		const store = this._store();
		return Promise.resolve(store.ready).then(() => {
			if (kind === 'tasks') return store.getAll(this._query()).then(r => ({ tasks: r.data, total: r.total, filtered: r.filtered }));
			if (!this.selected) return { task: null };
			return store.getById(this.selected).then(task => ({ task }));
		});
	};

	TaskCoordinator.prototype._serve = function (consumer, el) {
		if (consumer.follows) {
			if (this.selected) el.setAttribute(consumer.follows, this.selected);
			else el.removeAttribute(consumer.follows);
		}
		if (!consumer.set) return;
		this._detail(consumer.detail).then(detail => {
			if (this.dom[KEY] === this && this.dom.contains(el)) dispatch(el, consumer.set, detail);
		});
	};

	TaskCoordinator.prototype._each = function (consumer, fn) {
		for (const el of this.dom.querySelectorAll(consumer.selector)) fn(el);
	};

	TaskCoordinator.prototype._follow = function () {
		for (const consumer of CONSUMERS) {
			if (consumer.follows) this._each(consumer, el => this._serve(consumer, el));
		}
	};

	TaskCoordinator.prototype._refresh = function () {
		for (const consumer of CONSUMERS) {
			if (consumer.refresh) this._each(consumer, el => this._serve(consumer, el));
		}
	};

	TaskCoordinator.prototype._record = function (kind, detail) {
		this.dom.removeAttribute(ERROR);
		if (kind === 'deleted') {
			if (detail.missing) return;
			const ids = detail.ids || [detail.id];
			for (const id of ids) {
				this._push('deleted', this._titles.get(id) || '', []);
				this._titles.delete(id);
			}
			if (ids.includes(this.selected)) this._select('');
			return;
		}
		const previous = detail.previous || {};
		const fields = kind === 'created' ? [] : TASK_FIELDS.filter(name => detail.record[name] !== previous[name]);
		if (kind === 'updated' && !fields.length) return;
		this._push(kind, detail.record.title, fields);
	};

	TaskCoordinator.prototype._push = function (kind, title, fields) {
		this.log.push({ id: ++this._seq, at: Math.floor(Date.now() / 1000), kind, title, fields: fields.join(', ') });
		if (this.log.length > LOG_LIMIT) this.log.shift();
	};

	TaskCoordinator.prototype._fail = function () {
		this.dom.setAttribute(ERROR, '');
	};

	TaskCoordinator.prototype.destroy = function () {
		for (const [name, listener] of this._listeners) this.dom.removeEventListener(name, listener);
		this.dom.removeAttribute(ERROR);
		for (const consumer of CONSUMERS) {
			if (consumer.follows) this._each(consumer, el => el.removeAttribute(consumer.follows));
		}
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-coordinator', KEY, TaskCoordinator, 'ashlar-task-coordinator', { attributes: ATTRIBUTES });
})();
```

---

## Related Documents

- [Reactive Architecture Guide](./reactive-architecture.md)
- [Coordinator Authoring Guide](./coordinator-authoring.md)
- [Component Authoring Guide](./component-authoring.md)
- [Reactive Workspace Pattern](../patterns/reactive-workspace.md)
- [JS Component Model Doctrine](../doctrine/js-component-model.md)
- [Data Layer Doctrine](../doctrine/data-layer.md)
- [`core`](../components/core.md)
- [`data-store`](../components/data-store.md)
- [`data-coordinator`](../components/data-coordinator.md)
- [`list`](../components/list.md)
- [`form`](../components/form.md)
