---
title: Circular Progress
summary: Reactive SVG ring indicator with centered label and automatic ARIA progressbar state.
since: 3.0
category: UI Components
order: 48
---

# Circular Progress

> Put `data-ashlar-circular-progress` on an empty container to render an SVG ring and percentage label whose fill and ARIA values stay synced with the DOM attribute.

## When to use it

- Compact completion badges, KPI cards, and inline status rings with a known percentage or ratio.
- For a horizontal bar, use [Progress](./progress.md).
- For an unknown/indeterminate wait state, use the CSS loader mixin instead of a fake percentage.

## Quick start

```html
<div data-ashlar-circular-progress="65" aria-label="Storage used"></div>
```

## How it works

On mount, `circular-progress` appends an `<svg class="ashlar-circular-progress__svg">` containing background and fill `<circle>` elements plus a `<strong class="ashlar-circular-progress__label">`. Watching `data-ashlar-circular-progress`, `data-ashlar-circular-progress-max`, and `data-ashlar-circular-progress-label`, it clamps the percentage via Core's `calculateProgress`, updates `stroke-dashoffset`, writes the centered label (`Math.round(percentage) + '%'` unless overridden), updates ARIA attributes on the host, and emits `ashlar-circular-progress:change`.

Size variants (`.sm`, `.lg`, `.xl`) and semantic color classes (`.success`, `.warning`, `.error`) are styled on `[data-ashlar-circular-progress]` by Ashlar's theme CSS.

## Examples

### Custom scale, custom label, and semantic modifier

```html
<div
	class="lg success"
	data-ashlar-circular-progress="8"
	data-ashlar-circular-progress-max="10"
	data-ashlar-circular-progress-label="8/10"
	aria-label="Tasks completed">
</div>
```

### Updating progress via the DOM attribute

Write the attribute directly; `MutationObserver` handles the redraw and ARIA update.

```js
document.getElementById('upload-ring').setAttribute('data-ashlar-circular-progress', '90');
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-circular-progress` | host | float `>= 0` (author) | `0` | Current progress value; changing it redraws the ring. |
| `data-ashlar-circular-progress-max` | host | float `>= 0` (author) | `100` | Maximum value representing `100%`. |
| `data-ashlar-circular-progress-label` | host | string (author) | rounded `%` | Custom center text and `aria-valuetext`. |
| `role` / `aria-valuemin` / `aria-valuemax` / `aria-valuenow` / `aria-valuetext` | host | ARIA progressbar (runtime) | — | Written and kept synced automatically by the runtime. |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-circular-progress:change` | emits | no | `{ target, value, max, percentage }` | On mount and whenever value, max, or label attributes change. |

### JavaScript API

Available on the host element as `el.ashlarCircularProgress`.

| Member | Description |
|---|---|
| `svg` / `trackCircle` / `progressCircle` / `labelEl` | Generated `<svg>`, track/fill `<circle>` nodes, and `<strong class="ashlar-circular-progress__label">`. |
| `destroy()` | Removes the injected SVG and label elements and detaches the instance. |

## Accessibility

`role="progressbar"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and `aria-valuetext` are managed automatically. Always provide a descriptive `aria-label` or `aria-labelledby` on the host element so screen readers know what the progress represents.

## Common mistakes

- Putting children inside the host element manually → the component expects an empty host and appends its own `<svg>` and `<strong>` → leave the element empty and customize text via `data-ashlar-circular-progress-label`.
- Using `core.css` without sizing rules → SVG rings need explicit dimensions on `[data-ashlar-circular-progress]` → load `full.css` / `theme.css` or size the host in CSS.

## Related

- [Progress](./progress.md) — linear horizontal progress bar.
- [Core](./core.md) — provides `calculateProgress`.
