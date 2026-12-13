# ui-coordinator

> Applied to a container element (`<main data-ashlar-ui-coordinator>`). It listens for clicks on `a[href^="#"]` hash anchors and window `hashchange` events to synchronize `[data-ashlar-modal]` dialogs with the URL hash, intercepts bubbling `ashlar-ajax:success`/`ashlar-ajax:error` and `ashlar-upload:error` events to dispatch `ashlar-toast:enqueue` notifications from server response envelopes, and clears the modal URL hash and closes active modals upon successful AJAX submit. Button triggers (`data-ashlar-modal-for`) are handled autonomously by `modal`.

A minimal **Layer 2 Coordinator** that mediates URL hash navigation, modal lifecycle, and server toast notifications.

---

## 1. Responsibilities

1. **Hash Navigation & URL Synchronization:** Listens for clicks on `a[href^="#"]` hash anchors and window `hashchange` events, dispatching `ashlar-modal:request-open` to matching dialogs. Listens to `ashlar-modal:close` to clean up the URL hash segment.
2. **AJAX Submit Mediation:** Catches `ashlar-ajax:success` events:
   - Dispatches `ashlar-toast:enqueue` notifications when the server returns `{ message: ... }`.
   - Closes the active modal (if submit originated inside a modal) and cleans URL hash (`hashSet(modal.id, null)`).
3. **Server Error Feedback:** Catches `ashlar-ajax:error` and `ashlar-upload:error`:
   - Dispatches error toasts when the server returns an error message.
   - Keeps modals open on error so form validation messages remain visible.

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
| `ashlar-toast:enqueue` | Emits | `window` | Dispatched with server `{ type, title, message }` from response envelopes. |
| `click` | Listens | `document` | Intercepts `a[href^="#"]` hash navigation links. |
| `hashchange` | Listens | `window` | Synchronizes URL hash and active modals. |
| `ashlar-modal:close` | Listens | `document` | Cleans up modal hash segment when modal closes. |
| `ashlar-ajax:success` | Listens | `document` | Relays server message to toast, cleans modal URL hash, and closes parent modal. |
| `ashlar-ajax:error` | Listens | `document` | Relays server error message to toast while keeping modal open. |
| `ashlar-upload:error` | Listens | `document` | Relays server error message to toast. |
