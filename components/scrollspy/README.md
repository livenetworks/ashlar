# scrollspy

> Attaches to a navigation list or container (`<ul>`, `<nav>`) carrying `data-ashlar-scrollspy` that holds in-page fragment links (`a[href^="#"]`). Observes the target sections via `IntersectionObserver` (top 40% viewport band plus bottom-of-page fallback) and marks every link pointing to the active section with `aria-current="location"`. Control state lives solely in `data-ashlar-scrollspy="<section-id>"` — zero `.active` class coupling, zero scroll listeners, and zero URL hash mutations.

## Markup anatomy

```html
<!-- Pairs naturally with scroll for smooth anchor scrolling -->
<ul class="nav-menu" data-ashlar-scrollspy>
	<li><a href="#about" class="nav-link" data-ashlar-scroll>About</a></li>
	<li><a href="#features" class="nav-link" data-ashlar-scroll>Features</a></li>
	<li><a href="#contact" class="nav-link" data-ashlar-scroll>Contact</a></li>
</ul>

<!-- A second (mobile) menu can spy the same sections independently -->
<nav id="site-menu">
	<ul data-ashlar-scrollspy>
		<li><a href="#about" data-ashlar-scroll>About</a></li>
		<li><a href="#features" data-ashlar-scroll>Features</a></li>
		<li><a href="#contact" data-ashlar-scroll>Contact</a></li>
	</ul>
</nav>
```

## Attribute contract

| Attribute | Role | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-scrollspy` | Control state | `string` (section `id`) | `""` | Active section `id`. Updated by the component as sections scroll past; write an `id` externally to activate its link(s), or `""` to clear. |

## Events API

| Event | Cancelable | Detail | Description |
|---|---|---|---|
| `ashlar-scrollspy:before-change` | Yes | `{ from: string, to: string }` | Fired before the active section changes. `preventDefault()` retains the previous active section. |
| `ashlar-scrollspy:change` | No | `{ from: string, to: string, link: HTMLAnchorElement \| null }` | Fired after `aria-current="location"` moves to the new section's link(s). |

## CSS styling & accessibility

- **Style via ARIA, not `.active`:** Ashlar's presentation navbar already styles `.nav-link[aria-current]:not([aria-current="false"])`.
- **Sticky header offset:** Give target `<section id="...">` elements `scroll-margin-top` matching your sticky header height so anchor jumps land cleanly below the bar.
- **Screen readers:** `aria-current="location"` is natively announced as the current page location. Do not manually set `aria-current` on spied links; the component owns it and cleans it up on `destroy()`.

## Architecture notes

- Source: [src/scrollspy.js](./src/scrollspy.js), pure fragment parsing and active-section selection in [src/scrollspy-model.js](./src/scrollspy-model.js).
- Uses two `IntersectionObserver`s per host: one with `rootMargin: '0px 0px -60% 0px'` (top 40% reading zone) and one watching the final section (`threshold: [0.98, 1]`) so short footer/contact sections still activate at the bottom of the page.
- Completely decoupled from `scroll` and `nav`: `scrollspy` never scrolls the page and never touches `location.hash`.
