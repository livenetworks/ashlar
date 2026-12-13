---
name: form
classification: simple
status: stable
domain: frontend
summary: Automates form data population and handles RESTful method spoofing.
source: components/form/src/form.js
tags: [forms, populate, REST]
---

# 📝 form

> **Classification:** 🟢 Simple component / Form Coordinator  
> Applied to a native `<form data-ashlar-form action="..." method="...">`. It listens for `ashlar-fill` events carrying a record payload:
> populating matching controls (`[name="key"]`) and dispatching synthetic `input`/`change` events to update dependent components.
> On edit workflows, it updates `form.action` and ensures an `<input type="hidden" name="_method" value="PUT">` exists for RESTful
> method spoofing, without intercepting native form submission.

---

## 1. Core Behavior & Responsibility

- Automates the population of input values from data records (Form Population).
- Handles RESTful action URI interpolation and method spoofing for update operations.
- Located in [`components/form/src/form.js`](../../components/form/src/form.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT intercept submit events or run validation** — the validation gate is owned by [`validate`](./validate.md); submit interception (write-claim) is owned by [`data-coordinator`](./data-coordinator.md).
> - **Does NOT perform network requests** — AJAX or other HTTP transport is delegated to [`ajax`](./ajax.md) or [`data-coordinator`](./data-coordinator.md).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<form id="user-form" data-ashlar-form action="/admin/users" method="POST">
    <div class="form-element">
        <label for="username">Username</label>
        <input id="username" name="username" type="text" required />
    </div>
    <ul class="form-actions">
        <li><button type="button" class="btn-ghost">Cancel</button></li>
        <li><button type="submit">Save</button></li>
    </ul>
</form>
```

### Variant 1: Populate Only

Form containing fields to be populated automatically when an external event triggers `ashlar-fill`.

#### HTML Markup
```html
<form id="user-form" data-ashlar-form action="/admin/users" method="POST">
    <input type="hidden" name="id" />
    <label for="username">Username</label>
    <input id="username" name="username" type="text" />
</form>
```

### Variant 2: RESTful Edit Mode (Method Spoofing)

Configured for both creation and modification. Uses dynamic action path templates and spoofing inputs.

#### HTML Markup
```html
<form id="user-form" data-ashlar-form action="/admin/users" method="POST"
      data-ashlar-form-action-edit="/admin/users/:id"
      data-ashlar-form-action-method="PUT">
    <input type="hidden" name="id" />
    <label for="email">Email</label>
    <input id="email" name="email" type="email" />
</form>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-form` | `<form>` | Flag | — | Initializes the `form` component. |
| `data-ashlar-form-action-edit` | `<form>` | `String` | — | Path pattern used in edit mode. Overrides the form action. `:id` is replaced by the actual ID. |
| `data-ashlar-form-action-method` | `<form>` | `String` | `"PUT"` | HTTP method placed in the hidden `_method` field when editing. |
| `data-ashlar-fill-as` | Input control | `String` | — | Maps a record key to this input if it differs from the `name` attribute. |
| `data-ashlar-data-coordinator-scope` | `<form>` | `String` | — | Associates the form with a specific `data-ashlar-data-coordinator`. |

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `form.ashlarForm.fill` | `(record: Object)` | `void` | Populates form controls with record fields. Triggers `input`/`change` events. |
| `form.ashlarForm.destroy` | `()` | `void` | Restores form attributes and cleans up event handlers. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-fill` | Listens | No | Populates form elements with data or resets them if `null`. | `Object` (record) \| `null` |

---

## 4. CSS Styling & Behavioral Concept

- **Headless Component:** `form` has no visual classes of its own. Visual styling is defined in `theme/components/_form.scss` for general HTML form elements.
- **Population Algorithm:**
  When `.fill(data)` runs, it scans fields with `name` or `data-ashlar-fill-as`:
  - *Text / Hidden / Textarea:* Value set to matching key value.
  - *Checkboxes:* Selects elements matching a boolean value, comma-separated string, or array.
  - *Radio & Multiple Selects:* Automatically checked/selected.
  - Triggers `input` or `change` on elements to ensure `validate` is notified.
- **Method Spoofing:** When transitioning to edit mode, a hidden `<input type="hidden" name="_method">` is injected with the configured method name (e.g. `PUT`).

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard
- `form` does not alter focus or key behavior. Form actions (`Cancel`, `Submit`) should use semantic keyboard navigation.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Updating values directly in JS:** Changing `input.value = '...'` does not fire validation events. Always use `form.ashlarForm.fill(data)` or manually dispatch `input` events.
> 2. **Omiting button types:** Always define `type="button"` on non-submit buttons inside a form to prevent implicit submit behavior.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Trigger as Trigger (ashlar-fill / hash)
    participant Form as form [data-ashlar-form]
    participant Input as Form Input
    participant Validate as validate

    Trigger->>Form: Event: ashlar-fill (record)
    Form->>Form: Run populateForm() algorithm
    Form->>Input: Set element values
    Form->>Input: Dispatch Event: input/change
    Input->>Validate: Trigger validate()
    Validate->>Input: Update error visibility & classes
```

---

## 7. Related Components

- [`validate.md`](./validate.md) — Adds reactive validation gates.
- [`data-coordinator.md`](./data-coordinator.md) — Intercepts form submits for scoped forms.
- [`modal.md`](./modal.md) — Modal container often wrapping dynamic forms.
