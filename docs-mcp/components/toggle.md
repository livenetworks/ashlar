---
name: toggle
classification: simple
status: stable
domain: frontend
summary: A lightweight binary state toggler for collapsibles, drawers, and banners in the DOM.
source: components/toggle/src/toggle.js
tags: [collapsible, state, accessibility, persistent]
---

# 🟢 toggle

> **Classification:** 🟢 Simple component  
> Applied to any collapsible panel element via `data-ashlar-toggle`, with triggers bound from anywhere in the DOM via `data-ashlar-toggle-for="id"`.
> It listens for trigger clicks and reacts to direct attribute mutations to toggle binary `open`/`close` state. The `data-ashlar-toggle`
> attribute is the single source of truth — automatically keeping `aria-expanded` and the `.open` CSS class in sync with zero JS height calculations or shadow state.

---

## 1. Core Behavior & Responsibility

The `toggle` component serves as the smallest reactive state machine in Ashlar. Its sole responsibility is managing binary (`open` / `close`) states in the DOM and synchronizing accessibility indicators.

The JavaScript source is located at [toggle.js](../../components/toggle/src/toggle.js).

Key responsibilities include:
- **Binary State Management:** Toggling the value of the `data-ashlar-toggle` attribute on panel elements and synchronizing a visual `.open` CSS class (retained for CSS transitions and dependent consumers such as `dropdown`).
- **Trigger Linking:** Listening to global document clicks, intercepting triggers referencing the panel via `data-ashlar-toggle-for`, and resolving actions.
- **ARIA Expansion Sync:** Automatically updating the `aria-expanded` attribute on all triggers pointing to the target panel.
- **State Persistence:** Restoring and saving panel states in browser `localStorage` when opted-in.
- **Committed State Query & Loop Protection:** Exposing `el.ashlarToggle.isOpen` as a read-only query tracker while preventing re-entrant attribute synchronization loops during cancelable `before-*` event flows.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Visual Transitions:** It does not animate height or slide panels directly in JavaScript (handled by Vanilla CSS/SCSS mixins, see Section 4).
> - **Mutual Exclusions:** It does not coordinate group toggles where only one panel can be open at a time (handled by [accordion](./accordion.md)).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Below is a simple collapsible panel bound to a trigger button:

```html
<!-- Trigger Button -->
<button type="button" data-ashlar-toggle-for="my-panel">
    Toggle Options
</button>

<!-- Target Panel -->
<section id="my-panel" data-ashlar-toggle="close" class="collapsible">
    <div class="collapsible-body">
        <p>This is smooth collapsible content.</p>
    </div>
</section>
```

### Variant 1: Persistent Alert Banner

Uses `data-ashlar-persist` to save the closed state in `localStorage` across page reloads.

```html
<div id="promo-banner" class="alert-banner" data-ashlar-toggle="open" data-ashlar-persist>
    <span>Promo code active!</span>
    <button type="button" data-ashlar-toggle-for="promo-banner" data-ashlar-toggle-action="close">
        &times; Dismiss
    </button>
</div>
```

### Variant 2: Sidebar Panel with Header Dismiss

Includes a trigger that opens the drawer, and a separate close-only button inside the panel header.

```html
<!-- Open Trigger -->
<button type="button" data-ashlar-toggle-for="main-sidebar" data-ashlar-toggle-action="open">
    Open Menu
</button>

<!-- Sidebar Panel -->
<aside id="main-sidebar" data-ashlar-toggle="close" class="sidebar">
    <header>
        <h3>Main Navigation</h3>
        <button type="button" data-ashlar-toggle-for="main-sidebar" data-ashlar-toggle-action="close">
            Close &times;
        </button>
    </header>
    <nav>
        <ul>
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/settings">Settings</a></li>
        </ul>
    </nav>
</aside>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-toggle` | Panel | `"open"` \| `"close"` | `"close"` | The primary state indicator. Set to `"open"` to show the panel, any other value closes it. |
| `data-ashlar-toggle-for` | Trigger | Panel Element `id` | Required | Binds a trigger to a target panel by its HTML ID. |
| `data-ashlar-toggle-action` | Trigger | `"open"` \| `"close"` \| `"toggle"` | `"toggle"` | Restricts trigger click behavior to only open, only close, or toggle the target. |
| `data-ashlar-persist` | Panel | Presence \| `String` (key) | Absent | Enables state persistence. See [State & Persistence](#4-state--persistence) for the key format. |
| `data-ashlar-persist-scope` | Panel | `"page"` | Absent (global) | Opt-in, independent attribute. Scopes the persisted key to the current URL pathname. |

### Events API

All events bubble up from the target panel element.

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-toggle:request-open` | Listens | No | Command request event sent to open the panel. | `{}` |
| `ashlar-toggle:request-close` | Listens | No | Command request event sent to close the panel. | `{}` |
| `ashlar-toggle:request-toggle` | Listens | No | Command request event sent to flip the panel between open and closed. | `{}` |
| `ashlar-toggle:before-open` | Emits | **Yes** | Fires when the state is about to switch to `"open"`. Prevent default to block the open sequence. | `{ target: HTMLElement }` |
| `ashlar-toggle:open` | Emits | No | Fires after the panel has fully opened and classes are updated. | `{ target: HTMLElement }` |
| `ashlar-toggle:before-close` | Emits | **Yes** | Fires when the state is about to switch to `"close"`. Prevent default to block the close sequence. | `{ target: HTMLElement }` |
| `ashlar-toggle:close` | Emits | No | Fires after the panel has fully closed. | `{ target: HTMLElement }` |

---

## 4. State & Persistence

- **Storage:** `localStorage`
- **Key format:** `ashlar:{id}:data-ashlar-toggle`, or `ashlar:{id}:{pagePath}:data-ashlar-toggle` when `data-ashlar-persist-scope="page"` is present — `pagePath` is `location.pathname` with trailing slashes stripped and lowercased (falls back to `/`). `id` is the value of `data-ashlar-persist="key"` when non-empty, otherwise the panel element's own `id` attribute.
- **Written when:** the panel's open/close state actually changes, observed by `persist`'s shared attribute observer, and only when the panel carries `data-ashlar-persist`. **Cleared when:** never automatically — `toggle` only ever writes `"open"` or `"close"` strings; entries are overwritten on the next state change but not removed.
- **Invalidation / versioning:** none. There is no cache-version flush or stale-entry handling; a saved value is read back verbatim on the next page load by `persist`'s sink and applied to `data-ashlar-toggle` before the panel's own component instance is constructed.

---

## 5. CSS Styling & Behavioral Concept

The visual expansion transition is powered by CSS Grid track sizing across both the functional and theme layers:

- **Functional Layer ([`components/toggle/toggle.scss`](../../components/toggle/toggle.scss)):** Defines `.collapsible` (`display: grid; grid-template-rows: 0fr;` transitioning to `1fr` when `.open` or `[data-ashlar-toggle="open"]` is active under `prefers-reduced-motion: no-preference`). While collapsed, direct children (`> *`) and `.collapsible-body` enforce `overflow: hidden` and `min-height: 0` so the `0fr` track collapses to `0px`. When open (`&.open, &[data-ashlar-toggle="open"]`), `> *` and `.collapsible-body` switch to `overflow: clip` so expanded content is clipped without creating a scroll container (avoiding trapping `position: sticky` headers or inner positioned elements). It also rotates `[data-ashlar-toggle-for][aria-expanded="true"] .ashlar-chevron` by `180deg`.
- **Theme Layer ([`theme/config/mixins/_collapsible.scss`](../../theme/config/mixins/_collapsible.scss) & [`theme/components/_toggle.scss`](../../theme/components/_toggle.scss)):**
  - `@mixin collapsible` — Applied to the panel container. Defaults to `grid-template-rows: 0fr` and transitions to `1fr` via `@include motion-safe` (`var(--transition-base)`) when `.open` or `[data-ashlar-toggle="open"]` is active.
  - `@mixin collapsible-content` — Applied to direct children (`> *`). Enforces `overflow: hidden` and `min-height: 0` so the collapsed track shrinks to `0px` (standalone consumers of the mixins outside `.collapsible` do not inherit the open-state `overflow: clip` rule from `toggle.scss`).
  - Default internal spacing (`--padding-y: var(--size-sm-up)`, `--padding-x: var(--size-md)`) is placed on `.collapsible-body > *` rather than `.collapsible` or `.collapsible-body` itself so `.collapsible-body`'s automatic min-height stays `0`.

### SCSS Style Binding:
```scss
// In theme/components/_toggle.scss
.collapsible {
    @include collapsible;

    > * {
        @include collapsible-content;
    }
}

.collapsible-body > * {
    --padding-y: var(--size-sm-up);
    --padding-x: var(--size-md);
    padding: var(--padding-y) var(--padding-x);
    margin: 0;
}
```

---

## 6. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard
- **`aria-expanded` Sync:** All triggers configured with `data-ashlar-toggle-for` automatically receive `aria-expanded="true"` or `"false"` in sync with the target panel state.
- **Triggers:** Triggers should use standard semantic `<button>` elements to maintain keyboard focusability (`Enter`/`Space` activation).

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Padding on Collapsible Panels:** Never apply padding directly to a container styled with `@mixin collapsible` or to `.collapsible-body` itself — any padding or border on the `overflow: hidden` grid-track child feeds its automatic `min-height` and prevents collapsing fully to `0px`. Always apply padding to the children inside `.collapsible-body` (`.collapsible-body > *`) instead.
> 2. **Missing ID on Target Panel:** The panel element must carry a unique `id` attribute. Triggers match target elements by ID, and diagnostic styles (in dev mode) will highlight panels lacking an ID.
> 3. **Persist Without an ID or Key:** If a panel has `data-ashlar-persist` but no `id` attribute and no `data-ashlar-persist="key"` value, the persistence key cannot be resolved. `persist` logs a console warning and silently no-ops — the state simply never persists.

---

## 7. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Trigger as Trigger Button
    participant Panel as Toggle Panel
    participant Storage as LocalStorage

    User->>Trigger: Click Trigger
    Trigger->>Panel: Intercept click & toggle attribute to "open"
    Panel->>Panel: MutationObserver detects attribute change
    
    alt User cancels opening
        Panel->>Panel: Emits ashlar-toggle:before-open
        Note over Panel: Event prevented
        Panel->>Panel: Revert attribute to "close"
    else Transition approved
        Panel->>Panel: Emits ashlar-toggle:before-open
        Panel->>Panel: Apply class ".open"
        Panel->>Trigger: Set aria-expanded="true"
        Panel->>Storage: Persist "open" (if configured)
        Panel->>Panel: Emits ashlar-toggle:open
    end
```

---

## 8. Related Components

- [`accordion`](./accordion.md) — Single-open coordinator that orchestrates multiple `toggle` panels.
- [`dropdown`](./dropdown.md) — Overlay menu wrapper that uses toggle state combined with click-outside dismissal.
