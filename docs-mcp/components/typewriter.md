---
name: typewriter
classification: simple
status: stable
domain: frontend
summary: Rotates the items of a list one at a time, typing and erasing each phrase with a caret; the full list stays in the HTML for crawlers and no-JS visitors.
source: components/typewriter/src/typewriter.js
tags: [presentation, landing, hero, animation, text]
---

# ⌨️ typewriter

> **Classification:** 🟢 Simple component / Presentation decorator
> Turns a `<ul>` of short phrases into a rotating, typed line ("Software Architect", "ISO Lead Auditor", …). Every phrase is real list content; the component only hides the inactive items and trims the active one while typing.

---

## 1. Core Behavior & Responsibility

Source: [`components/typewriter/src/typewriter.js`](../../components/typewriter/src/typewriter.js), pure logic in [`typewriter-model.js`](../../components/typewriter/src/typewriter-model.js).

*   **Cycle:** hold the full phrase → erase (twice the typing speed) → short gap → type the next phrase. Text is cut by code point, so Cyrillic, accents and emoji are safe.
*   **Inactive items** get the `hidden` attribute; the authored text of every item is restored on `destroy()`.
*   **Pauses on its own** while the pointer is over it, while it holds focus, and while the tab is hidden. These holds do not change `data-ashlar-typewriter`.
*   **Inert** with fewer than two items or with reduced motion: the list stays as authored.

---

## 2. Minimal HTML Markup & Usage Variants

```html
<ul data-ashlar-typewriter>
    <li>ISO 27001 Lead Auditor</li>
    <li>Software Architect</li>
    <li>Founder of Live Networks</li>
</ul>

<!-- Slower typing, longer hold -->
<ul data-ashlar-typewriter data-ashlar-typewriter-speed="110" data-ashlar-typewriter-hold="2600">…</ul>
```

Without JavaScript the list is a list; show it on one line in project CSS, e.g.
`[data-ashlar-typewriter]:not([data-ashlar-typewriter="running"], [data-ashlar-typewriter="paused"]) > li + li::before { content: " · "; }`.

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-typewriter` | `<ul>` / `<ol>` | `"running"` \| `"paused"` | `"running"` | Control state. A bare host is written `running` when it starts. `paused` shows the current phrase in full. |
| `data-ashlar-typewriter-speed` | host | `Number` (ms, ≥ 10) | `70` | Milliseconds per typed character. |
| `data-ashlar-typewriter-hold` | host | `Number` (ms, ≥ 0) | `1800` | How long a complete phrase stays. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-typewriter:before-pause` | Emits | Yes | `paused` was written. `preventDefault()` keeps it running. | `{ index: number }` |
| `ashlar-typewriter:pause` | Emits | No | Paused; the current phrase is shown in full. | `{ index: number }` |
| `ashlar-typewriter:before-resume` | Emits | Yes | `running` was written. `preventDefault()` keeps it paused. | `{ index: number }` |
| `ashlar-typewriter:resume` | Emits | No | Rotation resumed. | `{ index: number }` |

---

## 4. CSS Styling & Behavioral Concept

`components/typewriter/typewriter.scss` draws the caret on the visible item of a running or paused host (inline-block, so an empty line keeps its height).

| Custom property | Default | Purpose |
|---|---|---|
| `--ashlar-typewriter-caret` | `currentColor` | Caret colour. |

Reserve the line height (`min-block-size`) if phrases wrap differently on small screens.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- Inactive items are `hidden`, so assistive tech reads the visible phrase only. Do not add `aria-live`: a rotating line must not be announced over and over.
- Hover and focus pause the rotation (WCAG 2.2.2 Pause, Stop, Hide).

> [!CAUTION]
> 1. **Keep phrases short** — one line each.
> 2. **Do not put links or markup in the items**: the active item's text is replaced while typing.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant T as Timer / Pointer / Focus
    participant TW as typewriter
    participant DOM as ul[data-ashlar-typewriter]
    TW->>DOM: hide inactive <li>, set data-ashlar-typewriter="running"
    loop while running
        T->>TW: tick (skips while hovered, focused, or tab hidden)
        TW->>DOM: step active <li> text (hold -> erase -> gap -> type)
    end
    DOM->>TW: data-ashlar-typewriter="paused"
    TW->>DOM: emit ashlar-typewriter:before-pause (cancelable)
    alt not prevented
        TW->>DOM: show current phrase in full, emit ashlar-typewriter:pause
    end
```

---

## 7. Related Components

- [`ashlar-marquee`](./marquee.md) — Endless horizontal ticker with the same `running` / `paused` state contract.
- [`reveal`](./reveal.md) — Scroll-triggered entrance for sections below the hero.
- [`core`](./core.md) — Provides `prefersReducedMotion()` for reduced-motion gating.
- [`doctrine/presentation`](../doctrine/presentation.md) — Presentation hero typography and motion rules.
