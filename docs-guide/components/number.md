---
title: Number
summary: Formats numbers on form inputs and display text elements according to the active locale while keeping raw numeric values clean for submission and scripting.
since: 3.0
category: UI Components
order: 62
---

# Number

> Put `data-ashlar-number` on an `<input>` to display locale-formatted numbers with live cursor preservation while submitting a clean numeric hidden field—or put it on `<data>`, `<span>`, or `<td>` elements to format static or live numbers in place.

## When to use it

- Currency, quantity, tax rate, or budget inputs where users type decimals and thousand separators in their active locale (`1,234.56` vs `1.234,56`) while the backend needs plain numeric strings (`1234.56`).
- Formatting KPI numbers, table cells, or `<data>` elements according to the document's `lang` attribute.
- Use plain `<input type="number">` without `data-ashlar-number` if native browser steppers and raw ungrouped text are preferred.

## Quick start

Input mode swaps the visible input to `text` (`inputmode="decimal"`) and manages a sibling hidden field holding the raw value:

```html
<div class="form-element">
	<label for="budget">Budget</label>
	<input id="budget" type="number" name="budget" data-ashlar-number data-ashlar-number-decimals="2" value="1500.5">
</div>

<p>Approved total: <data data-ashlar-number data-ashlar-number-decimals="2" value="1500.5">1500.5</data></p>
```

## How it works

`number` operates in two modes depending on the host element tag:

1. **Input mode (`<input data-ashlar-number>`):** Converts the visible input to `type="text"` with `inputmode="decimal"`, removes `name` from it, and inserts an `<input type="hidden" name="...">` immediately after it (copying `data-ashlar-fill-as` if present). As the user types, `number` parses locale group/decimal separators, truncates decimals past `data-ashlar-number-decimals`, clamps values exceeding `data-ashlar-number-max`, preserves cursor digit offset via `calculateCursorPosition`, updates the hidden input with the raw numeric value, and emits `ashlar-number:input`. Setting `.value` programmatically on either input syncs both inputs automatically. Backspace over a grouping separator deletes the preceding digit cleanly, and pasting formatted strings parses numbers via the current locale.
2. **Text mode (any non-`<input>` element such as `<data>`, `<span>`, `<td>`):** Reads the raw number from `data-ashlar-value`, `<data value="...">`, a numeric value on `data-ashlar-number="..."`, or `textContent`, stores the clean number in `data-ashlar-value`, and formats `textContent` via `Intl.NumberFormat`. It pauses re-formatting during [`count`](./count.md) animations (`ashlar-count:start` / `ashlar-count:done`) and updates automatically whenever the enclosing `lang` changes.

> [!NOTE]
> `data-ashlar-number-min` is declared in the attribute schema for validation/metadata consistency, while typing in `number.js` currently clamps only `data-ashlar-number-max`. Pair with [`validate`](./validate.md) (`min` attribute) to enforce lower bounds on submission.

## Examples

### Currency input inside a validated form

Keep validation attributes (`required`, `min`) on the visible input; [`form`](./form.md) reads the clean unformatted value from the sibling hidden input:

```html
<form data-ashlar-form data-ashlar-validate>
	<div class="form-element">
		<label for="invoice-total">Invoice total</label>
		<input
			id="invoice-total"
			type="number"
			name="total"
			required
			min="1"
			data-ashlar-number
			data-ashlar-number-decimals="2"
			data-ashlar-number-max="1000000">
	</div>
	<div class="form-actions">
		<button type="submit" class="btn">Save invoice</button>
	</div>
</form>
```

### Formatted table cells that respond to `<html lang>`

Use `<data>` or `<td>` with `data-ashlar-number` so numbers stay machine-readable while matching the active locale:

```html
<table>
	<tbody>
		<tr>
			<td>Annual revenue</td>
			<td class="tabular-nums" data-ashlar-number data-ashlar-number-decimals="2" data-ashlar-value="482910.75">482910.75</td>
		</tr>
	</tbody>
</table>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-number` *(author)* | `<input>` or text element (`<data>`, `<span>`, `<td>`) | Presence or numeric string | — | Enables localized formatting; on non-`<input>` elements, a numeric attribute value can supply the initial number. |
| `data-ashlar-value` *(author & runtime, observable)* | Text element or input | Float number | — | Stores or updates the unformatted numeric value on text elements. |
| `data-ashlar-number-decimals` *(author, observable)* | Host element | Integer (`0`–`20`) | `0` | Decimal precision for formatting and input truncation (`0` strips decimals while typing). |
| `data-ashlar-number-min` *(author, observable)* | Host `<input>` | Float number | — | Declared minimum bound in metadata/schema (not clamped automatically while typing; pair with native `min` + `validate`). |
| `data-ashlar-number-max` *(author, observable)* | Host `<input>` | Float number | — | Maximum allowed number; typing above this value clamps immediately to `max`. |
| `data-ashlar-fill-as` *(author)* | Host `<input>` | Field path string | — | Copied to the generated `<input type="hidden">` so `fill()` populates the numeric backend value cleanly. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-number:input` | No | `{ value, formatted }` | When typing or updating `.value` on an `<input data-ashlar-number>` (`value` is `Number` or `NaN`). |
| `ashlar-count:start` | *(listens)* | `—` | Suppresses text re-formatting while a [`count`](./count.md) animation runs on the same element. |
| `ashlar-count:done` | *(listens)* | `—` | Re-formats final text value when [`count`](./count.md) finishes. |

### JavaScript API

Instance attached at `el.ashlarNumber`.

| Member | Description |
|---|---|
| `value` | Live `Number` getter/setter (`NaN` on empty input, `null` on unset text elements). Assigning updates both the raw/hidden value and formatted display. |
| `formatted` | Read-only string getter returning the visible formatted text/value. |
| `isTextElement` | Boolean (`true` when attached to non-`<input>` display elements). |
| `destroy()` | Restores `name` and `type="number"`, deletes the generated hidden input, removes listeners, and clears `el.ashlarNumber`. |

## Accessibility

- Visible inputs keep their original `id` so `<label for="...">` continues associating cleanly, while `inputmode="decimal"` opens a decimal keypad on touch devices.
- The generated `<input type="hidden">` stays outside focus order and screen-reader trees.
- Prefer `.tabular-nums` in tables or counters so formatted figures align vertically.

## Common mistakes

- Reading `document.getElementById('amount').name` in scripts → `name` was moved onto the sibling `<input type="hidden">` → read form data via `FormData` / `ashlar-form` or access `el.ashlarNumber.value`.
- Setting `el.ashlarNumber.value = "1.500,50"` using a locale-formatted string → `parseFloat("1.500,50")` returns `1.5` → always pass a JavaScript number or standard dot-decimal string (`1500.5`).
- Expecting `data-ashlar-number-min="10"` to prevent typing `"1"` → typing single-digit prefixes before finishing `"10"` cannot be blocked without breaking multi-digit entry, so min clamping is left to `validate`.

## Related

- [Count](./count.md) — animated numeric counters that cooperate with `number`.
- [Validate](./validate.md) — validates `required`, `min`, and `max` on submission.
- [Date](./date.md) and [Time](./time.md) — sibling locale formatters.
