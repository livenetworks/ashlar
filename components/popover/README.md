# popover

> Applied to a container via `data-ashlar-popover id="..."`, paired with a `<button data-ashlar-popover-for="...">`.
> On trigger `click`, it sets `popover="manual"` on the container, calls `showPopover()`, sets inline `top`/`left` coordinates, and writes `data-ashlar-popover="open"`.
> On outside `click` or `Escape`, it calls `hidePopover()` and writes `data-ashlar-popover="closed"`.

---

## 1. Philosophy & Mindset

In Ashlar, the core design principle is **orthogonality**. Rather than creating a heavy component that bundles state, positioning algorithms, LIFO click stacks, and styles, `popover` splits them cleanly:

1. **State & Positioning (JavaScript + native Popover API)**: The `popover` script handles binary `open` / `closed` states in the DOM, bridged to the native Popover API (`popover="manual"`, `showPopover()`/`hidePopover()`) purely for top-layer rendering — no ancestor `overflow`/`z-index` can clip or bury it. Because `manual` mode has no native light-dismiss, the script still owns 100% of the behavior: viewport-boundary flip placement, keyboard focus save/restore, and the LIFO (Last-In, First-Out) ESC dismissal stack.
2. **Visual Presentation (CSS)**: Visual layouts, background shadows, and borders are handled in Vanilla CSS. The library ships a premium `@mixin popover` to style popover cards.
3. **Trigger decoupling (HTML)**: Triggers (`data-ashlar-popover-for="popoverId"`) and popover containers (`id="popoverId"`) are bound purely by ID, allowing the trigger button and the popup card to live anywhere in the document.

---

## 2. Minimal Blueprint

Triggers and popovers are paired by ID. Wrap content in a `div` carrying the `data-ashlar-popover` attribute.

```html
<!-- Trigger anywhere -->
<button data-ashlar-popover-for="account-menu">Account</button>

<!-- Popover anywhere — role="dialog", tabindex="-1", and popover="manual" are injected automatically -->
<div data-ashlar-popover id="account-menu">
    <p><strong>user@example.com</strong></p>
    <nav>
        <a href="/settings">Settings</a>
        <a href="/logout">Sign out</a>
    </nav>
</div>
```

### Key Anatomy Rules
- **The Popover wrapper (`data-ashlar-popover`)**: Driven by the value `"open"` (open) and `"closed"` or empty (closed).
- **The Trigger (`data-ashlar-popover-for="id"`)**: Sets `aria-expanded` and manages focus automatically.
- **Visual styling**: Re-apply `@mixin popover` in your SCSS on the popover element.

---

## 3. Declarative API & State Contract

The initialized instance is exposed as `dom.ashlarPopover`, with `open(trigger)`, `close()`, `toggle(trigger)`, and `destroy()` methods, plus `isOpen` and `trigger` properties. **The HTML attribute remains the primary contract** — the instance methods are thin wrappers that ultimately write the same attribute.

Triggers, LIFO click outside handlers, viewport edge flips, and custom scripts all change state by writing the active attribute on the popover element:

```js
const popover = document.getElementById('account-menu');

// Open the popover
popover.setAttribute('data-ashlar-popover', 'open');

// Close the popover
popover.setAttribute('data-ashlar-popover', 'closed');

// Equivalent imperative calls via the instance
popover.ashlarPopover.open();
popover.ashlarPopover.close();

// Read-only state query
popover.ashlarPopover.isOpen; // Returns true/false
```

### Attributes
- `data-ashlar-popover`: Placed on the popover card. Value `"open"` = open; `"closed"` = closed.
- `data-ashlar-popover-for="id"`: Placed on triggers referencing the popover ID.
- `data-ashlar-popover-position="top|bottom|left|right"`: Preferred placement side. Default: `bottom`.
- `data-ashlar-popover-placement`: Set automatically by JS to indicate the *actual* active side after auto-flip is resolved.
- `data-ashlar-floating-stacked`: Set automatically by the shared floating overlay stack on overlays stacked above the first open overlay to suppress duplicate top-layer `::backdrop` scrims.

---

## 4. Transition Events

All events bubble. The dispatch target is the popover element itself.

| Event | Cancelable | `detail` | Dispatched When |
|---|---|---|---|
| **`ashlar-popover:before-open`** | **Yes** | `{ popoverId, target, trigger }` | Before opening. `event.preventDefault()` cancels the transition and reverts the attribute. |
| **`ashlar-popover:open`** | No | `{ popoverId, target, trigger }` | After popover is positioned, classes added, and focus moved. |
| **`ashlar-popover:before-close`** | **Yes** | `{ popoverId, target, trigger }` | Before closing. `event.preventDefault()` cancels the close and reverts the attribute. |
| **`ashlar-popover:close`** | No | `{ popoverId, target, trigger }` | After popover is closed and focus restored back to the trigger. |

```js
// Example: Cancel open transition for unauthorized zones
document.addEventListener('ashlar-popover:before-open', (e) => {
    if (e.detail.popoverId === 'admin-zone' && !currentUser.isAdmin) {
        e.preventDefault(); // Reverts attribute back to "closed"
    }
});
```

---

## 5. Integration Patterns

### A. Position Preferences & Auto-Flip
Preferred placement is easily configured. If there isn't enough room in the viewport, the positioning engine flips the popover to the opposite side:
```html
<div data-ashlar-popover data-ashlar-popover-position="right" id="help-menu">...</div>
```

### B. Nested Popovers (A stays open when B opens)
Opening B from inside A leaves A open. Pressing `ESC` once closes B first, and then A:
```html
<div data-ashlar-popover id="popover-a">
    <button data-ashlar-popover-for="popover-b">Open B</button>
</div>
<div data-ashlar-popover id="popover-b">...</div>
```

### C. Long content — viewport block-size cap
`@mixin popover` never lets the panel grow past the viewport: it caps the block size at `min(var(--popover-max-height, 100dvh), calc(100dvh - 2 * var(--size-md)))` and scrolls inside (`overflow-y: auto`, `overscroll-behavior: contain`). Placement measures that capped size, so a popover with many filter groups opens fully inside the viewport and every group stays reachable. Direct `> ul` / `> nav > ul` lists keep their own `--filter-options-max-height` (`15rem`) cap. Structured popovers (`> header` / `> main` / `> footer`) keep `min(80dvh, 36rem)`, never above the viewport cap, and scroll only `<main>`; `--popover-max-height` does not apply to them.
```scss
// Tighter cap for one popover — a length; the viewport cap still applies
#advanced-filters { --popover-max-height: 30rem; }
```

---

## 6. Integration & Source Files

- **Unified Bundle**: Loaded automatically with the main bundle:
  ```html
  <script src="dist/ashlar.iife.js" defer></script>
  ```
- **Standalone IIFE**: For lightweight pages, load the standalone, self-registering IIFE version:
  ```html
  <script src="components/popover/popover.js" defer></script>
  ```
- **Active Source (ESM)**: Development source is located at [components/popover/src/popover.js](./src/popover.js).

---

## Related
- **[`dropdown`](../dropdown/README.md)** — Menu wrapper adding click-outside/top-layer promotion.
- **[`toggle`](../toggle/README.md)** — Binary disclosure state primitive.

---

## 🔧 Internals

Source: `components/popover/src/popover.js` + shared internal stack `components/core/floating-stack.js`.

### Shared Floating Overlay Stack (`floating-stack.js`)

A window-level `Symbol.for('ashlar.floatingStack')` LIFO stack shared by `popover` and `dropdown` (intentionally not re-exported from `components/core/index.js`). It coordinates:
1. A single `document` `keydown` `Escape` listener (registered only while the stack is non-empty) that ignores `e.defaultPrevented`, `e.isComposing`, and any `dialog:modal` opened after the top overlay (`modalsAtOpen`), then closes only the top-most overlay in LIFO order.
2. Transitive descendant ownership (`getDescendantOverlays` / `isEventInDescendantOverlay`) covering both DOM-nested overlays and sibling/ID-paired overlays triggered from inside an open overlay.
3. Innermost-first cascading close (`closeDescendantOverlays`) when an ancestor overlay closes.
4. Runtime `data-ashlar-floating-stacked` marker syncing (`syncFloatingBackdrops`) on stacked overlays beyond index `0` so CSS suppresses duplicate top-layer `::backdrop` scrims without inline styles.

### `_applyOpen(trigger)` — after the cancelable `before-open` passes

Sets `isOpen = true`, resets `_dismissReason = null`, stores `trigger` (`null` if opened via direct attribute mutation) and `_previousFocus` (`document.activeElement`) → promotes the element to the top layer via `showPopover()` (guarded by `isConnected` and `:popover-open`, so `position: fixed` coordinates are reliable regardless of ancestor `transform`, `contain`, or `overflow: hidden`) → `measureHidden(dom)` for dimensions even if `display: none` (it reads the CSS block-size cap, so the measured panel is never taller than the viewport) → `computePlacement(rect, size, preferred, 8)` writes `top`/`left` inline (unavoidable for floating UI) and `data-ashlar-popover-placement` → `aria-expanded="true"` on trigger → focuses the first visible focusable descendant owned directly by this popover (`el.closest('[data-ashlar-popover]') === self.dom && isVisible(el)`), or the container itself → binds deferred outside-click listener via `setTimeout(0)` checking `isPointInsideOverlay`, `self.trigger`, and `isEventInDescendantOverlay` → binds rAF-throttled `scroll`/`resize` listeners for repositioning while open → calls `pushFloatingOverlay(this._overlayEntry)` → dispatches `ashlar-popover:open`.

### `_applyClose()` — mirror of `_applyOpen`

Captures and resets `_dismissReason`, sets `isOpen = false`, cascades close to open descendant overlays via `closeDescendantOverlays(this._overlayEntry)`, cancels pending `requestAnimationFrame` and `setTimeout` handles, removes outside-click/scroll/resize listeners, clears inline `top`/`left` and `data-ashlar-popover-placement`, sets `aria-expanded="false"`, exits the top layer via `hidePopover()`, removes the entry via `removeFloatingOverlay(this._overlayEntry)` (re-syncing remaining backdrops and detaching the `Escape` listener if empty), then restores focus to `trigger` (falling back to `_previousFocus`) **only if** not `_destroying`, `reason !== 'outside'`, `reason !== 'ancestor'`, and either `reason === 'escape'` or focus was inside the popover prior to closing — outside clicks, ancestor cascade, and `destroy()` never yank focus. Dispatches `ashlar-popover:close`.

### Native Popover API Light Dismiss Synchronization

The component attaches a native `toggle` event listener to the popover element. When `e.target === self.dom` and the browser closes the popover via native light dismiss or `hidePopover()` (`e.newState === 'closed'`), `popover` detects this change and immediately runs `_applyClose()` and updates `data-ashlar-popover="closed"`. This prevents state desynchronization without firing an impossible cancelable `before-close` event (the browser has already completed the closing operation).

### Focus management

A disclosure pattern, not a modal — no Tab trap. Because the popover is promoted to the top layer purely for rendering, it remains in its authored DOM position, so Tab order follows the markup rather than jumping to the end of `<body>`. `tabindex="-1"` and `role="dialog"` are set automatically at construction so the container itself is a valid focus target when there's no focusable child.

### Nested popovers

Outside-click checks `isPointInsideOverlay(self.dom, e)`, `self.trigger.contains(e.target)`, and `isEventInDescendantOverlay(self._overlayEntry, e)`, so interacting inside A's subtree or inside a child overlay B (DOM-nested or sibling/ID-paired) never triggers A's close path. Both overlays join the shared floating stack: LIFO `Escape` closes B first, then A on the next press, while closing A cascades close to B innermost-first via `closeDescendantOverlays`.

### Observer & registration

Two separate `registerComponent` calls wire popover elements (`el.ashlarPopover`) and trigger elements (`el.ashlarPopoverTrigger`) independently — `registerComponent` handles DOM discovery and lifecycle. Attribute reactions on `data-ashlar-popover` evaluate open/closed transitions, dispatch cancelable `before-open` / `before-close` events, and reset `_dismissReason` when `before-close` is canceled. Trigger init sets `aria-haspopup="dialog"`, `aria-expanded="false"`, and `aria-controls` once on attach.

`destroy()` sets `_destroying = true`, removes request and native `toggle` listeners, closes the popover if open (or calls `removeFloatingOverlay` directly if closed), and deletes `dom.ashlarPopover`. Trigger `destroy()` is independent and only removes the trigger's click handler.
