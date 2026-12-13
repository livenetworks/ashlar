# repeater

> Applied to a container (`data-ashlar-repeater="name"`) wrapping a list (`[data-ashlar-repeater-list]`), an add trigger (`[data-ashlar-repeater-add]` or external `[data-ashlar-repeater-add-for]`), and a `<template>` defining one row.
> It clones rows from the `<template>` on add, removes rows on per-row `[data-ashlar-repeater-remove]` clicks, enforces `min`/`max` bounds via native `disabled` state on triggers, substitutes `{index}`/`{index1}` placeholders, and hydrates from `ashlar-fill` payloads.
> Native form controls inside each row carry all field values and form submission directly — zero hidden inputs, zero JS row data mirrors, and zero coupling to sibling components (`translations`, `sortable`, `validate`).

---

## Philosophy & Architecture

`repeater` is a generic, DOM-first repeating row primitive for forms. It knows nothing about what inputs live inside a row — whether a row holds a single text input (e.g., select field options), a translatable field group (`data-ashlar-translatable`), or a multi-column parcel/line-item fieldset (`type`, `weight`, `quantity`).

Everything composes orthogonally:

| Need | Compose With |
|---|---|
| Multi-language fields per row | [`translations`](../translations/README.md) on the enclosing `<form>` + `data-ashlar-translatable` inside the template row |
| Drag-and-drop row ordering | [`sortable`](../sortable/README.md) on `[data-ashlar-repeater-list]` + `[data-ashlar-sortable-handle]` inside the row |
| Edit modal population / Create reset | [`fill`](../fill/README.md) + [`form`](../form/README.md) |
| Field validation | [`validate`](../validate/README.md) + native HTML5 `required` / `pattern` |

---

## Minimal Blueprint

### Single-Field Options (with `min="1"` auto-seed)

```html
<div data-ashlar-repeater="options" data-ashlar-repeater-min="1" data-ashlar-repeater-max="20">
	<ul data-ashlar-repeater-list></ul>

	<button type="button" data-ashlar-repeater-add>Add option</button>

	<template data-ashlar-template="options">
		<li data-ashlar-repeater-item>
			<input type="text" name="options[]" required aria-label="Option {index1}">
			<button type="button" data-ashlar-repeater-remove aria-label="Remove option">×</button>
		</li>
	</template>
</div>
```

### Translatable + Sortable Multi-Language Options

```html
<form data-ashlar-form data-ashlar-translations data-ashlar-translations-default="mk" data-ashlar-translations-locales='{"mk":"Македонски","en":"English","de":"Deutsch"}'>
	<!-- translations header with active badges + dropdown -->

	<div data-ashlar-repeater="options" data-ashlar-repeater-min="1">
		<ul data-ashlar-repeater-list data-ashlar-sortable></ul>

		<button type="button" data-ashlar-repeater-add>Add option</button>

		<template data-ashlar-template="options">
			<li data-ashlar-repeater-item>
				<span data-ashlar-sortable-handle aria-hidden="true">⋮⋮</span>
				<div data-ashlar-translatable="label" data-ashlar-translations-prefix="options[{index}]">
					<input type="text" name="options[{index}][label]" required>
				</div>
				<button type="button" data-ashlar-repeater-remove aria-label="Remove option">×</button>
			</li>
		</template>
	</div>
</form>
```

### Multi-Field Indexed Rows (e.g., Line Items / Sacks)

```html
<div data-ashlar-repeater="sacks" data-ashlar-repeater-min="1" data-ashlar-repeater-reindex>
	<ul data-ashlar-repeater-list data-ashlar-sortable></ul>

	<button type="button" data-ashlar-repeater-add>Add sack</button>

	<template data-ashlar-template="sacks">
		<li data-ashlar-repeater-item>
			<span data-ashlar-sortable-handle aria-hidden="true">⋮⋮</span>
			<select name="sacks[{index}][type]" required>
				<option value="standard">Standard</option>
				<option value="window">Window</option>
			</select>
			<input type="number" name="sacks[{index}][weight]" step="0.1" min="0" required>
			<input type="number" name="sacks[{index}][qty]" min="1" value="1" required>
			<button type="button" data-ashlar-repeater-remove aria-label="Remove row">×</button>
		</li>
	</template>
</div>
```

---

## Declarative API Contract

### HTML Attributes

| Attribute | Element | Type | Default | Description |
|---|---|---|---|---|
| `data-ashlar-repeater` | Root | `string` | `""` | Mounts the repeater. Optional value names the `<template data-ashlar-template="...">` and the `ashlar-fill` array key. |
| `data-ashlar-repeater-min` | Root | `integer` (`>= 0`) | `0` | Minimum rows. Auto-seeds rows on init when empty and disables remove triggers when `count <= min`. |
| `data-ashlar-repeater-max` | Root | `integer` (`>= 1`) | `Infinity` | Maximum rows. Disables add triggers and emits `ashlar-repeater:max-reached` once reached. |
| `data-ashlar-repeater-reindex` | Root | `boolean` | `false` | Re-numbers `{index}`/`{index1}` attributes sequentially (`0..n-1`) after remove or `ashlar-sortable:reordered`. Default is monotonic. |
| `data-ashlar-repeater-list` | `<ul>` / `<ol>` / container | marker | — | Target container where repeated items live. Falls back to root if omitted. |
| `data-ashlar-repeater-item` | Row element | marker | — | Marks each repeated row (automatically added on cloned rows if absent). |
| `data-ashlar-repeater-add` | `<button type="button">` | trigger | — | Internal button inside root that appends a new row and focuses its first control. |
| `data-ashlar-repeater-add-for` | `<button type="button">` | `string` (ID) | — | External trigger referencing a repeater root by `id`. Syncs `disabled` state automatically. |
| `data-ashlar-repeater-remove` | `<button type="button">` | trigger | — | Per-row button inside an item that removes its owning row. |

### JS API (`element.ashlarRepeater`)

| Member | Signature | Returns | Description |
|---|---|---|---|
| `items` | getter | `HTMLElement[]` | Live array of current row elements. |
| `count` | getter | `number` | Current row count. |
| `add` | `(values?, options?)` | `HTMLElement \| null` | Clones and appends a new row, optionally populating controls from `values`. |
| `remove` | `(itemOrIndex, options?)` | `boolean` | Removes a row by element or 0-based position unless blocked by `min` or canceled. |
| `clear` | `(options?)` | `void` | Removes rows down to `min` (or all rows with `{ force: true }`). |
| `destroy` | `()` | `void` | Detaches listeners, restores initial trigger `disabled`/`aria-disabled` state, and deletes `element.ashlarRepeater`. |

> **Why `_populateRow()` instead of `core`'s `populateForm()`?** A repeater row is an `<li>`/`<tr>` (not a `<form>` with `.elements`) and supports primitive array items (`["Red", "Blue"]`) as well as bracketed leaf-field resolution (`options[0][label]` → `label`). It shares `core`'s `coerceBool()` for checkboxes and delegates display bindings to `fill()`.

---

## DOM Events

All emitted events bubble from the repeater root (`{ bubbles: true }`):

| Event | Direction | Cancelable | `detail` |
|---|---|---|---|
| `ashlar-repeater:request-add` | Listens | No | `{ values?, focus? }` |
| `ashlar-repeater:request-remove` | Listens | No | `{ item? \| index?, focusNeighbor? }` |
| `ashlar-fill` | Listens | No | `Object` (reads `detail[templateName]`) \| `null` (clears and re-seeds `min`) |
| `ashlar-repeater:before-add` | Emits | Yes | `{ target, index, count }` |
| `ashlar-repeater:added` | Emits | No | `{ target, item, index, count }` |
| `ashlar-repeater:before-remove` | Emits | Yes | `{ target, item, index, count }` |
| `ashlar-repeater:removed` | Emits | No | `{ target, item, index, count }` |
| `ashlar-repeater:reindexed` | Emits | No | `{ target, count }` |
| `ashlar-repeater:max-reached` | Emits | No | `{ target, max, count }` |
| `ashlar-repeater:min-reached` | Emits | No | `{ target, min, count }` |
