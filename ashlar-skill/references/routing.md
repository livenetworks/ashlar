# Routing, URL State & Persistence Reference

> **Verified against:** `components/router/src/router.js`, `components/core/hash.js`, `components/core/query.js`, `components/persist/src/persist.js`, `components/ui-coordinator/src/ui-coordinator.js`, and `spa-starter/README.md` (`v3.2.2`).

---

## 1. Choosing the Right Navigation Mechanism

| Need | Use | Don't Use |
| --- | --- | --- |
| Traditional server-rendered pages | Plain `<a href="/path">` (+ `nav` for `aria-current`) | `router` |
| Partial server HTML fragment swaps | `ajax` (`data-ashlar-ajax`) | `router` |
| Client-side SPA views with `<template>` routes | `router` (`<template data-ashlar-route="...">`) | Hand-rolled `history.pushState` switch statements |
| Deep-linked modals or tabs | `#hash` codec (`data-ashlar-hash`, `ui-coordinator`, `tabs`) | Pathname routes for transient dialogs |
| Shareable search, filter, or sort state | `?query` codec (`data-ashlar-query`) or `#hash` (`data-ashlar-hash`) | Putting table filters in `localStorage` only |
| Restoring user UI preferences across sessions | `persist` (`data-ashlar-persist`) | `data-store` for toggle/tab UI flags |

---

## 2. SPA Router (`components/router/src/router.js`)

### Declarative Route Templates & Regions

```html
<!-- Primary outlet -->
<main data-ashlar-outlet data-ashlar-router-base="/app"></main>

<!-- Route templates MUST live OUTSIDE their own outlet -->
<template data-ashlar-route="/items" data-ashlar-route-title="Items">
	<h1>Items</h1>
</template>
<template data-ashlar-route="/items/:id" data-ashlar-route-title="Item {{ id }}">
	<h1 data-ashlar-field="title"></h1>
</template>
<template data-ashlar-route="*" data-ashlar-route-title="Not found">
	<h1>Page not found</h1>
</template>

<!-- Optional named auxiliary region -->
<aside id="inspector"></aside>
<template data-ashlar-route="/items/:id" data-ashlar-route-target="inspector">
	<section data-ashlar-fillable>...</section>
</template>
```

### Routing Rules & Attributes

- **Specificity sorting (`_compareSpecificity`):** Static segments > `:param` segments > `*` wildcard. Root catch-all `*` ranks last.
- **Reserved region key:** `"__primary__"` is reserved internally; `data-ashlar-route-target="__primary__"` is rejected with a dev warning (`router.js:560-563`).
- **Self-containment guard:** Never place a `<template data-ashlar-route>` inside its own outlet (`router.js:590-593` warns).
- **Keep-alive outlet:** `data-ashlar-route-keep` preserves the mounted DOM if the same route template stays matched across navigations.
- **SSR hydration:** `data-ashlar-router-hydrate` preserves initial server-rendered content inside the outlet on first boot instead of wiping and re-cloning the template.
- **Base path resolution:** Checks `[data-ashlar-router-base]` on `[data-ashlar-outlet]` or any element, falling back to `<base href>`.

### Complete Navigation Pipeline (`_navigate`)

1. Validates URL via `isSafeUrl(fullPath, 'href')` and `resolveNavigationTarget(fullPath, origin)` (blocks cross-origin, non-HTTP, and unsafe schemes).
2. Matches normalized path independently against every registered region (`regionRegistry`).
3. **Federated 404:** If **no** region matches, emits `ashlar-router:not-found` on `document.body` and returns **without wiping existing DOM**.
4. **Single cancelable gate:** Dispatches `ashlar-router:before-navigate` (`{ from, to, path, params, query }`) on the primary outlet (even for aux-only matches!). `e.preventDefault()` aborts **all** regions and history updates.
5. Updates browser history (`pushState` / `replaceState` / `skip` on `popstate`). Note: initial `_boot` preserves `window.location.hash` so `#modal-id` deep links survive initial load (`router.js:543`).
6. Wraps atomic swaps inside `document.startViewTransition(executeSwaps)` when available, non-hydration, and `!prefers-reduced-motion`.
7. Inside `executeSwaps`: runs `_teardownOutlet(target)` (destroys every `el.ashlar*` component and shell-level popovers whose trigger lived inside the outlet), calls `target.replaceChildren(clone)`, updates `document.title` (substituting `{{ param }}`), sets `tabindex="-1"` and focuses first heading `h1`–`h6` (or outlet), scrolls primary outlet into view (`behavior: 'instant'`), and emits `ashlar-router:navigated` (`{ path, fullPath, base, params, query, route, target, region, isHydration }`).
8. **Boot timing:** During initial `_boot`, `navigated` and `not-found` are deferred one microtask (`_dispatchMaybeDeferred`) so listeners attached later in the same `DOMContentLoaded` burst still receive them.

### Programmatic API (`window.Ashlar.router`)

| Method | Return | Description |
| --- | --- | --- |
| `window.Ashlar.router.navigate(fullPath)` | `void` | Client navigation with `history.pushState`. |
| `window.Ashlar.router.replace(fullPath)` | `void` | Client navigation with `history.replaceState`. |
| `window.Ashlar.router.current()` | `Object\|null` | Returns `{ path, fullPath, base, params, query, route, regions }` (or `null` before boot / on aux-only routes). |
| `window.Ashlar.router.base()` | `String` | Active normalized base prefix (e.g. `"/spa"` or `""`). |
| `window.Ashlar.router.toUrl(relPath)` | `String` | Prefixes relative path with active base URL. |

---

## 3. SPA 3-Zone HTML Architecture (`spa-starter/README.md`)

Partition every SPA document into three lifetime zones:

| Zone | Placement | Contents |
| --- | --- | --- |
| **`shell`** | Persistent chrome | Header, sidebar, `[data-ashlar-outlet]` |
| **`persistent`** | Outside `[data-ashlar-outlet]` | `<dialog data-ashlar-modal>`, `[data-ashlar-data-store]`, `[data-ashlar-data-coordinator]`, `[data-ashlar-toast]`, global banners |
| **`routes`** | Outside `[data-ashlar-outlet]` | `<template data-ashlar-route="...">` views |

**Critical rule:** Never place modals, data stores, toast containers, or store-error toast coordinators inside `[data-ashlar-outlet]`. Route navigation destroys everything inside the outlet — feedback for async store writes often arrives *after* the user has navigated away.

---

## 4. Compound URL `#hash` Codec (`components/core/hash.js`)

Grammar: **`#nsA:valA&nsB:valB`** — every component owns **one** namespace and **preserves foreign segments** on every write.

| Helper | Behavior |
| --- | --- |
| `hashParse(str?)` | Parses `location.hash` (or `str`) into `{ ns: decodedValue }`. |
| `hashGet(ns)` | 3-state return: `null` (absent/closed), `''` (`#ns` present without value), `'val'` (`#ns:val`). |
| `hashSet(ns, value)` | Merges `ns` into existing hash; `null`/`undefined` deletes `ns`. Writes `location.hash = next` (skips no-op identical writes; never uses `pushState`). |
| `hashLinkClick(e)` | Shared guard for `<a href="#...">` triggers: returns `false` on middle/Ctrl/Meta/Shift clicks (letting browser open new tab), calls `e.preventDefault()` and returns `true` for normal clicks. |
| `resolveHashNamespace(el, suffix)` | Uses explicit `data-ashlar-hash="key"`, else derives `[targetId]-[suffix]` (checking `sort`, `search-for`, `search`, `filter`, `id`). |
| `hashSortEncode` / `hashSortDecode` | Suffix dot codec (`created-at.desc`, `price.asc`) — zero collision with hyphens or underscores in field names. |
| `hashFilterEncode` / `hashFilterDecode` | Colon + comma codec (`dept:design,dev`). |

### Modal Hash Routing (`ui-coordinator.js`)

- Clicking `<a href="#user-modal">` or `<a href="#user-modal:42">` merges the modal ID into `#hash` and dispatches `ashlar-modal:request-open`.
- Opening a modal closes transient `dropdown` and `popover` overlays outside the modal.
- Closing a modal clears its ID from `#hash` (`hashSet(modal.id, null)`).
- Primary route navigation closes transient overlays and mobile shell drawers (`max-width: 767.98px`).

---

## 5. URL `?query` Codec (`components/core/query.js`)

Reserved for dataset parameters (`?q=term&status=active,pending&sort=amount.desc`) so queries never collide with `#modal` / `#tab` fragments:

- `queryGet(key)` / `queryParse(searchStr?)` read `window.location.search`.
- `querySet(key, value)` writes via `window.history.replaceState` (deleting on `null`/`undefined`/`''`) — avoids flooding browser history on every keystroke.
- `resolveQueryParam(el, suffix)` derives `[targetId]_[suffix]` when `data-ashlar-query` is bare.
- `querySortEncode` / `querySortDecode` (also decodes legacy `sort_field`/`sort_by` + `sort_dir`) and `queryFilterEncode` / `queryFilterDecode`.
- Components listen to `window` `'popstate'` to sync back/forward history changes.

---

## 6. `localStorage` Persistence (`components/persist/src/persist.js`)

Zero-instance service driven by `setPersistSink` inside `core`'s `_initElement` hook. Supported on **`toggle`, `tabs`, `filter`, `search`, and `sort`**:

- Key format: `ashlar:{id}:{attr}` (`data-ashlar-persist-scope="global"`, default) or `ashlar:{id}:{pathname}:{attr}` (`data-ashlar-persist-scope="page"`).
- Element requires either an `id` or explicit `data-ashlar-persist="custom-key"`.
- Silently skips if `localStorage` is unavailable or quota-full.
- **4-Tier Boot Precedence Matrix (Highest → Lowest):**
  1. **URL `#hash` (`data-ashlar-hash`)** — deep-links win over everything.
  2. **URL `?query` (`data-ashlar-query`)** — shareable dataset URLs win over saved session state.
  3. **`localStorage` (`data-ashlar-persist`)** — restores previous user state when URL has no override.
  4. **Authored HTML markup** — default fallback.
