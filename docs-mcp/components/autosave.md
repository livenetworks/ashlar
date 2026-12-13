---
name: autosave
classification: simple
status: stable
domain: frontend
summary: Saves draft form states in localStorage on field boundaries, restoring them on load and clearing them on submit or reset.
source: components/autosave/src/autosave.js
tags: [forms, inputs, state, localstorage]
---

# 💾 autosave

> **Classification:** 🟢 Simple Component / Layer 1 Form Helper  
> Applied to a `<form id="..." data-ashlar-autosave>`. On initialization, it reads draft JSON from `localStorage.getItem(key)`
> and populates form fields, dispatching synthetic `input` and `change` events. On field `focusout` or `change`, it serializes
> form values — strictly excluding passwords (`input[type="password"]`) and `[data-ashlar-autosave-exclude]` — and saves them
> via `localStorage.setItem(key, json)`. On form `submit`, `reset`, or click on `[data-ashlar-autosave-clear]`, it calls `localStorage.removeItem(key)` to purge the draft.

---

## 1. Core Behavior & Responsibility

- **Core Role:** Automatically captures and persists the temporary draft states of HTML forms to the browser's `localStorage` to prevent data loss.
- **Form Serialization:** Automatically serializes form elements and stores them on `focusout` or `change` events.
- **Opt-in Debounced Input:** Optionally performs debounced auto-saving on native `input` events while typing (configured via `data-ashlar-autosave-debounce-input`).
- **Clean Invalidation:** Clears the stored draft when the form is submitted (`submit`), reset (`reset`), or when an element marked with `data-ashlar-autosave-clear` is clicked.
- **Decoupled Event Restoration:** Restores form state on initialization and dispatches standard native `input` and `change` events on all restored fields. This automatically triggers sibling primitives (such as `validate` and `slug`) to re-evaluate their state without direct integration logic in `autosave`.
- Located in [`components/autosave/src/autosave.js`](../../components/autosave/src/autosave.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT directly query or control sibling components** — It is completely unaware of [`validate`](./validate.md) or [`slug`](./slug.md). Instead, it relies on standard, decoupled native DOM events (`input` and `change`) during form restoration, which naturally trigger those components.
> - **Does NOT submit data or perform network requests** — Form submissions and remote server sync are managed by [`form`](./form.md) or [`data-coordinator`](./data-coordinator.md).
> - **Does NOT validate input constraints** — Form validation is delegated to [`validate`](./validate.md).
> - **Does NOT persist sensitive fields or nameless inputs** — Automatically excludes fields of type `password` and `file`, fields without a `name` attribute, and elements decorated with `data-ashlar-autosave-exclude`.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Standard implementation showing how to activate draft persistence on a form:

```html
<form id="feedback-form" data-ashlar-autosave>
    <div class="form-element">
        <label for="comment">Comment</label>
        <textarea id="comment" name="comment" placeholder="Write feedback..."></textarea>
    </div>
    <ul class="form-actions">
        <li><button type="submit">Submit</button></li>
    </ul>
</form>
```

---

### Variant 1: Debounced Continuous Input with Clear Action

Shows how to configure continuous debounced auto-saving while typing, manually excluding an ephemeral one-time code field, and adding a cancel/clear draft button (passwords and file inputs are already excluded automatically):

```html
<form id="editor-form" 
      data-ashlar-autosave="blog-editor" 
      data-ashlar-autosave-debounce-input="1500">
      
    <div class="form-element">
        <label for="title">Title</label>
        <input type="text" id="title" name="title" />
    </div>

    <div class="form-element">
        <label for="content">Content</label>
        <!-- Automatically resizes via pure CSS field-sizing: content -->
        <textarea id="content" name="content" data-ashlar-autoresize></textarea>
    </div>

    <!-- Ephemeral or custom sensitive fields can be manually excluded -->
    <div class="form-element">
        <label for="otp">One-Time Code (OTP)</label>
        <input type="text" id="otp" name="otp" autocomplete="one-time-code" data-ashlar-autosave-exclude />
    </div>

    <ul class="form-actions">
        <li><button type="button" data-ashlar-autosave-clear>Discard Draft</button></li>
        <li><button type="submit">Publish</button></li>
    </ul>
</form>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-autosave` | `<form>` | `String` \| Flag | — | Enables autosave. The value defines the storage key identifier; defaults to the form's `id`. |
| `data-ashlar-autosave-debounce-input` | `<form>` | `Integer` | `1000` | Optional. If present, saves draft on idle typing after specified milliseconds. |
| `data-ashlar-autosave-clear` | Element | Flag | — | Clears the persisted localStorage draft entry upon click. |
| `data-ashlar-autosave-exclude` | Input control | Flag | — | Excludes this specific input from being serialized and saved. |

### Programmatic JS API

Access the persistence instance directly via the `ashlarAutosave` property on the form element:

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `form.ashlarAutosave.destroy` | `()` | `void` | Cleans up event listeners and cancels any active debounce timers. Does not purge the stored draft. |

- `form.ashlarAutosave.dom`: Reference to the `HTMLFormElement`.
- `form.ashlarAutosave.key`: The resolved localStorage key string (`ashlar-autosave:{pathname}:{identifier}`).

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-autosave:before-restore` | Emits | Yes | Dispatched before filling the form. Prevent default to abort restoration. | `{ target: HTMLFormElement, data: Object }` |
| `ashlar-autosave:restored` | Emits | No | Dispatched after filling the form and triggering synthetic events. | `{ target: HTMLFormElement, data: Object }` |
| `ashlar-autosave:saved` | Emits | No | Dispatched after successfully writing the serialized form state to localStorage. | `{ target: HTMLFormElement, data: Object }` |
| `ashlar-autosave:cleared` | Emits | No | Dispatched after the form's draft entry is removed from localStorage. | `{ target: HTMLFormElement }` |

---

## 4. State & Persistence

- **Storage:** `localStorage`
- **Key format:** `ashlar-autosave:{window.location.pathname}:{identifier}` where `{identifier}` is the value of `data-ashlar-autosave` or, if empty, the form's `id`.
- **Written when:** On `focusout` or `change` events from any non-excluded input element. If `data-ashlar-autosave-debounce-input` is active, also written on a debounced `input` event.
- **Cleared when:** On form `submit` event, form `reset` event, or when an element with the `data-ashlar-autosave-clear` attribute is clicked.
- **Invalidation / versioning:** Tied to `window.location.pathname`. A custom identifier can be used in `data-ashlar-autosave="identifier"` to prevent pathname scoping (useful for cross-page forms or SPA routes).

---

## 5. CSS Styling & Behavioral Concept

- **Headless Architecture:** `autosave` does not introduce any custom CSS styling, classes, or visual markup.
- **Decoupled Restoration Flow:**
  Upon page load, when a draft is found, `autosave` restores the values via `populateForm` and then dispatches synthetic events on each restored field:
  ```javascript
  restored[k].dispatchEvent(new Event('input', { bubbles: true }));
  restored[k].dispatchEvent(new Event('change', { bubbles: true }));
  ```
  This is the official contract of cooperation between `autosave` and styling or validation helpers:
  - `input` triggers re-evaluation in `validate` and mirroring in `slug`.
  - `change` triggers updates in checkboxes, select drop-downs, and radio groups.

---

## 6. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Form Semantics:** Leverages native `<form>` elements and input components. No custom ARIA roles or keyboard handlers are required.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Missing Form Identifier:**
>    If the form does not have an `id` attribute and `data-ashlar-autosave` is empty, `_getStorageKey` returns `null`. The component logs a console warning and aborts initialization.
> 2. **Stale Drafts Overwriting Server Data:**
>    When the server renders updated database records, restoring an older draft from `localStorage` may overwrite fresh data. Prevent this by listening to the cancelable `ashlar-autosave:before-restore` event:
>    ```javascript
>    document.addEventListener('ashlar-autosave:before-restore', function (e) {
>        if (e.target.dataset.hasServerData === 'true') {
>            e.preventDefault();
>            localStorage.removeItem(e.target.ashlarAutosave.key);
>        }
>    });
>    ```
> 3. **Input Debounce Configured Per Form:**
>    The `data-ashlar-autosave-debounce-input` option applies to the entire form. Fields cannot have separate debounce timings.

---

## 7. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Form as form[data-ashlar-autosave]
    participant Component as autosave JS
    participant Storage as LocalStorage
    participant Sibling as Sibling (validate / slug)

    Note over Form, Storage: 1. Setup & Restore Phase
    Form->>Component: Mount Component
    Component->>Storage: getItem(storageKey)
    alt Draft Cache Exists
        Storage-->>Component: Return JSON state data
        Component->>Form: Dispatch ashlar-autosave:before-restore (Cancelable)
        alt Not defaultPrevented
            Component->>Form: Populate form inputs (populateForm)
            Component->>Form: Dispatch synthetic input & change events
            Form->>Sibling: Listeners detect input / change events
            Sibling->>Sibling: Trigger validation / slug updates
            Component->>Form: Dispatch ashlar-autosave:restored
        end
    end

    Note over User, Storage: 2. Capture Phase
    User->>Form: Change value / blur input
    Form->>Component: focusout / change event
    Component->>Storage: setItem(storageKey, serializedData)
    Component->>Form: Dispatch ashlar-autosave:saved

    Note over User, Storage: 3. Clear Phase
    User->>Form: Submit form / click clear button
    Form->>Component: submit / click clear
    Component->>Storage: removeItem(storageKey)
    Component->>Form: Dispatch ashlar-autosave:cleared
```

---

## 8. Related Components

- [`form.md`](./form.md) — Standard wrapping form context.
- [`autoresize.md`](./autoresize.md) — Pure CSS textarea auto-resizing (`field-sizing: content`) that intrinsically sizes restored textarea content.
- [`validate.md`](./validate.md) — Form validation component that reacts to the restored `change`/`input` events.
- [`persist.md`](./persist.md) — Lower-level storage utility primitive.
