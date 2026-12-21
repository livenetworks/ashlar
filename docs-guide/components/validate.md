---
title: Validate
summary: Inline form field validation using native HTML5 constraints, per-field error elements, custom server errors, and submit blocking.
since: 3.0
category: UI Components
order: 31
---

# Validate

> Inline constraint validation for individual form controls, keeping error state in native validity and custom error sets rather than external state objects.

Validate suppresses the browser's built-in validation bubbles by adding `novalidate` to the parent `<form>` while at least one validated control belongs to it (removing it when the last control leaves, only if `validate` added it), reveals matching `[data-ashlar-validate-error]` messages next to each control, updates `aria-invalid`, and prevents form submission in capture phase until every validated field passes.

## When to use it

- Any form (`<form>`) that needs accessible inline validation messages instead of native browser tooltips.
- Displaying field-level server validation failures (such as `422` API errors) alongside client-side rules via `ashlar-validate:set-custom`.
- Multi-form pages where each `<form>` validates independently without global state.

**Do not use it** on orphaned inputs outside a `<form>`, or without placing matching `[data-ashlar-validate-error]` elements inside a `[data-ashlar-validate-errors]` container.

## Quick start

```html
<form>
	<div class="form-element">
		<label for="account-email">Email</label>
		<input
			id="account-email"
			name="email"
			type="email"
			required
			minlength="5"
			data-ashlar-validate
		>
		<div data-ashlar-validate-errors>
			<p class="error hidden" data-ashlar-validate-error="valueMissing">
				Email is required.
			</p>
			<p class="error hidden" data-ashlar-validate-error="typeMismatch">
				Enter a valid email address.
			</p>
			<p class="error hidden" data-ashlar-validate-error="tooShort">
				Email must be at least 5 characters.
			</p>
		</div>
	</div>

	<div class="form-actions">
		<button type="submit" class="btn">Save</button>
	</div>
</form>
```

When a user leaves an invalid field or submits the form, the matching message removes `.hidden`, the input receives `.ashlar-validate-invalid` and `aria-invalid="true"`, and submit is canceled with focus moved to the first invalid control.

## How it works

1. On mount, each `[data-ashlar-validate]` control reconciles `novalidate` on its owning `<form>` directly from live `form.elements` without ref-counting (a module-scoped `WeakSet` tracks only injected `novalidate` attributes, removing `novalidate` when the last validated control leaves and preserving author-authored `novalidate`). Shared observers for `<form>` lifecycle and `id` changes keep `novalidate` synchronized even when external `form="id"` fields mount before their target form, a form's `id` changes, or a form is replaced. Zero listeners are attached to `<form>` elements: three shared `document` listeners handle `submit` (capture), `ashlar-validate:request-validate` (bubble), and `reset` (bubble) across all forms.
2. Empty untouched fields are not marked invalid on page load. If a field already has an initial value or checked state at mount, `validate` evaluates it immediately.
3. Thereafter, text inputs validate on `input`; `<select>`, checkboxes, and radio buttons validate on `change`.
4. To locate messages, `validate` climbs to the nearest ancestor matching `:has(> [data-ashlar-validate-errors])` and checks every child `[data-ashlar-validate-error="<key>"]` element.
5. Error keys map directly from HTML5 `ValidityState` properties (`valueMissing`, `typeMismatch`, `tooShort`, `tooLong`, `patternMismatch`, `rangeUnderflow`, `rangeOverflow`) plus any custom error keys added by events.
6. On form submission, the shared capture-phase `document` submit listener walks `form.elements`, silently hydrates any unmounted `[data-ashlar-validate]` controls on demand (so synchronous submission before `MutationObserver` runs can never bypass validation), and skips forms with no validated controls. It then dispatches `ashlar-validate:request-validate` with `{ invalidFields: [] }` on the `<form>` so external listeners in any phase can call `set-custom` / `clear-custom` or push live elements into `invalidFields`. After all listeners run, it evaluates every validated control in `form.elements` once (hydrating any controls inserted during `request-validate`), keeps live unique entries, and if any are invalid cancels submission, sorts `invalidFields` in document order (`compareDocumentOrder`), and focuses the first invalid control. Direct `request-validate` dispatches outside submit are answered immediately by the shared `document` listener.

## Examples

### Showing and clearing server validation errors

After an AJAX form submission fails with field-level backend errors (for instance `email` already taken), dispatch `ashlar-validate:set-custom` on the input and clear it when the user edits the field:

```html
<div class="form-element">
	<label for="signup-email">Email</label>
	<input id="signup-email" name="email" type="email" required data-ashlar-validate>
	<div data-ashlar-validate-errors>
		<p class="error hidden" data-ashlar-validate-error="valueMissing">Email is required.</p>
		<p class="error hidden" data-ashlar-validate-error="typeMismatch">Invalid email format.</p>
		<p class="error hidden" data-ashlar-validate-error="taken">This email is already registered.</p>
	</div>
</div>
```

```js
const emailInput = document.getElementById('signup-email');

// Show server error
emailInput.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', {
	bubbles: true,
	detail: { error: 'taken' }
}));

// Clear custom error (or omit detail.error to clear all custom errors)
emailInput.dispatchEvent(new CustomEvent('ashlar-validate:clear-custom', {
	bubbles: true,
	detail: { error: 'taken' }
}));
```

### Resetting a form's validation state

Call `reset()` on validated fields (or use [Form](./form.md) reset flows) to strip `.ashlar-validate-valid`, `.ashlar-validate-invalid`, `aria-invalid`, and custom error state, returning every error item to `.hidden`.

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-validate` | `<input>`, `<select>`, `<textarea>` *(author)* | Marker (no value) | — | Opts a form control into inline validation and form submit gating. |
| `data-ashlar-validate-errors` | Error wrapper element *(author)* | Marker (no value) | — | Direct-child container scanned in the nearest ancestor wrapper for error message items. |
| `data-ashlar-validate-error` | Error message element *(author)* | Native `ValidityState` key or custom string | `""` | Error key (`valueMissing`, `typeMismatch`, `tooShort`, `tooLong`, `patternMismatch`, `rangeUnderflow`, `rangeOverflow`, or custom key) that shows this message when active. |
| `data-ashlar-error` | Message container *(author)* | Marker (no value) | — | CSS style hook (`validate.scss`) that collapses empty error slots via `:empty { display: none; }`. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-validate:request-validate` | No *(inbound on `<form>`)* | `{ invalidFields: HTMLElement[] }` | Dispatched on parent `form` at submit to validate every participating control and collect invalid fields. |
| `ashlar-validate:set-custom` | No *(inbound on field)* | `{ error: string }` | Adds a custom error key silently (toggles matching `[data-ashlar-validate-error]`, classes, and `aria-invalid` without emitting `:invalid`). |
| `ashlar-validate:clear-custom` | No *(inbound on field)* | `{ error?: string }` | Removes one custom error key (or all if omitted) and re-validates immediately outside an active submit `request-validate` dispatch. |
| `ashlar-validate:valid` | No *(outbound, bubbles)* | `{ target, field, errors: [] }` | Fires after validation when the control passes all native and custom checks. |
| `ashlar-validate:invalid` | No *(outbound, bubbles)* | `{ target, field, errors: string[] }` | Fires after validation fails; `errors` lists the active failure keys. |

### JavaScript API

Exposed on each validated form control via `el.ashlarValidate`:

| Member | Description |
|---|---|
| `isValid` | Read-only boolean reflecting whether all native and custom error checks currently pass. |
| `validate()` | Runs validation, updates `.ashlar-validate-valid` / `.ashlar-validate-invalid`, `aria-invalid`, and error element visibility, emits `:valid` or `:invalid`, and returns `boolean`. |
| `reset()` | Clears custom errors, strips validation classes and `aria-invalid`, and re-hides all `[data-ashlar-validate-error]` elements. |
| `destroy()` | Unbinds control and form listeners and deletes `el.ashlarValidate`. |

## Accessibility

- Setting `novalidate` disables inconsistent native browser popups so screen readers and visual users read the same persistent inline text.
- `aria-invalid` is dynamically toggled between `"true"` and `"false"` during validation, and removed when `reset()` runs.
- Inactive error messages carry `.hidden` so assistive technology does not announce hidden error strings before validation runs.
- When form submission fails, `validate` moves keyboard focus straight to the first invalid control in document order.

## Common mistakes

- **Placing `[data-ashlar-validate-errors]` too far from the input:** `validate` scans `:has(> [data-ashlar-validate-errors])` up the ancestor chain. Keep both the control and its `[data-ashlar-validate-errors]` sibling container inside a shared `.form-element` wrapper.
- **Using HTML attribute names instead of `ValidityState` keys:** Write `data-ashlar-validate-error="valueMissing"` for `required`, `tooShort` for `minlength`, and `rangeUnderflow` / `rangeOverflow` for `min` / `max`.
- **Adding a custom error without markup:** Calling `ashlar-validate:set-custom` marks the field invalid even if no `[data-ashlar-validate-error="<key>"]` element exists, leaving the user with no visible explanation unless the message element is authored in HTML.

## Related

- [Form](./form.md)
- [Autosave](./autosave.md)
- [UI Coordinator](./ui-coordinator.md)
