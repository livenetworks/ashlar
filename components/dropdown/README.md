# dropdown

> Applied to a `<div data-ashlar-dropdown>` wrapper enclosing a trigger button and a `<ul data-ashlar-toggle>` menu.
> When the menu emits `ashlar-toggle:open`, it sets `popover="manual"` on the menu, calls `showPopover()`, and calculates inline `top`/`left` coordinates.
> On outside `click` or `Escape` key, it sets `setAttribute('data-ashlar-toggle', 'close')` on the menu.

---

## 1. Philosophy & The Dropdown Mindset

In Ashlar, the core design principle is **orthogonality**. Rather than creating a heavy component that bundles state, LIFO click stacks, top-layer contexts, and styles, `dropdown` splits them cleanly:

1. **State Primitive (`toggle`)**: Open/close state lives entirely on the inner `data-ashlar-toggle` attribute on the menu. `dropdown` does not re-implement state; it is a thin behavior layer on top.
2. **Behavior & Positioning (JavaScript)**: The `dropdown` coordinator handles click-outside detection, viewport resize closures (which makes absolute positioning unreliable), top-layer promotion via the native Popover API (`popover="manual"`) to escape parent `overflow: hidden` clips and stacking contexts, and scroll position tracking.
3. **Visual Presentation (CSS)**: Visual layouts, background shadows, and borders are handled in Vanilla CSS. The library ships mixins like `@include dropdown`, `@include dropdown-menu`, and `@include menu-items` to style the wrapper, floating popup, and menu rows, mapped directly to `.dropdown` and `.menu-items` classes.

---

## 2. Minimal Blueprint

Triggers and dropdown menus are paired by ID inside a wrapper container. Inactive menus are hidden via `toggle` default rules. Visual presentation comes from the `.dropdown` class (bound to `@mixin dropdown-menu` in SCSS).

```html
<!-- The Wrapper -->
<div data-ashlar-dropdown>
    <!-- The Trigger -->
    <button type="button" data-ashlar-toggle-for="options-menu" class="btn">Options</button>
    
    <!-- The Menu (State Primitive) -->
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

### Key Anatomy Rules
- **The Wrapper (`data-ashlar-dropdown`)**: Creates the dropdown coordinator instance.
- **The Trigger (`data-ashlar-toggle-for="id"`)**: Standard `toggle` button. ARIA attributes `aria-haspopup="menu"` and `aria-expanded` are synced automatically.
- **The Menu (`data-ashlar-toggle class="dropdown"`)**: Standard `toggle` element carrying the `.dropdown` class (bound to `@mixin dropdown-menu`, as is the `[data-ashlar-dropdown-menu]` marker auto-injected by JS at init). Value `open` represents open; anything else is closed. Role `menu` is auto-injected on `<ul>`, `role="none"` on `<li>`, and `role="menuitem"` with roving `tabindex` on interactive child buttons/anchors.
- **Action Forms & Menu Items**: Menu rows (`<a>`, `<button>`, or `<form action="..." method="POST"><button type="submit">`) share identical geometry, padding (`--padding-y`, `--padding-x`), gap, and hover ink via `@mixin menu-items`. Semantic status classes (`.success`, `.error`, `.warning`, `.info`) tint item text and hover washes automatically.

---

## 3. Declarative API & State Contract

There are no imperative JavaScript methods (like `open()` or `close()`) on the coordinator instance. **The HTML attribute is the sole contract.** 

Outside clicks, window resizes, triggers, and custom scripts all change state by writing the active attribute on the inner menu element:

```js
const wrapper = document.querySelector('[data-ashlar-dropdown]');
const menu = wrapper.querySelector('[data-ashlar-toggle]');

// Open the menu (dropdown promotes it to the top layer and positions it automatically)
menu.setAttribute('data-ashlar-toggle', 'open');

// Close the menu
menu.setAttribute('data-ashlar-toggle', 'close');

// Cleanup the coordinator instance
wrapper.ashlarDropdown.destroy();
```

### Attributes
- `data-ashlar-dropdown`: Placed on the wrapper element to create the coordinator.
- `data-ashlar-dropdown-position`: Placed on the wrapper element to configure target placement (e.g. `"bottom-start"`, `"bottom-end"`, default: `"bottom-end"`).
- `data-ashlar-dropdown-placement`: Dynamically set on the menu element by JS with the computed winning placement.
- `data-ashlar-floating-stacked`: Dynamically set on the menu element by the shared floating overlay stack when stacked above another open overlay to suppress duplicate top-layer `::backdrop` scrims.
- `data-ashlar-toggle-for="id"`: Placed on trigger referencing the menu ID.
- `data-ashlar-toggle`: Placed on the menu element. Value `"open"` = open; anything else = closed.

---

## 4. Transition Events

All events bubble. The dispatch target is the inner menu element.

| Event | Bubbles | Detail | Dispatched When |
|---|---|---|---|
| **`ashlar-dropdown:open`** | Yes | `{ target: menuElement }` | After top-layer promotion and positioning are complete. |
| **`ashlar-dropdown:close`** | Yes | `{ target: menuElement }` | After menu is closed, exits the top layer, and outside listeners removed. |

*Note*: Open/close state is managed by `toggle`. Use `ashlar-toggle:before-open` / `ashlar-toggle:before-close` to cancel transitions.

```js
// Example: React to dropdown open
document.addEventListener('ashlar-dropdown:open', (e) => {
    console.log('Active dropdown:', e.detail.target.id);
});
```

---

## 5. Behavior, Positioning & Keyboard Navigation

- **Top-Layer Promotion**: On open, the menu is shown via the native Popover API (`showPopover()`), which renders it in the browser's top layer — escaping ancestor `overflow: hidden` clipping and stacking contexts without moving it in the DOM. `popover="manual"` keeps dismissal entirely under `dropdown`'s own control (no native light-dismiss).
- **Positioning**: Reads `data-ashlar-dropdown-position` (default: `"bottom-end"`). It opens aligned to the trigger, automatically flips if space is constrained, and reflects the winning placement in `data-ashlar-dropdown-placement`.
- **Scroll & Resize Tracking**: Repositions automatically on every scroll to track the trigger. A window viewport resize closes the menu to prevent layout misalignments.
- **Native Popover Toggle Sync**: Listens for the menu's native `toggle` event (`e.newState === 'closed'`) so browser-initiated `hidePopover()` calls immediately synchronize `data-ashlar-toggle="close"`.
- **ARIA Semantics & Structure**: `role="menu"` is set on the `<ul>`, `role="none"` on each `<li>` owned by this menu, and `role="menuitem"` with roving `tabindex` (`0` on active/first, `-1` on siblings) on inner `<button>` and `<a href>` elements scoped strictly to the owning menu (`!el.closest('[data-ashlar-popover]')`). All of this is injected and managed dynamically by JS — authors do not need to annotate children manually.
- **ARIA APG Keyboard Navigation** (filtered to visible items via `isVisible`):
  - `ArrowDown` / `ArrowUp` on the trigger opens the menu and focuses the first/last visible menu item.
  - Inside the menu, `ArrowDown` and `ArrowUp` rove focus cyclically across visible interactive items (`<button>`, `<a href>`).
  - `Home` / `End` immediately jump to the first / last visible menu item.
  - `Escape` is handled by the shared LIFO floating overlay stack (`core/floating-stack.js`), closing the top-most active overlay (`data-ashlar-toggle="close"`), respecting inner `e.preventDefault()` and any `dialog:modal` opened above it, and returning focus to the trigger button (whereas outside clicks, resize-close, ancestor cascade, and `destroy()` never yank focus).
  - `Tab` returns focus to the trigger button and closes the menu, allowing the native Tab flow to advance to the next page element seamlessly.

---

## 6. Integration & Source Files

- **Unified Bundle**: Loaded automatically with the main bundle:
  ```html
  <script src="dist/ashlar.iife.js" defer></script>
  ```
- **Standalone IIFE**: For lightweight pages, load the standalone, self-registering IIFE version:
  ```html
  <script src="components/dropdown/dropdown.js" defer></script>
  ```
- **Active Source (ESM)**: Development source is located at [src/dropdown.js](./src/dropdown.js).

---

## Related
- **[`toggle`](../toggle/README.md)** — Binary disclosure state primitive.
- **[`popover`](../popover/README.md)** — Viewport-aware click-triggered rich-content overlays.

---

## 🔧 Internals

Source: `components/dropdown/src/dropdown.js` + shared internal stack `components/core/floating-stack.js`. Each `[data-ashlar-dropdown]` gets an `AshlarDropdown` instance at `element.ashlarDropdown` (`dom` the wrapper, `toggleEl` the menu, `triggerBtn`, `_overlayEntry`, plus the bound outside-click / scroll-reposition / resize-close / keydown / native `toggle` handles, cleared on close and destroy).

### Dependency on toggle

Dropdown does not manage open/close state itself — it listens for `ashlar-toggle:open`/`ashlar-toggle:close` on the inner `[data-ashlar-toggle]` menu and runs top-layer/positioning/listener-lifecycle steps in response. This is the library's **Presentation Coordinator** pattern layered on a state primitive; see [Coordinator Doctrine Reference](../../docs/architecture/coordinator.md).

### Top-layer + placement

The menu carries `popover="manual"` (set at construction). On `ashlar-toggle:open`: `showPopover()` promotes it to the browser's top layer — escaping ancestor `overflow: hidden` clips and stacking contexts without moving it in the DOM — then `_reposition()` measures and places it. On `ashlar-toggle:close`: open descendant overlays cascade closed innermost-first (`closeDescendantOverlays`), the inline `top`/`left` and `data-ashlar-dropdown-placement` are cleared, and `hidePopover()` retracts it (guarded by `:popover-open`, since a menu opened at boot via persisted/static state was never shown through `showPopover()`).

`_reposition()` reads the trigger's bounding rect, measures the menu via `measureHidden` (core's hidden-safe dimension read), and calls `computePlacement(rect, size, position, gap)` — `gap` from the `--size-xs` token, `position` from `data-ashlar-dropdown-position` (default `'bottom-end'`). `computePlacement` flips if there's no room (alignment preserved through the flip) and clamps to the viewport.

### Listener lifecycle

`ashlar-toggle:open`/`ashlar-toggle:close`, native `toggle` (syncing `e.newState === 'closed'` back to `data-ashlar-toggle="close"`), and `keydown` (`Tab` and arrow/`Home`/`End` menu navigation) are bound at construction and removed at `destroy()`. On open only: an outside-click listener on `document` (deferred one tick via `setTimeout(0)` checking wrapper containment, `isPointInsideOverlay`, and `isEventInDescendantOverlay`), a rAF-throttled `scroll` listener on `window` (reposition), a `resize` listener on `window` (close — resize makes fixed-position coordinates stale), and registration on the shared floating overlay stack (`pushFloatingOverlay` / `removeFloatingOverlay`) for LIFO `Escape`, `closeDescendantOverlays` cascade, and `data-ashlar-floating-stacked` backdrop marker syncing. All open-phase listeners and stack membership are removed on close.

### Registration & lifecycle

Registered via `core`'s shared `registerComponent` lifecycle observer (`data-ashlar-dropdown` → `ashlarDropdown`), which handles auto-initialization on subtree additions, declared attribute contract tracking, and `destroy()` teardown on removal.
