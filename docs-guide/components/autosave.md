---
title: Autosave
summary: Save form drafts automatically to localStorage and restore them on page load.
since: 3.0
category: UI Components
order: 32
---

# Autosave

> Add `data-ashlar-autosave` to a `<form>` to save field drafts to `localStorage` on change or blur, restore them on load, and clear them when the form is submitted or reset.

## When to use it

- Long forms, comment boxes, and editors where losing typed work on accidental navigation would hurt.
- Never store sensitive values such as passwords, tokens, or one-time codes (`input[type="password"]` is skipped automatically; exclude other fields with `data-ashlar-autosave-exclude`).
- For full offline record storage and server syncing, use [Data Store](./data-store.md) and [Data Coordinator](./data-coordinator.md).

## Quick start

```html
<form id="feedback-form" data-ashlar-autosave>
	<div class="form-element">
		<label for="comment">Comment</label>
		<textarea id="comment" name="comment" rows="2"></textarea>
	</div>
	<button type="submit" class="btn">Submit</button>
</form>
```

## How it works

Each form gets a `localStorage` key of `ashlar-autosave:<pathname>:<identifier>`, where `<identifier>` is the value of `data-ashlar-autosave` or, if empty, the form's `id`.

`autosave` tracks changes in four ways:
1. **Save:** serializes named fields (excluding `input[type="password"]` and `[data-ashlar-autosave-exclude]`) on `focusout` and `change`. When `data-ashlar-autosave-debounce-input` is present, it also saves after typing pauses.
2. **Restore:** on initialization, reads any stored draft, fires cancelable `ashlar-autosave:before-restore`, populates matching fields, and dispatches synthetic `input` and `change` events so sibling components like [Validate](./validate.md) and [Slug](./slug.md) re-evaluate without coupling.
3. **Clear:** deletes the stored draft on form `submit`, form `reset`, or clicks on `[data-ashlar-autosave-clear]`.

It does **not** submit data or run validation itself.

## Examples

### Debounced typing, excluded OTP field, and discard button

```html
<form id="post-form" data-ashlar-autosave="blog-draft" data-ashlar-autosave-debounce-input="1000">
	<div class="form-element">
		<label for="post-title">Title</label>
		<input type="text" id="post-title" name="title">
	</div>
	<div class="form-element">
		<label for="post-otp">Verification code</label>
		<input type="text" id="post-otp" name="otp" data-ashlar-autosave-exclude>
	</div>
	<ul class="form-actions">
		<li><button type="button" class="btn btn-outline" data-ashlar-autosave-clear>Discard draft</button></li>
		<li><button type="submit" class="btn">Publish</button></li>
	</ul>
</form>
```

### Guarding fresh server data on restore

Cancel `ashlar-autosave:before-restore` if the server already rendered newer values that should not be overwritten by an older local draft.

```js
document.addEventListener('ashlar-autosave:before-restore', (e) => {
	if (e.target.dataset.hasServerData === 'true') {
		e.preventDefault();
		localStorage.removeItem(e.target.ashlarAutosave.key);
	}
});
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-autosave` | `<form>` | string \| presence (author) | form `id` | Enables draft persistence; value (or form `id`) forms the storage key. |
| `data-ashlar-autosave-debounce-input` | `<form>` | integer `>= 0` (author) | disabled (`1000` if bare attribute) | Enables debounced saving on `input` events after the given milliseconds. |
| `data-ashlar-autosave-clear` | button / descendant | presence (author) | — | Clicking this element clears the saved draft from `localStorage`. |
| `data-ashlar-autosave-exclude` | form control | presence (author) | — | Excludes the control from serialization and draft storage. |

### Events

All events bubble (`bubbles: true`) and carry `{ target }` pointing to the `<form>`.

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-autosave:before-restore` | emits | **yes** | `{ target, data }` | Before populating fields from a stored draft; `preventDefault()` cancels restore. |
| `ashlar-autosave:restored` | emits | no | `{ target, data }` | After fields are populated and synthetic `input`/`change` events fire. |
| `ashlar-autosave:saved` | emits | no | `{ target, data }` | After the draft is written to `localStorage`. |
| `ashlar-autosave:cleared` | emits | no | `{ target }` | After the draft is removed on `submit`, `reset`, or clear click. |

### JavaScript API

Available on the `<form>` element as `form.ashlarAutosave`.

| Member | Description |
|---|---|
| `dom` | The `<form>` element. |
| `key` | Resolved `localStorage` key (`ashlar-autosave:<pathname>:<identifier>`). |
| `destroy()` | Removes form listeners and cancels any pending debounce timer without deleting the stored draft. |

## Accessibility

Uses native `<form>` controls and labels with no extra ARIA roles or keyboard interception.

## Common mistakes

- Omitting both `id` and a `data-ashlar-autosave` value → no key can be built and autosave logs a warning without initializing → set `id="..."` or `data-ashlar-autosave="my-key"`.
- Forgetting `name` attributes on inputs → unnamed fields are skipped during serialization → give every persisted input a `name`.

## Related

- [Form](./form.md) — form hydration and REST method spoofing.
- [Validate](./validate.md) — re-validates automatically when `autosave` dispatches `input`/`change` on restore.
- [Autoresize](./autoresize.md) — auto-growing `<textarea>` controls.
