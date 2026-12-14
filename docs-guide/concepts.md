---
title: Core concepts
summary: Understand attribute-driven state, request vs. lifecycle events, and how isolated components compose via coordinators.
since: 3.0
order: 2
---

# Core concepts

> Ashlar treats the DOM as the public control plane: control state lives in `data-ashlar-*` attributes, components stay isolated from one another, and coordinators wire them together through CustomEvents.

## Attribute-driven state

In Ashlar, control state is not hidden inside JavaScript variables. Whether a panel is open, which tab is active, how a table is sorted, or what search term is active is stored directly in `data-ashlar-*` attributes on the element:

```html
<button type="button" data-ashlar-toggle-for="details">Details</button>
<section id="details" data-ashlar-toggle="close" class="collapsible">
	<div class="collapsible-body">
		<p>Visible when data-ashlar-toggle is "open".</p>
	</div>
</section>
```

A shared `MutationObserver` in [Core](./components/core.md) watches attribute changes across the document:

1. **You or a trigger write an attribute** (for example `el.setAttribute('data-ashlar-toggle', 'open')`, or editing the attribute in DevTools).
2. **Core deduplicates no-op writes** and invokes the component's registered attribute effect.
3. **The component syncs DOM and ARIA** (`aria-expanded`, native `<dialog>` methods, CSS state) and emits lifecycle events.

Because the attribute is the single source of truth, server-rendered HTML and client-rendered templates follow the exact same rules with no hydration step. Application *data* (record lists, offline caches, sync queues) stays out of attributes and lives in [Data Store](./components/data-store.md) and IndexedDB.

## The two-host pattern

When a control and the element it drives are separate in the DOM, Ashlar splits them into two hosts connected by an element `id`:

- **Control / Trigger (`data-ashlar-<name>-for="targetId"`):** lives on a button, link, or input (e.g. `data-ashlar-modal-for`, `data-ashlar-toggle-for`, `data-ashlar-search-for`). It captures user input and writes the target attribute on `#targetId`.
- **State Host (`data-ashlar-<name>`):** lives on the target element. It owns the state attribute, reacts to mutations, and keeps controls in sync if the attribute changes from code or URL state.

Because triggers address targets by `id` and communicate over bubbling events, moving a popover or dropdown to the top layer never breaks its wiring.

## Request events vs. lifecycle events

Components never import each other. Instead, they communicate using bubbling `CustomEvent`s (`bubbles: true`) with predictable naming:

| Pattern | Cancelable | Meaning | Example |
|---|---|---|---|
| `ashlar-<name>:request-<action>` | No | A command asking a component to perform an action. | `ashlar-modal:request-open`, `ashlar-data-store:request-create` |
| `ashlar-<name>:before-<action>` | **Yes** | Fired before a state transition completes. Call `e.preventDefault()` to cancel or take over handling. | `ashlar-modal:before-close`, `ashlar-tabs:before-change` |
| `ashlar-<name>:<action>` | No | Post-fact notification after the DOM and state have updated. | `ashlar-modal:open`, `ashlar-toggle:open`, `ashlar-form:submit` |

A few components also emit cancelable intent events (such as `ashlar-search:change`, `ashlar-filter:change`, and `ashlar-sort:sort`) so a table or coordinator can call `e.preventDefault()` and perform server-side or store-backed work instead of local DOM filtering.

## Simple components vs. coordinators

Ashlar separates components by responsibility:

- **Simple components** ([Toggle](./components/toggle.md), [Modal](./components/modal.md), [Validate](./components/validate.md), [Toast](./components/toast.md)) manage only their own DOM subtree and accessibility attributes. A modal does not submit forms or show toasts; a form does not know which modal wraps it.
- **Coordinators** listen to events bubbling from child components and bridge state across them without direct imports. Built-in coordinators include:
  - [Accordion](./components/accordion.md) — closes sibling `toggle` panels when one opens inside the wrapper.
  - [Table Coordinator](./components/table-coordinator.md) — wires child search, filter popovers, and a table inside one container.
  - [Data Coordinator](./components/data-coordinator.md) — connects a `data-store`, network connectors, mappers, and forms.
  - [UI Coordinator](./components/ui-coordinator.md) — handles URL hash modal routing, form prefill triggers, and global toast feedback.

When writing your own project coordinator, follow **Command & Query Separation (CQS)**:

- **Commands (mutations):** set `data-ashlar-*` attributes or dispatch `ashlar-*:request-*` events. Do not call state-mutating prototype methods on another component.
- **Queries (reading state):** reading public getters or properties (such as `modalEl.ashlarModal.isOpen` or `storeEl.ashlarDataStore.settled`) is allowed.
- **Scope:** query inside your coordinator's wrapper (`this.dom.querySelector(...)`), never across the whole document, so multiple instances coexist on one page.

## Lifecycle and cleanup

Every element initialized with `data-ashlar-<name>` holds its instance on `el.ashlar<Name>` (for example `dialog.ashlarModal` or `nav.ashlarNav`). When an element is removed from the DOM, Core's lifecycle observer automatically calls `instance.destroy()` to remove document listeners, abort pending `fetch` requests, and clear timers.

## Related

- [Getting started](./getting-started.md) — install Ashlar and run your first component.
- [Core](./components/core.md) — shared runtime helpers, template filling, and registration APIs.
- [Fill](./components/fill.md) — declarative form and DOM population.
