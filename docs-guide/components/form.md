---
title: Form
summary: Fills and resets form fields from JavaScript objects or declarative triggers, notifies validators, and switches between create and edit URLs automatically.
since: 3.0
category: UI Components
order: 30
---

# Form

> Add `data-ashlar-form` to a `<form>` when you want to populate its inputs from a record (such as clicking "Edit" on a row), reset it cleanly back to "Create" mode, and automatically switch its `action` URL and HTTP `_method` between creating and editing.

## When to use it

- Modal or detail forms that load an existing record for editing — triggered by [Fill](./fill.md) buttons, table row actions, [Data Store](./data-store.md) lookups, or `#modal-id:42` URL hashes.
- Reusing one `<form>` for both creating a new record (`POST /users`) and updating an existing one (`PUT /users/42`).
- Simple static forms (like a login box or search bar) that never prefill or switch endpoints can stay a plain `<form>` without `data-ashlar-form`.

## Quick start

```html
<form id="user-form" data-ashlar-form action="/api/users" method="post">
	<div class="form-element">
		<label for="username">Username</label>
		<input id="username" name="username" type="text" required data-ashlar-validate>
		<div data-ashlar-validate-errors>
			<p class="error hidden" data-ashlar-validate-error="valueMissing">Username is required.</p>
		</div>
	</div>
	<ul class="form-actions">
		<li><button type="reset" class="btn btn-ghost">Reset</button></li>
		<li><button type="submit" class="btn">Save</button></li>
	</ul>
</form>
```

## How it works

`data-ashlar-form` focuses strictly on **populating fields, resetting state, and preparing the form's endpoint**. It deliberately does **not** check validation rules (that belongs to [Validate](./validate.md)) and does **not** send network requests (that belongs to native HTML submit, [AJAX](./ajax.md), or [Data Coordinator](./data-coordinator.md)).

1. **Filling fields from a record (`ashlar-fill` with an object):**
   When you click a `[data-ashlar-fill-form]` button or call `window.Ashlar.ashlarFill(form, record)`, `form` matches each property in `record` against inputs by `name` (or `data-ashlar-fill-as`) across text inputs, hidden fields, `<select>` menus, checkboxes, and radio buttons. After writing each value, it fires standard `input` or `change` events so sibling behaviors like [Validate](./validate.md) and [Slug](./slug.md) react just as if a user typed.
2. **Resetting cleanly (`ashlar-fill` with `null` or native `reset`):**
   Clears user inputs, restores any default values that hidden inputs originally had when the page loaded (`data-ashlar-initial-value`), and returns `action` and `_method` back to "Create" mode.
3. **Switching between Create and Edit endpoints:**
   When `data-ashlar-form-action-edit` is set and the incoming record has a non-empty `id`, `form` rewrites `action` (replacing `:id` in the template, or appending `/<id>` to the base `action`) and writes a hidden `<input type="hidden" name="_method" value="PUT">` field (*method spoofing*, recognized by server frameworks like Laravel/Rails as well as [Data Coordinator](./data-coordinator.md)).

*(Note: `form` ignores `ashlar-fill` events bubbling up from nested `[data-ashlar-fillable]` blocks inside the form so filling a child preview card never overwrites the whole form.)*

## Examples

### Reusing one form for both "Create" and "Edit"

Pair [Fill](./fill.md) buttons with `data-ashlar-form-action-edit`:

```html
<button type="button" class="btn" data-ashlar-fill-form="user-form">
	New user
</button>

<button
	type="button"
	class="btn btn-outline"
	data-ashlar-fill-form="user-form"
	data-ashlar-fill-id="42"
	data-ashlar-fill-contact-email="ada@example.com">
	Edit Ada (#42)
</button>

<form
	id="user-form"
	data-ashlar-form
	action="/admin/users"
	method="post"
	data-ashlar-form-action-edit="/admin/users/:id"
	data-ashlar-form-action-method="PUT">
	<input type="hidden" name="id">
	<div class="form-element">
		<label for="user-email">Email</label>
		<input id="user-email" name="email" type="email" data-ashlar-fill-as="contactEmail">
	</div>
	<button type="submit" class="btn">Save</button>
</form>
```

Clicking **Edit Ada (#42)** fills `id="42"` and `email="ada@example.com"`, changes `action` to `"/admin/users/42"`, and sets `_method="PUT"`. Clicking **New user** resets the fields and restores `action="/admin/users"`.

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-form` | `<form>` | presence (author) | — | Initializes the form component. |
| `data-ashlar-form-action-edit` | `<form>` | URL template \| presence (author) | `""` | Edit endpoint pattern; `:id` is replaced with `record.id` (or `/<id>` is appended to `action` if left blank). |
| `data-ashlar-form-action-method` | `<form>` | `PUT` \| `POST` \| `PATCH` (author) | `PUT` | HTTP method written into `<input type="hidden" name="_method">` in edit mode. |
| `data-ashlar-fill-as` | form control | property key (author) | — | Matches a different property key on the record instead of the input's `name`. |
| `data-ashlar-initial-value` | hidden `<input>` | string (runtime) | initial `value` | Saved by runtime on non-`_method` hidden inputs so resets restore authored hidden values. |

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-fill` | listens | no | record object \| `null` | Dispatched directly on `<form>` to populate fields from the record, or reset on `null`. |

### JavaScript API

Available on the `<form>` element as `form.ashlarForm`.

| Member | Description |
|---|---|
| `fill(data)` | Populates controls via `populateForm()` and dispatches synthetic `input`/`change` events. |
| `reset()` | Resets fields, restores initial hidden inputs and base `action`/`_method`, and notifies controls. |
| `destroy()` | Removes form listeners and detaches `form.ashlarForm`. |

## Accessibility

Uses native `<form>`, `<label for="...">`, and standard form controls. Give non-submit buttons inside `<form>` an explicit `type="button"` so pressing <kbd>Enter</kbd> in a text field submits the form rather than triggering an auxiliary button.

## Common mistakes

- Assigning `input.value = '...'` directly in JavaScript → skips `input` and `change` events so [Validate](./validate.md) and [Slug](./slug.md) stay out of date → call `window.Ashlar.ashlarFill(form, record)` or `form.ashlarForm.fill(record)`.
- Omitting `<input type="hidden" name="id">` when submitting edit forms natively → include a hidden `id` input if your server handler expects `id` in the submitted body alongside the URL parameter.

## Related

- [Fill](./fill.md) — declarative `data-ashlar-fill-form` buttons and `ashlarFill()`.
- [Validate](./validate.md) — inline field validation and submit gating.
- [AJAX](./ajax.md) — progressive form submission to server endpoints.
- [Data Coordinator](./data-coordinator.md) — local-first submission via `data-ashlar-data-coordinator-scope`.
