---
name: router
classification: coordinator
status: stable
domain: frontend
summary: SPA router engine managing declarative template routes, path specificity ranking, multi-region outlets, View Transitions, and teardown lifecycles.
source: components/router/src/router.js
tags: [router, spa, routing, navigation, view-transitions]
---

# 🧭 router

> **Classification:** ⚙️ Coordinator / Core Engine (Layer 3 - SPA Routing Engine)  
> Declared globally with route definitions in `<template data-ashlar-route="...">` elements rendering into `<main data-ashlar-outlet>` or auxiliary targets (`data-ashlar-route-target`). It intercepts click events on same-origin `<a>` tags and listens for `popstate`, matches the URL against specificity-ranked route patterns, and clones templates into designated outlets with `document.startViewTransition()` support. It unmounts old views by calling `.destroy()` on child components, leaving data fetching and view filling to route coordinators.

---

## 1. Core Behavior & Responsibility

The `router` component is the client-side SPA routing engine of Ashlar. It is located in [`components/router/src/router.js`](../../components/router/src/router.js).

*   **Declarative HTML Template Routes:** Routes are declared directly in HTML using `<template data-ashlar-route="...">`.
*   **Route Specificity Ranking:** Routes are ranked automatically based on pattern specificity:
    1. Static segments (e.g. `/posts/new`) have highest priority.
    2. Dynamic parameter segments (`:param`) have secondary priority.
    3. Wildcards (`*`) have lowest priority and act as catch-all or 404 routes.
*   **Multi-Region Support (Auxiliary Outlets):** Supports rendering into multiple independent, equally-authoritative target containers simultaneously. Beyond the primary outlet (`__primary__` mapping to `[data-ashlar-outlet]` or `<main>`), auxiliary regions render via `data-ashlar-route-target="id"`. A region with no match for the current URL auto-clears unless it carries `data-ashlar-route-keep`.
*   **Base URL & Subdirectory Deployment (`<base href="...">` / `data-ashlar-router-base`):** Automatically detects `<base href="...">` in `<head>` or `data-ashlar-router-base` on the outlet. Strips the base prefix when matching routes (enabling clean relative patterns like `/`, `/packages`), and automatically prepends the base prefix when creating absolute URLs for `history.pushState` and link navigation.
*   **Teardown & Garbage Collection Pipeline:** When a route target is unmounted, `router` recursively invokes `.destroy()` on all active component instances within the outlet to prevent memory leaks.
*   **Keep-Region State Survival:** Regions marked with `data-ashlar-route-keep` skip DOM replacement if the newly matched template node is identical, preserving internal DOM state (form values, scroll position, focus); `data-ashlar-route-keep` also opts a region out of auto-clear when the current URL has no match for it.
*   **View Transitions API:** Integrates with native `document.startViewTransition()` for hardware-accelerated page transitions, automatically skipping transitions on initial hydration and when `prefers-reduced-motion: reduce` is active.
*   **Hash Popstate Guard:** Ignores `popstate` events that only change the URL fragment/hash, allowing hash-driven mechanisms to process independently without tearing down active routes.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT reference or depend on specific UI components:** Completely decoupled from modals, popovers, toasts, or form elements.
> - **Does NOT fetch remote template HTML:** Page templates are declared in the DOM. Async template fetching is handled by [`ajax`](./ajax.md).
> - **Does NOT handle authentication / business guards:** Route guards and access control logic belong in application-level coordinators.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<!-- Primary Routes -->
<template data-ashlar-route="/" data-ashlar-route-title="Home">
    <section class="page-home">
        <h1>Welcome Home</h1>
    </section>
</template>

<template data-ashlar-route="/users" data-ashlar-route-title="Users">
    <section class="page-users">
        <h1>Users List</h1>
    </section>
</template>

<!-- Dynamic Route Parameter -->
<template data-ashlar-route="/users/:id" data-ashlar-route-title="User Profile">
    <section class="page-user-profile">
        <h1>User Details</h1>
    </section>
</template>

<!-- Auxiliary Region Route (data-ashlar-route-target) -->
<template data-ashlar-route="/users/:id" 
          data-ashlar-route-target="sidebar-panel" 
          data-ashlar-route-title="User Sidebar">
    <aside class="sidebar-details">
        <h3>User Quick Stats</h3>
    </aside>
</template>

<!-- Wildcard 404 Route -->
<template data-ashlar-route="*" data-ashlar-route-title="Page Not Found">
    <section class="page-not-found">
        <h1>Error 404</h1>
        <p>The requested page could not be found.</p>
    </section>
</template>

<!-- Outlets / Target Containers -->
<main data-ashlar-outlet></main>
<div id="sidebar-panel" data-ashlar-route-keep></div>

<!-- Intercepted Anchor Links -->
<a href="/">Home</a>
<a href="/users">Users</a>
<a href="/users/42">User 42</a>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-route` | `<template>` | String | — | Registers template as a route with specified pattern (e.g. `/users/:id` or `*`). |
| `data-ashlar-route-target` | `<template>` | String | — | ID of target container for auxiliary regions (defaults to primary `[data-ashlar-outlet]`). |
| `data-ashlar-route-title` | `<template>` | String | — | Document title to apply on route match (`document.title`). |
| `data-ashlar-route-keep` | Outlet Container | Flag | — | Skips DOM re-rendering when the matched template node has not changed, and opts the region out of auto-clear when the current URL has no match for it. |
| `data-ashlar-outlet` | `<main>` / `<div>` | Flag | — | Identifies the primary outlet container for main routes. |
| `data-ashlar-router-base` | Outlet Container | String | — | Base URL prefix for subdirectory routing (e.g. `/spa`). Also inferred from `<base href="...">` in `<head>`. |
| `data-ashlar-router-hydrate` | Outlet Container | Flag | — | Prevents cloning initial template during server-side pre-rendered hydration. |

### Programmatic JS API (`window.Ashlar.router` / `router`)

| Method | Parameters | Return | Description |
|---|---|---|---|
| `window.Ashlar.router.navigate` | `(fullPath: String)` | `void` | Triggers client SPA navigation with history push (`history.pushState`), automatically resolving against the base URL. |
| `window.Ashlar.router.replace` | `(fullPath: String)` | `void` | Triggers client SPA navigation replacing current history entry (`history.replaceState`), automatically resolving against the base URL. |
| `window.Ashlar.router.current` | `()` | `Object` | Returns active route state `{ path, params, query, route, regions }`. |
| `window.Ashlar.router.base` | `()` | `String` | Returns the active normalized base URL prefix (e.g. `"/spa"` or `""`). |
| `window.Ashlar.router.toUrl` | `(relPath: String)` | `String` | Converts a relative route path to a full absolute URL prefixed with the base URL (e.g. `"/spa/packages"`). |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-router:before-navigate` | Emits | Yes | Dispatched once per navigation in which at least one region matched, before any region swap or clear. Calling `preventDefault()` aborts the navigation. | `{ from: String, to: String, params: Object, query: Object }` |
| `ashlar-router:navigated` | Emits | No | Dispatched on each region that mounted a template after DOM replacement and (for the owning region) focus setup. | `{ path, fullPath, base, params, query, route, target, region, isHydration }` |
| `ashlar-router:not-found` | Emits | No | Dispatched when no region matches the requested URL. | `{ path: String }` |

---

## 4. CSS Styling & Behavioral Concept

Integrates natively with View Transitions API:

```scss
// CSS View Transitions customization (bundled in theme/utilities/_animations.scss)
@include motion-safe {
    ::view-transition-old(root) {
        animation: ashlar-view-fade-out var(--transition-fast) ease-out;
    }
    ::view-transition-new(root) {
        animation: ashlar-view-fade-in var(--transition-fast) ease-in;
    }
}

@include motion-reduce {
    ::view-transition-group(*),
    ::view-transition-old(*),
    ::view-transition-new(*) {
        animation: none !important;
    }
}
```

When `(prefers-reduced-motion: reduce)` matches, `router` also bypasses `document.startViewTransition()` completely so route swaps execute synchronously without transition snapshots.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Focus Management:** On route navigation, `router` automatically shifts focus to the navigation's owning region (the primary if it swapped, otherwise the first region — in registration order — that swapped) to prevent keyboard users from losing context. It locates the first heading (`h1-h6`) inside the new container, applies `tabindex="-1"`, and invokes `.focus()`. If no heading is found, it focuses the outlet container itself.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Placing `<template data-ashlar-route="...">` Inside Its Own Outlet:** Placing template tags inside `<main>` causes the template to be destroyed on the first route swap. Always place route templates at the root level outside outlets.
> 2. **Using Reserved Target Keyword `__primary__`:** `__primary__` is an internal sentinel key. Explicitly setting `data-ashlar-route-target="__primary__"` is rejected with a console warning.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant DOM as Document DOM
    participant Router as router JS
    participant Outlet as main[data-ashlar-outlet]
    participant History as window.history

    User->>DOM: Click link <a href="/users/42">
    DOM->>Router: Intercept click event
    Router->>Router: Normalize path & resolve route match
    Router->>Outlet: dispatch ashlar-router:before-navigate { from, to, params }
    
    alt Cancelled via preventDefault()
        Outlet-->>Router: Abort navigation
    else Approved
        Router->>History: pushState(null, '', '/users/42')
        Router->>Outlet: Run _teardownOutlet() (call .destroy() on old children)
        Router->>Outlet: Clone template & replace DOM content
        Router->>Outlet: Auto-focus first heading (h1-h6) & scroll to top
        Router->>Outlet: dispatch ashlar-router:navigated { path, params, region }
    end
```

---

## 7. Related Components

- [`nav.md`](./nav.md) — Patches `history.pushState`/`replaceState` and listens to `popstate` to update active link states upon navigation.
- [`ajax.md`](./ajax.md) — Asynchronous content loader for template elements.
