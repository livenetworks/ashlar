---
title: Router
summary: Single-page client router that matches specificity-ranked template routes, updates primary and auxiliary outlets atomically with View Transitions, and cleans up unmounted components.
since: 3.0
category: Coordinators
order: 15
---

# Router

> Declare `<template data-ashlar-route="...">` views alongside `<main data-ashlar-outlet>`—Ashlar intercepts same-origin links and `popstate`, resolves specificity-ranked routes across primary and auxiliary regions, tears down outgoing component instances cleanly, and swaps views inside a View Transition.

## When to use it

- Client-side single-page applications built from HTML `<template>` routes with URL parameters (`/users/:id`), wildcards (`*`), and optional secondary sidebar/panel regions.
- Coordinating route updates cleanly with [`nav`](./nav.md), [`data-coordinator`](./data-coordinator.md), and URL hash components (`modal`, `tabs`).
- Use standard multi-page links (or [`include`](./include.md) / [`ajax`](./ajax.md)) if every route requires server-rendered responses rather than client templates.

## Quick start

Define routes outside `<main data-ashlar-outlet>` and let standard `<a>` links drive navigation:

```html
<nav data-ashlar-nav aria-label="Main navigation">
	<a href="/">Home</a>
	<a href="/users/42">Profile</a>
</nav>

<main data-ashlar-outlet></main>

<template data-ashlar-route="/" data-ashlar-route-title="Home">
	<h1>Welcome</h1>
</template>

<template data-ashlar-route="/users/:id" data-ashlar-route-title="User {{ id }}">
	<h1>User profile</h1>
</template>
```

## How it works

Every `<template data-ashlar-route="<pattern>">` registers a route into either the primary region (`__primary__`, resolved to `[data-ashlar-outlet]` or `<main>`) or an auxiliary region identified by element `id` via `data-ashlar-route-target`. Within each region, routes rank by specificity: static segments outrank `:param` segments, which outrank wildcards (`*`).

On click of a qualifying same-origin HTTP(S) link (unsafe schemes such as `javascript:` or non-HTTP links like `mailto:` are never intercepted) or on browser `popstate` (skipping hash-only `popstate` changes) or programmatic `router.navigate(path)` / `router.replace(path)` (both validated against the current origin, rejecting cross-origin, non-HTTP, and unsafe URLs):
1. Path matching runs across every region independently. Base path prefixes (`data-ashlar-router-base` on the outlet or `<base href>`) are stripped before matching and prepended automatically to `history.pushState` / `replaceState`.
2. If **no** region matches, `ashlar-router:not-found` fires on `document.body` without clearing existing DOM.
3. Otherwise, `ashlar-router:before-navigate` (cancelable) fires once on the primary outlet (or `document.body`). Canceling aborts navigation across all regions.
4. Inside `document.startViewTransition()` (when available, not initial boot hydration, and `prefers-reduced-motion: reduce` is not active), regions without a match are cleared (calling `.destroy()` recursively on child `ashlar*` components and popovers whose triggers lived inside the outgoing tree) unless marked `data-ashlar-route-keep`, while matched regions mount their template (skipping DOM replacement if `data-ashlar-route-keep` matches the already-mounted template or during `data-ashlar-router-hydrate` boot).
5. The owning region updates `document.title` (interpolating `{{ param }}` tokens from route parameters), scrolls `<main>` into view if primary, focuses the first heading (`h1`–`h6`) or outlet container, and emits `ashlar-router:navigated` (`deferred one microtask` during initial page boot so inline page scripts registered in the same load burst catch the initial event).

## Examples

### Multi-region routes, keep-alive panels, and base URL

Target a persistent sidebar with `data-ashlar-route-target="detail-panel"` while marking it `data-ashlar-route-keep` so unchanged templates stay mounted and unmatched URLs leave it untouched:

```html
<main data-ashlar-outlet data-ashlar-router-base="/app" data-ashlar-router-hydrate>
	<!-- Optional server-rendered initial HTML matching the initial route -->
	<h1>Dashboard</h1>
</main>

<aside id="detail-panel" data-ashlar-route-keep></aside>

<template data-ashlar-route="/" data-ashlar-route-title="Dashboard">
	<h1>Dashboard</h1>
</template>

<template data-ashlar-route="/orders/:id" data-ashlar-route-title="Order {{ id }}">
	<h1>Order details</h1>
</template>

<template data-ashlar-route="/orders/:id" data-ashlar-route-target="detail-panel">
	<h2>Order sidebar</h2>
</template>

<template data-ashlar-route="*" data-ashlar-route-title="Not found">
	<h1>404 — Page not found</h1>
</template>
```

### Reading route params inside a page script

Listen for `ashlar-router:navigated` on `document` or read `window.Ashlar.router.current()`:

```html
<script>
	document.addEventListener('ashlar-router:navigated', (e) => {
		const { path, params, query, region } = e.detail;
		console.log(`Mounted ${region} for ${path}`, params, query);
	});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-route` *(author)* | `<template>` | Path pattern (e.g. `"/"`, `"/users/:id"`, `"*"`) | — | Registers a route template in the target region. |
| `data-ashlar-route-target` *(author)* | `<template>` | Auxiliary element `id` (cannot be `"__primary__"`) | Primary outlet | Targets an auxiliary container by ID instead of the default outlet. |
| `data-ashlar-route-title` *(author)* | `<template>` | Title string (supports `{{ param }}` placeholders) | — | Sets `document.title` when this route owns the navigation. |
| `data-ashlar-outlet` *(author)* | Primary container (`<main>` or `<div>`) | Marker | Falls back to `<main>` | Designates the primary outlet container. |
| `data-ashlar-route-keep` *(author)* | Outlet / auxiliary container | Boolean presence | `false` | Keeps DOM alive when the same template matches again, and prevents auto-clearing when unmatched. |
| `data-ashlar-router-base` *(author)* | Outlet container | Path prefix string (e.g. `"/spa"`) | Inferred from `<base href>` or `""` | Base pathname stripped before matching and prepended to History URLs. |
| `data-ashlar-router-hydrate` *(author)* | Outlet container | Boolean presence | `false` | Preserves existing server-rendered HTML on initial boot instead of cloning the route template. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-router:before-navigate` | Yes | `{ from, to, path, params, query }` | Dispatched on primary outlet (or `document.body`) once at least one region matches; `preventDefault()` aborts all swaps and history changes. |
| `ashlar-router:navigated` | No | `{ path, fullPath, base, params, query, route, target, region, isHydration }` | Dispatched on each swapped region's element after DOM update (deferred one microtask on initial boot, where `isHydration` is `true`). |
| `ashlar-router:not-found` | No | `{ path }` | Dispatched on `document.body` when zero regions match the path; existing DOM stays intact. |

### JavaScript API

Singleton attached at `window.Ashlar.router` (plus per-template `el.ashlarRoute` with `destroy()`).

| Member | Description |
|---|---|
| `Ashlar.router.navigate(fullPath)` | Navigates programmatically using `history.pushState` after validating the target against the current origin (rejects cross-origin, non-HTTP, and unsafe URLs). |
| `Ashlar.router.replace(fullPath)` | Navigates programmatically using `history.replaceState` after validating the target against the current origin (rejects cross-origin, non-HTTP, and unsafe URLs). |
| `Ashlar.router.current()` | Returns `{ path, fullPath, base, params, query, route, regions }` or `null` before first boot navigation. |
| `Ashlar.router.base()` | Returns normalized active base prefix (e.g. `"/spa"` or `""`). |
| `Ashlar.router.toUrl(relPath)` | Converts a route-relative path into a base-prefixed URL string. |

## Accessibility

- After swapping the owning region (primary region if matched, else first swapped auxiliary region), `router` applies `tabindex="-1"` and focuses the first heading (`h1`–`h6`), or the outlet element if no heading exists, announcing route changes cleanly to screen readers.
- Initial hydration (`isHydration`) preserves initial page focus without jumping.

## Common mistakes

- Nesting `<template data-ashlar-route="...">` inside `<main data-ashlar-outlet>` → the very first swap calls `replaceChildren()` on `<main>`, wiping out the route templates → always declare route `<template>` tags outside outlets (for example as direct children of `<body>`).
- Passing a `#` selector to `data-ashlar-route-target="#sidebar"` → the router looks up auxiliary containers with `document.getElementById(targetId)` → pass the bare ID (`data-ashlar-route-target="sidebar"`).
- Using `"__primary__"` as an auxiliary element ID → reserved internally for the default outlet and rejected with a warning.

## Related

- [Nav](./nav.md) — highlights active links automatically across `pushState`, `replaceState`, and `popstate`.
- [Hash](./hash.md) and [Modal](./modal.md) — URL fragment state preserved across router boot.
- [UI Coordinator](./ui-coordinator.md) — shared window-level UI reactions.
