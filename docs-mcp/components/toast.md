---
name: toast
classification: simple
status: stable
domain: frontend
summary: A viewport notification service that renders non-blocking status toasts via global CustomEvent bus and HTML template hydration.
source: components/toast/src/toast.js
tags: [toast, notification, messaging, viewports]
---

# 🔔 toast

> **Classification:** 🟢 Simple component / Viewport Service (Layer 1 - UI Messaging)  
> Applied to a `<ul data-ashlar-toast>` live region. It listens on `window` for `ashlar-toast:enqueue` CustomEvents:
> on event, it clones the toast template, appends the `<li>` to the container, and starts a `setTimeout` auto-dismiss timer.
> On timeout or dismiss button click, it adds a `.closing` CSS class and calls `container.removeChild(li)` upon animation completion.

---

## 1. Core Behavior & Responsibility

The `toast` component provides a global non-blocking toast notification service driven by a window-level CustomEvent bus (`window.addEventListener`). It is located in [`components/toast/src/toast.js`](../../components/toast/src/toast.js).

*   **Declarative Templating:** Toast cards are rendered declaratively from an HTML template (`<template data-ashlar-template="ashlar-toast-item">`) using `cloneTemplateScoped` and `fill` from [`core`](../../components/core/index.js).
*   **SSR / Hydration:** Supports auto-hydrating pre-rendered server-side `<li>` elements existing inside the toast container on initial load.
*   **Queue Eviction (FIFO):** Automatically caps the maximum number of visible notifications (`data-ashlar-toast-max="5"`), evicting the oldest card when the queue threshold is exceeded.
*   **Automatic Timeout & Manual Dismissal:** Manages auto-dismiss timers (`data-ashlar-toast-timeout="6000"`) and binds click handlers to `[data-ashlar-toast-close]` buttons.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT perform remote AJAX fetches:** Does not poll or fetch backend messaging APIs.
> - **Does NOT contain hardcoded UI text:** All title and message content is supplied dynamically via events.
> - **Does NOT render interactive confirmation dialogs:** Use [`confirm`](./confirm.md) or [`modal`](./modal.md) for user confirmations.
> - **Does NOT decide when toasts trigger:** UI events are dispatched by coordinators or form handlers.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Container

Placed at the end of the main layout body:

```html
<ul data-ashlar-toast data-ashlar-toast-timeout="6000" data-ashlar-toast-max="5"></ul>
```

### Base HTML Template (`ashlar-toast-item`)

```html
<template data-ashlar-template="ashlar-toast-item">
    <li data-ashlar-toast-item data-ashlar-attr="class:type">
        <div class="icon">
            <ul>
                <li data-ashlar-toast-when="success"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-circle-check"></use></svg></li>
                <li data-ashlar-toast-when="error"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-circle-x"></use></svg></li>
                <li data-ashlar-toast-when="warn"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-alert-triangle"></use></svg></li>
                <li data-ashlar-toast-when="info"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-info-circle"></use></svg></li>
            </ul>
        </div>
        <section class="content">
            <header>
                <strong class="title" data-ashlar-field="title"></strong>
                <button type="button" data-ashlar-toast-close aria-label="Close">
                    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
                </button>
            </header>
            <main class="body" data-ashlar-field="message"></main>
        </section>
    </li>
</template>
```

### Variant 1: Enqueueing Notifications via Event Bus

```html
<script>
window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
    detail: {
        type: 'success', // success | error | warn | info
        title: 'Operation Successful',
        message: 'Your changes have been saved.'
    }
}));
</script>
```

### Variant 2: Validation Error Lists

```html
<script>
window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
    detail: {
        type: 'error',
        title: 'Validation Error',
        message: ['Username is required.', 'Email address is invalid.']
    }
}));
</script>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-toast` | Container (`ul`) | Identifier | — | Marks element as a toast container host. |
| `data-ashlar-toast-timeout` | Container / Event | `Number (ms)` | `6000` | Display duration before auto-dismissal. `0` disables timeout. |
| `data-ashlar-toast-max` | Container (`ul`) | `Number` | `5` | Maximum active cards in stack before FIFO eviction. |
| `data-ashlar-toast-item` | Card (`li`) | Identifier | — | Identifies individual toast cards for hydration/removal. |
| `data-ashlar-toast-close` | Button | Identifier | — | Identifies manual close triggers inside card headers. |

### Programmatic JS API

The initialized container instance is exposed on the host element via `dom.ashlarToast`.

| Property / Method | Type | Description |
|---|---|---|
| `dom.ashlarToast` | `Object` | The toast container service instance attached to the DOM element. |
| `dom.ashlarToast.enqueue(opts)` | `Function` | Programmatically constructs and appends a toast item to this container. |
| `dom.ashlarToast.clear()` | `Function` | Dismisses all active toast notifications inside this container. |
| `dom.ashlarToast.destroy()` | `Function` | Dismisses active cards, demotes top-layer, and destroys instance. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|:---:|:---:|---|---|
| `ashlar-toast:enqueue` | Listens | No | Dispatches a request to construct and append a new toast notification. | `{ type, title, message, data, timeout, container }` |
| `ashlar-toast:clear` | Listens | No | Clears all active toast notifications (optionally filtered by container). | `{ container }` |

---

## 4. CSS Styling & Behavioral Concept

Visual layer implementation using SCSS mixins:

```scss
[data-ashlar-toast] {
    @include toast-container; // Fixed bottom-right positioning, pointer-events: none, popover reset

    > li {
        @include toast-item; // pointer-events: auto, flex layout

        &.ashlar-enter { @include toast-item-enter; } // Initial slide/fade in
        &.ashlar-out   { @include toast-item-out; }   // Dismissal fade out (200ms)
    }
}
```

*   **`@mixin toast-container`** ([`theme/config/mixins/_toast.scss`](../../theme/config/mixins/_toast.scss)): Positions container at viewport bottom-right with `pointer-events: none` to pass clicks through to page content. It resets Popover API default styling (`border: none`, `background: transparent`) and ensures `&:popover-open` maintains `display: flex`.
*   **Top-Layer Promotion (Popover API):** When active toasts exist, the container is automatically promoted to the browser's **Top Layer** using `popover="manual"` and `showPopover()`. This guarantees toast notifications render **above native `<dialog>` modal backdrops** (`::backdrop`) and other top-layer surfaces. When all toasts dismiss, the container is demoted (`hidePopover()`).
*   **Two-Phase Animation:** On mount, cards receive `.ashlar-enter` (removed next frame via `requestAnimationFrame`). On dismissal, cards receive `.ashlar-out` for 200ms before `removeChild()` is called.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Semantics

- **Message element:** The message element is addressed by `data-ashlar-field="message"`; array and error-map messages render as a list inside it.
- **Notification Region:** Container MUST specify `aria-live="polite"` and `aria-atomic="false"` for screen readers to announce new messages without interrupting user flow.
- **Close Action:** Close buttons require explicit `aria-label="Close"`.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Invoking Internal Instance Methods Directly:** Calling `container.ashlarToast._append()` manually breaks encapsulation. Always emit `ashlar-toast:enqueue`.
> 2. **Passing Raw HTML Strings to Message:** Message strings pass through `textContent` and `fill()` to prevent XSS. For structured lists, pass array values.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as App / Coordinator
    participant Win as window (Event Bus)
    participant Engine as toast Engine
    participant DOM as Toast Container ([data-ashlar-toast])

    User->>Win: dispatchEvent('ashlar-toast:enqueue', detail)
    Win->>Engine: _onEnqueue(e)
    Engine->>Engine: Resolve container & clone template via fill()
    Engine->>DOM: appendChild(li) with .ashlar-enter
    Note over DOM: Remove .ashlar-enter on next frame

    alt Manual Close
        User->>DOM: Click [data-ashlar-toast-close]
        DOM->>Engine: _dismiss(li)
    else Timeout Dismissal
        Engine->>Engine: Wait timeout (6000ms)
        Engine->>DOM: _dismiss(li)
    end

    Engine->>DOM: Add .ashlar-out (200ms transition)
    Engine->>DOM: removeChild(li)
```

---

## 7. Related Components

- [`confirm.md`](./confirm.md) — Two-click in-place confirmation trigger.
- [`modal.md`](./modal.md) — Modal dialogs for complex/high-impact operations.
