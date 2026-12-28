---
name: confirm
classification: simple
status: stable
domain: frontend
summary: A two-click interaction gate primitive for protecting destructive actions in-place.
source: components/confirm/src/confirm.js
tags: [interactions, confirmation, validation]
---

# 🛡️ confirm

> **Classification:** 🟢 Simple component / Interaction Gate Primitive  
> Applied directly to `<button data-ashlar-confirm>` or `<a data-ashlar-confirm>`. On the first `click`, it calls
> `e.preventDefault()`, sets `data-ashlar-confirm-state="confirming"`, unhides `[data-ashlar-confirm-active]` (or swaps text),
> and starts a `setTimeout`. A second `click` before timeout lets the native event proceed; if the timer fires first,
> it clears the attribute and restores the original DOM content.

---

## 1. Core Behavior & Responsibility

- Intercepts the first user click on protected buttons/links to present an in-place confirmation message.
- Morphs button contents during confirmation (swaps `hidden` on child states, updates text, or swaps the icon to a check).
- Automatically resets back to the idle state if the timeout (default: 3s) expires without a second click.
- Steps out of the way of the default action on the second click, letting the native `click` or `submit` event proceed.
- Stops the first (arming) click at the button: neither the button's own later listeners nor any ancestor receives it.
- Lets the second (confirmed) click bubble, on purpose. Delegated handlers on an ancestor, such as `ashlar-table` row actions (`data-ashlar-table-row-action`), depend on it. Do not add `stopPropagation()` to the second click.
- Located in [`components/confirm/src/confirm.js`](../../components/confirm/src/confirm.js).

> [!NOTE]
> **Micro-Component Doctrine & Template Exception:**
> As an in-place behavioral gate / micro-component, `confirm` is exempt from the `<template>` cloning doctrine to avoid over-engineering. For full HTML-first declarative purity, use **Two-Element Mode** (`data-ashlar-confirm-idle` / `data-ashlar-confirm-active`). The hardcoded `'Confirm?'` fallback in JS is strictly a developer failsafe of last resort.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT define custom accept events** — the developer attaches standard click/submit handlers to the element to perform actions.
> - **Does NOT prevent double-clicks during async requests** — once the native click is released, protection resets. Handlers must handle request locking (e.g. `button.disabled = true`).

---

## 2. Minimal HTML Markup & Usage Variants

### Variant 1: HTML-First (Two-Element Mode — Recommended)

Recommended for complex button layouts (with icons, badges, or rich HTML). Isolates idle and active states in pure markup with zero string replacement in JS.

#### HTML Markup
```html
<button type="button" 
        class="btn btn-danger" 
        data-ashlar-confirm 
        data-ashlar-confirm-timeout="4">
    <span data-ashlar-confirm-idle>
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-trash"></use></svg>
        Delete Item (<span data-ashlar-table-select-count>3</span>)
    </span>
    <span data-ashlar-confirm-active hidden>
        Are you sure?
    </span>
</button>
```

### Variant 2: Shorthand Declarative Attribute Mode

Ideal for simple text buttons where the prompt is passed cleanly via the attribute string.

#### HTML Markup
```html
<form action="/account/delete" method="POST">
    <button type="submit" 
            class="btn btn-danger" 
            data-ashlar-confirm="Are you sure you want to delete your profile?">
        Delete Profile
    </button>
</form>
```

### Variant 3: Icon-Only Button

For compact layouts and table rows. Replaces the SVG icon path with `#ashlar-icon-check` and swaps `aria-label` to the prompt, backed by a transient `role="alert"` announcer. No bubble is rendered — `confirm` does not do tooltips. Compose [`tooltip`](./tooltip.md) if the button needs one.

#### HTML Markup
```html
<button type="button" 
        aria-label="Delete Item" 
        data-ashlar-confirm="Confirm deletion?">
    <svg class="ashlar-icon" aria-hidden="true">
        <use href="#ashlar-icon-trash"></use>
    </svg>
</button>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-confirm` | Trigger | `String` | — | Initializes the component. Contains the confirmation text. Left empty for Two-Element Mode. |
| `data-ashlar-confirm-timeout` | Trigger | `Number` | `3` | Time in seconds before returning to the idle state. |
| `data-ashlar-confirm-state` | Trigger | `"confirming"` (enum) | — | Added dynamically as `"confirming"` while waiting for confirmation. Used for CSS styling. |
| `data-ashlar-confirm-announcer` | injected `<span>` | Marker (auto) | — | Marks the transient `role="alert"` node appended in icon-only mode. |
| `data-ashlar-confirm-idle` | Child | Element | — | Target visible in the idle state. |
| `data-ashlar-confirm-active` | Child | Element | — | Target visible in the active confirming state. |

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarConfirm.confirming` | *Property* | `Boolean` | Live read-only getter over data-ashlar-confirm-state. Assigning to it throws. |
| `element.ashlarConfirm.destroy` | `()` | `void` | Restores original markup and cleans up listeners. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-confirm:waiting` | Emits | No | Dispatched upon the first click when confirming begins. | `{ target: HTMLElement }` |

---

## 4. CSS Styling & Behavioral Concept

`confirm` ships almost no styling of its own. Two co-located rules in
`components/confirm/confirm.scss` are functional rather than decorative, and reach the
page through `ashlar-core.css`:

```scss
[data-ashlar-confirm] [hidden]  { display: none; }   /* §4 hiding contract */
[data-ashlar-confirm-announcer] { /* visually hidden */ }
```

The only themed rule rebinds the accent token while the button is armed:

```scss
/* theme/components/_confirm.scss */
[data-ashlar-confirm-state="confirming"] {
    --color-primary: var(--color-error);
}
```

`theme/base/_global.scss` documents this token rebind as the way to express a colour
variant, so a button carrying `@mixin btn` turns red while armed. A bare, unstyled
`<button>` has no variant to recolour and shows no colour change; its armed signal is the
icon swap.

`confirm` renders no tooltip, bubble or overlay of any kind. Use
[`tooltip`](./tooltip.md) when a button needs one.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Dynamic `aria-label`:** In icon-only mode, the `aria-label` is dynamically updated to the confirmation message and restored upon reset.
- **Dynamic Announcer (`role="alert"`):** In icon-only mode a transient `<span data-ashlar-confirm-announcer role="alert">` is appended to the button carrying the prompt text, and removed on reset. The button is deliberately not also made a live region in this mode — a nested live region double-announces.
- **Focus Preservation:** Focus is kept on the button itself so the user can hit `Space` or `Enter` to confirm.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Strict UX Limitation:** `confirm` is strictly designed for **single-element, low-impact actions** (e.g. deleting a single table row, archiving one entry). Using `confirm` for bulk actions or high-impact destructive operations is strictly forbidden. In those scenarios, a confirmation modal ([`modal`](./modal.md)) MUST be used.
> 2. **Double-Submit Prevention:** Ensure your handler disables the button after the second click to prevent duplicate form submissions during slow network fetches.
> 3. **Clickable Ancestors:** A card or row with its own `click` listener also receives the confirmed click. Skip clicks that start on a control: `if (e.target.closest('a, button, input, select, textarea')) return;`. [`link`](./link.md) and [`ashlar-table`](./table.md) already do.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Button as Button [data-ashlar-confirm]
    participant JS as confirm JS
    participant DOM as DOM / Browser (Native Click)

    User->>Button: First click (Click)
    Button->>JS: Intercept click event
    JS->>JS: Prevent default & stop propagation
    JS->>Button: Set data-ashlar-confirm-state="confirming"
    JS->>Button: Morph content (text, child states, or check icon)
    JS->>JS: Emit Event: ashlar-confirm:waiting
    JS->>JS: Start auto-revert timeout
    
    alt Second click within timeout window
        User->>Button: Second click (Click)
        Button->>JS: Intercept second click
        JS->>DOM: Release native click event (bubbles to ancestors)
        DOM->>DOM: Trigger native submit / click action
        JS->>Button: Reset to idle (restore text/icon)
    else Timeout expires
        JS->>Button: Reset to idle (restore text/icon)
    end
```

---

## 7. Related Components

- [`modal.md`](./modal.md) — Used for bulk actions and high-risk confirmations.
- [`table.md`](./table.md) — Displays lists where individual rows can be protected via `confirm`.
- [`toast.md`](./toast.md) — Used to display completion status messages.
