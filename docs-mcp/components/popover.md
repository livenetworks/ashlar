---
name: popover
classification: simple
status: stable
domain: frontend
summary: A lightweight popover overlay component that leverages the native Popover API for top-layer promotion and placement positioning.
source: components/popover/src/popover.js
tags: [popover, overlay, positioning, simple-component]
---

# 💬 popover

> **Classification:** 🟢 Simple Component  
> Applied to a container via `data-ashlar-popover id="..."`, paired with a `<button data-ashlar-popover-for="...">`.
> On trigger `click`, it sets `popover="manual"` on the container, calls `showPopover()`, sets inline `top`/`left` coordinates, and writes `data-ashlar-popover="open"`.
> On outside `click` or `Escape`, it calls `hidePopover()` and writes `data-ashlar-popover="closed"`.

---

## 1. Core Behavior & Responsibility

The `popover` component is a lightweight floating UI container meant for showing rich contextual content (such as user profile menus, quick forms, filters, or detail cards) positioned relative to a trigger element.

The JavaScript source is located at [popover.js](../../components/popover/src/popover.js).

Key responsibilities include:
- **Top-Layer Promotion:** Automatically setting `popover="manual"` on initialization and calling `showPopover()` / `hidePopover()` to natively display the panel on the browser's top layer. This completely bypasses parent overflow clipping and z-index contexts.
- **Dynamic Positioning:** Computing exact absolute viewport coordinates relative to the trigger using `computePlacement` and `measureHidden`, aligning the popover appropriately with support for auto-flip (reversing directions when edge collisions occur).
- **LIFO ESC Management:** Shares a unified Last-In-First-Out (LIFO) floating overlay stack (`core/floating-stack.js`) with `dropdown` so pressing `Escape` respects inner `e.preventDefault()`, `e.isComposing`, and any `dialog:modal` opened above the overlay, dismisses only the top-most active overlay sequentially, and cascades close innermost-first to descendant overlays (both DOM-nested and sibling trigger-nested).
- **Initial Focus:** Focusing the first visible interactive input/button inside the popover on open, falling back to the popover panel itself.
- **Outside Click Dismissal & Native Toggle Sync:** Listening for document clicks outside the popover and trigger elements to automatically close the active popover. Additionally, listens for the browser's native `toggle` event (`e.newState === 'closed'`) to instantly synchronize internal state and DOM attributes if dismissed directly by the browser's Popover API.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Focus Trapping:** It does not trap focus inside the panel (pressing `Tab` lets the user navigate outside the popover to sequential page controls; use [`modal`](./modal.md) if a focus trap is needed).
> - **DOM Teleportation:** It does not move the element in the DOM tree (it remains in its authored position since the browser's Popover API natively elevates it).
> - **Business Logic:** It is completely decoupled from forms or data filtering operations (handled by inner components).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Below is a standard template for a profile menu popover:

```html
<!-- Trigger Button -->
<button type="button" class="btn" data-ashlar-popover-for="profile-popover" aria-label="Profile">
    <span>Admin Profile</span>
</button>

<!-- Popover Container (Positioned below the trigger by default) -->
<div data-ashlar-popover id="profile-popover">
    <p>Logged in as <strong>admin@livenetworks.com</strong></p>
    <hr />
    <nav>
        <ul>
            <li><a href="/settings">Settings</a></li>
            <li><a href="/logout">Log Out</a></li>
        </ul>
    </nav>
</div>
```

### Variant 1: Preferred Placement & Auto-Flip

Use `data-ashlar-popover-position` to define the preferred placement. If there is insufficient viewport space, the engine automatically flips it to the opposite side and writes the final side to `data-ashlar-popover-placement`:

```html
<!-- Trigger Button -->
<button type="button" class="btn" data-ashlar-popover-for="action-popover">
    Actions
</button>

<!-- Popover with right preferred position -->
<div data-ashlar-popover id="action-popover" data-ashlar-popover-position="right">
    <ul>
        <li><button type="button">Copy Link</button></li>
        <li><button type="button">Share</button></li>
        <li><button type="button">Delete</button></li>
    </ul>
</div>
```

### Variant 2: Nested Popovers (LIFO Stack)

Opening a popover from within another popover is supported. The ESC key dismisses them sequentially from top to bottom:

```html
<button class="btn" data-ashlar-popover-for="popover-a">Open A</button>

<!-- First Popover -->
<div data-ashlar-popover id="popover-a">
    <p>Popover A content.</p>
    <button class="btn" data-ashlar-popover-for="popover-b">Open B</button>
</div>

<!-- Nested Popover -->
<div data-ashlar-popover id="popover-b">
    <p>Popover B content. Press ESC to close me first.</p>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-popover` | Container | `"open"` \| `"closed"` | Required | Controls the open/closed visibility state. |
| `popover` | Container | `"manual"` | Added by JS | Configures the element as a manual popover for native top-layer rendering. |
| `data-ashlar-popover-for` | Trigger | target popover `id` | Required | Binds a trigger element to toggle the popover on click. |
| `data-ashlar-popover-position`| Container | Position String | `"bottom"` | Preferred placement (e.g. `top`, `bottom`, `left`, `right` and alignments `-start`, `-end`). |
| `data-ashlar-popover-placement`| Container | Value | Added by JS | Viewport-clamped side that won after placement calculation. |
| `data-ashlar-floating-stacked`| Container | Presence | Added by JS | Runtime marker applied to floating overlays stacked above the first open overlay to suppress duplicate top-layer `::backdrop` scrims. |

### Programmatic JS API

The initialized instance is exposed on the container element via `dom.ashlarPopover`.

| Property / Method | Type | Description |
|---|---|---|
| `dom.ashlarPopover` | `Object` | The simple component instance. |
| `dom.ashlarPopover.isOpen` | `Boolean` | True if the popover is open. |
| `dom.ashlarPopover.trigger` | `HTMLElement?` | The trigger element that opened this instance. |
| `dom.ashlarPopover.open(trigger)` | `Function` | Opens the popover using the specified trigger element. |
| `dom.ashlarPopover.close()` | `Function` | Closes the popover. |
| `dom.ashlarPopover.toggle(trigger)`| `Function` | Toggles the popover open or closed. |
| `dom.ashlarPopover.destroy()` | `Function` | Cleans up events, hides the popover, and destroys the instance. |

### Events API

All events bubble up (`bubbles: true`).

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-popover:request-open` | Listens | No | Command request event sent to open the popover, anchored to `trigger` when given. | `{ trigger?: HTMLElement }` |
| `ashlar-popover:request-close` | Listens | No | Command request event sent to close the popover. | `{}` |
| `ashlar-popover:request-toggle` | Listens | No | Command request event sent to flip the popover between open and closed. | `{ trigger?: HTMLElement }` |
| `ashlar-popover:before-open` | Emits | **Yes** | Fires after attribute changes to `"open"`, before top-layer promotion or placement calculations. | `{ popoverId: String, target: HTMLElement, trigger: HTMLElement? }` |
| `ashlar-popover:open` | Emits | No | Fires once the popover is visible in the top layer, positioned, and focus set. | `{ popoverId: String, target: HTMLElement, trigger: HTMLElement? }` |
| `ashlar-popover:before-close` | Emits | **Yes** | Fires before close, letting the app prevent closing via `e.preventDefault()`. | `{ popoverId: String, target: HTMLElement, trigger: HTMLElement? }` |
| `ashlar-popover:close` | Emits | No | Fires after popover is hidden, inline styles cleared, and focus restored. | `{ popoverId: String, target: HTMLElement, trigger: HTMLElement? }` |

---

## 4. CSS Styling & Behavioral Concept

The visual layer is separated from JavaScript logic. Custom styles are provided via mixins in `theme/config/mixins/_popover.scss` and bindings in `theme/components/_popover.scss`.

### SCSS Component Selector Bindings
```scss
// In theme/components/_popover.scss
[data-ashlar-popover] {
    @include popover;
}
```

### SCSS Mixins Reference

Source: [theme/config/mixins/_popover.scss](../../theme/config/mixins/_popover.scss). Shared floating chrome and backdrop live in [theme/config/mixins/_card.scss](../../theme/config/mixins/_card.scss) (`floating-panel` and `floating-backdrop`).

- **Surface & elevation:** Opaque elevated surface (`--bg-elevated` + `--fg-default`), a mixed border ring (`--border-strong` / `--border-subtle`), and dual-layer `--shadow-floating` (via `--shadow-lg`).
- **Subtle backdrop (`::backdrop`):** Renders `--color-scrim-subtle` via `var(--floating-backdrop, var(--color-scrim-subtle))` with entry fade-in only (`@starting-style`). Nested overlays inside `dialog`, `[data-ashlar-popover]`, or `[data-ashlar-dropdown-menu]`, stacked overlays marked with `[data-ashlar-floating-stacked]`, and overlays open while a modal dialog is active (`:root:has(dialog:modal)`) suppress their backdrop to `transparent`. The backdrop is a **visual cue only** (`pointer-events: none`) so outside clicks pass through; use [`modal`](./modal.md) when blocking modal inertia is required.
- **Adaptive padding & structured anatomy:** Base prose/card popovers use `--card-padding-y` × `--card-padding-x`; compact list/menu/filter popovers (`:has(> ul, > nav > ul)`) use `--padding-y`; structured dialog/filter popovers (`:has(> main, > form:only-child > main)`) expand to `--popover-dialog-max-width` (`32rem` default) with zero outer padding, `panel-header`, scrollable `panel-body`, and `panel-footer`.
- **Viewport block-size cap:** Every popover is capped at `min(var(--popover-max-height, 100dvh), calc(100dvh - 2 * var(--size-md)))` and scrolls inside (`overflow-y: auto`, `overscroll-behavior: contain`), mirroring the `--popover-max-width` inline cap. Direct `> ul` / `> nav > ul` lists keep their own `--filter-options-max-height` (`15rem`) scroll cap. Structured popovers keep `min(80dvh, 36rem)` under the same viewport guard and scroll only `<main>`; `--popover-max-height` does not apply to them, as `--popover-max-width` does not.

### Behavioral Concept

1. **Top-Layer Promotion:** On open, `showPopover()` is invoked to natively elevate the element to the browser's top layer with a non-blocking subtle `::backdrop` (`pointer-events: none`).
2. **Fixed Positioning:** Coordinates are computed dynamically in relation to the trigger's `getBoundingClientRect()` with an **8px** gap offset via `computePlacement`. `measureHidden` reads the CSS-capped size, so the panel always fits the viewport and is clamped fully inside it when no side has room.
3. **Passive Repositioning:** While open, window `scroll` and `resize` listeners automatically recalculate coordinates to keep the panel pinned.
4. **Transition Animations:** The panel enters with `@include enter-scale-fade` and placement-aware `transform-origin` derived from `data-ashlar-popover-placement`, closing immediately (`display: none`) for deterministic dismissal.
5. **Active Trigger Feedback:** Neutral triggers display an active state when `[aria-expanded="true"]` (keeping transparent borders inside `.app-header`), and `.ashlar-chevron` rotates 180° while open.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Semantic Role:** Configures `role="dialog"` and `tabindex="-1"` on the popover. The trigger receives `aria-haspopup="dialog"`, `aria-controls="id"`, and `aria-expanded="true/false"`.
- **Keyboard Tab Flow:** Tab and Shift+Tab navigate through links/buttons inside the popover and then move outside naturally (no focus trap).
- **LIFO Stack Escape Key:** Keydown Escape closes the top-most active popover in LIFO order and restores focus to its trigger.
- **Outside Click Restoration:** Clicking outside closes the popover but *does not* yank focus back to the trigger (preserving natural flow).

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Focus Traps:** Never block Tab navigation inside a popover.
> 2. **Mismatching IDs:** The trigger's `data-ashlar-popover-for="abc"` must match the popover's `id="abc"` exactly.
> 3. **Manual Stencil Placement:** Avoid inline positioning in HTML markup. The engine computes coordinates dynamically.
> 4. **Removing the Block-Size Cap:** Never set `max-block-size: none` or `overflow: visible` on a popover — content taller than the viewport is pinned to the top edge and its end becomes unreachable. Tighten the cap with `--popover-max-height` instead.
> 5. **Filter popover placement:** author a filter popover immediately after its trigger; otherwise the trigger never shows the active-filter look.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Trigger as Trigger [data-ashlar-popover-for]
    participant Popover as Popover [data-ashlar-popover]
    participant Browser as Browser (Popover API)
    
    User->>Trigger: Click Trigger
    Trigger->>Popover: Toggle data-ashlar-popover="open"
    
    Note over Popover: MutationObserver detects data-ashlar-popover="open"
    Popover->>Popover: Dispatch ashlar-popover:before-open (Cancelable)
    
    alt Open permitted
        Popover->>Popover: Save current focus (activeElement)
        Popover->>Browser: Call showPopover() for Top Layer elevation
        Popover->>Popover: Measure dimensions (measureHidden)
        Popover->>Popover: Compute coordinates (computePlacement with auto-flip)
        Popover->>Popover: Set style top/left and data-ashlar-popover-placement
        Popover->>Trigger: Set aria-expanded="true"
        Popover->>Popover: Focus first interactive child
        Note over Popover: Bind scroll, resize, click-outside, and ESC LIFO stack
        Popover->>Popover: Dispatch ashlar-popover:open
    else Open Canceled
        Popover->>Popover: Revert to "closed"
    end

    User->>Popover: Interact with controls
    
    alt Escape pressed / Outside Click
        User->>Popover: ESC or Click Outside
        Popover->>Popover: Set data-ashlar-popover="closed"
    end

    Popover->>Popover: Dispatch ashlar-popover:before-close (Cancelable)
    
    alt Close permitted
        Note over Popover: Unbind scroll, resize, click-outside, and ESC stack
        Popover->>Browser: Call hidePopover() to exit Top Layer
        Popover->>Popover: Clear top/left styles & placement attribute
        Popover->>Trigger: Set aria-expanded="false"
        Popover->>Trigger: Restore focus (if ESC or active trigger focus)
        Popover->>Popover: Dispatch ashlar-popover:close
    else Close Canceled
        Popover->>Popover: Revert to "open"
    end
```

---

## 7. Related Components

- [`toggle`](./toggle.md) — Base toggle primitive.
- [`dropdown`](./dropdown.md) — Droplist coordinator.
- [`modal`](./modal.md) — Modal dialog wrapper.
