---
title: Options
summary: Populates a native select control dynamically from a data store or coordinator while keeping its placeholder and restoring any previously selected value.
since: 3.0
category: UI Components
order: 39
---

# Options

> Put `data-ashlar-options="<store>"` on a `<select>` element to request option records, build `<option>` elements on arrival, preserve the blank placeholder, and restore the user's or form's prior selection automatically.

## When to use it

- Category, country, role, assignee, or lookup `<select>` dropdowns whose options come from IndexedDB ([`data-store`](./data-store.md)) or an API endpoint via [`data-coordinator`](./data-coordinator.md).
- Forms hydrated via [`fill`](./fill.md) where options may arrive asynchronously after the initial form values are set.
- Leave plain `<option>` HTML hard-coded inside `<select>` for small, static choice lists that never come from a data source.

## Quick start

Keep an empty-value placeholder option inside `<select data-ashlar-options="...">` and point it to a store or coordinator name:

```html
<div class="form-element">
	<label for="department">Department</label>
	<select id="department" name="department_id" data-ashlar-options="departments">
		<option value="">Choose a department…</option>
	</select>
</div>
```

## How it works

On mount, `options` immediately emits `ashlar-options:request-data` with `{ options: storeName }`. A [`data-coordinator`](./data-coordinator.md) (or custom page script) listens for that request and responds by dispatching `ashlar-options:set-data` (`{ data: records }`) back onto the `<select>`.

Before replacing options, `options` checks `data-ashlar-value` (often set by [`fill`](./fill.md) before options finish loading) or the `<select>`'s current `.value`. It keeps any `<option value="">` placeholder elements intact, removes all non-empty `<option>` children, creates new `<option>` nodes mapped via `data-ashlar-options-value` (default `"id"`) and `data-ashlar-options-label` (default `"name"`), and restores the previous selection if a matching option value exists.

## Examples

### Mapping custom value and label properties

When records use keys such as `code` and `title` instead of `id` and `name`, map them declaratively:

```html
<div class="form-element">
	<label for="currency">Currency</label>
	<select
		id="currency"
		name="currency"
		data-ashlar-options="currencies"
		data-ashlar-options-value="code"
		data-ashlar-options-label="title"
		data-ashlar-value="EUR">
		<option value="">Select currency…</option>
	</select>
</div>
```

### Feeding options directly from custom JavaScript

Dispatch `ashlar-options:set-data` directly onto the `<select>` when supplying local in-memory arrays:

```html
<select id="role-picker" data-ashlar-options="roles">
	<option value="">All roles</option>
</select>

<script>
	const picker = document.getElementById('role-picker');
	picker.dispatchEvent(new CustomEvent('ashlar-options:set-data', {
		detail: {
			data: [
				{ id: 'admin', name: 'Administrator' },
				{ id: 'editor', name: 'Editor' }
			]
		}
	}));
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-options` *(author)* | `<select>` | Store or coordinator target name | `""` | Activates dynamic option loading and passes its value in `ashlar-options:request-data`. |
| `data-ashlar-options-value` *(author)* | `<select>` | Record property key | `"id"` | Field used for each generated `<option value="...">`. |
| `data-ashlar-options-label` *(author)* | `<select>` | Record property key | `"name"` | Field used for each generated `<option>` text label. |
| `data-ashlar-value` *(author or runtime)* | `<select>` | Option value string | — | Pending pre-selected value preserved and applied once options arrive. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-options:request-data` | No | `{ options }` | Emitted on initialization so a coordinator or store can supply records. |
| `ashlar-options:set-data` | *(listens)* | `{ data }` | Received on the `<select>` to rebuild `<option>` elements from `data`. |

### JavaScript API

Instance attached at `el.ashlarOptions`.

| Member | Description |
|---|---|
| `destroy()` | Removes the `ashlar-options:set-data` listener and deletes `el.ashlarOptions`. |

## Accessibility

- Uses native `<select>` and `<option>` elements, preserving full keyboard arrow selection, typeahead, form labeling (`<label for="...">`), and screen-reader announcements without extra ARIA roles.

## Common mistakes

- Omitting `value=""` on the placeholder (`<option>Choose…</option>`) → browsers fall back to using the text `"Choose…"` as `opt.value`, so `options` sees a non-empty value and removes the placeholder on rebuild → always write `<option value="">Choose…</option>`.
- Mismatching `data-ashlar-options-value` or `-label` with record fields → generates `<option value="undefined">` or empty option labels → verify payload field names match the configured keys.

## Related

- [Data Coordinator](./data-coordinator.md) — resolves `ashlar-options:request-data` automatically from stores.
- [Fill](./fill.md) — sets `data-ashlar-value` when populating edit forms before async options arrive.
- [Form](./form.md) — serializes and submits selected values.
