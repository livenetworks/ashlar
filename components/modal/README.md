# modal

> Applied to a `<dialog data-ashlar-modal id="...">`, paired with a `<button data-ashlar-modal-for="...">` and dismiss buttons (`data-ashlar-modal-close`).
> On trigger `click`, it sets `data-ashlar-modal="open"`, calls `dialog.showModal()`, and adds `.ashlar-modal-open` to `document.body`.
> On dismiss `click` or native `Escape`, it sets `data-ashlar-modal="close"`, calls `dialog.close()`, and removes `.ashlar-modal-open`.

---

## 1. Philosophy & The Modal Mindset

In Ashlar, the core design principle is **Three-Layer Architecture** and **Component Isolation**. 

`modal` is a **Layer 1 Simple Component**. It manages ONLY the overlay panel state and dialog accessibility. It is completely isolated and unaware of sibling components, form logic, or data-fetching pipelines.

1. **State & Accessibility (JavaScript + native `<dialog>`)**: The `modal` script manages the binary `open` / `close` attribute contract (`data-ashlar-modal="open|close"`) and suppresses `<body>` scrolling (toggling the `.ashlar-modal-open` class on `<body>`). Focus placement, native focus trapping, ESC dismissal, and focus restoration are delegated to the native `<dialog>` element via `showModal()`/`close()`.
2. **The Content Root (HTML)**: The modal content root is structured in standard semantic HTML (such as `<dialog class="modal" data-ashlar-modal>`).
3. **Visual Presentation & Sizing (CSS)**: Overlay backdrops, sticky headers/footers, and scrollable body areas are styled using Vanilla CSS. Sizing variants (`modal-sm|md|lg|xl`) are applied via SCSS mixins on `> form`, keeping markup clean.
4. **Layer Separation (Coordinators)**: `modal` does NOT handle form submissions, auto-closing on AJAX success, validation error inspection, or DOM data population. Those responsibilities belong strictly to **Layer 2 Coordinators** (e.g. `ui-coordinator` or `data-coordinator`).

---

## 2. Minimal Blueprint

Triggers and modals are paired by ID. The overlay has `class="modal"` and `data-ashlar-modal`.

```html
<!-- Trigger: New (opens modal in "new" mode and resets form) -->
<button type="button"
        data-ashlar-modal-for="user-modal"
        data-ashlar-modal-mode="new"
        data-ashlar-fill-form="user-form">
    Add User
</button>

<!-- Trigger: Edit (opens modal in "edit" mode and fills form) -->
<button type="button"
        data-ashlar-modal-for="user-modal"
        data-ashlar-modal-mode="edit"
        data-ashlar-fill-form="user-form"
        data-ashlar-fill-id="42"
        data-ashlar-fill-name="Ada Lovelace">
    Edit User
</button>

<!-- Modal overlay -->
<dialog class="modal" data-ashlar-modal data-ashlar-modal-mode="new" id="user-modal">
    <form id="user-form" data-ashlar-form>
        <!-- Header with mode-conditional title -->
        <header>
            <h3 data-ashlar-fillable>
                <span data-ashlar-modal-when="new">Add User</span>
                <span data-ashlar-modal-when="edit">Edit User — <span data-ashlar-field="name"></span></span>
            </h3>
            <button type="button" data-ashlar-modal-close aria-label="Close">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
            </button>
        </header>
        
        <!-- Scrollable content -->
        <main>
            <input type="hidden" name="id">
            <label>Name <input type="text" name="name" autofocus></label>
        </main>
        
        <!-- Sticky footer -->
        <footer>
            <button type="button" data-ashlar-modal-close>Cancel</button>
            <button type="submit">Save</button>
        </footer>
    </form>
</dialog>
```

### Key Anatomy Rules
- **The Overlay (`data-ashlar-modal`)**: Driven by the value `"open"` (open) and `"close"` (closed).
- **The Trigger (`data-ashlar-modal-for="id"`)**: Placed on buttons/links to open target modal directly.
- **The Mode Switch (`data-ashlar-modal-mode="new|edit"`)**: Transferred from trigger to modal on click. Displays child elements with matching `[data-ashlar-modal-when="new|edit"]`. Automatically resets to `"new"` upon closing.
- **The Dismiss button (`data-ashlar-modal-close`)**: Placed on cancel or close buttons to request close.
- **Focus Override (`autofocus`)**: Place on any form field to override default focus placement on open.

---

## 3. Declarative API & State Contract

State changes are driven declaratively via the `data-ashlar-modal` attribute (`"open"` / `"close"`). **The HTML attribute is the sole source of truth.**

Coordinators and external scripts request state changes by dispatching request events, writing the attribute on the modal element, or calling the instance attribute-bridge methods:

```js
const modal = document.getElementById('user-modal');

// Request open via event
modal.dispatchEvent(new CustomEvent('ashlar-modal:request-open', { bubbles: true }));

// Or set attribute directly
modal.setAttribute('data-ashlar-modal', 'open');

// Or via instance attribute-bridge methods
modal.ashlarModal.open();
modal.ashlarModal.close();
modal.ashlarModal.toggle();

// Read-only state query
const isOpen = modal.ashlarModal.isOpen; // Returns true/false
```

### Attributes
- `data-ashlar-modal`: Placed on the overlay element. Value `"open"` = open; `"close"` = closed.
- `data-ashlar-modal-for="id"`: Placed on trigger elements referencing the modal ID.
- `data-ashlar-modal-mode="new|edit"`: Placed on trigger elements or modal dialog to specify mode (toggles `[data-ashlar-modal-when="new|edit"]` child elements).
- `data-ashlar-modal-close`: Placed on any close trigger inside the modal.

---

## 4. Transition & Command Events

All events bubble (`bubbles: true`). The dispatch target is the overlay element. Every event's `detail` carries `{ modalId, target }`.

| Event | Direction | Cancelable | Dispatched / Handled When |
|---|:---:|:---:|---|
| **`ashlar-modal:request-open`** | Listens | No | Command event sent by coordinators/triggers to open the modal. |
| **`ashlar-modal:request-close`** | Listens | No | Command event sent by coordinators/triggers to close the modal. |
| **`ashlar-modal:before-open`** | Emits | **Yes** | Dispatched before opening. Calling `event.preventDefault()` cancels the transition. |
| **`ashlar-modal:open`** | Emits | No | Dispatched after modal is active, body scroll locked, and initial focus set. |
| **`ashlar-modal:before-close`** | Emits | **Yes** | Dispatched before closing. Calling `event.preventDefault()` cancels the close transition. |
| **`ashlar-modal:close`** | Emits | No | Dispatched after modal is closed, scroll locks released, and focus restored. |

```js
// Example: Block close transition if form has unsaved changes
const modal = document.getElementById('user-modal');
modal.addEventListener('ashlar-modal:before-close', (e) => {
    if (formIsDirty()) {
        e.preventDefault(); // Cancels transition and reverts attribute to "open"
    }
});
```

---

## 5. Visual Sizing & SCSS Mixins

Do not use visual layout utility classes in your markup. Apply structural sizing variants inside your SCSS to the modal form element:

| Mixin | `max-width` | Ideal For |
|---|---|---|
| `@include modal-sm;` | `28rem` | Simple confirms, single-field inputs |
| `@include modal-md;` | `32rem` | Standard 2-4 field forms (Default) |
| `@include modal-lg;` | `42rem` | Wide multi-column forms, data lists |
| `@include modal-xl;` | `48rem` | Detail previews, large forms |

```scss
// Apply in project SCSS
.ashlar-modal {
    @include modal-overlay;

    > form {
        @include modal-panel;
        @include modal-md; // default
    }
    
    &#user-modal > form {
        @include modal-lg; // Override specific modal width
    }
}
```

---

## 6. Hash Addressing & Deep-Linking

Any modal with an `id` is hash-addressable (e.g. `#user-modal` or `#user-modal:42`).
Coordinators (such as `ui-coordinator`) intercept hash changes, request modal opening, and coordinate data fetching / form populating via `ashlar-fill`. Modal lifecycle events (`ashlar-modal:open`, `ashlar-modal:close`) emit `{ modalId, target }`.

---

## 7. Related
- **[`confirm`](../confirm/README.md)** — Two-click inline confirm actions (lightweight alternative for single-element actions).
- **[`form`](../form/README.md)** — Form serialization and submission pipeline.
- **[`validate`](../validate/README.md)** — Declarative field-level constraints and visual errors.

---

## 🔧 Internals

Source: `components/modal/src/modal.js` (native `<dialog>`-backed). `modal` operates autonomously: trigger buttons (`data-ashlar-modal-for`), dismiss buttons (`data-ashlar-modal-close`), and native ESC cancellation are handled directly by the component without requiring external coordinators. Mode switching (`data-ashlar-modal-mode="new|edit"`) is synchronized declaratively from triggers to modal dialogs.

### Single source of truth

`data-ashlar-modal` is the only state. `_syncAttribute(el)` (wired via `registerComponent`'s `onAttributeChange`) is the sole place open/close side effects happen — instance methods like `open()`, `close()`, and `toggle()` set the attribute directly. Cancellation is attribute-revert: if `ashlar-modal:before-open`/`before-close` is prevented, the handler writes the attribute back to its prior value, which the same no-op guard (`shouldBeOpen === instance.isOpen`) swallows on the resulting mutation.

### Open / close

Open: cancelable `:before-open` → `instance.isOpen = true` → `body.ashlar-modal-open` class → `el.showModal()` (native `<dialog>` — top-layer stacking and backdrop are the platform's) → focus priority `[autofocus]` → first non-disabled input/select/textarea → first link/button, each filtered through `isVisible` → `:open`.

Close: cancelable `:before-close` (skipped for native close where dialog has already closed) → `instance.isOpen = false` → `el.close()` (native — restores focus to the pre-open `document.activeElement` automatically) → if no other `[data-ashlar-modal="open"]` remains, remove `body.ashlar-modal-open` → `:close`.

### ESC & native close handling

Not a custom keydown listener — the native `<dialog>` fires its own `cancel` event on ESC. `_onCancel` calls `preventDefault()` (so the dialog doesn't close ahead of the attribute-driven flow) and writes `data-ashlar-modal="close"`, routing ESC through the cancelable `before-close` lifecycle path. Furthermore, `_onClose` listens to the native `close` event (fired when `<form method="dialog">` is submitted or `dialog.close()` is called), resynchronizing `data-ashlar-modal="close"` and releasing scroll locks without stranded UI state.

### Trigger/close wiring

`modal` registers delegated document click handling for `[data-ashlar-modal-for="id"]` triggers, opening the target modal autonomously. Inside the modal, dismiss clicks (`[data-ashlar-modal-close]`) set `data-ashlar-modal="close"`. The instance also listens for `ashlar-modal:request-open`/`request-close` on the modal element itself.

### Destroy

Removes command listeners (`request-open`, `request-close`, `cancel`, `click`), unregisters the global trigger listener when all instances are removed, releases the body scroll-lock class if this was the last open modal, and deletes the instance.
