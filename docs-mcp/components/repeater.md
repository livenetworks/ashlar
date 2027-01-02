---
name: repeater
classification: simple
status: stable
domain: frontend
summary: A generic dynamic form-row repeater that clones rows from an HTML template, manages add/remove controls with min/max bounds, substitutes row indices, and integrates cleanly with translations, sortable, and ashlar-fill.
source: components/repeater/src/repeater.js
tags: [forms, repeater, duplicate, template, dynamic-fields, inputs, lists]
---

# 🔁 repeater

> **Classification:** 🟢 Simple Component / Dynamic Form-Row Primitive  
> Applied to a container (`data-ashlar-repeater="name"`) wrapping a list (`[data-ashlar-repeater-list]`), add/remove triggers (`[data-ashlar-repeater-add]`, `[data-ashlar-repeater-remove]`), and a `<template>` defining one row. It clones rows from the `<template>`, substitutes `{index}`/`{index1}` placeholders, enforces `data-ashlar-repeater-min`/`max` bounds via native `disabled` state, and hydrates rows from `ashlar-fill` array payloads. Native form controls inside each row remain the single source of truth for form submission — zero hidden inputs, zero JS data mirrors, and zero sibling component coupling.

---

## 1. Core Behavior & Responsibility

- **Template-driven row cloning:** Clones authored `<template>` markup (scoped local template first, then global `[data-ashlar-template="<name>"]`, or an anonymous local `<template>` when bare). Zero JS DOM construction and zero hardcoded display strings.
- **Monotonic & sequential indexing:** Replaces `{index}` (0-based) and `{index1}` (1-based) in attributes and text nodes. Monotonic by default (safe for backend IDs and server-rendered rows via automatic max-index detection); opt-in sequential renumbering on remove or `ashlar-sortable:reordered` via `data-ashlar-repeater-reindex`.
- **Declarative bounds (`min` / `max`):** Auto-seeds `min` rows on mount when the list starts empty, disables `[data-ashlar-repeater-remove]` when `count <= min`, and disables internal/external add triggers when `count >= max`.
- **Edit/Create hydration (`ashlar-fill`):** Automatically listens for `ashlar-fill` on the repeater and its enclosing `<form>`: populates rows from `record[templateName]` (supports both primitive arrays like `["Red", "Blue"]` and object arrays like `[{ label: "Red", weight: 12 }]`, or JSON strings thereof), and resets cleanly to `min` empty rows on `null`.
- **Accessible focus management:** Clicking add moves focus to the first focusable control in the new row; clicking remove moves focus to a neighboring row (or the add trigger) so keyboard users never lose focus to `<body>`.

The JavaScript source follows the Two-Tier Archetype: pure algorithms live in [repeater-model.js](../../components/repeater/src/repeater-model.js), while the DOM shell lives in [repeater.js](../../components/repeater/src/repeater.js).

> [!IMPORTANT]
> **Orthogonality Doctrine (What the component does NOT do):**
> - **Does NOT manage translations directly:** Compose [`translations`](./translations.md) on the enclosing `<form>` and place `[data-ashlar-translatable]` inside the row `<template>` — `translations` automatically syncs active languages onto newly added rows.
> - **Does NOT implement drag-and-drop:** Add `data-ashlar-sortable` to `[data-ashlar-repeater-list]` and `data-ashlar-sortable-handle` inside the template row to compose [`sortable`](./sortable.md).
> - **Does NOT perform validation or AJAX:** Native HTML5 constraints work with [`validate`](./validate.md), and standard form submission works with [`form`](./form.md) / [`ajax`](./ajax.md).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Single-Field Repeater with `min="1"`)

```html
<div data-ashlar-repeater="options" data-ashlar-repeater-min="1" data-ashlar-repeater-max="20">
	<ul data-ashlar-repeater-list></ul>

	<button type="button" data-ashlar-repeater-add>Add option</button>

	<template data-ashlar-template="options">
		<li data-ashlar-repeater-item>
			<input type="text" name="options[]" required aria-label="Option {index1}">
			<button type="button" data-ashlar-repeater-remove aria-label="Remove option">
				<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
			</button>
		</li>
	</template>
</div>
```

### Variant 1: Translatable & Sortable Option Rows (`translations` + `sortable`)

When `[data-ashlar-translatable]` sits inside `[data-ashlar-repeater-item]`, `repeater`'s theme mixin automatically lays out language inputs side-by-side in flex, and `translations` automatically clones all active languages onto newly appended rows:

```html
<form data-ashlar-form data-ashlar-translations data-ashlar-translations-default="en" data-ashlar-translations-locales='{"en":"English","de":"Deutsch","mk":"Македонски"}'>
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

### Variant 2: Multi-Field Indexed Rows with Sequential Reindexing & External Add Trigger

```html
<header>
	<h3>Sacks</h3>
	<button type="button" data-ashlar-repeater-add-for="sacks-repeater">Add sack</button>
</header>

<div id="sacks-repeater" data-ashlar-repeater="sacks" data-ashlar-repeater-min="1" data-ashlar-repeater-reindex>
	<ul data-ashlar-repeater-list data-ashlar-sortable></ul>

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

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-repeater` | Root container | `string` | `""` | Initializes the repeater. Optional value names the `<template data-ashlar-template="...">` and the `ashlar-fill` array key. |
| `data-ashlar-repeater-min` | Root container | `integer` (`>= 0`) | `0` | Minimum number of rows; auto-seeds on init when empty and disables remove buttons at `count <= min`. |
| `data-ashlar-repeater-max` | Root container | `integer` (`>= 1`) | `Infinity` | Maximum number of rows; disables internal/external add triggers once reached. |
| `data-ashlar-repeater-reindex` | Root container | `boolean` | `false` | When enabled, re-numbers `{index}`/`{index1}` attributes sequentially after remove or `ashlar-sortable:reordered`. |
| `data-ashlar-repeater-list` | `<ul>` / `<ol>` / container | marker | — | List container where repeated items live. Falls back to root if omitted. |
| `data-ashlar-repeater-item` | Row element | marker | — | Marks an individual repeated row (applied automatically to cloned rows if omitted). |
| `data-ashlar-repeater-add` | `<button type="button">` | trigger | — | Internal button that appends a new row. |
| `data-ashlar-repeater-add-for` | `<button type="button">` | `string` (ID) | — | External trigger targeting a repeater container by `id`. |
| `data-ashlar-repeater-remove` | `<button type="button">` | trigger | — | Per-row button that removes its owning item. |

### Programmatic JS API

Accessed via `element.ashlarRepeater`:

| Member | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarRepeater.items` | getter | `HTMLElement[]` | Live array of current row elements. |
| `element.ashlarRepeater.count` | getter | `number` | Current number of rows. |
| `element.ashlarRepeater.add` | `(values?, options?)` | `HTMLElement \| null` | Appends a cloned row, optionally populating fields from `values`. |
| `element.ashlarRepeater.remove` | `(itemOrIndex, options?)` | `boolean` | Removes a row by element or 0-based position unless blocked by `min` or prevented. |
| `element.ashlarRepeater.clear` | `(options?)` | `void` | Removes rows down to `min` (or all rows when `{ force: true }`). |
| `element.ashlarRepeater.destroy` | `()` | `void` | Detaches listeners, restores initial `disabled`/`aria-disabled` state on triggers, and deletes `element.ashlarRepeater`. |

> [!NOTE]
> **Row hydration design:** `_populateRow()` intentionally handles repeater rows separately from `core`'s `populateForm(form, data)` because each row is an `<li>`/`<tr>` (not a `<form>` with `.elements`) and must hydrate primitive arrays (`["Red", "Blue"]`) and bracketed leaf keys (`options[0][label]` → `label`). Boolean checkbox coercion reuses `core`'s `coerceBool()`, and display bindings delegate to `fill()`.

### Events API

All emitted events bubble from the repeater root (`{ bubbles: true }`):

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-repeater:request-add` | Listens | No | Requests appending a new row on the repeater root. | `{ values?: Object\|string\|null, focus?: boolean }` |
| `ashlar-repeater:request-remove` | Listens | No | Requests removing a row by element or 0-based position on the repeater root. | `{ item?: HTMLElement, index?: number, focusNeighbor?: boolean }` |
| `ashlar-fill` | Listens | No | Hydrates rows from `detail[templateName]` (array or JSON array string), or clears and re-seeds `min` rows when `detail` is `null`. | `Object \| null` |
| `ashlar-repeater:before-add` | Emits | Yes | Fires before a row is cloned and appended. `preventDefault()` aborts the addition. | `{ target: HTMLElement, index: number, count: number }` |
| `ashlar-repeater:added` | Emits | No | Fires after a row is appended. Controls are synced, except during an `ashlar-fill`, which syncs them once after the last row. | `{ target: HTMLElement, item: HTMLElement, index: number, count: number }` |
| `ashlar-repeater:before-remove` | Emits | Yes | Fires before a row is removed. `preventDefault()` aborts the removal. | `{ target: HTMLElement, item: HTMLElement, index: number, count: number }` |
| `ashlar-repeater:removed` | Emits | No | Fires after a row is removed and controls are synced. | `{ target: HTMLElement, item: HTMLElement, index: number, count: number }` |
| `ashlar-repeater:reindexed` | Emits | No | Fires after sequential reindexing completes (only when `data-ashlar-repeater-reindex` is active). | `{ target: HTMLElement, count: number }` |
| `ashlar-repeater:max-reached` | Emits | No | Fires when an add attempt is blocked by `data-ashlar-repeater-max`. | `{ target: HTMLElement, max: number, count: number }` |
| `ashlar-repeater:min-reached` | Emits | No | Fires when a remove attempt is blocked by `data-ashlar-repeater-min`. | `{ target: HTMLElement, min: number, count: number }` |

---

## 4. CSS Styling & Behavioral Concept

- **Functional CSS ([repeater.scss](../../components/repeater/repeater.scss)):** Strips list bullets/margins on `[data-ashlar-repeater-list]`, applies flex row alignment on `[data-ashlar-repeater-item]`, and disables pointer events on `:disabled` triggers.
- **Theme Mixin ([_repeater.scss](../../theme/config/mixins/_repeater.scss) & [_repeater.scss](../../theme/components/_repeater.scss)):**
  - Vertical stack with `var(--size-sm)` gap between rows and add trigger.
  - Direct controls and `.form-element` children expand equally (`flex: 1 1 0; min-width: 0;`), while remove buttons and `[data-ashlar-sortable-handle]` stay fixed-width (`flex-shrink: 0`).
  - **Side-by-side translations:** `[data-ashlar-translatable]` inside `[data-ashlar-repeater-item]` switches to horizontal wrapping flex (`flex-wrap: wrap; gap: var(--size-sm)`) and resets `margin-block-start: 0` on sibling `[data-ashlar-translatable-lang]` inputs so added languages appear inline beside the default input.
  - Remove button uses `@include btn-ghost` aligned to input height with `hsl(var(--color-error))` hover feedback.
- **Dev Diagnostics ([ashlar-repeater-dev.scss](../../components/repeater/repeater-dev.scss)):** Under `[data-ashlar-debug]`, flags orphaned sub-elements, buttons inside `<form>` missing `type="button"`, and bare repeaters without a local `<template>`.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard Mechanics

- **Explicit `type="button"`:** Always set `type="button"` on `[data-ashlar-repeater-add]`, `[data-ashlar-repeater-add-for]`, and `[data-ashlar-repeater-remove]` so pressing Enter in a form does not trigger accidental removal or form submission.
- **Accessible remove buttons:** Icon-only remove triggers MUST include a clear `aria-label` (e.g. `aria-label="Remove option"`).
- **Focus continuity:** User clicks on Add focus the first enabled control in the new row; user clicks on Remove move focus to a remaining row (or the Add trigger) instead of dropping focus to `<body>`.
- **Unique IDs:** If your `<template>` contains `<label for="...">` + `<input id="...">`, include `{index}` in both (`id="opt-{index}"` and `for="opt-{index}"`). Any static duplicate `id` on cloned rows is stripped automatically.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Omitting `type="button"` inside `<form>`:** Native `<button>` defaults to `type="submit"`, causing Add/Remove clicks or Enter key presses to submit the form prematurely.
> 2. **Using `data-ashlar-repeater-reindex` with server-persisted keyed translations:** Monotonic indices (the default) prevent backend key collisions when deleting middle rows; enable `data-ashlar-repeater-reindex` only when sequential `0..n-1` indices are explicitly required.
> 3. **Nesting `<form>` inside a repeater row:** Never nest `<form>` inside `<form>`. Repeated rows belong inside a single parent `<form>`.

---

## 6. Sequence & Lifecycle Flow

```mermaid
sequenceDiagram
	autonumber
	actor User
	participant Trigger as Add / Remove Button
	participant Comp as repeater Engine
	participant List as [data-ashlar-repeater-list]

	Comp->>Comp: Mount: detect SSR max index, seed min rows, sync triggers
	User->>Trigger: Click [data-ashlar-repeater-add]
	Trigger->>Comp: add(null, { focus: true })
	Comp->>Comp: Check max bound & emit ashlar-repeater:before-add (cancelable)
	alt Allowed
		Comp->>Comp: Clone <template>, replace {index}/{index1}
		Comp->>List: appendChild(row)
		Comp->>Comp: Sync disabled state on Add/Remove triggers & focus first input
		Comp->>Comp: Emit ashlar-repeater:added
	end

	User->>Trigger: Click [data-ashlar-repeater-remove]
	Trigger->>Comp: remove(row, { focusNeighbor: true })
	Comp->>Comp: Check min bound & emit ashlar-repeater:before-remove (cancelable)
	alt Allowed
		Comp->>List: removeChild(row)
		Comp->>Comp: Reindex (if enabled), sync triggers & restore focus
		Comp->>Comp: Emit ashlar-repeater:removed
	end
```

---

## 7. Related Components & Coordinators

- [`translations`](./translations.md) — Automatically clones active language inputs into dynamically added repeater rows containing `[data-ashlar-translatable]`.
- [`sortable`](./sortable.md) — Adds drag-and-drop row reordering directly onto `[data-ashlar-repeater-list]`.
- [`ashlar-fill`](./fill.md) — Hydrates repeater rows from record arrays on Edit modal open and resets to `min` rows on `null`.
- [`form`](./form.md) — Submits all repeated row controls natively alongside standard form fields.
- [`validate`](./validate.md) — Validates required/constrained controls inside cloned repeater rows.
