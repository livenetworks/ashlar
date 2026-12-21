---
name: validate
classification: simple
status: stable
domain: frontend
summary: A validation wrapper that adapts browser ValidityState and gates form submission.
source: components/validate/src/validate.js
tags: [forms, validation, accessibility]
---

# 🛡️ validate

> **Classification:** 🟢 Simple component / Validity State Adapter  
> Applied to form controls (`<input data-ashlar-validate>`, `<select>`, `<textarea>`); messages are read from the nearest ancestor that directly contains `[data-ashlar-validate-errors]`, and the list is optional.
> On initialization, each validated control reconciles `novalidate` on its `<form>` from live `form.elements` (via a `WeakSet` `_novalidate` tracking only injected `novalidate` attributes); three shared `document` listeners handle `submit` (capture), `ashlar-validate:request-validate` (bubble), and `reset` (bubble) across all forms.
> On field `input` (text-like controls) or `change`, it checks native `input.validity`, toggles the `.hidden` class on matching
> `[data-ashlar-validate-error="rule"]` elements, and sets `aria-invalid`; on submit with errors, it calls `e.preventDefault()` and focuses the first invalid field.

---

## 1. Core Behavior & Responsibility

- Wraps the native HTML5 `ValidityState` API of form elements to control visual error states in the DOM.
- Implements a **touched gate** policy: pristine empty fields hide errors on initial page load, but pre-filled inputs containing a value upon instantiation automatically execute validation immediately to synchronize DOM state.
- Uses three shared `document` listeners (`submit` capture, `ashlar-validate:request-validate` bubble, and `reset` bubble) instead of per-form listeners; `_novalidate` (`WeakSet`) tracks only forms where `validate` injected `novalidate`, and `_syncForm` / `_syncForms` reconcile `novalidate` idempotently directly from live `form.elements` without ref-counting. Form-side mutations (`observeLifecycle({ query: 'form' })` and `observeAttributes(['id'])`) keep `novalidate` synchronized even when external `form="id"` fields mount before their target form, a form's `id` changes, or a form is replaced. On submit (and direct `request-validate`), unmounted `[data-ashlar-validate]` controls in `form.elements` are hydrated silently on demand so synchronous submission before `MutationObserver` runs can never bypass validation. Fields are evaluated once from a snapshot of `form.elements` after all `request-validate` listeners run in any phase, invalid fields are sorted in document order via `compareDocumentOrder`, and the first invalid field is focused. `novalidate` is removed when the last validated control leaves, only if `validate` added it.
- Located in [`components/validate/src/validate.js`](../../components/validate/src/validate.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT claim or process valid forms** — it prevents submission of invalid forms, but claiming a valid submit event is the responsibility of [`data-coordinator`](./data-coordinator.md).
> - **Does NOT maintain custom validation rules** — relies entirely on standard HTML5 validity constraints (`required`, `pattern`, etc.).
> - **Does NOT spawn toasts or modals** — visual updates are strictly scoped to the nearest ancestor that directly contains `[data-ashlar-validate-errors]`.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

`validate` reads its messages from the nearest ancestor that directly contains `[data-ashlar-validate-errors]`. The list is optional.

```html
<div class="form-element">
    <label for="email">Email</label>
    <input type="email" 
           id="email" 
           name="email" 
           required 
           pattern=".+@.+\..+"
           data-ashlar-validate />
    <ul class="form-errors" data-ashlar-validate-errors>
        <li class="hidden" data-ashlar-validate-error="required">Field is required.</li>
        <li class="hidden" data-ashlar-validate-error="typeMismatch">Enter a valid email address.</li>
        <li class="hidden" data-ashlar-validate-error="patternMismatch">Email must contain @ and a dot.</li>
    </ul>
</div>
```

### Variant 1: Select or Change-Based Elements

For selects, checkboxes, or radios. Listens directly to `change` events rather than `input`.

#### HTML Markup
```html
<div class="form-element">
    <label for="country">Country</label>
    <select id="country" name="country" required data-ashlar-validate>
        <option value="">Select country...</option>
        <option value="us">United States</option>
    </select>
    <div data-ashlar-validate-errors>
        <p class="hidden" data-ashlar-validate-error="required">You must choose a country.</p>
    </div>
</div>
```

### Variant 2: Custom Server-Side Errors

To support validation errors returned from the backend (e.g. "username taken").

#### HTML Markup
```html
<div class="form-element">
    <label for="username">Username</label>
    <input type="text" id="username" name="username" required data-ashlar-validate />
    <ul data-ashlar-validate-errors>
        <li class="hidden" data-ashlar-validate-error="required">Username is required.</li>
        <li class="hidden" data-ashlar-validate-error="username_taken">Username is already taken.</li>
    </ul>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-validate` | Control | Flag | — | Initializes the component on `<input>`, `<select>`, or `<textarea>`. |
| `data-ashlar-validate-errors` | Container | Flag | — | Marks the parent node containing associated error messages. |
| `data-ashlar-validate-error` | Message | `String` | — | The value must correspond to a native ValidityState key (e.g. `required`, `typeMismatch`) or custom server key. |

### Native Error Keys Mapping

| Key in HTML | ValidityState Property | Trigger Attribute |
|---|---|---|
| `required` | `valueMissing` | `required` |
| `typeMismatch` | `typeMismatch` | `type="email"`, `type="url"` |
| `tooShort` | `tooShort` | `minlength` |
| `tooLong` | `tooLong` | `maxlength` |
| `patternMismatch` | `patternMismatch` | `pattern` |
| `rangeUnderflow` | `rangeUnderflow` | `min` |
| `rangeOverflow` | `rangeOverflow` | `max` |

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarValidate.isValid` | *Getter* | `Boolean` | Returns `true` if the element is natively valid and has no active custom errors. |
| `element.ashlarValidate.validate` | `()` | `Boolean` | Runs validation, updates classes, displays errors, and returns the result. |
| `element.ashlarValidate.reset` | `()` | `void` | Resets the element to its pristine state. |
| `element.ashlarValidate.destroy` | `()` | `void` | Removes listeners and deletes instance. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-validate:valid` | Emits | No | Dispatched when the field transitions to a valid state. | `{ target: HTMLElement, field: String }` |
| `ashlar-validate:invalid` | Emits | No | Dispatched when the field transitions to an invalid state. | `{ target: HTMLElement, field: String }` |
| `ashlar-validate:set-custom` | Listens | No | Sets a manual custom error key silently (updates CSS classes, error visibility, and `aria-invalid` without emitting `:invalid`). | `{ error: String }` |
| `ashlar-validate:clear-custom` | Listens | No | Clears one or all custom error keys; revalidates immediately outside an active submit `request-validate` dispatch. | `{ error?: String }` |
| `ashlar-validate:request-validate` | Emits | No | Dispatched on the `<form>` by the shared capture-phase submit gate so external listeners in any phase may call `set-custom` / `clear-custom` or contribute live `invalidFields` before the gate validates `form.elements` once. | `{ invalidFields: Array<HTMLElement> }` |
| `ashlar-validate:request-validate` | Listens | No | One shared bubble-phase `document` listener answers direct (non-submit) `request-validate` dispatches immediately by hydrating unmounted `[data-ashlar-validate]` controls, validating each live control in `form.elements` once, and appending invalid elements to `invalidFields`. Submit-originated dispatches are finalized by the submit handler after all listeners run. | `{ invalidFields: Array<HTMLElement> }` |

---

## 4. CSS Styling & Behavioral Concept

- **Managed CSS Classes:**
  - `ashlar-validate-valid`: Applied to valid inputs once touched.
  - `ashlar-validate-invalid`: Applied to invalid inputs once touched or custom error set.
  - `hidden`: Used to hide inactive error elements (`display: none;`).
- **Reset Hook Integration:**
  One shared bubble-phase `document` `reset` listener runs synchronously after form/ancestor listeners: if uncancelled (`!e.defaultPrevented`), it clears state, custom errors, and visual markers on every validated control owned by that form before `form.reset()` returns; cancelled resets change nothing.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **`aria-invalid`:** Managed dynamically. Set to `true` when invalid, `false` when valid, and removed upon resetting.
- **`aria-describedby`:** Developers should explicitly match input `aria-describedby` to the ID of the error container (`data-ashlar-validate-errors`) so screen readers announce the validation feedback on focus.
- **Submit focus redirection:** When validation fails on submit, focus is automatically moved to the first invalid field.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Error list placement:** `validate` looks up the DOM tree for the nearest ancestor that directly contains `[data-ashlar-validate-errors]`. A field without an error list shows no messages.
> 2. **Initializing on the `<form>` element:** `data-ashlar-validate` must only be attached to individual input elements. For the form scope, use `data-ashlar-data-coordinator-scope`.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Input as [data-ashlar-validate]
    participant Validate as validate JS
    participant Form as Form / Coordinator

    User->>Input: Input value
    Input->>Validate: Event: input / change
    Validate->>Validate: Set _touched = true & run validate()
    Validate->>Input: Toggle CSS classes (.ashlar-validate-invalid) & aria-invalid="true"
    Validate->>Input: Emit Event: ashlar-validate:invalid

    Note over Input, Validate: Custom Server Error Integration
    Form->>Input: Emit Event: ashlar-validate:set-custom { error: 'username_taken' }
    Input->>Validate: Store custom error & set _touched = true
    Validate->>Input: Update CSS classes & set aria-invalid="true"

    Note over Input, Validate: Form Reset Flow
    User->>Form: Submit reset request
    Form->>Validate: Native 'reset' bubbles
    Validate->>Input: Run reset() (clear styles & aria-invalid)
```

---

## 7. Related Components

- [`form.md`](./form.md) — Automates input data population and SPOOF method routing.
- [`data-coordinator.md`](./data-coordinator.md) — Collects form validation results on submit before processing the write pipeline.
- [`ajax.md`](./ajax.md) — Relays backend validation errors (e.g. 422 HTTP responses) back to inputs via `ashlar-validate:set-custom`.
