---
title: Picklist
summary: Dual-list selector where checking an item moves it between the available pool and selected list, keeping native checkboxes as the single source of truth.
since: 3.0
category: UI Components
order: 36
---

# Picklist

> Put `data-ashlar-picklist` around two `<ul data-ashlar-picklist-list="available">` and `<ul data-ashlar-picklist-list="selected">` lists of checkbox items—checking or unchecking any item moves its `<li>` cleanly between columns while submitting selected checkboxes natively with the form.

## When to use it

- Picking a subset of options (roles, countries, permissions, assignees) from a larger pool where seeing selected items in a dedicated column helps review before saving.
- Forms needing optional selection caps (`data-ashlar-picklist-max`) and native `reset` restoration without maintaining hidden `<input>` arrays.
- Use a plain checkbox list when a single column suffices, or [`dropdown`](./dropdown.md) / [`options`](./options.md) when choosing a single value.

## Quick start

Render every candidate checkbox inside `available` (mark pre-selected choices `checked` so they move to `selected` on mount):

```html
<form data-ashlar-form>
	<section data-ashlar-picklist>
		<div>
			<h3 id="countries-available">Available</h3>
			<ul data-ashlar-picklist-list="available" aria-labelledby="countries-available">
				<li><label><input type="checkbox" name="countries[]" value="de"> Germany</label></li>
				<li><label><input type="checkbox" name="countries[]" value="nl" checked> Netherlands</label></li>
				<li><label><input type="checkbox" name="countries[]" value="mk"> North Macedonia</label></li>
			</ul>
		</div>

		<div>
			<h3 id="countries-selected">Selected</h3>
			<ul data-ashlar-picklist-list="selected" aria-labelledby="countries-selected"></ul>
		</div>
	</section>
	<div class="form-actions">
		<button type="submit" class="btn">Save</button>
	</div>
</form>
```

## How it works

The native checkbox `checked` property and list membership are the same source of truth—`picklist` never injects hidden inputs or mirrors arrays. On initialization, `picklist` snapshots all items in authored order and calls `sync()`, appending every checked `<li>` into `[data-ashlar-picklist-list="selected"]` and keeping unchecked items in `available` (enforcing `data-ashlar-picklist-max` if pre-checked items exceed the cap).

When a user toggles a checkbox inside either list:
1. If `data-ashlar-picklist="disabled"`, the checkbox immediately reverts and nothing moves.
2. If moving into `selected` would exceed `data-ashlar-picklist-max`, `picklist` reverts the checkbox and dispatches `ashlar-picklist:max-reached`.
3. Otherwise, it emits cancelable `ashlar-picklist:before-move`. Unless canceled, it reparents the `<li>` via `appendChild`, restores focus onto the checkbox if it was actively focused (preventing Chromium's focus loss on DOM move), and emits `ashlar-picklist:move`.

Foreign attributes on moved `<li>` items—such as hiding attributes from [`search`](./search.md)—remain untouched, and parent `<form>` `reset` events trigger a deferred `sync()` to rebuild both lists from `defaultChecked` values.

## Examples

### Selection cap and Search composition

Set `data-ashlar-picklist-max="3"` and pair each column with a `<search>` landmark targeting that list's `id`:

```html
<section data-ashlar-picklist data-ashlar-picklist-max="3">
	<section>
		<h3 id="pool-h">Available</h3>
		<search aria-label="Filter available roles">
			<input type="search" data-ashlar-search-for="pool" placeholder="Filter roles…">
			<button type="button" class="btn btn-sm btn-ghost" data-ashlar-search-clear>Clear</button>
		</search>
		<ul id="pool" data-ashlar-picklist-list="available" data-ashlar-search aria-labelledby="pool-h">
			<li><label><input type="checkbox" name="roles[]" value="admin"> Admin</label></li>
			<li><label><input type="checkbox" name="roles[]" value="editor"> Editor</label></li>
			<li><label><input type="checkbox" name="roles[]" value="viewer"> Viewer</label></li>
			<li><label><input type="checkbox" name="roles[]" value="billing"> Billing</label></li>
		</ul>
	</section>

	<section>
		<h3 id="picked-h">Selected</h3>
		<ul id="picked" data-ashlar-picklist-list="selected" aria-labelledby="picked-h"></ul>
	</section>
</section>
```

### Handling selection limit reached

Notify the user with a toast or helper message when `data-ashlar-picklist-max` blocks a selection:

```html
<script>
	document.addEventListener('ashlar-picklist:max-reached', (e) => {
		console.log(`Maximum ${e.detail.max} items allowed (${e.detail.count} selected).`);
	});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-picklist` *(author & runtime, observable)* | Root container | `"enabled"` \| `"disabled"` \| `""` | `"enabled"` (`""`) | Initializes the dual list; `"disabled"` blocks checkbox moves. *(Note: `enable()` sets `""` and runtime treats any value other than `"disabled"` as enabled.)* |
| `data-ashlar-picklist-list` *(author)* | Child `<ul>` or `<ol>` (both required) | `"available"` \| `"selected"` | — | Identifies the available pool and selected target lists. |
| `data-ashlar-picklist-max` *(author, observable)* | Root container | Positive integer (`>= 1`) | Unlimited (`null`) | Caps how many items can exist in `selected`. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-picklist:before-move` | Yes | `{ item, from, to, checkbox }` | Before reparenting an `<li>` between lists; canceling reverts the checkbox. |
| `ashlar-picklist:move` | No | `{ item, from, to, checkbox }` | After moving the `<li>` into `to`. |
| `ashlar-picklist:max-reached` | No | `{ max, item, checkbox, count }` | When checking an item exceeds `data-ashlar-picklist-max`. |
| `ashlar-picklist:enabled` | No | `{ target }` | When `data-ashlar-picklist` changes from `"disabled"` to an enabled state. |
| `ashlar-picklist:disabled` | No | `{ target }` | When `data-ashlar-picklist` changes to `"disabled"`. |

### JavaScript API

Instance attached at `el.ashlarPicklist`.

| Member | Description |
|---|---|
| `isEnabled` | Boolean indicating whether moves are currently permitted. |
| `max` | Active maximum cap (`Number` or `null` when unlimited). |
| `available`, `selected` | References to the `[data-ashlar-picklist-list="available"]` and `"selected"` list elements. |
| `enable()` / `disable()` | Sets `data-ashlar-picklist` to `""` or `"disabled"`. |
| `sync()` | Re-scans items in authored order and moves checked/unchecked `<li>` nodes into their proper lists. |
| `destroy()` | Removes change and form-reset listeners and deletes `el.ashlarPicklist`. |

## Accessibility

- Built from real `<label>` + `<input type="checkbox">` controls inside labeled lists (`aria-labelledby`), so keyboard `Space` selection and screen-reader checked states work natively.
- Moving the focused `<li>` across lists preserves keyboard focus on the toggled checkbox instead of dropping focus onto `document.body`.
- Never replace checkboxes with custom clickable `<div>` elements or `<select multiple>`.

## Common mistakes

- Omitting either `[data-ashlar-picklist-list="available"]` or `[data-ashlar-picklist-list="selected"]` → `picklist` logs a warning and skips wiring listeners → always include both containers even when `selected` starts empty.
- Putting search `<input>` inside the same root expecting `picklist` to break → `picklist` ignores change events that do not belong to checkboxes inside an `<li>` directly inside `available` or `selected`.

## Related

- [Search](./search.md) — pair with `<search>` landmarks to filter long `available` or `selected` lists.
- [Form](./form.md) — collects checked values automatically on submit.
- [Sortable](./sortable.md) — drag-and-drop ordering inside a list.
