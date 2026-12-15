---
title: Include
summary: Loads HTML fragments asynchronously into a template element and swaps them into the DOM once fetched.
since: 3.0
category: Data & Network
order: 16
---

# Include

> Put `data-ashlar-include="<url>"` on a `<template>` element to fetch an HTML partial over HTTP, parse it safely, and replace the template tag with the loaded markup.

## When to use it

- Loading reusable HTML chrome (headers, sidebars, drawers, modal bodies) lazily or once across multiple pages from static partial files.
- Deferring non-critical secondary fragments until initialization without writing custom `fetch` glue.
- Use [`ajax`](./ajax.md) instead when you need response handling, form submission, or targeted DOM swaps triggered by user clicks or events.
- Use [`fill`](./fill.md) when the HTML structure is already on the page and only data values need to be bound.

## Quick start

Place `<template data-ashlar-include="...">` where the fetched markup should appear:

```html
<template data-ashlar-include="/partials/site-footer.html"></template>
```

## How it works

On initialization, `include` reads `data-ashlar-include` on `<template>` elements. While loading, it calls `holdInit()` on `core` so components inside the inserted markup are discovered and initialized together once the fragment mounts (`releaseInit()` is always called in a `finally` block).

Multiple `<template>` elements pointing to the same URL share one in-flight/resolved promise in an internal cache, so duplicate partials on a page only trigger one network request. Failed fetches are evicted from the cache so later dynamic insertions of the same URL can retry.

The fetched HTML is parsed inside a detached throwaway `<template>` (so scripts inside `innerHTML` do not execute eagerly during parsing), copied onto `dom.content`, inserted directly before the original `<template>` element via `replaceWith(dom.content)`, and then emits `ashlar-include:loaded` (or `ashlar-include:error`) on the inserted sibling node (or parent if the partial is empty).

## Examples

### Partial with interactive components inside

Because `include` holds core initialization while the fragment downloads, Ashlar components inside the loaded HTML activate automatically when mounted:

```html
<main>
	<template data-ashlar-include="/partials/notification-center.html"></template>
</main>
```

### Listening for load completion or failure

Listen on the parent container, since the `<template>` node itself is replaced as soon as the fragment mounts:

```html
<section id="dashboard-panel">
	<template data-ashlar-include="/partials/metrics.html"></template>
</section>

<script>
	const panel = document.getElementById('dashboard-panel');
	panel.addEventListener('ashlar-include:loaded', (e) => {
		console.log('Mounted partial:', e.detail.url);
	});
	panel.addEventListener('ashlar-include:error', (e) => {
		e.detail.target.textContent = 'Could not load partial.';
	});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-include` *(author)* | `<template>` | URL string | — | Partial HTML endpoint to fetch and mount in place of the `<template>`. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-include:loaded` | No | `{ target, url }` | After the fetched fragment replaces the `<template>`; dispatched on the first inserted element (or the parent if empty). |
| `ashlar-include:error` | No | `{ target, url, error }` | On HTTP non-OK status or network failure; dispatched on the `<template>` element. |

### JavaScript API

Instance attached at `el.ashlarInclude`.

| Member | Description |
|---|---|
| `url` | Live string getter/setter backed by `data-ashlar-include`. |
| `destroy()` | Cleans up the instance reference from the element. |

## Accessibility

Because `<template>` elements render nothing until replaced, screen readers will not announce placeholder content unless you wrap the `<template>` inside a loading region (for example, an `aria-busy="true"` container cleared on `ashlar-include:loaded`). Ensure any partials mounted into landmarks preserve heading hierarchy and focusable labels.

## Common mistakes

- Putting `data-ashlar-include` on a `<div>` or `<section>` instead of `<template>` → the selector `template[data-ashlar-include]` only matches `<template>` tags → wrap the include attribute in `<template data-ashlar-include="...">`.
- Attaching `ashlar-include:loaded` directly to the `<template>` element expecting it to stay in the DOM → `replaceWith` removes the `<template>` before emitting `loaded` → listen on a stable ancestor element instead.
- Pointing `data-ashlar-include` at untrusted or user-supplied HTML → `include` is for trusted application templates only; `<script>` tags stay inert in `<template>`, but inline `on*` event attributes run once cloned into the document → serve developer-authored partials from trusted same-origin paths and enforce a strong Content Security Policy.

## Related

- [Core](./core.md) — initialization holding (`holdInit` / `releaseInit`) and component discovery.
- [AJAX](./ajax.md) — interactive partial fetches and action requests.
- [Fill](./fill.md) — client-side template population from JSON objects.
