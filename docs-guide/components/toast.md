---
title: Toast
summary: Renders non-blocking stacked notifications from an HTML template onto the browser top layer via window CustomEvents, with FIFO eviction and auto-dismiss timers.
since: 3.0
category: UI Components
order: 15
---

# Toast

> Place a `<ul data-ashlar-toast>` live region and `<template data-ashlar-template="ashlar-toast-item">` in your layout, then dispatch `ashlar-toast:enqueue` on `window`—Ashlar promotes the stack to the browser top layer above open modals, limits concurrent items, and auto-dismisses after the configured timeout.

## When to use it

- Transient success, error, warning, or info feedback after form submissions, background syncs, or row actions.
- Stacking above native `<dialog>` modals (top-layer `popover="manual"` keeps notifications visible over backdrops).
- Use [`confirm`](./confirm.md) or [`modal`](./modal.md) instead when the user must acknowledge or decide before proceeding.

## Quick start

Add `<ul data-ashlar-toast>` and its item `<template>` near the end of `<body>`:

```html
<ul
	id="ashlar-toast-container"
	data-ashlar-toast
	data-ashlar-toast-timeout="6000"
	data-ashlar-toast-max="5"
	aria-live="polite"
	aria-atomic="false">
	<template data-ashlar-template="ashlar-toast-item">
		<li data-ashlar-toast-item data-ashlar-attr="class:type">
			<div class="icon">
				<ul>
					<li data-ashlar-toast-when="success">✓</li>
					<li data-ashlar-toast-when="error">✕</li>
					<li data-ashlar-toast-when="warn">!</li>
					<li data-ashlar-toast-when="info">i</li>
				</ul>
			</div>
			<section class="content">
				<header>
					<strong class="title" data-ashlar-field="title"></strong>
					<button type="button" data-ashlar-toast-close aria-label="Close">×</button>
				</header>
				<main class="body" data-ashlar-field="message"></main>
			</section>
		</li>
	</template>
</ul>
```

## How it works

`toast` listens globally on `window` for `ashlar-toast:enqueue`, `ashlar-toast:clear`, and `ashlar-modal:open`.

When `ashlar-toast:enqueue` arrives (`{ type, title, message, data, timeout, container }`):
1. Resolves `[data-ashlar-toast]` (matching `detail.container` selector/element if supplied, else the first `[data-ashlar-toast]` or `#ashlar-toast-container`).
2. Clones `<template data-ashlar-template="ashlar-toast-item">` via `cloneTemplateScoped`, fills `type` (e.g. `class="success"` via `data-ashlar-attr="class:type"`), `title`, and string `message` via [`fill`](./fill.md). Array messages (`message: [...]`) and validation error maps (`data: { errors: {...} }`) append safe `textContent` `<ul><li>` lists inside `[data-ashlar-field="message"]`.
3. Appends `.ashlar-enter` before inserting, enforces FIFO max visible items (`data-ashlar-toast-max`, evicting the oldest `[data-ashlar-toast-item]`), promotes the container to top layer via `popover="manual"` + `showPopover()` (also re-promoting on `ashlar-modal:open` so toasts stay on top of dialogs), and clears `.ashlar-enter` on the next animation frame.
4. Schedules auto-dismiss after `timeout` ms (if `> 0`) and binds `[data-ashlar-toast-close]`. On dismiss, swaps `.ashlar-out` for `200ms`, removes the `<li>`, and hides the top-layer popover once no toast items remain. Pre-rendered server-side `<li data-ashlar-toast-item>` elements inside the container also hydrate automatically on load.

## Examples

### Showing success, warning, and validation error list toasts

Emit `ashlar-toast:enqueue` with a plain string message or array/errors object:

```html
<script>
	window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
		detail: {
			type: 'success', // 'success' | 'error' | 'warn' | 'warning' | 'info'
			title: 'Saved',
			message: 'Invoice settings updated.'
		}
	}));

	window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
		detail: {
			type: 'error',
			title: 'Validation failed',
			timeout: 0, // persistent until manually closed
			message: ['Name is required.', 'Email format is invalid.']
		}
	}));
</script>
```

### Clearing active notifications

Dispatch `ashlar-toast:clear` on `window` to dismiss all active toasts across containers (or pass `{ container: '#my-toasts' }`):

```html
<script>
	window.dispatchEvent(new CustomEvent('ashlar-toast:clear'));
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-toast` *(author)* | Container `<ul>` | Marker | — | Marks the live toast container and applies top-layer stacking styles. |
| `data-ashlar-toast-timeout` *(author)* | Container `<ul>` or SSR `<li>` | Integer ms (`0` disables auto-dismiss; min `500` in container spec) | `6000` | Default auto-dismiss duration before dismissal starts (`<li>` attribute overrides container default on hydration). |
| `data-ashlar-toast-max` *(author)* | Container `<ul>` | Positive integer (`>= 1`) | `5` | Maximum concurrent visible notifications before evicting oldest items. |
| `data-ashlar-toast-item` *(author & runtime)* | Template or SSR `<li>` | Marker | — | Identifies toast items (auto-added to template root `<li>` if omitted). |
| `data-ashlar-toast-close` *(author)* | `<button type="button">` inside item | Trigger | — | Manual close trigger inside each toast item. |
| `data-ashlar-toast-when` *(author, CSS)* | Icon list item | `"success"` \| `"error"` \| `"warn"` \| `"warning"` \| `"info"` | — | Reveals matching severity icon based on `<li class="...">`. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-toast:enqueue` | *(listens on `window`)* | `{ type?, title?, message?, data?, timeout?, container? }` | Builds and inserts a toast card into the resolved container. |
| `ashlar-toast:clear` | *(listens on `window`)* | `{ container? }` | Dismisses all active notifications in `container` (or all toast containers). |
| `ashlar-modal:open` | *(listens on `window`)* | `—` | Re-promotes containers holding active toasts above newly opened dialogs. |

### JavaScript API

Instance attached at `el.ashlarToast`.

| Member | Description |
|---|---|
| `timeoutDefault`, `max` | Live integer getters/setters backed by attributes. |
| `enqueue(opts)` | Builds and appends one toast item directly onto this container. |
| `clear()` | Dismisses all active toast items inside this container. |
| `destroy()` | Dismisses active items, hides the top-layer popover if empty, and deletes `el.ashlarToast`. |

## Accessibility

- Author `aria-live="polite"` and `aria-atomic="false"` on `<ul data-ashlar-toast>` so assistive technology reads new alerts without cutting off current announcements (`toast.js` leaves live-region attributes to HTML markup).
- Give close buttons `type="button"` and `aria-label="Close"`.
- Passing `timeout: 0` keeps critical errors visible until the user explicitly dismisses them.

## Common mistakes

- Omitting `<template data-ashlar-template="ashlar-toast-item">` on pages that dispatch `ashlar-toast:enqueue` → logs `[ashlar-toast] Template "ashlar-toast-item" not found` → include the `<template>` globally in your base layout.
- Expecting a `.closing` CSS class on dismiss → `toast.js` adds `.ashlar-enter` on insert and `.ashlar-out` for `200ms` during dismissal → hook custom animations onto `.ashlar-enter` and `.ashlar-out`.
- Passing HTML strings in `message` expecting markup formatting → text is escaped cleanly via `fill()`/`textContent` to prevent XSS → pass arrays of strings for bulleted multi-line error lists.

## Related

- [UI Coordinator](./ui-coordinator.md) — converts global form/HTTP responses into toast notifications automatically.
- [Fill](./fill.md) — populates toast template fields and class attribute safely.
- [Modal](./modal.md) — blocking confirmations and dialogs (toasts render above modals in the top layer).
