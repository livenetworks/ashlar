---
title: Accordion
summary: Enforce single-panel expansion across a group of toggle panels.
since: 3.0
category: Coordinators
order: 10
---

# Accordion

> An accordion is a wrapper with `data-ashlar-accordion` around multiple [Toggle](./toggle.md) panels. When one panel opens, the accordion closes its open siblings by updating their `data-ashlar-toggle` attribute.

## When to use it

- Frequently asked questions, settings groups, or stacked sections where opening one item should collapse the others.
- If multiple sections may stay open at the same time, omit `data-ashlar-accordion` and use standalone [Toggle](./toggle.md) panels instead.
- For tabbed horizontal panels that switch a single content area, use [Tabs](./tabs.md).

## Quick start

```html
<ul data-ashlar-accordion id="faq">
	<li>
		<button type="button" data-ashlar-toggle-for="faq-1">
			<span>How does it work?</span>
			<svg class="ashlar-chevron" aria-hidden="true"><use href="#ashlar-icon-chevron-down"></use></svg>
		</button>
		<section id="faq-1" data-ashlar-toggle class="collapsible">
			<div class="collapsible-body">
				<p>Opening one item closes the others in the same list.</p>
			</div>
		</section>
	</li>
	<li>
		<button type="button" data-ashlar-toggle-for="faq-2">
			<span>Can one start open?</span>
			<svg class="ashlar-chevron" aria-hidden="true"><use href="#ashlar-icon-chevron-down"></use></svg>
		</button>
		<section id="faq-2" data-ashlar-toggle class="collapsible">
			<div class="collapsible-body">
				<p>Yes — set data-ashlar-toggle="open" on the initial panel.</p>
			</div>
		</section>
	</li>
</ul>
```

## How it works

`accordion` is a lightweight coordinator with no internal state of its own. It listens for bubbling `ashlar-toggle:open` events on the `data-ashlar-accordion` wrapper. When a direct toggle panel opens (`target.closest('[data-ashlar-accordion]') === dom`), the coordinator sets `data-ashlar-toggle="close"` on every other open panel in that same accordion and emits `ashlar-accordion:change`.

It does **not** manage clicks, `aria-expanded`, animations, or `localStorage` persistence — those belong to [Toggle](./toggle.md) and [Persist](./persist.md).

## Examples

### Pre-opened and persistent panels

Start one panel open with `data-ashlar-toggle="open"`, and add `data-ashlar-persist` to remember the user's open panel across reloads.

```html
<ul data-ashlar-accordion>
	<li>
		<button type="button" data-ashlar-toggle-for="acct-profile">Profile</button>
		<section id="acct-profile" data-ashlar-toggle="open" data-ashlar-persist class="collapsible">
			<div class="collapsible-body"><p>Account profile details.</p></div>
		</section>
	</li>
	<li>
		<button type="button" data-ashlar-toggle-for="acct-security">Security</button>
		<section id="acct-security" data-ashlar-toggle data-ashlar-persist class="collapsible">
			<div class="collapsible-body"><p>Password and two-factor settings.</p></div>
		</section>
	</li>
</ul>
```

### Nested accordions

Each accordion only closes panels whose closest `[data-ashlar-accordion]` ancestor is itself, so nested accordions stay independent.

```html
<ul data-ashlar-accordion id="outer">
	<li>
		<button type="button" data-ashlar-toggle-for="outer-1">Outer section</button>
		<section id="outer-1" data-ashlar-toggle class="collapsible">
			<div class="collapsible-body">
				<ul data-ashlar-accordion id="inner">
					<li>
						<button type="button" data-ashlar-toggle-for="inner-1">Inner item</button>
						<section id="inner-1" data-ashlar-toggle class="collapsible">
							<div class="collapsible-body"><p>Inner content.</p></div>
						</section>
					</li>
				</ul>
			</div>
		</section>
	</li>
</ul>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-accordion` | container (`<ul>`, `<div>`) | presence (author) | — | Marks the wrapper that enforces single-open behavior across its child `toggle` panels. |

Individual triggers and panels use the [Toggle](./toggle.md) attributes (`data-ashlar-toggle-for`, `data-ashlar-toggle`).

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-toggle:open` | listens | no | `{ target }` | Bubbles from a child `toggle` panel when it opens; triggers closing sibling panels. |
| `ashlar-accordion:change` | emits | no | `{ target }` | Fired after sibling panels have been closed, with the newly opened panel as `target`. |

### JavaScript API

Available on the wrapper element as `el.ashlarAccordion`.

| Member | Description |
|---|---|
| `destroy()` | Removes the listener and detaches the instance from the element. |

## Accessibility

`accordion` relies on [Toggle](./toggle.md) for `aria-expanded` and `aria-controls`. Use `<button type="button">` for triggers rather than `<div>` or `<header>` so keyboard users can focus and activate items with <kbd>Enter</kbd> and <kbd>Space</kbd>.

## Common mistakes

- Putting padding on `.collapsible` instead of `.collapsible-body` → CSS Grid row collapse leaves a visible strip when closed → keep padding on `.collapsible-body`.
- Putting `data-ashlar-toggle` and `data-ashlar-toggle-for` on the same element → trigger and panel collide → keep trigger and panel separate.

## Related

- [Toggle](./toggle.md) — underlying binary expand/collapse primitive.
- [Persist](./persist.md) — persists panel state across page reloads.
- [Tabs](./tabs.md) — mutually exclusive panel switcher for tabbed interfaces.
