---
title: Toggle
summary: Manages binary open/close panel state declaratively via attribute observers, syncing triggers' aria-expanded and optional CSS collapsible transitions and localStorage persistence.
since: 3.0
category: UI Components
order: 10
---

# Toggle

> Put `data-ashlar-toggle="close"` on any element with an `id` and point `<button data-ashlar-toggle-for="id">` at it—clicking updates the `data-ashlar-toggle` attribute between `"open"` and `"close"`, keeps `.open` and `aria-expanded` in sync, and composes cleanly with CSS `.collapsible` tracks or [`accordion`](./accordion.md) and [`dropdown`](./dropdown.md).

## When to use it

- Collapsible drawers, filter bars, notification banners, disclosure panels, or custom menus where any value other than `"open"` means collapsed.
- Remembering open/collapsed panel preferences across page loads via [`persist`](./persist.md) (`data-ashlar-persist`).
- Use [`accordion`](./accordion.md) when a group of toggle panels should allow only one open section at a time.
- Use [`modal`](./modal.md) or [`popover`](./popover.md) for top-layer overlays with light-dismiss or focus trapping.

## Quick start

Pair a `<button type="button" data-ashlar-toggle-for="...">` with a target element carrying `data-ashlar-toggle`:

```html
<button type="button" class="btn" data-ashlar-toggle-for="details-panel">
	Toggle details
</button>

<section id="details-panel" class="collapsible" data-ashlar-toggle="close">
	<div class="collapsible-body">
		<p>Additional configuration and notes.</p>
	</div>
</section>
```

## How it works

The `data-ashlar-toggle` attribute on the panel element is the single source of truth—any value equal to `"open"` counts as open, while `"close"` (or any other string) counts as closed. `toggle` keeps `.open` on the panel and `aria-expanded` on all `[data-ashlar-toggle-for="<id>"]` triggers synchronized automatically without measuring pixel heights in JavaScript.

When a user clicks `[data-ashlar-toggle-for]` (respecting modifier clicks and disabled state), calls `.open()` / `.close()` / `.toggle()`, dispatches a request event (`ashlar-toggle:request-*`), or mutates `data-ashlar-toggle` directly:
1. If the target state differs from committed `isOpen`, `toggle` emits cancelable `ashlar-toggle:before-open` or `ashlar-toggle:before-close` (`{ target }`).
2. Unless canceled (which restores the previous attribute value), it updates `isOpen`, toggles the `.open` class, sets `aria-expanded` on every matching trigger, and emits `ashlar-toggle:open` or `ashlar-toggle:close`.

When `.collapsible` and `.collapsible-body` are used from Ashlar CSS, smooth opening and closing run via `grid-template-rows: 0fr -> 1fr`, and `[data-ashlar-toggle-for] .ashlar-chevron` rotates `180deg` while `aria-expanded="true"`.

## Examples

### Separate open/close action buttons and `localStorage` persistence

Use `data-ashlar-toggle-action="open"` or `"close"` for non-toggling controls (such as a dismissible banner) and add `data-ashlar-persist` to remember the choice:

```html
<div id="promo-banner" class="card" data-ashlar-toggle="open" data-ashlar-persist>
	<p>Scheduled maintenance this Sunday at 02:00 UTC.</p>
	<button
		type="button"
		class="btn btn-sm btn-ghost"
		data-ashlar-toggle-for="promo-banner"
		data-ashlar-toggle-action="close"
		aria-label="Dismiss notice">
		Dismiss
	</button>
</div>
```

### Animated chevron icon inside trigger button

Include `.ashlar-chevron` on a trigger icon so it rotates cleanly with `aria-expanded`:

```html
<button type="button" class="btn btn-outline" data-ashlar-toggle-for="advanced-opts">
	<span>Advanced options</span>
	<svg class="ashlar-icon ashlar-chevron" aria-hidden="true">
		<use href="#ashlar-icon-chevron-down"></use>
	</svg>
</button>

<div id="advanced-opts" class="collapsible" data-ashlar-toggle="close">
	<div class="collapsible-body">
		<p>Custom webhook and timeout controls.</p>
	</div>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-toggle` *(author & runtime, observable)* | Panel element (with `id` if triggered by button) | `"open"` \| `"close"` | `"close"` | Visibility state (`"open"` reveals/marks open; any other value closes). |
| `data-ashlar-toggle-for` *(author)* | Clickable trigger (`<button>`) | Target panel `id` | — | Points trigger clicks at a `[data-ashlar-toggle]` panel and receives `aria-expanded`. |
| `data-ashlar-toggle-action` *(author)* | Trigger element | `"toggle"` \| `"open"` \| `"close"` | `"toggle"` | Overrides click behavior to force `"open"` or `"close"` instead of flipping. |
| `data-ashlar-persist` / `data-ashlar-persist-scope` | Panel element | Key / `"page"` | — | Saves and restores `data-ashlar-toggle` across reloads via [`persist`](./persist.md). |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-toggle:request-open` | *(listens)* | `—` | Requests setting `data-ashlar-toggle="open"`. |
| `ashlar-toggle:request-close` | *(listens)* | `—` | Requests setting `data-ashlar-toggle="close"`. |
| `ashlar-toggle:request-toggle` | *(listens)* | `—` | Requests toggling between `"open"` and `"close"`. |
| `ashlar-toggle:before-open` | Yes | `{ target }` | Before opening; calling `preventDefault()` restores `"close"`. |
| `ashlar-toggle:open` | No | `{ target }` | After `.open` and `aria-expanded="true"` have been applied. |
| `ashlar-toggle:before-close` | Yes | `{ target }` | Before closing; calling `preventDefault()` restores `"open"`. |
| `ashlar-toggle:close` | No | `{ target }` | After `.open` is removed and `aria-expanded="false"` is synced. |

### JavaScript API

Instance attached at `el.ashlarToggle`.

| Member | Description |
|---|---|
| `isOpen` | Committed boolean open state (`true` when `"open"`). |
| `open()` / `close()` / `toggle()` | Writes `data-ashlar-toggle` directly on the element. |
| `destroy()` | Unbinds request listeners, cleans up the global click listener if last instance, and deletes `el.ashlarToggle`. |

## Accessibility

- Every `[data-ashlar-toggle-for="<id>"]` trigger automatically stays synchronized with `aria-expanded="true"` or `"false"`.
- Always use native `<button type="button">` elements for triggers inside forms and icon-only controls (`aria-label` required when text is omitted).
- Collapsed `.collapsible` content stays `overflow: hidden; min-height: 0` inside a `0fr` CSS grid track; avoid setting padding directly on `.collapsible` or `.collapsible-body` (place spacing on `.collapsible-body > *` so collapsed height cleanly reaches `0px`).

## Common mistakes

- Adding `padding` or `border` directly on `.collapsible` or `.collapsible-body` → CSS Grid counts padding into minimum track height so closed panels remain partially visible → place padding inside `.collapsible-body > *` children.
- Omitting `id` on `[data-ashlar-toggle]` when using `[data-ashlar-toggle-for]` or `data-ashlar-persist` → triggers cannot find the panel by `getElementById`, and `persist` warns unless an explicit storage key is passed.

## Related

- [Accordion](./accordion.md) — ensures only one `[data-ashlar-toggle]` panel inside a group stays open at once.
- [Dropdown](./dropdown.md) — uses `toggle` panels for click-outside-dismissible menus.
- [Persist](./persist.md) — persists toggle state automatically.
