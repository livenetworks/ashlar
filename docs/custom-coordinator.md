# Building a Custom Coordinator in Ashlar

> A step-by-step developer guide and complete reference implementation for building application-level coordinators on Ashlar's DOM-first reactive architecture, based on the shipped `ashlar-task-coordinator` in [demo/reactive-showcase/](../demo/reactive-showcase/index.html).

For the core reactive runtime (`fill`, `renderList`, `createBatcher`, attribute observation, and performance measurements), see [Reactive Architecture](./reactive.md). For general coordinator rules and Doctrine boundaries, see [The Coordinator Doctrine](./architecture/coordinator.md).

---

## 1. Architectural Concepts

Ashlar applications do not build a single component tree or wrap JavaScript objects in `Proxy` traps in memory. Instead, complex screens are composed from six distinct, cooperating building blocks:

### Component
An autonomous DOM module registered via `registerComponent` from [core](../components/core/README.md). Each component instance attaches directly to its host element (`el[KEY]`), owns only its internal markup and ARIA state, emits bubbling `CustomEvent` requests or notifications, and never imports, queries, or calls sibling components.

### Coordinator
An application-level component mounted on a parent wrapper element (for example, `<section data-ashlar-task-coordinator>`) that connects otherwise independent child components. It listens on its own host element (`this.dom`) for bubbling child request events, routes persistence requests to the data layer, mirrors shared selection attributes onto consumers, and delivers data snapshots back via `set-*` events.

### Store
A local-first IndexedDB persistence and query engine ([data-store](../components/data-store/README.md)). It stores records, maintains secondary indexes and search fields, runs field-merging updates on a serialized mutation chain, exposes `ready` and `settled` promises, and emits `ashlar-data-store:created`, `updated`, `deleted`, and error events. It knows nothing about UI components or network transport.

### Shared Data
Application records owned once by `data-store` and projected to multiple independent views through [data-coordinator](../components/data-coordinator/README.md) (for built-in views like [list](../components/list/README.md) and `ashlar-table`) and your custom coordinator (for domain panels like task details, edit forms, statistics, and activity logs).

### Reactive Update
An explicit or event-driven cycle that refreshes only the affected DOM:
- **Attribute-driven**: `setAttribute()` triggers the single shared attribute `MutationObserver`, which invokes the component's declared `effect`.
- **Event-driven**: A store write settles, `data-coordinator` batches notifications over `store.settled`, and consumers receive updated payloads and schedule a microtask render.

### DOM-First State
Control state that governs component behavior from the outside (selected record ID, active filter, open/closed state, error flag, comparison date) lives directly on HTML `data-*` attributes. `defineAttrs` + `attrSpec` create live getters that read `getAttribute()` on every access, eliminating stale JavaScript copies and allowing browser DevTools or external scripts to inspect and drive the UI directly.

### Automatic Attribute Observation vs. Explicit JavaScript Scheduling

Understanding the boundary between Ashlar's two update triggers is essential:

| Dimension | DOM Attribute State | Local JavaScript Instance State |
|---|---|---|
| **Where it lives** | HTML attributes on the host element (`data-ashlar-*` or declared `data-{project}-*`) | Properties on the component instance (`this.tasks = []`, `this.log = []`) |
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
    participant Details as ashlar-task-details
    participant TaskCoord as ashlar-task-coordinator
    participant DataCoord as data-coordinator
    participant Store as data-store (IndexedDB)
    participant List as list + ashlar-task-list
    participant Stats as ashlar-task-statistics

    Details->>TaskCoord: bubbles ashlar-task-details:request-update {id, data}
    TaskCoord->>DataCoord: dispatch ashlar-data-coordinator:request-update {id, data}
    DataCoord->>Store: dispatch ashlar-data-store:request-update {id, data}
    Store->>Store: IndexedDB transaction merges fields
    Store-->>TaskCoord: bubbles ashlar-data-store:updated (appends activity log, clears error attr)
    Store-->>DataCoord: bubbles ashlar-data-store:updated (awaits store.settled once per write block)
    DataCoord->>Store: store.getAll(currentQuery)
    DataCoord->>List: dispatch ashlar-list:set-data {data, total, filtered}
    List->>List: keyed in-place row update
    List-->>TaskCoord: bubbles ashlar-list:rendered
    TaskCoord->>Store: getById(selected) & getAll(query)
    TaskCoord->>Details: dispatch ashlar-task-details:set-task {task}
    TaskCoord->>Stats: dispatch ashlar-task-statistics:set-tasks {tasks, total, filtered}
```

### 2.2 DOM Attribute Mutation (`setAttribute → Shared Observer → Component Effect`)

```mermaid
flowchart LR
    Write["Caller or DevTools runs el.setAttribute('data-ashlar-task-coordinator-selected', 't-03')"]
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

## 3. Step-by-Step Tutorial: `ashlar-task-coordinator`

This tutorial walks through the real task workspace in `demo/reactive-showcase/`.

> [!NOTE]
> **Choosing an attribute prefix:** Because the showcase ships inside the Ashlar repository's `demo/` suite, its attributes use `data-ashlar-task-*`. In your own application, use your project's prefix (for example `data-acme-task-*` and `acmeTaskCoordinator`). `registerComponent` runs declared `ATTRIBUTES` effects for **any** `data-*` prefix, while library schema synchronization (`npm run sync:schemas`) scans only `components/ln-*/`. See [Project prefixes](../components/core/README.md#project-prefixes).

---

### Step 1 — Define the Responsibility

Before writing code, separate what belongs in the **store**, the **consumers**, and the **custom coordinator**:

| Layer | Owns | Must Never Do |
|---|---|---|
| **Data Layer** (`data-store` + `data-coordinator`) | IndexedDB persistence, inline seed hydration, search/filter query execution, field-level record merging, batched `list` delivery via `store.settled` | Know about selection state, detail panels, forms, or activity logs |
| **Consumers** (`ashlar-task-list`, `ashlar-task-details`, `ashlar-task-form`, `ashlar-task-statistics`, `ashlar-task-activity`) | Rendering their own DOM subtree from payloads they receive, managing local form inputs/ARIA, emitting `*:request-*` events when the user acts | Import or query another consumer, read `data-store` directly, or mutate shared records |
| **Custom Coordinator** (`ashlar-task-coordinator`) | Selected task ID (`data-ashlar-task-coordinator-selected`), routing consumer write requests to `data-coordinator`, serving current snapshots to consumers, maintaining the bounded session activity log, toggling `data-ashlar-task-coordinator-error` | Duplicate IndexedDB persistence, build consumer DOM, or attach `document`-wide listeners |

**Multi-writer field ownership:** Because `data-store` merges fields on `request-update`, multiple consumers can safely edit different aspects of the same task concurrently as long as each writer sends only the fields it owns:
- `ashlar-task-form` writes `title`, `description`, `priority`, `assignee`, `due` (never `status` or `note`).
- `ashlar-task-details` writes `status`.
- `ashlar-task-list` writes `note` (from the inline row `<input>`).
- On creation (`ashlar-task-form:request-create`), `ashlar-task-coordinator` supplies the initial defaults `{ status: 'todo', note: '' }`.

---

### Step 2 — Define the Coordinator

Register `ashlar-task-coordinator` as a standard Ashlar component with an `ATTRIBUTES` contract, `attrSpec`, `defineAttrs`, and a subtree-guarded listener helper `_on`:

```javascript
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.Ashlar;

	const KEY = 'ashlarTaskCoordinator';
	const ERROR = 'data-ashlar-task-coordinator-error';
	const LOG_LIMIT = 50;
	const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];

	const ATTRIBUTES = {
		'data-ashlar-task-coordinator': {
			type: 'marker',
			description: 'Coordinates the task consumers inside it'
		},
		'data-ashlar-task-coordinator-selected': {
			prop: 'selected',
			type: 'string',
			fallback: '',
			effect: follow,
			description: 'Id of the selected task'
		},
		'data-ashlar-task-coordinator-error': {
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
			if (e.target.closest('[data-ashlar-task-coordinator]') === this.dom) handler(e);
		};
		this.dom.addEventListener(name, listener);
		this._listeners.push([name, listener]);
	};
```

**Why `e.target.closest('[data-ashlar-task-coordinator]') === this.dom` matters:** Events bubble up the DOM tree. Binding on `this.dom` (never `document`) keeps sibling coordinators isolated, and checking `closest(...) === this.dom` ensures a nested coordinator's events are not double-handled by an outer ancestor coordinator.

*(In a bundled application that does not load `ashlar.iife.js`, import `{ registerComponent, defineAttrs, attrSpec, dispatch }` from `@livenetworks/ashlar/components/core/index.js` instead of reading `window.Ashlar`. Never load both in the same page.)*

---

### Step 3 — Connect the Store

Place `data-store` inside a hidden `data-coordinator` child element within the coordinator's subtree. Search (`data-ashlar-search-for="tasks-module"`) and filter lists (`data-ashlar-filter="tasks-module"`) target the data coordinator by ID in pure HTML:

```html
<section id="workspace-app" data-ashlar-task-coordinator>
	<ul id="tasks-module" data-ashlar-data-coordinator="tasks" data-ashlar-search="" hidden>
		<li id="tasks-store"
		    data-ashlar-data-store
		    data-ashlar-data-store-indexes="status,priority,assignee"
		    data-ashlar-data-store-search-fields="title,description,assignee">
			<script type="application/json">[
				{"id":"t-01","title":"Design REST API for task export","description":"Define endpoints, payloads and error codes.","status":"active","priority":"high","assignee":"Ana Petrova","due":"2026-12-18","note":""}
			]</script>
		</li>
	</ul>
	<!-- Consumers live alongside #tasks-module inside #workspace-app -->
</section>
```

Inside `TaskCoordinator`, follow **Command & Query Separation (CQS)**:
- **Queries (reading data):** Resolve the child store via `this.dom.querySelector('[data-ashlar-data-store]').ashlarDataStore`, wait for `store.ready`, and call read-only queries (`store.getById`, `store.getAll`).
- **Commands (mutating data):** Never call mutation methods on `ashlarDataStore` directly. Dispatch `ashlar-data-coordinator:request-create`, `request-update`, or `request-delete` on the `[data-ashlar-data-coordinator]` child so the data coordinator orchestrates store persistence and connector sync.

```javascript
	TaskCoordinator.prototype._store = function () {
		return this.dom.querySelector('[data-ashlar-data-store]').ashlarDataStore;
	};

	TaskCoordinator.prototype._write = function (action, detail) {
		dispatch(
			this.dom.querySelector('[data-ashlar-data-coordinator]'),
			'ashlar-data-coordinator:request-' + action,
			detail
		);
	};

	// Library boundary note: data-coordinator does not expose a JS getter for its
	// active query, so _query() reads its documented state attributes directly.
	TaskCoordinator.prototype._query = function () {
		const module = this.dom.querySelector('[data-ashlar-data-coordinator]');
		const params = new URLSearchParams(module.getAttribute('data-ashlar-data-coordinator-filters') || '');
		const filters = {};
		for (const key of new Set(params.keys())) filters[key] = params.getAll(key);
		return {
			search: module.getAttribute('data-ashlar-data-coordinator-search') || '',
			filters
		};
	};
```

> [!NOTE]
> **Public API boundary:** `data-coordinator` stores its active search and filter state on its own `data-ashlar-data-coordinator-search` and `data-ashlar-data-coordinator-filters` attributes rather than exposing a JavaScript `getQuery()` method. Parsing those documented attributes with `URLSearchParams` keeps `ashlar-task-statistics` 100% aligned with `list` whenever filters or search terms change.

---

### Step 4 — Connect Consumers

Declare a descriptor table (`CONSUMERS`) mapping each consumer's selector, handshake event (`request-data`), optional selection-mirror attribute (`follows`), data delivery event (`set`), payload kind (`detail`), and post-render refresh participation (`refresh`):

```javascript
	const CONSUMERS = [
		{ selector: '[data-ashlar-task-list]', request: 'ashlar-task-list:request-data', follows: 'data-ashlar-task-list-task' },
		{ selector: '[data-ashlar-task-details]', request: 'ashlar-task-details:request-data', follows: 'data-ashlar-task-details-task', set: 'ashlar-task-details:set-task', detail: 'task', refresh: true },
		{ selector: '[data-ashlar-task-form]', request: 'ashlar-task-form:request-data', follows: 'data-ashlar-task-form-task', set: 'ashlar-task-form:set-task', detail: 'task' },
		{ selector: '[data-ashlar-task-statistics]', request: 'ashlar-task-statistics:request-data', set: 'ashlar-task-statistics:set-tasks', detail: 'tasks', refresh: true },
		{ selector: '[data-ashlar-task-activity]', request: 'ashlar-task-activity:request-data', set: 'ashlar-task-activity:set-entries', detail: 'entries', refresh: true }
	];
```

In the `TaskCoordinator` constructor, listen for every consumer's `request-data` event:

```javascript
	for (const consumer of CONSUMERS) {
		this._on(consumer.request, e => this._serve(consumer, e.target));
	}
```

When a consumer initializes — whether during initial page load or when dynamically appended into `#task-extras` later — its constructor dispatches `dispatch(dom, 'ashlar-task-*:request-data', {})`. The event bubbles to `TaskCoordinator`, which serves that exact element:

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
- Adding a second `<section data-ashlar-task-activity>` at runtime works immediately because it emits `ashlar-task-activity:request-data` upon mounting and is included in future `_each` refreshes.

---

### Step 5 — Handle Actions

Consumers translate user interactions (button clicks, form submissions, row note edits) into bubbling `request-*` events without touching any other component.

In the consumer (`task-details.js`):

```javascript
	this._onClick = e => {
		const button = e.target.closest('button');
		if (!button || !this.task) return;
		if (button.hasAttribute('data-ashlar-task-details-delete')) {
			dispatch(dom, 'ashlar-task-details:request-delete', { id: this.task });
		} else if (button.hasAttribute('data-ashlar-task-details-status')) {
			dispatch(dom, 'ashlar-task-details:request-update', {
				id: this.task,
				data: { status: button.getAttribute('data-ashlar-task-details-status') }
			});
		}
	};
```

> [!TIP]
> Notice the delete button in HTML carries `data-ashlar-confirm="Click again to delete"` alongside `data-ashlar-task-details-delete`. On the first click, `confirm` arms the button and calls `stopImmediatePropagation()`, preventing the click from reaching `_onClick`. Only on the second confirming click does `_onClick` run and dispatch `ashlar-task-details:request-delete` — zero confirmation logic is needed inside `ashlar-task-details` or `ashlar-task-coordinator`.

In `TaskCoordinator`, map each consumer request to either a selection attribute write (`_select`) or a data-coordinator request (`_write` / `_remove`):

```javascript
	this._on('ashlar-task-list:request-select', e => this._select(e.detail.id));
	this._on('ashlar-task-list:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
	this._on('ashlar-task-details:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
	this._on('ashlar-task-details:request-delete', e => this._remove(e.detail.id));
	this._on('ashlar-task-form:request-create', e => this._write('create', { data: Object.assign({ status: 'todo', note: '' }, e.detail.data) }));
	this._on('ashlar-task-form:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
	this._on('ashlar-task-form:request-new', () => this._select(''));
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

When writes hit `data-store`, two event streams run inside the coordinator's subtree:

1. **Per-mutation store facts (`ashlar-data-store:created`, `updated`, `deleted`):**
   `data-store` runs writes sequentially on its IndexedDB mutation chain and emits one event as each write completes. `TaskCoordinator` listens to these events to append entries to its bounded `this.log` array, clear any previous `data-ashlar-task-coordinator-error` flag, and clear `selected` if the selected task was deleted:

   ```javascript
   	this._on('ashlar-data-store:created', e => this._record('created', e.detail));
   	this._on('ashlar-data-store:updated', e => this._record('updated', e.detail));
   	this._on('ashlar-data-store:deleted', e => this._record('deleted', e.detail));
   	this._on('ashlar-data-store:mutation-error', () => this._fail());
   	this._on('ashlar-data-store:initialization-error', () => this._fail());
   	this._on('ashlar-data-coordinator:error', () => this._fail());
   ```

2. **Batched view refresh (`store.settled` → `ashlar-list:rendered` → `_refresh()`):**
   Ten writes queued in one synchronous block complete across ten separate IndexedDB tasks, so a microtask batcher alone would still fire ten times. Instead, on the first write event, `data-coordinator` snapshots `store.settled` (a read-only promise on `data-store` that resolves once every write queued up to that point has finished) and delivers `ashlar-list:set-data` **once** for the entire batch.
   When `list` finishes reconciling its rows and emits `ashlar-list:rendered` (which also fires whenever search or filters change!), `TaskCoordinator` refreshes every consumer marked `refresh: true`:

   ```javascript
   	this._on('ashlar-list:rendered', () => this._refresh());

   	TaskCoordinator.prototype._refresh = function () {
   		for (const consumer of CONSUMERS) {
   			if (consumer.refresh) this._each(consumer, el => this._serve(consumer, el));
   		}
   	};
   ```

   **Why `ashlar-task-form` has `refresh: undefined` (false):** `ashlar-task-form` has `follows: 'data-ashlar-task-form-task'`, so selecting a different task (`_follow()`) loads that task into the form. However, background store updates (`_refresh()`) deliberately skip `ashlar-task-form` so that changing a task's status in `ashlar-task-details` or editing a row note in `ashlar-task-list` never overwrites unsaved text the user is actively typing in the form!

---

### Step 7 — Handle Local JavaScript State

Components that hold arrays or structured records in JavaScript memory (`ashlar-task-statistics`, `ashlar-task-activity`) pair plain instance properties with `createBatcher`:

```javascript
	function TaskActivity(dom) {
		this.dom = dom;
		this.entries = [];
		this.draw = createBatcher(() => this.render());

		this._onSet = e => {
			this.entries = e.detail.entries; // 1. Plain JS assignment — triggers nothing
			this.draw();                     // 2. Explicit schedule() — queues one microtask render
		};
		dom.addEventListener('ashlar-task-activity:set-entries', this._onSet);
		dispatch(dom, 'ashlar-task-activity:request-data', {});
	}

	TaskActivity.prototype.render = function () {
		if (!this.dom[KEY]) return;
		renderList(
			this.dom.querySelector('ol'),
			this.entries.slice().reverse(),
			'task-activity-row',
			entry => entry.id,
			(row, entry) => fill(row, view(entry)),
			'ashlar-task-activity'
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

1. **Coordinator selection (`data-ashlar-task-coordinator-selected`):**
   `_select(id)` does **not** call `_follow()` directly. Its entire body writes or removes the attribute:

   ```javascript
   	TaskCoordinator.prototype._select = function (id) {
   		if (id) this.dom.setAttribute('data-ashlar-task-coordinator-selected', id);
   		else this.dom.removeAttribute('data-ashlar-task-coordinator-selected');
   	};
   ```

   Whether selection changes via a row click (`request-select`), the "New task" button (`request-new`), deleting the selected task, an automated test, or editing `data-ashlar-task-coordinator-selected="t-02"` directly in browser DevTools, the single shared attribute observer catches the mutation in a microtask, filters out same-value writes (`oldValue === el.getAttribute(name)`), and invokes `effect: follow`. `_follow()` then mirrors `data-ashlar-task-*-task` onto `ashlar-task-list`, `ashlar-task-details`, and `ashlar-task-form`, and dispatches `set-task`.

2. **Pairing an attribute effect with `createBatcher` (`data-ashlar-task-statistics-today`):**
   In `ashlar-task-statistics`, `data-ashlar-task-statistics-today` declares `effect: redraw`, where `redraw` calls `el[KEY].draw()`. If both `data-ashlar-task-statistics-today` and `set-tasks` fire in the same turn, `createBatcher` coalesces both into a single `render()` execution.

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
- Because there is no dependency tracking on individual record fields, `summarize()` and `workloadOf()` run on every `set-tasks` delivery — even if the write modified a `note` field that statistics do not display. (`ashlar-task-statistics` increments `data-ashlar-task-statistics-computed` on every `render()` to make this transparent.)
- Three mechanisms keep this cheap:
  1. `data-coordinator` coalesces synchronous blocks of store writes via `store.settled`, so 100 synchronous writes trigger **1** `set-tasks` delivery and **1** statistics recomputation.
  2. `createBatcher` coalesces multiple synchronous triggers within the component into **1** `render()`.
  3. `fill()` and `renderList()` diff against current DOM values, so unchanged KPI cards and unchanged assignee rows incur **0** DOM mutations.

---

### Step 10 — Cleanup

When an element is removed from the document (or `el[KEY].destroy()` is called manually), the component must leave zero dangling listeners, zero lingering state attributes on surviving elements, and zero post-destroy async side effects.

**Coordinator teardown (`ashlar-task-coordinator.js`):**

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

**Consumer teardown (`task-details.js`):**

```javascript
	TaskDetails.prototype.destroy = function () {
		this.dom.removeEventListener('click', this._onClick);
		this.dom.removeEventListener('ashlar-task-details:set-task', this._onSet);
		for (const button of this.dom.querySelectorAll('[data-ashlar-task-details-status]')) {
			button.removeAttribute('aria-pressed');
		}
		fill(this.dom, BLANK); // BLANK maps every field in FIELDS to null, clearing text and bound attributes
		delete this.dom[KEY];
	};
```

Notice the three teardown guarantees:
1. **Listeners removed & instance deleted (`delete this.dom[KEY]`):** Subsequent bubbling events or attribute changes skip the element immediately.
2. **DOM normalized:** Passing `null` values to `fill(this.dom, blank)` clears bound `[data-ashlar-field]` text and removes `[data-ashlar-attr]` attributes; `ashlar-task-coordinator` removes `data-ashlar-task-*-task` follow attributes and `data-ashlar-task-coordinator-error`.
3. **In-flight async reads dropped:** In `_serve()`, `if (this.dom[KEY] === this && this.dom.contains(el))` prevents any pending `store.getById` / `store.getAll` promise from dispatching `set-*` after either the consumer or the coordinator has been destroyed. No `:destroyed` event is ever emitted.

---

### Step 11 — Test the Coordinator

Verify custom coordinators against the real Ashlar bundle in headless Chrome (`tests/headless/_harness.mjs`), testing user-level interactions and DOM state rather than mocking `core`.

A complete coordinator test suite ([tests/headless/task-coordinator.mjs](../tests/headless/task-coordinator.mjs) and [tests/headless/reactive-workspace.mjs](../tests/headless/reactive-workspace.mjs)) covers eight scenarios:

1. **Initialization:** Store hydrates its 24 inline seed records; `ashlarTaskCoordinator` and all five consumer instances (`ashlarTaskList`, `ashlarTaskDetails`, `ashlarTaskForm`, `ashlarTaskStatistics`, `ashlarTaskActivity`) mount automatically and render consistent initial counts (`24` rows, `24` shown, `4` overdue).
2. **Multiple consumers:** Selecting a row updates `data-ashlar-task-coordinator-selected` on the host, mirrors `data-ashlar-task-*-task` to list/details/form, marks `aria-current="true"` on the row, fills details, and prefills the edit form.
3. **Multiple writers:** Dispatching a `status` update from `ashlar-task-details` and a `title` update from `ashlar-task-form` on the same task ID in the same synchronous block preserves both fields in `data-store`, the list row, and the details view.
4. **Data updates (create, update, filter, delete):** Creating a task updates the store, list, statistics, and activity log in one cycle; deleting the currently selected task records its title in the activity log and clears selection across all consumers.
5. **Error handling:** Emitting `ashlar-data-coordinator:error` or `ashlar-data-store:mutation-error` sets `data-ashlar-task-coordinator-error` (revealing the `[role="alert"]` banner via CSS), and the next successful store write removes the attribute.
6. **Dynamic consumer insertion:** Appending a cloned `<section data-ashlar-task-activity>` into `#task-extras` auto-initializes via the lifecycle observer, dispatches `request-data`, and immediately receives current and subsequent activity entries.
7. **Consumer removal:** Removing the dynamic consumer triggers `destroy()`, deletes `el.ashlarTaskActivity`, and ensures zero `set-entries` deliveries reach the removed node on subsequent writes while surviving consumers continue updating.
8. **Coordinator destruction:** Calling `workspaceEl.ashlarTaskCoordinator.destroy()` removes all coordinator listeners, clears `data-ashlar-task-coordinator-error` and every `data-ashlar-task-*-task` follow attribute on children, deletes `workspaceEl.ashlarTaskCoordinator`, and guarantees subsequent consumer `request-*` or store events are ignored cleanly.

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
	<script type="module" src="src/app/ashlar-task-coordinator.js"></script>
	<script type="module" src="src/app/ashlar-task-list.js"></script>
	<script type="module" src="src/app/task-details.js"></script>
	<script type="module" src="src/app/ashlar-task-form.js"></script>
	<script type="module" src="src/app/ashlar-task-statistics.js"></script>
	<script type="module" src="src/app/ashlar-task-activity.js"></script>
</head>
<body>
<section id="workspace-app" data-ashlar-task-coordinator aria-labelledby="workspace-title">
	<header>
		<h2 id="workspace-title">Product team tasks</h2>
	</header>

	<!-- Data Coordinator + Seeded IndexedDB Store -->
	<ul id="tasks-module" data-ashlar-data-coordinator="tasks" data-ashlar-search="" hidden>
		<li id="tasks-store"
		    data-ashlar-data-store
		    data-ashlar-data-store-indexes="status,priority,assignee"
		    data-ashlar-data-store-search-fields="title,description,assignee">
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
	<section id="task-statistics" data-ashlar-task-statistics data-ashlar-task-statistics-today="2026-12-14" aria-labelledby="statistics-title">
		<header>
			<h3 id="statistics-title">Statistics</h3>
			<p>Showing <strong data-ashlar-field="shown">0</strong> of <strong data-ashlar-field="total">0</strong> tasks. Computed <output data-ashlar-field="computed">0</output> times.</p>
		</header>
		<section>
			<ul aria-label="Tasks by status">
				<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Todo</span><strong data-ashlar-stat-value data-ashlar-field="todo">0</strong></article></li>
				<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Active</span><strong data-ashlar-stat-value data-ashlar-field="active">0</strong></article></li>
				<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Review</span><strong data-ashlar-stat-value data-ashlar-field="review">0</strong></article></li>
				<li><article data-ashlar-stat-card><span data-ashlar-stat-label>Done</span><strong data-ashlar-stat-value data-ashlar-field="done">0</strong></article></li>
				<li><article data-ashlar-stat-card data-tone="overdue"><span data-ashlar-stat-label>Overdue</span><strong data-ashlar-stat-value data-ashlar-field="overdue">0</strong></article></li>
			</ul>
			<p><progress max="100" value="0" data-ashlar-attr="value:percent" aria-label="Completion of the tasks shown"></progress> <output data-ashlar-field="percent">0</output>% complete</p>
			<h4 id="workload-title">Open tasks per person</h4>
			<ul data-ashlar-task-statistics-workload aria-labelledby="workload-title"></ul>
		</section>
		<template data-ashlar-template="task-workload-row">
			<li><span data-ashlar-field="name"></span> <strong data-ashlar-field="open"></strong></li>
		</template>
	</section>

	<!-- Search, Filters & Consumer 2: Task List -->
	<section id="task-board" aria-labelledby="board-title">
		<header>
			<h3 id="board-title">Tasks</h3>
			<search aria-label="Search tasks">
				<input type="search" placeholder="Search title, description, person" data-ashlar-search-for="tasks-module">
				<button type="button" data-ashlar-search-clear aria-label="Clear search">&times;</button>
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

	<!-- Consumer 3: Task Details -->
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
			<ul id="task-details-statuses" aria-label="Set status">
				<li><button type="button" data-ashlar-task-details-status="todo" aria-pressed="false">Todo</button></li>
				<li><button type="button" data-ashlar-task-details-status="active" aria-pressed="false">Active</button></li>
				<li><button type="button" data-ashlar-task-details-status="review" aria-pressed="false">Review</button></li>
				<li><button type="button" data-ashlar-task-details-status="done" aria-pressed="false">Done</button></li>
			</ul>
			<button type="button" data-ashlar-confirm="Click again to delete" data-ashlar-task-details-delete>Delete task</button>
		</section>
	</article>

	<!-- Consumer 4: Create / Edit Form -->
	<form id="task-form" data-ashlar-form data-ashlar-task-form action="tasks" method="post">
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
			<label for="task-priority">Priority</label>
			<input id="task-priority" name="priority" value="medium">
		</div>
		<div class="form-element">
			<label for="task-assignee">Assigned to</label>
			<input id="task-assignee" name="assignee" value="Ana Petrova">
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
		<section><ol></ol></section>
		<template data-ashlar-template="task-activity-row">
			<li>
				<time data-ashlar-field="clock" data-ashlar-attr="datetime:at"></time>
				<h4><span data-ashlar-field="kind"></span> <span data-ashlar-field="title"></span></h4>
				<p data-ashlar-field="fields"></p>
			</li>
		</template>
	</section>

	<section id="task-extras" aria-label="Additional consumers"></section>
</section>
</body>
</html>
```

### 4.2 Coordinator JavaScript ([task-coordinator.js](../demo/reactive-showcase/src/app/task-coordinator.js))

```javascript
// The one component that knows several consumers. It listens on its own element, never on
// document, and writes only through the data coordinator it contains.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.Ashlar;

	const KEY = 'ashlarTaskCoordinator';
	const ERROR = 'data-ashlar-task-coordinator-error';
	const LOG_LIMIT = 50;
	const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];

	// One row per consumer: where to find it, what it asks with, what it is told.
	// `follows` mirrors the selection onto the consumer; `refresh` re-sends after every list render.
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

	// Only events from this coordinator's own subtree count, so a nested workspace stays separate.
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

	// The title is gone from the store once the record is deleted, so the activity log reads it first.
	TaskCoordinator.prototype._remove = function (id) {
		this._store().getById(id).then(task => {
			this._titles.set(id, task ? task.title : '');
			this._write('delete', { id });
		});
	};

	// The data coordinator exposes no read of its current query, so the documented attributes are parsed here.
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

	registerComponent('data-ashlar-task-coordinator', KEY, TaskCoordinator, 'ashlar-task-coordinator', { attributes: ATTRIBUTES });
})();
```

### 4.3 Stateless Consumer JavaScript ([task-details.js](../demo/reactive-showcase/src/app/task-details.js))

```javascript
// Shows the selected task. It never reads the store and never knows another consumer:
// it is told what to show and it says what the user asked for.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch, fill } = window.Ashlar;

	const KEY = 'ashlarTaskDetails';
	const FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];
	const BLANK = {};
	for (const name of FIELDS) BLANK[name] = null;

	const ATTRIBUTES = {
		'data-ashlar-task-details': { type: 'marker', description: 'Shows the selected task and turns its buttons into requests' },
		'data-ashlar-task-details-task': { prop: 'task', type: 'string', fallback: '', description: 'Id of the task shown, written by the task coordinator' },
		'data-ashlar-task-details-status': { type: 'string', description: 'On a button: the status it sets' },
		'data-ashlar-task-details-delete': { type: 'marker', description: 'On a confirm button: deletes the task shown' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function TaskDetails(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		this._onClick = e => {
			const button = e.target.closest('button');
			if (!button || !this.task) return;
			if (button.hasAttribute('data-ashlar-task-details-delete')) {
				dispatch(dom, 'ashlar-task-details:request-delete', { id: this.task });
			} else if (button.hasAttribute('data-ashlar-task-details-status')) {
				dispatch(dom, 'ashlar-task-details:request-update', { id: this.task, data: { status: button.getAttribute('data-ashlar-task-details-status') } });
			}
		};
		this._onSet = e => {
			if (!e.detail || !('task' in e.detail)) return;
			const task = e.detail.task;
			fill(dom, task ? Object.assign({}, BLANK, task) : BLANK);
			for (const button of dom.querySelectorAll('[data-ashlar-task-details-status]')) {
				button.setAttribute('aria-pressed', String(Boolean(task) && button.getAttribute('data-ashlar-task-details-status') === task.status));
			}
		};

		dom.addEventListener('click', this._onClick);
		dom.addEventListener('ashlar-task-details:set-task', this._onSet);
		dispatch(dom, 'ashlar-task-details:request-data', {});
	}

	TaskDetails.prototype.destroy = function () {
		this.dom.removeEventListener('click', this._onClick);
		this.dom.removeEventListener('ashlar-task-details:set-task', this._onSet);
		for (const button of this.dom.querySelectorAll('[data-ashlar-task-details-status]')) button.removeAttribute('aria-pressed');
		fill(this.dom, BLANK);
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-details', KEY, TaskDetails, 'ashlar-task-details', { attributes: ATTRIBUTES });
})();
```

*(Note on CSS state switching in `#task-details`: CSS shows `[data-state="empty"]` when `[data-ashlar-task-details]` lacks `[data-ashlar-task-details-task]` and shows `[data-state="task"]` when `[data-ashlar-task-details-task]` is present — zero JavaScript `style.display` toggling is required.)*

### 4.4 Batched Derived Consumer JavaScript ([task-statistics.js](../demo/reactive-showcase/src/app/task-statistics.js))

```javascript
// Figures for the tasks it is given. Nothing is cached: every delivery recomputes, and the
// "computed" counter in the markup counts exactly that.
(function () {
	const { registerComponent, defineAttrs, attrSpec, createBatcher, dispatch, fill, renderList } = window.Ashlar;

	const KEY = 'ashlarTaskStatistics';
	const COMPUTED = 'data-ashlar-task-statistics-computed';
	const SUMMARY = ['shown', 'total', 'todo', 'active', 'review', 'done', 'overdue', 'percent', 'computed'];

	const ATTRIBUTES = {
		'data-ashlar-task-statistics': { type: 'marker', description: 'Counts, overdue, completion and workload for the tasks it is given' },
		'data-ashlar-task-statistics-today': { prop: 'today', type: 'string', fallback: '', effect: redraw, description: 'ISO date that overdue is measured against; the real date when absent' },
		'data-ashlar-task-statistics-computed': { prop: 'computed', type: 'integer', fallback: 0, description: 'How many times the figures were computed' },
		'data-ashlar-task-statistics-workload': { type: 'marker', description: 'The list that receives one row per person' }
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
		dom.addEventListener('ashlar-task-statistics:set-tasks', this._onSet);
		dispatch(dom, 'ashlar-task-statistics:request-data', {});
	}

	TaskStatistics.prototype.render = function () {
		if (!this.dom[KEY]) return;
		const today = this.today || new Date().toISOString().slice(0, 10);
		const computed = this.computed + 1;
		this.dom.setAttribute(COMPUTED, String(computed));
		fill(this.dom, Object.assign(summarize(this.tasks, this.total, today), { computed }));
		renderList(
			this.dom.querySelector('[data-ashlar-task-statistics-workload]'),
			workloadOf(this.tasks),
			'task-workload-row',
			row => row.name,
			(el, row) => fill(el, row),
			'ashlar-task-statistics'
		);
	};

	TaskStatistics.prototype.destroy = function () {
		this.dom.removeEventListener('ashlar-task-statistics:set-tasks', this._onSet);
		this.dom.removeAttribute(COMPUTED);
		renderList(this.dom.querySelector('[data-ashlar-task-statistics-workload]'), [], 'task-workload-row', row => row.name, () => {}, 'ashlar-task-statistics');
		const blank = {};
		for (const name of SUMMARY) blank[name] = null;
		fill(this.dom, blank);
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-statistics', KEY, TaskStatistics, 'ashlar-task-statistics', { attributes: ATTRIBUTES });
})();
```

---

## 5. Related Documentation

- [Reactive Architecture Reference](./reactive.md) — Full guide to DOM-first state, attribute observation, `createBatcher`, `fill`, `renderList`, benchmarks, and known limitations.
- [Ashlar Reactive Workspace Showcase](./reactive-showcase.md) — Live scenarios A–K, build commands, and architectural walkthrough of `demo/reactive-showcase/`.
- [The Coordinator Doctrine](./architecture/coordinator.md) — Subtree scoping rules, point-to-point ID bindings, and UI vs. Data coordinators.
- [Data Flow Architecture](./architecture/data-flow.md) — Parallel write fan-out and template binding decision matrix (`{{ field }}` vs `data-ashlar-field`).
- [core Reference](../components/core/README.md) — Low-level signatures for `registerComponent`, `defineAttrs`, `attrSpec`, `createBatcher`, `fill`, and `renderList`.
