# typewriter

> Attaches to a `<ul>` or `<ol>` of short phrases carrying `data-ashlar-typewriter` and rotates through them one at a time, typing and erasing each item in place with a blinking CSS caret. All phrases remain real list items in the HTML — inactive items receive the native `hidden` attribute while the active item's text is stepped by Unicode code point. Control state lives solely in `data-ashlar-typewriter` (`"running"` | `"paused"`) — zero synthetic DOM, automatic pause on hover/focus/hidden tab, and inert under reduced motion.

## Markup anatomy

```html
<!-- Basic rotating hero subtitle -->
<ul data-ashlar-typewriter>
	<li>ISO 27001 Lead Auditor</li>
	<li>Software Architect</li>
	<li>Founder of Live Networks</li>
</ul>

<!-- Custom typing speed and hold duration -->
<ul data-ashlar-typewriter data-ashlar-typewriter-speed="100" data-ashlar-typewriter-hold="2400">
	<li>Zero runtime dependencies</li>
	<li>DOM-first state surface</li>
	<li>Built on W3C web standards</li>
</ul>
```

## Attribute contract

| Attribute | Role | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-typewriter` | Control state | `"running"` \| `"paused"` | `"running"` | `running` rotates phrases; `paused` stops the timer and displays the current phrase in full. A bare host becomes `"running"` on init. |
| `data-ashlar-typewriter-speed` | Typing speed | `integer` (ms, `>= 10`) | `70` | Milliseconds per typed character. Erasing runs at half this interval (`Math.round(speed / 2)`). |
| `data-ashlar-typewriter-hold` | Hold duration | `integer` (ms, `>= 0`) | `1800` | Milliseconds a completed phrase stays on screen before erasing begins. |

## Events API

| Event | Cancelable | Detail | Description |
|---|---|---|---|
| `ashlar-typewriter:before-pause` | Yes | `{ index: number }` | Fired when `"paused"` is written. `preventDefault()` keeps the rotation running. |
| `ashlar-typewriter:pause` | No | `{ index: number }` | Fired after pausing; the current phrase is shown in full. |
| `ashlar-typewriter:before-resume` | Yes | `{ index: number }` | Fired when `"running"` is written. `preventDefault()` keeps it paused. |
| `ashlar-typewriter:resume` | No | `{ index: number }` | Fired after rotation resumes. |

## CSS custom properties & styling

Included in [typewriter.scss](./typewriter.scss) (bundled in `ashlar-core`):

| Custom property | Default | Purpose |
|---|---|---|
| `--ashlar-typewriter-caret` | `currentColor` | Color of the blinking inline-block caret (`::after`). |

- **Zero layout shift:** The caret is `display: inline-block` with `block-size: 1em`, so an erased (empty) item retains its line height. Reserve `min-block-size` in project CSS if long phrases wrap on narrow screens.
- **No-JS / reduced-motion presentation:** When inert (fewer than 2 items, no JS, or `prefers-reduced-motion: reduce`), the list stays as authored. Style it inline in project CSS if desired:
  `[data-ashlar-typewriter]:not([data-ashlar-typewriter="running"], [data-ashlar-typewriter="paused"]) > li + li::before { content: " · "; }`

## Accessibility & pitfalls

- **Do not add `aria-live`:** Continuously announcing rotating decorative phrases disrupts screen reader users. Inactive items use native `hidden`.
- **WCAG 2.2.2 Pause, Stop, Hide:** Automatically holds on `pointerenter`, `focusin`, and `document.hidden` (without mutating `data-ashlar-typewriter`), and supports explicit pause controls via `setAttribute('data-ashlar-typewriter', 'paused')`.
- **Plain text items only:** Do not nest links or inline markup inside `<li>` items — `textContent` is replaced during typing/erasing.

## Architecture notes

- Source: [src/typewriter.js](./src/typewriter.js), pure Unicode-safe stepping logic in [src/typewriter-model.js](./src/typewriter-model.js).
- Cuts text by Unicode code points (`Array.from(text)`), keeping Cyrillic, accented characters, and emoji intact.
- `destroy()` clears timers, detaches listeners, removes `hidden`, and restores the authored text of every `<li>`.
