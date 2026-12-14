---
name: modal
classification: simple
status: stable
domain: frontend
summary: A native dialog modal component that manages overlay panels, native focus trapping, scroll locking, and cancel event synchronization.
source: components/modal/src/modal.js
tags: [modal, dialog, overlay, simple-component]
---

# 🪟 modal

> **Classification:** 🟢 Simple Component  
> Applied to a `<dialog data-ashlar-modal id="...">`, paired with a `<button data-ashlar-modal-for="...">` and dismiss buttons (`data-ashlar-modal-close`).
> On trigger `click`, it sets `data-ashlar-modal="open"`, calls `dialog.showModal()`, and adds `.ashlar-modal-open` to `document.body`.
> On dismiss `click` or native `Escape`, it sets `data-ashlar-modal="close"`, calls `dialog.close()`, and removes `.ashlar-modal-open`.

---

## 1. Core Behavior & Responsibility

The `modal` component is a **Layer 1 Simple Component** that manages modal overlay windows (dialogs). It wraps the browser's native `<dialog>` element and manages its open/closed visibility state.

The JavaScript source is located at [modal.js](../../components/modal/src/modal.js).

Key responsibilities include:
- **Visibility Management:** Synchronizing the `data-ashlar-modal` attribute (`"open"` / `"close"`) with native `<dialog>` methods `showModal()` and `close()`.
- **Command Handling:** Responding to `ashlar-modal:request-open` and `ashlar-modal:request-close` custom request events.
- **Cancel Interception:** Intercepting the native `'cancel'` event on the `<dialog>` (fired when pressing `Escape`), preventing the default browser close, and routing it through the attribute synchronizer to ensure that `before-close` validation and lifecycle events always execute.
- **Focus Placement:** Selecting and focusing the first eligible child (e.g. `autofocus`, visible text inputs, selects, textareas, or buttons) upon opening.
- **Body Scroll Lock:** Toggling the `.ashlar-modal-open` class on `<body>` to lock scrolling when a modal is active.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Focus Trapping:** It does not manually trap focus (the native `<dialog>` handles focus trapping automatically when opened via `showModal()`).
> - **Form Submissions & Auto-close:** It does NOT listen to `ashlar-ajax:success` or manage form submit states. Form submission and completion handling belong strictly to **Layer 2 Coordinators** (such as `ui-coordinator` or `data-coordinator`).
> - **Validation Error Inspection:** It does not check form validation classes (`.has-error`, `[data-ashlar-validate-error]`).
> - **DOM Data Population:** It does not populate form fields or display elements directly (handled by `ashlar-fill` / `ui-coordinator`).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Below is a standard template for a simple modal dialog:

```html
<dialog class="ashlar-modal" data-ashlar-modal id="simple-modal">
    <form>
        <header>
            <h3>Modal Title</h3>
            <button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
        </header>
        <main>
            <p>Modal content goes here...</p>
        </main>
        <footer>
            <button type="button" data-ashlar-modal-close>Close</button>
        </footer>
    </form>
</dialog>
```

### Declarative Triggers & New/Edit Mode Switching

Triggers communicate with modals via `data-ashlar-modal-for="modalId"` and optionally transfer `data-ashlar-modal-mode="new|edit"`:

```html
<!-- Trigger: New (opens in "new" mode and resets form) -->
<button type="button"
        data-ashlar-modal-for="user-modal"
        data-ashlar-modal-mode="new"
        data-ashlar-fill-form="user-form">
    Add User
</button>

<!-- Trigger: Edit (opens in "edit" mode and populates form) -->
<button type="button"
        data-ashlar-modal-for="user-modal"
        data-ashlar-modal-mode="edit"
        data-ashlar-fill-form="user-form"
        data-ashlar-fill-id="42"
        data-ashlar-fill-name="Ada Lovelace">
    Edit User
</button>

<!-- Trigger: Edit (Hash Anchor Variant for deep-linkable entity editing) -->
<a href="#user-modal"
   data-ashlar-modal-for="user-modal"
   data-ashlar-modal-mode="edit"
   data-ashlar-fill-form="user-form"
   data-ashlar-fill-id="42"
   data-ashlar-fill-name="Ada Lovelace">
    Edit User
</a>

<!-- Target Modal with conditional headers -->
<dialog class="ashlar-modal" data-ashlar-modal data-ashlar-modal-mode="new" id="user-modal">
    <form id="user-form" data-ashlar-form>
        <header>
            <h3 data-ashlar-fillable>
                <span data-ashlar-modal-when="new">Add User</span>
                <span data-ashlar-modal-when="edit">Edit User — <span data-ashlar-field="name"></span></span>
            </h3>
            <button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
        </header>
        <main>
            <input type="hidden" name="id">
            <label>Name <input type="text" name="name" autofocus></label>
        </main>
        <footer>
            <button type="button" data-ashlar-modal-close>Cancel</button>
            <button type="submit">Save</button>
        </footer>
    </form>
</dialog>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-modal` | `<dialog>` | `"open"` \| `"close"` | Required | Controls the open/closed visibility state of the modal panel. |
| `data-ashlar-modal-for` | Trigger | target modal `id` | Required | Binds a trigger to request opening/closing the targeted modal. |
| `data-ashlar-modal-close` | Children | Presence | - | Requests close of ancestor modal when clicked. |
| `data-ashlar-modal-mode` | `<dialog>` | `"new"` \| `"edit"` | `"new"` | State attribute indicating form mode (toggles `[data-ashlar-modal-when]` descendants). |
| `data-ashlar-modal-when` | Children | `"new"` \| `"edit"` | - | Element is displayed only when its value matches the modal's `data-ashlar-modal-mode`. |

### Programmatic JS API

The initialized instance is exposed on the dialog element via `dom.ashlarModal`.

| Property / Method | Type | Description |
|---|---|---|
| `dom.ashlarModal` | `Object` | The simple component instance attached to the DOM element. |
| `dom.ashlarModal.isOpen` | `Boolean` | True if the modal is currently open. |
| `dom.ashlarModal.open()` | `Function` | Opens the modal by writing `setAttribute('data-ashlar-modal', 'open')`. |
| `dom.ashlarModal.close()` | `Function` | Closes the modal by writing `setAttribute('data-ashlar-modal', 'close')`. |
| `dom.ashlarModal.toggle()` | `Function` | Toggles the modal between open and closed state. |
| `dom.ashlarModal.destroy()` | `Function` | Cleans up events, unlocks body scroll, and destroys the instance. |

### Events API

All events bubble (`bubbles: true`) and contain target details in `event.detail`.

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-modal:request-open` | Listens | No | Command request event sent to open the modal. | `{}` |
| `ashlar-modal:request-close` | Listens | No | Command request event sent to close the modal. | `{}` |
| `ashlar-modal:before-open` | Emits | **Yes** | Dispatched when state changes to `"open"`, before styles or focus are applied. | `{ modalId: String, target: HTMLElement }` |
| `ashlar-modal:open` | Emits | No | Dispatched once modal is natively open, body scroll locked, and initial focus set. | `{ modalId: String, target: HTMLElement }` |
| `ashlar-modal:before-close` | Emits | **Yes** | Dispatched upon request to close; calling `preventDefault()` cancels closing. | `{ modalId: String, target: HTMLElement }` |
| `ashlar-modal:close` | Emits | No | Dispatched after modal closes and body scroll lock is released. | `{ modalId: String, target: HTMLElement }` |

---

## 4. CSS Styling & Behavioral Concept

Styles are defined in `components/modal/modal.scss`, `theme/config/mixins/_modal.scss`, and `theme/components/_modal.scss` (`.ashlar-modal` and `.ashlar-modal > form`).

```scss
[data-ashlar-modal] {
	background: transparent;
	border: none;
	padding: 0;
	margin: 0;
	width: 100%;
	height: 100%;
	max-width: none;
	max-height: none;
	overflow: visible;

	&[data-ashlar-modal="open"] {
		display: flex;
	}
}

body.ashlar-modal-open {
	overflow: hidden;
}

[data-ashlar-modal-when] {
	display: none;
}

[data-ashlar-modal-mode="new"] [data-ashlar-modal-when="new"],
[data-ashlar-modal-mode="edit"] [data-ashlar-modal-when="edit"] {
	display: inline;
}
```

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Semantic Role:** Native `<dialog>` opened via `showModal()` provides implicit `role="dialog"` and modal semantics.
- **Focus Management:** Focus is automatically directed to the child with `autofocus`, or the first visible interactive element.
- **Native Focus Trap:** When opened via `showModal()`, the browser natively traps keyboard focus inside the dialog.
- **Escape Key & Native Close Integration:** Pressing `Escape` triggers native `cancel`. The component intercepts `cancel` to route through `data-ashlar-modal="close"`, ensuring `before-close` validation runs. The component also listens to the native `close` event (triggered by `<form method="dialog">` or `dialog.close()`) to keep `data-ashlar-modal` and body scroll locks synchronized without running cancelable `before-close` after the dialog has already closed.

### Common Pitfalls

> [!CAUTION]
> 1. **Manual Focus Trap Implementation:** Do not write custom focus trap keyboard listeners. Native `<dialog>` handles focus trapping.
> 2. **Form Event Handling inside Modal:** Do not add form submission or AJAX auto-closing logic inside `modal`. Use a Layer 2 Coordinator (`ui-coordinator` or `data-coordinator`).

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Trigger as Trigger / Coordinator
    participant Modal as Modal <dialog data-ashlar-modal>
    participant Browser as Native Dialog Engine

    User->>Trigger: Click trigger button / hash link
    Trigger->>Modal: Dispatch 'ashlar-modal:request-open' or setAttribute('data-ashlar-modal', 'open')
    
    Note over Modal: MutationObserver detects data-ashlar-modal="open"
    Modal->>Modal: Dispatch ashlar-modal:before-open (Cancelable)
    
    alt Open permitted
        Modal->>Browser: Call showModal()
        Note over Browser: Add .ashlar-modal-open to body & activate native focus trap
        Modal->>Modal: Focus first interactive child
        Modal->>Modal: Dispatch ashlar-modal:open
    else Open canceled via preventDefault()
        Modal->>Modal: Revert attribute to "close"
    end

    alt User presses Escape
        User->>Browser: Press Escape
        Browser->>Modal: Native cancel event
        Modal->>Browser: preventDefault()
        Modal->>Modal: setAttribute('data-ashlar-modal', 'close')
    else User submits dialog form or calls dialog.close()
        User->>Browser: Submit form method="dialog"
        Browser->>Modal: Native close event
        Modal->>Modal: setAttribute('data-ashlar-modal', 'close')
    else User clicks [data-ashlar-modal-close]
        User->>Modal: Click close button
        Modal->>Modal: setAttribute('data-ashlar-modal', 'close')
    else Coordinator requests close
        Trigger->>Modal: Dispatch 'ashlar-modal:request-close' or setAttribute('data-ashlar-modal', 'close')
    end

    Note over Modal: MutationObserver detects data-ashlar-modal="close"
    Modal->>Modal: Dispatch ashlar-modal:before-close (Cancelable)

    alt Close permitted
        Modal->>Browser: Call close()
        Note over Browser: Restore focus & remove .ashlar-modal-open
        Modal->>Modal: Dispatch ashlar-modal:close
    else Close canceled via preventDefault()
        Modal->>Modal: Revert attribute to "open"
    end
```

---

## 7. Related Components

- [`ui-coordinator`](./ui-coordinator.md) — Layer 2 Coordinator that handles URL hash addressing, data filling, and AJAX form auto-closing.
- [`ashlar-fill`](./fill.md) — Fills form and display elements from data records.
- [`form`](./form.md) — Manages form submission pipelines.

