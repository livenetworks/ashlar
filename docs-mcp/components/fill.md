---
name: fill
classification: simple
status: stable
domain: frontend
summary: A declarative form and display populator driven by click triggers or custom events.
source: components/fill/src/fill.js
tags: [forms, data-binding, programmatic-fill]
---

# 🟢 ashlar-fill

> **Classification:** 🟢 Simple component / Global behavior (Layer 1 - Form/Display Binder)  
> Applied declaratively to clickable triggers (`<button data-ashlar-fill-form="formId" data-ashlar-fill-key="value">`). It catches delegated document click events, normalizes `data-ashlar-fill-*` attributes into a payload object, and invokes targeted dispatch via `Ashlar.ashlarFill()` to fire `ashlar-fill` CustomEvents directly at the addressed form or container. It manages no form validation, modal toggling, or backend storage, serving strictly as an event-driven DOM field populator.

---

## 1. Core Behavior & Responsibility

The `ashlar-fill` component is a global DOM population behavior in Ashlar. It listens for triggers in the DOM (clicks or request events), extracts record datasets, and populates form fields.

The JavaScript source is located at [ashlar-fill.js](../../components/fill/src/fill.js).

Key responsibilities include:
- **Click-Triggered Fill:** Listening to delegated document clicks on elements with `data-ashlar-fill-form`, gathering `data-ashlar-fill-*` attributes, constructing a camelCased record, and dispatching it.
- **Event-Driven Fill:** Listening to global `ashlar-fill:request` events on `document`, finding the matching source element with `data-ashlar-fill-id` in the DOM, parsing its attributes, and calling the fill routine.
- **Double-Fill Prevention:** Checking if the click trigger is a hash-bound link. If it is, the click listener skips direct population to let the URL hash change and the coordinator event flow handle it without duplicates.
- **Form Resetting:** Driving forms to call `.reset()` and clear hidden RESTful action/method helpers when populated with a `null` value.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Modal / Panel toggling:** It does not open dialogs or toggle drawer visibility (handled by [modal](./modal.md) and [toggle](./toggle.md)).
> - **Data Persistence:** It does not persist form fields to storage or fetch them from a remote server (handled by `data-store` and `data-coordinator`).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Below is a typical button that pre-fills a form directly on click:

```html
<!-- Trigger Element -->
<button type="button" 
        data-ashlar-fill-form="user-form"
        data-ashlar-fill-id="101"
        data-ashlar-fill-name="Ada Lovelace"
        data-ashlar-fill-role="Administrator">
    Prefill Ada
</button>

<!-- Target Form -->
<form id="user-form" data-ashlar-form>
    <input type="hidden" name="id">
    <input type="text" name="name">
    <select name="role">
        <option value="User">User</option>
        <option value="Administrator">Administrator</option>
    </select>
</form>
```

### Variant 1: Modal Trigger with Mode & Form Fill

Triggers can carry both `data-ashlar-modal-for` and `data-ashlar-fill-form`, allowing a single click to open a dialog, switch mode, and populate (or reset) the form:

```html
<!-- New Button (Resets form & sets mode="new") -->
<button type="button"
        data-ashlar-modal-for="edit-modal"
        data-ashlar-modal-mode="new"
        data-ashlar-fill-form="edit-form">
    New Project
</button>

<!-- Edit Trigger (Fills form & sets mode="edit") -->
<button type="button"
        data-ashlar-modal-for="edit-modal"
        data-ashlar-modal-mode="edit"
        data-ashlar-fill-form="edit-form"
        data-ashlar-fill-id="42"
        data-ashlar-fill-title="Project Alpha">
    Edit Project
</button>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-fill-form` | Trigger | `String` (ID) | - | Target form ID to populate. |
| `data-ashlar-fill-id` | Trigger | `String` | - | Unique record identifier, matched against `ashlar-fill:request` parameters. |
| `data-ashlar-fill-*` | Trigger | `String` | - | Form values. Keys are converted to camelCase (e.g. `data-ashlar-fill-user-name` → `userName`). |
| `data-ashlar-fillable` | Display container | Boolean (presence) | - | Marks a read-only display container as a fill target. A delegated `core` listener populates its `[data-ashlar-field]` descendants from the record (`Ashlar.fill`), or clears their text content when the record is `null`. Never used on forms — `data-ashlar-form` targets handle the `ashlar-fill` event themselves. |

### Display Fill Vocabulary — `fill()` bindings (not components)

When `Ashlar.ashlarFill` populates a `[data-ashlar-fillable]` container — or a component calls `Ashlar.fill(root, data)` directly — it reads four **binding attributes** off the container's descendants. These are declarative instructions consumed by the `fill()` helper in `core`, **not** custom elements or auto-initializing components: there is no `ashlar-field`, `ashlar-attr`, `ashlar-show`, or `ashlar-class`. They do nothing on their own and take effect only where `fill()` runs. Apply them to standard HTML tags.

| Attribute | Element | Applies | Description |
|---|---|---|---|
| `data-ashlar-field` | Display node | `el.textContent = data[prop]` | Binds one record property to text content; `null` clears it to an empty string. |
| `data-ashlar-attr` | Display node | `el.setAttribute(attr, data[prop])` | Comma-separated `attr:prop` pairs, e.g. `src:avatar, alt:name`; `null` removes the attribute, and `value:prop` also sets the control's `.value`. |
| `data-ashlar-show` | Display node | `el.classList.toggle('hidden', !data[prop])` | Shows the node when the bound property is truthy. |
| `data-ashlar-class` | Display node | `el.classList.toggle(cls, !!data[prop])` | Comma-separated `cls:prop` pairs, e.g. `active:isSelected`. |

`undefined` or missing properties are not written; `null` clears (`textContent = ''` or `removeAttribute`); `''` writes an empty string. `data-ashlar-show` and `data-ashlar-class` check `prop in data`, then truthiness. Only differing values are written, elements inside a nested `[data-ashlar-fillable]` or `renderList` row are skipped, `data-ashlar-attr` refuses `on*` / `srcdoc` attributes and unsafe URL schemes (`javascript:`, `vbscript:`, unsafe `data:`), and `data-ashlar-attr="value:x"` also sets the control's `.value`. Source: `components/core/template.js` (`fill`).

### Programmatic JS API

`window.Ashlar.ashlarFill` is the actual population routine. Both the click-triggered path and the `ashlar-fill:request` event path resolve a record and hand off to this helper — it is the single fan-out point that performs the DOM population.

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `window.Ashlar.ashlarFill` | `(container: HTMLElement, record: Object\|null)` | `void` | Dispatches the `ashlar-fill` CustomEvent (with `record` as `detail`) at every `[data-ashlar-form]` / `[data-ashlar-fillable]` element found inside `container`. Guards against nested fillables re-triggering on the same target and is idempotent — safe to call repeatedly without double-binding. |

Coordinators (e.g. [`ui-coordinator`](./ui-coordinator.md)) call `window.Ashlar.ashlarFill` directly when they already hold a resolved record and need to bypass the click/attribute parsing steps. Authors relying purely on declarative markup never call it directly — `data-ashlar-fill-form` triggers and `ashlar-fill:request` events cover the common cases and call the helper internally.

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-fill:request` | Listens | No | Dispatched by coordinators to initiate DOM population. | `{ id: String\|null }` |
| `ashlar-fill` | Emits | No | Dispatched at every target form and fillable container to prompt population. | `Record\|null` |

---

## 4. CSS Styling & Behavioral Concept

`ashlar-fill` is a functional component with no visual styles or SCSS mixins of its own.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- No custom keyboard controls are introduced by this component.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Target Missing Attribute:** `ashlar-fill` only dispatches to forms marked with `data-ashlar-form`. If this attribute is missing, the target will ignore the fill event.
> 2. **Reserved Suffixes:** Do not use `data-ashlar-fill-form` or `data-ashlar-fill-store` to pass record values; they are reserved for configuration and ignored during record compilation.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant User
    participant Trigger as Trigger [data-ashlar-fill-form]
    participant Modal as Dialog [data-ashlar-modal]
    participant FillJS as ashlar-fill Global Listener
    participant Form as Form [id="formId"]
    participant Core as core (helpers)

    User->>Trigger: Click Trigger
    Trigger->>Modal: Transfers data-ashlar-modal-mode & sets data-ashlar-modal="open"
    Trigger->>FillJS: Click event bubbles to document
    Note over FillJS: Read data-ashlar-fill-* attributes
    FillJS->>FillJS: Construct record object (or null if empty)
    FillJS->>Core: call window.Ashlar.ashlarFill(Form, record)
    Core->>Form: dispatch CustomEvent('ashlar-fill', { detail: record })
    Form->>Form: populate form fields (or reset if null)
```

---

## 7. Related Components

- [`modal`](./modal.md) — dialog overlay paired with triggers and mode switching (`data-ashlar-modal-mode`).
- [`form`](./form.md) — primary target for form filling, resetting, and method/action switching.
