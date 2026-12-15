---
title: Fill
summary: Declarative click triggers and events that populate or reset forms and fillable display containers.
since: 3.0
category: Data & Network
order: 17
---

# Fill

> Put `data-ashlar-fill-form="<formId>"` and `data-ashlar-fill-*` attributes on a trigger button to populate (or reset) a [Form](./form.md) or `[data-ashlar-fillable]` container in one click, without custom JavaScript.

## When to use it

- "Edit" buttons in lists or cards that open a form (often paired with a [Modal](./modal.md)) and prefill fields from attributes on the button.
- "New" buttons that carry only `data-ashlar-fill-form` with no `data-ashlar-fill-*` data attributes, passing `null` to reset the form.
- For rendering repeated array rows from `<template>`, use `renderList()` in [Core](./core.md) or [List](./list.md) / [Table](./table.md).

## Quick start

```html
<button
	type="button"
	class="btn"
	data-ashlar-fill-form="user-form"
	data-ashlar-fill-id="42"
	data-ashlar-fill-name="Ada Lovelace"
	data-ashlar-fill-role="Administrator">
	Edit Ada
</button>

<button type="button" class="btn btn-outline" data-ashlar-fill-form="user-form">
	New user (reset)
</button>

<form id="user-form" data-ashlar-form>
	<input type="hidden" name="id">
	<div class="form-element">
		<label for="user-name">Name</label>
		<input type="text" id="user-name" name="name">
	</div>
	<div class="form-element">
		<label for="user-role">Role</label>
		<select id="user-role" name="role">
			<option value="User">User</option>
			<option value="Administrator">Administrator</option>
		</select>
	</div>
</form>
```

## How it works

`fill` acts as a delegated listener for two triggers, both ending in `window.Ashlar.ashlarFill(target, recordOrNull)`:

1. **Click trigger (`data-ashlar-fill-form`):** Clicking an element with `data-ashlar-fill-form="<id>"` reads all other `data-ashlar-fill-*` attributes on that element (except reserved `data-ashlar-fill-form` and `data-ashlar-fill-store`), converts the suffix after `ashlarFill` to lowerCamelCase (e.g. `data-ashlar-fill-first-name` → `firstName`), and calls `ashlarFill(form, record)` — or `ashlarFill(form, null)` if no value attributes exist. It leaves `e.preventDefault()` untouched so `data-ashlar-modal-for` on the same button still works.
2. **Event request (`ashlar-fill:request`):** Dispatching `ashlar-fill:request` with `{ id }` looks up `[data-ashlar-fill-id="<id>"]` (preferring a match whose `data-ashlar-fill-form` sits inside `e.target`) and calls `ashlarFill(e.target, record)`. Passing `id: null` calls `ashlarFill(e.target, null)`.

`ashlarFill(container, record)` dispatches `ashlar-fill` to every matching `[data-ashlar-form]` and `[data-ashlar-fillable]` element (skipping nested fillable/keyed subtrees). `[data-ashlar-fillable]` containers automatically apply Core's `fill()` bindings (`data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, `data-ashlar-class`) or clear `[data-ashlar-field]` text when `record` is `null`. `data-ashlar-attr` blocks `on*`/`srcdoc` attribute names and rejects unsafe URI schemes (`javascript:`, `vbscript:`, unsafe `data:`/`blob:`).

## Examples

### Populating a read-only `[data-ashlar-fillable]` card or modal heading

```html
<button
	type="button"
	class="btn"
	data-ashlar-modal-for="user-modal"
	data-ashlar-modal-mode="edit"
	data-ashlar-fill-form="user-form"
	data-ashlar-fill-id="42"
	data-ashlar-fill-name="Ada Lovelace">
	Edit user
</button>

<dialog class="ashlar-modal" data-ashlar-modal id="user-modal">
	<form id="user-form" data-ashlar-form>
		<header>
			<h3 data-ashlar-fillable>
				<span data-ashlar-modal-when="new">Add user</span>
				<span data-ashlar-modal-when="edit">Edit — <span data-ashlar-field="name"></span></span>
			</h3>
		</header>
		<main>
			<input type="hidden" name="id">
			<input type="text" name="name">
		</main>
	</form>
</dialog>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-fill-form` | trigger | form `id` (author) | — | Target `<form>` ID populated (or reset) when the trigger is clicked. |
| `data-ashlar-fill-id` | source / trigger | string (author) | — | Record ID matched by `ashlar-fill:request` (`{ id }`); also included in the record as `id`. |
| `data-ashlar-fill-*` | source / trigger | string (author) | — | Any extra `data-ashlar-fill-<field>` attribute becomes a camelCased property on the record. (`data-ashlar-fill-store` is reserved.) |
| `data-ashlar-fillable` | display container | presence (author) | — | Marks a non-form container that populates `[data-ashlar-field]`, `[data-ashlar-attr]`, `[data-ashlar-show]`, and `[data-ashlar-class]` descendants on `ashlar-fill`. |
| `data-ashlar-field` | display node | property key (author) | — | Sets `textContent` from `record[prop]` (`null` clears). |
| `data-ashlar-attr` | display node | `attr:prop, ...` (author) | — | Sets or removes safe attributes (`null` removes; `value:prop` also updates `.value`; blocks `on*`/`srcdoc` and unsafe URL schemes). |
| `data-ashlar-show` | display node | property key (author) | — | Toggles `.hidden` based on `!record[prop]`. |
| `data-ashlar-class` | display node | `cls:prop, ...` (author) | — | Toggles CSS class `cls` based on `!!record[prop]`. |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-fill:request` | listens | no | `{ id }` | On `document`; finds `[data-ashlar-fill-id="..."]` and fills `e.target` (or clears when `id == null`). |
| `ashlar-fill` | emits | no | record object \| `null` | Dispatched by `ashlarFill()` onto `[data-ashlar-form]` and `[data-ashlar-fillable]` targets. |

### JavaScript API

Exposed on `window.Ashlar` and exported from [Core](./core.md).

| Member | Description |
|---|---|
| `window.Ashlar.ashlarFill(container, record)` | Dispatches `ashlar-fill` with `record ?? null` to `container` (if `[data-ashlar-form]`/`[data-ashlar-fillable]`) and all matching descendants. |
| `fill(root, data)` | Direct Core helper applying `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, and `data-ashlar-class` inside `root`. |

## Accessibility

Because `fill()` uses `textContent` and `setAttribute` rather than `innerHTML`, bound values cannot inject markup. Keep triggers on native `<button type="button">` or `<a href>` elements.

## Common mistakes

- Forgetting `data-ashlar-form` on the target `<form>` → `ashlarFill()` skips forms without `data-ashlar-form` → add `data-ashlar-form` to the `<form>`.
- Putting `data-ashlar-fillable` on a `<form>` → `<form data-ashlar-form>` already handles `ashlar-fill` itself; reserve `data-ashlar-fillable` for display wrappers inside or outside forms.
- Using `data-ashlar-fill-store` as a record field name → ignored because it is reserved → use a different field name.

## Related

- [Form](./form.md) — receives `ashlar-fill` to populate inputs and toggle edit/create actions.
- [Modal](./modal.md) — often shares trigger buttons with `data-ashlar-fill-form`.
- [UI Coordinator](./ui-coordinator.md) — routes hash fragment opens through `ashlar-fill:request`.
- [Core](./core.md) — provides `fill()` and `ashlarFill()`.
