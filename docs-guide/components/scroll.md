---
title: Scroll
summary: Smoothly scrolls anchor links and buttons to target elements on the page, with optional alignment, form presetting, history hash updates, and post-scroll focus management.
since: 3.0
category: UI Components
order: 24
---

# Scroll

> Add `data-ashlar-scroll` to an `<a>` or `<button>` element to scroll smoothly to a target ID or CSS selector, optionally pre-fill a form field along the way, and move keyboard focus cleanly to the destination once the scroll lands.

## When to use it

- Call-to-action buttons, table-of-contents anchors, or skip/jump links scrolling smoothly to a section or form on the same page.
- Pre-selecting an option or subject field when jumping to a contact/application section (`data-ashlar-scroll-set`).
- Pair with [`scrollspy`](./scrollspy.md) when a navigation list also needs to highlight whichever section is currently in view.

## Quick start

Add `data-ashlar-scroll` to a same-page anchor link or a `<button type="button">` with a target selector:

```html
<a href="#pricing" data-ashlar-scroll>Jump to pricing</a>

<button type="button" class="btn" data-ashlar-scroll="#apply">
	Apply now
</button>
```

## How it works

`scroll` attaches only to `<a>` and `<button>` elements. Clicking with modifier keys (`Ctrl`, `Meta`, `Shift`, `Alt`, or non-primary button) on an `<a>` link yields cleanly to native browser tab/window navigation.

On a plain primary click:
1. It resolves the destination selector from `data-ashlar-scroll` (prefixing `#` if given as a bare ID like `"apply"`), or falls back to `href` on `<a>` links (`href="#"` is ignored).
2. If no matching DOM element exists, it leaves native click behavior intact.
3. Otherwise it calls `preventDefault()`, optionally applies `data-ashlar-scroll-set="<selector>:<value>"` (assigning `.value` on the matched form field and dispatching `input` and `change`), and emits cancelable `ashlar-scroll:before-scroll`.
4. Calls `targetEl.scrollIntoView({ behavior, block })` (defaulting to `"smooth"` and `"start"`), pushes the target selector to URL history if `data-ashlar-scroll-update-hash` is true, and after `data-ashlar-scroll-delay` (`450ms`), focuses `data-ashlar-scroll-focus` (or the first enabled interactive control inside `targetEl`, falling back to `targetEl` itself if focusable via `tabindex`) using `focus({ preventScroll: true })`, finally emitting `ashlar-scroll:scrolled`.

> [!NOTE]
> While the attribute schema note for `data-ashlar-scroll-set` mentions setting arbitrary state attributes (`data-ashlar-toggle=open`), the runtime implementation splits on `:` (`selector:value`) and updates `field.value` + `input`/`change` events on a queried form field.

## Examples

### Pre-selecting a form field before scrolling

Clicking an inquiry link can pre-fill a `<select>` or `<input>` inside the target section right before scrolling into view:

```html
<a
	href="#contact-form"
	data-ashlar-scroll
	data-ashlar-scroll-set="#topic-select:Enterprise"
	data-ashlar-scroll-block="center"
	data-ashlar-scroll-update-hash="true">
	Ask about Enterprise
</a>

<section id="contact-form">
	<form data-ashlar-form>
		<div class="form-element">
			<label for="topic-select">Topic</label>
			<select id="topic-select" name="topic">
				<option value="General">General</option>
				<option value="Enterprise">Enterprise</option>
			</select>
		</div>
		<div class="form-element">
			<label for="work-email">Work email</label>
			<input id="work-email" type="email" name="email" required>
		</div>
	</form>
</section>
```

### Disabling automatic focus movement

Set `data-ashlar-scroll-focus="false"` for decorative scroll buttons where moving keyboard focus into a section is unwanted:

```html
<button
	type="button"
	class="btn btn-outline"
	data-ashlar-scroll="#features"
	data-ashlar-scroll-focus="false">
	Explore features
</button>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-scroll` *(author)* | `<a>` or `<button>` | CSS selector or element `id` (optional on `<a>` if `href` holds `#id`) | `""` | Activates smooth scroll and defines destination selector. |
| `data-ashlar-scroll-behavior` *(author)* | Trigger | `"smooth"` \| `"auto"` | `"smooth"` | Scroll transition behavior passed to `scrollIntoView`. |
| `data-ashlar-scroll-block` *(author)* | Trigger | `"start"` \| `"center"` \| `"end"` \| `"nearest"` | `"start"` | Vertical alignment passed to `scrollIntoView`. |
| `data-ashlar-scroll-set` *(author)* | Trigger | `"<selector>:<value>"` | — | Finds `document.querySelector(selector)`, sets `.value`, and dispatches `input` and `change`. |
| `data-ashlar-scroll-focus` *(author)* | Trigger | CSS selector \| `"false"` \| `"0"` | First interactive control in target | Focus target after scroll, or disables focus transfer (`"false"`/`"0"`). |
| `data-ashlar-scroll-delay` *(author)* | Trigger | Integer ms (`>= 0`) | `450` | Delay before focusing the destination element with `preventScroll: true`. |
| `data-ashlar-scroll-update-hash` *(author)* | Trigger | Boolean (`"true"`/`"false"`) | `false` | Updates the address bar via `history.pushState` with the target selector. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-scroll:before-scroll` | Yes | `{ target, link, href }` | Before `scrollIntoView` runs (`target` is destination element, `link` is trigger, `href` is selector). |
| `ashlar-scroll:scrolled` | No | `{ target, link, href }` | Immediately after `scrollIntoView` and optional hash update run. |

### JavaScript API

Instance attached at `el.ashlarScroll`.

| Member | Description |
|---|---|
| `destroy()` | Removes the click listener and deletes `el.ashlarScroll`. |

## Accessibility

- On `<a href="#section">`, always keep a valid `#id` in `href` so assistive technology recognizes it as a same-page anchor and modifier clicks work normally.
- Moving focus into the scrolled target (with `preventScroll: true` so the smooth animation isn't aborted mid-flight) ensures keyboard users continue tabbing from the destination instead of back at the top of the page. Ensure non-form target sections have `tabindex="-1"` if you want the section itself focused when it has no inputs.

## Common mistakes

- Putting `data-ashlar-scroll` on a `<div>` or `<span>` → only `<a>` and `<button>` elements attach click listeners → use `<button type="button">` or `<a href="#...">`.
- Omitting `type="button"` on `<button data-ashlar-scroll="...">` inside a form → submits the form when clicked if the target selector happens to be missing.
- Setting `scroll-margin-top` too low on sections beneath a sticky header → target sections scroll underneath the sticky bar → add matching `scroll-margin-top` in project CSS.

## Related

- [Scrollspy](./scrollspy.md) — highlights the active section link as the user scrolls.
- [Nav](./nav.md) — highlights navigation links across page paths.
- [Form](./form.md) — receives pre-filled field values seamlessly.
