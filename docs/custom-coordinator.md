# Building a Custom Coordinator in Ashlar

> A step-by-step developer guide and complete reference implementation for building application-level coordinators on Ashlar's DOM-first reactive architecture, based on the shipped `ln-task-coordinator` in [demo/reactive-showcase/](../demo/reactive-showcase/index.html).

For the core reactive runtime (`fill`, `renderList`, `createBatcher`, attribute observation, and performance measurements), see [Reactive Architecture](./reactive.md). For general coordinator rules and Doctrine boundaries, see [The Coordinator Doctrine](./architecture/coordinator.md).

---

## 1. Architectural Concepts

Ashlar applications do not build a single component tree or wrap JavaScript objects in `Proxy` traps in memory. Instead, complex screens are composed from six distinct, cooperating building blocks:

### Component
An autonomous DOM module registered via `registerComponent` from [ln-core](../components/ln-core/README.md). Each component instance attaches directly to its host element (`el[KEY]`), owns only its internal markup and ARIA state, emits bubbling `CustomEvent` requests or notifications, and never imports, queries, or calls sibling components.

### Coordinator
An application-level component mounted on a parent wrapper element (for example, `<section data-ln-task-coordinator>`) that connects otherwise independent child components. It listens on its own host element (`this.dom`) for bubbling child request events, routes persistence requests to the data layer, mirrors shared selection attributes onto consumers, and delivers data snapshots back via `set-*` events.

### Store
A local-first IndexedDB persistence and query engine ([ln-data-store](../components/ln-data-store/README.md)). It stores records, maintains secondary indexes and search fields, runs field-merging updates on a serialized mutation chain, exposes `ready` and `settled` promises, and emits `ln-data-store:created`, `updated`, `deleted`, and error events. It knows nothing about UI components or network transport.

### Shared Data
Application records owned once by `ln-data-store` and projected to multiple independent views through [ln-data-coordinator](../components/ln-data-coordinator/README.md) (for built-in views like [ln-list](../components/ln-list/README.md) and `ln-table`) and your custom coordinator (for domain panels like task details, edit forms, statistics, and activity logs).

### Reactive Update
An explicit or event-driven cycle that refreshes only the affected DOM:
- **Attribute-driven**: `setAttribute()` triggers the single shared attribute `MutationObserver`, which invokes the component's declared `effect`.
- **Event-driven**: A store write settles, `ln-data-coordinator` batches notifications over `store.settled`, and consumers receive updated payloads and schedule a microtask render.

### DOM-First State
Control state that governs component behavior from the outside (selected record ID, active filter, open/closed state, error flag, comparison date) lives directly on HTML `data-*` attributes. `defineAttrs` + `attrSpec` create live getters that read `getAttribute()` on every access, eliminating stale JavaScript copies and allowing browser DevTools or external scripts to inspect and drive the UI directly.

### Automatic Attribute Observation vs. Explicit JavaScript Scheduling

Understanding the boundary between Ashlar's two update triggers is essential:

| Dimension | DOM Attribute State | Local JavaScript Instance State |
|---|---|---|
| **Where it lives** | HTML attributes on the host element (`data-ln-*` or declared `data-{project}-*`) | Properties on the component instance (`this.tasks = []`, `this.log = []`) |
| **Best suited for** | Externally inspectable control flags, active IDs, modes, dates, error markers | Record arrays, bounded logs, `AbortController`, timers, `queryGen` |
| **How changes are detected** | **Automatic** — one shared `MutationObserver` on `document.body` invokes the declared `effect` | **Explicit** — mutating `this.tasks.push(...)` or `this.count = 2` triggers nothing on its own |
| **How the DOM updates** | The declared `effect` runs in the observer microtask (and calls `schedule()` if rendering is batched) | The component explicitly calls `this.schedule()` returned by `createBatcher(renderFn, afterRender)` |

> [!IMPORTANT]
> There is **no** `Proxy`, signal wrapper, or automatic JavaScript dependency tracker in Ashlar. Assigning `this.tasks = nextTasks` stores the reference in memory and nothing else; calling `this.draw()` (from `createBatcher`) schedules one coalesced DOM render at the next microtask checkpoint.

---

## 2. Architecture Diagrams

### 2.1 Shared Data Write & Fan-Out (`Component → Coordinator → Store → Consumers`)

```mermaid
sequenceDiagram
    participant Details as ln-task-details
    participant TaskCoord as ln-task-coordinator
    participant DataCoord as ln-data-coordinator
    participant Store as ln-data-store (IndexedDB)
    participant List as ln-list + ln-task-list
    participant Stats as ln-task-statistics

    Details->>TaskCoord: bubbles ln-task-details:request-update {id, data}
    TaskCoord->>DataCoord: dispatch ln-data-coordinator:request-update {id, data}
    DataCoord->>Store: dispatch ln-data-store:request-update {id, data}
    Store->>Store: IndexedDB transaction merges fields
    Store-->>TaskCoord: bubbles ln-data-store:updated (appends activity log, clears error attr)
    Store-->>DataCoord: bubbles ln-data-store:updated (awaits store.settled once per write block)
    DataCoord->>Store: store.getAll(currentQuery)
    DataCoord->>List: dispatch ln-list:set-data {data, total, filtered}
    List->>List: keyed in-place row update
    List-->>TaskCoord: bubbles ln-list:rendered
    TaskCoord->>Store: getById(selected) & getAll(query)
    TaskCoord->>Details: dispatch ln-task-details:set-task {task}
    TaskCoord->>Stats: dispatch ln-task-statistics:set-tasks {tasks, total, filtered}
```

### 2.2 DOM Attribute Mutation (`setAttribute → Shared Observer → Component Effect`)

```mermaid
flowchart LR
    Write["Caller or DevTools runs el.setAttribute('data-ln-task-coordinator-selected', 't-03')"]
    Obs["Shared attribute MutationObserver on document.body (lifecycle.js)"]
    Echo{"oldValue === el.getAttribute(name)?"}
    Index["Lookup registry.byReactive.get(name) for declared data-* effect"]
    Guard{"el[entry.attribute] instance exists?"}
    Effect["Run declared effect: follow(el) -> mirror attribute & dispatch set-task"]

    Write --> Obs --> Echo
    Echo -- "Yes (same value)" --> Skip["Stop (no-op)"]
    Echo -- "No" --> Index --> Guard
    Guard -- "Yes" --> Effect
    Guard -- "No" --> Skip2["Stop"]
```

### 2.3 Explicit JavaScript State Scheduling (`Mutation → schedule() → Batcher → Render`)

```mermaid
sequenceDiagram
    participant Event as set-tasks Handler
    participant Inst as TaskStatistics Instance
    participant Batcher as createBatcher (queueMicrotask)
    participant DOM as fill() & renderList()

    Event->>Inst: this.tasks = e.detail.tasks (plain JS assignment — no auto-trigger)
    Event->>Inst: this.total = e.detail.total
    Event->>Batcher: this.draw() (sets pending = true, queues microtask)
    Note over Inst,Batcher: Additional synchronous this.draw() calls see pending === true and return immediately
    Batcher->>Inst: microtask flush -> pending = false -> this.render()
    Inst->>DOM: fill(this.dom, summary) — writes only changed text/attributes
    Inst->>DOM: renderList(workloadEl, rows, ...) — reuses keyed <li> elements in place
```

### 2.4 Component Insertion & Removal (`DOM Mutation → Lifecycle Observer → Init / Destroy`)

```mermaid
flowchart TD
    Mut["DOM childList mutation under document.body"]
    CE{"Inside contenteditable?"}
    Added["For each added Element matching registered selector"]
    InitCheck{"el[KEY] already defined?"}
    Construct["el[KEY] = new ComponentFn(el)"]
    Removed["For each removed Element matching registered selector"]
    StillInDoc{"document.contains(node)? (same-task move)"}
    Destroy["Call el[KEY].destroy() and delete el[KEY]"]

    Mut --> CE
    CE -- "Yes" --> Ignore["Ignore subtree"]
    CE -- "No" --> Added & Removed
    Added --> InitCheck
    InitCheck -- "No" --> Construct
    InitCheck -- "Yes" --> Keep["Keep existing instance"]
    Removed --> StillInDoc
    StillInDoc -- "Yes" --> KeepMove["Preserve instance across move"]
    StillInDoc -- "No" --> Destroy
```

---

## 3. Step-by-Step Tutorial: `ln-task-coordinator`

This tutorial walks through the real task workspace in `demo/reactive-showcase/`.

> [!NOTE]
> **Choosing an attribute prefix:** Because the showcase ships inside the Ashlar repository's `demo/` suite, its attributes use `data-ln-task-*`. In your own application, use your project's prefix (for example `data-acme-task-*` and `acmeTaskCoordinator`). `registerComponent` runs declared `ATTRIBUTES` effects for **any** `data-*` prefix, while library schema synchronization (`npm run sync:ln-schemas`) scans only `components/ln-*/`. See [Project prefixes](../components/ln-core/README.md#project-prefixes).

---

### Step 1 — Define the Responsibility

Before writing code, separate what belongs in the **store**, the **consumers**, and the **custom coordinator**:

| Layer | Owns | Must Never Do |
|---|---|---|
| **Data Layer** (`ln-data-store` + `ln-data-coordinator`) | IndexedDB persistence, inline seed hydration, search/filter query execution, field-level record merging, batched `ln-list` delivery via `store.settled` | Know about selection state, detail panels, forms, or activity logs |
| **Consumers** (`ln-task-list`, `ln-task-details`, `ln-task-form`, `ln-task-statistics`, `ln-task-activity`) | Rendering their own DOM subtree from payloads they receive, managing local form inputs/ARIA, emitting `*:request-*` events when the user acts | Import or query another consumer, read `ln-data-store` directly, or mutate shared records |
| **Custom Coordinator** (`ln-task-coordinator`) | Selected task ID (`data-ln-task-coordinator-selected`), routing consumer write requests to `ln-data-coordinator`, serving current snapshots to consumers, maintaining the bounded session activity log, toggling `data-ln-task-coordinator-error` | Duplicate IndexedDB persistence, build consumer DOM, or attach `document`-wide listeners |

**Multi-writer field ownership:** Because `ln-data-store` merges fields on `request-update`, multiple consumers can safely edit different aspects of the same task concurrently as long as each writer sends only the fields it owns:
- `ln-task-form` writes `title`, `description`, `priority`, `assignee`, `due` (never `status` or `note`).
- `ln-task-details` writes `status`.
- `ln-task-list` writes `note` (from the inline row `<input>`).
- On creation (`ln-task-form:request-create`), `ln-task-coordinator` supplies the initial defaults `{ status: 'todo', note: '' }`.

---

### Step 2 — Define the Coordinator

Register `ln-task-coordinator` as a standard Ashlar component with an `ATTRIBUTES` contract, `attrSpec`, `defineAttrs`, and a subtree-guarded listener helper `_on`:

```javascript
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.lnCore;

	const KEY = 'lnTaskCoordinator';
	const ERROR = 'data-ln-task-coordinator-error';
	const LOG_LIMIT = 50;
	const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];

	const ATTRIBUTES = {
		'data-ln-task-coordinator': {
			type: 'marker',
			description: 'Coordinates the task consumers inside it'
		},
		'data-ln-task-coordinator-selected': {
			prop: 'selected',
			type: 'string',
			fallback: '',
			effect: follow,
			description: 'Id of the selected task'
		},
		'data-ln-task-coordinator-error': {
			type: 'boolean',
			description: 'Present from a failed write until the next successful one'
		}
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
		// Listener bindings follow in Steps 4–6...
	}

	// Subtree boundary: only handle events from this coordinator's own children,
	// so nested or sibling workspace instances on the same page never collide.
	TaskCoordinator.prototype._on = function (name, handler) {
		const listener = e => {
			if (e.target.closest('[data-ln-task-coordinator]') === this.dom) handler(e);
		};
		this.dom.addEventListener(name, listener);
		this._listeners.push([name, listener]);
	};
```

**Why `e.target.closest('[data-ln-task-coordinator]') === this.dom` matters:** Events bubble up the DOM tree. Binding on `this.dom` (never `document`) keeps sibling coordinators isolated, and checking `closest(...) === this.dom` ensures a nested coordinator's events are not double-handled by an outer ancestor coordinator.

*(In a bundled application that does not load `ashlar.iife.js`, import `{ registerComponent, defineAttrs, attrSpec, dispatch }` from `@livenetworks/ashlar/components/ln-core/index.js` instead of reading `window.lnCore`. Never load both in the same page.)*

---

### Step 3 — Connect the Store

Place `ln-data-store` inside a hidden `ln-data-coordinator` child element within the coordinator's subtree. Search (`data-ln-search-for="tasks-module"`) and filter lists (`data-ln-filter="tasks-module"`) target the data coordinator by ID in pure HTML:

```html
<section id="workspace-app" data-ln-task-coordinator>
	<ul id="tasks-module" data-ln-data-coordinator="tasks" data-ln-search="" hidden>
		<li id="tasks-store"
		    data-ln-data-store
		    data-ln-data-store-indexes="status,priority,assignee"
		    data-ln-data-store-search-fields="title,description,assignee">
			<script type="application/json">[
				{"id":"t-01","title":"Design REST API for task export","description":"Define endpoints, payloads and error codes.","status":"active","priority":"high","assignee":"Ana Petrova","due":"2026-12-18","note":""}
			]</script>
		</li>
	</ul>
	<!-- Consumers live alongside #tasks-module inside #workspace-app -->
</section>
```

Inside `TaskCoordinator`, follow **Command & Query Separation (CQS)**:
- **Queries (reading data):** Resolve the child store via `this.dom.querySelector('[data-ln-data-store]').lnDataStore`, wait for `store.ready`, and call read-only queries (`store.getById`, `store.getAll`).
- **Commands (mutating data):** Never call mutation methods on `lnDataStore` directly. Dispatch `ln-data-coordinator:request-create`, `request-update`, or `request-delete` on the `[data-ln-data-coordinator]` child so the data coordinator orchestrates store persistence and connector sync.

```javascript
	TaskCoordinator.prototype._store = function () {
		return this.dom.querySelector('[data-ln-data-store]').lnDataStore;
	};

	TaskCoordinator.prototype._write = function (action, detail) {
		dispatch(
			this.dom.querySelector('[data-ln-data-coordinator]'),
			'ln-data-coordinator:request-' + action,
			detail
		);
	};

	// Library boundary note: ln-data-coordinator does not expose a JS getter for its
	// active query, so _query() reads its documented state attributes directly.
	TaskCoordinator.prototype._query = function () {
		const module = this.dom.querySelector('[data-ln-data-coordinator]');
		const params = new URLSearchParams(module.getAttribute('data-ln-data-coordinator-filters') || '');
		const filters = {};
		for (const key of new Set(params.keys())) filters[key] = params.getAll(key);
		return {
			search: module.getAttribute('data-ln-data-coordinator-search') || '',
			filters
		};
	};
```

> [!NOTE]
> **Public API boundary:** `ln-data-coordinator` stores its active search and filter state on its own `data-ln-data-coordinator-search` and `data-ln-data-coordinator-filters` attributes rather than exposing a JavaScript `getQuery()` method. Parsing those documented attributes with `URLSearchParams` keeps `ln-task-statistics` 100% aligned with `ln-list` whenever filters or search terms change.

---

### Step 4 — Connect Consumers

Declare a descriptor table (`CONSUMERS`) mapping each consumer's selector, handshake event (`request-data`), optional selection-mirror attribute (`follows`), data delivery event (`set`), payload kind (`detail`), and post-render refresh participation (`refresh`):

```javascript
	const CONSUMERS = [
		{ selector: '[data-ln-task-list]', request: 'ln-task-list:request-data', follows: 'data-ln-task-list-task' },
		{ selector: '[data-ln-task-details]', request: 'ln-task-details:request-data', follows: 'data-ln-task-details-task', set: 'ln-task-details:set-task', detail: 'task', refresh: true },
		{ selector: '[data-ln-task-form]', request: 'ln-task-form:request-data', follows: 'data-ln-task-form-task', set: 'ln-task-form:set-task', detail: 'task' },
		{ selector: '[data-ln-task-statistics]', request: 'ln-task-statistics:request-data', set: 'ln-task-statistics:set-tasks', detail: 'tasks', refresh: true },
		{ selector: '[data-ln-task-activity]', request: 'ln-task-activity:request-data', set: 'ln-task-activity:set-entries', detail: 'entries', refresh: true }
	];
```

In the `TaskCoordinator` constructor, listen for every consumer's `request-data` event:

```javascript
	for (const consumer of CONSUMERS) {
		this._on(consumer.request, e => this._serve(consumer, e.target));
	}
```

When a consumer initializes — whether during initial page load or when dynamically appended into `#task-extras` later — its constructor dispatches `dispatch(dom, 'ln-task-*:request-data', {})`. The event bubbles to `TaskCoordinator`, which serves that exact element:

```javascript
	TaskCoordinator.prototype._detail = function (kind) {
		if (kind === 'entries') return Promise.resolve({ entries: this.log.slice() });
		const store = this._store();
		return Promise.resolve(store.ready).then(() => {
			if (kind === 'tasks') {
				return store.getAll(this._query()).then(r => ({
					tasks: r.data,
					total: r.total,
					filtered: r.filtered
				}));
			}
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
			// Async liveness guard: both coordinator and consumer must still be mounted.
			if (this.dom[KEY] === this && this.dom.contains(el)) {
				dispatch(el, consumer.set, detail);
			}
		});
	};
```

Notice how decoupled this is:
- The coordinator does not assume a single instance of any consumer (`_each` uses `querySelectorAll(consumer.selector)`).
- Adding a second `<section data-ln-task-activity>` at runtime works immediately because it emits `ln-task-activity:request-data` upon mounting and is included in future `_each` refreshes.

---

### Step 5 — Handle Actions

Consumers translate user interactions (button clicks, form submissions, row note edits) into bubbling `request-*` events without touching any other component.

In the consumer (`ln-task-details.js`):

```javascript
	this._onClick = e => {
		const button = e.target.closest('button');
		if (!button || !this.task) return;
		if (button.hasAttribute('data-ln-task-details-delete')) {
			dispatch(dom, 'ln-task-details:request-delete', { id: this.task });
		} else if (button.hasAttribute('data-ln-task-details-status')) {
			dispatch(dom, 'ln-task-details:request-update', {
				id: this.task,
				data: { status: button.getAttribute('data-ln-task-details-status') }
			});
		}
	};
```

> [!TIP]
> Notice the delete button in HTML carries `data-ln-confirm="Click again to delete"` alongside `data-ln-task-details-delete`. On the first click, `ln-confirm` arms the button and calls `stopImmediatePropagation()`, preventing the click from reaching `_onClick`. Only on the second confirming click does `_onClick` run and dispatch `ln-task-details:request-delete` — zero confirmation logic is needed inside `ln-task-details` or `ln-task-coordinator`.

In `TaskCoordinator`, map each consumer request to either a selection attribute write (`_select`) or a data-coordinator request (`_write` / `_remove`):

```javascript
	this._on('ln-task-list:request-select', e => this._select(e.detail.id));
	this._on('ln-task-list:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
	this._on('ln-task-details:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
	this._on('ln-task-details:request-delete', e => this._remove(e.detail.id));
	this._on('ln-task-form:request-create', e => this._write('create', { data: Object.assign({ status: 'todo', note: '' }, e.detail.data) }));
	this._on('ln-task-form:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
	this._on('ln-task-form:request-new', () => this._select(''));
```

When deleting a record, `_remove` reads the task's title before issuing `request-delete` because once IndexedDB deletes the record, its title can no longer be queried for the activity timeline:

```javascript
	TaskCoordinator.prototype._remove = function (id) {
		this._store().getById(id).then(task => {
			this._titles.set(id, task ? task.title : '');
			this._write('delete', { id });
		});
	};
```

---

### Step 6 — Handle Shared Data Changes

When writes hit `ln-data-store`, two event streams run inside the coordinator's subtree:

1. **Per-mutation store facts (`ln-data-store:created`, `updated`, `deleted`):**
   `ln-data-store` runs writes sequentially on its IndexedDB mutation chain and emits one event as each write completes. `TaskCoordinator` listens to these events to append entries to its bounded `this.log` array, clear any previous `data-ln-task-coordinator-error` flag, and clear `selected` if the selected task was deleted:

   ```javascript
   	this._on('ln-data-store:created', e => this._record('created', e.detail));
   	this._on('ln-data-store:updated', e => this._record('updated', e.detail));
   	this._on('ln-data-store:deleted', e => this._record('deleted', e.detail));
   	this._on('ln-data-store:mutation-error', () => this._fail());
   	this._on('ln-data-store:initialization-error', () => this._fail());
   	this._on('ln-data-coordinator:error', () => this._fail());
   ```

2. **Batched view refresh (`store.settled` → `ln-list:rendered` → `_refresh()`):**
   Ten writes queued in one synchronous block complete across ten separate IndexedDB tasks, so a microtask batcher alone would still fire ten times. Instead, on the first write event, `ln-data-coordinator` snapshots `store.settled` (a read-only promise on `ln-data-store` that resolves once every write queued up to that point has finished) and delivers `ln-list:set-data` **once** for the entire batch.
   When `ln-list` finishes reconciling its rows and emits `ln-list:rendered` (which also fires whenever search or filters change!), `TaskCoordinator` refreshes every consumer marked `refresh: true`:

   ```javascript
   	this._on('ln-list:rendered', () => this._refresh());

   	TaskCoordinator.prototype._refresh = function () {
   		for (const consumer of CONSUMERS) {
   			if (consumer.refresh) this._each(consumer, el => this._serve(consumer, el));
   		}
   	};
   ```

   **Why `ln-task-form` has `refresh: undefined` (false):** `ln-task-form` has `follows: 'data-ln-task-form-task'`, so selecting a different task (`_follow()`) loads that task into the form. However, background store updates (`_refresh()`) deliberately skip `ln-task-form` so that changing a task's status in `ln-task-details` or editing a row note in `ln-task-list` never overwrites unsaved text the user is actively typing in the form!

---

### Step 7 — Handle Local JavaScript State

Components that hold arrays or structured records in JavaScript memory (`ln-task-statistics`, `ln-task-activity`) pair plain instance properties with `createBatcher`:

```javascript
	function TaskActivity(dom) {
		this.dom = dom;
		this.entries = [];
		this.draw = createBatcher(() => this.render());

		this._onSet = e => {
			this.entries = e.detail.entries; // 1. Plain JS assignment — triggers nothing
			this.draw();                     // 2. Explicit schedule() — queues one microtask render
		};
		dom.addEventListener('ln-task-activity:set-entries', this._onSet);
		dispatch(dom, 'ln-task-activity:request-data', {});
	}

	TaskActivity.prototype.render = function () {
		if (!this.dom[KEY]) return;
		renderList(
			this.dom.querySelector('ol'),
			this.entries.slice().reverse(),
			'task-activity-row',
			entry => entry.id,
			(row, entry) => fill(row, view(entry)),
			'ln-task-activity'
		);
	};
```

Key rules for local JavaScript state:
1. Assigning `this.entries = e.detail.entries` does not touch the DOM and does not trigger any watcher.
2. Calling `this.draw()` sets an internal `pending = true` flag and enqueues `this.render()` via `queueMicrotask`. Any further `this.draw()` calls in the same synchronous block return immediately without enqueuing duplicate renders.
3. Guard `render()` with `if (!this.dom[KEY]) return;` (or `if (this._destroyed) return;`) so a microtask queued right before `destroy()` never mutates a torn-down element.

---

### Step 8 — Handle DOM Attribute State

Control state belongs on HTML attributes and is bridged to behavior through `ATTRIBUTES` + `defineAttrs`:

1. **Coordinator selection (`data-ln-task-coordinator-selected`):**
   `_select(id)` does **not** call `_follow()` directly. Its entire body writes or removes the attribute:

   ```javascript
   	TaskCoordinator.prototype._select = function (id) {
   		if (id) this.dom.setAttribute('data-ln-task-coordinator-selected', id);
   		else this.dom.removeAttribute('data-ln-task-coordinator-selected');
   	};
   ```

   Whether selection changes via a row click (`request-select`), the "New task" button (`request-new`), deleting the selected task, an automated test, or editing `data-ln-task-coordinator-selected="t-02"` directly in browser DevTools, the single shared attribute observer catches the mutation in a microtask, filters out same-value writes (`oldValue === el.getAttribute(name)`), and invokes `effect: follow`. `_follow()` then mirrors `data-ln-task-*-task` onto `ln-task-list`, `ln-task-details`, and `ln-task-form`, and dispatches `set-task`.

2. **Pairing an attribute effect with `createBatcher` (`data-ln-task-statistics-today`):**
   In `ln-task-statistics`, `data-ln-task-statistics-today` declares `effect: redraw`, where `redraw` calls `el[KEY].draw()`. If both `data-ln-task-statistics-today` and `set-tasks` fire in the same turn, `createBatcher` coalesces both into a single `render()` execution.

3. **Live getters (`defineAttrs`):**
   `defineAttrs(this, dom, ATTR_SPEC)` defines getter-only properties (`this.selected`, `this.today`, `this.computed`, `this.task`) that call `getAttribute()` on every read. Because nothing is cached in a JS field, `this.selected` is already accurate immediately after `setAttribute()`, even before the observer microtask runs.

---

### Step 9 — Handle Derived Presentation

Ashlar intentionally omits memoised computed graphs (`computed()`, `$derived`). Derived presentation values — totals, filtered counts, overdue counts, completion percentages, and per-assignee open workloads — are ordinary pure JavaScript functions called during `render()`:

```javascript
	function countBy(tasks, key) {
		const counts = {};
		for (const task of tasks) counts[task[key]] = (counts[task[key]] || 0) + 1;
		return counts;
	}

	function isOverdue(task, today) {
		return task.status !== 'done' && task.due !== '' && task.due < today;
	}

	function workloadOf(tasks) {
		const open = countBy(tasks.filter(task => task.status !== 'done'), 'assignee');
		return Object.keys(open)
			.sort((a, b) => open[b] - open[a] || a.localeCompare(b))
			.map(name => ({ name, open: open[name] }));
	}

	function summarize(tasks, total, today) {
		const byStatus = countBy(tasks, 'status');
		const done = byStatus.done || 0;
		return {
			shown: tasks.length,
			total,
			todo: byStatus.todo || 0,
			active: byStatus.active || 0,
			review: byStatus.review || 0,
			done,
			overdue: tasks.filter(task => isOverdue(task, today)).length,
			percent: tasks.length ? Math.round(done * 100 / tasks.length) : 0
		};
	}
```

**Trade-off and why it stays fast:**
- Because there is no dependency tracking on individual record fields, `summarize()` and `workloadOf()` run on every `set-tasks` delivery — even if the write modified a `note` field that statistics do not display. (`ln-task-statistics` increments `data-ln-task-statistics-computed` on every `render()` to make this transparent.)
- Three mechanisms keep this cheap:
  1. `ln-data-coordinator` coalesces synchronous blocks of store writes via `store.settled`, so 100 synchronous writes trigger **1** `set-tasks` delivery and **1** statistics recomputation.
  2. `createBatcher` coalesces multiple synchronous triggers within the component into **1** `render()`.
  3. `fill()` and `renderList()` diff against current DOM values, so unchanged KPI cards and unchanged assignee rows incur **0** DOM mutations.

---

### Step 10 — Cleanup

When an element is removed from the document (or `el[KEY].destroy()` is called manually), the component must leave zero dangling listeners, zero lingering state attributes on surviving elements, and zero post-destroy async side effects.

**Coordinator teardown (`ln-task-coordinator.js`):**

```javascript
	TaskCoordinator.prototype.destroy = function () {
		for (const [name, listener] of this._listeners) {
			this.dom.removeEventListener(name, listener);
		}
		this.dom.removeAttribute(ERROR);
		for (const consumer of CONSUMERS) {
			if (consumer.follows) {
				this._each(consumer, el => el.removeAttribute(consumer.follows));
			}
		}
		delete this.dom[KEY];
	};
```

**Consumer teardown (`ln-task-details.js`):**

```javascript
	TaskDetails.prototype.destroy = function () {
		this.dom.removeEventListener('click', this._onClick);
		this.dom.removeEventListener('ln-task-details:set-task', this._onSet);
		for (const button of this.dom.querySelectorAll('[data-ln-task-details-status]')) {
			button.removeAttribute('aria-pressed');
		}
		fill(this.dom, BLANK); // BLANK maps every field in FIELDS to null, clearing text and bound attributes
		delete this.dom[KEY];
	};
```

Notice the three teardown guarantees:
1. **Listeners removed & instance deleted (`delete this.dom[KEY]`):** Subsequent bubbling events or attribute changes skip the element immediately.
2. **DOM normalized:** Passing `null` values to `fill(this.dom, blank)` clears bound `[data-ln-field]` text and removes `[data-ln-attr]` attributes; `ln-task-coordinator` removes `data-ln-task-*-task` follow attributes and `data-ln-task-coordinator-error`.
3. **In-flight async reads dropped:** In `_serve()`, `if (this.dom[KEY] === this && this.dom.contains(el))` prevents any pending `store.getById` / `store.getAll` promise from dispatching `set-*` after either the consumer or the coordinator has been destroyed. No `:destroyed` event is ever emitted.

---

### Step 11 — Test the Coordinator

Verify custom coordinators against the real Ashlar bundle in headless Chrome (`tests/headless/_harness.mjs`), testing user-level interactions and DOM state rather than mocking `ln-core`.

A complete coordinator test suite ([tests/headless/task-coordinator.mjs](../tests/headless/task-coordinator.mjs) and [tests/headless/reactive-workspace.mjs](../tests/headless/reactive-workspace.mjs)) covers eight scenarios:

1. **Initialization:** Store hydrates its 24 inline seed records; `lnTaskCoordinator` and all five consumer instances (`lnTaskList`, `lnTaskDetails`, `lnTaskForm`, `lnTaskStatistics`, `lnTaskActivity`) mount automatically and render consistent initial counts (`24` rows, `24` shown, `4` overdue).
2. **Multiple consumers:** Selecting a row updates `data-ln-task-coordinator-selected` on the host, mirrors `data-ln-task-*-task` to list/details/form, marks `aria-current="true"` on the row, fills details, and prefills the edit form.
3. **Multiple writers:** Dispatching a `status` update from `ln-task-details` and a `title` update from `ln-task-form` on the same task ID in the same synchronous block preserves both fields in `ln-data-store`, the list row, and the details view.
4. **Data updates (create, update, filter, delete):** Creating a task updates the store, list, statistics, and activity log in one cycle; deleting the currently selected task records its title in the activity log and clears selection across all consumers.
5. **Error handling:** Emitting `ln-data-coordinator:error` or `ln-data-store:mutation-error` sets `data-ln-task-coordinator-error` (revealing the `[role="alert"]` banner via CSS), and the next successful store write removes the attribute.
6. **Dynamic consumer insertion:** Appending a cloned `<section data-ln-task-activity>` into `#task-extras` auto-initializes via the lifecycle observer, dispatches `request-data`, and immediately receives current and subsequent activity entries.
7. **Consumer removal:** Removing the dynamic consumer triggers `destroy()`, deletes `el.lnTaskActivity`, and ensures zero `set-entries` deliveries reach the removed node on subsequent writes while surviving consumers continue updating.
8. **Coordinator destruction:** Calling `workspaceEl.lnTaskCoordinator.destroy()` removes all coordinator listeners, clears `data-ln-task-coordinator-error` and every `data-ln-task-*-task` follow attribute on children, deletes `workspaceEl.lnTaskCoordinator`, and guarantees subsequent consumer `request-*` or store events are ignored cleanly.

Run the coordinator tests against your local web server (`http://localhost/ln-ashlar/demo/`):

```bash
node tests/headless/task-coordinator.mjs
node tests/headless/reactive-workspace.mjs
```

---

## 4. Complete Executable Code Examples

All files below run directly in the browser without a bundler when loaded after `dist/ashlar.iife.js` (as shipped in [demo/reactive-showcase/index.html](../demo/reactive-showcase/index.html)).

### 4.1 HTML Markup & Store Configuration

```html
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<title>Task Workspace — Ashlar</title>
	<link rel="stylesheet" href="../dist/ashlar.css">
	<script src="../dist/ashlar.iife.js" defer></script>
	<script type="module" src="src/app/ln-task-coordinator.js"></script>
	<script type="module" src="src/app/ln-task-list.js"></script>
	<script type="module" src="src/app/ln-task-details.js"></script>
	<script type="module" src="src/app/ln-task-form.js"></script>
	<script type="module" src="src/app/ln-task-statistics.js"></script>
	<script type="module" src="src/app/ln-task-activity.js"></script>
</head>
<body>
<section id="workspace-app" data-ln-task-coordinator aria-labelledby="workspace-title">
	<header>
		<h2 id="workspace-title">Product team tasks</h2>
	</header>

	<!-- Data Coordinator + Seeded IndexedDB Store -->
	<ul id="tasks-module" data-ln-data-coordinator="tasks" data-ln-search="" hidden>
		<li id="tasks-store"
		    data-ln-data-store
		    data-ln-data-store-indexes="status,priority,assignee"
		    data-ln-data-store-search-fields="title,description,assignee">
			<script type="application/json">[
				{"id":"t-01","title":"Design REST API for task export","description":"Define endpoints, payloads and error codes for exporting tasks.","status":"active","priority":"high","assignee":"Ana Petrova","due":"2026-12-18","note":""},
				{"id":"t-02","title":"Fix API rate limiter bug","description":"Requests are rejected after the first burst; limits are not reset.","status":"active","priority":"urgent","assignee":"Marko Nikolov","due":"2026-12-10","note":""},
				{"id":"t-03","title":"Write onboarding guide","description":"Step-by-step guide for new team members, with screenshots.","status":"todo","priority":"medium","assignee":"Elena Stojanova","due":"2026-12-22","note":""}
			]</script>
		</li>
	</ul>

	<section id="task-error" role="alert">
		<p>A change could not be saved. The list shows what the store holds.</p>
	</section>

	<!-- Consumer 1: Derived Statistics -->
	<section id="task-statistics" data-ln-task-statistics data-ln-task-statistics-today="2026-12-14" aria-labelledby="statistics-title">
		<header>
			<h3 id="statistics-title">Statistics</h3>
			<p>Showing <strong data-ln-field="shown">0</strong> of <strong data-ln-field="total">0</strong> tasks. Computed <output data-ln-field="computed">0</output> times.</p>
		</header>
		<section>
			<ul aria-label="Tasks by status">
				<li><article data-ln-stat-card><span data-ln-stat-label>Todo</span><strong data-ln-stat-value data-ln-field="todo">0</strong></article></li>
				<li><article data-ln-stat-card><span data-ln-stat-label>Active</span><strong data-ln-stat-value data-ln-field="active">0</strong></article></li>
				<li><article data-ln-stat-card><span data-ln-stat-label>Review</span><strong data-ln-stat-value data-ln-field="review">0</strong></article></li>
				<li><article data-ln-stat-card><span data-ln-stat-label>Done</span><strong data-ln-stat-value data-ln-field="done">0</strong></article></li>
				<li><article data-ln-stat-card data-tone="overdue"><span data-ln-stat-label>Overdue</span><strong data-ln-stat-value data-ln-field="overdue">0</strong></article></li>
			</ul>
			<p><progress max="100" value="0" data-ln-attr="value:percent" aria-label="Completion of the tasks shown"></progress> <output data-ln-field="percent">0</output>% complete</p>
			<h4 id="workload-title">Open tasks per person</h4>
			<ul data-ln-task-statistics-workload aria-labelledby="workload-title"></ul>
		</section>
		<template data-ln-template="task-workload-row">
			<li><span data-ln-field="name"></span> <strong data-ln-field="open"></strong></li>
		</template>
	</section>

	<!-- Search, Filters & Consumer 2: Task List -->
	<section id="task-board" aria-labelledby="board-title">
		<header>
			<h3 id="board-title">Tasks</h3>
			<search aria-label="Search tasks">
				<input type="search" placeholder="Search title, description, person" data-ln-search-for="tasks-module">
				<button type="button" data-ln-search-clear aria-label="Clear search">&times;</button>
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

	<!-- Consumer 3: Task Details -->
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
			<ul id="task-details-statuses" aria-label="Set status">
				<li><button type="button" data-ln-task-details-status="todo" aria-pressed="false">Todo</button></li>
				<li><button type="button" data-ln-task-details-status="active" aria-pressed="false">Active</button></li>
				<li><button type="button" data-ln-task-details-status="review" aria-pressed="false">Review</button></li>
				<li><button type="button" data-ln-task-details-status="done" aria-pressed="false">Done</button></li>
			</ul>
			<button type="button" data-ln-confirm="Click again to delete" data-ln-task-details-delete>Delete task</button>
		</section>
	</article>

	<!-- Consumer 4: Create / Edit Form -->
	<form id="task-form" data-ln-form data-ln-task-form action="tasks" method="post">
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
			<label for="task-priority">Priority</label>
			<input id="task-priority" name="priority" value="medium">
		</div>
		<div class="form-element">
			<label for="task-assignee">Assigned to</label>
			<input id="task-assignee" name="assignee" value="Ana Petrova">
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
		<section><ol></ol></section>
		<template data-ln-template="task-activity-row">
			<li>
				<time data-ln-field="clock" data-ln-attr="datetime:at"></time>
				<h4><span data-ln-field="kind"></span> <span data-ln-field="title"></span></h4>
				<p data-ln-field="fields"></p>
			</li>
		</template>
	</section>

	<section id="task-extras" aria-label="Additional consumers"></section>
</section>
</body>
</html>
```

### 4.2 Coordinator JavaScript ([ln-task-coordinator.js](../demo/reactive-showcase/src/app/ln-task-coordinator.js))

```javascript
// The one component that knows several consumers. It listens on its own element, never on
// document, and writes only through the data coordinator it contains.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.lnCore;

	const KEY = 'lnTaskCoordinator';
	const ERROR = 'data-ln-task-coordinator-error';
	const LOG_LIMIT = 50;
	const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];

	// One row per consumer: where to find it, what it asks with, what it is told.
	// `follows` mirrors the selection onto the consumer; `refresh` re-sends after every list render.
	const CONSUMERS = [
		{ selector: '[data-ln-task-list]', request: 'ln-task-list:request-data', follows: 'data-ln-task-list-task' },
		{ selector: '[data-ln-task-details]', request: 'ln-task-details:request-data', follows: 'data-ln-task-details-task', set: 'ln-task-details:set-task', detail: 'task', refresh: true },
		{ selector: '[data-ln-task-form]', request: 'ln-task-form:request-data', follows: 'data-ln-task-form-task', set: 'ln-task-form:set-task', detail: 'task' },
		{ selector: '[data-ln-task-statistics]', request: 'ln-task-statistics:request-data', set: 'ln-task-statistics:set-tasks', detail: 'tasks', refresh: true },
		{ selector: '[data-ln-task-activity]', request: 'ln-task-activity:request-data', set: 'ln-task-activity:set-entries', detail: 'entries', refresh: true }
	];

	const ATTRIBUTES = {
		'data-ln-task-coordinator': { type: 'marker', description: 'Coordinates the task consumers inside it' },
		'data-ln-task-coordinator-selected': { prop: 'selected', type: 'string', fallback: '', effect: follow, description: 'Id of the selected task' },
		'data-ln-task-coordinator-error': { type: 'boolean', description: 'Present from a failed write until the next successful one' }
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

		this._on('ln-task-list:request-select', e => this._select(e.detail.id));
		this._on('ln-task-list:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ln-task-details:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ln-task-details:request-delete', e => this._remove(e.detail.id));
		this._on('ln-task-form:request-create', e => this._write('create', { data: Object.assign({ status: 'todo', note: '' }, e.detail.data) }));
		this._on('ln-task-form:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ln-task-form:request-new', () => this._select(''));
		for (const consumer of CONSUMERS) this._on(consumer.request, e => this._serve(consumer, e.target));

		this._on('ln-list:rendered', () => this._refresh());
		this._on('ln-data-store:created', e => this._record('created', e.detail));
		this._on('ln-data-store:updated', e => this._record('updated', e.detail));
		this._on('ln-data-store:deleted', e => this._record('deleted', e.detail));
		this._on('ln-data-store:mutation-error', () => this._fail());
		this._on('ln-data-store:initialization-error', () => this._fail());
		this._on('ln-data-coordinator:error', () => this._fail());
	}

	// Only events from this coordinator's own subtree count, so a nested workspace stays separate.
	TaskCoordinator.prototype._on = function (name, handler) {
		const listener = e => {
			if (e.target.closest('[data-ln-task-coordinator]') === this.dom) handler(e);
		};
		this.dom.addEventListener(name, listener);
		this._listeners.push([name, listener]);
	};

	TaskCoordinator.prototype._store = function () {
		return this.dom.querySelector('[data-ln-data-store]').lnDataStore;
	};

	TaskCoordinator.prototype._select = function (id) {
		if (id) this.dom.setAttribute('data-ln-task-coordinator-selected', id);
		else this.dom.removeAttribute('data-ln-task-coordinator-selected');
	};

	TaskCoordinator.prototype._write = function (action, detail) {
		dispatch(this.dom.querySelector('[data-ln-data-coordinator]'), 'ln-data-coordinator:request-' + action, detail);
	};

	// The title is gone from the store once the record is deleted, so the activity log reads it first.
	TaskCoordinator.prototype._remove = function (id) {
		this._store().getById(id).then(task => {
			this._titles.set(id, task ? task.title : '');
			this._write('delete', { id });
		});
	};

	// The data coordinator exposes no read of its current query, so the documented attributes are parsed here.
	TaskCoordinator.prototype._query = function () {
		const module = this.dom.querySelector('[data-ln-data-coordinator]');
		const params = new URLSearchParams(module.getAttribute('data-ln-data-coordinator-filters') || '');
		const filters = {};
		for (const key of new Set(params.keys())) filters[key] = params.getAll(key);
		return { search: module.getAttribute('data-ln-data-coordinator-search') || '', filters };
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
			// The consumer may have been removed while the read was running.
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

	registerComponent('data-ln-task-coordinator', KEY, TaskCoordinator, 'ln-task-coordinator', { attributes: ATTRIBUTES });
})();
```

### 4.3 Stateless Consumer JavaScript ([ln-task-details.js](../demo/reactive-showcase/src/app/ln-task-details.js))

```javascript
// Shows the selected task. It never reads the store and never knows another consumer:
// it is told what to show and it says what the user asked for.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch, fill } = window.lnCore;

	const KEY = 'lnTaskDetails';
	const FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];
	const BLANK = {};
	for (const name of FIELDS) BLANK[name] = null;

	const ATTRIBUTES = {
		'data-ln-task-details': { type: 'marker', description: 'Shows the selected task and turns its buttons into requests' },
		'data-ln-task-details-task': { prop: 'task', type: 'string', fallback: '', description: 'Id of the task shown, written by the task coordinator' },
		'data-ln-task-details-status': { type: 'string', description: 'On a button: the status it sets' },
		'data-ln-task-details-delete': { type: 'marker', description: 'On a confirm button: deletes the task shown' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function TaskDetails(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		this._onClick = e => {
			const button = e.target.closest('button');
			if (!button || !this.task) return;
			if (button.hasAttribute('data-ln-task-details-delete')) {
				dispatch(dom, 'ln-task-details:request-delete', { id: this.task });
			} else if (button.hasAttribute('data-ln-task-details-status')) {
				dispatch(dom, 'ln-task-details:request-update', { id: this.task, data: { status: button.getAttribute('data-ln-task-details-status') } });
			}
		};
		this._onSet = e => {
			if (!e.detail || !('task' in e.detail)) return;
			const task = e.detail.task;
			fill(dom, task ? Object.assign({}, BLANK, task) : BLANK);
			for (const button of dom.querySelectorAll('[data-ln-task-details-status]')) {
				button.setAttribute('aria-pressed', String(Boolean(task) && button.getAttribute('data-ln-task-details-status') === task.status));
			}
		};

		dom.addEventListener('click', this._onClick);
		dom.addEventListener('ln-task-details:set-task', this._onSet);
		dispatch(dom, 'ln-task-details:request-data', {});
	}

	TaskDetails.prototype.destroy = function () {
		this.dom.removeEventListener('click', this._onClick);
		this.dom.removeEventListener('ln-task-details:set-task', this._onSet);
		for (const button of this.dom.querySelectorAll('[data-ln-task-details-status]')) button.removeAttribute('aria-pressed');
		fill(this.dom, BLANK);
		delete this.dom[KEY];
	};

	registerComponent('data-ln-task-details', KEY, TaskDetails, 'ln-task-details', { attributes: ATTRIBUTES });
})();
```

*(Note on CSS state switching in `#task-details`: CSS shows `[data-state="empty"]` when `[data-ln-task-details]` lacks `[data-ln-task-details-task]` and shows `[data-state="task"]` when `[data-ln-task-details-task]` is present — zero JavaScript `style.display` toggling is required.)*

### 4.4 Batched Derived Consumer JavaScript ([ln-task-statistics.js](../demo/reactive-showcase/src/app/ln-task-statistics.js))

```javascript
// Figures for the tasks it is given. Nothing is cached: every delivery recomputes, and the
// "computed" counter in the markup counts exactly that.
(function () {
	const { registerComponent, defineAttrs, attrSpec, createBatcher, dispatch, fill, renderList } = window.lnCore;

	const KEY = 'lnTaskStatistics';
	const COMPUTED = 'data-ln-task-statistics-computed';
	const SUMMARY = ['shown', 'total', 'todo', 'active', 'review', 'done', 'overdue', 'percent', 'computed'];

	const ATTRIBUTES = {
		'data-ln-task-statistics': { type: 'marker', description: 'Counts, overdue, completion and workload for the tasks it is given' },
		'data-ln-task-statistics-today': { prop: 'today', type: 'string', fallback: '', effect: redraw, description: 'ISO date that overdue is measured against; the real date when absent' },
		'data-ln-task-statistics-computed': { prop: 'computed', type: 'integer', fallback: 0, description: 'How many times the figures were computed' },
		'data-ln-task-statistics-workload': { type: 'marker', description: 'The list that receives one row per person' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function redraw(el) {
		el[KEY].draw();
	}

	function countBy(tasks, key) {
		const counts = {};
		for (const task of tasks) counts[task[key]] = (counts[task[key]] || 0) + 1;
		return counts;
	}

	function isOverdue(task, today) {
		return task.status !== 'done' && task.due !== '' && task.due < today;
	}

	function workloadOf(tasks) {
		const open = countBy(tasks.filter(task => task.status !== 'done'), 'assignee');
		return Object.keys(open)
			.sort((a, b) => open[b] - open[a] || a.localeCompare(b))
			.map(name => ({ name, open: open[name] }));
	}

	function summarize(tasks, total, today) {
		const byStatus = countBy(tasks, 'status');
		const done = byStatus.done || 0;
		return {
			shown: tasks.length,
			total,
			todo: byStatus.todo || 0,
			active: byStatus.active || 0,
			review: byStatus.review || 0,
			done,
			overdue: tasks.filter(task => isOverdue(task, today)).length,
			percent: tasks.length ? Math.round(done * 100 / tasks.length) : 0
		};
	}

	function TaskStatistics(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.tasks = [];
		this.total = 0;
		this.draw = createBatcher(() => this.render());

		this._onSet = e => {
			this.tasks = e.detail.tasks;
			this.total = e.detail.total;
			this.draw();
		};
		dom.addEventListener('ln-task-statistics:set-tasks', this._onSet);
		dispatch(dom, 'ln-task-statistics:request-data', {});
	}

	TaskStatistics.prototype.render = function () {
		if (!this.dom[KEY]) return;
		const today = this.today || new Date().toISOString().slice(0, 10);
		const computed = this.computed + 1;
		this.dom.setAttribute(COMPUTED, String(computed));
		fill(this.dom, Object.assign(summarize(this.tasks, this.total, today), { computed }));
		renderList(
			this.dom.querySelector('[data-ln-task-statistics-workload]'),
			workloadOf(this.tasks),
			'task-workload-row',
			row => row.name,
			(el, row) => fill(el, row),
			'ln-task-statistics'
		);
	};

	TaskStatistics.prototype.destroy = function () {
		this.dom.removeEventListener('ln-task-statistics:set-tasks', this._onSet);
		this.dom.removeAttribute(COMPUTED);
		renderList(this.dom.querySelector('[data-ln-task-statistics-workload]'), [], 'task-workload-row', row => row.name, () => {}, 'ln-task-statistics');
		const blank = {};
		for (const name of SUMMARY) blank[name] = null;
		fill(this.dom, blank);
		delete this.dom[KEY];
	};

	registerComponent('data-ln-task-statistics', KEY, TaskStatistics, 'ln-task-statistics', { attributes: ATTRIBUTES });
})();
```

---

## 5. Related Documentation

- [Reactive Architecture Reference](./reactive.md) — Full guide to DOM-first state, attribute observation, `createBatcher`, `fill`, `renderList`, benchmarks, and known limitations.
- [Ashlar Reactive Workspace Showcase](./reactive-showcase.md) — Live scenarios A–K, build commands, and architectural walkthrough of `demo/reactive-showcase/`.
- [The Coordinator Doctrine](./architecture/coordinator.md) — Subtree scoping rules, point-to-point ID bindings, and UI vs. Data coordinators.
- [Data Flow Architecture](./architecture/data-flow.md) — Parallel write fan-out and template binding decision matrix (`{{ field }}` vs `data-ln-field`).
- [ln-core Reference](../components/ln-core/README.md) — Low-level signatures for `registerComponent`, `defineAttrs`, `attrSpec`, `createBatcher`, `fill`, and `renderList`.
