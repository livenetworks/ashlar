---
name: scroll
classification: simple
status: stable
domain: frontend
summary: Smooth anchor scrolling component applied to links and buttons, navigating to the target specified by data-ashlar-scroll or href with optional form presets and focus management.
source: components/scroll/src/scroll.js
tags: [navigation, scroll, smooth-scroll, anchor, form-preset]
---

# ⚓ scroll

> **Classification:** 🟢 Simple component / Autonomous Decorator (Layer 1 - Navigation & Interaction)  
> Binds to `<a>` or `<button>` elements carrying `data-ashlar-scroll` and smoothly scrolls to the target specified by `data-ashlar-scroll` (e.g. `data-ashlar-scroll="#apply"`) or their `href` anchor.
> Supports declarative form field population via `data-ashlar-scroll-set`, post-scroll focus management, and cancelable lifecycle events.

---

## 1. Core Behavior & Responsibility

The `scroll` component provides progressive enhancement for anchor navigation and smooth section scrolling within a page. It is located in [`components/scroll/src/scroll.js`](../../components/scroll/src/scroll.js).

*   **Supported Triggers:** Applies to `<a>` and `<button>` elements. If attached to non-interactive elements, it safely ignores initialization.
*   **Dual Target Resolution:** The scroll destination can be specified directly via `data-ashlar-scroll="#apply"` (or without the `#` as `data-ashlar-scroll="apply"`), or via the link's standard HTML `href` attribute (e.g. `href="#apply"`), preserving native HTML semantics and graceful degradation.
*   **Modifier Key Pass-through:** If a user clicks an anchor with Ctrl, Cmd, Shift, Alt or middle click, native browser handling is respected.
*   **Form Pre-population (`data-ashlar-scroll-set`):** Supports `selector:value` pairs (such as `#opportunity_type:Company Driver`) to set form fields and dispatch `input` and `change` events before scrolling.
*   **Accessible Focus Management:** Automatically moves focus to the first interactive field inside the target section after scrolling (or a field specified by `data-ashlar-scroll-focus`), using `preventScroll: true`.
*   **Lifecycle Events:** Dispatches cancelable `ashlar-scroll:before-scroll` and post-scroll `ashlar-scroll:scrolled`.

---

## 2. Minimal HTML Markup & Usage Variants

### Variant A: Standard Anchor Link

```html
<a href="#services" data-ashlar-scroll>Our Services</a>
```

### Variant B: Explicit Target Attribute (Links or Buttons)

```html
<button type="button" data-ashlar-scroll="#apply" class="btn btn-primary">
    Apply Now
</button>
```

### Variant C: Form Preset & Smooth Scroll

```html
<a href="#apply"
   data-ashlar-scroll
   data-ashlar-scroll-set="#opportunity_type:Company Driver">
   Apply for Company Driver
</a>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-scroll` | `<a>`, `<button>` | `String` (selector or ID) | `""` | Activates smooth scrolling. Can contain target selector (e.g. `"#apply"`, `"apply"`). If empty on `<a>`, reads `href`. |
| `data-ashlar-scroll-set` | `<a>`, `<button>` | `String` (`selector:value`) | — | Pre-populates target form input before scroll. |
| `data-ashlar-scroll-behavior` | `<a>`, `<button>` | `"smooth"` \| `"auto"` | `"smooth"` | Scroll animation behavior. |
| `data-ashlar-scroll-block` | `<a>`, `<button>` | `"start"` \| `"center"` \| `"end"` \| `"nearest"` | `"start"` | Vertical alignment positioning. |
| `data-ashlar-scroll-focus` | `<a>`, `<button>` | `String` (selector) \| `"false"` | First interactive field | Target element to focus after scroll, or `"false"` to disable focus. |
| `data-ashlar-scroll-delay` | `<a>`, `<button>` | `Number` | `450` | Milliseconds delay before shifting focus. |
| `data-ashlar-scroll-update-hash` | `<a>`, `<button>` | `"true"` \| `"false"` | `"false"` | Pushes the anchor hash to browser history via `history.pushState`. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-scroll:before-scroll` | Emits | Yes | Dispatched on link/button before scrolling begins. Calling `e.preventDefault()` halts scroll. | `{ target: HTMLElement, link: HTMLElement, href: string }` |
| `ashlar-scroll:scrolled` | Emits | No | Dispatched immediately after `scrollIntoView` is triggered. | `{ target: HTMLElement, link: HTMLElement, href: string }` |

---

## 4. CSS Styling & Behavioral Concept

The component is purely behavioral. It does not dictate visual appearance or require dedicated stylesheets. Visual styling of anchors or buttons is handled by standard Ashlar button and link mixins (`@include button-base`, `.btn`).

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Semantics

- **Preserve Anchor Semantics:** When using `<a>`, always provide a valid `href="#target"` so assistive technologies understand the destination and middle-click / new-tab works as expected.
- **Focus Transition:** Focus is shifted after scrolling to preserve keyboard navigation flow for screen readers and keyboard-only users.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Target element missing:** Ensure the target ID exists on the page. If the element is not found, `scroll` safely returns without error.
> 2. **Avoid unstyled buttons:** When applying `data-ashlar-scroll` to `<button>`, ensure `type="button"` is explicitly set to prevent unintended form submissions.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Trigger as a / button [data-ashlar-scroll]
    participant Scroll as scroll
    participant Target as Target Element (#id)

    User->>Trigger: Click (primary click, no modifiers)
    Trigger->>Scroll: Intercept click event
    Scroll->>Scroll: e.preventDefault()
    Scroll->>Scroll: Emit cancelable "ashlar-scroll:before-scroll"
    alt Canceled via e.preventDefault()
        Scroll-->>User: Abort scroll operation
    else Confirmed
        opt Form population (data-ashlar-scroll-set)
            Scroll->>Target: Query input controls & set values
            Scroll->>Target: Dispatch synthetic "input" & "change" events
        end
        Scroll->>Target: el.scrollIntoView({ behavior: 'smooth' })
        Scroll->>Scroll: Emit "ashlar-scroll:scrolled"
        opt Accessible focus management
            Scroll->>Target: focus({ preventScroll: true })
        end
    end
```

---

## 7. Related Components

- [`link.md`](./link.md) — Makes whole container elements clickable.
- [`nav.md`](./nav.md) — Manages dynamic navigation state across links.
- [`form.md`](./form.md) — Form prefilling and record mapping.
