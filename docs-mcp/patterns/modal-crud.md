---
name: modal-crud
classification: pattern
status: stable
domain: frontend
summary: Shared create and edit modal flow with declarative form prefill, automatic action rewriting, and zero custom coordinator JS.
source: demo/spa/src/packages/packages.html, demo/spa/src/tenants/tenants.html
tags: [patterns, modal, crud, form, fill, declarative]
---

# 🪟 modal-crud

---

## 1. Problem & Context

In data management interfaces (such as admin index tables for packages, tenants, users, or tags), creating new entities and editing existing rows frequently share identical input controls.

The `modal-crud` pattern uses a **single `<form>` inside a `<dialog data-ashlar-modal>`** to serve both Create and Edit operations:
- **Zero Coordinator JS:** Edit values are stamped declaratively on each row's trigger button via `data-ashlar-fill-*` and `data-ashlar-modal-*`.
- **Automatic Form Reset:** Clicking "Create" opens the modal with an empty payload, resetting the form and switching `data-ashlar-modal-mode="new"`.
- **Automatic Prefill:** Clicking "Edit" populates form inputs and sets `data-ashlar-modal-mode="edit"`.
- **Dynamic Header:** `<h3 data-ashlar-fillable>` toggles display titles between `<span data-ashlar-modal-when="new">` and `<span data-ashlar-modal-when="edit">`.
- **Modal vs Dedicated Route (Hash Triggers):** For smaller/focused entities, Ashlar prescribes in-place modal editing over navigating away to a separate full-page route (e.g. `/entity/:id/edit`). To preserve deep-linkability, URL sharing, and browser history without full-page reloads, triggers may be authored as anchor tags (`<a href="#modal-id">`) while retaining the full declarative `data-ashlar-modal-*` and `data-ashlar-fill-*` contract.

---

## 2. Complete HTML Markup

### Base HTML Markup

```html
<!-- Main Table -->
<div class="table-container">
    <table>
        <thead>
            <tr>
                <th>Name</th>
                <th>Max Users</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Pro Plan</td>
                <td>50</td>
                <td><span class="badge success">Active</span></td>
                <td>
                    <!-- Declarative Edit Trigger (Button) -->
                    <button type="button" 
                            class="btn btn-sm btn-soft"
                            data-ashlar-modal-for="package-modal"
                            data-ashlar-modal-name="Pro Plan"
                            data-ashlar-fill-form="package-form"
                            data-ashlar-fill-id="42"
                            data-ashlar-fill-name="Pro Plan"
                            data-ashlar-fill-max-users="50"
                            data-ashlar-fill-is-active="1">
                        Edit
                    </button>

                    <!-- Declarative Edit Trigger (Hash Anchor Variant) -->
                    <!-- Used when modal state must reflect in the URL hash for deep-linking without a dedicated edit page -->
                    <a href="#package-modal"
                       class="btn btn-sm btn-soft"
                       data-ashlar-modal-for="package-modal"
                       data-ashlar-modal-mode="edit"
                       data-ashlar-fill-form="package-form"
                       data-ashlar-fill-id="42"
                       data-ashlar-fill-name="Pro Plan"
                       data-ashlar-fill-max-users="50"
                       data-ashlar-fill-is-active="1">
                        Edit (Hash Link)
                    </a>
                </td>
            </tr>
        </tbody>
    </table>
</div>

<!-- Create Trigger (No fill payload -> resets form) -->
<button type="button" 
        class="btn"
        data-ashlar-modal-for="package-modal"
        data-ashlar-fill-form="package-form">
    New Package
</button>

<!-- Shared Modal Dialog -->
<dialog class="ashlar-modal" data-ashlar-modal data-ashlar-modal-mode="new" id="package-modal" aria-labelledby="package-modal-title">
    <form data-ashlar-form="package-form" id="package-form" data-ashlar-data-coordinator-scope="packages" method="post" action="/api/packages" data-ashlar-form-action-edit="/api/packages/:id">
        <input type="hidden" name="id">
        
        <header>
            <h3 id="package-modal-title" data-ashlar-fillable>
                <span data-ashlar-modal-when="new">New package</span>
                <span data-ashlar-modal-when="edit">Edit package — <span data-ashlar-field="name"></span></span>
            </h3>
            <button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
        </header>
        
        <main>
            <div class="form-element">
                <label for="pkg-name">Package Name</label>
                <input type="text" id="pkg-name" name="name" required>
            </div>

            <div class="form-element">
                <label for="pkg-users">Max Users</label>
                <input type="number" id="pkg-users" name="max_users" data-ashlar-fill-as="maxUsers" required>
            </div>

            <div class="form-element">
                <input type="hidden" name="is_active" value="0">
                <label class="pill-switch">
                    <input type="checkbox" name="is_active" value="1" data-ashlar-fill-as="isActive">
                    <span>Active Plan</span>
                </label>
            </div>
        </main>
        
        <footer>
            <button type="button" class="btn btn-ghost" data-ashlar-modal-close>Cancel</button>
            <button type="submit" class="btn">Save Changes</button>
        </footer>
    </form>
</dialog>
```

---

## 3. Included Components

| Component | Role in the Pattern |
|---|---|
| [`modal`](../components/modal.md) | Manages native `<dialog>` overlay, visibility, and mode state |
| [`ashlar-fill`](../components/fill.md) | Listens to trigger clicks and fills form controls from `data-ashlar-fill-*` |
| [`form`](../components/form.md) | Rewrites form action / method between `POST` and `PUT` on edit |
| [`validate`](../components/validate.md) | Encapsulated field validation before submission |

---

## 4. Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Trigger as Edit Button [data-ashlar-fill-*]
    participant Fill as ashlar-fill Engine
    participant Modal as modal (<dialog>)
    participant Form as form (<form>)

    User->>Trigger: Click "Edit"
    Trigger-->>Modal: data-ashlar-modal-for="package-modal"
    Modal->>Modal: setAttribute('data-ashlar-modal', 'open')
    Modal->>Modal: setAttribute('data-ashlar-modal-mode', 'edit')
    Modal->>Modal: fill [data-ashlar-fillable] title
    Trigger-->>Fill: data-ashlar-fill-form="package-form"
    Fill->>Form: populate inputs from data-ashlar-fill-*
    Form->>Form: rewrite action to /api/packages/42 (PUT)
```

---

## 5. Common Pitfalls

> [!CAUTION]
> 1. **CamelCase Dataset Keys:** `data-ashlar-fill-max-users` maps to `maxUsers` in the JS dataset. If the input name has underscores (`name="max_users"`), supply `data-ashlar-fill-as="maxUsers"` on the input to match.
> 2. **Fillable Header Slot:** Non-form display text (e.g. modal title) must carry `data-ashlar-fillable` with inner `<span data-ashlar-field="...">` to receive values from `data-ashlar-modal-*` attributes.
> 3. **Hidden Inputs for Checkboxes:** Standalone checkboxes submit nothing when unchecked. Always include `<input type="hidden" name="is_active" value="0">` immediately preceding the checkbox.
> 4. **Anchor Triggers vs Buttons:** While `<button type="button">` is the default for local overlays, `<a href="#modal-id">` is explicitly authorized when the modal state must be deep-linked into the URL hash fragment. `modal` and `ashlar-fill` delegate by attribute selector (`[data-ashlar-modal-for]`, `[data-ashlar-fill-form]`), fully honoring both element types.

---

## 6. Related Patterns & Components

- [`data-table-sync`](./data-table-sync.md) — Synchronized table search, filter, and pagination.
- [`modal`](../components/modal.md) — Modal dialog component reference.
- [`ashlar-fill`](../components/fill.md) — Form population helper.
