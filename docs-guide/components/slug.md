---
title: Slug
summary: Mirrors a form text field into a URL-safe lowercase slug in real time, pausing once edited manually and resuming if cleared.
since: 3.0
category: UI Components
order: 38
---

# Slug

> Put `data-ashlar-slug-from="title"` on an `<input>` inside the same `<form>` as a `name="title"` field—Ashlar strips diacritics, lowercases, and replaces punctuation with hyphens live while the slug field remains pristine.

## When to use it

- Blog post, product, category, or tenant creation forms where a URL slug should auto-generate from a title until the author customizes it manually.
- Use backend validation (for example via [`validate`](./validate.md) / [`form`](./form.md)) to guarantee slug uniqueness in your database.

## Quick start

Pair two named inputs inside one `<form>` via `data-ashlar-slug-from`:

```html
<form data-ashlar-form>
	<div class="form-element">
		<label for="post-title">Title</label>
		<input id="post-title" type="text" name="title" required>
	</div>

	<div class="form-element">
		<label for="post-slug">URL slug</label>
		<input id="post-slug" type="text" name="slug" data-ashlar-slug-from="title" required>
	</div>
</form>
```

## How it works

On mount, `slug` verifies that it sits on an `<input>` inside a `<form>` and looks up `form.elements[sourceName]`. If the slug input starts empty (pristine) and the source input already has text, it derives the initial slug immediately.

Whenever the source input emits `input`, while `_pristine` is `true`, `generateSlug()` runs:
1. Unicode NFD decomposition (`"Café"` → `"Cafe"`), stripping combining marks (`[\u0300-\u036f]`).
2. Lowercasing (`"hello-world"`), collapsing sequences of non-`[a-z0-9]` characters to `"-"`, and trimming leading/trailing hyphens.
3. Writing `dom.value` and dispatching a native `input` event (`{ bubbles: true }`) so [`validate`](./validate.md) and other listeners notice changes immediately.

Typing any non-empty manual value into the slug field—or assigning a non-empty string via `.value` programmatically (detected via `interceptValueProperty`)—flips `_pristine = false`, locking the custom slug against future source edits. Clearing the slug field back to `""` (or resetting the `<form>`) restores `_pristine = true` so mirroring resumes automatically.

## Examples

### Edit vs create forms with existing slugs

In an edit form populated with an existing slug (for example via [`fill`](./fill.md) or server HTML), assigning a non-empty slug stops overwriting it if the user edits the title later:

```html
<form data-ashlar-form data-ashlar-validate>
	<div class="form-element">
		<label for="product-name">Product name</label>
		<input id="product-name" type="text" name="name" value="Wireless Mouse" required>
	</div>

	<div class="form-element">
		<label for="product-slug">Slug</label>
		<input
			id="product-slug"
			type="text"
			name="slug"
			value="mouse-pro"
			data-ashlar-slug-from="name"
			pattern="[a-z0-9-]+"
			required>
		<ul data-ashlar-validate-errors>
			<li class="hidden" data-ashlar-validate-error="patternMismatch">
				Use lowercase letters, numbers, and hyphens only.
			</li>
		</ul>
	</div>
</form>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-slug-from` *(author)* | Destination `<input>` inside a `<form>` | Source input `name` string | `""` | Identifies the sibling control in `form.elements` whose text generates the slug. |

### Events

`slug` defines no custom `ashlar-slug:*` events; updates emit a native bubbling `input` event on the slug `<input>`.

### JavaScript API

Instance attached at `el.ashlarSlug`.

| Member | Description |
|---|---|
| `sourceName` | Live string getter/setter backed by `data-ashlar-slug-from`. |
| `source` | Reference to the resolved source input element in the enclosing form. |
| `form` | Reference to the enclosing `<form>`. |
| `destroy()` | Detaches listeners, restores the native `HTMLInputElement.prototype.value` property descriptor, and clears `el.ashlarSlug`. |

## Accessibility

- Give both inputs proper `<label for="...">` elements; if helpful for screen readers, reference a short helper note with `aria-describedby` explaining that the slug auto-fills from the title until customized.

## Common mistakes

- Placing the slug input or source input outside a `<form>` → `slug` resolves `form.elements[sourceName]`, logs a warning, and stops initializing → wrap both controls in a shared `<form>`.
- Pointing `data-ashlar-slug-from` at an element `id` instead of its `name` attribute (or pointing at a checkbox/radio group sharing one `name`) → fails with a warning because `form.elements[name]` must resolve to a single control → set `data-ashlar-slug-from` to the unique `name` of the single source input.
- Expecting non-Latin letters (such as Cyrillic or Greek) to transliterate phonetically → `NFD` strips accents on Latin letters only and collapses non-ASCII characters into `-` → pre-transliterate or let users type a custom ASCII slug when editing non-Latin titles.

## Related

- [Form](./form.md) — form hydration and submission.
- [Validate](./validate.md) — client validation (`pattern`, `required`) triggered automatically by the synthetic `input` event.
