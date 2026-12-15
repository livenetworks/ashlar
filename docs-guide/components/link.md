---
title: Link
summary: Makes entire table rows or cards clickable by delegating to a primary anchor inside each item while keeping buttons, inputs, and text selection working.
since: 3.0
category: UI Components
order: 22
---

# Link

> Add `data-ashlar-link` to a table, container, or individual row so clicking anywhere on the row navigates using its primary `<a>` link—with middle-click/new-tab support, hover URL preview, and automatic exclusion of buttons, inputs, and other links.

## When to use it

- Making whole `<tr>` table rows or `.card` items clickable so users do not have to aim at a small title link.
- Keeping embedded checkboxes, action buttons, `<select>` menus, and secondary links clickable without triggering row navigation.
- Use a plain `<a href="...">` wrapper instead if a card contains no other interactive controls.

## Quick start

Put `data-ashlar-link` on a container (`<tbody>` or `<section>`) holding items that each contain at least one `<a>` tag:

```html
<table>
	<tbody data-ashlar-link>
		<tr>
			<td><a href="/invoices/1042">INV-1042</a></td>
			<td>Acme Corp</td>
			<td><button type="button" class="btn btn-sm btn-ghost">Download</button></td>
		</tr>
	</tbody>
</table>
```

## How it works

`link` handles row containers (`<table>`, `<tbody>`, or generic containers with children) as well as standalone row elements (`<tr data-ashlar-link>` or `[data-ashlar-link]` cards). When initialized, it attaches a `MutationObserver` on container elements so dynamically inserted rows (for example from [`table`](./table.md) or [`list`](./list.md)) automatically receive row-link behavior.

For each row, `link` finds the target anchor—preferring an element marked `[data-ashlar-link-primary]`, or otherwise the first `a[href]`. Links with unsafe URI schemes (`javascript:`, `vbscript:`, unsafe `data:`) are rejected before navigation or `window.open()`. On click, it ignores events inside `<a>`, `<button>`, `<input>`, `<select>`, `<textarea>`, `mousedown`-to-click text selections (`window.getSelection()`), or clicks already handled via `defaultPrevented`.

When triggered normally, `link` emits a cancelable `ashlar-link:navigate` event and calls `link.click()`. When clicked with `Ctrl`, `Meta`, or middle mouse button, it opens the URL via `window.open(href, '_blank', 'noopener,noreferrer')`. On pointer hover, it displays a fixed bottom-left status preview (`.ashlar-link-status`) showing the target URL, matching standard browser link behavior.

## Examples

### Designating a primary link with `data-ashlar-link-primary`

When a row contains multiple links (for example an avatar author link before the item title), mark the intended destination with `data-ashlar-link-primary`:

```html
<div class="stack" data-ashlar-link>
	<article class="card">
		<a href="/users/elena">@elena</a>
		<h3><a href="/posts/88" data-ashlar-link-primary>Quarterly Architecture Notes</a></h3>
		<button type="button" class="btn btn-sm btn-outline">Bookmark</button>
	</article>
</div>
```

### Intercepting row clicks before navigation

Cancel `ashlar-link:navigate` when a row click should open a drawer or route client-side instead of following the `href`:

```html
<script>
	document.addEventListener('ashlar-link:navigate', (e) => {
		if (e.detail.href.startsWith('/preview/')) {
			e.preventDefault();
			console.log('Open preview for:', e.detail.href);
		}
	});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-link` *(author)* | Container (`<table>`, `<tbody>`, `<div>`, `<ul>`) or individual row (`<tr>`, `<article>`) | Presence (optional value unused) | — | Activates row-click delegation across descendant items (container) or directly on the element (single row/card). |
| `data-ashlar-link-primary` *(author)* | `<a>` inside a row | Presence | — | Overrides the default "first `<a>` in the row" rule as the row's click destination. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-link:navigate` | Yes | `{ target, href, link }` | Before activating `link.click()` on an unmodified row click (not emitted on `Ctrl`/`Meta`/middle-click new-tab opens). |

### JavaScript API

Static utility attached at `window.Ashlar.ashlarLink` (container nodes receive `el.ashlarLinkInit = true` and row nodes receive `row.ashlarLinkRow = true`).

| Member | Description |
|---|---|
| `window.Ashlar.ashlarLink.init(container)` | Initializes a `[data-ashlar-link]` element or container manually and attaches its `MutationObserver`. |
| `window.Ashlar.ashlarLink.destroy(container)` | Disconnects observers and removes listeners from the container and its rows. |

## Accessibility

- Row clicks always rely on a real `<a href>` element inside the row, so keyboard navigation (`Tab`), screen-reader link lists, and context menus continue to work natively.
- Keep descriptive text inside the primary `<a>` element rather than relying only on sibling cells for accessible naming.
- Note that selecting text inside a clickable row automatically aborts navigation so users can still copy cell text.

## Common mistakes

- Putting `data-ashlar-link` on a row that has no `<a href>` inside it → clicking the row does nothing → include at least one `<a>` element per clickable row.
- Relying on a button's secondary `<a>` appearing earlier in DOM order than the title link → clicking the row navigates to the first `<a>` → add `data-ashlar-link-primary` to the main destination anchor.

## Related

- [External Links](./external-links.md) — marks external URLs with `target="_blank"` and `rel="noopener noreferrer"`.
- [Table](./table.md) — structured data grids that pair directly with `<tbody data-ashlar-link>`.
- [List](./list.md) — repeating card and item layouts.
