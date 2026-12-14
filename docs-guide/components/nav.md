---
title: Nav
summary: Automatically highlights active navigation links matching the current browser URL, including single-page history updates and dynamic submenus.
since: 3.0
category: UI Components
order: 20
---

# Nav

> Put `data-ashlar-nav` on a navigation container to automatically add an active class and `aria-current="page"` to links matching the current pathname—updating live on page load, History API navigation, and DOM changes.

## When to use it

- Main headers, sidebars, breadcrumbs, or sub-navigation menus backed by real `<a href="...">` route URLs.
- Single-page navigation powered by [`router`](./router.md) where URL changes happen via `history.pushState` / `history.replaceState` without full page reloads.
- Use [`tabs`](./tabs.md) instead for in-page tab panels, or [`scrollspy`](./scrollspy.md) for highlighting links to `#section` anchors while scrolling a single page.

## Quick start

Wrap your links in `<nav data-ashlar-nav>` (defaults to applying class `.active`):

```html
<nav data-ashlar-nav aria-label="Primary">
	<ul>
		<li><a href="/">Home</a></li>
		<li><a href="/docs">Docs</a></li>
		<li><a href="/pricing">Pricing</a></li>
	</ul>
</nav>
```

## How it works

On initialization, `nav` reads `data-ashlar-nav` as the CSS class name to apply (`"active"` if blank), patches `history.pushState` and `history.replaceState` once globally so programmatic route changes trigger updates, and listens for `window` `popstate` events as well as subtree mutations via `core`.

Before updating links, `nav` emits a cancelable `ashlar-nav:before-update` event. It normalizes `window.location.pathname` and each descendant `<a>`'s path (stripping trailing slashes), skipping empty anchors, `#hash` fragments, `javascript:`, `mailto:`, `tel:`, and external hostnames.

By default, prefix matching is enabled for non-root paths: visiting `/docs/components` matches both `/docs/components` and its parent `/docs`. Adding `data-ashlar-nav-exact` restricts highlighting strictly to exact pathname matches. Matching links receive the active class and `aria-current="page"`, while non-matching siblings have both cleared. Finally, `ashlar-nav:update` fires with `{ target, activeLinks }`.

## Examples

### Custom active class and exact matching

Set a project class such as `current` and add `data-ashlar-nav-exact` on a sub-menu so parent paths like `/settings` do not stay highlighted when viewing `/settings/billing`:

```html
<nav data-ashlar-nav="current" data-ashlar-nav-exact aria-label="Settings">
	<ul>
		<li><a href="/settings">General</a></li>
		<li><a href="/settings/billing">Billing</a></li>
	</ul>
</nav>
```

### Triggering or canceling updates from JavaScript

Inspect active links or skip an update while a route transition is still resolving:

```html
<script>
	const menu = document.querySelector('[data-ashlar-nav]');
	menu.addEventListener('ashlar-nav:update', (e) => {
		console.log('Active links:', e.detail.activeLinks.length);
	});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-nav` *(author, observable)* | `<nav>` or menu container | CSS class name string | `"active"` | Initializes navigation highlighting and names the class added to matching links. |
| `data-ashlar-nav-exact` *(author, observable)* | `[data-ashlar-nav]` | Boolean (`"true"`/`"false"` or presence) | `false` | Requires exact pathname equality instead of parent prefix matching. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-nav:before-update` | Yes | `{ target }` | Before re-evaluating descendant `<a>` elements. |
| `ashlar-nav:update` | No | `{ target, activeLinks }` | After active classes and `aria-current="page"` attributes are updated (`activeLinks` is an array of matching elements). |

### JavaScript API

Instance attached at `el.ashlarNav`.

| Member | Description |
|---|---|
| `activeClass` | Active class name currently applied to matching links. |
| `exact` | Live boolean getter/setter backed by `data-ashlar-nav-exact`. |
| `update()` | Re-evaluates all descendant anchors against `window.location.pathname`. |
| `destroy()` | Unsubscribes from `popstate` and history callbacks and deletes `el.ashlarNav`. |

## Accessibility

- Matching links automatically receive `aria-current="page"`, which screen readers announce as the current page inside navigation landmarks. Non-matching links have `aria-current` removed.
- Wrap link lists inside a `<nav aria-label="...">` landmark so assistive technology distinguishes multiple menus on the same page.

## Common mistakes

- Using `data-ashlar-nav` on links containing `#section` hash hrefs → hash links are deliberately ignored because pathname comparison cannot track scroll sections → use [`scrollspy`](./scrollspy.md) for in-page section anchors.
- Highlighting `/docs` alongside `/docs/getting-started` when only one sub-tab should look selected → prefix matching is active by default → add `data-ashlar-nav-exact`.

## Related

- [Router](./router.md) — client-side navigation using `history.pushState`.
- [Scrollspy](./scrollspy.md) — highlights active links targeting `#section` IDs on scroll.
- [External Links](./external-links.md) — marks outbound links safely.
