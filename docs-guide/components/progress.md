---
title: Progress
summary: Renders linear progress bars driven declaratively by attributes, automatically updating percentage width and ARIA progressbar semantics on change.
since: 3.0
category: UI Components
order: 47
---

# Progress

> Place `data-ashlar-progress="<value>"` on child bar elements inside a `.progress` track—mutating `data-ashlar-progress` or `data-ashlar-progress-max` automatically updates `style.width` percentage and native ARIA progressbar attributes.

## When to use it

- Linear completion bars for file uploads, onboarding checklists, quota meters, and stacked category breakdowns inside a shared `.progress` track.
- Use [`circular-progress`](./circular-progress.md) instead for ring/donut indicators.
- Use a loader indicator instead when total completion cannot be quantified as a number.

## Quick start

Wrap one `[data-ashlar-progress]` bar inside a `.progress` track container:

```html
<div class="progress">
	<div data-ashlar-progress="65" class="success" aria-label="Profile completion"></div>
</div>
```

## How it works

`progress` treats DOM attributes as the complete state API. On initialization and whenever `data-ashlar-progress` or `data-ashlar-progress-max` changes (either on the bar itself or on its direct `parentElement` track via a document attribute observer), it resolves the maximum value in this order:
1. Parent track `data-ashlar-progress-max` (if present and valid `> 0`)
2. Element `data-ashlar-progress-max` (if present and valid `> 0`)
3. Fallback `100`

It passes the value and max to `calculateProgress` from `core`, sets `style.width` to the clamped `0`–`100%` percentage, sets `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax`, and `aria-valuenow` (clamped between `0` and `max`), and emits `ashlar-progress:change`. The raw `data-ashlar-progress` attribute string stays untouched even if clamped visually.

## Examples

### Stacked bars sharing a parent maximum

Put `data-ashlar-progress-max` on the `.progress` track so child bars automatically compute proportions against the same denominator:

```html
<div class="progress" data-ashlar-progress-max="10">
	<div data-ashlar-progress="5" class="success" aria-label="Completed tasks"></div>
	<div data-ashlar-progress="3" class="warning" aria-label="In review"></div>
	<div data-ashlar-progress="2" class="error" aria-label="Blocked"></div>
</div>
```

### Updating progress dynamically

Update `data-ashlar-progress` via `setAttribute`—no imperative JS method is required:

```html
<div class="progress">
	<div id="sync-bar" data-ashlar-progress="0" data-ashlar-progress-max="250" aria-label="Records synced"></div>
</div>

<script>
	const bar = document.getElementById('sync-bar');
	bar.setAttribute('data-ashlar-progress', '125'); // sets width: 50%, aria-valuenow: "125"
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-progress` *(author, observable)* | Bar child `<div>` | Non-negative float | `0` | Current numeric progress value. |
| `data-ashlar-progress-max` *(author, observable)* | Bar `<div>` or parent `.progress` track | Positive float (`> 0`) | `100` | Maximum scale denominator; parent track attribute takes priority over bar attribute. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-progress:change` | No | `{ target, value, max, percentage }` | On initialization and whenever `data-ashlar-progress` or `data-ashlar-progress-max` updates (`percentage` is clamped `0`–`100`). |

### JavaScript API

Instance attached at `el.ashlarProgress`.

| Member | Description |
|---|---|
| `dom` | Reference to the bar element. |
| `destroy()` | Cleans up the instance reference from the element. |

## Accessibility

- Automatically maintains `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax`, and clamped `aria-valuenow`.
- Authors must provide `aria-label` or `aria-labelledby` on each `[data-ashlar-progress]` element so screen readers announce what the progress bar measures.

## Common mistakes

- Setting `data-ashlar-progress` directly on `<div class="progress">` itself → `progress` mutates `style.width` on the host element, shrinking the track container instead of filling it → put `.progress` on the outer track and `data-ashlar-progress` on inner bar element(s).
- Hardcoding inline `style="width: 40%"` alongside `data-ashlar-progress` → `progress` overwrites `style.width` on mount and every attribute mutation → always drive width through `data-ashlar-progress` and `-max`.
- Expecting `.success` / `.warning` / `.error` color classes to swap automatically based on percentage → visual state classes are owned by consumer logic or CSS, not `progress`.

## Related

- [Circular Progress](./circular-progress.md) — SVG ring indicator powered by the same progress math.
- [Core](./core.md) — provides `calculateProgress` and attribute observers.
- [Stat](./stat.md) — KPI cards that commonly pair with progress meters.
