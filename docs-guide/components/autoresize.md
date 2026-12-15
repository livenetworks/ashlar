---
title: Autoresize
summary: Pure CSS textarea auto-resizing powered by native field-sizing without JavaScript.
since: 3.0
category: UI Components
order: 33
---

# Autoresize

> Add `data-ashlar-autoresize` to a `<textarea>` to make it grow and shrink automatically with its content using CSS `field-sizing: content`, with zero JavaScript.

## When to use it

- Notes, comments, descriptions, and multi-line form fields whose length varies by user.
- For fixed-height textareas or scrollable code boxes, use a plain `<textarea>`.
- For rich formatted HTML editing, use [Editor](./editor.md).

## Quick start

```html
<div class="form-element">
	<label for="notes">Notes</label>
	<textarea id="notes" name="notes" rows="1" data-ashlar-autoresize placeholder="Write a note..."></textarea>
</div>
```

## How it works

`autoresize` is a pure CSS enhancement gated on `@supports (field-sizing: content)` in Ashlar's form theme:

```css
@supports (field-sizing: content) {
	[data-ashlar-autoresize] {
		field-sizing: content;
		min-height: unset;
		resize: none;
	}
}
```

On browsers supporting `field-sizing: content`, sizing runs inside the browser's layout pass so pre-filled server values render at the right height on first paint and expand or collapse on typing, pasting, and form resets with no `scrollHeight` measurements or JavaScript listeners, while disabling manual drag resizing (`resize: none`) so it does not fight automatic sizing. Browsers without `field-sizing` skip those rules and keep standard vertical `<textarea>` resizing.

It does **not** validate input length ([Validate](./validate.md)) or persist drafts ([Autosave](./autosave.md)).

## Examples

### Capping maximum height in SCSS

Add a `max-height` and vertical overflow rule in your own stylesheet when a textarea should stop growing and scroll past a limit.

```html
<div class="form-element">
	<label for="bio">Bio</label>
	<textarea id="bio" name="bio" rows="1" data-ashlar-autoresize></textarea>
</div>
```

```scss
#bio {
	max-height: 8rem;
	overflow-y: auto;
}
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-autoresize` | `<textarea>` | presence (author) | — | Enables `field-sizing: content`, unsets `min-height`, and disables manual `resize` where `@supports (field-sizing: content)` matches. |

### Events

None. `autoresize` is pure CSS and emits no events.

### JavaScript API

None. No runtime instance is created.

## Accessibility

Native `<textarea>` semantics, keyboard behavior, and `<label for="...">` associations are preserved unchanged.

## Common mistakes

- Omitting `rows="1"` → browsers default `<textarea>` to two rows tall when empty → add `rows="1"` for a compact single-line starting height.
- Putting `data-ashlar-autoresize` on an `<input>` or `<div>` → intended for `<textarea>` elements only → apply it only to `<textarea>`.

## Related

- [Form](./form.md) — form population and REST method handling.
- [Validate](./validate.md) — constraint validation on form fields.
- [Autosave](./autosave.md) — persists draft textarea text in `localStorage`.
