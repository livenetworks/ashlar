---
name: progress
classification: simple
status: stable
domain: frontend
summary: A passive linear progress bar component that reactively updates width percentage and native ARIA progressbar state via MutationObserver.
source: components/progress/src/progress.js
tags: [progress, visualization, accessibility]
---

# ➖ progress

> **Classification:** 🟢 Simple component / Passive Vector Renderer (Layer 1 - Data Visualization)  
> Applied to a child bar element via `data-ashlar-progress="value"` inside a track container. An attribute observer detects
> changes to `data-ashlar-progress` or `data-ashlar-progress-max`: it calculates `percentage = (value / max) * 100`, sets inline
> `style.width = percentage + '%'`, and synchronizes `aria-valuenow` on the element with zero internal state.

---

## 1. Core Behavior & Responsibility

The `progress` component is a lightweight (~85 lines JS) passive visualization tool used to render and reactively update linear progress bars. It is located in [`components/progress/src/progress.js`](../../components/progress/src/progress.js).

*   **Attribute Bridge Pattern (Attribute IS State):** There are no imperative mutation methods (e.g. `setValue()`). Developers update `data-ashlar-progress="N"` on the element, and an internal `MutationObserver` automatically recalculates width (`style.width = "%"`) and ARIA attributes.
*   **Parent-Child Max Inheritance:** Supports declaring `data-ashlar-progress-max` on the parent track container (`.progress`). This allows multiple child bars (stacked bars) to share a common denominator. The component observes the parent track for attribute changes via a secondary `MutationObserver`.
*   **Native ARIA Reflection:** Automatically manages and maintains ARIA properties on every render: `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax`, and `aria-valuenow` (clamped to `[0, max]`).
*   **Self-Initialization:** Registers automatically via `registerComponent` from [`core`](../../components/core/index.js) targeting elements with `[data-ashlar-progress]`.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT clamp input attributes:** Clamps only the computed percentage applied to `style.width`. `el.getAttribute('data-ashlar-progress')` retains the raw written string.
> - **Does NOT handle indeterminate / pulsing states:** For unbounded operations without a known total, use the SCSS [`@mixin loader`](../../theme/config/mixins/_loader.scss).
> - **Does NOT throttle or debounce writes:** Every attribute mutation immediately triggers a render pass and `:change` event.
> - **Does NOT render internal text labels:** Manages bar width only. Display text must be rendered in separate DOM elements.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Standard single linear progress bar:

```html
<div class="progress">
    <div data-ashlar-progress="75" class="success"></div>
</div>
```

### Variant 1: Custom Max Value (Bar Level)

Custom denominator declared on the bar itself:

```html
<div class="progress">
    <div data-ashlar-progress="7.5" data-ashlar-progress-max="10" class="warning"></div>
</div>
```

### Variant 2: Stacked Progress Bars (Shared Parent Max)

Multiple child bars sharing one parent track:

```html
<div class="progress" data-ashlar-progress-max="7">
    <div data-ashlar-progress="4" class="success" aria-label="Completed"></div>
    <div data-ashlar-progress="2" class="warning" aria-label="In Progress"></div>
    <div data-ashlar-progress="1" class="error" aria-label="Pending"></div>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-progress` | Bar (`div`) | `Float` | `0` | Current progress value. Computed width percentage is clamped to `[0%, 100%]`. |
| `data-ashlar-progress-max` | Bar (`div`) | `Float` | `100` | Maximum boundary value (denominator) for this specific bar. |
| `data-ashlar-progress-max` | Track (`.progress`) | `Float` | `null` | Shared denominator for all child bars. Overrides each child bar's own max. |

#### Maximum Value Priority Resolution:
1. `data-ashlar-progress-max` declared on parent track (parsed as float > 0).
2. `data-ashlar-progress-max` declared on bar element (parsed as float > 0).
3. Fallback default `100`.

### Programmatic JS API

Instance interfaces accessed via `element.ashlarProgress`:

| Property / Method | Type | Description |
|---|---|---|
| `element.ashlarProgress.dom` | `HTMLElement` | Reference to the bar DOM element. |
| `element.ashlarProgress.destroy()` | `Function` | Disconnects both attribute observers and removes the `ashlarProgress` instance reference. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-progress:change` | Emits | No | Dispatched on construction and every time value or max attributes change. | `{ target: HTMLElement, value: Number, max: Number, percentage: Number }` |

---

## 4. CSS Styling & Behavioral Concept

Visual styling is separated from JS logic using SCSS mixins:

```scss
// SCSS visual layer implementation
.progress {
    @include progress;
}

[data-ashlar-progress] {
    &.success { @include progress-success; }
    &.warning { @include progress-warning; }
    &.error   { @include progress-error; }
}
```

*   **`@mixin progress`** ([`theme/config/mixins/_progress.scss`](../../theme/config/mixins/_progress.scss)): Configures the track height, recessed background (`var(--bg-recessed)`), border-radius, overflow clipping, and inner bar transition (`transition: width var(--transition-base)`).
*   **Color Variants:** Color modifier classes (`.success`, `.warning`, `.error`) define state HSL colors in [`theme/components/_progress.scss`](../../theme/components/_progress.scss).

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Semantics

- **Automatic Attributes:** Automatically applies `role="progressbar"`, `aria-valuenow` (clamped to `[0, max]`), `aria-valuemin="0"`, and `aria-valuemax`.
- **Screen Reader Context:** Authors should manually provide `aria-label` or `aria-labelledby` on the bar element:
  ```html
  <div data-ashlar-progress="80" class="success" aria-label="Upload progress"></div>
  ```

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Setting `style="width: ..."` manually in HTML:** `_render()` executes at construction and immediately overwrites inline `style.width`. Always pass values via `data-ashlar-progress`.
> 2. **Placing `data-ashlar-progress` on the Track:** Placing the attribute on the track wrapper shrinks the track container itself instead of the inner bar. Always place `class="progress"` on the track and `data-ashlar-progress` on child bars.
> 3. **Omitting Parent Max for Stacked Bars:** When placing multiple bars in one track without setting `data-ashlar-progress-max` on the parent, each bar defaults to `max="100"`, causing incorrect bar scaling.
> 4. **Expecting Automatic Threshold Colors:** The component does not toggle `.success` / `.warning` / `.error` based on progress values. Threshold color switching must be handled by consumer script logic.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Track as Track (.progress)
    participant DOM as Bar [data-ashlar-progress]
    participant Component as progress Instance
    participant Observer as MutationObserver

    Note over DOM, Component: 1. Discovery & Construction
    DOM->>Component: Component Mount (via registerComponent)
    Component->>Component: Initial _render() -> (value / max) * 100
    Component->>DOM: style.width = percentage + "%"
    Component->>DOM: Set ARIA attributes (role, valuenow, valuemax)
    Component->>DOM: dispatch ashlar-progress:change
    Component->>Observer: Start observing bar & parent track attributes

    Note over DOM, Observer: 2. Reactive Attribute Updates
    DOM->>Observer: Mutation on data-ashlar-progress / max
    Observer->>Component: Trigger mutation callback
    Component->>Component: Re-evaluate _render()
    Component->>DOM: Update style.width & aria-valuenow
    Component->>DOM: dispatch ashlar-progress:change { value, max, percentage }
```

---

## 7. Related Components

- [`circular-progress.md`](./circular-progress.md) — Circular progress indicators for dashboards and charts.
- [`stat.md`](./stat.md) — Statistical overview cards that often encapsulate progress bars.
