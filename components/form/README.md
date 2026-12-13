# form

> Applied to a native `<form data-ashlar-form action="..." method="...">`. It listens for `ashlar-fill` events carrying a record payload:
> populating matching controls (`[name="key"]`) and dispatching synthetic `input`/`change` events to update dependent components.
> On edit workflows, it updates `form.action` and ensures an `<input type="hidden" name="_method" value="PUT">` exists for RESTful
> method spoofing, without intercepting native form submission.

---

## 1. Philosophy

1. **Populate, don't orchestrate.** `form` writes values into the form
   on `ashlar-fill` and dispatches synthetic `input`/`change` events so
   reactive consumers (`validate`, `slug`) react in sync. It
   keeps no validation state and no submit-button logic.
2. **Native submit, always.** Forms MUST carry a real `action` and
   `method` in HTML. Without JavaScript they do a normal native submit.
   PUT/DELETE ride on POST via an auto-ensured hidden `_method` input
   (Laravel method spoofing) — `form` never serializes data, never
   dispatches a submit event, and never listens for `submit` at all.
3. **Transport is someone else's job.** Ajax interception (if wanted) is
   a separate component's concern — it listens to the native `submit`
   event itself. Validation is owned by the browser's constraint
   validation plus `validate` for field error display and the submit
   gate — a form with at least one `data-ashlar-validate` field gets
   `novalidate` injected automatically and the first such field attaches
   the form's submit gate; a form with none keeps native validation as
   the default.

---

## 2. Minimal Blueprint

```html
<form id="user-form" data-ashlar-form action="/users" method="post">
	<div class="form-element">
		<label for="username">Username</label>
		<input id="username" name="username" required data-ashlar-validate>
		<ul data-ashlar-validate-errors>
			<li hidden data-ashlar-validate-error="required">Username is required</li>
		</ul>
	</div>

	<ul class="form-actions">
		<li><button type="button" data-ashlar-modal-close>Cancel</button></li>
		<li><button type="submit">Save</button></li>
	</ul>
</form>
```

> [!WARNING]
> Always set `type="button"` on Cancel buttons. Otherwise the browser
> defaults to `type="submit"` and triggers a real submit.

---

## 3. Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-form` | `<form>` | Initializes the coordinator. |
| `data-ashlar-form-action-edit` | `<form>` | Opt-in RESTful action routing. See below. |
| `data-ashlar-form-action-method="PUT"` | `<form>` | Override verb for `_method` (default `PUT`). Requires `data-ashlar-form-action-edit`. |
| `data-ashlar-data-coordinator-scope` | `<form>` | Opt-in local-first write path, carried by the form but read by `data-coordinator`. Empty = nearest ancestor `[data-ashlar-data-coordinator]`. Named = explicit coordinator override. Intercepts submit; incompatible with native/ajax submit on the same form. |

### JS API

Access the instance directly via the `ashlarForm` property on the form
element:

```javascript
const form = document.getElementById('user-form');

// Bulk populate fields by name (fires synthetic input/change events)
form.ashlarForm.fill({ username: 'dalibor', role: 'admin' });

// Clean up listeners and destroy the instance
form.ashlarForm.destroy();
```

---

## 4. DOM Events

### Emitted

`form` emits no custom events.

### Received

| Event | Payload | Description |
| :--- | :--- | :--- |
| `ashlar-fill` | `record \| null` | Canonical fan-out fill. `detail` → `this.fill(detail)` + apply action mode; `null` → native `form.reset()`. Guarded: only handled when `e.target === self.dom`. |

---

## 5. RESTful action routing (create vs. edit)

For Laravel REST backends, `form` can rewrite `form.action` and inject
a hidden `_method` input driven off the fill record — no coordinator JS,
no second click listener.

**Opt-in:** add `data-ashlar-form-action-edit` to the `<form>`. Forms without
this attribute are completely inert — this feature does not exist for
them.

### Attributes

| Attribute | On | Description |
| :--- | :--- | :--- |
| `data-ashlar-form-action-edit` | `<form>` | Opt-in. Empty value = RESTful default (`baseAction + '/' + id`). Non-empty value = template with `:id` placeholder. |
| `data-ashlar-form-action-edit="/path/:id"` | `<form>` | Template variant — `:id` is replaced with `encodeURIComponent(record.id)`. |
| `data-ashlar-form-action-method="PUT"` | `<form>` | HTTP verb written into `_method` on edit. Default: `PUT`. |

> The `<input name="_method">` is auto-ensured — do not author it
> manually. `form` creates it on first fill if absent, or reuses the
> existing one.

### Behavior

| Fill state | `form.action` | `<input name="_method">` |
| :--- | :--- | :--- |
| Edit (record with `id`) | Rewritten to edit URL | `PUT` (or custom verb) |
| New (`null` detail) | Restored to base action | `''` (empty — Laravel ignores) |

### Examples

```html
<!-- Minimal: baseAction + '/' + id -->
<form data-ashlar-form action="/packages" data-ashlar-form-action-edit>

<!-- Custom template -->
<form data-ashlar-form action="/packages" data-ashlar-form-action-edit="/packages/:id">

<!-- Custom verb -->
<form data-ashlar-form action="/packages"
      data-ashlar-form-action-edit="/packages/:id"
      data-ashlar-form-action-method="PATCH">
```

> [!NOTE]
> This feature only rewrites `action`/`_method`. The actual HTTP request
> (native submit or ajax) is out of scope for `form`.

---

## 6. What form does NOT do

- **No transport.** It does not make XHR/fetch requests. Submit is
  native HTML; ajax interception (if desired) belongs to a separate
  component that listens to the native `submit` event.
- **No serialization, ever.** There is no `serializeForm` call inside
  `form`, no `ashlar-form:submit-record` event, no JSON payload — scoped
  forms are serialized by the claiming `data-coordinator`, not by
  `form`.
- **No validation orchestration, no submit listener at all.** `form`
  never dispatches `ashlar-validate:request-validate`, never calls
  `preventDefault()`, and never touches `novalidate` — all of that is
  entirely [`validate`](../validate/README.md)'s job (see its
  README §Philosophy). Claiming a valid submit for the write pipeline
  (scoped forms only) is `data-coordinator`'s job (native `submit`,
  bubble phase, its own `preventDefault()`) — `form` plays no role in
  that decision either.

---

## 5b. Local-first write routing (`data-ashlar-data-coordinator-scope`)

A form carrying `data-ashlar-data-coordinator-scope` becomes the universal write entry
point for local-first/SPA pages. The `submit` event is intercepted at
three possible rungs, and whichever rung claims it decides the archetype:

1. **Nobody** — native browser submit to `action` (+ `_method`), SSR.
2. **`ajax`** — fetch to `action`, page stays put (progressive
   enhancement). `ajax` explicitly skips forms carrying
   `data-ashlar-data-coordinator-scope` (see the `ajax` README).
3. **`data-coordinator`** — a form with `data-ashlar-data-coordinator-scope` has its
   valid submit left native; `form` never intercepts it beyond the
   validation gate (§7 below). The nearest ancestor
   `[data-ashlar-data-coordinator]` (or the named coordinator, if
   `data-ashlar-data-coordinator-scope="name"`) listens for the native `submit` on
   `document` (bubble phase), claims it with `preventDefault()` once its
   own scope/containment matches, serializes the form itself, and routes
   it through the store → queue → connector write pipeline. See the
   `data-coordinator` README for the intake contract.

`validate`'s submit gate runs on every method — GET included, exactly
like the native browser validation it replaces. A search form nested
inside a coordinator with invalid `data-ashlar-validate` fields is blocked
the same as any other form; a form with no `data-ashlar-validate` fields has
no gate at all. `data-coordinator` reads the effective method
(`_method` input if present and non-empty, else the form's `method`
attribute) independently, purely to decide whether to claim the native
submit for the write pipeline (`POST` → create, `PUT`/`PATCH` → update) —
a `GET` form is never claimed, regardless of validity. `form` itself
stays coordinator-blind and validation-blind: it never serializes, never
dispatches a custom event, and never listens for `submit`.

---

## 7. Common Pitfalls

- **Setting `input.value` directly:** Doing `input.value = 'new'` is
  silent in the DOM. Neither validation nor layout systems will detect
  the change. **Always** use `form.ashlarForm.fill()` or manually dispatch an
  `input`/`change` event.
- **Expecting a submit event:** `form` never dispatches anything on
  submit — there is no `ashlar-form:submit` and no `ashlar-form:submit-record`
  either. Listen to the form's native `submit` event, or the resulting
  `ashlar-data-store:created`/`ashlar-data-store:updated` outcome, instead.

---

## 8. Integration & Source Files

- **Unified Bundle**: Loaded automatically with the main bundle:
  ```html
  <script src="dist/ashlar.iife.js" defer></script>
  ```
- **Standalone IIFE**: For lightweight pages, load the standalone,
  self-registering IIFE version:
  ```html
  <script src="components/form/form.js" defer></script>
  ```
- **Active Source (ESM)**: Development source is located at
  [components/form/src/form.js](./src/form.js).

---

## 🔧 Internals

Source: `components/form/form.js`. Instance state is minimal: `dom` (the form) and `_baseAction` (the `action` attribute captured once at init, restored on "new" mode). No validation index, no debounce, no submit-button bookkeeping — `form` does not orchestrate submission.

### `fill(data)`

Iterates `form.elements` writing by `name`: checkboxes get `.checked = Boolean(value)`, radios match `el.value === String(value)`, `select-multiple` sets `options[n].selected`, everything else sets `.value`. Each written element then dispatches exactly one synthetic event — `change` for `SELECT`/checkbox/radio, `input` otherwise (the `isChangeBased` discriminator). This mirrors the same discriminator `validate` uses for its own listener registration, so every field fires the event reactive consumers actually listen for — no double fires, no missed reactions.

### `ashlar-fill` handling

Guarded to `e.target === self.dom` (ignores bubbled `ashlar-fill` from nested `[data-ashlar-fillable]` children). A record calls `fill()` then `_applyActionMode(record)`; `null` calls `form.reset()` — the native `reset` event that fires from that call is what actually restores the base action (see below), not the `ashlar-fill` handler directly.

### Reset routing

The native `reset` event — whether from `form.reset()` above, a `<button type="reset">`, or any other trigger — always runs `_applyActionMode(null)`, restoring `_baseAction` and clearing `_method`. There is no synthetic input/change replay on reset and no `ashlar-form:reset-complete` event.

### Action-mode guard

`_applyActionMode` exits immediately on forms without `data-ashlar-form-action-edit` — unrelated forms are untouched by the reset/fill listeners' side effects.

### Relation to validate

Independent siblings, no imports between them. `validate` injects `novalidate` the moment its first field initializes (authors never write it by hand); a form with zero `data-ashlar-validate` fields keeps native validation as the default. `validate` has its own separate `reset` listener (clears field error classes / `_touched` state) — unrelated to `form`'s reset listener, which only handles action/`_method`.

---

## Related
- **[`validate`](../validate/README.md)** — Field-level validation and error display.
- **[`fill`](../fill/README.md)** — Fan-out fill event source.
