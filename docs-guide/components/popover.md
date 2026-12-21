---
title: Popover
summary: Displays anchored top-layer floating panels using the native Popover API with automatic placement flipping, scroll repositioning, and Escape stack dismissal.
since: 3.0
category: UI Components
order: 12
---

# Popover

> Pair `<button data-ashlar-popover-for="my-popover">` with `<div data-ashlar-popover id="my-popover">` to open rich floating content in the browser's top layer—automatically anchored to the trigger without parent `overflow: hidden` clipping or focus traps.

## When to use it

- Filter panels, user account cards, inline edit popups, or contextual actions anchored to a button.
- Nested floating panels where pressing `Escape` should dismiss only the top-most open popover (LIFO stack).
- Use [`modal`](./modal.md) instead when background interaction must be blocked with a focus trap and backdrop.
- Use [`dropdown`](./dropdown.md) for action menus (`role="menu"`) or [`tooltip`](./tooltip.md) for brief non-interactive hover/focus hints.

## Quick start

Link trigger and panel via matching IDs (`data-ashlar-popover-for` → `id`):

```html
<button type="button" class="btn" data-ashlar-popover-for="profile-menu">
	Account
</button>

<div id="profile-menu" data-ashlar-popover>
	<p>Signed in as <strong>Elena</strong></p>
	<a href="/settings">Account settings</a>
</div>
```

## How it works

`popover` registers both `[data-ashlar-popover]` panels and `[data-ashlar-popover-for]` trigger buttons. On mount, the trigger receives `aria-haspopup="dialog"`, `aria-controls="<id>"`, and `aria-expanded="false"`, while the panel receives defaults of `popover="manual"`, `role="dialog"`, and `tabindex="-1"` if not already authored.

Clicking a trigger records itself as `trigger` and toggles `data-ashlar-popover` between `"open"` and `"closed"` (any value other than `"open"` is treated as closed). When opening:
1. It emits cancelable `ashlar-popover:before-open`.
2. Calls `showPopover()` to promote the panel into the browser's top layer, escaping ancestor clipping and `z-index` stacking contexts.
3. Measures dimensions with `measureHidden` and calculates `top`/`left` via `computePlacement` (using `data-ashlar-popover-position` with an `8px` gap), setting `data-ashlar-popover-placement` to the winning side (`"top"`, `"bottom"`, `"left"`, or `"right"`).
4. Focuses the first visible interactive child owned by this popover (or the popover container itself), pushes itself onto the shared LIFO `Escape` stack (shared across `Popover` and `Dropdown`, respecting inner `preventDefault()` and any modal `<dialog>` opened above it), binds outside-click dismissal, and tracks scroll/resize with `requestAnimationFrame` repositioning before emitting `ashlar-popover:open`.

Closing (`Escape`, outside click, ancestor cascade, or setting `data-ashlar-popover="closed"`) emits cancelable `ashlar-popover:before-close`, cascades close to any open child overlays triggered from inside it, calls `hidePopover()`, clears inline `top`/`left`, restores focus to the trigger when closed via `Escape` or from inside (outside clicks, ancestor cascade, and `destroy()` keep user focus where clicked), and emits `ashlar-popover:close`. If the browser closes the popover directly via native `hidePopover()`, the native `toggle` listener syncs `data-ashlar-popover="closed"` automatically.

**Height cap.** A popover never grows taller than the viewport. Its block size is capped at `min(var(--popover-max-height, 100dvh), calc(100dvh - 2 * var(--size-md)))`, and longer content scrolls inside the panel. Placement measures the capped size, so the panel always opens fully on screen. Set `--popover-max-height` on one popover to make it shorter; it can only tighten the cap. Lists placed directly in the popover (`> ul`, `> nav > ul`) keep their own `--filter-options-max-height` (`15rem`) scroll cap. A structured popover (`<header>` / `<main>` / `<footer>`) keeps `min(80dvh, 36rem)`, never above the viewport cap, scrolls only `<main>`, and ignores `--popover-max-height`.

> [!NOTE]
> While the attribute schema enum declares `"open"` and `"close"`, the runtime implementation writes `"closed"` when closing and checks `=== "open"` when opening. Author either `"closed"` or omit the value for initially closed panels, and prefer `"closed"` in custom CSS/JS checks.

## Examples

### Preferred placement and alignment

Set `data-ashlar-popover-position` to any supported side/alignment; if viewport space runs out, it flips automatically:

```html
<button type="button" class="btn btn-outline" data-ashlar-popover-for="filters-popover">
	Filters
</button>

<div id="filters-popover" data-ashlar-popover data-ashlar-popover-position="bottom-end">
	<form data-ashlar-form>
		<label><input type="checkbox" name="active"> Active only</label>
		<button type="submit" class="btn btn-sm">Apply</button>
	</form>
</div>
```

### Opening programmatically from a coordinator

Pass a custom anchor `trigger` via `ashlar-popover:request-open` so non-trigger scripts can position the popover cleanly:

```html
<script>
	const popoverEl = document.getElementById('filters-popover');
	const anchorBtn = document.querySelector('[data-ashlar-popover-for="filters-popover"]');
	popoverEl.dispatchEvent(new CustomEvent('ashlar-popover:request-open', {
		bubbles: true,
		detail: { trigger: anchorBtn }
	}));
</script>
```

### A shorter cap for one popover

`--popover-max-height` takes a length and can only make the panel shorter; the viewport cap still applies.

```scss
#filters-popover { --popover-max-height: 30rem; }
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-popover` *(author & runtime, observable)* | Panel container | `"open"` \| `"closed"` (schema declares `"open"` \| `"close"`) | `"closed"` | Controls panel open/closed state. |
| `data-ashlar-popover-for` *(author)* | Trigger element | Target popover `id` string | — | Connects a clickable button to toggle the target panel. |
| `data-ashlar-popover-position` *(author)* | Panel container | `"top"`, `"bottom"`, `"left"`, `"right"` with optional `"-start"` or `"-end"` | `"bottom"` | Preferred placement relative to the trigger before viewport collision fallback. |
| `data-ashlar-popover-placement` *(runtime)* | Panel container | `"top"` \| `"bottom"` \| `"left"` \| `"right"` | — | Written at runtime to reflect the winning placement side (`measureHidden` + `computePlacement`), cleared on close. |
| `data-ashlar-floating-stacked` *(runtime)* | Panel container | Presence | — | Applied at runtime to overlays stacked above the first open overlay so CSS suppresses duplicate top-layer `::backdrop` scrims. |
| `popover` *(author or runtime)* | Panel container | Native HTML popover mode | `"manual"` | Set to `"manual"` if omitted so Ashlar owns open/close/Escape order. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-popover:request-open` | *(listens)* | `{ trigger? }` | Requests opening, optionally anchoring to `trigger`. |
| `ashlar-popover:request-close` | *(listens)* | `—` | Requests closing. |
| `ashlar-popover:request-toggle` | *(listens)* | `{ trigger? }` | Requests toggling open/closed state. |
| `ashlar-popover:before-open` | Yes | `{ popoverId, target, trigger }` | After `data-ashlar-popover="open"` before displaying or positioning. |
| `ashlar-popover:open` | No | `{ popoverId, target, trigger }` | Once promoted to top layer, positioned, and focused. |
| `ashlar-popover:before-close` | Yes | `{ popoverId, target, trigger }` | Before closing; canceling restores `"open"`. |
| `ashlar-popover:close` | No | `{ popoverId, target, trigger }` | After hiding, clearing inline coordinates, and restoring trigger focus if applicable. |

### JavaScript API

Panels expose `el.ashlarPopover`; triggers expose `triggerEl.ashlarPopoverTrigger`.

| Member | Description |
|---|---|
| `isOpen` | Boolean open state. |
| `trigger` | Current trigger element (`HTMLElement` or `null`). |
| `open(trigger?)` / `close()` / `toggle(trigger?)` | Convenience methods that write `data-ashlar-popover` (`"open"` / `"closed"`). |
| `destroy()` *(panel & trigger)* | Detaches listeners, closes if open, and removes instance reference. |

## Accessibility

- Automatically sets `role="dialog"` and `tabindex="-1"` on the panel and `aria-haspopup="dialog"`, `aria-controls`, and `aria-expanded` on the trigger unless authored otherwise.
- Deliberately **does not trap focus**—users can `Tab` naturally from inside the popover back onto the document, or press `Escape` to close the top-most open popover and return focus to its trigger.
- Give interactive popovers an accessible heading or `aria-label`.

## Common mistakes

- Setting manual inline `style="top: ...; left: ..."` on `[data-ashlar-popover]` → overwritten on open and cleared on close → set preferred side via `data-ashlar-popover-position` instead.
- Mismatching `data-ashlar-popover-for="filters"` with `id="filter-panel"` → trigger clicks silently do nothing → verify exact ID match.
- Using `popover` for confirmation dialogs that must block background clicks → `popover` is non-modal and closes on outside click → use [`modal`](./modal.md).
- Setting `max-block-size: none` or `overflow: visible` on a popover → content taller than the viewport is pinned to the top edge and its end becomes unreachable → tighten the cap with `--popover-max-height` instead.
- Authoring a filter popover away from its trigger → it still opens and filters, but the trigger never shows the active-filter look (CSS reads the popover right after the trigger) → place the popover immediately after its button (see [Filter](./filter.md)).

## Related

- [Positioning](./positioning.md) — underlying placement and hidden-measurement service.
- [Dropdown](./dropdown.md) — contextual action and select-style menus.
- [Tooltip](./tooltip.md) — short hover/focus text hints.
- [Modal](./modal.md) — blocking dialogs with focus trap and backdrop.
