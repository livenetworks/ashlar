---
name: dropdown
classification: coordinator
status: stable
domain: frontend
summary: A DOM coordinator that manages positioning, top-layer promotion, accessibility, and dismissal of dropdown overlay menus.
source: components/dropdown/src/dropdown.js
tags: [dropdown, overlay, positioning, coordinator]
---

# 🔽 dropdown

> **Classification:** ⚙️ Coordinator  
> Applied to a `<div data-ashlar-dropdown>` wrapper enclosing a trigger button and a `<ul data-ashlar-toggle>` menu.
> When the menu emits `ashlar-toggle:open`, it sets `popover="manual"` on the menu, calls `showPopover()`, and calculates inline `top`/`left` coordinates.
> On outside `click` or `Escape` key, it sets `setAttribute('data-ashlar-toggle', 'close')` on the menu.

---

## 1. Core Behavior & Responsibility

The `dropdown` component is a DOM coordinator that manages dropdown menus. It attaches to a wrapper DOM element declared with the `data-ashlar-dropdown` attribute. Its responsibility is to monitor the visibility state of its internal toggle menu ([`toggle`](./toggle.md)) and dynamically orchestrate its top-layer promotion, placement relative to the trigger button, accessibility semantics, and cleanup behavior (dismissing on click-outside, page scroll, or window resize).

The JavaScript source is located at [dropdown.js](../../components/dropdown/src/dropdown.js).

Key responsibilities include:
- **Top-Layer Promotion:** Promoting the active menu into the browser's top layer via the native Popover API (`popover="manual"`, `showPopover()`) when opened to prevent clipping by parents with `overflow: hidden` or `z-index` stacking context rules.
- **Dynamic Positioning:** Computing exact absolute coordinates to align the menu beneath the trigger button using the system helpers `computePlacement` and `measureHidden`.
- **Event Listeners & Floating Stack Coordination:** Registering event listeners for click-outside dismissal, resize dismissal, and scroll-repositioning (removing them on close), joining the shared LIFO floating overlay stack (`core/floating-stack.js`) for `Escape` handling, nested overlay containment/cascade, and single-scrim `::backdrop` stacking, and listening for native `toggle` (`e.newState === 'closed'`) events to keep `data-ashlar-toggle` synchronized after browser-initiated `hidePopover()`.
- **ARIA Enrichment:** Automatically setting screen-reader semantic roles and attributes on initialization and state changes.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **State Management:** It does not manage memory states or expose `.open()` / `.close()` API methods (state is updated strictly by setting `data-ashlar-toggle="open"` or `"close"`).
> - **Visual Layout:** It does not apply display styles or toggle `.open` classes directly in JS (handled by CSS/SCSS selectors).
> - **Form / Complex Dialog Focus Trap:** It does not trap focus or support complex nested forms (use [`popover`](./popover.md) or [`modal`](./modal.md) instead).

---

## 2. Minimal HTML Markup & Usage Variants

To preserve the **Separation of Concerns**, visual layout and presentation come from the `.dropdown` class (bound to `@mixin dropdown-menu`, as is the `[data-ashlar-dropdown-menu]` marker the coordinator writes at init), while the JavaScript coordinator interacts only via the functional `data-ashlar-*` attributes.

### Base HTML Markup

Below is a standard copy-paste template for an actions dropdown:

```html
<!-- Coordinator Wrapper -->
<div data-ashlar-dropdown>
    <!-- Trigger Button -->
    <button type="button" data-ashlar-toggle-for="options-menu" class="btn">
        Options
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg>
    </button>
    
    <!-- Dropdown Menu (State Primitive) -->
    <ul id="options-menu" data-ashlar-toggle class="dropdown">
        <li><a href="/profile">Profile</a></li>
        <li><a href="/settings">Settings</a></li>
        <li><hr></li>
        <li>
            <form action="/logout" method="POST">
                <button type="submit">Sign Out</button>
            </form>
        </li>
    </ul>
</div>
```

### Variant 1: Selection Picker (Language / Theme Selector)

When using a dropdown to pick a single value, use the native `aria-current="true"` attribute on the active button or link to mark the selected state:

```html
<div data-ashlar-dropdown>
    <button type="button" data-ashlar-toggle-for="lang-menu">
        English
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-chevron-down"></use></svg>
    </button>
    <ul id="lang-menu" data-ashlar-toggle class="dropdown">
        <li><button type="button">Македонски</button></li>
        <li><button type="button" aria-current="true">English</button></li>
        <li><button type="button">Deutsch</button></li>
    </ul>
</div>
```

### Variant 2: Avatar User Menu

The dropdown menu can accommodate avatars, dividers (`<hr>`), and complex actions like forms (e.g. POST logout) seamlessly:

```html
<div data-ashlar-dropdown>
    <!-- Avatar Trigger -->
    <button type="button" data-ashlar-toggle-for="account-menu">
        <img src="avatar.png" alt="User Profile">
    </button>
    <ul id="account-menu" data-ashlar-toggle class="dropdown">
        <li><a href="/profile">My Profile</a></li>
        <li><a href="/billing">Billing</a></li>
        <li><hr></li>
        <li>
            <form action="/logout" method="POST">
                <button type="submit">Log Out</button>
            </form>
        </li>
    </ul>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-dropdown` | Wrapper (`<div>`) | Presence | Required | Initializes the dropdown coordinator on the wrapper element. |
| `data-ashlar-dropdown-position` | Wrapper (`<div>`) | Placement String | `"bottom-end"` | Configuration attribute for target placement (`"bottom-start"`, `"bottom-end"`, `"top-start"`, `"top-end"`, etc.). |
| `data-ashlar-dropdown-placement` | Menu (`<ul>`) | Placement String (auto) | — | Dynamically written by JS with the computed winning placement for CSS styling hooks. |
| `data-ashlar-floating-stacked` | Menu (`<ul>`) | Presence | Added by JS | Runtime marker applied to floating overlays stacked above the first open overlay to suppress duplicate top-layer `::backdrop` scrims. |
| `data-ashlar-toggle-for` | Trigger (`<button>`) | Target Menu `id` | Required | Binds the trigger button to the target dropdown menu. |
| `data-ashlar-toggle` | Menu (`<ul>`) | `"open"` \| `"close"` | `"close"` | The primary state indicator. Set to `"open"` to show the menu. |
| `data-ashlar-dropdown-menu`| Menu (`<ul>`) | Attribute | Added by JS | Automatically applied by JS to bind base dropdown layout styles. |
| `role="menu"` | Menu (`<ul>`) | Value | Added by JS | Automatically applied to define the semantic structure of the menu. |
| `role="none"` | List Items (`<li>`) | Value | Added by JS | Applied to `<li>` wrappers to remove list semantics and prevent ARIA collisions. |
| `role="menuitem"` | Action Elements (`<button>`, `<a>`) | Value | Added by JS | Applied to interactive actions inside the menu with roving `tabindex`. |
| `aria-haspopup` | Trigger | `"menu"` | Added by JS | Set automatically to inform screen readers of the pop-up behavior. |
| `aria-expanded` | Trigger | `"true"` \| `"false"` | `"false"` | Dynamically synced with the open/close state of the dropdown. |

### Programmatic JS API

`dropdown` does not expose direct open/close methods. State changes must be performed declaratively by modifying attributes on the menu element.

The initialized instance is exposed on the wrapper element via the property `dom.ashlarDropdown`.

| Property / Method | Type | Description |
|---|---|---|
| `dom.ashlarDropdown` | `Object` | The coordinator component instance attached to the DOM element. |
| `dom.ashlarDropdown.destroy()` | `Function` | Cleans up the event listeners, hides any open popover, and deletes the instance. |

#### Controlling Dropdown States programmatically:
```javascript
const dropdown = document.querySelector('[data-ashlar-dropdown]');
const menu = dropdown.querySelector('[data-ashlar-toggle]');

// Open the menu (coordinator will automatically promote it to the top layer and position it)
menu.setAttribute('data-ashlar-toggle', 'open');

// Close the menu
menu.setAttribute('data-ashlar-toggle', 'close');
```

### Events API

All coordinator events are dispatched from the **main wrapper element (`[data-ashlar-dropdown]`)** and bubble up.

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-dropdown:request-open` | Listens | No | Command request event sent to open the menu (sets the inner `[data-ashlar-toggle]` to `open`). | `{}` |
| `ashlar-dropdown:request-close` | Listens | No | Command request event sent to close the menu. | `{}` |
| `ashlar-dropdown:request-toggle` | Listens | No | Command request event sent to flip the menu between open and closed. | `{}` |
| `ashlar-dropdown:open` | Emits | No | Fires after the menu is promoted to the top layer, positioned, and visually opened. | `{ target: HTMLElement }` |
| `ashlar-dropdown:close` | Emits | No | Fires after the menu is closed, exits the top layer, and listeners cleaned. | `{ target: HTMLElement }` |
| `ashlar-toggle:open` | Listens | No | Triggers top-layer promotion (`showPopover()`), placement calculations, ARIA updates, and window event listeners binding. | — |
| `ashlar-toggle:close` | Listens | No | Triggers listeners cleanup, positioning styles removal, and `hidePopover()`. | — |

---

## 4. CSS Styling & Behavioral Concept

The visual layer is separated from JavaScript logic. Custom styles are provided via reusable mixins in `theme/config/mixins/_dropdown.scss` and selector bindings in `theme/components/_dropdown.scss`.

### SCSS Mixins Reference

Source: [theme/config/mixins/_dropdown.scss](../../theme/config/mixins/_dropdown.scss). Read the mixin bodies there; they are not copied here.

| Mixin | What it gives |
|---|---|
| `dropdown` | The wrapper: `position: relative`. |
| `dropdown-menu` | The floating panel (`floating-panel`, `floating-backdrop`, `position: fixed`, placement-aware `enter-scale-fade`, panel inset, `--_menu-bleed-x`), plus `panel-search` and `menu-items`. |
| `menu-items` | The item rows, shared with `popover` menus. `<a>`, `<button>` and `<input type="submit\|reset\|button">`, directly in an `<li>` or inside an `<li><form>` (a POST/DELETE action), render as one identical row with concentric `--radius-sm` corners and leading `.ashlar-icon` color syncing. Rows take `--padding-*`, `--gap` and `--color-fg` from the list, so button-only rebinds (the `<button>` padding tokens, the ghost buttons of `@mixin app-header`) do not leak in. States: hover, keyboard `:focus-visible` highlight + inset accent outline, active wash, `aria-current="true"` / `.active` for the selected item, and full-bleed `<hr>` dividers via `--_menu-bleed-x`. A semantic class on an item (`.error`, `.success`, `.warning`, `.info`) tints its text, icon, and wash. |

### SCSS Component Selector Bindings
```scss
// In theme/components/_dropdown.scss
[data-ashlar-dropdown] {
	@include dropdown;
}

[data-ashlar-dropdown-menu],
.dropdown {
	@include dropdown-menu;
}

.menu-items {
	@include menu-items;
}
```

`.dropdown` is the visual hook in markup. The coordinator also writes `data-ashlar-dropdown-menu` on its menu at init, which carries the same look, so an dropdown menu without the class is styled once the JS runs. `.menu-items` gives the rows alone, for a list on some other surface.

### Behavioral Concept

1. **Top-Layer Promotion (`showPopover()`):** To avoid parent clipping problems (such as `overflow: hidden` on a table cell or card container), the coordinator promotes the menu into the browser's top layer on open via the native Popover API (`popover="manual"`). No DOM move happens — the element stays exactly where it was authored. Open menus render an opaque elevated surface (`--bg-elevated` + `--fg-default` + dual-layer `--shadow-floating` via `--shadow-lg`) and a subtle non-blocking `::backdrop` (`--color-scrim-subtle`, overridable via `--floating-backdrop`, suppressed to `transparent` when nested inside `dialog`, `[data-ashlar-popover]`, or `[data-ashlar-dropdown-menu]`, when marked `[data-ashlar-floating-stacked]`, or when a modal dialog is open via `:root:has(dialog:modal)`). The backdrop is a **visual cue only** (`pointer-events: none`) so outside clicks pass through; use [`modal`](./modal.md) when blocking modal inertia is required.
2. **Fixed Positioning (`computePlacement`):** When open, the menu gets `position: fixed` via the `dropdown-menu` mixin's `@include fixed;`. The coordinator queries the trigger button dimensions using `getBoundingClientRect()` and measures the hidden menu via `measureHidden`. It then computes position offset utilizing `computePlacement` from `core`, defaulting to `bottom-end` placement.
3. **Gap Resolution:** The offset gap is parsed dynamically from the document's `--size-xs` CSS variable (converted to px), falling back to `4px` if not found.
4. **Transition Animations:** Visibility is handled via `display: none` by default. When open, the menu enters with `@include enter-scale-fade` and placement-aware `transform-origin` derived from `data-ashlar-dropdown-placement`, closing immediately (`display: none`) for deterministic dismissal. Neutral triggers show active state styling when `[aria-expanded="true"]` (keeping transparent borders inside `.app-header`).

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard Navigation (APG Compliance)

- **Trigger Button:**
  - Receives `aria-haspopup="menu"` on initialization.
  - Toggles `aria-expanded="true"` when the menu is open, and `aria-expanded="false"` when closed.
  - Pressing `ArrowDown` or `ArrowUp` on the focused trigger opens the menu and immediately focuses the first or last menu item.
- **Menu Wrapper (`<ul>`):**
  - Receives `role="menu"` automatically.
- **List Items (`<li>`):**
  - Receive `role="none"` to strip redundant list semantics and maintain clean hierarchy.
- **Menu Items (`<button>`, `<a>`):**
  - Receive `role="menuitem"`.
  - Implements **Roving Tabindex**: the active/first item has `tabindex="0"` while all sibling items have `tabindex="-1"`.
- **Keyboard Controls:**
  - `ArrowDown`: Moves focus to the next menu item (with cyclic wrap-around).
  - `ArrowUp`: Moves focus to the previous menu item (with cyclic wrap-around).
  - `Home`: Jumps focus directly to the first menu item.
  - `End`: Jumps focus directly to the last menu item.
  - `Escape`: Handled by the shared LIFO floating overlay stack (`data-ashlar-toggle="close"`), respecting inner `e.preventDefault()` and any `dialog:modal` opened above it, and returning focus to the trigger button (while outside clicks, window resize, ancestor cascade, and `destroy()` never yank focus).
  - `Tab`: Closes the dropdown gracefully and allows native focus movement to the next page element.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Missing Coordinator Wrapper:** Forgetting `data-ashlar-dropdown` on the wrapper container. The menu will still open using `toggle`, but features like top-layer promotion, automatic alignment, scroll positioning, and click-outside dismissal will fail.
> 2. **Hardcoded HTML Styles:** Manually applying inline positioning (`position: fixed`, `top`, `left`) in markup. The coordinator controls these dynamically during viewport placement.
> 3. **Improper Component Mapping:** Using `dropdown` for dialogs with heavy forms, interactive inputs, or focus traps. Use [`popover`](./popover.md) or [`modal`](./modal.md) for complex overlay interactions.
> 4. **Invoking Imperative JS APIs:** Attempting to run `.open()` or `.close()` methods on the coordinator instance. All state transitions must be done declaratively by changing `data-ashlar-toggle` attribute to `"open"` or `"close"`.

---

## 6. Flow Diagram & Lifecycle

Below is the workflow showing the separation of concerns and events flow between the User, Trigger, the binary State Primitive (`toggle`), and the Coordinator (`dropdown`):

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Trigger as Trigger [data-ashlar-toggle-for]
    participant Toggle as Menu [data-ashlar-toggle]
    participant Coordinator as Coordinator [data-ashlar-dropdown]
    
    Note over Coordinator: Init sets role="menu", role="menuitem", aria-haspopup="menu", popover="manual"
    
    User->>Trigger: Click Trigger
    Trigger->>Toggle: Open Menu (set data-ashlar-toggle="open")
    Toggle->>Toggle: Emit ashlar-toggle:open
    
    Note over Coordinator: Coordinator intercepts ashlar-toggle:open (bubbles up)
    Coordinator->>Trigger: Set aria-expanded="true"
    Coordinator->>Toggle: Call showPopover() to promote menu to the top layer
    Coordinator->>Toggle: Measure dimensions
    Coordinator->>Toggle: Compute and apply top/left coordinates relative to trigger
    Note over Coordinator: Register event listeners for scroll, resize, and click-outside
    Coordinator->>Coordinator: Emit ashlar-dropdown:open (from wrapper)

    User->>Toggle: Click item or action link
    
    alt Click outside / Window Scroll / Window Resize
        User->>Coordinator: Trigger close sequence
        Coordinator->>Toggle: Set data-ashlar-toggle="close"
    end
    
    Toggle->>Toggle: Emit ashlar-toggle:close
    
    Note over Coordinator: Coordinator intercepts ashlar-toggle:close (bubbles up)
    Coordinator->>Trigger: Set aria-expanded="false"
    Coordinator->>Coordinator: Unbind scroll, resize, and click-outside listeners
    Coordinator->>Toggle: Reset positioning inline styles
    Coordinator->>Toggle: Call hidePopover() to exit the top layer
    Coordinator->>Coordinator: Emit ashlar-dropdown:close (from wrapper)
```

---

## 7. Related Components

- [`toggle`](./toggle.md) — The binary state primitive that manages menu expansion.
- [`popover`](./popover.md) — A visually richer overlay container for complex content.
- [`modal`](./modal.md) — Blocking overlay dialogs with modal focus traps.
- [Source JavaScript](../../components/dropdown/src/dropdown.js) — Core implementation of the dropdown coordinator.
- [Source Component SCSS](../../theme/components/_dropdown.scss) — Core stylesheet for dropdown components.
- [Source Mixin SCSS](../../theme/config/mixins/_dropdown.scss) — Reusable SCSS mixin for dropdown layout styling.
