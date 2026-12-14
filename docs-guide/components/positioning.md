---
title: Positioning
summary: Calculates viewport-clamped floating coordinates with collision flip fallbacks and measures hidden elements without layout flicker.
since: 3.0
category: Runtime Utilities
order: 13
---

# Positioning

> **Runtime utility (JavaScript API, not an HTML UI component)** — `computePlacement` and `measureHidden` calculate viewport-safe coordinates for floating overlays so menus flip cleanly near screen edges. Built-in overlays ([Popover](./popover.md), [Dropdown](./dropdown.md), [Tooltip](./tooltip.md)) already call this automatically.

## When to use it

- Building custom floating overlays or menus anchored to a trigger button's bounding box.
- Measuring collapsed (`display: none`) floating panels before displaying them so coordinates are accurate on the very first frame.
- Not needed directly when using built-in components like [`popover`](./popover.md), [`dropdown`](./dropdown.md), or [`tooltip`](./tooltip.md), which already invoke it for you.

## Quick start

Import both functions from `core`, measure the floating panel, and apply the computed viewport `top`/`left`:

```javascript
import { computePlacement, measureHidden } from '@livenetworks/ashlar';

const anchor = document.getElementById('menu-btn');
const panel = document.getElementById('menu-panel');

const size = measureHidden(panel);
const { top, left, placement } = computePlacement(
	anchor.getBoundingClientRect(),
	size,
	'bottom-start',
	8
);

panel.style.top = `${top}px`;
panel.style.left = `${left}px`;
panel.dataset.side = placement; // 'top' | 'bottom' | 'left' | 'right'
```

## How it works

`positioning.js` intentionally separates pure math from DOM mutation:

- **`computePlacement(anchorRect, floatingSize, preferred, offset)`** inspects `window.innerWidth` / `window.innerHeight` and tries the preferred side first (`bottom` → `top` → `right` → `left`, and corresponding opposite-first chains for `top`, `left`, `right`). Any `-start` or `-end` alignment suffix (`bottom-end`, `right-start`) is preserved across the fallback chain. After picking the first side that fits on the main axis (or falling back to the preferred side if none fit), it clamps `top` and `left` within `[0, viewport - size]` (pinning to `0` if the panel exceeds the viewport). The returned `placement` always reports the base winning side without alignment suffix (`"top"`, `"bottom"`, `"left"`, or `"right"`).
- **`measureHidden(el)`** briefly overrides inline `visibility: hidden`, `display: block`, and `position: fixed` to read `offsetWidth` and `offsetHeight` without visible flash, then restores the element's exact prior inline properties before returning.

Because `computePlacement` returns viewport coordinates, floating elements must use `position: fixed` in CSS (typically combined with the native Popover API top layer to bypass ancestor `transform` or `overflow: hidden` traps).

## Contract

### Attributes

`positioning` reads and defines no HTML attributes.

### Events

`positioning` listens to and dispatches no DOM events.

### JavaScript API

Exported by `components/core/positioning.js` and re-exported through [`core`](./core.md).

| Member | Description |
|---|---|
| `computePlacement(anchorRect, floatingSize, preferred, offset)` | Returns `{ top, left, placement }` in viewport pixels (`offset` defaults to `4` if omitted/non-numeric; `preferred` defaults to `'bottom'`). Supported values: `top`, `bottom`, `left`, `right` plus optional `-start` / `-end`. |
| `measureHidden(el)` | Returns `{ width, height }` in pixels for hidden elements (or `{ width: 0, height: 0 }` when `el` is falsy), restoring inline styles immediately afterward. |

## Accessibility

Position calculation leaves DOM order and focus behavior unchanged—pair it with top-layer promotion (`showPopover()`), keyboard dismissal (`Escape`), and appropriate ARIA relationships (`aria-controls`, `aria-expanded`) as implemented in [`popover`](./popover.md) and [`tooltip`](./tooltip.md).

## Common mistakes

- Using `position: absolute` inside a scrolled or `position: relative` ancestor with coordinates from `computePlacement` → `computePlacement` returns viewport-relative coordinates, causing panels to shift away from the anchor → style positioned elements with `position: fixed` (or use `popover="manual"` top-layer promotion).
- Checking `coords.placement === 'bottom-end'` when flipping alignment → `placement` strips alignment and returns only `'top' | 'bottom' | 'left' | 'right'`.

## Related

- [Core](./core.md) — shared runtime index exporting `positioning` helpers.
- [Popover](./popover.md) — uses `computePlacement` and `measureHidden` with `8px` offset.
- [Dropdown](./dropdown.md) and [Tooltip](./tooltip.md) — sibling floating components powered by `positioning`.
