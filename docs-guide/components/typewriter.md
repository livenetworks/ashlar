---
title: Typewriter
summary: Cycles through authored list phrases by typing and erasing each item one code point at a time while pausing automatically on hover, focus, hidden tabs, or paused state.
since: 3.0
category: UI Components
order: 67
---

# Typewriter

> Put `data-ashlar-typewriter` on a `<ul>` containing two or more plain-text `<li>` phrases—all phrases stay in HTML for bots and no-JS readers while JavaScript cycles, erases, and retypes them in place with a blinking CSS caret and automatic pause on hover/focus.

## When to use it

- Hero subheadlines rotating through short job roles, capabilities, or slogans without hiding alternatives from initial HTML.
- Keep `typewriter` to single-line plain text phrases; never nest HTML tags or links inside items.
- Use [`marquee`](./marquee.md) instead for scrolling strips of logos or cards.

## Quick start

Author a `<ul>` with `data-ashlar-typewriter` and short `<li>` text phrases:

```html
<ul data-ashlar-typewriter>
	<li>Software architect</li>
	<li>ISO 27001 lead auditor</li>
	<li>Systems engineer</li>
</ul>
```

## How it works

On initialization, `typewriter` scans direct `<li>` children, records their raw strings and Unicode code-point counts (`Array.from(str).length` so accented characters and emoji never split), and checks whether fewer than two items exist or `prefersReducedMotion()` is enabled. When either applies, the component remains completely inert and leaves the authored list untouched.

Otherwise, it shows the first item cleanly, marks siblings with `hidden`, flips `data-ashlar-typewriter` to `"running"` if bare (triggering the blinking CSS caret in `typewriter.scss`), and steps through `"hold"` → `"erase"` (`Math.round(speed / 2)` per character) → `350ms` gap → `"type"` (`speed` ms per character). It automatically holds whenever the pointer hovers over the list (`pointerenter`/`pointerleave`), keyboard focus enters (`focusin`/`focusout`), or the tab is backgrounded (`document.hidden`).

Setting `data-ashlar-typewriter="paused"` emits cancelable `ashlar-typewriter:before-pause`, immediately completes the current phrase in full, stops timers, and emits `ashlar-typewriter:pause`. Setting `"running"` emits cancelable `ashlar-typewriter:before-resume`, schedules rotation, and emits `ashlar-typewriter:resume`. Calling `destroy()` clears timers and restores every `<li>`'s original text without `hidden`.

## Examples

### Custom typing speed, hold duration, and pause control

Tune speed/hold in milliseconds and wire a button that toggles `data-ashlar-typewriter` between `"running"` and `"paused"`:

```html
<ul
	id="hero-roles"
	class="caret-accent"
	data-ashlar-typewriter
	data-ashlar-typewriter-speed="100"
	data-ashlar-typewriter-hold="2400">
	<li>Zero-dependency core</li>
	<li>HTML-first components</li>
</ul>

<button
	type="button"
	class="btn btn-sm btn-ghost"
	onclick="const el = document.getElementById('hero-roles'); const next = el.getAttribute('data-ashlar-typewriter') === 'paused' ? 'running' : 'paused'; el.setAttribute('data-ashlar-typewriter', next);">
	Pause / Resume
</button>

<style>
	.caret-accent {
		--ashlar-typewriter-caret: var(--color-accent-fg);
	}
</style>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-typewriter` *(author & runtime, observable)* | `<ul>` or `<ol>` | `"running"` \| `"paused"` | `"running"` | Controls phrase rotation; bare host switches to `"running"` once mounted (unless inert). |
| `data-ashlar-typewriter-speed` *(author)* | Host list | Integer ms (`>= 10`) | `70` | Delay per typed character (`erase` runs at half this delay). |
| `data-ashlar-typewriter-hold` *(author)* | Host list | Integer ms (`>= 0`) | `1800` | Duration a fully typed phrase remains visible before erasing. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-typewriter:before-pause` | Yes | `{ index }` | When transitioning to `"paused"`; `preventDefault()` restores `"running"`. |
| `ashlar-typewriter:pause` | No | `{ index }` | After pausing and expanding the active phrase in full. |
| `ashlar-typewriter:before-resume` | Yes | `{ index }` | When transitioning back to `"running"`; `preventDefault()` restores `"paused"`. |
| `ashlar-typewriter:resume` | No | `{ index }` | After resuming rotation timers. |

### JavaScript API

Instance attached at `el.ashlarTypewriter`.

| Member | Description |
|---|---|
| `speed`, `hold` | Live integer getters/setters backed by speed/hold attributes. |
| `destroy()` | Clears pending timers, detaches pointer/focus listeners, restores all `<li>` text and removes `hidden`, and clears `el.ashlarTypewriter`. |

## Accessibility

- Inactive phrases carry native `hidden` so screen readers never read hidden phrases simultaneously.
- Do **not** add `aria-live` onto rotating typewriters—repeatedly announcing partial typing/erasing disrupts screen-reader navigation.
- Rotation pauses automatically on pointer hover and keyboard focus (WCAG 2.2.2) and disables itself completely under `prefers-reduced-motion: reduce`.

## Common mistakes

- Nesting `<strong>`, `<a>`, or `<span>` markup inside `<li>` phrases → `typewriter` assigns plain `li.textContent = ...` on every tick, stripping child HTML tags → author plain text inside `<li>`.
- Putting only one `<li>` inside `<ul data-ashlar-typewriter>` → fewer than two phrases stays inert and renders no typing caret.

## Related

- [Marquee](./marquee.md) — seamless infinite strip sharing `"running"` / `"paused"` control states.
- [Reveal](./reveal.md) — scroll-triggered entrance animations.
- [Core](./core.md) — supplies `prefersReducedMotion()` and attribute observation.
