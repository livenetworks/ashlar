# Forms, Validation, Inputs & Interaction Safety Reference

> **Verified against:** `components/form/src/form.js`, `components/validate/src/validate.js`, `components/core/form.js`, `components/core/date.js`, `components/core/number.js`, and `components/confirm/README.md` (`v3.2.2`).

---

## 1. Transport-Agnostic Form Architecture

`form` **never submits HTTP requests**. It owns population, reset, and RESTful method spoofing; submission transport is owned separately by native HTML, `ajax` (`data-ashlar-ajax`), or `data-coordinator` (`data-ashlar-data-coordinator-scope`).

```html
<form id="user-form"
      action="/api/users"
      method="POST"
      data-ashlar-form
      data-ashlar-form-action-edit="/api/users/:id"
      data-ashlar-form-action-method="PUT"
      data-ashlar-data-coordinator-scope="users">
	<div class="form-element">
		<label for="user-email">Email</label>
		<input id="user-email" name="email" type="email" required data-ashlar-validate>
		<ul data-ashlar-validate-errors>
			<li class="hidden" data-ashlar-validate-error="valueMissing">Email is required</li>
			<li class="hidden" data-ashlar-validate-error="typeMismatch">Enter a valid email</li>
		</ul>
	</div>
	<button type="submit">Save</button>
</form>
```

---

## 2. `form` Component & Core Form Helpers

### `components/form/src/form.js`

- **Listens to `ashlar-fill` (with strict target guard `if (e.target !== self.dom) return;`):**
  - Truthy `e.detail` record → captures initial hidden values (`data-ashlar-initial-value` excluding `_method`), populates controls via `populateForm`, dispatches synthetic `change` (`SELECT`, `checkbox`, `radio`) or `input` (text/other) so `validate` and `slug` react, and updates `action` + hidden `_method` input when `data-ashlar-form-action-edit` is set (replacing `:id` via `encodeURIComponent(id)`).
  - `null` `e.detail` → triggers native `form.reset()` and restores captured hidden values (`reset` event restores base `action` and clears `_method`).
- **Attributes:** `data-ashlar-form` (`marker`), `data-ashlar-form-action-edit` (`string`), `data-ashlar-form-action-method` (`'PUT' | 'POST' | 'PATCH'`, fallback `'PUT'`).

### `populateForm`, `serializeForm` & `resolveFormMethod` (`components/core/form.js`)

- **Key decoupling (`data-ashlar-fill-as`):** `populateForm` checks `el.getAttribute('data-ashlar-fill-as') || el.name`, allowing read keys to differ from submit `name` keys.
- **Typed serialization (`serializeForm(form, { typed: true, exclude })`):**
  - Single checkbox (count === 1) → `boolean` (`el.checked`).
  - Checkbox group (count > 1) → `string[]` of checked values.
  - `select-multiple` → `string[]`.
  - `number` / `range` → `Number` or `null` when empty/`NaN`.
  - **`input[type="hidden"]` is never coerced** (preserves wire format).
  - File, submit, button, and disabled inputs are skipped.
- **`coerceBool(value)`:** Treats `'false'`, `'0'`, `''`, `'off'`, and `'no'` (case-insensitive, trimmed) as `false`.
- **`resolveFormMethod(form)`:** Prefers non-empty `input[name="_method"]` over `form.method`, uppercased.

---

## 3. `validate` Component (`components/validate/src/validate.js`)

- Wraps native browser Constraint Validation (`dom.validity`), automatically adding `novalidate` to `dom.form`.
- **Single form submit gate (`form._ashlarValidateGateBound`):** Dispatches `ashlar-validate:request-validate` with `{ invalidFields: [] }`. On invalid fields, calls `e.preventDefault()`, sorts invalid inputs in document order (`compareDocumentPosition`), and focuses the first one.
- **Listener order matters:** `components/index.js` imports `validate` before `ajax` so `ajax` sees `e.defaultPrevented` and skips invalid submissions.
- **Error display:** Caches `<ul data-ashlar-validate-errors>` items matching `[data-ashlar-validate-error="<key>"]` inside the closest `:has(> [data-ashlar-validate-errors])` ancestor, toggling `.hidden`, `aria-invalid`, and `.ashlar-validate-valid` / `.ashlar-validate-invalid`.
- **Server `422` field error injection:** Dispatch `ashlar-validate:set-custom` (`{ error: 'server-key' }`) on the input; clear with `ashlar-validate:clear-custom` (`{ error: 'server-key' }` or empty detail to clear all custom errors).
- **Read-only query:** `input.ashlarValidate.isValid`.
- **Note:** Client validation is UX convenience only; server validation remains authoritative.

---

## 4. Specialized Form & Formatting Components

| Component | Key Mechanism & Important Rule |
| --- | --- |
| **`repeater`** | Clones dynamic repeatable form rows from `<template>` with `min`/`max` bounds and row index substitution. Must import before `translations` so repeated rows build before locale cloning on shared `ashlar-fill`. |
| **`translations`** | Clones `[data-ashlar-translatable]` fields per language with locale dropdown and active-language badges (not for static UI labels — those use `<ul hidden>` dictionaries / `Intl`). |
| **`number` & `date`** | Use `interceptValueProperty` so formatted display text stays synchronized with clean machine values. Use `readValue(el)` (`value` → `data-ashlar-value` → `<time datetime>` → `textContent`). `parseDateInput('YYYY-MM-DD')` returns local midnight (not UTC) so `formatDateToISO` round-trips cleanly across timezones and rejects non-existent calendar dates. |
| **`options`** | Populates `<select>` from a `data-store` while preserving selection. Exempt from `search`/`filter` query narrowing. |
| **`picklist`** | Dual-list checkbox transfer (`available` ↔ `selected`) with `data-ashlar-picklist-max`. |
| **`slug`** | Live URL slug generation from a source input until manually edited. |
| **`upload`** | Drag-and-drop intake, extension/size checks, `progress` tracking, SSR hydration, and hidden input generation for form submits. `ui-coordinator` converts `ashlar-upload:error` into error toasts. |
| **`autosave`** | Saves form drafts to `localStorage` on field boundaries, clears on submit/reset. **Never use on sensitive/unencrypted inputs** (passwords, secrets, tokens). |
| **`editor`** | Progressively enhances `<textarea>` into rich text. Keep interactive Ashlar widgets outside `[contenteditable]` (`_lifecycleObserver` skips editable subtrees). |
| **`autoresize`** | Pure CSS (`field-sizing: content`) — zero JS component. |

---

## 5. UX Confirmation & Anti-Harvesting Doctrines *(Mandatory)*

### `confirm` vs. `modal` Gating

- **Single-element, low-impact actions** (e.g., deleting one row, archiving one item): Use in-place two-click **`confirm`**. Prefer **Two-Element Mode** (`data-ashlar-confirm-idle` / `data-ashlar-confirm-active`) so copy stays in HTML rather than JS attributes.
- **Bulk / multi-item / high-impact actions** (e.g., bulk delete, batch status change, irreversible operations): In-place `confirm` is **strictly forbidden**. Show a `<dialog data-ashlar-modal>` listing affected resources, impact summary, and explicit **Confirm** / **Cancel** buttons.

### Anti-Harvesting Contact Protection (`obfuscator`)

Publicly authored `mailto:` and `tel:` contact links in HTML shells, headers, footers, and cards **must** use `data-ashlar-obfuscator` by default (unless explicitly requested otherwise):

```html
<a data-ashlar-obfuscator href="znvygb:pbagnpg@rknzcyr.pbz">pbagnpg@rknzcyr.pbz</a>
```
