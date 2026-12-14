# toggle

> Applied to any collapsible panel element via `data-ashlar-toggle`, with triggers bound from anywhere in the DOM via `data-ashlar-toggle-for="id"`.
> It listens for trigger clicks and reacts to direct attribute mutations to toggle binary `open`/`close` state. The `data-ashlar-toggle`
> attribute is the single source of truth — automatically keeping `aria-expanded` and the `.open` CSS class in sync with zero JS height calculations or shadow state.

---

## 1. Philosophy & The Primitive Mindset

In Ashlar, the core design principle is **orthogonality**. Rather than creating heavy components that mix state, visual presentation, and layout, we separate them into isolated concerns:

1. **The State Machine (JavaScript)**: The `toggle` component (145 lines) only manages binary `open` / `close` state in the DOM and synchronizes ARIA accessibility. It does not own animations or visual geometries.
2. **The Visual Presentation (CSS)**: Visual transitions are handled in Vanilla CSS. The component synchronizes the `.open` class and `[data-ashlar-toggle="open"]` on the panel. CSS reads these selectors and runs transitions (e.g. height collapse or sliding drawers).
3. **Decoupled Binding (HTML)**: Triggers and panels are matched purely by ID. They can live anywhere in the DOM. Multiple triggers pointing to a single panel are supported natively, and all triggers stay perfectly synchronized.

---

## 2. Minimal Blueprint

Triggers and panels are bound via ID. A panel must have a unique `id` and the `data-ashlar-toggle` attribute.

```html
<!-- Trigger anywhere -->
<button data-ashlar-toggle-for="example-panel">Toggle Options</button>

<!-- Panel anywhere -->
<section id="example-panel" data-ashlar-toggle class="collapsible">
    <article class="collapsible-body">
        <p>This is smooth collapsible content.</p>
    </article>
</section>
```

### Key Anatomy Rules
- **The Panel (`data-ashlar-toggle`)**: The value `open` represents open; anything else (empty or `close`) represents closed.
- **The Trigger (`data-ashlar-toggle-for="id"`)**: Automatically intercepts clicks to toggle the panel. 
- **The Close Trigger (`data-ashlar-toggle-action="close"`)**: Forces the trigger to only close the panel (e.g. an "X" button inside a sidebar drawer).
- **The Body (`.collapsible-body`)**: Spacing and margins belong on `.collapsible-body > *` (applied by `theme/components/_toggle.scss`) rather than on `.collapsible` or `.collapsible-body` itself, so the grid item keeps `min-height: 0` and transitions cleanly to `0px` when collapsed.

---

## 3. The Declarative API & State Contract

There are no imperative JavaScript methods (like `open()` or `close()`) on the component instance. **The HTML attribute is the sole contract.** 

Triggers, sibling components, external scripts, and manual DevTools edits all change state by writing the attribute:

```js
const panel = document.getElementById('example-panel');

// Open the panel
panel.setAttribute('data-ashlar-toggle', 'open');

// Close the panel
panel.setAttribute('data-ashlar-toggle', 'close');

// Read-only state query (committed state tracker)
panel.ashlarToggle.isOpen; // Returns true/false
```

### Attributes
- `data-ashlar-toggle`: Placed on the panel to create the toggle instance.
- `data-ashlar-toggle-for`: Placed on triggers referencing the panel ID.
- `data-ashlar-toggle-action="open|close"`: Forces a trigger button to only open or only close the target.
- `data-ashlar-persist`: Saves the panel state individually in `localStorage`.
  - storage key: `ashlar:{id}:data-ashlar-toggle` (global by default).
- `data-ashlar-persist-scope="page"`: Opt-in, independent attribute. Scopes the storage key to the current pathname: `ashlar:{id}:{pagePath}:data-ashlar-toggle`. Same IDs on different pages then store separately.

---

## 4. Transition Events

All events bubble. `event.detail.target` is always the panel element.

| Event | Cancelable | Dispatched When |
|---|---|---|
| **`ashlar-toggle:before-open`** | **Yes** | After attribute flips to `"open"`, before transition starts. Calling `event.preventDefault()` cancels the transition and reverts the attribute. |
| **`ashlar-toggle:open`** | No | After panel is fully open, classes added, and ARIA synced. |
| **`ashlar-toggle:before-close`** | **Yes** | After attribute flips to `"close"`, before transition starts. Calling `event.preventDefault()` cancels the close and reverts the attribute. |
| **`ashlar-toggle:close`** | No | After panel is fully closed, classes removed, and ARIA synced. |

```js
// Example: Cancel open transition for unauthorized users
document.addEventListener('ashlar-toggle:before-open', (e) => {
    if (e.detail.target.id === 'secure-panel' && !currentUser.isAdmin) {
        e.preventDefault(); // Reverts attribute back to "close"
    }
});
```

---

## 5. Integration Patterns

### A. Sidebar Drawer
Combine the panel with the library's `@mixin sidebar-drawer` and add a close button inside the sidebar:
```html
<aside id="menu" data-ashlar-toggle data-ashlar-persist class="sidebar">
    <button data-ashlar-toggle-for="menu" data-ashlar-toggle-action="close">×</button>
</aside>
```

### B. Smooth Height Collapsible
Combine the panel with `.collapsible` (`components/toggle/toggle.scss` and `@mixin collapsible` in `theme/components/_toggle.scss`) and `.collapsible-body` to animate height cleanly:
```html
<section id="panel" data-ashlar-toggle class="collapsible">
    <div class="collapsible-body">
        <p>Content goes here...</p>
    </div>
</section>
```
When collapsed (`0fr`), `> *` and `.collapsible-body` enforce `overflow: hidden; min-height: 0;` so the track collapses to `0px`. When open (`&.open, &[data-ashlar-toggle="open"]`), `components/toggle/toggle.scss` switches `> *` and `.collapsible-body` to `overflow: clip` so expanded panels do not act as scroll containers or trap `position: sticky` elements.

### C. Dismissible Alert
Combine the alert card with `data-ashlar-persist` so that once the user closes the alert, it stays closed across page reloads:
```html
<div class="alert" id="promo-banner" data-ashlar-toggle="open" data-ashlar-persist>
    <p>Promo code active!</p>
    <button data-ashlar-toggle-for="promo-banner" data-ashlar-toggle-action="close">×</button>
</div>
```

---

## 6. Integration & Source Files

- **Unified Bundle**: Loaded automatically with the main bundle:
  ```html
  <script src="dist/ashlar.iife.js" defer></script>
  ```
- **Standalone IIFE**: For lightweight pages, load the standalone, self-registering IIFE version:
  ```html
  <script src="components/toggle/toggle.js" defer></script>
  ```
- **Active Source (ESM)**: Development source is located at [components/toggle/src/toggle.js](./src/toggle.js).

---

## Related
- **[`accordion`](../accordion/README.md)** — Single-open coordinator for toggle panels.
- **[`dropdown`](../dropdown/README.md)** — Menu wrapper adding click-outside/top-layer promotion.

---

## 🔧 Internals

Source: `components/toggle/toggle.js`. Imports `registerComponent`, `dispatch`, `dispatchCancelable` from `core` — no other library component. Persistence is declared, not imported: `registerComponent(...)` is passed `persist: { attr: DOM_SELECTOR, hashActive: null }`, and `persist` (a separate component) does the restoring/saving from outside.

### Instance state

| Field | Description |
|---|---|
| `dom` | The panel element |
| `isOpen` | Cache of the attribute, kept current by `_syncAttribute`; used only to skip no-op transitions and as a read-only convenience getter |

No cached trigger list, no saved previous-value for revert, no timer/queue — every attribute change runs the pipeline immediately. Triggers are re-queried document-wide on each state change; cheap because the matching set is typically 1-3 elements.

### Init

`registerComponent` scans for `[data-ashlar-toggle]`, watches `data-ashlar-toggle` mutations, and instantiates panels. Triggers are handled document-wide by a single delegated click listener. `AshlarToggle(dom)`:
1. **Persistence restore already happened** — if `data-ashlar-persist` is present, `persist`'s sink already wrote the saved value onto `data-ashlar-toggle` via `setAttribute`, synchronously, *before* this constructor runs (inside `findElements`, immediately before `el[attribute] = new ComponentClass(el)`). The mutation-delivery microtask for that write fires *after* the constructor has already set `el.ashlarToggle` and read `isOpen` from the (already-restored) attribute, so `_syncAttribute`'s `shouldBeOpen === instance.isOpen` guard finds them equal and no-ops — no spurious `:before-open`/`:open` during restore.
2. Reads the (possibly restored) attribute into `isOpen`, adds `.open` if true, calls `_syncTriggerAria` for the initial ARIA state.

No `:open`/`:close` event fires at init — the attribute is already in its final state; there's been no transition.

### Delegated trigger handling

A module-level `instances` Set tracks all initialized toggle panels. A single delegated `document` click listener (`_ensureClickListener`) intercepts clicks on `[data-ashlar-toggle-for]`: ignores modifier-key clicks, ignores disabled targets (`isTargetDisabled`), calls `preventDefault()`, resolves the target panel by ID, and writes `data-ashlar-toggle` — `"open"`/`"close"` for an explicit `data-ashlar-toggle-action`, or the inverse of the current value for the default toggle action. There are no per-trigger event listeners or stashed handlers.

### `_syncAttribute` — the transition pipeline

Runs only when the mutated element already has an `ashlarToggle` instance (a brand-new element getting the attribute takes the init/upgrade path instead, via `findElements`, not a transition). Order, for the "open" direction (close mirrors it):

1. `dispatchCancelable('ashlar-toggle:before-open')` — listeners see `isOpen` at its **pre-transition** value.
2. If canceled: revert the attribute to `'close'` and return. The revert re-fires the observer, but `isOpen` was never changed, so the second pass is a no-op — no loop, no duplicate event.
3. `isOpen = true`, `.open` class added.
4. `_syncTriggerAria(el, true)` — before the post-event, so `:open` listeners see settled ARIA.
5. `dispatch('ashlar-toggle:open')`.

Persistence is not a step in this pipeline — `persist`'s save handler is wired separately via `observeAttributes([DOM_SELECTOR], ...)` and reacts to the `data-ashlar-toggle` mutation on its own, after this function returns.

### `_syncTriggerAria`

Document-scoped `querySelectorAll('[data-ashlar-toggle-for="<id>"]')`, sets `aria-expanded` on each match — document-scoped because triggers can live anywhere relative to their panel. Drives both screen-reader state and the CSS chevron rotation rule in `theme/components/_toggle.scss`. Called from init and every transition.

### Persistence

Key: `ashlar:{id}:data-ashlar-toggle` (global by default), or `ashlar:{id}:{pagePath}:data-ashlar-toggle` when `data-ashlar-persist-scope="page"` is present, so the same panel `id` on two routes can be made to store independently (`_resolveKey` in `persist/src/persist.js`). The sink wraps `localStorage` in `try/catch` and swallows failures silently (private browsing, quota, disabled storage) — toggle keeps working without persistence, no error surfaces.

### Destroy

Guards double-destroy, removes request listeners (`ashlar-toggle:request-open/close/toggle`), removes the instance from the module-level `instances` Set, unbinds the delegated `document` click listener if no instances remain (`_maybeRemoveClickListener`), and deletes `el.ashlarToggle`. Does **not** remove `data-ashlar-toggle` or the `.open` class — only the JS coupling is severed; the consumer removes markup state separately if a full teardown is wanted.

### What it deliberately does not do

No keyboard handling (ESC, Space/Enter on the panel), no outside-click, no focus management, no resize listener. Each is a separate concern owned by a wrapping component: `dropdown` (outside-click/resize), `modal` (focus trap), or project code.

### Cross-component contract

`accordion` and `dropdown` both reach in only through the public contract — listening for `ashlar-toggle:open`/`:close`, and writing `data-ashlar-toggle="..."` directly (never an instance method). `accordion` writes `'close'` on siblings from its wrapper listener; `dropdown` listens on its inner toggle and wires outside-click on `:open`, reverses on `:close`. Because the attribute is the only mutation path, cancelable events and persistence fire identically regardless of which caller changed the state — there is no private mutator to bypass the pipeline.
