---
title: Theme
summary: Restores saved color mode, skin, brand palette, and density attributes from localStorage onto html before the first paint so pages never flash the wrong theme.
since: 3.2
category: Data & Network
order: 19
---

# Theme

> **Data infrastructure** — Load `ashlar-theme.iife.js` as a synchronous `<script>` in `<head>` before your stylesheets so saved color mode, skin, brand palette, and density choices from `localStorage` land on `<html>` before the browser paints its first frame.

## When to use it

- Applications that let users switch light/dark mode, visual skin, brand palette, or UI density and want that choice remembered across reloads and full-page navigations without a dark-to-light (or light-to-dark) flash.
- If your site simply follows the visitor's operating-system color scheme with no manual override, you do **not** need `theme` — Ashlar's CSS (`@media (prefers-color-scheme: dark)`) adapts automatically with zero JavaScript.
- Use [`persist`](./persist.md) (`data-ashlar-persist`) instead for remembering state on components inside `<body>` (collapsed sidebars, active tab panels, or table search, filter, and sort state).
- Use [`autosave`](./autosave.md) instead for saving unsent `<form>` drafts.

## Quick start

Place `ashlar-theme.iife.js` in `<head>` **before** your stylesheet `<link>`, with no `defer`, `async`, or `type="module"` attribute:

```html
<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Workspace</title>
	<script src="/assets/ashlar-theme.iife.js"></script>
	<link rel="stylesheet" href="/assets/ashlar.css">
	<script src="/assets/ashlar.iife.js" defer></script>
</head>
<body>
	<main class="section">
		<h1>Workspace</h1>
	</main>
</body>
</html>
```

Out of the box, `ashlar-theme.iife.js` checks `localStorage` for `ashlar-mode`, `ashlar-skin`, `ashlar-theme`, and `ashlar-density`, verifies each value against Ashlar's built-in preset list, and writes matching `data-ashlar-*` attributes onto `<html>` before the stylesheet renders.

## How it works

Why does theme flicker happen during navigation in multi-page applications? When a visitor's operating system is set to dark mode, Ashlar's stylesheet renders dark surfaces automatically unless `<html data-ashlar-mode="light">` is already present. Main application scripts load with `defer` or `type="module"`, which execute *after* HTML parsing — giving the browser time to paint a dark first frame before JavaScript switches the page to light.

`theme` prevents that intermediate frame by running synchronously while `<head>` is being parsed:

1. **Configuration lookup:** It captures its own `<script>` element (`document.currentScript`) at load time and checks for `data-ashlar-theme-config` or `data-ashlar-theme-prefix` on that `<script>` tag first, falling back to `<html>` (`document.documentElement`).
2. **Default or custom rules:** Without attributes, it maps four standard axes (`{prefix}-mode`, `{prefix}-skin`, `{prefix}-theme`, `{prefix}-density` with default prefix `"ashlar"`). With `data-ashlar-theme-config`, it parses your JSON array of `{ key, attr, valid }` rules (falling back safely to the defaults if the JSON is malformed or is not an array).
3. **Fault-isolated `localStorage` reads:** Each key is read inside its own `try / catch`, so disabled cookies, private browsing restrictions, or sandboxed `iframe` rules never throw or block page rendering.
4. **Allowlist and attribute safety:** A stored value is applied only if the target attribute name matches `^data-[a-z0-9-]+$` (blocking `style`, `class`, or `on*` event attributes) and the stored string appears in that rule's `valid` array.
5. **System fallback when unset:** If a key is absent from `localStorage` (for example, the user has not pinned light or dark mode), `theme` writes nothing for that axis, allowing CSS `@media (prefers-color-scheme: dark)` to follow the operating system naturally.

What `theme` deliberately does **not** do:

- It does **not** render picker UI, attach a `MutationObserver` to `<html>`, or introduce a JavaScript theme store. `<html>`'s `data-ashlar-*` attributes remain the **UI control state** on the DOM.
- It imports nothing from [Core](./core.md), keeping the synchronous `<head>` file around `3 KB` (or ready to inline directly into `<head>` on pages with strict zero-blocking-request budgets).
- Serving it as an external file trades one small cacheable request for strict Content Security Policy compatibility (`script-src 'self'` without `'unsafe-inline'` or per-page script hashes).

## Examples

### Isolating storage keys across multiple apps on the same domain

When two applications share an origin (such as `app.example.com/crm` and `app.example.com/billing`), `localStorage` is shared across both paths. Add `data-ashlar-theme-prefix` so `theme` reads `billing-mode`, `billing-skin`, `billing-theme`, and `billing-density`:

```html
<head>
	<script src="/assets/ashlar-theme.iife.js" data-ashlar-theme-prefix="billing"></script>
	<link rel="stylesheet" href="/assets/ashlar.css">
</head>
```

### Restricting allowed presets or mapping custom keys

Pass `data-ashlar-theme-config` on `<script>` (or `<html>`) when your application exposes only selected palettes, defines custom `[data-ashlar-theme="..."]` brand presets in CSS, or uses existing `localStorage` key names:

```html
<head>
	<script
		src="/assets/ashlar-theme.iife.js"
		data-ashlar-theme-config='[
			{"key":"portal-mode","attr":"data-ashlar-mode","valid":["light","dark"]},
			{"key":"portal-theme","attr":"data-ashlar-theme","valid":["ocean","midnight"]},
			{"key":"portal-density","attr":"data-ashlar-density","valid":["compact","comfortable","spacious"]}
		]'></script>
	<link rel="stylesheet" href="/assets/ashlar.css">
</head>
```

### Wiring a Light, Dark, and System mode switcher

`theme` handles the early read before first paint; `persist` (`data-ashlar-persist`) handles button clicks and `localStorage` persistence declaratively without custom JavaScript.

### Mode (`data-ashlar-mode`)

```html
<ul aria-label="Color mode">
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-mode" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-mode" data-ashlar-value="light">Light</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-mode" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-mode" data-ashlar-value="dark">Dark</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-mode" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-mode" data-ashlar-value="">System</button></li>
</ul>
```

### Skin (`data-ashlar-skin`)

A skin changes structure only: radius, border width, shadows, layout geometry, and motion. Switching it never changes the colour scheme (colours come from the mode and theme axes; `glass` and `outline` still restyle button chrome) and never changes density, so add `data-ashlar-density="compact"` when you want compact proportions with `enterprise-edge`.

```html
<ul aria-label="Structural skin">
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-skin" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-skin" data-ashlar-value="">Base</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-skin" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-skin" data-ashlar-value="glass">Glass</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-skin" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-skin" data-ashlar-value="outline">Outline</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-skin" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-skin" data-ashlar-value="hairline">Hairline</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-skin" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-skin" data-ashlar-value="enterprise-edge">Enterprise Edge</button></li>
</ul>
```

### Theme (`data-ashlar-theme`)

```html
<ul aria-label="Color theme">
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-theme" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-theme" data-ashlar-value="">Default</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-theme" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-theme" data-ashlar-value="ocean">Ocean</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-theme" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-theme" data-ashlar-value="sunset">Sunset</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-theme" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-theme" data-ashlar-value="midnight">Midnight</button></li>
	<li><button type="button" class="btn btn-ghost btn-sm" data-ashlar-persist="ashlar-theme" data-ashlar-persist-target="html" data-ashlar-persist-attr="data-ashlar-theme" data-ashlar-value="aurora">Aurora</button></li>
</ul>
```

## Contract

The canonical distribution file is `dist/ashlar-theme.iife.js` (exported in `package.json` as `@livenetworks/ashlar/theme-init.js`; `components/theme/theme.js` is the standalone per-component build mirror).

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-theme-config` *(author)* | `<script>` or `<html>` | JSON array of `{ key, attr, valid }` | Default 4 axes | Custom storage-to-attribute rules (`attr` must match `data-*` and is lower-cased; `valid` must hold at least one non-empty string, and duplicates are dropped). Malformed or non-array JSON falls back to defaults; a valid array with zero accepted entries (`[]`) performs a deliberate no-op. Duplicate `key` or `attr` entries resolve deterministically via first-valid-wins without overwriting earlier entries (invalid entries do not claim a key or attribute). |
| `data-ashlar-theme-prefix` *(author)* | `<script>` or `<html>` | Non-empty string | `"ashlar"` | Prefix used for the four default `localStorage` keys (`{prefix}-mode`, `{prefix}-skin`, `{prefix}-theme`, `{prefix}-density`). Trailing hyphens are stripped automatically. |
| `data-ashlar-mode` *(author / runtime on `<html>`)* | `<html>` or scoped island | `"light"` \| `"dark"` | Absent (follows OS) | Color polarity and native `color-scheme` (`ashlar-mode` key by default). |
| `data-ashlar-skin` *(author / runtime on `<html>`)* | `<html>` or scoped island | `"glass"` \| `"outline"` \| `"hairline"` \| `"enterprise-edge"` | Absent (base skin) | Structural geometry, border, shadow, and motion preset; it never changes the colour scheme (`ashlar-skin` key by default). |
| `data-ashlar-theme` *(author / runtime on `<html>`)* | `<html>` or scoped island | `"ocean"` \| `"sunset"` \| `"midnight"` \| `"glass"` \| `"aurora"` \| `"violet"` \| `"cyber"` \| `"navy"` | Absent (default brand) | Brand color palette preset (`ashlar-theme` key by default; `navy` is intended for dark regions paired with `data-ashlar-mode="dark"`). |
| `data-ashlar-density` *(author / runtime on `<html>`)* | `<html>` or scoped element | `"compact"` \| `"comfortable"` \| `"spacious"` | Absent (`comfortable`) | Spatial rhythm, typography, and control-height tier (`ashlar-density` key by default). |

### Events

None. `theme` emits and listens to no DOM events.

### JavaScript API

`theme` guards against duplicate execution using an isolated `Symbol.for('ashlar.theme.bound')` marker alongside own-property checks on `window.Ashlar._themeBound` and `window.Ashlar.ashlarTheme` (pre-existing registrations are preserved and duplicate loads no-op without throwing on frozen or foreign `window.Ashlar` values).

| Member | Description |
|---|---|
| `window.Ashlar.ashlarTheme.apply(customConfig?, customPrefix?)` | Re-reads `localStorage` and writes matching allowlisted attributes onto `document.documentElement`, returning the array of `{ key, attr, value }` pairs applied. Calling `apply()`, `apply(undefined)`, or `apply('')` re-reads configuration from the `<script>` captured at load time (or `<html>`). `apply()` is additive — it never removes existing attributes when storage keys are empty. |

## Accessibility

Applying `data-ashlar-mode`, `data-ashlar-theme`, and `data-ashlar-density` before first paint avoids sudden full-viewport brightness flashes during navigation, keeps native browser controls and scrollbars (`color-scheme`) matched to the surface from frame one, and preserves `spacious` density (`18px` body text and `54px` WCAG AAA touch targets) without layout shifts for low-vision or motor-impaired users. When building a switcher UI, expose the active option with `aria-current="true"` (or `aria-pressed` on a binary toggle button).

## Common mistakes

- Adding `defer`, `async`, or `type="module"` to `<script src="/assets/ashlar-theme.iife.js">` → the script waits until after HTML parsing (and `document.currentScript` is `null` inside ES modules), causing the page to flash the default OS theme before switching → keep it a classic synchronous `<script>` in `<head>`.
- Placing `ashlar-theme.iife.js` *after* `<link rel="stylesheet">` → styles can evaluate before attributes are set on `<html>` → place the `<script>` tag above your stylesheet `<link>` tags.
- Saving a key or preset value in your settings UI that does not match `data-ashlar-theme-prefix` or `data-ashlar-theme-config`'s `valid` array → the value is rejected by the allowlist on the next page load → keep writer keys and preset lists identical to your `theme` configuration.
- Clearing `localStorage` and calling `window.Ashlar.ashlarTheme.apply()` expecting `<html>` attributes to disappear → `apply()` only sets matched keys so it never strips server-authored attributes → call `document.documentElement.removeAttribute(...)` explicitly when resetting to defaults at runtime.

## Related

- [Persist](./persist.md) — `localStorage` persistence for `toggle`, `tabs`, `search`, `filter`, and `sort` inside `<body>`.
- [Autosave](./autosave.md) — `localStorage` draft recovery for `<form>` fields.
- [Getting started](../getting-started.md) — loading Ashlar stylesheets and scripts in your HTML shell.
- [Core concepts](../concepts.md) — how Ashlar separates DOM control state from application data and runtime mechanics.
