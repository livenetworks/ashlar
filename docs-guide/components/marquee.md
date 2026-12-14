---
title: Marquee
summary: Infinitely scrolls a horizontal strip of logos or items seamlessly by cloning sets to fill the viewport while respecting pause/resume and reduced motion.
since: 3.0
category: UI Components
order: 65
---

# Marquee

> Put `data-ashlar-marquee` on a strip element whose first child is a `<ul>` or track list to create a seamless infinite horizontal loop—automatically cloned to avoid gaps, paused cleanly via attribute state, and stopped automatically when reduced motion is enabled.

## When to use it

- Horizontal partner/client logo strips, ticker announcements, or showcase tracks moving continuously across a container.
- Use a plain horizontal flex container or [`tabs`](./tabs.md) instead when items need to be scrolled manually or navigated directly without motion.

## Quick start

Wrap a `<ul>` inside a container with `data-ashlar-marquee`:

```html
<div data-ashlar-marquee aria-label="Trusted partners">
	<ul>
		<li>Acme</li>
		<li>Northwind</li>
		<li>Contoso</li>
		<li>Fabrikam</li>
	</ul>
</div>
```

## How it works

On initialization, `marquee` reads the width of the host strip and its track (`ul, ol, :first-child`), ensures `data-ashlar-marquee` defaults to `"running"` if omitted, and uses `marqueeSetCount(setWidth, containerWidth)` to clone the original items enough even times so half the track always exceeds the strip width. Each cloned item receives `data-ashlar-marquee-clone`, `aria-hidden="true"`, and `inert`, keeping screen readers and keyboard focus limited to the original items.

Motion is driven purely in CSS via `--ashlar-marquee-duration` (`40s` by default) and `translateX(-50%)` keyframes, controlled by toggling `data-ashlar-marquee="paused"` vs `"running"` (either from JS, hover/focus-within CSS, or a button setting the attribute). Changing the attribute triggers cancelable `ashlar-marquee:before-pause` / `ashlar-marquee:before-resume` events before updating `animationPlayState` and emitting post-change events. A `ResizeObserver` re-clones the track if the strip resizes.

## Examples

### Customizing speed, gap, and adding a pause toggle

Adjust `--ashlar-marquee-duration` and `--ashlar-marquee-gap` in CSS, and wire a button that flips the `data-ashlar-marquee` attribute for users who want to stop motion:

```html
<button
	type="button"
	class="btn btn-sm btn-outline"
	onclick="const m = document.getElementById('logo-strip'); const next = m.getAttribute('data-ashlar-marquee') === 'paused' ? 'running' : 'paused'; m.setAttribute('data-ashlar-marquee', next); this.setAttribute('aria-pressed', next === 'paused');">
	Pause strip
</button>

<div id="logo-strip" class="partner-strip" data-ashlar-marquee>
	<ul>
		<li>Alpha</li>
		<li>Beta</li>
		<li>Gamma</li>
	</ul>
</div>

<style>
	.partner-strip {
		--ashlar-marquee-duration: 24s;
		--ashlar-marquee-gap: 2rem;
	}
</style>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-marquee` *(author & runtime, observable)* | Strip container | `"running"` \| `"paused"` | `"running"` | Controls animation state; set to `"running"` at init when authored empty. |
| `data-ashlar-marquee-clone` *(runtime)* | Cloned track items | Presence | — | Added to duplicated items alongside `aria-hidden="true"` and `inert`. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-marquee:before-pause` | Yes | `{ target }` | Before changing from `"running"` to `"paused"`; calling `preventDefault()` restores `"running"`. |
| `ashlar-marquee:pause` | No | `{ target }` | After animation pauses. |
| `ashlar-marquee:before-resume` | Yes | `{ target }` | Before changing from `"paused"` to `"running"`; calling `preventDefault()` restores `"paused"`. |
| `ashlar-marquee:resume` | No | `{ target }` | After animation resumes. |

### JavaScript API

Instance attached at `el.ashlarMarquee`.

| Member | Description |
|---|---|
| `destroy()` | Disconnects the `ResizeObserver`, clears cloned `[data-ashlar-marquee-clone]` items, and restores initial attribute state. |

## Accessibility

- Cloned duplicate items are automatically marked `aria-hidden="true"` and `inert` so assistive technology and `Tab` focus only visit the real items once.
- CSS automatically stops animation and allows horizontal wrapping/scroll under `@media (prefers-reduced-motion: reduce)`.
- Provide an accessible pause control (toggling `data-ashlar-marquee="paused"`) whenever moving content sits alongside text the user needs to read calmly.

## Common mistakes

- Applying CSS gap only on `ul { gap: ... }` without setting `--ashlar-marquee-gap` → there is no matching trailing gap between the end of the original set and the first clone, causing a subtle jump at the loop seam → set `--ashlar-marquee-gap` so `padding-inline-end` matches `gap` seamlessly.
- Adding interactive links without pausing on hover/focus → Ashlar's `marquee.scss` pauses on `:hover` and `:focus-within` automatically, so ensure interactive children remain focusable on the original non-cloned items.

## Related

- [Reveal](./reveal.md) — scroll-triggered entrance transitions.
- [Typewriter](./typewriter.md) — progressive character reveal for headlines.
- [Core](./core.md) — component registration and attribute observation.
