---
title: Getting started
summary: Learn the HTML-first mental model, load Ashlar's CSS and JavaScript, and add interactive behavior to plain HTML.
since: 3.0
order: 1
---

# Getting started

> **You do not build your interface around Ashlar components. You build your interface with HTML, and Ashlar adds behavior to it.**

Most frontend libraries ask you to move your markup into JavaScript components, templates, or render functions. Ashlar works the other way around:

1. You write standard, semantic HTML (`<button>`, `<section>`, `<dialog>`, `<form>`, `<table>`).
2. Ashlar's CSS gives those elements clean layout and visual state.
3. Adding `data-ashlar-*` attributes turns on interactive behavior automatically — no manual initialization calls and no wrapper framework required.

Whether your HTML comes from a backend framework (Laravel, Django, Rails, Go), static `.html` files, or client-side `<template>` views, the exact same markup rules apply.

## 1. Install or include Ashlar

Choose whichever integration fits your project — Ashlar does not require a specific build setup.

### Option A: Plain HTML (`<link>` and `<script>`)

Copy the prebuilt files from `dist/` and drop them into your `<head>`:

```html
<link rel="stylesheet" href="/assets/ashlar.css">
<script src="/assets/ashlar.iife.js" defer></script>
```

If your application lets users switch light/dark mode, skins, palettes, or density and saves that choice in `localStorage`, load `ashlar-theme.iife.js` synchronously in `<head>` **before** `ashlar.css` so pages never flash the wrong theme during navigation — see [Theme](./components/theme.md).

There is no `Ashlar.init()` function to call. Every component registers itself on load and watches the page for matching `data-ashlar-*` attributes — including HTML inserted later via `fetch()` or server partials.

### Option B: Prebuilt bundles (npm / bundler)

Install from npm:

```bash
npm install @livenetworks/ashlar
```

Import the auto-initializing runtime and a stylesheet in your entry script:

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
| `@livenetworks/ashlar/theme-init.js` | Standalone synchronous `<head>` script restoring saved theme attributes before first paint (`dist/ashlar-theme.iife.js`). |

During local development, add `data-ashlar-debug` to `<body>` (and optionally load `@livenetworks/ashlar/dev.css` and `@livenetworks/ashlar/dev.js`) to catch broken ID targets or attribute typos early; see [Debug](./components/debug.md).

### Option C: Source SCSS + ES modules

If you want to customize SCSS design tokens, use Ashlar mixins in your own stylesheets, or bundle only specific components:

```scss
@use '@livenetworks/ashlar/theme/ashlar.scss';
```

```js
import '@livenetworks/ashlar/components/index.js';
```

You can also import individual components from `@livenetworks/ashlar/components/<name>/<name>.js` when you only need a few primitives.

You can alternatively vendor the repository as a Git submodule and import from that directory directly.

## 2. Start with plain HTML

Before opening dialogs or connecting APIs, look at a complete HTML page with two simple attributes — a collapsible panel ([Toggle](./components/toggle.md)) and a hover/focus hint ([Tooltip](./components/tooltip.md)):

```html
<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>My first Ashlar page</title>
	<link rel="stylesheet" href="/assets/ashlar.css">
	<script src="/assets/ashlar.iife.js" defer></script>
</head>
<body>
	<main class="section">
		<h1>Project overview</h1>

		<button
			type="button"
			class="btn"
			data-ashlar-toggle-for="release-notes"
			data-ashlar-tooltip="Show or hide the summary">
			Toggle release notes
		</button>

		<section id="release-notes" data-ashlar-toggle="close" class="collapsible">
			<div class="collapsible-body">
				<p>This is ordinary HTML. Changing data-ashlar-toggle opens or closes it.</p>
			</div>
		</section>
	</main>
</body>
</html>
```

Notice what is **not** here:

- No JavaScript query selectors or click listeners.
- No wrapper components around your `<main>` or `<p>`.
- The `<button>` points to `id="release-notes"` using `data-ashlar-toggle-for="release-notes"`.
- The `<section>` holds its current state right in `data-ashlar-toggle="close"`. When clicked, Ashlar updates that attribute to `"open"` and keeps `aria-expanded` in sync for screen readers.

## 3. Try an interactive dialog

The exact same pattern scales up to richer browser primitives like native `<dialog>` ([Modal](./components/modal.md)). Paste this into your page:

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

Click **Open dialog**. Ashlar sets `data-ashlar-modal="open"` on `#welcome-dialog`, calls native `showModal()`, locks background scroll, and moves keyboard focus inside. Pressing <kbd>Escape</kbd> or clicking **Close** sets `data-ashlar-modal="close"` and returns focus to the button.

**Try this in DevTools:** Open your browser's Elements inspector, edit `data-ashlar-modal="close"` to `data-ashlar-modal="open"` directly on the `<dialog>` tag, and press <kbd>Enter</kbd>. The modal opens immediately — because the HTML attribute *is* the live state.

## Browser support

Ashlar targets modern evergreen browsers with native `<dialog>` and Popover API support:

- Chrome / Edge 114+
- Safari 17.4+
- Firefox 125+

## Where to go next

1. **[Core concepts](./concepts.md)** — understand how attributes, events, state layers, and coordinators fit together.
2. **[Architecture & catalog](./architecture-map.md)** — see how UI components, coordinators, data infrastructure, and runtime utilities are organized.
3. **[Tutorial: Building an application with Ashlar](./tutorial/01-html-foundation.md)** — build a complete User Management interface step by step from plain HTML to offline-capable CRUD.
