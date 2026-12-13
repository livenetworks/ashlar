# Reactive Architecture

> How Ashlar manages state, observes DOM attributes, batches renders, shares persistent records across independent components, and updates keyed lists in place — without a Virtual DOM, `Proxy` engine, signals, or automatic JavaScript dependency tracking.

For low-level helper signatures in `components/core/`, see [core Reference](../components/core/README.md). For the complete 11-step custom coordinator tutorial, see [Building a Custom Coordinator](./custom-coordinator.md). For the live interactive workspace, see [Ashlar Reactive Workspace Showcase](./reactive-showcase.md).

---

## 1. Reactive Architecture

Ashlar's reactive model is intentionally split into **four distinct mechanisms**, each with a single source of truth and predictable execution timing:

| Mechanism | Source of Truth | How Changes Are Detected | When the DOM Updates |
|---|---|---|---|
| **Attribute State** | HTML attributes on the host element (`data-ashlar-*` or declared `data-{project}-*`) | Automatically, by one shared `MutationObserver` on `document.body` | Observer microtask (or next `createBatcher` microtask) |
| **JavaScript State** | Plain fields on the component instance (`this.state`, `this.tasks`) | Not detected automatically — the component explicitly calls `schedule()` | Next microtask, coalesced once per synchronous block |
| **Shared Data** | [data-store](../components/data-store/README.md) (IndexedDB) | Store events (`created`, `updated`, `deleted`, `synced`), batched by [data-coordinator](../components/data-coordinator/README.md) over `store.settled` | Once per settled block of store writes |
| **DOM Lifecycle** | Element presence in `document.body` | Automatically, by one shared `childList` `MutationObserver` on `document.body` | Observer microtask (`new ComponentFn(el)` / `inst.destroy()`) |

### Deliberate Architectural Non-Goals

- **No `Proxy` or signal wrappers:** `new Proxy` wrappers and automatic signal trackers do not exist anywhere in Ashlar. Mutating a plain JavaScript object costs raw property assignment (~16–23 ns) with zero getter/setter trap overhead.
- **No Virtual DOM:** Components bind directly to authored HTML and `<template>` fragments via diff-checked DOM helpers (`fill`, `renderList`, `compileTokens` / `applyTokens`).
- **No automatic memoised computed graph:** Derived values are ordinary pure JavaScript functions invoked during a component's batched render pass.

### Public vs. Internal API Surface

Custom components and coordinators access `core` through one of **two supported public routes**:

1. **Bundled ES Module Route:** Import named helpers from `@livenetworks/ashlar/components/core/index.js`. Do **not** also load `dist/ashlar.iife.js` on the same page (loading a second copy of `core` overwrites `window.Ashlar.registerDataMapper`, locale fallbacks, and the crypto key).
2. **Script-Tag / IIFE Bundle Route:** Load `dist/ashlar.iife.js` (note: the default package entry `dist/ashlar.js` is side-effect-only and has no named JS exports) and destructure from `window.Ashlar`.

| API / Property | ES Module (`core/index.js`) | `window.Ashlar` (IIFE Bundle) | Classification & Purpose |
|---|---|---|---|
| `registerComponent` | Yes | Yes | **Public** — Auto-init, lifecycle teardown, and declared attribute effects |
| `defineAttrs`, `attrSpec`, `attrStr`, `attrInt`, `attrFloat`, `attrBool`, `attrEnum`, `attrList`, `attrJson` | Yes | Yes | **Public** — Typed attribute contracts and live DOM getters |
| `createBatcher` | Yes | Yes | **Public** — Microtask render scheduler (`schedule()`) |
| `dispatch` | Yes | Yes | **Public** — Bubbling non-cancelable `CustomEvent` helper |
| `dispatchCancelable` | Yes | No | **Public (Module)** — Bubbling cancelable `CustomEvent` helper (`new CustomEvent(name, { bubbles: true, cancelable: true, detail })` on script-tag pages) |
| `fill`, `ashlarFill`, `fillTemplate`, `renderList` | Yes | Yes | **Public** — Declarative DOM bindings, form fan-out, and keyed list reconciliation |
| `serializeForm`, `populateForm`, `coerceBool`, `resolveFormMethod` | Yes | Yes | **Public** — Form serialization and hydration |
| `hashParse`, `hashGet`, `hashSet`, `hashSort*`, `hashFilter*`, `resolveHashNamespace` | Yes | Yes | **Public** — Multi-namespace URL `#hash` state codec |
| `queryParse`, `queryGet`, `querySet`, `querySort*`, `queryFilter*`, `resolveQueryParam` | Yes | Yes | **Public** — URL `?query` parameter state codec |
| `registerDataMapper`, `getDataMapper`, `registerLocaleFallback`, `getLocaleFallback`, `uuid` | Yes | Yes | **Public** — Schema mapper registry, locale fallbacks, UUID v4 |
| `cloneTemplate`, `cloneTemplateScoped`, `buildDict`, `getLocale`, `readValue`, `isVisible` | Yes | No | **Public (Module)** — Template lookup/cloning, hidden `<ul hidden>` i18n dictionaries, locale & value readers (script-tag pages use `tmpl.content.cloneNode(true)`) |
| `observeLifecycle`, `withoutLifecycle` | Yes | Yes | **Advanced Public** — Bespoke non-instance lifecycle hooks (`icon`, `link`) and bulk DOM move suspension |
| `observeAttributes` | Yes | No | **Library-Internal / Advanced Module** — Raw unfiltered attribute hook for non-instance services; standard components declare `attributes` in `registerComponent` instead |
| `compileTokens`, `applyTokens`, `createKeyPool`, `htmlRecordKey`, `reorderChildren`, `warnDuplicateKeys`, `createVirtualScroll`, `calculateVirtualWindow`, `keepScrollPosition`, `createWindowCache`, `requestData` | Yes | No | **Library-Internal Primitives** — Shared engines powering `list` and `ashlar-table`; not part of the `window.Ashlar` application surface |
| `window.Ashlar._attrRegistry`, `_lifecycleRegistry`, `_lifecycleObserver`, `_subtreeRegistry`, `_debugSink`, `_persistSink`, `_bootHolds`, `_bootQueue` | No | Internal `_` properties | **Private Runtime State** — Never read or mutate from application or component code |

---

## 2. DOM-First State

Every Ashlar screen separates state into three non-overlapping tiers:

1. **Public Control State → DOM Attributes (`data-ashlar-*`, `data-{project}-*`):**
   Mode switches (`view` / `edit`), open/closed panels, active tab IDs, search terms, active filter strings, selected record IDs, and error flags live directly on HTML attributes. They can be server-rendered, inspected in DevTools, driven by CSS attribute selectors, or mutated by coordinators via `setAttribute`.
2. **Application Data → `data-store` (IndexedDB):**
   Domain entities, collections, secondary indexes, and offline sync queues live in `data-store`, never serialized into giant HTML attributes.
3. **Operational Mechanics & Working Memory → JavaScript Instance Fields:**
   In-flight `AbortController` instances, `queryGen` counters, timers, `createBatcher` schedulers, and transient view arrays live on the component instance (`this`).

### Live Attribute Getters (`ATTRIBUTES` + `defineAttrs`)

A component never copies an HTML attribute into a private JS field (`this.isOpen = true`) where it can drift out of sync. Instead, declare an `ATTRIBUTES` map and bind live getters with `attrSpec` and `defineAttrs`:

```javascript
const ATTRIBUTES = {
	'data-app-panel':      { type: 'marker', description: 'Mounts the panel component' },
	'data-app-panel-mode': { prop: 'mode', type: 'enum', values: ['view', 'edit'], fallback: 'view', effect: onModeChange, description: 'Current display mode' },
	'data-app-panel-max':  { prop: 'maxItems', type: 'integer', fallback: 25, min: 1, description: 'Maximum visible items' }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);

function AppPanel(dom) {
	this.dom = dom;
	defineAttrs(this, dom, ATTR_SPEC);
	// this.mode and this.maxItems read the DOM live on every access; assigning to them throws TypeError
}
```

When `read` is omitted, `attrSpec()` infers the typed reader automatically from `type` (`'enum'`, `'integer'`, `'float'`, `'boolean'`, `'string'`, `'list'`, `'json'`, `'trigger'`, `'marker'`). In development mode (`window.Ashlar.debug === true` or `[data-ashlar-debug]` on `<body>`), invalid attribute values emit a `[component-tag]` console warning and fall back safely.

---

## 3. Attribute Observation

Ashlar installs **one** shared attribute `MutationObserver` on `document.body` (`attributes: true, subtree: true, attributeOldValue: true`). Individual components **must never** create their own `MutationObserver` to watch attributes on their own host element.

### How Attribute Mutations Propagate

```
el.setAttribute('data-app-panel-mode', 'edit')
    ↓
Shared attribute MutationObserver on document.body (microtask)
    ↓
Fast bailout if attribute is undeclared and not data-ashlar-*
    ↓
Echo guard: if (mut.oldValue === el.getAttribute(name)) return
    ↓
Reactive index lookup (registry.byReactive.get(name))
    ↓
Instance guard: if (!el[entry.attribute]) continue
    ↓
Declared effect(el, name, oldValue) executes
```

### Project Prefixes vs. Native Attributes

- **Declared `data-*` attributes (any prefix):** Any attribute starting with `data-` declared with an `effect` in `options.attributes` (or `options.effects`) runs for its exact attribute name — whether `data-ashlar-*`, `data-app-*`, or `data-acme-*`. Undeclared non-`data-ashlar-*` mutations exit at the fast bailout before any debug check or DOM read; declared attributes check `isDevMode(el)` only when present in the declared-attribute index.
- **Unscoped `onAttrChange` catch-all:** Without an `attributes` table, `onAttrChange` is restricted to `data-ashlar-*` mutations only. With an `attributes` table, it receives declared keys across any `data-*` prefix.
- **Native HTML attributes (`datetime`, `lang`, `open`, `href`):** Attributes that do not start with `data-` never run through `effects`. List them in `extraAttributes` and handle them in `onAttributeChange`:

```javascript
const ATTRIBUTES = {
	'data-ashlar-time':        { type: 'enum', values: ['relative', 'short', 'medium', 'long', 'iso'], fallback: 'relative', effect: _onAttributeChange },
	'data-ashlar-time-locale': { type: 'string', effect: _onAttributeChange }
};

registerComponent('data-ashlar-time', 'ashlarTime', LnTime, 'time', {
	attributes: ATTRIBUTES,
	extraAttributes: ['datetime', 'lang'],
	onAttributeChange: _onAttributeChange
});
```

---

## 4. Explicit JavaScript State Updates

When a component manages internal JavaScript state (such as a list of records delivered via a `CustomEvent`, a parsed selection set, or a bounded log), mutating that state **does not** automatically trigger a render:

```javascript
// Plain JavaScript mutation — fast (~20 ns), zero hidden watchers or side effects:
this.state.items.push(newItem);
this.state.selectedId = newItem.id;

// Explicit render scheduling — required to project changes to the DOM:
this.scheduleRender();
```

Use **DOM attributes** when external code, CSS selectors, URL persistence (`persist`), or DevTools need to observe or drive the value. Use **JavaScript instance state + `scheduleRender()`** when holding non-scalar data payloads, derived working sets, or transient runtime mechanics.

---

## 5. Render Batching

`createBatcher(renderFn, afterRender)` returns a `schedule()` function backed by `queueMicrotask`.

```javascript
import { createBatcher, fill, dispatch } from '@livenetworks/ashlar/components/core/index.js';

function CounterCard(dom) {
	this.dom = dom;
	this._destroyed = false;
	this.state = { count: 0, label: 'Idle' };

	this.scheduleRender = createBatcher(
		() => {
			if (!this._destroyed) fill(this.dom, this.state);
		},
		() => {
			if (!this._destroyed) dispatch(this.dom, 'app-counter:rendered', { count: this.state.count });
		}
	);
}
```

### Coalescing Rules

- The first `scheduleRender()` call sets `pending = true` and queues a microtask.
- All subsequent `scheduleRender()` calls in the same synchronous execution block see `pending === true` and return immediately.
- At the microtask checkpoint, `pending` resets to `false`, `renderFn()` runs **once** with the final state, and `afterRender()` fires immediately after the DOM is updated.
- **Pairing effects with `createBatcher`:** Two distinct attribute writes (`a → b` then `b → c`) in one synchronous block fire the attribute observer's `effect` twice (each seeing the final live value `'c'`). Having the effect call `this.scheduleRender()` coalesces both effect runs into a single DOM render.

### Runaway-Loop Diagnostics (Development Only)

If a `renderFn` calls its own `schedule()`, or an attribute `effect` writes a new value to its own observed attribute on every turn, execution loops within the microtask checkpoint.

- When development diagnostics are active (`window.Ashlar.debug === true` or `[data-ashlar-debug]` with `debug` loaded), `core` counts consecutive rounds before the browser gets a macrotask (`setTimeout(..., 0)`).
- At **100 consecutive rounds**, `core` logs one `console.warn` per offending render function or `(element, attribute)` pair, passing the function or element to DevTools for one-click source inspection.
- Diagnostics **never** halt or alter execution, and in production the check reduces to two boolean property reads per flush with zero timers or allocations. See [Loop diagnostics](../components/core/README.md#loop-diagnostics).

---

## 6. Shared Data

Independent components on a page (for example, a task list, a details inspector, an edit form, a KPI summary bar, and an activity feed) never hold references to one another. Shared data consistency relies on three rules:

1. **Single Persistence Owner:** Records live in `data-store` (IndexedDB), keyed by `id` (or `data-ashlar-data-store-key`).
2. **Field-Level Merge for Multiple Writers:** `ashlar-data-store:request-update` merges the incoming `data` partial object onto the stored record inside a serialized IndexedDB transaction chain. Two components updating different fields of the same record in the same synchronous block (e.g. a details button updating `status` while a form updates `title`) both survive without overwriting each other.
3. **Event-Only Delivery:** Views receive cloned/queried data snapshots through `set-data` / `set-*` events and emit `request-*` events when the user acts.

---

## 7. Data Store and Coordinator

[data-store](../components/data-store/README.md) and [data-coordinator](../components/data-coordinator/README.md) form the built-in data pipeline:

```html
<ul id="tasks-module" data-ashlar-data-coordinator="tasks" data-ashlar-search="" hidden>
	<li id="tasks-store"
	    data-ashlar-data-store
	    data-ashlar-data-store-indexes="status,priority,assignee"
	    data-ashlar-data-store-search-fields="title,description,assignee">
		<script type="application/json">[
			{"id":"t-01","title":"Design REST API","status":"active","priority":"high","assignee":"Ana Petrova"}
		]</script>
	</li>
</ul>
```

### Seeded Store Consistency

- When `<script type="application/json">` seed data is present inside `[data-ashlar-data-store]`, `store.ready` resolves immediately so initial rendering does not block on IndexedDB open, and all four read methods (`getAll`, `count`, `getById`, `aggregate`) read from the same seed source while seeding runs.
- Every write path (`request-create`, `request-update`, `request-delete`, `request-bulk-delete`, `applySync`, `applyQuery`, `fullReload`, `clearAll`) waits for the initial seed write to finish before executing, preventing startup write races.
- Once the seed is committed to IndexedDB, the in-memory seed array is dropped and all reads answer directly from IndexedDB. If IndexedDB refuses storage, reads continue from the seed and writes fail cleanly through `ashlar-data-store:mutation-error`.

### Coalesced Store Event Delivery (`store.settled`)

Each store write executes in its own IndexedDB transaction task, so ten synchronous `request-create` calls emit ten `ashlar-data-store:created` events across ten separate macrotasks/microtasks.

- `data-store` exposes a read-only **`store.settled`** getter returning a `Promise` (never rejecting) that resolves when every write queued up to that moment has settled (`created`, `updated`, `deleted`, or `mutation-error`).
- On the first write notification (`created`, `updated`, or `deleted`), `data-coordinator` captures `store.settled` and refreshes connected views (`list`, `ashlar-table`, `stat`, `options`, `chart`) **once** when that promise resolves. Writes queued after that snapshot start the next delivery cycle automatically.
- **Scope naming:** When `data-ashlar-data-coordinator` has no explicit value, it uses the `id` of its `[data-ashlar-data-store]` child (and with neither a name nor a store child, it owns no external views).

---

## 8. Building a Custom Coordinator

Built-in `data-coordinator` feeds standard collection views (`list`, `ashlar-table`, `stat`, `options`). When an application has domain-specific workflows — master-detail selection, multi-writer field ownership, session activity timelines, conditional form prefill, and custom error banners — you build a **Layer 2 Custom Coordinator** component wrapping those consumers:

- **Subtree Boundary:** Mount on a semantic wrapper (`<section data-acme-workspace>`). Attach listeners to `this.dom` (never `document`), guard `e.target.closest('[data-acme-workspace]') === this.dom`, and resolve children exclusively via `this.dom.querySelector` / `querySelectorAll`.
- **Command & Query Separation (CQS):** Read `store.getById` / `store.getAll` directly after `store.ready`, but issue mutations strictly by dispatching `ashlar-data-coordinator:request-create`, `request-update`, or `request-delete`.
- **Self-Announcing Consumers:** Consumers dispatch `*:request-data` at the end of their constructors so both initial and dynamically inserted consumers receive current state without manual registration calls.
- **Attribute Selection Bridge:** Store active selection on a coordinator attribute (`data-ashlar-task-coordinator-selected="t-03"`), let its declared `effect` mirror `data-*-task` follow attributes onto child consumers, and drive empty vs. active panels purely in CSS.

Read the complete 11-step walkthrough and architecture diagrams in **[Building a Custom Coordinator](./custom-coordinator.md)**.

---

## 9. Custom Coordinator Complete Example

The complete multi-component task workspace (`ashlar-task-coordinator` + 5 consumers + 11 live verification scenarios) ships in [demo/reactive-showcase/](../demo/reactive-showcase/index.html) and is documented in full in [Building a Custom Coordinator §4](./custom-coordinator.md#4-complete-executable-code-examples) and [Ashlar Reactive Workspace Showcase](./reactive-showcase.md).

Below is a compact, standalone reactive component + request-event example demonstrating `registerComponent`, `ATTRIBUTES`, `createBatcher`, `renderList`, `fill`, and `destroy()` in a single module:

```javascript
import {
	registerComponent, createBatcher, dispatch, fill, renderList
} from '@livenetworks/ashlar/components/core/index.js';
// On a script-tag page loading dist/ashlar.iife.js, use:
// const { registerComponent, createBatcher, dispatch, fill, renderList } = window.Ashlar;

(function () {
	const DOM_SELECTOR = 'data-app-user-list';
	const DOM_ATTRIBUTE = 'appUserList';
	if (window[DOM_ATTRIBUTE] !== undefined) return;

	const ATTRIBUTES = {
		'data-app-user-list': { type: 'marker', description: 'Activates the user list component' },
		'data-app-user-list-selected': {
			type: 'string',
			effect: function (dom) {
				const inst = dom[DOM_ATTRIBUTE];
				if (!inst || inst._destroyed) return;
				inst.scheduleRender();
			},
			description: 'Currently selected user ID'
		}
	};

	function AppUserList(dom) {
		this.dom = dom;
		this._destroyed = false;
		this.state = {
			users: []
		};

		this.scheduleRender = createBatcher(
			() => {
				if (!this._destroyed) this._render();
			},
			() => {
				if (!this._destroyed) {
					dispatch(this.dom, 'app-user-list:changed', { count: this.state.users.length });
				}
			}
		);

		this._handlers = {
			'app-user-list:request-load': e => {
				this.state.users = (e.detail && e.detail.users) ? e.detail.users.slice() : [];
				this.scheduleRender();
			},
			'app-user-list:request-select': e => {
				const next = (e.detail && e.detail.id) ? String(e.detail.id) : '';
				if (next) this.dom.setAttribute('data-app-user-list-selected', next);
				else this.dom.removeAttribute('data-app-user-list-selected');
			},
			'app-user-list:request-add': e => {
				if (!e.detail || !e.detail.user) return;
				this.state.users.push(e.detail.user);
				this.scheduleRender();
			},
			'app-user-list:request-remove': e => {
				const id = e.detail && e.detail.id;
				const idx = this.state.users.findIndex(u => u.id === id);
				if (idx !== -1) {
					this.state.users.splice(idx, 1);
					this.scheduleRender();
				}
			}
		};

		for (const [ev, fn] of Object.entries(this._handlers)) {
			this.dom.addEventListener(ev, fn);
		}

		this._render();
	}

	AppUserList.prototype._render = function () {
		const body = this.dom.querySelector('[data-app-user-list-body]');
		const selectedId = this.dom.getAttribute('data-app-user-list-selected');

		renderList(
			body,
			this.state.users,
			'user-item',
			u => u.id,
			(el, user) => {
				if (selectedId !== null && String(user.id) === selectedId) el.setAttribute('aria-current', 'true');
				else el.removeAttribute('aria-current');
				fill(el, {
					avatar: user.avatar,
					name: user.name,
					email: user.email,
					role: user.role,
					isAdmin: user.role === 'admin'
				});
			},
			'app-user-list'
		);

		fill(this.dom, {
			'user-count': this.state.users.length,
			'has-users': this.state.users.length > 0
		});
	};

	AppUserList.prototype.destroy = function () {
		this._destroyed = true;
		for (const [ev, fn] of Object.entries(this._handlers)) {
			this.dom.removeEventListener(ev, fn);
		}
		this._handlers = {};
		delete this.dom[DOM_ATTRIBUTE];
	};

	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AppUserList, 'app-user-list', {
		attributes: ATTRIBUTES
	});
})();
```

```html
<template data-ashlar-template="user-item">
	<li>
		<img data-ashlar-attr="src:avatar, alt:name">
		<p data-ashlar-field="name"></p>
		<p data-ashlar-field="email"></p>
		<p data-ashlar-field="role"></p>
		<span data-ashlar-show="isAdmin">Admin</span>
	</li>
</template>

<section data-app-user-list>
	<ul data-app-user-list-body></ul>
	<p data-ashlar-show="has-users">
		<strong data-ashlar-field="user-count">0</strong> users
	</p>
</section>
```

---

## 10. Lifecycle and Cleanup

`registerComponent` installs a single shared `childList` `MutationObserver` on `document.body`:

- **Automatic Mount:** Any matching element present at boot — or inserted later via `appendChild`, `<template>` cloning, `ajax`, or `innerHTML` — is instantiated once (`el[DOM_ATTRIBUTE] = new ComponentFn(el)`).
- **Same-Task Move Preservation:** Moving an initialized node to a new parent in the same synchronous task preserves its instance: when the observer microtask runs, `document.contains(node)` is still `true`, so teardown is skipped and double-init is guarded by `el[DOM_ATTRIBUTE]`. Bulk internal reorders (`reorderChildren`, virtual scroll) run inside `withoutLifecycle(fn)` to avoid unnecessary observer traffic altogether.
- **Automatic Unmount (`destroy()`):** When a node leaves the document, `core` calls `el[DOM_ATTRIBUTE].destroy()` and deletes `el[DOM_ATTRIBUTE]`.

### Mandatory `destroy()` Invariants

1. **Abort & Clear Pending Work:** Abort any `AbortController`, clear timers/intervals/animation frames, tear down windowed caches/virtual scrollers, and set `this._destroyed = true` (or check `this.dom[KEY] === this`).
2. **Zero Post-Destroy Side Effects:** A destroyed component must never mutate DOM nodes, commit async responses, or dispatch events (including no `:destroyed` event, and no trailing `ashlar-list:rendered` or `ashlar-table:request-data`).
3. **Clean Traces:** Remove all attached event listeners, remove runtime-added attributes/ARIA on the host and foreign controls, restore server-rendered rows if virtualized, and `delete this.dom[DOM_ATTRIBUTE]`.

---

## 11. Rendering and Keyed Lists

### `fill(root, data)` — Diff-Checked Declarative DOM Binding

`fill` queries four binding attributes inside `root` (excluding `root` itself) and updates only values that differ from the current DOM:

| Attribute | Target Operation | `undefined` / Missing Key | `null` Value | `''` (Empty String) |
|---|---|---|---|---|
| `data-ashlar-field="prop"` | `el.textContent` | Skipped (preserves existing text) | Clears (`el.textContent = ''`) | Clears (`el.textContent = ''`) |
| `data-ashlar-attr="attr:prop, ..."` | `el.setAttribute` / `removeAttribute` | Skipped (preserves existing attr) | Removes attribute (`removeAttribute`; for `value`, also clears `.value = ''`) | Writes `""` (for `value`, sets `.value = ''`) |
| `data-ashlar-show="prop"` | `el.classList.toggle('hidden', !val)` | Skipped when `!(prop in data)`; `undefined` key present in `data` hides | Hides (`.hidden` added) | Hides (`.hidden` added) |
| `data-ashlar-class="cls:prop, ..."` | `el.classList.toggle(cls, !!val)` | Skipped when `!(prop in data)`; `undefined` key present in `data` removes `cls` | Removes `cls` | Removes `cls` |

- **Input `.value` synchronization:** `data-ashlar-attr="value:note"` updates both the HTML `value` attribute and the live `input.value` property when the bound value changes, while leaving an unchanged input's caret and user selection untouched. Forms as a whole are populated via `populateForm` or `ashlarFill(container, record)` (`null` resets).
- **Ownership boundary:** An outer `fill(root, data)` automatically skips elements inside a nested `[data-ashlar-fillable]` (which receives its own `ashlar-fill`) or inside a keyed `renderList` row (`[data-ashlar-render-key]`). Other UI wrappers (`toggle`, `modal`, `dropdown`, `time`) between `root` and a field do not block `fill()`.
- **Explicit invocation only:** Nothing calls `fill()` automatically. Components call `fill()` inside their render pass.

### `fillTemplate` vs. `compileTokens` / `applyTokens`

- **`fillTemplate(clone, data)`:** One-shot replacement of `{{ key }}` tokens in text nodes and attributes on a freshly cloned fragment (`null`, `undefined`, and missing keys print `''`). Once consumed, those placeholders are plain text.
- **`compileTokens(root)` / `applyTokens(bindings, record)`:** Re-runnable `{{ key }}` bindings used internally by `list` and `ashlar-table` rows. Compares against the last value written by the binding (so child formatters like `number` or `date` are preserved when the raw value is unchanged, and re-triggered when it changes).
- **`ashlar-table` row rule:** `ashlar-table` row templates use `{{ field }}` and `data-ashlar-table-cell-attr` — `ashlar-table` never calls `fill()`. `list` items support **both** `{{ field }}` and `fill()` (`data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, `data-ashlar-class`) on every delivery. Full matrix: [docs/architecture/data-flow.md §5](./architecture/data-flow.md).

### `renderList(container, items, templateName, keyFn, fillFn, componentTag)`

Keyed list reconciliation with in-place DOM reuse:

1. **`Map`-based key lookup:** Existing `[data-ashlar-render-key]` children are indexed in a `Map` by `String(keyFn(item))`. Object-prototype keys (`"constructor"`, `"__proto__"`, `"toString"`, `""`, numbers) work safely.
2. **In-place element reuse:** Items whose key remains present keep their exact DOM element, focus, caret position, typed input state, event listeners, and nested component instances. New keys clone `<template data-ashlar-template="...">` (running `fillTemplate` once on clone) and invoke `fillFn(el, item, index)`.
3. **Minimal DOM moves (`reorderChildren`):** Uses a longest-increasing-subsequence pass so rows already in relative order are never touched; moved rows use `Element.moveBefore` where supported (Chrome 133+, preserving focus even on moved rows) and `insertBefore` elsewhere.
4. **Duplicate-key resilience & dev warning:** If a key repeats, the *n*-th item with that key reuses the *n*-th existing row with that key so zero items are lost in production, and development mode (`isDevMode(container)`) logs one `console.warn` naming the template, container, and duplicate keys.
5. **Structural exception safety:** Container child membership and ordering are committed only after all `keyFn` and `fillFn` calls succeed; if a callback throws, no children are added, removed, or reordered (though in-place edits already made by `fillFn` on reused rows before the throw remain).

### Incremental Row Reuse & Shared Virtual Scroll in `list` and `ashlar-table`

- **Plain, SSR, HTML-Row & Windowed Modes:** Both [list](../components/list/README.md) and [ashlar-table](../components/table/README.md) reconcile rows in place using `reorderChildren`, preserving focus, typed inputs, selection state, attached listeners, and nested components across updates, sorts, filters, and sliding-window page fetches (`data-ashlar-list-window` / `data-ashlar-table-window`). Template rows (including token-less column-mapped `ashlar-table` templates and `list` generated-span rows) match by `record.id` and update changed bindings in place; SSR rows retain their exact authored DOM element (`entry.el`) without HTML re-parsing; data-driven `data[i].html` rows match by `record.id` or root `data-ashlar-*-id` / `id` (`htmlRecordKey`) and reuse unaffected DOM elements whose `html` string is unchanged.
- **Virtual Scroll (`> 200` rows):** Automatically activates above `VIRTUAL_THRESHOLD = 200` via the shared `virtual-scroll.js` engine (`BUFFER_ROWS = 15`, automatic scroll-container discovery across any overflow wrapper or window, `overflow-anchor: none` to prevent scroll runaway, automatic resize/hidden-panel re-measurement, and full SSR row restoration on `destroy()`). On data updates, `ashlar-table`'s virtual pool matches rows by `id` first and recycles only leftover pool elements; pure scrolling recycles rows by position.
- **Template Cache Validation:** `cloneTemplate` caches `<template data-ashlar-template="name">` via `Map` + `WeakRef` and re-queries automatically if a cached template is disconnected or its `data-ashlar-template` attribute changes, preventing detached template leaks in SPAs.

---

## 12. Performance Considerations

Measurements below were captured by the automated Puppeteer benchmark harness in `benchmarks/reactivity/` (`npm run bench` and `npm run parity`, 5 rounds in randomized order, 10–75 samples per cell, Intel Core i5-1250P, 32 GB RAM, Windows 11, Node 22.21.1, Chrome 158, comparing Ashlar 2.8.0 full bundle `dist/ashlar.iife.js` with 60 registrations, `ashlar-core` with 1 registration, Vue 3.5.47, and Svelte 5.60.2). Full tables and round spreads live in [benchmarks/reactivity/results/RESULTS.md](../benchmarks/reactivity/results/RESULTS.md) and [PARITY.md](../benchmarks/reactivity/results/PARITY.md).

### Raw State Mutation & Single-Cell Diffing

- **10,000 mutations of one state value (`S1`):** Ashlar mutates plain JS memory at **22.5 ns/mutation** (flush **0.27 ms**, 1 render, 1 text write), compared to **100.0 ns** in Vue and **201.5 ns** in Svelte, because no `Proxy` or signal setter runs per assignment. Mutating via `setAttribute` 10,000 times costs **1,496.5 ns/mutation** (10,000 observer effects coalesced into **1** render).
- **1,000 independent bound cells, 1 changed (`S2b`):** Guarded `fill()` evaluates 1,000 bindings and performs **1 text write** in **3.32 ms script / 4.51 ms total** (down from 1,000 text writes and 9.70 ms script before guarded writes; Vue: **2.89 ms script / 4.18 ms total**; Svelte: **0.37 ms script / 1.38 ms total**).

### Non-Windowed Keyed List (`renderList`, 10,000 DOM Rows Live in Document)

All 10,000 rows exist in the DOM simultaneously. Medians in milliseconds (**script / total = script + style + layout**):

| 10,000-Row Operation | Ashlar (Before Refactor, total ms) | Ashlar Full Bundle (script / total ms) | `ashlar-core` (script / total ms) | Vue 3.5.47 (script / total ms) | Svelte 5.60.2 (script / total ms) | Node & Focus Preserved |
|---|---|---|---|---|---|---|
| **Update 1 row** | 824 | **58.6 / 67.9** (1 text write) | **48.8 / 56.4** | 26.4 / 36.0 | 1.00 / 11.7 | Yes / Yes |
| **Swap 2 rows** | 741 | **37.8 / 47.3** (2 moves) | **36.2 / 48.1** | 42.2 / 53.0 | 166.4 / 178.6 *(13.0 / 26.5 `$state.raw`)* | Yes / Yes |
| **Append 100 rows** | 700 | **34.3 / 49.0** (100 added) | **33.9 / 48.8** | 36.0 / 50.8 | 119.5 / 138.4 *(7.4 / 32.2 `$state.raw`)* | Yes / Yes |
| **Replace all (1 differs)** | 816 | **31.8 / 40.9** (1 text write) | **31.3 / 42.6** | 41.5 / 50.8 | 433.2 / 443.2 *(41.4 / 57.9 `$state.raw`)* | Yes / Yes |
| **Create all 10,000** | 596 | **418.6 / 806.5** | **146.2 / 520.6** | 69.7 / 430.5 | 1,556.1 / 1,974.8 *(132.1 / 853.7 `$state.raw`)* | — |

### Virtual / Windowed `list` (Separate DOM Topology — ~82 Resident Rows)

> [!IMPORTANT]
> Virtual/windowed rendering keeps only the visible viewport plus `BUFFER_ROWS = 15` (~82 DOM rows) mounted rather than 10,000 DOM rows. Never compare these figures directly against the 10,000-live-row table above.

| `list` Virtual/Windowed Operation | 1,000 Records (script / total ms) | 10,000 Records (script / total ms) | Resident Rows Added / Text Writes | Node & Focus Preserved |
|---|---|---|---|---|
| **Create list** | 6.97 / 11.7 | **8.03 / 13.9** | 82 added | — |
| **Update 1 row** | 0.50 / 0.51 | **0.62 / 0.63** | 0 added, 0–1 write | Yes / Yes |
| **Swap 2 rows** | 0.89 / 1.50 | **1.11 / 1.66** | 1 move | Yes / Yes |
| **Append 100 rows** | 0.61 / 1.00 | **0.95 / 1.38** | 0 offscreen DOM writes | Yes / Yes |
| **Replace all (1 differs)** | 0.53 / 0.54 | **0.84 / 0.85** | 0–1 write | Yes / Yes |

### Practical Performance Guidelines

1. **Use `list` or `ashlar-table` for collections > 200 items:** Both activate shared virtual scrolling automatically at 201+ items, keeping update latency around ~0.5–4 ms even at 10,000 records. For datasets > 5,000 records backed by an API, enable server-side sliding-window paging (`data-ashlar-list-window` / `data-ashlar-table-window`).
2. **Full-bundle lifecycle registration cost:** When inserting or clearing thousands of raw DOM nodes at once (`Create all 10,000`, `Mount 1,000 components` at 59.6 ms script in full bundle vs 22.0 ms in `ashlar-core`), the lifecycle observer checks added/removed elements against all 60 registered component selectors. Selective imports reduce that scan linearly.
3. **Batch writes and renders:** Always route multi-record mutations through one synchronous block (coalesced by `store.settled` in `data-coordinator`) and local renders through `createBatcher`.

---

## 13. Known Limitations

| Area | Actual Behaviour & Architectural Boundary | Supported Pattern |
|---|---|---|
| **No automatic JS tracking** | Mutating `this.state.x = 1` or `this.items.push(...)` triggers nothing. | Call `this.schedule()` (from `createBatcher`) explicitly after mutating JS state. |
| **No automatic memoisation** | Derived functions run on every render pass, and `data-coordinator` delivers to all views bound to a store even when an updated field is not displayed by a particular view. | Keep derived functions pure and fast; `store.settled` and `createBatcher` limit runs to once per batch, and `fill()` skips unchanged DOM writes. |
| **All `fill()` bindings in scope are checked** | `fill(root, data)` reads every `data-ashlar-field` / `data-ashlar-attr` / `data-ashlar-show` / `data-ashlar-class` in `root` (skipping nested `[data-ashlar-fillable]` and `[data-ashlar-render-key]`) to compare against current DOM values (`O(bindings)` JS comparisons, `O(changed)` DOM writes). | Scope `fill()` to the smallest logical container or per-row `fillFn`. |
| **`undefined` vs. `null` in `fill()`** | Deleting a property from `data` or setting it to `undefined` leaves existing DOM text/attributes untouched (`fill()` treats `undefined` as "not supplied"). | Pass `null` (clears text and removes attribute) or `''` (empty string) to clear a bound field. |
| **Mixed sync JS + attribute write order** | Calling `schedule()` *before* `setAttribute()` in the same synchronous block queues the render microtask ahead of the `MutationObserver` microtask, causing two renders; setting the attribute *before* `schedule()` coalesces into one render. | Mutate attributes first, or let the attribute's `effect` call `schedule()`. |
| **Effects cannot be paused individually** | Declared attribute effects remain active for the lifetime of the component instance. | Guard inside the effect function or call `destroy()` when tearing down the instance. |
| **Loop diagnostics warn without halting** | In development mode, a self-triggering render or self-writing effect logs one `console.warn` at 100 rounds (`window.Ashlar.debug === true` or `debug` active) and continues running. | Fix the effect/render cycle so effects schedule renders rather than rewriting their own trigger attribute to a new value each turn. |
| **`[contenteditable]` subtrees** | The shared lifecycle `MutationObserver` deliberately ignores `childList` mutations inside `[contenteditable]` editors so rich-text typing never instantiates or destroys components. | Keep interactive Ashlar components outside `[contenteditable]` surfaces (`editor` toolbars sit outside the editable body). |
| **Data coordinator active query** | `data-coordinator` exposes no public JS `getQuery()` method or `query-changed` event. | Read `data-ashlar-data-coordinator-search` and `data-ashlar-data-coordinator-filters` (`URLSearchParams`) and refresh on `ashlar-list:rendered` / `ashlar-table:rendered`. |
| **Encryption-at-rest batch boundary** | When `data-store` uses Web Crypto encryption (`setCryptoKey`), async decryption splits `getById` across tasks, so rapid concurrent updates can produce two view deliveries instead of one (final data remains consistent). | Normal behaviour; views are idempotent. |
| **`data[i].html` opaque markup boundary** | In `list` / `ashlar-table` HTML-row mode (no `<template>`), keyed rows (`record.id` or root `data-ashlar-*-id` / `id`) preserve DOM identity whenever `record.html` is unchanged, but a row whose `record.html` string changes is re-parsed as a unit (no HTML-string VDOM diffing), and unkeyed `record.html` payloads replace rows across distinct `set-data` deliveries. | Use `<template>` + `{{ }}` / `fill()` for in-place edits inside a changing row, or pass `id` / `data-ashlar-*-id` on `data[i].html` so unaffected rows keep their DOM identity. |
