---
title: Count
summary: Viewport-triggered count-up animation for numeric figures that preserves authored text for SEO and reduced motion.
since: 3.0
category: UI Components
order: 64
---

# Count

> Add `data-ashlar-count` to a `<data value="...">` (or numeric element) to count smoothly from zero once when it scrolls into view, then restore the exact authored text.

## When to use it

- Hero metrics and KPI figures that benefit from a subtle entrance count-up on scroll.
- Never use on years, phone numbers, IDs, or codes.
- For static locale-aware numbers without animation, use [Number](./number.md).

## Quick start

```html
<strong><data value="7993" data-ashlar-count>7,993</data>+</strong>
```

## How it works

The authored HTML holds the real number from the start, so search crawlers, no-JS visitors, and `prefers-reduced-motion: reduce` users immediately see the final figure.

When `data-ashlar-count` is `"idle"` (the default), a shared `IntersectionObserver` (`threshold: 0.4`) watches the host. Once visible, `count` resolves the target number from `value`, `data-ashlar-value`, or locale-parsed text, emits cancelable `ashlar-count:before-start`, animates via `requestAnimationFrame` with an ease-out cubic curve formatted for the element's locale, sets `data-ashlar-count="done"`, restores the original text verbatim, and emits `ashlar-count:done`.

If the page language changes (`ashlar-core:locale-change`), `count` re-formats the target figure for the new locale.

## Examples

### Combining with Number and custom duration

Keep static locale formatting synced alongside a slower animation, or re-arm the count by setting `data-ashlar-count="idle"`.

```html
<strong><data value="1250.5" data-ashlar-count data-ashlar-count-duration="2400" data-ashlar-number>1,250.5</data></strong>
```

```js
document.querySelector('[data-ashlar-count]').setAttribute('data-ashlar-count', 'idle');
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-count` | `<data>` / inline element | `idle` \| `done` (author / runtime) | `idle` | Runtime writes `"done"` after counting or skipping; author may write `"idle"` to re-arm. |
| `data-ashlar-count-duration` | host | integer `>= 0` ms (author) | `1600` | Animation duration; `0` jumps straight to `"done"`. |
| `value` / `data-ashlar-value` | `<data>` / host | number string (author) | — | Machine-readable target value; takes precedence over parsing `textContent`. |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-count:before-start` | emits | **yes** | `{ value }` | When the element scrolls into view before counting begins; `preventDefault()` skips to `"done"`. |
| `ashlar-count:start` | emits | no | `{ value }` | When the count animation begins. |
| `ashlar-count:done` | emits | no | `{ value }` | When `"done"` is reached and final text is restored (`value` is `null` if non-numeric). |

### JavaScript API

Available on the host element as `el.ashlarCount`.

| Member | Description |
|---|---|
| `duration` | Live getter for the configured animation duration in milliseconds. |
| `isRunning` | `true` while a `requestAnimationFrame` count is active. |
| `destroy()` | Stops any running frame, restores authored text, unobserves the element, and cleans up. |

## Accessibility

Because the final value is present in HTML before JavaScript runs and restored verbatim when done, screen readers read the true number rather than intermediate animation frames. Users with `prefers-reduced-motion: reduce` skip directly to `"done"` without motion. Set `font-variant-numeric: tabular-nums` (or `.tabular-nums`) so digits do not jitter horizontally while counting.

## Common mistakes

- Placing suffixes like `+` or `%` inside the `data-ashlar-count` element → the animation overwrites inner text on each frame → keep `+` or `%` outside `<data>` (`<data value="99" data-ashlar-count>99</data>%`).
- Counting years (`2026`) or order numbers → confusing motion on non-quantities → only count true quantities.

## Related

- [Number](./number.md) — locale-aware formatting for inputs and numeric text.
- [Reveal](./reveal.md) — one-time viewport fade-and-rise animation.
- [Core](./core.md) — provides `prefersReducedMotion()`, `getLocale()`, and `formatNumber()`.
