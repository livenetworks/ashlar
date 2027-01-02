---
title: Icon
summary: On-demand SVG sprite loader that fetches Tabler or custom icons into a cached hidden sprite.
since: 3.0
category: Runtime Utilities
order: 18
---

# Icon

> Reference `#ashlar-icon-<name>` inside `<svg class="ashlar-icon"><use href="..."></use></svg>` and Ashlar automatically fetches the SVG once, caches it in `localStorage`, and injects a `<symbol>` into a hidden `#ashlar-icon-sprite` at the top of `<body>`.

## When to use it

- Interface icons inside buttons, navigation items, headings, alerts, and empty states.
- For brand illustrations or complex multi-stop artwork that shouldn't be fetched per-icon, inline a dedicated `<svg>` or `<img>`.

## Quick start

```html
<svg class="ashlar-icon" aria-hidden="true">
	<use href="#ashlar-icon-home"></use>
</svg>
```

For an icon-only button, always add `aria-label` on the button and keep `aria-hidden="true"` on the SVG:

```html
<button type="button" class="btn btn-ghost btn-sm" aria-label="Delete item">
	<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-trash"></use></svg>
</button>
```

## How it works

On DOM ready (and whenever new `<use href="#ashlar-icon-...">` nodes are inserted or a `<use>`'s `href` attribute changes), `icon` checks whether the symbol has already been injected or is currently fetching:

1. Checks `localStorage` under `ashlar_icon:ashlar-icon-<name>`.
2. On a cache miss, fetches `<iconCdn>/<name>.svg` (defaulting to Tabler Icons `3.31.0` outline CDN) or `<iconCustomCdn>/<name>.svg` for `#ashlar-icon-custom-<name>`.
3. Extracts the `<svg>` `viewBox`, presentation attributes (`fill`, `stroke`, `stroke-width`, `stroke-linecap`, `stroke-linejoin`), and inner geometry into a `<symbol>` inside `<svg id="ashlar-icon-sprite" hidden aria-hidden="true">` at the start of `<body>`, and caches the raw SVG text in `localStorage`.

Because symbols inherit `currentColor`, icons automatically match their parent element's text color.

## Examples

### Custom icon CDN and size classes

Configure `window.Ashlar.iconCdn` or `window.Ashlar.iconCustomCdn` **before** Ashlar loads, and combine `.ashlar-icon` (`1.25rem`) with `.ashlar-icon--sm` (`1rem`), `.ashlar-icon--lg` (`1.5rem`), or `.ashlar-icon--xl` (`4rem`).

```html
<script>
window.Ashlar = window.Ashlar || {};
window.Ashlar.iconCustomCdn = '/assets/icons';
</script>
<script src="/assets/ashlar.iife.js" defer></script>

<svg class="ashlar-icon ashlar-icon--lg" aria-hidden="true">
	<use href="#ashlar-icon-custom-logo"></use>
</svg>
```

## Contract

### Attributes

`icon` uses standard SVG attributes and Ashlar's `svg.ashlar-icon` sizing classes rather than custom `data-ashlar-*` component attributes:

| Attribute / Class | Element | Values | Default | Description |
|---|---|---|---|---|
| `href` | `<use>` | `#ashlar-icon-<name>` \| `#ashlar-icon-custom-<name>` (author) | — | Triggers sprite loading from the Tabler CDN or `iconCustomCdn`. |
| `class="ashlar-icon"` | `<svg>` | `ashlar-icon`, `ashlar-icon--sm`, `ashlar-icon--lg`, `ashlar-icon--xl` (author) | `1.25rem` (`--icon-size`) | Sizes the inline `<svg>` (`sm`: `1rem`, `lg`: `1.5rem`, `xl`: `4rem`). |

### Events

None. `icon` emits and listens to no CustomEvents.

### JavaScript API

Set configuration properties on `window.Ashlar` before Ashlar executes:

| Member | Description |
|---|---|
| `window.Ashlar.iconCdn` | Base URL for `#ashlar-icon-*` icons (defaults to Tabler outline `3.31.0` on jsDelivr). |
| `window.Ashlar.iconCustomCdn` | Base URL for `#ashlar-icon-custom-*` icons (required if custom icons are used). |

## Accessibility

Always put `aria-hidden="true"` on decorative `<svg class="ashlar-icon">` elements. When an icon is the sole content of a `<button>` or `<a>`, give the button or link a clear `aria-label`. The shared sprite container `#ashlar-icon-sprite` is created with `hidden` and `aria-hidden="true"`.

## Common mistakes

- Omitting the `ashlar-icon` class on `<svg>` → unstyled `<svg>` expands to browser defaults (300x150) → always include `class="ashlar-icon"`.
- Using `#ashlar-icon-custom-*` without setting `window.Ashlar.iconCustomCdn` before script load → skips fetching and logs a warning in dev mode → set `window.Ashlar.iconCustomCdn` in `<head>` before loading Ashlar.
- Using `xlink:href` instead of `href` → the observer only matches `[href^="#ashlar-icon-"]` → use SVG2 `href`.

## Related

- [Confirm](./confirm.md) — swaps an icon-only button's `<use href>` to `#ashlar-icon-check` while armed.
- [Core](./core.md) — provides `observeLifecycle` and `observeAttributes` used to detect `<use>` elements.
