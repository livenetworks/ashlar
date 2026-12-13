---
name: count
classification: simple
status: stable
domain: frontend
summary: Counts a number up from zero when it scrolls into view, formatted for the page locale, then restores the authored text exactly.
source: components/count/src/count.js
tags: [presentation, landing, number, count-up, scroll, animation]
---

# 🔢 count

> **Classification:** 🟢 Simple component / Presentation decorator
> Animates a figure from 0 to its value the first time it enters the viewport. The server-rendered text is the final state: crawlers, no-JS visitors and reduced-motion users read the real number, and the authored text is put back when the count ends.

---

## 1. Core Behavior & Responsibility

Source: [`components/count/src/count.js`](../../components/count/src/count.js), pure logic in [`count-model.js`](../../components/count/src/count-model.js).

*   **Target value:** read from the host's `value` attribute (`<data value="20">`), `data-ashlar-value`, or, failing that, parsed from its text with the page locale's separators (`1.250,5` → 1250.5 in `mk`).
*   **Locale reactivity:** listens to `ashlar-core:locale-change` (`ensureLocaleObserver()`) so changing `<html lang="...">` re-formats the figure immediately and updates the restored text. Can also be combined directly with [`number`](./number.md) on the same element (`<data value="7993" data-ashlar-count data-ashlar-number>`).
*   **Trigger:** one shared `IntersectionObserver` (40 % visible). Each host counts once, then writes `done`.
*   **Frames:** `requestAnimationFrame`, ease-out cubic, numbers formatted with the locale of the closest `[lang]` and the target's decimal count.
*   **End state:** the authored text (`20`, `1.250,5`, `{{YEAR}}`-built values) is restored verbatim, so suffixes outside the host (`<data>20</data>+`) never jump.
*   **Reduced motion / zero duration / no value:** skips straight to `done`.

---

## 2. Minimal HTML Markup & Usage Variants

```html
<!-- Preferred: machine value on <data> -->
<strong><data value="20" data-ashlar-count>20</data>+</strong>

<!-- Combined with number (stays in sync on locale change) -->
<strong><data value="7993" data-ashlar-count data-ashlar-number>7,993</data>+</strong>

<!-- Value parsed from the text, slower count -->
<span data-ashlar-count data-ashlar-count-duration="2400">1.250</span>

<!-- Re-arm from a coordinator: counts again next time it is in view -->
<script>el.setAttribute('data-ashlar-count', 'idle');</script>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-count` | any (prefer `<data>`) | `"idle"` \| `"done"` | `"idle"` | Control state. `idle`: armed, counts when it enters the viewport. `done`: final value shown. Write `idle` to re-arm. |
| `data-ashlar-count-duration` | host | `Number` (ms, ≥ 0) | `1600` | Count duration. `0` shows the value at once. |
| `value` | `<data>` host | `Number` | — | Target value; overrides text parsing. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-count:before-start` | Emits | Yes | Host entered the viewport; about to count. `preventDefault()` shows the final value without animating. | `{ value: number }` |
| `ashlar-count:start` | Emits | No | Counting started. | `{ value: number }` |
| `ashlar-count:done` | Emits | No | Final value shown (after a count, a skip, or a direct `done` write). | `{ value: number \| null }` |

---

## 4. CSS Styling & Behavioral Concept

No stylesheet. Give the figure `font-variant-numeric: tabular-nums` so digits do not jitter while counting.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- The text is real content: screen readers and search engines read the authored value, never an intermediate frame (counting only starts once the element is on screen).
- Respects `prefers-reduced-motion: reduce`.

> [!CAUTION]
> 1. **Keep suffixes outside the host.** `<data value="20" data-ashlar-count>20</data>+` — text inside the host is replaced while counting.
> 2. **Do not count non-numbers.** Years, phone numbers and codes are labels, not quantities.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant IO as IntersectionObserver
    participant C as count
    IO->>C: host 40% visible
    C->>C: emit ashlar-count:before-start (cancelable)
    alt cancelled / reduced motion / duration 0
        C->>C: data-ashlar-count="done"
    else
        C->>C: emit ashlar-count:start, rAF frames
        C->>C: data-ashlar-count="done"
    end
    C->>C: restore authored text, emit ashlar-count:done
```

---

## 7. Related Components

- [`number`](./number.md) — Static locale-aware number formatting without animation.
- [`reveal`](./reveal.md) — One-time fade-and-rise viewport entrance for surrounding stat cards.
- [`core`](./core.md) — Provides `prefersReducedMotion()`, `getLocale()`, and `formatNumber()`.
- [`doctrine/presentation`](../doctrine/presentation.md) — Presentation markup and metrics grid standards.
