---
title: Repeater
summary: Clones repeating form rows from a template, substitutes monotonic or sequential row indices, enforces min/max bounds, and populates arrays from fill payloads.
since: 3.0
category: UI Components
order: 37
---

# Repeater

> Wrap a list container (`[data-ashlar-repeater-list]`), add/remove triggers, and a row `<template>` inside `[data-ashlar-repeater]` to add and remove structured form rows dynamically—keeping native inputs inside each row as the single source of truth for form submission.

## When to use it

- Invoice line items, survey options, phone number lists, or multi-language rows inside forms where users add and remove entries dynamically.
- Forms hydrated by [`fill`](./fill.md) (`ashlar-fill` array payloads), ordered with [`sortable`](./sortable.md), or localized with [`translations`](./translations.md).
- Leave static fixed-count fieldsets as plain HTML when rows cannot be added or removed.

## Quick start

Add a `<ul data-ashlar-repeater-list>`, an add trigger, and a `<template data-ashlar-template="...">` whose name matches `data-ashlar-repeater`:

```html
<form data-ashlar-form>
	<div data-ashlar-repeater="options" data-ashlar-repeater-min="1" data-ashlar-repeater-max="10">
		<ul data-ashlar-repeater-list></ul>

		<button type="button" class="btn btn-outline btn-sm" data-ashlar-repeater-add>
			Add option
		</button>

		<template data-ashlar-template="options">
			<li data-ashlar-repeater-item>
				<input type="text" name="options[]" required aria-label="Option {index1}">
				<button type="button" class="btn btn-ghost btn-sm" data-ashlar-repeater-remove aria-label="Remove option">
					Remove
				</button>
			</li>
		</template>
	</div>
	<div class="form-actions">
		<button type="submit" class="btn">Save</button>
	</div>
</form>
```

## How it works

On mount, `repeater` finds `[data-ashlar-repeater-list]` (falling back to the root container if absent), inspects existing server-rendered rows to compute the next monotonic index via bracketed numbers in `name` attributes (`options[2][label]` → next index `3`), auto-seeds rows up to `data-ashlar-repeater-min` if the list starts empty, and syncs `disabled` / `aria-disabled` on add and remove buttons against `min` and `max`.

Adding a row emits cancelable `ashlar-repeater:before-add`, clones the template (owned named `<template data-ashlar-template="...">`, scoped via `core` if shared, or an anonymous inline `<template>` when `data-ashlar-repeater` is bare), replaces `{index}` (0-based) and `{index1}` (1-based) in attributes and text nodes, removes any colliding static `id`, appends the row to the list, syncs bounds, moves focus to the first enabled control when triggered interactively, and emits `ashlar-repeater:added`.

Removing a row checks `min` (emitting `ashlar-repeater:min-reached` if blocked), emits cancelable `ashlar-repeater:before-remove`, removes the element, renumbers rows sequentially if `data-ashlar-repeater-reindex` is set, syncs bounds, restores focus to a neighboring row (or an add trigger) if focus was inside the removed row, and emits `ashlar-repeater:removed`. Listening for `ashlar-fill` on the repeater or its parent `<form>` (unless `data-ashlar-fillable` is set to opt out of parent fills) rebuilds rows from `record[templateName]` (or resets to `min` rows when `null`).

## Examples

### Indexed fields, sequential reindexing, drag sorting, and external add button

Place an add trigger outside the repeater using `data-ashlar-repeater-add-for="<id>"`, enable `data-ashlar-repeater-reindex`, and compose [`sortable`](./sortable.md) on `[data-ashlar-repeater-list]`:

```html
<header>
	<h3>Line items</h3>
	<button type="button" class="btn btn-sm btn-outline" data-ashlar-repeater-add-for="items-repeater">
		Add item
	</button>
</header>

<div id="items-repeater" data-ashlar-repeater="items" data-ashlar-repeater-min="1" data-ashlar-repeater-reindex>
	<ul data-ashlar-repeater-list data-ashlar-sortable></ul>

	<template data-ashlar-template="items">
		<li data-ashlar-repeater-item>
			<span data-ashlar-sortable-handle aria-hidden="true">⋮⋮</span>
			<input type="text" name="items[{index}][sku]" placeholder="SKU" required>
			<input type="number" name="items[{index}][qty]" value="1" min="1" required>
			<button type="button" class="btn btn-ghost btn-sm" data-ashlar-repeater-remove aria-label="Remove item">
				×
			</button>
		</li>
	</template>
</div>
```

### Populating rows via `ashlar-fill`

Dispatching `ashlar-fill` with an array (or JSON array string) matching `data-ashlar-repeater="<key>"` replaces rows and populates both form inputs and `[data-ashlar-field]` elements:

```html
<script>
	const form = document.querySelector('form');
	form.dispatchEvent(new CustomEvent('ashlar-fill', {
		bubbles: true,
		detail: {
			items: [
				{ sku: 'A-100', qty: 2 },
				{ sku: 'B-205', qty: 5 }
			]
		}
	}));
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-repeater` *(author)* | Root container | String | `""` | Activates repeater; optional name identifies the `<template data-ashlar-template="...">` and `ashlar-fill` payload key. |
| `data-ashlar-repeater-min` *(author, observable)* | Root container | Integer (`>= 0`) | `0` | Minimum row count; seeds initial rows when empty and disables remove buttons at `count <= min`. |
| `data-ashlar-repeater-max` *(author, observable)* | Root container | Integer (`>= 1`) | `Infinity` | Maximum row count; disables add triggers once `count >= max`. |
| `data-ashlar-repeater-reindex` *(author)* | Root container | Boolean (`"true"`/`"false"` or presence) | `false` | Sequentially re-numbers `{index}`/`{index1}` placeholders (and `[oldIdx]` prefixes) on remove or `ashlar-sortable:reordered`. |
| `data-ashlar-repeater-list` *(author)* | `<ul>`, `<ol>`, or `<div>` | Marker | Root container | Container where repeated items live. |
| `data-ashlar-repeater-item` *(author & runtime)* | Row element | Marker | — | Marks a row item (added automatically to cloned rows if omitted). |
| `data-ashlar-repeater-add` *(author)* | `<button type="button">` inside root | Trigger | — | Appends a new row from the template. |
| `data-ashlar-repeater-add-for` *(author)* | `<button type="button">` anywhere | Repeater `id` string | — | External trigger that dispatches `ashlar-repeater:request-add` onto the matching repeater. |
| `data-ashlar-repeater-remove` *(author)* | `<button type="button">` inside row | Trigger | — | Removes the owning row item. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-repeater:request-add` | *(listens)* | `{ values?, focus? }` | Requests adding a row on the repeater root. |
| `ashlar-repeater:request-remove` | *(listens)* | `{ item?, index?, focusNeighbor? }` | Requests removing a row by element reference or 0-based position. |
| `ashlar-fill` | *(listens)* | Object \| `null` | Hydrates rows from `detail[name]` (array or JSON array string) or resets to `min` rows when `null`. |
| `ashlar-sortable:reordered` | *(listens)* | `—` | Triggers reindexing (when enabled) and control syncing after drag-and-drop reorder. |
| `ashlar-repeater:before-add` | Yes | `{ target, index, count }` | Before cloning and appending a new row. |
| `ashlar-repeater:added` | No | `{ target, item, index, count }` | After appending the row and syncing bounds. During an `ashlar-fill` the bounds are synced once, after the last row. |
| `ashlar-repeater:before-remove` | Yes | `{ target, item, index, count }` | Before removing an item. |
| `ashlar-repeater:removed` | No | `{ target, item, index, count }` | After removing the item and syncing bounds. |
| `ashlar-repeater:reindexed` | No | `{ target, count }` | After sequential reindexing updates row tokens. |
| `ashlar-repeater:max-reached` | No | `{ target, max, count }` | When an `add()` attempt is blocked by `max`. |
| `ashlar-repeater:min-reached` | No | `{ target, min, count }` | When a non-forced `remove()` attempt is blocked by `min`. |

### JavaScript API

Instance attached at `el.ashlarRepeater`.

| Member | Description |
|---|---|
| `items` | Read-only live array of current row elements. |
| `count` | Read-only number of current rows. |
| `listEl` | Resolved list container element. |
| `reindex` | Live boolean getter/setter backed by `data-ashlar-repeater-reindex`. |
| `templateName` | Configured template / fill-key string. |
| `add(values?, options?)` | Clones and appends a row (`options: { focus }`), returning the row element or `null`. |
| `remove(itemOrIndex, options?)` | Removes a row by element or 0-based index (`options: { force, focusNeighbor }`), returning boolean. |
| `clear(options?)` | Removes rows down to `min` (or all rows with `{ force: true }`). |
| `destroy()` | Detaches all listeners, restores original button `disabled` states, and deletes `el.ashlarRepeater`. |

## Accessibility

- Always put `type="button"` on `[data-ashlar-repeater-add]`, `[data-ashlar-repeater-add-for]`, and `[data-ashlar-repeater-remove]` so pressing `Enter` in an input never clicks an add/remove button or submits unexpectedly.
- Give icon-only remove triggers a descriptive `aria-label`.
- When using `<label for="...">` + `<input id="...">` inside `<template>`, include `{index}` in both (`for="opt-{index}"` and `id="opt-{index}"`) so cloned rows keep unique IDs.
- Interactive row additions focus the first enabled control in the new row; row removals move focus to a neighbor row or an active add button so focus never drops to `document.body`.

## Common mistakes

- Omitting `type="button"` on add/remove buttons inside `<form>` → browsers default `<button>` to `type="submit"`, submitting the form instead of adding/removing rows → always set `type="button"`.
- Enabling `data-ashlar-repeater-reindex` with server-persisted keyed inputs when middle items delete → shifting `[2]` down to `[1]` can overwrite existing server keys unless your backend replaces arrays wholesale → leave monotonic indices (default) when keys map to existing rows.
- Nesting `<form>` inside a template row → invalid nested HTML forms break serialization → place the single `<form>` outside `[data-ashlar-repeater]`.

## Related

- [Translations](./translations.md) — clones active language inputs automatically into added `[data-ashlar-translatable]` rows.
- [Sortable](./sortable.md) — drag-and-drop row ordering on `[data-ashlar-repeater-list]`.
- [Fill](./fill.md) — hydrates repeater rows with array payloads.
- [Form](./form.md) and [Validate](./validate.md) — submission and validation of dynamic rows.
