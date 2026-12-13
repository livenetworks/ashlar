# ashlar-fill

> Applied declaratively to clickable triggers (`<button data-ashlar-fill-form="formId" data-ashlar-fill-key="value">`). It catches delegated document click events, normalizes `data-ashlar-fill-*` attributes into a payload object, and invokes targeted dispatch via `Ashlar.ashlarFill()` to fire `ashlar-fill` CustomEvents directly at the addressed form or container. It manages no form validation, modal toggling, or backend storage, serving strictly as an event-driven DOM field populator.

---

## 1. Philosophy

`ashlar-fill` is the declarative trigger layer for filling forms and display
regions from a click. It converts flat `data-ashlar-fill-*` attributes on any
clickable element into a fan-out `ashlarFill()` call — no JS coordinator required
for the common case.

The underlying primitive is `window.Ashlar.ashlarFill(container, record)`, which
dispatches `ashlar-fill` at every `[data-ashlar-form]` and `[data-ashlar-fillable]`
descendant. `ashlar-fill` is the module that wraps a click listener around that
primitive so you can drive it entirely from HTML.

### Why a dispatcher function, not a document broadcast

`ashlar-fill` events are addressed by **dispatch target**, not by payload
filtering. The DOM has no multicast — an event must be born at one node — so
there are two possible addressing models:

1. **Broadcast**: dispatch once at `document` with the target id in `detail`,
   and every consumer subscribes globally and filters "is this for me?".
2. **Targeted dispatch** (ours): dispatch the event directly at the addressed
   element — the DOM tree is the routing infrastructure, `e.target` IS the
   address.

Targeted dispatch wins on three counts. Scaling cost is inverted: with
broadcast every fillable on the page pays a global filter on every fill
anywhere; with targeted dispatch only the addressed element's listener runs,
and its "digest only if addressed to me" guard is an identity check
(`e.target === self.dom` in form), not a string comparison. Containment
addressing: `ashlarFill(modalEl, record)` fills everything *inside* the modal —
form plus display fillables — without the producer knowing a single id, which
a flat id-addressed broadcast cannot express. Single payload contract: the
`record ?? null` normalization (null = reset) and `bubbles: true` are defined
in one place, shared by every producer (the declarative click trigger,
`ui-coordinator`, store-sync coordinators).

So `ashlarFill()` is not an imperative bypass of the event model — it IS the
event dispatcher. The targeted fan-out loop and the payload contract have to
live somewhere; the helper is that single canonical place.

### Nested fillables

A fillable owns the `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show` and `data-ashlar-class` elements below it, up to the next `[data-ashlar-fillable]` or keyed `renderList` row.
`ashlarFill` dispatches `ashlar-fill` at every fillable, so a nested one is filled by its own event and the outer fillable does not write into it. The same
boundary applies when the record is `null`: only the owned fields are cleared. `[data-ashlar-form]` is not a boundary; a form is filled by `name`.

---

## 2. Minimal Blueprint

```html
<!-- Trigger: data-ashlar-fill-form points to the form id.
     data-ashlar-fill-<key> attributes become the record. -->
<button
    data-ashlar-fill-form="event-form"
    data-ashlar-fill-event-id="42"
    data-ashlar-fill-title="Annual Conference"
>Edit</button>

<!-- Target form -->
<form id="event-form" data-ashlar-form>
    <input name="eventId" type="hidden">
    <input name="title">
    <button type="submit">Save</button>
</form>
```

When the button is clicked:
1. `ashlar-fill` reads `dataset.ashlarFillForm` → locates `#event-form`.
2. Builds record `{ eventId: "42", title: "Annual Conference" }` from all
   `data-ashlar-fill-*` keys (excluding the reserved `form` and `store` suffixes).
3. Calls `window.Ashlar.ashlarFill(form, record)`.
4. `form` receives `ashlar-fill` → calls `this.fill(record)`.

No payload attributes → `ashlarFill(form, null)` → form resets (calls `this.reset()`).

---

## 3. Attribute Reference

| Attribute | Placement | Description |
|---|---|---|
| `data-ashlar-fill-form="<id>"` | Any clickable element | Required. ID of the target `<form>`. |
| `data-ashlar-fill-<key>="<value>"` | Same element | Becomes `record[camelKey]`. Kebab-case is camelCased by the browser dataset API: `data-ashlar-fill-event-id` → key `eventId`. |

**Reserved suffixes** (ignored, never put in the record):
- `form` (`data-ashlar-fill-form`) — the target form id
- `store` (`data-ashlar-fill-store`) — reserved for a future store-source seam

---

## 4. Composing with `data-ashlar-modal-for` and `data-ashlar-modal-mode`

`ashlar-fill` intentionally does NOT call `e.preventDefault()`. A trigger may carry both `data-ashlar-fill-form` and `data-ashlar-modal-for` (as well as `data-ashlar-modal-mode="new|edit"`) — both document listeners fire on the same click independently. Triggers can be authored on `<button>` elements or `<a href="#...">` anchor links.

```html
<!-- One button opens the modal in "edit" mode AND fills the form -->
<button type="button"
    data-ashlar-modal-for="event-modal"
    data-ashlar-modal-mode="edit"
    data-ashlar-fill-form="event-form"
    data-ashlar-fill-event-id="42"
    data-ashlar-fill-title="Annual Conference"
>Edit</button>

<!-- New button opens the modal in "new" mode AND resets the form -->
<button type="button"
    data-ashlar-modal-for="event-modal"
    data-ashlar-modal-mode="new"
    data-ashlar-fill-form="event-form"
>New Event</button>
```

Order of side-effects per click (both listeners are on `document`):
1. `modal` click listener → transfers `data-ashlar-modal-mode` and opens modal (`data-ashlar-modal="open"`).
2. `ashlar-fill` click listener → extracts attributes and calls `Ashlar.ashlarFill(form, record)` (or `ashlarFill(form, null)` when no attributes are present, resetting the form for "new" mode).

---

## 5. Composing with ashlar-table row templates

Because `fillTemplate()` now interpolates `{{ key }}` in **element attribute
values** (not only text nodes), per-row trigger data stamps cleanly into
`data-ashlar-fill-*` attributes at clone time:

```html
<template data-ashlar-template="events-row">
    <tr data-ashlar-table-row>
        <td>{{ title }}</td>
        <td>
            <ul>
                <li>
                    <button
                        data-ashlar-modal-for="event-modal"
                        data-ashlar-fill-form="event-form"
                        data-ashlar-fill-event-id="{{ id }}"
                        data-ashlar-fill-title="{{ title }}"
                        aria-label="Edit"
                    >
                        <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-edit"></use></svg>
                    </button>
                </li>
            </ul>
        </td>
    </tr>
</template>
```

`{{ id }}` and `{{ title }}` are replaced by `fillTemplate()` when `ashlar-table`
clones the row. The resulting static attributes are then read by `ashlar-fill` on
click — no coordinator needed. This is the canonical pattern for table rows
that open a modal with pre-filled data.

---

## 6. When NOT to use `ashlar-fill` (use the coordinator instead)

`ashlar-fill` is click-triggered. Use `window.Ashlar.ashlarFill(container, record)`
directly in a coordinator when the fill is programmatic and not driven by a
user click — for example, when a conflict-resolution handler writes a remote
record into the form:

```js
// Coordinator — store-driven fill after sync conflict
storeEl.addEventListener('ashlar-data-store:sync-conflict', function (e) {
    window.Ashlar.ashlarFill(modalEl, e.detail.serverRecord);
    modalEl.dataset.ashlarModalMode = 'edit';
    modalEl.setAttribute('data-ashlar-modal', 'open');
});
```

Decision rule:

| Trigger | Use |
|---|---|
| User clicks a button or table row action | `data-ashlar-fill-form` + `data-ashlar-fill-*` (declarative) |
| Programmatic / store-event-driven | `window.Ashlar.ashlarFill(container, record)` in coordinator |

---

## 7. Integration & Source Files

- **Unified Bundle** — loaded automatically with the main bundle:
  ```html
  <script src="dist/ashlar.iife.js" defer></script>
  ```
- **Standalone IIFE** — for lightweight pages:
  ```html
  <script src="components/fill/fill.js" defer></script>
  ```
- **Active Source (ESM)**: `components/fill/src/fill.js`

---

## Related

- **[`form`](../form/README.md)** — the fill target; `data-ashlar-fill-as` decoupled key.
- **[`modal`](../modal/README.md)** — `data-ashlar-modal-*` display namespace fill.
- **[`docs/architecture/data-flow.md §5.7`](../../docs/architecture/data-flow.md)** — `ashlarFill` primitive reference.
- **[`components/core/README.md`](../core/README.md)** — `ashlarFill`, `fillTemplate`, `populateForm` helpers.
