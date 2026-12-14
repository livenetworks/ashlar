---
title: Date
summary: Locale-aware date formatting for display elements and date inputs with manual typing support and native picker integration.
since: 3.0
category: UI Components
order: 60
---

# Date

> Add `data-ashlar-date` to an `<input type="date">` for a localized text input paired with the browser's native calendar picker, or add it to `<time datetime="...">`, `<td>`, or `<span>` to format displayed dates for the active locale.

## When to use it

- Date inputs where users expect localized display (`25.07.2026` or `Jul 25, 2026`) while your form still submits clean ISO `YYYY-MM-DD`.
- Semantic `<time datetime="...">` elements and table cells that should re-format automatically when the page language changes.
- For relative timestamps ("5 minutes ago") or Unix epoch formatting, use [Time](./time.md).

## Quick start

On a form field:

```html
<div class="form-element">
	<label for="birthday">Birthday</label>
	<input type="date" id="birthday" name="birthday" data-ashlar-date="medium">
</div>
```

On a display element:

```html
<time datetime="2026-07-25" data-ashlar-date="long">2026-07-25</time>
```

## How it works

`date` behaves in two modes depending on the host element:

- **Input mode (`<input>`):** Wraps the input in `<span data-ashlar-date-field>`, switches the visible input to `type="text"`, moves the `name` attribute onto a sibling `<input type="hidden">` carrying the canonical `YYYY-MM-DD` value, inserts a hidden `<input type="date">` picker, and appends a calendar `<button type="button">`. Clicking the button opens the browser's native picker via `showPicker()`. Typing a date manually (`dd.MM.yyyy`, `MM/dd/yyyy`, or `YYYY-MM-DD`, including 2-digit years) parses on `blur`, updates the hidden ISO field, and formats the visible text. Setting `.value` programmatically on either the visible or hidden input stays synced via `interceptValueProperty`.
- **Text mode (`<time>`, `<td>`, `<span>`, etc.):** Reads the date from `datetime` (on `<time>`), `data-ashlar-value`, `data-ashlar-date` (when not a format keyword), or inner text, formats `textContent` using `Intl.DateTimeFormat` (`short`, `medium`, `long`, optionally with ` datetime`) or custom tokens (`yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`, `dd`, `d`, `HH`, `mm`), and re-formats whenever `datetime`, `data-ashlar-value`, `lang`, or `data-ashlar-date-format` changes.

## Examples

### Custom format pattern and accessible button label

```html
<div class="form-element">
	<label for="due">Due date</label>
	<input
		type="date"
		id="due"
		name="due_date"
		data-ashlar-date="dd.MM.yyyy"
		data-ashlar-date-label="Choose due date">
</div>
```

### Inline fallback month names for a locale

Register custom month names via a hidden `[data-ashlar-date-dict]` list when a browser lacks full `Intl` data for a language:

```html
<div class="form-element" lang="mk">
	<ul hidden data-ashlar-date-dict="mk">
		<li data-ashlar-date-dict-key="months-long">јануари, февруари, март, април, мај, јуни, јули, август, септември, октомври, ноември, декември</li>
		<li data-ashlar-date-dict-key="months-short">јан, фев, мар, апр, мај, јун, јул, авг, септ, окт, ноем, дек</li>
	</ul>
	<label for="mk-date">Датум</label>
	<input type="date" id="mk-date" name="mk_date" value="2026-04-19" data-ashlar-date="MMMM yyyy">
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-date` | `<input>`, `<time>`, `<td>`, `<span>` | `short` \| `medium` \| `long` \| `* datetime` \| custom token pattern (author) | `medium` | Enables formatting and chooses the preset or pattern (or carries a raw date on text nodes when not a keyword). |
| `data-ashlar-date-format` | text element | pattern string (author) | — | Format override on text elements (`_formatTextContent`). |
| `data-ashlar-date-locale` | host | BCP 47 tag (author) | closest `[lang]` | Schema-declared locale attribute. |
| `datetime` | `<time>` | ISO date string (author) | — | Machine-readable source date on `<time>` elements. |
| `data-ashlar-value` | non-`<time>` text element | ISO date string (author / runtime) | — | Raw source value; mirrored by runtime on non-`<time>` elements if omitted. |
| `data-ashlar-date-label` | `<input>` | string (author) | `"Open date picker"` | Accessible `aria-label` for the calendar button (and `"Date picker"` for the hidden picker). |
| `data-ashlar-fill-as` | `<input>` | field key (author / runtime) | — | Copied to the hidden input so [Fill](./fill.md) targets the submitted field. |
| `data-ashlar-date-dict` | `<ul>` | BCP 47 language code (author) | — | Marks a hidden dictionary list in the input's parent container. |
| `data-ashlar-date-dict-key` | `<li>` | `months-long` \| `months-short` (author) | — | Comma-separated fallback month names inside `data-ashlar-date-dict`. |
| `data-ashlar-date-field` | generated `<span>` | presence (runtime) | — | Wrapper inserted around enhanced `<input>` controls. |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-date:change` | emits | no | `{ value, formatted, date }` | When an input's date is updated or cleared (`value` is ISO `YYYY-MM-DD` or `""`). Also dispatches native `change`. |

### JavaScript API

Available on the host element as `el.ashlarDate`.

| Member | Description |
|---|---|
| `value` | Getter/setter for the canonical ISO string (`YYYY-MM-DD` or `""`). |
| `date` | Getter/setter for a JavaScript `Date` object (`null` when empty). |
| `formatted` | Read-only getter returning the formatted display string. |
| `destroy()` | Restores the original `<input type="date" name="...">` and removes injected elements and listeners. |

## Accessibility

On `<input>`, the visible text field keeps the original `id` so `<label for="...">` continues to work, the calendar `<button type="button">` carries an `aria-label`, and the hidden native `<input type="date">` is marked `tabindex="-1"` and `aria-hidden="true"`. For read-only dates, prefer `<time datetime="YYYY-MM-DD">` so assistive tools always read the machine timestamp.

## Common mistakes

- Reading `input.name` or expecting the visible `<input>` to submit `"2026-07-25"` → `name` moves to the sibling hidden input on init while the visible field holds the formatted string → let `<form>` serialize the hidden input or read `el.ashlarDate.value`.
- Using `data-ashlar-date="full"` or `"iso"` → not supported by the runtime formatter (`short`, `medium`, `long`, with optional ` datetime`, or token patterns like `dd.MM.yyyy`) → pass a supported keyword or token pattern.

## Related

- [Time](./time.md) — Unix timestamp and auto-updating relative times.
- [Number](./number.md) — locale-aware numeric inputs and displays.
- [Fill](./fill.md) — populates forms and `<time>` displays from record data.
