---
name: ui-coordinator
classification: coordinator
status: stable
domain: frontend
summary: A Layer 2 Coordinator that mediates URL hash navigation, modal lifecycle, and server toast notifications.
source: components/ui-coordinator/src/ui-coordinator.js
tags: [ui, coordinator, modal, ajax, upload, toast, hash-navigation]
---

# 🎼 ui-coordinator

> **Classification:** 🟡 Coordinator (Layer 2 - General UI Hub & Mediator)  
> Applied to a container element (`<main data-ashlar-ui-coordinator>`). It synchronizes `[data-ashlar-modal]` dialogs with the URL hash across boot-gated initial page load, dynamically mounted modal elements, `a[href^="#"]` anchor clicks, window `hashchange`, and `ashlar-router:navigated` route swaps; intercepts bubbling `ashlar-ajax:success`/`ashlar-ajax:error` and `ashlar-upload:error` events to dispatch `ashlar-toast:enqueue` notifications from server response envelopes; and clears the modal URL hash and closes active modals upon successful AJAX submit. Button triggers (`data-ashlar-modal-for`) are handled autonomously by `modal`.

---

## 1. Core Behavior & Responsibility

The `ui-coordinator` component is a **Layer 2 Coordinator (Mediator)** responsible for orchestrating the common UI lifecycle across URL hash navigation, modals ([`modal`](./modal.md)), AJAX requests ([`ajax`](./ajax.md)), uploads ([`upload`](./upload.md)), and toast notifications ([`toast`](./toast.md)).

The JavaScript source is located at [ui-coordinator.js](../../components/ui-coordinator/src/ui-coordinator.js).

Key responsibilities include:
* **Hash Navigation & URL Synchronization:** Synchronizing `location.hash` with `[data-ashlar-modal]` dialogs on boot (after any [`include`](./include.md) templates finish loading), when modal elements are dynamically mounted into the DOM, on hash anchor clicks (`<a href="#modalId">`), on window `hashchange`, and after SPA route transitions (`ashlar-router:navigated`), dispatching `ashlar-modal:request-open` to matching closed dialogs. Button triggers (`[data-ashlar-modal-for]`) are owned and opened autonomously by `modal`.
* **AJAX Submit Mediation:** Listening to bubbling `ashlar-ajax:success`:
  - Dispatches `ashlar-toast:enqueue` when the server response contains `{ message: ... }`.
  - Automatically closes the parent modal (if the submit was inside a modal) and cleans the URL hash (`hashSet(modal.id, null)` so it does not reopen on reload).
* **Server Error Feedback:** Listening to `ashlar-ajax:error` and `ashlar-upload:error`:
  - Dispatches error toast notifications when the server returns an error message.
  - Keeps modal panels open on AJAX error so inline form validation errors remain visible.
* **Transient Overlay & Mobile Drawer Dismissal:**
  - On non-hydration `ashlar-router:navigated` (`!e.detail.isHydration`), dispatches `ashlar-dropdown:request-close` and `ashlar-popover:request-close` (`bubbles: false`) to any open keep-region overlays outside the swapped outlet, and on primary-region navigations (`e.detail.region === '__primary__'`) below `768px` (`max-width: 767.98px`) dispatches `ashlar-toggle:request-close` (`bubbles: false`) to open mobile app-shell drawers (`.app-sidebar` or `aside[id]` with a drawer scrim/close trigger).
  - On `ashlar-modal:open`, dispatches `ashlar-dropdown:request-close` and `ashlar-popover:request-close` to open overlays outside the opening modal (`e.target`) while leaving dropdowns/popovers inside the modal untouched.

> [!IMPORTANT]
> **What the coordinator does NOT do (Orthogonality Doctrine):**
> - **Does NOT inspect or manage form validation state:** Form validation is strictly encapsulated between `<form>` and child [`validate`](./validate.md) primitives.
> - **Does NOT own modal button triggers:** `data-ashlar-modal-for` triggers are handled autonomously by `modal` itself.
> - **Does NOT invent synthetic client messages:** Toast messages are driven directly by server responses (`data.message`).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup: Modals + AJAX Form + Toast Coordination

```html
<main data-ashlar-ui-coordinator>
    <!-- Triggers -->
    <button type="button" data-ashlar-modal-for="user-modal">New User</button>
    <a href="#user-modal">Open User Modal</a>

    <!-- Target Modal Overlay -->
    <dialog class="ashlar-modal" data-ashlar-modal id="user-modal">
        <form id="user-form" action="/api/users" method="POST" data-ashlar-ajax>
            <header>
                <h3>User Details</h3>
                <button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
            </header>
            <main>
                <label>Name: <input name="name" type="text" required /></label>
            </main>
            <footer>
                <button type="button" data-ashlar-modal-close>Cancel</button>
                <button type="submit">Save</button>
            </footer>
        </form>
    </dialog>
</main>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-ui-coordinator` | Container | *marker* | — | Activates UI coordination for hash-routing, modal closing on AJAX success, and server toast dispatching. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-modal:request-open` | Emits | `<dialog>` | Sent to target `modal` from hash routes to request panel opening. | `{}` |
| `ashlar-modal:request-close` | Emits | `<dialog>` | Sent to target `modal` upon AJAX success to request panel closing. | `{}` |
| `ashlar-dropdown:request-close` | Emits | `[data-ashlar-dropdown]` | Sent (`bubbles: false`) to open dropdowns outside the opening modal on `ashlar-modal:open`, or to open keep-region dropdowns on non-hydration `ashlar-router:navigated`. | — |
| `ashlar-popover:request-close` | Emits | `[data-ashlar-popover="open"]` | Sent (`bubbles: false`) to open popovers outside the opening modal on `ashlar-modal:open`, or to open keep-region popovers on non-hydration `ashlar-router:navigated`. | — |
| `ashlar-toggle:request-close` | Emits | `.app-sidebar` / `aside[id]` | Sent (`bubbles: false`) to open mobile app-shell drawers (`max-width: 767.98px`) on non-hydration primary `ashlar-router:navigated`. | — |
| `ashlar-toast:enqueue` | Emits | `window` | Dispatched with server `{ type, title, message }` from response envelopes. | `{ type, title, message }` |
| `click` | Listens | `document` | Intercepts `<a href^="#">` hash navigation anchors. | Native `MouseEvent` |
| `hashchange` | Listens | `window` | Synchronizes active modal state with URL hash. | Native `HashChangeEvent` |
| `ashlar-router:navigated` | Listens | `document` | Re-synchronizes active modal state with URL hash and, when `!isHydration`, closes open transient overlays (and mobile drawers on `__primary__`). | `{ path, fullPath, base, params, query, route, target, region, isHydration }` |
| `ashlar-modal:open` | Listens | `document` | Closes open dropdowns and popovers outside the opening modal. | `{ target }` |
| `ashlar-modal:close` | Listens | `document` | Cleans up modal hash segment when modal closes. | `{ modalId, target }` |
| `ashlar-ajax:success` | Listens | `document` | Relays server `message` as toast, cleans modal URL hash, and auto-closes parent modal. | `{ method, url, data }` |
| `ashlar-ajax:error` | Listens | `document` | Relays server error `message` to toast while keeping modal open. | `{ method, url, status, data, error }` |
| `ashlar-upload:error` | Listens | `document` | Relays server error `message` to toast. | `{ file, message, status, error }` |

---

## 4. CSS Styling & Behavioral Concept

The coordinator itself is headless and handles orchestration logic without injecting styles. Visual styles are provided by child primitives:
* Modal backdrops and dialog frames: handled by [`.ashlar-modal`](./modal.md).
* Submit loading spinners: handled by [`.ashlar-ajax--loading`](./ajax.md).
* Toast animations: handled by [`.ashlar-toast`](./toast.md).
* Upload indicators: handled by [`.ashlar-upload`](./upload.md) and [`progress`](./progress.md).

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Focus Management
* Modal dialogs must use semantic `<dialog>` elements or `role="dialog"` with `aria-modal="true"`.
* When an open trigger is clicked, focus is automatically transferred to the opened modal dialog and restored upon closing.

### Common Pitfalls
> [!CAUTION]
> 1. **Do not nest conflicting submit handlers:** Forms using `data-ashlar-data-coordinator-scope` belong to [`data-coordinator`](./data-coordinator.md) and will bypass standard `ui-coordinator` AJAX flows.
> 2. **Ensure unique modal IDs:** Deep-link hash navigation (`#modalId`) requires each modal to carry a unique `id` attribute.

---

## 6. Sequence & Lifecycle Flow

```mermaid
sequenceDiagram
    participant User
    participant Trigger as Trigger [data-ashlar-modal-for]
    participant Modal as Dialog [data-ashlar-modal]
    participant Coord as ui-coordinator
    participant Ajax as Form [data-ashlar-ajax]
    participant Toast as toast

    User->>Trigger: Click Trigger
    Trigger->>Modal: Sets data-ashlar-modal="open" (Autonomous)
    Modal-->>User: Display dialog overlay
    User->>Ajax: Submit Form
    Ajax->>Coord: ashlar-ajax:success { data: { message } }
    Coord->>Toast: Dispatch ashlar-toast:enqueue
    Coord->>Modal: Dispatch ashlar-modal:request-close (hash cleared from URL)
    Modal-->>User: Hide dialog overlay
```

---

## 7. Related Components & Coordinators

* [`modal`](./modal.md) — Layer 1 modal overlay primitive.
* [`ajax`](./ajax.md) — Layer 1 progressive enhancement AJAX transport engine.
* [`upload`](./upload.md) — Layer 1 file upload component.
* [`form`](./form.md) — Form state and field reset component.
* [`toast`](./toast.md) — Toast notification display container.
* [`router`](./router.md) — Client-side SPA router emitting `ashlar-router:navigated` on view swaps.
* [`include`](./include.md) — Boot-gated external HTML template loader.
