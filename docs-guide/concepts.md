---
title: Core concepts
summary: Understand how DOM attributes control UI state, where data and runtime state live, and how coordinators connect independent components.
since: 3.0
order: 2
---

# Core concepts

> In Ashlar, four simple pieces work together: **DOM attributes** show and control UI state, **JavaScript** observes and enforces that state, **CustomEvents** let components communicate, and **coordinators** connect independent components into complete workflows.

Architecturally, we call this treating **the DOM as the public control plane**. In everyday terms, it means you never have to guess why a panel is open or how two widgets talk to each other — you can see the active UI state right on the HTML element in your browser's Elements inspector.

```text
┌────────────────────┐   writes attribute   ┌──────────────────────────────┐
│  User / Trigger    │ ───────────────────▶ │  HTML Element (State Host)   │
│  (click or script) │                      │  data-ashlar-toggle="open"   │
└────────────────────┘                      └──────────────┬───────────────┘
                                                           │
                                            shared MutationObserver (Core)
                                                           ▼
┌────────────────────┐   bubbling event     ┌──────────────────────────────┐
│    Coordinator     │ ◀─────────────────── │     Component Runtime        │
│ (wires neighbors)  │  ashlar-toggle:open  │  syncs DOM, ARIA & behavior  │
└────────────────────┘                      └──────────────────────────────┘
```

## 1. Attribute-driven UI state

When a collapsible section opens, a tab becomes active, or a column sort changes, Ashlar stores that UI state directly in a `data-ashlar-*` attribute on the element:

```html
<button type="button" data-ashlar-toggle-for="details">Details</button>

<section id="details" data-ashlar-toggle="close" class="collapsible">
	<div class="collapsible-body">
		<p>Visible when data-ashlar-toggle is "open".</p>
	</div>
</section>
```

A single shared `MutationObserver` in [Core](./components/core.md) watches attribute changes across the document:

1. **Something writes an attribute** — a trigger button click, your own `setAttribute()` call, server-rendered HTML, or you editing the attribute live in DevTools.
2. **Core filters out no-op writes** and notifies the component responsible for that attribute.
3. **The component applies the behavior** — updating ARIA attributes (`aria-expanded`), calling native browser APIs (`dialog.showModal()`), and emitting lifecycle events.

Because the HTML attribute is the single source of truth for that UI state, server-rendered pages and client-rendered `<template>` views behave identically without a virtual-DOM hydration step.

## 2. Where state lives: three clear boundaries

Saying that UI control state lives on the DOM does **not** mean Ashlar puts your entire database into HTML attributes or has zero internal variables. Ashlar deliberately separates state into three layers:

| Layer | What belongs here | Where it lives | Examples |
|---|---|---|---|
| **1. UI control state** | Public flags that control how a component looks or behaves right now | DOM attributes (`data-ashlar-*`) | `data-ashlar-modal="open"`, `data-ashlar-sort-state="asc"`, `data-ashlar-search="ada"` |
| **2. Application data** | Collections of records, offline caches, and pending write queues | [Data Store](./components/data-store.md), [API Queue](./components/api-queue.md), IndexedDB | 5,000 user records, cached API responses, offline edits waiting to sync |
| **3. Runtime mechanics** | Internal execution bookkeeping that has no meaning as public markup | Private JavaScript memory inside a component or utility | `AbortController` instances, debounce timers, microtask batch flags ([Reactive](./components/reactive.md)), `queryGen` counters |

Keeping these three separate gives you an inspectable UI without bloating the DOM with large JSON arrays or transient timer IDs.

## 3. The two-host pattern (trigger vs. target)

Often the control a user interacts with (a button or search box) sits in a toolbar, while the element it controls (a dialog, drawer, or table) lives elsewhere on the page. Ashlar connects them by `id`:

```text
┌─────────────────────────────────────┐        ┌──────────────────────────────────┐
│ Trigger / Control                   │        │ State Host (Target)              │
│ <button                             │        │ <dialog id="user-modal"          │
│   data-ashlar-modal-for="user-modal"│ ─────▶ │   data-ashlar-modal="open">      │
│ >                                   │ by id  │                                  │
└─────────────────────────────────────┘        └──────────────────────────────────┘
```

- **Trigger (`data-ashlar-<name>-for="targetId"`):** Lives on a button, link, or input (`data-ashlar-modal-for`, `data-ashlar-toggle-for`, `data-ashlar-search-for`). It captures user input and writes the state attribute onto `#targetId`.
- **State Host (`data-ashlar-<name>`):** Lives on the target element. It owns the state attribute, performs the DOM/ARIA updates, and keeps matching triggers in sync even if the attribute is changed from URL state or JavaScript.

Because triggers find their target by `id`, promoting a menu or dialog into the browser's top layer never breaks its wiring.

## 4. Events: asking vs. notifying

Components in Ashlar never import one another. Instead, they communicate over standard bubbling `CustomEvent`s (`bubbles: true`). Every event name follows one of three roles:

1. **Request events (`ashlar-<name>:request-<action>`)** — *Commands.* You dispatch these on a component to ask it to do something.
2. **Before events (`ashlar-<name>:before-<action>`)** — *Guards.* A component emits these right before changing state. They are cancelable: calling `e.preventDefault()` stops the transition.
3. **Post-fact events (`ashlar-<name>:<action>`)** — *Notifications.* A component emits these after its state and DOM have updated so neighbors or coordinators can react.

| Pattern | Cancelable | Role | Example |
|---|---|---|---|
| `ashlar-<name>:request-<action>` | No | Ask a component to act | `ashlar-modal:request-close`, `ashlar-data-store:request-create` |
| `ashlar-<name>:before-<action>` | **Yes** | Veto or intercept a change | `ashlar-modal:before-close`, `ashlar-tabs:before-change` |
| `ashlar-<name>:<action>` | No | React after a change finishes | `ashlar-modal:open`, `ashlar-toggle:open`, `ashlar-data-store:created` |

Query controls ([Search](./components/search.md), [Filter](./components/filter.md), [Sort](./components/sort.md)) also emit cancelable intent events (`ashlar-search:change`, `ashlar-filter:change`, `ashlar-sort:change`). On a simple list, they filter DOM items directly; when they point at a [Table](./components/table.md), or at a store inside a [Data Coordinator](./components/data-coordinator.md), that receiver calls `e.preventDefault()` and runs its own local, store or server query instead.

## 5. Coordinators: making independent components work together

### Why coordinators exist

Every simple UI component in Ashlar intentionally focuses on **one job** and ignores the rest of the page:

- [Modal](./components/modal.md) knows how to open, trap focus, and close — it does **not** submit forms or show toasts.
- [Form](./components/form.md) knows how to fill inputs from an object and reset — it does **not** know whether it sits inside a modal or a card.
- [Validate](./components/validate.md) checks field rules — it does **not** send network requests.
- [Toast](./components/toast.md) displays notifications — it knows nothing about your forms or tables.

That isolation keeps individual components simple and reusable. So what happens when a real feature needs several components to act together?

That is the job of a **coordinator**. A coordinator does literally what its name says: **it coordinates multiple independent components**. It sits above them, listens to the events bubbling up from one component, and tells other components what to do next.

### A real example, step by step

Imagine an **"Edit User"** screen built from four separate components: a **Table**, a **Modal**, a **Form**, and a **Toast** container. None of them imports any of the others.

Here is how a coordinator connects them:

1. The user clicks **Edit** on Ada's row in the **Table**. The table does not know a modal exists; it simply emits an event saying *"the `edit` action was clicked for record `{ id: 42, name: 'Ada' }`"*.
2. The **coordinator** catches that event:
   - It sends Ada's record to the **Form** so its fields fill in.
   - It sets the **Modal** to `"edit"` mode and opens it.
3. The user edits Ada's name and clicks **Save**. Once the data layer finishes updating the record, it emits *"record updated"*.
4. The **coordinator** catches *"record updated"*:
   - It tells the **Modal** to close.
   - It tells **Toast** to show *"User saved"*.

### In pseudo-code

Before looking at real browser APIs, here is the entire coordinator mental model in plain pseudo-code:

```text
when users-table emits "row-action (edit, record)":
    tell user-form to fill(record)
    set user-modal mode to "edit"
    set user-modal state to "open"

when users-api emits "updated (record)":
    set user-modal state to "close"
    tell toast to show("Saved changes for " + record.name)
```

### In real Ashlar JavaScript

Notice how closely an actual project coordinator matches the pseudo-code — no classes, no component imports, just standard DOM events and attributes:

```js
(function () {
	const modal = document.getElementById('user-modal');
	const form = document.getElementById('user-form');
	if (!modal || !form) return;

	// 1. User clicked "Edit" in the table -> fill form and open modal
	document.addEventListener('ashlar-table:row-action', (e) => {
		if (!e.detail || e.detail.table !== 'users' || e.detail.action !== 'edit') return;

		window.Ashlar.ashlarFill(form, e.detail.record);
		modal.setAttribute('data-ashlar-modal-mode', 'edit');
		modal.setAttribute('data-ashlar-modal', 'open');
	});

	// 2. Server confirmed the update -> close modal and show toast
	document.addEventListener('ashlar-api-connector:updated', (e) => {
		if (!e.detail || !e.detail.record) return;

		modal.setAttribute('data-ashlar-modal', 'close');
		window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
			detail: {
				type: 'success',
				title: 'User updated',
				message: `Saved changes for ${e.detail.record.name}.`
			}
		}));
	});
})();
```

*(Notice in pseudo-code and JavaScript alike: if you want instant UI responsiveness, you can close the modal on local commit `ashlar-data-store:updated`, while tying the `"User updated"` confirmation toast to `ashlar-api-connector:updated` so users only see success after the server confirms it.)*

When writing your own project coordinators, follow two simple rules (**Command & Query Separation**):

- **To change another component (Commands):** Write its `data-ashlar-*` attribute or dispatch a documented request event (`ashlar-modal:request-close`, `ashlar-fill`). Never call internal mutation methods directly across components.
- **To read state (Queries):** Read `data-ashlar-*` DOM attributes or **documented public read-only properties** listed in the component's *Contract → JavaScript API* table (such as `modal.ashlarModal.isOpen`, `tableEl.ashlarTableSelect.selectedIds`, or `store.ashlarDataStore.settled`). Never depend on `_`-prefixed fields or undocumented internal structures — those are private runtime mechanics and may change between releases.

### Built-in coordinators vs. project coordinators

Ashlar ships ready-made declarative coordinators for standard multi-component patterns, **but built-in coordinators do not replace project coordinators — they complement them**:

- **Built-in coordinators** manage generic, reusable UI or data mechanics (closing sibling panels, keeping a local store synced with a REST endpoint, or wiring a table toolbar to its filter popovers).
- **Project coordinators** (small 20–60 line application scripts like the example above) own your product's domain workflow — deciding which modal opens on a row action, when to display a confirmation toast, or how to surface a business-rule error.

Built-in coordinators included with Ashlar:

- **[Accordion](./components/accordion.md)** — coordinates a group of [Toggle](./components/toggle.md) panels so opening one closes its open siblings.
- **[Dropdown](./components/dropdown.md)** — coordinates a [Toggle](./components/toggle.md) trigger and menu list with top-layer placement, arrow-key navigation, and outside-click dismissal.
- **[Table Coordinator](./components/table-coordinator.md)** — coordinates a [Table](./components/table.md), [Search](./components/search.md) bar, column [Filter](./components/filter.md) popovers, `/` shortcut, and reset buttons inside one section.
- **[Data Coordinator](./components/data-coordinator.md)** — coordinates a local [Data Store](./components/data-store.md), network connectors, offline [API Queue](./components/api-queue.md), forms, and bound data views.
- **[UI Coordinator](./components/ui-coordinator.md)** — coordinates URL `#modal-id` links, [AJAX](./components/ajax.md) form responses, modal closing, and [Toast](./components/toast.md) notifications.
- **[Router](./components/router.md)** — coordinates client-side `<template data-ashlar-route>` views across page outlets with View Transitions and automatic cleanup.

## 6. Automatic lifecycle and cleanup

Every element initialized with `data-ashlar-<name>` exposes its runtime instance at `el.ashlar<Name>` (for example `dialog.ashlarModal` or `tableWrapper.ashlarTable`).

When an element is removed from the DOM — whether by a server partial swap, [Router](./components/router.md) navigation, or `el.remove()` — Core's shared lifecycle observer automatically calls `instance.destroy()` to detach listeners, abort in-flight `fetch()` calls, and clear timers.

## Next

- **[Architecture & catalog](./architecture-map.md)** — explore every piece of Ashlar grouped into UI Components, Coordinators, Data & Network, and Runtime Utilities.
- **[Tutorial: Building an application with Ashlar](./tutorial/01-html-foundation.md)** — put all of these concepts to work in a real multi-step application.
