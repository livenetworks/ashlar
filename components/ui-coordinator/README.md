# ui-coordinator

> Applied to a container element (`<main data-ashlar-ui-coordinator>`). It synchronizes `[data-ashlar-modal]` dialogs with the URL hash across boot-gated initial page load, dynamically mounted modal elements, `a[href^="#"]` anchor clicks, window `hashchange`, and `ashlar-router:navigated` route swaps; intercepts bubbling `ashlar-ajax:success`/`ashlar-ajax:error` and `ashlar-upload:error` events to dispatch `ashlar-toast:enqueue` notifications from server response envelopes; and clears the modal URL hash and closes active modals upon successful AJAX submit. Button triggers (`data-ashlar-modal-for`) are handled autonomously by `modal`.

A minimal **Layer 2 Coordinator** that mediates URL hash navigation, modal lifecycle, and server toast notifications.

---

## 1. Responsibilities

1. **Hash Navigation & URL Synchronization:** Synchronizes `location.hash` with `[data-ashlar-modal]` dialogs on boot (after `include` templates finish loading), on dynamically mounted modal elements, on `a[href^="#"]` clicks, on `hashchange`, and on `ashlar-router:navigated`, dispatching `ashlar-modal:request-open` to matching closed dialogs. Listens to `ashlar-modal:close` to clean up the URL hash segment.
2. **AJAX Submit Mediation:** Catches `ashlar-ajax:success` events:
   - Dispatches `ashlar-toast:enqueue` notifications when the server returns `{ message: ... }`.
   - Closes the active modal (if submit originated inside a modal) and cleans URL hash (`hashSet(modal.id, null)`).
3. **Server Error Feedback:** Catches `ashlar-ajax:error` and `ashlar-upload:error`:
   - Dispatches error toasts when the server returns an error message.
   - Keeps modals open on error so form validation messages remain visible.
4. **Transient Overlay & Mobile Drawer Dismissal:**
   - On non-hydration `ashlar-router:navigated` (`!e.detail.isHydration`), dispatches `ashlar-dropdown:request-close` and `ashlar-popover:request-close` (`bubbles: false`) to open keep-region overlays, and on `__primary__` navigations below `768px` (`max-width: 767.98px`) dispatches `ashlar-toggle:request-close` (`bubbles: false`) to open mobile app-shell drawers.
   - On `ashlar-modal:open`, dispatches `ashlar-dropdown:request-close` and `ashlar-popover:request-close` to open overlays outside the opening modal (`e.target`).

---

## 2. HTML Markup

```html
<main data-ashlar-ui-coordinator>
    <!-- Triggers (button opens autonomously; hash anchor deep-links) -->
    <button type="button" data-ashlar-modal-for="user-modal">New User</button>
    <a href="#user-modal">Open User Modal</a>

    <!-- Modal Dialog -->
    <dialog class="modal" data-ashlar-modal id="user-modal">
        <form action="/api/users" method="POST" data-ashlar-ajax id="user-form">
            <input type="text" name="name" required />
            <button type="submit">Save</button>
            <button type="button" data-ashlar-modal-close>Cancel</button>
        </form>
    </dialog>
</main>
```

---

## 3. Declarative Attributes

| Attribute | Element | Description |
|:---|:---|:---|
| `data-ashlar-ui-coordinator` | Container | Activates UI coordination for hash-routing, modal closing on AJAX success, and server toast dispatching. |

---

## 4. DOM Events

| Event | Direction | Target | Description |
|:---|:---|:---|:---|
| `ashlar-modal:request-open` | Emits | `<dialog>` | Requests panel opening on target `modal` from URL hash routes. |
| `ashlar-modal:request-close` | Emits | `<dialog>` | Requests panel closing on target `modal` upon AJAX success. |
| `ashlar-dropdown:request-close` | Emits | `[data-ashlar-dropdown]` | Sent (`bubbles: false`) to open dropdowns outside the opening modal on `ashlar-modal:open`, or on non-hydration `ashlar-router:navigated`. |
| `ashlar-popover:request-close` | Emits | `[data-ashlar-popover="open"]` | Sent (`bubbles: false`) to open popovers outside the opening modal on `ashlar-modal:open`, or on non-hydration `ashlar-router:navigated`. |
| `ashlar-toggle:request-close` | Emits | `.app-sidebar` / `aside[id]` | Sent (`bubbles: false`) to open mobile app-shell drawers (`max-width: 767.98px`) on non-hydration primary `ashlar-router:navigated`. |
| `ashlar-toast:enqueue` | Emits | `window` | Dispatched with server `{ type, title, message }` from response envelopes. |
| `click` | Listens | `document` | Intercepts `a[href^="#"]` hash navigation links. |
| `hashchange` | Listens | `window` | Synchronizes URL hash and active modals. |
| `ashlar-router:navigated` | Listens | `document` | Re-synchronizes URL hash modals and, when `!isHydration`, closes open transient overlays (and mobile drawers on `__primary__`). |
| `ashlar-modal:open` | Listens | `document` | Closes open dropdowns and popovers outside the opening modal. |
| `ashlar-modal:close` | Listens | `document` | Cleans up modal hash segment when modal closes. |
| `ashlar-ajax:success` | Listens | `document` | Relays server message to toast, cleans modal URL hash, and closes parent modal. |
| `ashlar-ajax:error` | Listens | `document` | Relays server error message to toast while keeping modal open. |
| `ashlar-upload:error` | Listens | `document` | Relays server error message to toast. |
