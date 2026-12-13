# toast

> Applied to a `<ul data-ashlar-toast>` live region. It listens on `window` for `ashlar-toast:enqueue` CustomEvents:
> on event, it clones the toast template, appends the `<li>` to the container, and starts a `setTimeout` auto-dismiss timer.
> On timeout or dismiss button click, it adds a `.closing` CSS class and calls `container.removeChild(li)` upon animation completion.

---

## 1. Philosophy & The Toast Mindset

In Ashlar, the core design principle is **decoupling**. Toasts are a pure application-level service.

1. **Zero-Markup Dispatch (JavaScript)**: Components and pages never import toast files or call imperative layout methods directly. To show a notification, any script or controller simply dispatches an `ashlar-toast:enqueue` event to the global `window` object.
2. **Central Coordination (The Service)**: A single viewport container (`[data-ashlar-toast]`) listens for these window-level events, builds card elements dynamically from templates, coordinates automatic 6-second exit timers, pauses timers on mouse hover, and destroys elements after animations.
3. **Decoupled Styling (CSS)**: Visual alert chrome, slide-in animations, and side-accent status colors are handled in Vanilla CSS. The library ships mixins like `@include toast-container` and `@include toast-card` for styling.

---

## 2. Minimal Blueprint

To enable toasts, simply place a single container `<ul>` in your HTML layout (typically right before the closing `</body>` tag).

```html
<!-- The Central Toast Container -->
<ul data-ashlar-toast data-ashlar-toast-timeout="6000" data-ashlar-toast-max="5" aria-live="polite" aria-atomic="false"></ul>
```

### Key Anatomy Rules
- **The Container (`data-ashlar-toast`)**: Creates the toast listener service.
- **Auto-Dismiss Timeout (`data-ashlar-toast-timeout="6000"`)**: Default dismissal duration in milliseconds. Use `0` for persistent notifications.
- **Max Stack size (`data-ashlar-toast-max="5"`)**: Evicts the oldest toast when the count exceeds the threshold.
- **ARIA (`aria-live`/`aria-atomic`)**: authored once on the container — the live region announces every appended/hydrated toast. Individual toast items never carry `role` or `aria-live`.

---

## 3. The Window API Contract

Toasts are triggered exclusively by dispatching CustomEvents on the global `window` object. **The window event is the sole contract.**

```js
// Dispatch a success notification
window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
    detail: { 
        type: 'success', 
        title: 'Saved', 
        message: 'Changes have been saved successfully.' 
    }
}));
```

### Enqueue Event Options (`ashlar-toast:enqueue`)
Pass options inside the event's `detail` object:

| Field | Type | Description |
|---|---|---|
| `type` | `success\|error\|warn\|info` | Toast category. Becomes the `<li>` class verbatim (`success`/`error`/`warn`/`info`); unrecognized or absent values render with no icon and neutral tone (documented degradation, not an error). |
| `title` | string | Optional card title. |
| `message` | string \| string[] | Card body content. Pass an array of strings to render a bulleted validation error list. |
| `timeout` | number | Dismissal timeout in ms. Use `0` to make it persistent. |

### Clear Event (`ashlar-toast:clear`)
Dismiss all active toasts in the viewport:
```js
window.dispatchEvent(new CustomEvent('ashlar-toast:clear'));
```

### Programmatic Instance Control
You can also enqueue or clear toasts directly on a specific container instance:
```js
const toastContainer = document.querySelector('[data-ashlar-toast]');

// Enqueue directly
toastContainer.ashlarToast.enqueue({
    type: 'info',
    title: 'Update Available',
    message: 'A new version has been downloaded.'
});

// Clear all active toasts in this container
toastContainer.ashlarToast.clear();
```

---

## 4. Toast Types & Tone

`type` drives CSS tone and icon selection only — nothing else. Recognized
values: `success`, `error`, `warn`, `info`. Each becomes the class on the
toast `<li>` (the card itself — no nested wrapper): the SSR path authors
`class="success"`, the dynamic path fills it via `data-ashlar-attr="class:type"`.
The SCSS maps the type class → color family (`.warn` → the `warning` family)
and shows the matching icon from the authored 4-icon list. An unrecognized or
omitted `type` renders with no icon and neutral tone — no JS whitelist.

There are no default titles. If `title` is omitted, the title element stays
empty and collapses (`:empty`) — the same rule applies to `message`.

---

## 5. Integration Patterns

### A. SSR-Rendered Flash Messages (Hydration)
For server-side frameworks (like Laravel, Rails, or ASP.NET), the server authors the full toast markup — icon, title, body, and close button are real HTML written by the backend template. `toast` only binds behavior on load: it wires the close button and starts the auto-dismiss timer. There is no template clone and no DOM replacement — the authored `<li>` is never touched, only queried:
```html
<ul data-ashlar-toast data-ashlar-toast-timeout="6000" data-ashlar-toast-max="5" aria-live="polite" aria-atomic="false">
	<li data-ashlar-toast-item class="success">
		<div class="icon">
			<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-circle-check"></use></svg>
		</div>
		<section class="content">
			<header>
				<strong class="title">Saved</strong>
				<button type="button" data-ashlar-toast-close aria-label="Close"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg></button>
			</header>
			<main class="body"><p>Changes have been saved successfully.</p></main>
		</section>
	</li>
</ul>
```
An optional per-item `data-ashlar-toast-timeout` overrides the container's default timeout (`0` = persistent — e.g. a blocking error the user must dismiss manually).

### B. Bulleted Validation Error Maps
To display a list of form validation errors inside a single toast, pass an array of strings to `message`:
```js
window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
    detail: {
        type: 'error',
        title: 'Validation Failed',
        message: ['Email is required.', 'Password is too short.']
    }
}));
```

### C. The Dynamic Template Is Authored Markup
The `ashlar-toast:enqueue` path renders from a `<template data-ashlar-template="ashlar-toast-item">`
that the page provides. `toast` ships no hidden runtime default — the
library never generates or injects this markup. Nest the `<template>` inside
your `[data-ashlar-toast]` container for scoped lookup (`cloneTemplateScoped`
resolves container-local templates first — the recommended placement), or
place it anywhere else in the document body for a global fallback. Copy
[`components/toast/template.html`](template.html) as your starting point — it is a
developer example to adapt, not a runtime artifact. Binding contract: the
root `<li>` carries `data-ashlar-toast-item` (eviction, clear, and hydration
address items by it; the JS stamps it defensively if omitted) plus
`data-ashlar-attr="class:type"` and NO static class (fill
sets the class via setAttribute, which would clobber an authored one);
`data-ashlar-field="title"` / `data-ashlar-field="message"` for text (the message element is addressed by `data-ashlar-field="message"`; array and error-map messages render as a list inside it); a
`data-ashlar-toast-when="{type}"` icon list if you want per-type icons. A missing
template fails loudly — `console.warn('[toast] Template "ashlar-toast-item"
not found')` at clone time, no silent fallback.

---

## 6. Integration & Source Files

- **Unified Bundle**: Loaded automatically with the main bundle:
  ```html
  <script src="dist/ashlar.iife.js" defer></script>
  ```
- **Standalone IIFE**: For lightweight pages, load the standalone, self-registering IIFE version:
  ```html
  <script src="components/toast/toast.js" defer></script>
  ```
- **Active Source (ESM)**: Development source is located at [components/toast/src/toast.js](./src/toast.js).

---

## 🔧 Internals

Source: `components/toast/toast.js`. One `AshlarToast` instance per `[data-ashlar-toast]` container; no reactive proxy, direct DOM manipulation.

### Build order matters

`_buildItem` calls `fill(fragment, data)` on the raw `DocumentFragment` *before* extracting `firstElementChild` — `fill()`'s `querySelectorAll` excludes its own root, so operating on the fragment (whose child is the `<li>`) is what lets `data-ashlar-attr="class:type"` land on the `<li>` itself. `classList.add('ashlar-enter')` must run *after* that `fill()` call, because `setAttribute('class', …)` clobbers the whole class attribute and would wipe a pre-added enter flag.

### Two build paths

`_buildItem` (dynamic, `ashlar-toast:enqueue`) clones the authored `<template data-ashlar-template="ashlar-toast-item">` via `cloneTemplateScoped` (container-local template wins over a document-global one) and runs `fill()`. `_hydrateLI` (SSR path, runs once per existing `[data-ashlar-toast-item]` at construction) never touches markup — it only queries inside the authored `<li>` to wire the close button and start the timeout. Excess authored items beyond `data-ashlar-toast-max` are removed (no exit animation) before hydration runs.

### Dismiss

`clearTimeout` → `classList.remove('ashlar-enter')` (defensive, in case dismissed before the enter animation's `requestAnimationFrame` fired) → `classList.add('ashlar-out')` → 200ms `setTimeout` → `removeChild`. `.ashlar-enter` only ever appears on JS-built items; SSR items render in their final state on first paint.

### Why no ARIA on individual items

Live-region semantics (`aria-live`, `aria-atomic`) live once on the container, authored by the consumer. Neither build path ever writes `role` or `aria-live` on an item — toast is a non-blocking surface by design, and a nested independent live region inside an already-live container risks double-announcement.

### Icon selection is pure CSS

The template authors all four icon variants as a `<ul>/<li data-ashlar-toast-when="...">` list, hidden by default; CSS shows the one matching the card's type class. JS holds no type→icon lookup table and never writes an icon `href`.

---

## Related
- **[`modal`](../modal/README.md)** — Viewport-blocking focus-gated dialogs.
- **[`confirm`](../confirm/README.md)** — Lightweight inline action confirmations.
