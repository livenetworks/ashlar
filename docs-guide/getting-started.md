---
title: Getting started
summary: Install Ashlar, load its CSS and JavaScript, and run your first attribute-driven component.
since: 3.0
order: 1
---

# Getting started

> Ashlar is a zero-dependency frontend library where semantic HTML carries your structure, CSS owns visual state, and `data-ashlar-*` attributes drive behavior automatically through `MutationObserver`.

## Install

Install from npm:

```bash
npm install @livenetworks/ashlar
```

You can also vendor the repository as a Git submodule or serve the prebuilt files directly from `dist/` without a bundler.

## Load CSS and JavaScript

### Option A: Prebuilt bundles (npm / bundler)

Import the auto-initializing JavaScript entry and one stylesheet:

```js
import '@livenetworks/ashlar';
import '@livenetworks/ashlar/full.css';
```

Available CSS exports in `package.json`:

| Import | Contents |
|---|---|
| `@livenetworks/ashlar/full.css` | Functional state rules plus the full Ashlar design system (`dist/ashlar.css`). |
| `@livenetworks/ashlar/core.css` | Minimal functional state rules only — bring your own theme (`dist/ashlar-core.css`). |
| `@livenetworks/ashlar/theme.css` | Visual design tokens and component skins without functional JS rules (`dist/ashlar-theme.css`). |
| `@livenetworks/ashlar/tailwind.css` | Tailwind CSS v4 build with equivalent component styling (`dist/ashlar-tailwind.css`). |
| `@livenetworks/ashlar/landing.css` | Landing and presentation styling (`dist/ashlar-landing.css`). |

In development, you can also load `@livenetworks/ashlar/dev.css` and `@livenetworks/ashlar/dev.js` to surface contract warnings; see [Debug](./components/debug.md).

### Option B: Plain HTML `<script>` and `<link>`

Drop the compiled CSS and IIFE script into your HTML `<head>`:

```html
<link rel="stylesheet" href="/assets/ashlar.css">
<script src="/assets/ashlar.iife.js" defer></script>
```

No `init()` call is required. Every component registers itself on load and watches `document.body` for matching `data-ashlar-*` attributes, including markup added later by `fetch` or `innerHTML`.

### Option C: Source SCSS + ES modules

If you want to customize SCSS tokens or apply Ashlar mixins to your own selectors:

```scss
@use '@livenetworks/ashlar/theme/ashlar.scss';
```

```js
import '@livenetworks/ashlar/components/index.js';
```

You can also import individual standalone component scripts from `@livenetworks/ashlar/components/<name>/<name>.js` when you only need a subset.

## Your first component

Paste this into any page that loads Ashlar's CSS and JavaScript:

```html
<button type="button" class="btn" data-ashlar-modal-for="welcome-dialog">
	Open dialog
</button>

<dialog class="ashlar-modal" data-ashlar-modal id="welcome-dialog">
	<form>
		<header>
			<h3>Welcome to Ashlar</h3>
			<button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
		</header>
		<main>
			<p>Open state lives in <code>data-ashlar-modal</code> on this element.</p>
		</main>
		<footer>
			<button type="button" class="btn" data-ashlar-modal-close>Close</button>
		</footer>
	</form>
</dialog>
```

Click **Open dialog**. Ashlar sets `data-ashlar-modal="open"` on `#welcome-dialog`, calls native `showModal()`, locks page scroll, and moves focus inside. Pressing <kbd>Escape</kbd> or clicking **Close** sets `data-ashlar-modal="close"` and restores focus.

To inspect it live, open your browser DevTools, change `data-ashlar-modal="close"` to `data-ashlar-modal="open"` on `<dialog>`, and watch it open immediately.

## Browser support

Ashlar targets evergreen browsers with native `<dialog>` and Popover API support:

- Chrome / Edge 114+
- Safari 17.4+
- Firefox 125+

## Next

- Read [Core concepts](./concepts.md) to understand attribute-driven state, events, and coordinators.
- Browse [Toggle](./components/toggle.md) and [Modal](./components/modal.md) to see the base state primitives in action.
