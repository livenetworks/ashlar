# nav

> Applied to a `<nav data-ashlar-nav="className">` element. On initialization and on `popstate` or `pushState` events,
> it compares each child `<a href>` against `window.location.pathname`. It adds the configured class name and `aria-current="page"`
> to the matching link while removing them from inactive siblings, updating automatically when the DOM or browser URL changes.

## Integration

### In-Bundle (Standard Integration)
To load `nav` as part of the unified Ashlar bundle, include the main script:
```html
<script src="dist/ashlar.iife.js" defer></script>
```

### Standalone (Zero-Dependency IIFE)
If you only need the active link highlighter component, load the compiled zero-dependency IIFE directly:
```html
<script src="components/nav/nav.js" defer></script>
```

### Source Files & Development
- **Active Development Source**: [components/nav/src/nav.js](./src/nav.js) — The source of truth for component logic.
- **Compiled Standalone**: [components/nav/nav.js](./nav.js) — The compiled, ready-to-use standalone bundle.

## Attributes

| Attribute | On | Description |
|-----------|-----|-------------|
| `data-ashlar-nav="className"` | `<nav>` element | CSS class to apply to the active link (any class name) |
| `data-ashlar-nav-exact` | `<nav>` element | Opt out of parent-prefix matching — only exact URL matches activate a link. Read at init; adding it after initialization requires re-init. |

## Behavior

- Compares each `<a href>` inside the nav against `window.location.pathname`.
- **Match rule (default)**: exact match (`/users` == `/users`) OR parent-prefix match (`/users` matches `/users/42`). Root (`/`) is exact-only — it never matches as a parent. Trailing slashes are normalized (`/users/` == `/users`).
- **Exact-only mode** (`data-ashlar-nav-exact`): only strict URL equality activates a link. Parent-prefix matching is disabled.
- Active links receive both the CSS class AND `aria-current="page"` (accessibility). Inactive links have `aria-current` removed.
- Re-runs on `popstate` (browser back/forward) and on `history.pushState` (ajax navigation) automatically — no configuration.
- New `<a>` elements added under the nav after init are scored immediately (per-instance MutationObserver).

## HTML Structure

```html
<nav data-ashlar-nav="active">
	<ul>
		<li><a href="/dashboard">Dashboard</a></li>
		<li><a href="/users">Users</a></li>
		<li><a href="/settings">Settings</a></li>
	</ul>
</nav>
```

If the URL is `/users/42`, the `/users` link will get the `active` class.

## CSS

```scss
nav a {
	--color-fg: var(--fg-muted);
	color: var(--color-fg);
	&.active {
		@include text-primary;
		@include font-bold;
		--color-bg: var(--bg-sunken);
		background: var(--color-bg);
	}
}
```

## API

`data-ashlar-nav` is the contract — setting the attribute on a connected `<nav>` is sufficient (the document-level MutationObserver picks it up). For custom roots that the observer does not watch (Shadow DOM, iframe), call `window.ashlarNav(rootElement)` to upgrade manually. Each `[data-ashlar-nav]` element exposes `element.ashlarNav.destroy()` for teardown.

---

## ⚡ DOM Events

All events bubble from the `<nav>` element.

| Event | Cancelable | Payload (`detail`) | Description |
|---|---|---|---|
| `ashlar-nav:before-update` | Yes | `{ target }` | Fires at the start of every `update()` pass. Call `e.preventDefault()` to skip the highlight recalculation. |
| `ashlar-nav:update` | No | `{ target, activeLinks }` | Fires after active classes / `aria-current` have been applied to matching links. |

---

## 🔧 Internals

Source: `components/nav/nav.js`. Registered via `registerComponent` with `extraAttributes: ['data-ashlar-nav-exact']` and an `onAttributeChange` bridge — the shared core handles instantiation, body-guarding, and teardown.

### Singleton `pushState` / `replaceState` patch

`history.pushState` and `history.replaceState` are monkey-patched once per page, guarded by `history._ashlarNavPatched`. Every `[data-ashlar-nav]` instance pushes its `updateHandler` onto `history._ashlarNavCallbacks`; the patched methods call the original, then invoke every registered handler. This catches URL changes from both `pushState` and `replaceState` client navigation; `popstate` is wired separately for back/forward.

### Per-instance MutationObserver

Each instance also watches its own container (`childList`/`subtree`) so dynamically inserted/removed anchors (e.g. an AJAX-rendered menu) trigger `update()` without waiting for a URL change.

### URL normalization & matching

Both `link.href` and `location.pathname` go through `new URL(href, location.href)` then a trailing-slash strip (root falls back to `/`). Hash-only links, `mailto:`/`tel:`/`javascript:`, and cross-host links are excluded outright. Match rule: exact equality, or (unless `data-ashlar-nav-exact`) parent-prefix — `normalizedCurrent.startsWith(normalizedHref + '/')`, with `/` excluded from the parent rule so root doesn't match everything.

### `update()` sequence

Dispatches cancelable `ashlar-nav:before-update` (a listener calling `preventDefault()` aborts) → adds `activeClass` + `aria-current="page"` to matching links, removes both from non-matching ones → dispatches bubbling `ashlar-nav:update`.

### Attribute bridge

`_syncAttribute(el, attrName)` runs on `data-ashlar-nav`/`data-ashlar-nav-exact` mutation: a class-name change clears the old class from every anchor before caching the new one and re-running `update()`; an exact-mode change updates the flag and re-runs `update()`.

### Teardown

`destroy()` disconnects the local observer, removes the `popstate` listener, and splices `updateHandler` out of the global `_pushStateCallbacks` array.
