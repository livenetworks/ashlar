---
title: Tooltip
summary: Enhances buttons, abbreviations, and clipped controls with hover/focus tooltips—either CSS-only via pseudo-elements or portaled into the browser top layer cleanly.
since: 3.0
category: UI Components
order: 13
---

# Tooltip

> Add `data-ashlar-tooltip="Hint"` for instant CSS-only hover/focus labels—add `data-ashlar-tooltip-enhance` (or combine with `title="..."` on `<abbr>`) when tooltips sit near viewport edges or inside `overflow: hidden` scroll containers so JavaScript renders them into a top-layer portal via `computePlacement`.

## When to use it

- Short non-interactive labels for icon buttons, truncated cells, or `<abbr>` definitions on hover and keyboard focus.
- Inside tables, drawers, or scrolling cards (`data-ashlar-tooltip-enhance`) where parent `overflow` clipping would crop pure CSS `::after` tooltips.
- Use [`popover`](./popover.md) instead whenever the floating element needs buttons, links, forms, or persistent open/close toggle behavior.

## Quick start

Pure CSS baseline needs only `data-ashlar-tooltip` (add `data-ashlar-tooltip-enhance` to escape parent clipping or flip near viewport edges):

```html
<button type="button" class="btn btn-ghost" data-ashlar-tooltip="Save changes" aria-label="Save changes">
	<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-device-floppy"></use></svg>
</button>

<button
	type="button"
	class="btn btn-ghost"
	data-ashlar-tooltip="Delete record"
	data-ashlar-tooltip-enhance
	data-ashlar-tooltip-position="right"
	aria-label="Delete record">
	<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-trash"></use></svg>
</button>
```

## How it works

`tooltip` supports two progressive layers:

1. **Zero-JS CSS baseline:** Elements carrying `[data-ashlar-tooltip]` display a styled CSS `::after` pseudo-element on hover and focus using Ashlar theme CSS—no JavaScript initialization required.
2. **Enhanced Top-Layer Portal:** Elements matching `[data-ashlar-tooltip-enhance]`, `[data-ashlar-tooltip-enhanced]`, or `[data-ashlar-tooltip][title]` register JS handlers:
   - On mount, JS adds `data-ashlar-tooltip-enhanced` so `tooltip.scss` suppresses the CSS `::after` pseudo-element (`content: none`).
   - On `mouseenter` or capture-phase `focus`, JS creates a shared `#ashlar-tooltip-portal` (`popover="manual"`) in `<body>`, promotes it via `showPopover()`, stashes any native `title` attribute (preventing double browser tooltips), appends a `<div class="ashlar-tooltip" id="ashlar-tooltip-N">` node, measures and positions it via `computePlacement` (`6px` gap, writing `data-ashlar-tooltip-placement`), and appends its ID to the trigger's `aria-describedby` (restoring prior values on close).
   - `mouseleave`, capture `blur`, or `Escape` removes the tooltip node, restores `title` and `aria-describedby`, and hides `#ashlar-tooltip-portal`.

> [!NOTE]
> `tooltip.js` links triggers via `aria-describedby` pointing to `<div class="ashlar-tooltip" id="...">` without assigning `role="tooltip"` on the portal node, and `computePlacement` writes only the base side (`"top"`, `"bottom"`, `"left"`, `"right"`) into `data-ashlar-tooltip-placement`.

## Examples

### Semantic abbreviation with `title` fallback

Combine `data-ashlar-tooltip` with `title` on `<abbr>`—JS upgrades it automatically, reads `title` text when `data-ashlar-tooltip` is bare, and suppresses the browser's delayed default tooltip:

```html
<p>
	Ensure your server sends valid
	<abbr data-ashlar-tooltip tabindex="0" title="Cross-Origin Resource Sharing">CORS</abbr>
	headers.
</p>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-tooltip` *(author)* | Trigger element | Tooltip text string (or bare when `title` provides text) | — | Text content rendered in the tooltip bubble. |
| `data-ashlar-tooltip-enhance` *(author)* | Trigger element or container | Marker | — | Enables JS top-layer portal positioning (`#ashlar-tooltip-portal`). |
| `data-ashlar-tooltip-position` *(author)* | Enhanced trigger | `"top"`, `"bottom"`, `"left"`, `"right"` with optional `"-start"` or `"-end"` | `"top"` | Preferred placement before viewport collision fallback. |
| `data-ashlar-tooltip-enhanced` *(runtime)* | Enhanced trigger | Marker | Added by JS | Disables the pure-CSS `::after` pseudo-element while JS renders `.ashlar-tooltip`. |
| `data-ashlar-tooltip-placement` *(runtime)* | Active `.ashlar-tooltip` node | `"top"` \| `"bottom"` \| `"left"` \| `"right"` | — | Computed winning side applied to the rendered portal bubble. |
| `title` *(author)* | Trigger (`<abbr>`, etc.) | String | — | Fallback tooltip text when `data-ashlar-tooltip` is empty; stashed while visible and restored on hide. |

### Events

`tooltip` listens to and dispatches no custom `ashlar-tooltip:*` events (closes on `Escape` and hides automatically on `mouseleave`/`blur`).

### JavaScript API

Enhanced triggers expose `el.ashlarTooltipEnhance`.

| Member | Description |
|---|---|
| `destroy()` | Detaches hover/focus listeners, hides active portal if triggered by this element, removes runtime marker attributes, and cleans up `el.ashlarTooltipEnhance`. |

## Accessibility

- Tooltips must **never** replace button accessible names—always keep `aria-label` (or visible text) on icon-only `<button>` elements.
- Because keyboard users trigger enhanced tooltips via focus (`focusin`), non-interactive inline tags like `<abbr>` or `<span>` require `tabindex="0"` to be reachable by `Tab`.
- Avoid placing tooltips on `<button disabled>`—disabled form controls block pointer events in browsers; use interactive controls or descriptive inline text instead.

## Common mistakes

- Using pure-CSS `data-ashlar-tooltip` (without `data-ashlar-tooltip-enhance`) inside `.table-container` or overflow-clipped panels → CSS `::after` gets clipped by `overflow: clip`/`hidden` → add `data-ashlar-tooltip-enhance`.
- Putting interactive links or clickable buttons inside `data-ashlar-tooltip` → tooltips accept plain text only (`textContent`) and portal has `pointer-events: none` → use [`popover`](./popover.md) for interactive content.

## Related

- [Positioning](./positioning.md) — powers viewport placement and auto-flip calculations.
- [Popover](./popover.md) — interactive anchored floating panels.
- [Confirm](./confirm.md) — two-click confirm buttons compatible with `data-ashlar-tooltip`.
