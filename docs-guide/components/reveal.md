---
title: Reveal
summary: Plays a one-time fade-and-rise entrance when content below the fold scrolls into view, leaving visible above-the-fold and reduced-motion content untouched.
since: 3.0
category: UI Components
order: 66
---

# Reveal

> Add bare `data-ashlar-reveal` to blocks or card grids—Ashlar keeps visible above-the-fold content shown immediately, arms off-screen elements below the viewport as `"idle"`, and fades/lifts them into view once via Web Animations as you scroll down.

## When to use it

- Landing-page feature sections, testimonials, or staggered card grids below the fold where subtle entrance motion adds polish without hiding critical content from bots or no-JS renders.
- Skip on above-the-fold hero sections—content already in view on load stays immediately visible without flickering.

## Quick start

Put bare `data-ashlar-reveal` on sections or list items you want to reveal as they enter the viewport:

```html
<section data-ashlar-reveal>
	<h2>Built for speed</h2>
	<p>Everything runs natively in the browser.</p>
</section>

<ul class="cards-grid">
	<li class="card" data-ashlar-reveal>First feature</li>
	<li class="card" data-ashlar-reveal>Second feature</li>
	<li class="card" data-ashlar-reveal>Third feature</li>
</ul>
```

## How it works

Before JavaScript runs, bare `[data-ashlar-reveal]` has zero hiding styles—only explicit `data-ashlar-reveal="idle"` hides elements (`opacity: 0`) under `@media screen and (prefers-reduced-motion: no-preference)`. Print styles and reduced-motion preferences keep everything visible at all times.

On initialization:
1. If `prefersReducedMotion()` is active (and state is not already `"shown"`), `reveal` writes `data-ashlar-reveal="shown"` immediately and skips observing.
2. Otherwise, one shared `IntersectionObserver` (`rootMargin: '0px 0px -8% 0px'`) evaluates each bare host once: elements already intersecting or scrolled above the viewport (`top < viewportHeight` or `bottom <= 0`) silently flip to `"shown"` without playing animation or emitting events; elements still below the viewport flip to `"idle"`.
3. When an `"idle"` element enters the viewport, `reveal` assigns a stagger delay (`90ms` per element in the same observer batch, capped at `450ms`), switches the attribute to `"shown"`, emits cancelable `ashlar-reveal:before-show`, runs a `700ms` Web Animation (`cubic-bezier(0.2, 0.7, 0.2, 1)`) on `opacity` and CSS `translate: '0 1.5rem' -> '0 0'`, stops observing, and emits `ashlar-reveal:show`.

Using the standalone CSS `translate` property preserves any existing `transform` transitions (such as card hover lifts) and leaves no inline styles behind when finished. Writing `data-ashlar-reveal="idle"` again re-arms the element.

## Examples

### Re-arming or canceling a reveal

Listen for `ashlar-reveal:before-show` or reset the attribute back to `"idle"` to replay on next scroll entry:

```html
<article id="highlight-card" class="card" data-ashlar-reveal="idle">
	<h3>Case study</h3>
</article>

<script>
	const card = document.getElementById('highlight-card');
	card.addEventListener('ashlar-reveal:show', () => {
		console.log('Highlight revealed');
	});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-reveal` *(author & runtime, observable)* | Any block or item (`<section>`, `<article>`, `<li>`, `<div>`) | `"idle"` \| `"shown"` \| bare | `"shown"` (or resolved on load when bare) | Bare waits for first intersection check to arm off-screen items as `"idle"` or keep visible items `"shown"`. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-reveal:before-show` | Yes | `{ target }` | When an `"idle"` host transitions to `"shown"`; canceling keeps it `"idle"`. Not emitted for hosts already visible at boot. |
| `ashlar-reveal:show` | No | `{ target }` | After transitioning to `"shown"` and starting the entrance animation. |

### JavaScript API

Instance attached at `el.ashlarReveal`.

| Member | Description |
|---|---|
| `destroy()` | Unobserves the element, cancels any running entrance animation, and removes `el.ashlarReveal`. |

## Accessibility

- Elements stay in the DOM and accessibility tree at all times (`opacity` only—no `display: none` or `visibility: hidden`).
- Completely honors `prefers-reduced-motion: reduce`, immediately resolving hosts to `"shown"` with no animation delay.
- Navigating by keyboard (`Tab`) into an off-screen `"idle"` element scrolls it into view and triggers its reveal automatically.

## Common mistakes

- Hardcoding `data-ashlar-reveal="idle"` on hero elements above the fold → causes a flash of invisible content until intersection runs → always author bare `data-ashlar-reveal` unless intentionally hiding below-the-fold dynamic elements.
- Animating CSS `translate` separately on `[data-ashlar-reveal]` → `reveal`'s Web Animation temporarily owns `translate` during the `700ms` entrance → use `transform` for hover lifts instead of `translate`.

## Related

- [Count](./count.md) — scroll-triggered animated numeric count-ups.
- [Marquee](./marquee.md) — continuous horizontal strip animation.
- [Scrollspy](./scrollspy.md) — tracks active sections as users scroll.
