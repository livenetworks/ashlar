# validate

> Applied to form controls (`<input data-ashlar-validate>`, `<select>`, `<textarea>`); messages are read from the nearest ancestor that directly contains `[data-ashlar-validate-errors]`, and the list is optional.
> On initialization, each validated control reconciles `novalidate` on its owning `<form>` from live `form.elements` (via a module-scoped `WeakSet` tracking only injected `novalidate` attributes, removing `novalidate` when the last control leaves only if `validate` added it), while three shared `document` listeners handle `submit` (capture), `ashlar-validate:request-validate` (bubble), and `reset` (bubble) for every form.
> On field `input` (text-like controls) or `change`, it checks native `input.validity`, toggles the `.hidden` class on matching
> `[data-ashlar-validate-error="rule"]` elements, and sets `aria-invalid`; on submit with errors, it calls `e.preventDefault()` and focuses the first invalid field.

---

## 🧭 Philosophy & Architecture

1. **Platform First:** Browsers compile and execute rules in native C++ instantly. `validate` simply acts as a visual layer: translating native `ValidityState` properties into visible HTML elements on demand.
2. **The Touch Gate:** To prevent annoying page-load errors, validation is completely visual-silent until a field receives its first user interaction (`input` or `change`), setting its internal state `_touched = true`.
3. **The Custom Escape Hatch:** Validation rules the browser cannot express (such as checking if an email is taken via a server lookup, or confirming passwords match) are routed through asynchronous `set-custom` / `clear-custom` events.
4. **Owns Browser Validation:** The moment a form contains at least one
   `data-ashlar-validate` field, that field acquires the form's shared gate,
   which injects `novalidate` on the host `<form>` (via `field.form`, so
   `form="id"` attribute association works too). Authors never write
   `novalidate` by hand. A form with zero `data-ashlar-validate` fields is
   untouched and keeps native browser validation as the default. When the
   last validated control leaves the form (or is destroyed), the gate removes
   its listeners and removes `novalidate` **only if** `validate` itself added
   it — author-authored `novalidate` is preserved.
5. **Owns the Submit Gate:** Three shared `document` listeners handle `submit` (capture), `ashlar-validate:request-validate` (bubble), and `reset` (bubble) across all forms — zero listeners are attached to `<form>` elements. On submit, it walks `form.elements` and silently hydrates any unmounted `[data-ashlar-validate]` control on demand (eliminating the `MutationObserver` timing window), skips forms with no validated controls, and dispatches `ashlar-validate:request-validate` so external listeners in any phase can call `set-custom` / `clear-custom` or contribute `invalidFields`. Only after all listeners finish does it walk a snapshot of `form.elements` once (hydrating any newly inserted `[data-ashlar-validate]` controls and skipping controls that left the form), validate each validated control once, and then drop entries detached meanwhile. If any control is invalid, it calls `preventDefault()`, sorts `invalidFields` in document order via `compareDocumentOrder`, and focuses the first one. Runs on every HTTP method — GET included, exactly like the native validation it replaces. `form` has no role in this at all.
6. **Native Reset:** The shared bubble-phase `document` `reset` listener (`_onReset`) runs synchronously after form/ancestor listeners, so `e.defaultPrevented` is settled. If uncancelled, it resets every validated control owned by that form (`_touched`, `_customErrors`, classes, `aria-invalid`, and error items) before `form.reset()` returns — so any immediate post-reset `fill()` or `validate()` starts clean without inheriting stale custom errors. Cancelled resets change nothing.

---

## 📦 Minimal Blueprint

```html
<div class="form-element">
  <label for="email">Email Address</label>
  <input id="email" name="email" type="email" required minlength="5" data-ashlar-validate>
  
  <ul data-ashlar-validate-errors>
    <li class="hidden" data-ashlar-validate-error="required">Email is required</li>
    <li class="hidden" data-ashlar-validate-error="typeMismatch">Invalid email format</li>
    <li class="hidden" data-ashlar-validate-error="tooShort">Must be at least 5 characters</li>
    <!-- Custom unmapped error -->
    <li class="hidden" data-ashlar-validate-error="emailTaken">This email is already in use</li>
  </ul>
</div>
```

> [!IMPORTANT]
> The surrounding wrapper does not require any specific CSS class — `validate` reads from the nearest ancestor that directly contains `[data-ashlar-validate-errors]`.

---

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Value / Mapped Rule |
| :--- | :--- | :--- |
| `data-ashlar-validate` | `<input>`, `<select>`, `<textarea>` | Participation marker. Presence creates the instance. |
| `data-ashlar-validate-errors` | `<ul>` | Identifies the sibling error list container. |
| `data-ashlar-validate-error="key"` | `<li>` | Maps to standard native rules or custom keys (see list below). |

### Mapped Native Keys

| Key | Native HTML Attribute | Browser ValidityState Property |
| :--- | :--- | :--- |
| `required` | `required` | `valueMissing` |
| `typeMismatch` | `type="email"`, `type="url"`, etc. | `typeMismatch` |
| `tooShort` | `minlength="N"` | `tooShort` |
| `tooLong` | `maxlength="N"` | `tooLong` |
| `patternMismatch` | `pattern="regex"` | `patternMismatch` |
| `rangeUnderflow` | `min="N"` | `rangeUnderflow` |
| `rangeOverflow` | `max="N"` | `rangeOverflow` |

*Note: Any key not present in the native mapping table is automatically treated as a **custom error**.*

### JS API

Access the validation instance directly via the `ashlarValidate` property on the input element:

```javascript
const input = document.getElementById('email');

// 1. Force-validate the field (returns boolean; ignores the touched gate)
const isValid = input.ashlarValidate.validate();

// 2. Revert the touched state, clear visual classes, and hide error lists
input.ashlarValidate.reset();

// 3. Live boolean check (native validity + custom errors)
if (input.ashlarValidate.isValid) { ... }

// 4. Tear down listeners and delete instance reference
input.ashlarValidate.destroy();
```

---

## ⚡ DOM Events

### Emitted

| Event | Bubbles | Payload | Description |
| :--- | :--- | :--- | :--- |
| `ashlar-validate:valid` | Yes | `{ target, field, errors }` | Dispatched after every validation pass that succeeds. |
| `ashlar-validate:invalid` | Yes | `{ target, field, errors }` | Dispatched after every validation pass that fails. |

### Received

| Event | Payload | Description |
| :--- | :--- | :--- |
| `ashlar-validate:set-custom` | `{ error: String }` | Injects a custom error key, highlights the field as invalid. |
| `ashlar-validate:clear-custom` | `{ error: String }` / `{}` | Clears a specific custom error, or all custom errors at once. |
| `ashlar-validate:request-validate` | `{ invalidFields: Array }` | Dispatched by `validate`'s submit gate (or directly by external callers). During submit, external listeners in any phase may inject/clear custom errors or push live elements into `invalidFields`; fields are evaluated once after dispatch completes. Direct dispatches outside submit are answered immediately by validating each live control in `form.elements`. |

---

## ⚠️ Common Pitfalls

- **Error list placement:** `validate` locates sibling error elements relative to the nearest ancestor that directly contains `[data-ashlar-validate-errors]`. If you place `[data-ashlar-validate-errors]` outside that ancestor, no error lists will be toggled.
- **Relying on Native browser CSS (`:invalid`):** The browser applies `:invalid` to empty required fields on page load. **Always** use our custom classes `.ashlar-validate-valid` and `.ashlar-validate-invalid` for visual borders and focus states.
- **Injecting custom errors without validating:** Dispatching `ashlar-validate:set-custom` updates classes, error item visibility, and `aria-invalid` silently and emits no `:invalid`. Listeners of `:valid`/`:invalid` learn about it only on the next `validate()`. Submit blocking needs no extra call, because the gate validates every field after the `request-validate` listeners finish.
- **Expecting `novalidate` in your own markup:** Don't write it by hand
  — `validate` injects it on the host form as soon as one field
  initializes. Writing it yourself is harmless (the injection checks
  `hasAttribute` first) but unnecessary.

---

## 🔧 Internals

Source: `components/validate/src/validate.js`. Imports `compareDocumentOrder`, `dispatch`, `observeAttributes`, `observeLifecycle`, and `registerComponent` from `core` — no sibling-component imports.

### State & Constructor Initialization

Internal instance state (`dom.ashlarValidate`): `dom`, `_touched` (bool), `_customErrors` (Set), `_form` (teardown hint for detached forms not in `document.forms`), and lazily cached `_errorItems`. No debounce — every `validate()` call checks `dom.validity` and updates matching error elements. Scoped to the field's wrapper and validity checks are microsecond-fast.

**Initial Value Instantiation Check:** Upon component construction, if an input field already contains a non-empty value (`dom.value` is non-empty or `dom.checked`), `validate` immediately marks `_touched = true` and invokes `this.validate()` to synchronize its visual state and error elements in the DOM without requiring initial user interaction. Pristine empty fields remain `_touched = false`.

### Listener discriminator

`input`+`change` fire on `<input>`/`<textarea>`; `change`-only fires on `<select>`, checkbox, radio (`input` never fires on these). This exact fork is mirrored in `form.fill()`, `form.reset()`, and `autosave`'s restore path — not enforced by a shared helper, just a documented invariant all three must keep in sync.

### `validate()` flow

1. `isValid = isFieldValid(dom.validity, _customErrors.size)` — reads `dom.validity.valid` and never calls `checkValidity()`.
2. Computes active keys via `resolveActiveErrorKeys(validity, _customErrors)` (native `ERROR_MAP` keys plus active custom keys). Each cached `[data-ashlar-validate-error]` item is shown iff its key is active.
3. Toggles `.ashlar-validate-valid`/`.ashlar-validate-invalid`, dispatches `:valid`/`:invalid` `{ target, field: dom.name, errors }`.
4. If the field has no ancestor containing `[data-ashlar-validate-errors]`, error rendering is skipped but the class toggle and dispatch still run.

`validate()` never reads `_touched` — it always renders. `_touched` instead gates whether the *listener handlers* call it, so the submit gate can force-validate an untouched field on demand.

### Custom-error asymmetry

`set-custom` (`_onSetCustom`) adds to `_customErrors`, unhides the matching `<li>`, and flips classes to invalid — but does **not** call `validate()` or dispatch `:invalid`. Listeners of `:valid`/`:invalid` learn about it only on the next `validate()`. Submit blocking needs no extra call, because the gate validates every field after the `request-validate` listeners finish.

`clear-custom` (`_onClearCustom`) is the counterweight: clear-one or clear-all, then (when outside an active submit `request-validate` dispatch, checked via live `dom.form !== _submitForm`) `if (_touched) validate()` — removing one custom error can leave others active, leave native errors active, or leave the field fully valid, and only `validate()` can recompute which. During an active submit dispatch, the gate defers validation until all listeners have finished so each field emits at most one finalized event.

### The submit gate

Zero listeners are attached to `<form>` elements: three shared `document` listeners handle `submit` (capture), `ashlar-validate:request-validate` (bubble), and `reset` (bubble) across all forms. A module-scoped `WeakSet` (`_novalidate`) records only forms where `validate` injected `novalidate`, so author-authored `novalidate` is never removed. `_syncForm` / `_syncForms` reconcile `novalidate` idempotently directly from live `form.elements` without ref-counting.

- **On submit (capture phase):** sets `_submitForm` / `_submitDetail`, dispatches `ashlar-validate:request-validate` so external listeners in any phase may update custom errors or contribute `invalidFields`, restores `_submitForm` / `_submitDetail`, walks a snapshot of `form.elements` once (re-checking `el.form === form` per item so DOM mutations during `:valid`/`:invalid` cannot shift the walk or validate controls that left the form), then drops entries detached meanwhile and deduplicates `invalidFields`. If any remain, it calls `e.preventDefault()`, sorts `invalidFields` with `compareDocumentOrder`, and focuses the first. Because capture phase runs before bubble-phase `ajax` and `data-coordinator` handlers, invalid submits are blocked before either can claim the request.
- **On direct `request-validate` (outside submit):** answers immediately by walking a snapshot of `form.elements` once and appending invalid owned controls to `detail.invalidFields`.
- **On ownership change or teardown:** `destroy()` deletes `dom.ashlarValidate` before calling `_syncForms(prev, curr)`, so `_syncForm` immediately observes that the control is no longer mounted (even for detached forms via the cached `_form` hint). When no mounted validated control belongs to a form whose `novalidate` was added by `validate`, `novalidate` is removed and deleted from `_novalidate`. `registerComponent` passes `extraAttributes: ['form']`, `onAttributeChange: _resync`, and `onInit: _resync` to drop cached `_errorItems` and reconcile forms on `form=""` changes and DOM reparenting. Form-side changes (adding/removing/replacing a `<form>` or changing a `<form>`'s `id`) also trigger `_syncForms` via `observeLifecycle({ query: 'form' })` and `observeAttributes(['id'])`, keeping `novalidate` synchronized even when external `form="id"` fields mount before their target form.

### `isValid` getter

Pure read (`isFieldValid(dom.validity, _customErrors.size)`) — no side effects, no rendering, no `_touched` mutation. For "is this field currently valid?" checks that shouldn't trigger the render pipeline.

### `reset()` / `destroy()`

`reset()`: `_touched = false`, clears `_customErrors`, removes valid/invalid classes, hides every `[data-ashlar-validate-error]` (native and custom alike). Does NOT dispatch `:valid`/`:invalid` (the field is "untouched," not "newly valid") and does NOT touch `dom.value` — the form element owns that. On native form resets, one shared bubble-phase `document` listener (`_onReset`) skips cancelled resets (`e.defaultPrevented`) and calls `inst.reset()` synchronously for each validated control owned by the reset form.

`destroy()` removes the four listeners (`input`, `change`, `set-custom`, `clear-custom`), releases the form gate, removes the CSS classes and `aria-invalid` (leaving error `<li>` visibility as-is — a different intent than `reset()`), clears `_errorItems`, and deletes the instance claim. Acts only while `dom.ashlarValidate === this` — idempotent, and a stale reference cannot tear down a remounted instance.

### MutationObserver

`registerComponent` wires the shared observers: the lifecycle observer upgrades newly-inserted `[data-ashlar-validate]` fields and destroys removed ones automatically, and on re-insertion/move runs `_resync` to reconcile forms and drop cached `_errorItems`. The attribute observer watches `data-ashlar-validate` and `form` (calling `_resync` on `form` changes). Separately, `observeLifecycle({ query: 'form', onInit: _syncForms, onDestroy: _syncForms })` and `observeAttributes(['id'], ...)` reconcile forms when a `<form>` is added, removed, replaced, or has its `id` changed — covering external `form="id"` fields whose own attributes never mutated. Error markup (`data-ashlar-validate-error`/`-errors`) edited in place is not observed and stays cached — a manual `validate()` call does not refresh it; it is refreshed only on re-insertion/move or remount.

### Cross-component contract

`form` dispatches synthetic `input`/`change` on `fill()`/`reset()` using the identical listener discriminator; `autosave` does the same on restore. None of these components import each other — the wiring is pure platform event flow, so keeping the discriminator in sync across all three files is a manual invariant, not a compile-time one.
