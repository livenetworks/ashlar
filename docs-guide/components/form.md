---
title: Form
summary: Populates form controls from records, emits synthetic change events, and manages RESTful edit actions and _method spoofing.
since: 3.0
order: 30
---

# Form

> Put `data-ashlar-form` on a `<form>` so `ashlar-fill` events populate matching fields (or reset the form on `null`), trigger validation/slug listeners, and switch `action` and `_method` automatically between create and edit modes.

## When to use it

- Forms that are populated dynamically from row clicks, [Fill](./fill.md) triggers, [Data Store](./data-store.md) records, or URL hash deep-links.
- Forms that reuse one `<form>` for both creating (`POST /resource`) and editing (`PUT /resource/:id`).
- Static forms that never reset, prefill, or rewrite actions can use a plain `<form>`.

## Quick start

```html
<form id="user-form" data-ashlar-form action="/api/users" method="post">
	<div class="form-element">
		<label for="username">Username</label>
		<input id="username" name="username" type="text" required data-ashlar-validate>
	</div>
	<ul class="form-actions">
		<li><button type="reset" class="btn btn-ghost">Reset</button></li>
		<li><button type="submit" class="btn">Save</button></li>
	</ul>
</form>
```

## How it works

`form` listens on its `<form>` for `ashlar-fill` (only when `e.target === form`, ignoring bubbled events from nested `[data-ashlar-fillable]` containers) and `reset`:

- **Populating (`ashlar-fill` with a record object):** Captures initial values of hidden inputs (`data-ashlar-initial-value`), fills inputs matched by `data-ashlar-fill-as` or `name` (handling text, hidden, checkboxes, radios, multi-selects, and `<select>`), and dispatches `change` (for `<select>`, checkbox, radio) or `input` (for other fields) so [Validate](./validate.md) and [Slug](./slug.md) update automatically.
- **Resetting (`ashlar-fill` with `null` or `reset`):** Resets the form, restores initial hidden input values (`data-ashlar-initial-value`), and restores the original `action` and empty `_method`.
- **Edit mode action & method spoofing:** When `data-ashlar-form-action-edit` is present and the record has a non-empty `id`, `form` sets `action` by replacing `:id` in `data-ashlar-form-action-edit` (or appending `/<id>` to the base `action` if `data-ashlar-form-action-edit` is empty) and writes `data-ashlar-form-action-method` (`"PUT"` by default) into `<input type="hidden" name="_method">`.

It does **not** run constraint checks ([Validate](./validate.md)) or send network requests ([AJAX](./ajax.md) or [Data Coordinator](./data-coordinator.md)).

## Examples

### Single form for create and edit

```html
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

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-form` | `<form>` | presence (author) | — | Initializes the form component. |
| `data-ashlar-form-action-edit` | `<form>` | URL template string \| presence (author) | `""` | Edit endpoint pattern; `:id` is replaced with the record `id` (or `/<id>` is appended to `action` if empty). |
| `data-ashlar-form-action-method` | `<form>` | `PUT` \| `POST` \| `PATCH` (author) | `PUT` | Value written to `<input type="hidden" name="_method">` in edit mode. |
| `data-ashlar-fill-as` | form control | property key (author) | — | Overrides `name` when matching properties in `populateForm()`. |
| `data-ashlar-initial-value` | hidden `<input>` | string (runtime) | initial `value` | Snapshot stored by runtime on non-`_method` hidden inputs so resets restore initial hidden values. |

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-fill` | listens | no | record object \| `null` | Direct dispatch on `<form>` populates fields from the record, or resets the form on `null`. |

### JavaScript API

Available on the `<form>` element as `form.ashlarForm`.

| Member | Description |
|---|---|
| `fill(data)` | Populates fields via `populateForm()` and dispatches synthetic `input`/`change` events. |
| `reset()` | Calls native `reset()`, restores base action/`_method`, and dispatches `input`/`change` across controls. |
| `destroy()` | Removes form listeners and detaches the instance. |

## Accessibility

Uses standard `<form>`, `<label for="...">`, and native controls. Non-submit buttons inside `<form>` should carry `type="button"` so pressing <kbd>Enter</kbd> submits the intended button.

## Common mistakes

- Setting `input.value = '...'` directly from JS → skips synthetic `input`/`change` events so [Validate](./validate.md) and [Slug](./slug.md) do not update → call `form.ashlarForm.fill(record)` or dispatch `ashlar-fill`.
- Adding `data-ashlar-form-action-edit` without expecting `_method` injection → `form` creates `<input type="hidden" name="_method">` automatically on edit fills; backends and [Data Coordinator](./data-coordinator.md) read it via `resolveFormMethod()`.

## Related

- [Fill](./fill.md) — declarative buttons and `ashlar-fill:request` triggers.
- [Validate](./validate.md) — constraint validation on form controls.
- [AJAX](./ajax.md) — asynchronous form submission for server JSON/HTML endpoints.
- [Data Coordinator](./data-coordinator.md) — local-first submission via `data-ashlar-data-coordinator-scope`.
