---
title: Scrollspy
summary: Tracks sections inside the viewport as the user scrolls and marks matching same-page anchor links with aria-current="location".
since: 3.0
category: UI Components
order: 25
---

# Scrollspy

> Put `data-ashlar-scrollspy` on a `<nav>` or `<ul>` holding `#section` fragment links—as the reader scrolls, Ashlar sets `aria-current="location"` on the active section's links and reflects the active section ID in the `data-ashlar-scrollspy` attribute.

## When to use it

- One-page sites, sticky table-of-contents sidebars, or documentation navigation bars highlighting `#id` section anchors while scrolling.
- Pair with [`scroll`](./scroll.md) for smooth clicking onto those same `#fragment` targets.
- Use [`nav`](./nav.md) instead for multi-page or SPA pathname links (`/docs`, `/pricing`).

## Quick start

Wrap your `#fragment` links in `[data-ashlar-scrollspy]` and style `[aria-current="location"]`:

```html
<nav aria-label="On this page">
	<ul data-ashlar-scrollspy>
		<li><a href="#overview" data-ashlar-scroll>Overview</a></li>
		<li><a href="#features" data-ashlar-scroll>Features</a></li>
		<li><a href="#faq" data-ashlar-scroll>FAQ</a></li>
	</ul>
</nav>

<section id="overview"><h2>Overview</h2>…</section>
<section id="features"><h2>Features</h2>…</section>
<section id="faq"><h2>FAQ</h2>…</section>
```

## How it works

On initialization, `scrollspy` scans all descendant `a[href^="#"]` links whose decoded fragment matches an existing element ID (`document.getElementById(id)`), groups duplicate links pointing to the same ID (so desktop and mobile links stay synced inside the same host, or multiple independent hosts can track the same sections), and sorts target sections in document order.

Two `IntersectionObserver` instances track scroll position:
1. **Zone observer (`rootMargin: '0px 0px -60% 0px'`):** Watches which sections overlap the upper 40% of the viewport. When multiple sections overlap that band, the last one in document order wins (its heading entered the reading band most recently).
2. **Bottom-of-page observer (`threshold: [0.98, 1]`):** Watches the final section so even a short last section near the bottom of the page highlights cleanly once 98%+ visible.

Whenever the winning section ID changes, `scrollspy` writes `data-ashlar-scrollspy="<id>"` (or `""` when above all sections). An observed change emits cancelable `ashlar-scrollspy:before-change` (`{ from, to }`), moves `aria-current="location"` from the old section's links to the new section's links, and emits `ashlar-scrollspy:change`. Writing `data-ashlar-scrollspy="<id>"` programmatically activates that section's links directly.

## Examples

### Styling the active link cleanly with `aria-current`

Because `scrollspy` relies on semantic `aria-current="location"` rather than custom `.active` classes, target it directly in CSS and reserve `scroll-margin-top` for sticky headers:

```css
[data-ashlar-scrollspy] a[aria-current="location"] {
	font-weight: 600;
	color: var(--color-accent-fg);
}

main section[id] {
	scroll-margin-top: 5rem;
}
```

### Listening to active section changes

React when the reader scrolls into a new section:

```html
<script>
	const toc = document.querySelector('[data-ashlar-scrollspy]');
	toc.addEventListener('ashlar-scrollspy:change', (e) => {
		console.log(`Section changed: ${e.detail.from || 'none'} -> ${e.detail.to}`);
	});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-scrollspy` *(author & runtime, observable)* | Container (`<ul>`, `<nav>`, `<div>`) holding `#id` links | Section `id` string (or `""`) | `""` | Tracks and controls the currently active section ID; updating it activates the matching anchor(s). |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-scrollspy:before-change` | Yes | `{ from, to }` | When `data-ashlar-scrollspy` is about to change; `preventDefault()` restores `from`. |
| `ashlar-scrollspy:change` | No | `{ from, to, link }` | After `aria-current="location"` updates (`link` is the first matching `<a>` or `null`). |

### JavaScript API

Instance attached at `el.ashlarScrollspy`.

| Member | Description |
|---|---|
| `destroy()` | Disconnects both `IntersectionObserver` instances, clears `aria-current` attributes added by this component, and deletes `el.ashlarScrollspy`. |

## Accessibility

- Using `aria-current="location"` tells screen readers which link represents the section currently in view—unlike CSS classes alone.
- `scrollspy` intentionally preserves clean URLs without modifying `location.hash` on every scroll step.

## Common mistakes

- Authoring full URLs (`<a href="/#about">`) instead of `#id` fragment links → `scrollspy` only indexes anchors starting with `#` (`a[href^="#"]`) → use `href="#about"` for in-page section links.
- Setting `aria-current` manually inside HTML on one link → `scrollspy` owns `aria-current="location"` and toggles it dynamically across tracked sections.
- Forgetting `id` on target `<section>` elements → anchors without matching DOM targets are skipped at initialization.

## Related

- [Scroll](./scroll.md) — smooth scrolling when clicking `#fragment` links.
- [Nav](./nav.md) — multi-page and SPA pathname highlighting (`aria-current="page"`).
- [Reveal](./reveal.md) — viewport-triggered entrance animations.
