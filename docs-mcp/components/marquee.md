---
name: marquee
classification: simple
status: stable
domain: frontend
summary: Endless horizontal ticker for a list — clones the items until the track covers its container twice and loops it with a compositor-only CSS animation.
source: components/marquee/src/marquee.js
tags: [presentation, landing, marquee, ticker, animation, logos]
---

# 🎞️ ashlar-marquee

> **Classification:** 🟢 Simple component / Presentation decorator
> Makes a `<ul>` scroll sideways forever (skills, logos, clients). JavaScript only fills the track with decorative copies; the motion is a CSS `transform` animation, paused on hover and focus.

---

## 1. Core Behavior & Responsibility

Source: [`components/marquee/src/marquee.js`](../../components/marquee/src/marquee.js), pure logic in [`marquee-model.js`](../../components/marquee/src/marquee-model.js).

*   **Fill:** measures one set of items against the parent's width and appends copies until there is an even number of sets covering the container at least twice. Re-fills on resize (`ResizeObserver` on the parent).
*   **Copies** carry `data-ashlar-marquee-clone`, `aria-hidden="true"` and `inert`, and lose their `id`s — the original items are read once, copies never.
*   **Loop:** the track moves by exactly −50 % of its width, so the seam is invisible.
*   **Inert** with reduced motion or no items: the list wraps as a normal list. `destroy()` removes every copy.

---

## 2. Minimal HTML Markup & Usage Variants

```html
<aside id="skills-band" aria-label="Key areas">   <!-- parent clips: overflow: hidden -->
    <ul data-ashlar-marquee>
        <li>Cybersecurity</li>
        <li>ISO/IEC 27001</li>
        <li>Software architecture</li>
    </ul>
</aside>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-marquee` | `<ul>` / `<ol>` | `"running"` \| `"paused"` | `"running"` | Control state. A bare host becomes `running` once its copies are in place. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-marquee:before-pause` | Emits | Yes | `paused` was written. `preventDefault()` keeps it running. | `{ target: HTMLElement }` |
| `ashlar-marquee:pause` | Emits | No | Track stopped. | `{ target: HTMLElement }` |
| `ashlar-marquee:before-resume` | Emits | Yes | `running` was written. `preventDefault()` keeps it paused. | `{ target: HTMLElement }` |
| `ashlar-marquee:resume` | Emits | No | Track moving again. | `{ target: HTMLElement }` |

---

## 4. CSS Styling & Behavioral Concept

`components/marquee/marquee.scss` makes the host a single max-content row and runs the loop under `prefers-reduced-motion: no-preference`.

| Custom property | Default | Purpose |
|---|---|---|
| `--ashlar-marquee-duration` | `40s` | Time for one full loop. |
| `--ashlar-marquee-gap` | `0px` | Space after every item (applied as `margin-inline-end`). |

The parent must clip (`overflow: hidden`). Without JavaScript, wrap the list in project CSS under `@media (scripting: none)`.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- Hover and keyboard focus pause the track (WCAG 2.2.2 Pause, Stop, Hide).
- Copies are `inert` and `aria-hidden`, so each item is announced and tabbable once.

> [!CAUTION]
> 1. **Never use `gap` on the track** — put spacing inside items (`--ashlar-marquee-gap`), or the loop jumps by half a gap.
> 2. **Repeating decorations** (e.g. `nth-child(3n)` colours) stay seamless only if the item count is a multiple of the pattern length.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant RO as ResizeObserver
    participant M as ashlar-marquee
    participant DOM as ul[data-ashlar-marquee]
    RO->>M: parent width measured
    M->>DOM: append inert aria-hidden clones (even sets >= 2x parent)
    M->>DOM: set data-ashlar-marquee="running" (CSS starts -50% loop)
    Note over DOM: Hover / focus pauses animation via CSS
    DOM->>M: data-ashlar-marquee="paused"
    M->>DOM: emit ashlar-marquee:before-pause (cancelable)
    alt not prevented
        M->>DOM: emit ashlar-marquee:pause
    end
```

---

## 7. Related Components

- [`typewriter`](./typewriter.md) — Rotating hero phrase decorator with the same `running` / `paused` control contract.
- [`reveal`](./reveal.md) — One-time viewport entrance for sections around a marquee band.
- [`core`](./core.md) — Provides `prefersReducedMotion()` for reduced-motion gating.
- [`doctrine/presentation`](../doctrine/presentation.md) — Presentation markup and compositor-only animation rules.
