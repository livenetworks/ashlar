# core

Shared helper module imported by all components — re-exported from
`components/core/index.js`. No DOM attribute, no constructor, no
MutationObserver. Source: `components/core/`.

## Helpers

core exposes helpers in these categories:

- **Templates** — clone and populate `<template>` fragments
- **Events & Lifecycle** — dispatch standard/cancelable CustomEvents; shared data-request cycle (`requestData`); `registerComponent` for MutationObserver-backed auto-init
- **DOM binding** — declarative data-attribute-driven rendering (`fill`, `renderList`, `fillTemplate`, `compileTokens`, `applyTokens`) and minimal child reordering (`reorderChildren`, `reorder.js`)
- **Forms & Inputs** — serialize/populate by field `name`, intercept input value getters/setters (`interceptValueProperty`)
- **Target & Event Predicates** — `shouldIgnoreClick`, `isTargetDisabled`, `isUsableTarget`, `isEditableTarget`
- **Reactivity & Batching** — microtask-coalesced render batcher (`createBatcher`) and development-only runaway-loop diagnostics (`loop-watch.js`)
- **Windowing** — sliding-window sparse cache for server-side virtualization (`createWindowCache`)
- **Virtual scroll** — which elements scroll the rows, which part of them is visible, and which records belong in the DOM (`createVirtualScroll`, `calculateVirtualWindow`, `keepScrollPosition`) (`virtual-scroll.js`)
- **Resize** — moving one edge of an element by pointer or arrow keys: lifecycle, clamped size, axis and edge (RTL aware), one update per frame (`createResize`) (`resize.js`)
- **Layout & Positioning** — viewport-aware positioning (`computePlacement`), measurement (`measureHidden`)
- **Hash codec** — namespaced URL fragment state (`hashParse`, `hashGet`, `hashSet`, `hashSortEncode`, `hashSortDecode`, `hashFilterEncode`, `hashFilterDecode`, `resolveHashNamespace`)
- **Query codec** — URL search query parameter state (`queryParse`, `queryGet`, `querySet`, `querySortEncode`, `querySortDecode`, `queryFilterEncode`, `queryFilterDecode`, `resolveQueryParam`) (`query.js`)
- **Cryptography** — high-performance Web Crypto helpers for encryption at rest (`crypto.js`)
- **Searching & Filtering** — query tokenization, multi-field and filter matching (`matching.js`)
- **Comparing & Sorting** — type inference and localized/numeric comparison (`compare.js`)
- **Progress Math** — clamp and percentage calculations (`progress.js`)
- **Selection** — selection state and record ID extraction shared by table and list (`calculateSelectionState`, `toggleRowSelection`, `toggleSelectAll`, `recordSelectionId`, `recordSelectionIds`) (`selection.js`)
- **Date Utilities** — flexible date input parsing and ISO formatting (`date.js`)
- **Number Utilities** — locale-aware separators, number sanitizing, parsing, and formatting (`number.js`)
- **Motion Preferences** — live `prefers-reduced-motion: reduce` query for JS-driven presentation components (`prefersReducedMotion`) (`motion.js`)
- **Attribute Contracts & Parsers** — attribute specs, live getters, typed readers, and dev-time validation (`attrSpec`, `defineAttrs`, `attrStr`, `attrInt`, `attrFloat`, `attrBool`, `attrEnum`, `attrJson`, `validateAttrValue`, `isDevMode`) (`attrs.js`)

Source of truth: modular sub-files in `components/core/`. Import from `'../../core'` (barrel).

A custom component reaches the core by one of two supported routes:

- A bundled app imports `@livenetworks/ashlar/components/core/index.js` and does NOT also load the IIFE bundle (a second copy of core re-assigns `window.Ashlar.registerDataMapper`, the locale fallbacks and the storage key).
- A script-tag page uses `window.Ashlar`. Among the helpers it carries `createBatcher` and `dispatch`; `observeAttributes` is not on it (declare effects with `registerComponent` instead).

## Core Helpers & Submodules (`helpers.js`)

`helpers.js` serves as the centralized, backward-compatible named barrel re-exporting the specialized domain submodules:
- `template.js` — template cloning, declarative DOM binding (`fill`, `ashlarFill`, `fillTemplate`, `renderList`, `buildDict`).
- `events.js` — CustomEvent dispatchers (`dispatch`, `dispatchCancelable`, `requestData`), debug sinks, dev mode checks, and dev-only warning helper (`warn`).
- `dom.js` — DOM guard and interactive target predicates (`guardBody`, `isVisible`, `shouldIgnoreClick`, `isUsableTarget`, etc.) and `compareDocumentOrder`.
- `form.js` — form method resolution, serialization, population, `interceptValueProperty`, and `bindFormReset`.
- `http.js` — URL assembly, HTTP headers compilation/parsing, and data mapper registry.
- `locale.js` — locale detection (`getLocale`), observer, and locale fallback registry.
- `lifecycle.js` — component registration (`registerComponent`), element scanning (`findElements`), and shared MutationObservers.

---

### cloneTemplate(name, componentTag)

Clone a `<template data-ashlar-template="name">` element. The lookup is cached while the template stays in the document under that name; a template that was replaced, renamed or removed is looked up again, and the cache does not keep a removed template alive.

```js
const frag = cloneTemplate('track-item', 'ashlar-playlist');
const li = frag.querySelector('[data-ashlar-track]');
```

- Returns `DocumentFragment` (result of `tmpl.content.cloneNode(true)`)
- Returns `null` + dev-mode warning (`warn()`) if template not found
- `componentTag` is used only in the warning message

### dispatch(element, eventName, detail)

Fire a non-cancelable `CustomEvent` that bubbles.

```js
dispatch(this.dom, 'ashlar-toggle:open', { target: this.dom });
```

- `bubbles: true`, `cancelable: false`
- `detail` defaults to `{}` if omitted

### dispatchCancelable(element, eventName, detail)

Fire a cancelable `CustomEvent` that bubbles. Returns the event object so the caller can check `defaultPrevented`.

```js
const before = dispatchCancelable(this.dom, 'ashlar-toggle:before-open', { target: this.dom });
if (before.defaultPrevented) return;
```

- `bubbles: true`, `cancelable: true`
- `detail` defaults to `{}` if omitted

### warn(message, ...rest)

Emit a library warning in development mode only. Checks `isDevMode(el)` using the first `Element` argument in `...rest` (or `null` if none) and forwards to `console.warn(message, ...rest)` at call time.

- Ashlar does **not** patch or intercept the global `console.warn` function; host warnings are untouched.
- Outside dev mode (`window.Ashlar.debug !== true` and outside any `[data-ashlar-debug]` host), calls are a no-op.

### requestData(component, eventName, keyName)

Shared data-request cycle for collection components (`ashlar-table`, `list`). Runs the local render pass over the hydrated rows, then dispatches a `*:request-data` event so the coordinator can fetch the authoritative dataset.

```js
requestData(this, 'ashlar-list:request-data', 'list');    // inside list
requestData(this, 'ashlar-table:request-data', 'table');  // inside ashlar-table
```

- Render order: `_applyFilterAndSort()` → reset `_vStart`/`_vEnd` to `-1` → `_render()` → `_updateFooter()` → increment `_queryGen` → `dispatch`.
- `eventName` — the `*:request-data` event the component emits.
- `keyName` — the payload property carrying the component name (`'list'` / `'table'`). The dispatched `detail` is always `{ queryGen, sort, filters, search, [keyName]: component.name }` — same shape, only the identifier key varies per component.
- **Instance contract:** `component` must expose `_applyFilterAndSort()`, `_render()`, `_updateFooter()`, `_vStart`, `_vEnd`, `dom`, `name`, `currentSort`, `currentFilters`, `currentSearch`. Both `ashlar-table` and `list` satisfy it; each defines its own one-line `_requestData` wrapper around this helper.
- Dispatches via `dispatch` — the emitted event bubbles and is non-cancelable.

### fill(root, data)

Declarative DOM binding. Reads `data-ashlar-*` attributes on descendants and applies values from the `data` object.

```js
fill(li, { number: 1, title: 'Track', artist: 'Artist', isPlaying: true });
```

| Attribute | Behavior | Example |
|-----------|----------|---------|
| `data-ashlar-field="prop"` | `el.textContent = String(data[prop])`, only when it differs; `null` writes an empty text | `<span data-ashlar-field="title"></span>` |
| `data-ashlar-attr="attr:prop, attr:prop"` | `el.setAttribute(attr, String(data[prop]))`, only when it differs; `null` removes the attribute. For `value` the control's `.value` follows (a typed-in input shows a changed bound value; `null` clears it) | `<input data-ashlar-attr="value:name, placeholder:hint">` |
| `data-ashlar-show="prop"` | `el.classList.toggle('hidden', !data[prop])` when `prop in data` | `<span data-ashlar-show="hasError">` |
| `data-ashlar-class="cls:prop"` | `el.classList.toggle(cls, !!data[prop])` when `prop in data` | `<li data-ashlar-class="active:isPlaying">` |

> [!IMPORTANT]
> These four are `fill()` **binding attributes, not components** — there is no `ashlar-field`, `ashlar-attr`, `ashlar-show`, or `ashlar-class` element. They apply only where a component calls `fill()`.

- Returns `root` for chaining
- A property that is missing or `undefined` is not written (existing content is preserved). `null` clears: empty text for `data-ashlar-field`, `removeAttribute` for `data-ashlar-attr`, so a static default on the same attribute is removed too. `''` writes the empty string.
- `data-ashlar-show` and `data-ashlar-class` follow the `prop in data` rule: a present key, even `undefined`, is read as its truthiness.
- Unchanged values are not written, so a repeated `fill()` produces no DOM mutation and a foreign edit of a bound field is repaired on the next call. `classList.toggle` already behaves this way.
- **Attribute & URL safety:** `data-ashlar-attr` refuses `on*` event-handler attributes and `srcdoc`, and refuses unsafe URL schemes (`javascript:`, `vbscript:`, `data:text/html`, `data:image/svg+xml`) on URL-bearing attributes (`href`, `src`, `action`, `formaction`, `xlink:href`, `poster`, `data`), removing any stale URL attribute when an unsafe value is passed.
- Bound elements that belong to a nested `[data-ashlar-fillable]` or a keyed `renderList` row inside `root` are skipped; that fillable receives its own `ashlar-fill` and that row its own fill function. A fillable that carries a binding on itself is written by the `fill` that contains it. Other components between `root` and the element (dropdown, toggle, modal, `time` …) do not stop `fill()`.
- Nothing calls `fill()` automatically — a component must call it explicitly, and re-call it to update. Renderer pipelines that clone templates (`ashlar-table` rows, `renderList`'s clone pass) do not call `fill()`; inside those templates use `{{ field }}` instead. `fill()` does not process `{{ }}` placeholders.

### ashlarFill(container, record)

Fan-out helper — dispatches `ashlar-fill` at every `[data-ashlar-form]` and
`[data-ashlar-fillable]` descendant. Each fillable self-handles: a form fills
or resets; a display region fills or clears its `[data-ashlar-field]` elements.
`record = null` triggers a reset/clear on all targets.

```js
// At the modal open boundary — form fills, title heading fills, one call
window.Ashlar.ashlarFill(modalEl, record);   // record → fill; null → reset/clear
```

- Also dispatches `ashlar-fill` at `container` itself when it matches
  `[data-ashlar-form]` or `[data-ashlar-fillable]` — so `ashlarFill(formEl, record)` works
  when called directly on a form element. Source: `components/core/template.js` (`ashlarFill`).
- `container` — any element; scans its entire subtree.
- `record` — plain object or `null`.
- Dispatches `ashlar-fill` (`bubbles: true`, `detail = record ?? null`) at each target.
- Returns `container` for chaining.
- Exported from `components/core/index.js`; available at `window.Ashlar.ashlarFill`.
- Back-compat: `form` also still accepts `ashlar-form:fill` / `ashlar-form:reset` (aliases).

### fillTemplate(clone, data)

Replace `{{ key }}` text-node placeholders in a cloned template fragment with values from `data`. Flat keys only (no nested `{{ item.text }}`).

```js
const frag = cloneTemplate('filter-item', 'filter');
fillTemplate(frag, { text: 'Engineering' });
```

```html
<template data-ashlar-template="filter-item">
    <label><input type="checkbox"> {{ text }}</label>
</template>
```

- Walks text nodes via `TreeWalker(clone, NodeFilter.SHOW_TEXT)` (pass 1)
- In pass 1: replaces `{{ key }}` with `data[key]` (whitespace inside braces is flexible)
- **Pass 2: element attributes** — iterates every element in the clone (including the
  root element itself when it is an `Element`, since `querySelectorAll` does not include
  root). For each attribute whose value contains `{{`, replaces tokens via
  `el.setAttribute(attr.name, resolved)` — skipping `on*` / `srcdoc` attributes and removing URL-bearing attributes (`href`, `src`, `action`, `formaction`, `xlink:href`, `poster`, `data`) if the resolved URL uses an unsafe scheme (`javascript:`, `vbscript:`, unsafe `data:`). Source: `components/core/template.js` (`fillTemplate`).
- Missing keys, `null` and `undefined` produce an empty string in both passes
- No-op in either pass when no `{{` is present
- Returns `clone` for chaining
- **Different system from `fill()` — not interchangeable.** `fillTemplate` consumes `{{ key }}` placeholders once, at clone time (in both text nodes and element attribute values); after that the content is plain and never updates. `data-ashlar-field` is read only by `fill()`, and `fill()` runs only where a component explicitly calls it. Neither function processes the other's syntax.
- Called automatically by `renderList` on freshly cloned elements only — on keyed re-renders the placeholders are already consumed, so `{{ key }}` values never update. Values that must update on re-render belong in your `fillFn` (e.g. `fill()` + `data-ashlar-field`).
- **`ashlar-table` row templates never call `fill()`** — rows support `{{ field }}` and `data-ashlar-table-cell-attr` only; a `data-ashlar-field` inside a row template is silently ignored. Decision matrix: `docs/architecture/data-flow.md` §5.
- `list` and `ashlar-table` rows do not use `fillTemplate`: they keep their `{{ key }}` bindings with `compileTokens` / `applyTokens` (below) and rewrite them on every data change.

### compileTokens(root) / applyTokens(bindings, data)

The re-runnable form of the `{{ key }}` placeholders, used by `list` and `ashlar-table` rows.

```js
const bindings = compileTokens(row);   // once, on the cloned row, before anything is written
applyTokens(bindings, record);         // on every data change
```

- `compileTokens(root)` finds every `{{ key }}` in text nodes and attribute values of `root` and its descendants (including `root` itself) and keeps the original text. It writes nothing.
- `applyTokens(bindings, data)` writes each binding only when its new value differs from the value that binding wrote last; a missing, `undefined` or `null` key prints as an empty string. The comparison is with the last written value, never with the DOM text, so a cell that a formatter (`number`, `date`) rewrote is left alone while its value is unchanged and is written again when it changes.
- Text is written into the existing text node (`nodeValue`), which page code sees as a `characterData` change. Two cases go through the parent (`textContent`, a `childList` change): a text that is the only child of an element with any `data-ashlar-*` attribute, so that a formatter on it (`number`, `date`) notices, and a text whose node page code replaced or added a sibling to.
- A bound `value` attribute also sets the control's `.value`, so a changed value shows in an input the user has typed in, and an unchanged one leaves the typed text alone.
- Two bindings on the same element and attribute are not defined.
- `compileTokens` skips `on*` and `srcdoc` attributes; `applyTokens` removes URL-bearing attributes (`href`, `src`, `action`, `formaction`, `xlink:href`, `poster`, `data`) when a record resolves to an unsafe URL scheme (`javascript:`, `vbscript:`, unsafe `data:`), restoring them when a later reused record provides a safe URL.

### warnDuplicateKeys(tag, name, keys, container, prefix)

Dev-only warning for views that match rows by record id. `keys` is the key of every rendered record (`null` for a record without an id). When a key repeats and `isDevMode(container)` is true it writes one warning via `warn()` (`[tag] "name": duplicate keys "1", "7"`, or `[tag] renderList "name": ...` when `prefix` is given, with `container` as the second argument); otherwise it does nothing.

### htmlRecordKey(record, idAttr, fallbackToId = true)

Resolves a stable string key for HTML-backed records (`{ id, html }` or an authored attribute on the root tag of `record.html`). Returns `String(record.id)` when `record.id != null`. Otherwise parses the opening tag of `record.html` for `idAttr`, falling back to `id` when `fallbackToId` is `true` (the default for DOM node pooling) and returning `null` when `fallbackToId` is `false` (used for selection IDs so plain HTML `id` attributes never diverge from `data-ashlar-*-id`).

### renderList(container, items, templateName, keyFn, fillFn, componentTag)

Keyed list rendering with DOM reuse. Existing children matched by `data-ashlar-render-key` attribute.

```js
renderList(
    this.listEl,
    state.tracks,
    'track-item',
    function (track) { return track.id; },
    function (el, track, i) { fill(el, { number: i + 1, title: track.title }); },
    'ashlar-playlist'
);
```

- `keyFn(item)` returns the key of each item; it is compared as `String(key)`, so any text works (`constructor`, `''`, numbers).
- `fillFn(el, item, index)` updates the DOM element with item data; it is called for every item, in order.
- A row is reused while its key is present and cloned only for a new key. Rows whose key is gone, and any child that is not a row, are removed.
- Only rows that must change place are moved (longest increasing run stays, see `reorderChildren`), so focus, typed text, selection, listeners and component instances of the other rows are untouched. A row that does move keeps focus and selection where the browser supports `Element.moveBefore`.
- Duplicate keys: the n-th item with a key is matched to the n-th existing row with that key, so every item is rendered, in order. When `isDevMode(container)` is true a repeated key produces one warning via `warn()` per call naming the template, the container and the keys.
- A throwing `keyFn` or `fillFn` leaves the container's child list and order untouched (structural changes are committed only after every item's callback succeeds; any in-place edits already written by `fillFn` on reused rows remain).
- Calls `fillTemplate(clone, item)` automatically for newly-cloned elements — `{{ key }}` placeholders in the template resolve from the item data without extra wiring.

### reorderChildren(parent, ordered)

Makes the child nodes of `parent` exactly the distinct elements of `ordered`, in that order, with the fewest DOM operations. Not on `window.Ashlar`.

- Nodes not in `ordered` (rows that left, spacer-free strays, text, comments) are removed.
- Elements already in relative order stay; the rest are moved (`moveBefore` when the parent is connected and the browser has it, else `insertBefore`); each run of new elements is inserted with one fragment.
- `ordered` may mix keyed rows and non-keyed elements (spacers); the helper reads no attribute.
- Unchanged order and no new elements: no DOM operation.

### guardBody(setupFn, componentTag)

Guard against script loading before `<body>` exists. If `document.body` is `null`, defers `setupFn` to `DOMContentLoaded`.

```js
guardBody(function () {
    observer.observe(document.body, { ... });
}, 'toggle');
```

- Logs a warning suggesting the `defer` attribute on the `<script>` tag
- Used by every component's `_domObserver()` function

### findElements(root, selector, attribute, ComponentClass)

Find all elements with `[selector]` inside `root` (including root itself) and instantiate `ComponentClass` on each one that doesn't already have an instance.

```js
findElements(node, DOM_SELECTOR, DOM_ATTRIBUTE, AshlarExample);
```

- Checks `el[attribute]` to prevent double-initialization
- Sets `el[attribute] = new ComponentClass(el)`
- Used in constructors and MutationObserver callbacks

### cloneTemplateScoped(root, name, componentTag)

Clone a `<template>` with scoped lookup — searches inside `root` first, falls back to global `cloneTemplate`.

```js
const frag = cloneTemplateScoped(this.dom, 'column-filter', 'ashlar-table');
```

- First searches for `<template data-ashlar-template="name">` inside `root`
- If not found inside `root`, falls back to global `cloneTemplate(name, componentTag)`
- Returns `DocumentFragment` (same as `cloneTemplate`)
- Use when a component supports locally-scoped templates that can be overridden per-instance

### buildDict(root, selector)

Build a plain object from hidden dictionary elements. Reads all `[selector]` elements once at init, extracts `key → textContent`, removes them from DOM. Returns a plain object for O(1) lookups.

```html
<ul hidden>
    <li data-ashlar-upload-dict="remove">{{ __('Remove') }}</li>
    <li data-ashlar-upload-dict="error">{{ __('Error') }}</li>
</ul>
```

```js
const dict = buildDict(container, 'data-ashlar-upload-dict');
dict['remove']  // 'Remove'
dict['error']   // 'Error'
```

- One-shot: reads once, removes elements, returns object
- Missing keys return `undefined` — caller provides fallback: `dict['key'] || 'default text'`
- Convention: `data-ashlar-{component}-dict="key"` on `<li>` elements inside a single `<ul hidden>`
- Server (Blade, Twig, etc.) translates the text — JS never contains display strings

### isVisible(el)

Boolean — true if the element has non-zero layout box (any of
`offsetWidth`, `offsetHeight`, or `getClientRects().length`).

```js
if (!isVisible(panel)) return;
```

- Cheap layout-time check — does NOT compute styles.
- Returns `false` for elements with `display: none`, detached nodes,
  and zero-sized elements.

### serializeForm(form, opts?)

Walk `form.elements`, return a plain object keyed by element `name`.

```js
const data = serializeForm(this.dom);
// { username: 'alice', roles: ['admin', 'editor'], country: 'mk' }

// Opt-in typed coercion:
const typed = serializeForm(this.dom, { typed: true });
// { active: true, count: 5, range: null }
```

- Skips disabled fields, file inputs, submit / button inputs, and
  unnamed elements.
- Checkboxes collect as `string[]` under the shared `name`.
- Radios collect as a single `string` (winning value).
- `<select multiple>` collects as `string[]`.
- Everything else collects as the raw `el.value`.

**`opts.typed = true` — typed coercion rules:**

| Input type | Default (no opts) | With `typed: true` |
|---|---|---|
| Single checkbox (unique name in form) | `[]` / `['on']` | `true` / `false` |
| Checkbox group (multiple same name) | array of checked values | array of checked values |
| `type="number"` / `type="range"` | `"42"` (string) | `42` (Number), or `null` if empty / NaN |
| `type="hidden"` | string | string — **never coerced** |
| Everything else | string | string (unchanged) |

The `hidden` branch is explicit to protect `number`'s raw-value
contract: `number` writes the numeric string to a hidden input, and
typed mode must not convert it silently.

### populateForm(form, data)

Inverse of `serializeForm`. Walks `form.elements`, assigns from `data`
keyed by `name`. Returns the array of populated elements (caller can
re-validate them).

```js
const populated = populateForm(this.dom, { username: 'alice', roles: ['admin'] });
populated.forEach(function (el) { dispatch(el, 'input'); });
```

- Skips elements not present as keys in `data`, file inputs, submit /
  button inputs.
- **Decoupled fill key (`data-ashlar-fill-as`)** — match key for the fill direction is
  `el.getAttribute('data-ashlar-fill-as') || el.name`. When `data-ashlar-fill-as` is set,
  the record key is the fill-as value and `name` stays as the form submission key.
  Source: `populateForm` in `components/core/form.js`.
- **Checkbox string coercion** — a single checkbox (one element with that `name` in
  the form) whose fill value is a string is coerced via `_coerceBool`: `"false"`,
  `"0"`, `""`, `"off"`, `"no"` (case-insensitive, trimmed) → unchecked; anything
  else → checked. This handles `data-ashlar-fill-*` values which always arrive as
  strings. Source: `_coerceBool` + `populateForm` in `components/core/form.js`.
- Checkbox + array → `checked` if `el.value` is in the array.
- Checkbox group (same `name`, 2+ elements) + scalar → treated as comma-separated list (`"admin,editor"` → membership check).
- Single checkbox + scalar → boolean coercion: `"false"/"0"/"off"/"no"/""` → unchecked; anything else → checked.
- Radio → `checked` if value matches.
- `<select multiple>` + array → marks matching options selected.

### bindFormReset(control, callback)

Runs `callback` after a native `reset` of the control's owning form has restored control values. Because `reset` fires before defaults are restored and is cancelable, `bindFormReset` defers execution by one macrotask, coalesces repeated resets in a burst into a single callback, and skips execution if every reset in the burst was cancelled or `control` is disconnected.

```js
this._formReset = bindFormReset(dom, function () {
    self.sync();
});

// In a programmatic setter whose write the callback would overwrite:
this._formReset.cancel();

// In destroy():
this._formReset.dispose();
```

- Shares a single delegated `document` capture listener backed by a `WeakMap` so detached controls cannot leak and each `reset` only inspects the resetting form's controls (`form.elements` / descendants). Resolves the owning `<form>` when each `reset` fires (`control.form` for listed controls including `form="id"`, otherwise `control.closest('form')`), so reparenting and `form="id"` changes need no rebinding.
- Returns `{ cancel, dispose }`: `cancel()` drops a pending callback superseded by a newer write; `dispose()` is idempotent, cancels any pending macrotask, and removes the binding from the `WeakMap` cleanly.

### getLocale(el)

Resolve the active locale for an element. Walks ancestors for `[lang]`,
falls back to `navigator.language`.

```js
const locale = getLocale(this.dom); // 'mk', 'en-US', ...
```

- Used by date / number / collator-driven components.
- Walks via `el.closest('[lang]')` — first ancestor with a `lang`
  attribute wins.

### readValue(el)

Read the raw machine value behind a formatted cell/item display. The single
read path for value-based sort/filter across components.

```js
const raw = readValue(td); // '42' from value on <data>, '1250.50' from data-ashlar-value, datetime on <time>, else trimmed text
```

- Returns `value` attribute value if the element has it (native machine value on `<data>`, `<input>`, `<time>`, etc.).
- Returns `data-ashlar-value` attribute value if the element has it.
- Returns `datetime` attribute if the element is `<time>` and has it.
- Otherwise falls back to `el.textContent.trim()`.
- Used by `ashlar-table` and `sort` for sort/filter.

### setNumberValue(el, val)

Writes a number into a footer or cell display element: the raw value in `data-ashlar-value` (and `.value` on a `<data>` element), and the visible display through its `ashlar-number` instance when present, else `textContent`. Passing `null` or `NaN` clears all three.

```js
setNumberValue(totalEl, 42);
setNumberValue(filteredEl, null);
```

- Safe no-op when `el` is `null` or falsy.
- Delegates locale formatting to `el.ashlarNumber` when mounted on the element.
- Used by `ashlar-table` (total, filtered) and `table-select` (selected count).

### columnHeaderCells(host)

Returns the `<th>` elements of the last `<tr>` of the host's `<thead>` as an array, or `[]` when there is no `<thead>` or row.

```js
const ths = columnHeaderCells(this.dom);
```

- Scoped to the last `<tr>` inside `thead`.
- Returns a fresh `Array` (or `[]` if absent).
- Used by `ashlar-table`, `table-resize` and `table-columns`; one header row is the supported shape.

### registerComponent(selector, attribute, ComponentFn, componentTag, options)

End-to-end component registration. Replaces the hand-rolled IIFE
boilerplate of `findElements` + `MutationObserver` + `guardBody` +
DOMContentLoaded + `window[attribute] =` registration with one call.

```js
import { registerComponent } from '../core';

function AshlarExample(dom) { this.dom = dom; /* ... */ }

registerComponent('data-ashlar-example', 'ashlarExample', AshlarExample, 'ashlar-example', {
    effects: {
        'data-ashlar-example-state': function (target, name, oldValue) { /* attribute → state bridge */ }
    },
    onInit: function (root) { /* post-init hook, per added subtree */ }
});
```

- `selector` — attribute name (`'data-ashlar-foo'`) OR a full CSS selector
  if it contains `[`, `.`, or `#` (e.g. `'[data-ashlar-foo]:not([disabled])'`).
  A component for native elements is an ordinary registration with an element
  selector: `external-links` uses `'a[href], area[href]'`. Attributes named
  in brackets are observed, so a change of `href` reaches `onAttributeChange`.
- `attribute` — JS-side key used both as `window[attribute]` (the
  constructor function) and `el[attribute]` (the per-element instance).
- `options.attributes` — the component's attribute table. One entry per host
  attribute the component reads or reacts to. Derives the `effects` map, the
  live-getter spec (via `attrSpec` at call site), and scopes `options.onAttrChange` —
  only declared keys reach the catch-all. When present, `options.effects` is ignored.
- `options.effects` — `{ attributeName: handler(target, name, oldValue) }`.
  A per-attribute reaction dispatched by the shared attribute observer's
  registry. Fires when the mutated element already owns an instance
  (`el[attribute]` is truthy) and the attribute name starts with `data-`.
  The declared name is the configuration: `data-app-qty` runs its declared
  effect under any prefix, and a `data-app-*` name no component declared runs
  nothing. A name that does not start with `data-` (`datetime`, `lang`,
  `open`) never reaches an effect: list it in `extraAttributes` and handle it
  in `onAttributeChange`.
- `options.onAttrChange(target, name, oldValue)` — catch-all reaction for
  any `data-ashlar-*` attribute on the host not covered by an `effects` key and
  present in `options.attributes` when a table is supplied. With a table it also
  reaches the declared names of any `data-` prefix. Without a table, the
  catch-all is unscoped and fires for every `data-ashlar-*` attribute on the host,
  never for another prefix. Same instance gate as `effects`.
- `options.onAttributeChange(target, attrName)` — called when an attribute
  in this registration's observed set (the selector's own attribute name,
  plus `extraAttributes`) changes on an already-initialized element. The
  attribute → state bridge hook.
- `options.extraAttributes` — additional attribute names, beyond the
  selector's own, added to this registration's observed set in the shared
  attribute registry (e.g. state attributes set by a coordinator). Read by
  the `onAttributeChange` path. Native names (`datetime`, `lang`) belong here.
  A name that is both a declared effect and listed here runs both reactions,
  once each.
- `options.onInit(root)` — called after `findElements` per subtree
  (initial DOM, added childList nodes, attribute-mutated subtrees).
- `options.onSubtreeChange(host, mutation)` — called on every `childList`
  mutation inside this registration's observed subtree, where `host` is the
  nearest ancestor (or the mutated node itself) matching `selector`. Runs
  alongside, not instead of, the added/removed-node instantiation and
  teardown `registerComponent` already performs.
- Returns the constructor function (also stored at `window[attribute]`).

#### Project prefixes

A project component declares its attributes under its own prefix; the declaration is the configuration.

```js
registerComponent('data-app-cart', 'appCart', AppCart, 'app-cart', {
    attributes: {
        'data-app-cart':     { type: 'marker' },
        'data-app-cart-qty': { type: 'integer', fallback: 0, effect: _renderQty }
    }
});
```

- A declared effect runs for its exact name when the name starts with `data-`, under any prefix. Two components with different prefixes on one page do not see each other's attributes, and a name no component declared (`data-app-other`) runs nothing.
- The unscoped `onAttrChange` stays limited to `data-ashlar-*`.
- Library components declare `data-ashlar-*` names only; the schema scan (`sync:schemas`) reads `data-ashlar-*` and nothing else.

### observeAttributes(names, handler)

For components that own their own lifecycle (bespoke `childList` logic that
doesn't fit `registerComponent`'s shape) and need only the attribute half of
the shared attribute-observer invariant.

```js
import { observeAttributes } from '../core';

const dispose = observeAttributes(['href'], function (el, name, oldValue) {
    if (el.matches('use')) _load(el.getAttribute('href'));
});
```

- `names` — attribute names to watch. No `data-ashlar-` prefix gate, no instance
  gate — every mutation of a watched name calls `handler`, on any element.
- `handler(el, attributeName, oldValue)`.
- **Returns** an idempotent disposer `() => void` that removes that entry from
  the shared attribute registry (and deletes empty attribute keys). If an
  instance or temporary controller registers a scoped observer, call the
  disposer on `destroy()`.
- Calling `observeAttributes` twice with the same `(names, handler)` pair
  creates two independent entries, each with its own disposer.
- Installs onto the same shared `MutationObserver` used by `registerComponent`
  (one observer on `document.body`). In production, `attributeFilter` tracks the
  union of exact observed/reactive/declared attribute names and refreshes via
  `queueMicrotask` after draining `takeRecords()`; active debug mode or any
  wildcard `onAttrChange` entry (without `attributes`) falls back to unfiltered
  observation. Disposing entries shrinks the filter without disconnecting the
  shared observer.
- A component using `observeAttributes` must **not** run its own attribute
  `MutationObserver` alongside it — that duplicates delivery.
- One standing exception keeps its own private observer instead of using this:
  `progress` observes an attribute on its **parent**, outside the host-only
  boundary the shared observer covers. Do not migrate it.

### observeLifecycle(entry)

The added/removed-node half, for a component that cannot use
`registerComponent`. In the library that is `icon` (no instances, one
shared sprite) and `link` (binds the rows of its host, not the host).

```js
import { observeLifecycle } from '../core';

const dispose = observeLifecycle({
    query: 'use[href^="#ashlar-icon-"]',
    onInit: function (el) { /* an added element that matches query */ }
});
```

- `query` — **required** CSS selector. The observer reports only elements that
  match it; without one the call throws.
- `onInit(el)` — per matching element in an added subtree.
- `onSubtreeChange(host, mutation)` — as in `registerComponent`, where `host`
  is the nearest ancestor matching `query`.
- `onDestroy(el)` — per matching element that left the document.
- **Returns** an idempotent disposer `() => void` that removes `entry` from the
  shared lifecycle and subtree registries. Call it on `destroy()` for scoped
  registrations; module-level page-lifetime registrations can discard it.
- Registering the exact same `entry` object twice is a no-op (it is not pushed
  a second time) and still returns a disposer. Disposing entries does not
  disconnect the shared `childList` observer.

### setPersistSink(sink)

Nullable persist restore/save sink. Installed/removed only by `persist`
(`components/persist/src/persist.js`) — mirrors `setDebugSink`'s shape
exactly. `findElements` calls `window.Ashlar._persistSink(el, selector)`
for any element carrying `data-ashlar-persist`, immediately before constructing
its owning component's instance, when the sink is installed.

```js
import { setPersistSink } from '../core';

setPersistSink(function (el, selector) {
    // restore/save logic keyed off the registry's persist: entries
});
```

- `sink(el, selector)` — called synchronously inside `findElements`, before
  the element's component instance is constructed.
- No sink installed (`persist` not loaded) → the check is a no-op.
- See `components/persist/README.md` for the full restore/save contract.

### defineAttrs(instance, dom, spec), attrSpec(table), attrEffects(table)

Define live, getter-only properties on a component instance that read the DOM
on every access. One table per component is the single source of truth for its
host attributes, feeding `defineAttrs` via `attrSpec` and `registerComponent` via
`attributes`.

```js
import { registerComponent, defineAttrs, attrSpec, attrInt, attrBool, attrList } from '../core';

const ATTRIBUTES = {
    'data-ashlar-example-window':  { prop: '_windowSize', read: attrInt, fallback: 1000, effect: _applyWindowSize },
    'data-ashlar-example-tags':    { prop: '_tags',       read: attrList },
    'data-ashlar-example-no-sync': { prop: 'noSync',      read: attrBool }
};

const ATTR_SPEC = attrSpec(ATTRIBUTES);

function AshlarExample(dom) {
    defineAttrs(this, dom, ATTR_SPEC);
}

registerComponent('data-ashlar-example', 'ashlarExample', AshlarExample, 'ashlar-example', {
    attributes: ATTRIBUTES
});
```

- `table` — `{ [attributeName]: { prop, read, fallback, effect } }`.
- `attrSpec(table)` — derives `{ propName: [reader, attributeName, fallback] }` for entries declaring `prop`.
- `attrEffects(table)` — derives `{ [attributeName]: effect }` for entries declaring `effect` (returns `null` when empty).
- `spec` — `{ propName: [reader, attributeName, fallback] }`.
- `attrStr` — returns `fallback` when the attribute is absent, else the raw
  string.
- `attrInt` — `parseInt(..., 10)`; returns `fallback` on `NaN`. `"0"` stays
  `0` — unlike the common `parseInt(attr, 10) || fallback` idiom, which maps
  `"0"` to `fallback`. Check call sites relying on that idiom before swapping
  them to `attrInt`.
- `attrBool` — `(el, name, fallback)`: returns `fallback` when the attribute is absent, `false` when `"false"` or `"0"`, and `true` otherwise (`""`, `"true"`, `"1"`).
- `attrList` — `(el.getAttribute(name) || '').split(',').map(trim).filter(Boolean)`.
  Allocates a new array per read — do not call inside a per-row loop.
- `reader` can be any function of that `(el, name, fallback)` shape, so a
  component can pass its own for special-cased parsing.
- **Getter-only — assignment throws** (`TypeError`, strict mode). Nothing is
  copied into instance state, so there is no state to invalidate and no sync
  step; a drifting copy is structurally impossible. Before migrating an
  existing `this.prop = ...` assignment to a `defineAttrs` getter, grep for
  every place the codebase assigns to that property after construction — a
  hit means the property is not a pure attribute mirror and does not belong
  in the spec.
- **Attribute names must be inline string literals or a `const` bound to a
  literal — never concatenated or templated.**
  `scripts/sync-schemas.mjs:22-23` is a raw regex over file text; a
  constructed name is invisible to it and the CI docs gate breaks silently.

### Frozen-attribute convention

A **frozen attribute** is a constructor-only attribute — one that physically
cannot be re-read at runtime (e.g. an IndexedDB schema fixed at open time).
When a frozen attribute is edited after init, the component writes
`data-ashlar-{component}-frozen` on its own host, with the attempted attribute
name as the value, and a co-located `*-dev.scss` rule surfaces it through the
`dev-dom-error` mixin under `[data-ashlar-debug]`. Never `console.warn` for this
case — it is a CSS-only dev affordance. See `data-store` for the reference
implementation (`_markFrozen`, `data-store-dev.scss`).

### holdInit() / releaseInit() / pendingCount() / queueBoot(fn)

Boot gating primitives for asynchronous loading (such as external partial templates). Prevents components from initializing (sweeping the DOM) before all external resources have finished loading.

```js
import { holdInit, releaseInit, pendingCount, queueBoot } from '../core';

// In an async component's initialization:
holdInit();
fetch('/tpl.html').then(html => {
    // populate DOM
    releaseInit();
});
```

- `holdInit()` — Increments the global boot holds counter (`window.Ashlar._bootHolds`).
- `releaseInit()` — Decrements the global boot holds counter. If the counter reaches zero, it drains the queue (`window.Ashlar._bootQueue`) in push order.
- `pendingCount()` — Returns the current number of active boot holds.
- `queueBoot(fn)` — If `pendingCount() > 0`, queues the function in `_bootQueue`. Otherwise, schedules it immediately using `setTimeout(fn, 0)` (to match standard event loop scheduling).
- Used internally by `registerComponent` and `ui-coordinator` to prevent race conditions during async initialization.

---

## reactive.js

### createBatcher(renderFn, afterRender)

Coalesce multiple synchronous state changes into a single `renderFn` call via `queueMicrotask`.

```js
const batchRender = createBatcher(
    function () { _render(); },
    function () { dispatch(dom, 'ashlar-component:rendered'); }
);
```

- Multiple calls to `schedule()` within the same microtask result in one `renderFn` call
- Optional `afterRender` callback fires after each render
- Pattern: used in `search`, `filter`, `list`, `data-coordinator` to debounce/coalesce state and render operations
- A render that schedules itself loops without a limit. In development the batcher reports it (see Loop diagnostics); it never stops or delays the loop.

### Loop diagnostics

A render that schedules itself and an effect that writes its own attribute loop inside one microtask checkpoint: the browser runs no other task until they stop. In development the library names the loop.

- A round is one `createBatcher` flush, or one call of the shared attribute observer's callback in which an effect (or an `onAttrChange`) ran for an element and an attribute. The records of one callback count once.
- 100 rounds of the same render function, or of the same element and attribute, before the next task starts produce one warning per key per task via `warn()`. An effect warning reads `[core] <tag>: the effect for "<attribute>" ran 100 rounds …` with the element as second argument; a render warning reads `[core] A render function ran 100 rounds …` with the function as second argument, so DevTools links to its source.
- The count restarts when a task runs, so updates spread over tasks never accumulate. Nothing is stopped, delayed or changed.
- Development means `window.Ashlar.debug === true` or an installed debug sink (a `data-ashlar-debug` host with `debug` loaded). In production the cost is two property reads per flush and per observer callback: no timer, no allocation, no DOM access.
- Not counted: `observeAttributes` handlers and `onAttributeChange` hooks.

---

## Reactive Rendering Pattern

The `createBatcher` primitive and DOM rendering helpers (`fill`, `renderList`) are designed to be used together as the canonical Ashlar microtask render loop:

1. **State mutation.** Component updates internal data properties (e.g. `this.state.key = 'val'`).
2. **Microtask queue.** The component triggers the `schedule()` function returned by `createBatcher`. Any number of synchronous assignments in the same sync block schedule a single microtask.
3. **One render.** When the microtask fires, the batcher calls `renderFn` exactly once. `renderFn` typically calls `fill(this.dom, this.state)` (or `renderList` for keyed collections) to project state into the DOM, then the optional `afterRender` callback fires (commonly used to dispatch a `ashlar-{component}:rendered` or changed event).

Two state assignments on the same tick produce one DOM update:

The pattern is: **state mutation → microtask queue → one render**.
Never wire sync state updates directly to immediate DOM writes when multiple attributes or filter parameters can change simultaneously — batching prevents layout thrashing.

For the full architectural reference — including the **Public vs. Internal API matrix** (`core/index.js` vs. `window.Ashlar`), attribute observation rules, shared data coalescing (`store.settled`), keyed list reuse, post-refactor benchmarks, and known limitations — see [Reactive Architecture](../../docs/reactive.md) and [Building a Custom Coordinator](../../docs/custom-coordinator.md). See also [Reactive Rendering Pattern in components/COMPONENTS.md](../../components/COMPONENTS.md#reactive-rendering-pattern).

---

## window-cache.js

### createWindowCache(config)

DOM-agnostic sliding-window data engine for server-side virtualization. Owns a sparse cache keyed by logical index, logical/grand totals, request dedup, a stale-response guard (`queryGen`), LRU eviction to a bounded cap, and a debounced fetch trigger.

```js
const cache = createWindowCache({
	windowSize: 1000,
	pageSize: 200,
	fetchDebounce: 120,
	overscan: 15,
	requestPage: function (query, offset, limit) {
		dispatch(dom, 'ashlar-table:request-data', {
			table: self.name, sort: query.sort, filters: query.filters,
			search: query.search, offset: offset, limit: limit,
			queryGen: cache.queryGen
		});
	},
	onChange: function () { self._render(); }
});

cache.requestInitial({ sort: null, filters: {}, search: '' });
```

**Config:**

| Key | Default | Purpose |
|---|---|---|
| `windowSize` | `1000` | Resident-row cap. LRU-evicted once exceeded. |
| `pageSize` | `200` | Rows fetched per page. |
| `fetchDebounce` | `120` | Milliseconds to coalesce `ensure()` calls before firing a fetch. |
| `overscan` | `15` | Rows padded onto the fetch range (not the render range) on either side. |
| `requestPage(query, offset, limit)` | no-op | Callback — kick a fetch over any transport. |
| `onChange()` | no-op | Callback — cache mutated, re-render. |

**Returns:**

| Method | Signature | Purpose |
|---|---|---|
| `get` | `(i) → record \| undefined` | Read a resident row by logical index. |
| `has` | `(i) → Boolean` | Whether a logical index is resident. |
| `peek` | `() → record \| undefined` | Any one resident record — lets the render client measure row height before geometry is known. |
| `logicalTotal` *(getter)* | `Number` | Filtered/queried row count — spacer geometry basis. |
| `grandTotal` *(getter)* | `Number` | Unfiltered dataset count. |
| `queryGen` *(getter)* | `Number` | Current query generation — bumped by `invalidate()`. |
| `size` *(getter)* | `Number` | Resident row count. |
| `ensure` | `(startRow, endRow)` | Render client hands its visible logical range; stamps in-range resident rows as freshly touched, debounce-fires a fetch for whatever is missing (padded by `overscan`). |
| `ingest` | `(detail)` | Splice a fetched page into the cache. Drops responses whose `detail.queryGen` doesn't match the current generation. On the first response of a new generation (a pending `invalidate()`/`revalidate()` swap), clears the stale cache contents before splicing. Triggers `onChange()`. |
| `requestInitial` | `(query)` | First load — fetches page 0 at the current generation (no bump). |
| `invalidate` | `(query)` | Query change — bumps `queryGen`, refetches page 0. Stale rows and totals stay resident until the new generation's first page lands in `ingest()` (stale-while-revalidate). |
| `revalidate` | `()` | Post-mutation refresh — bumps `queryGen`, re-requests the page containing the last `ensure()`-reported visible range instead of jumping back to page 0. Same stale-while-revalidate swap as `invalidate()`. |
| `release` | `(offset)` | Drops `offset` from the in-flight set after a failed page fetch, so the next `ensure()` can re-request it. No re-render, no auto-retry. |
| `configure` | `(partial)` | Live-mutate any subset of `{windowSize, pageSize, threshold, fetchDebounce}`. Shrinking `windowSize` runs `evict()` then `onChange()`; `pageSize`/`threshold`/`fetchDebounce` apply to the next `ensure()` with no immediate render. |
| `setGrandTotal` | `(n)` | Sets `grandTotal`; moves `logicalTotal` to `n` too, but only when no `search`/`filters` are active on the current query (a filtered total is server-owned via `ingest`). Fires `onChange()`. |
| `destroy` | `()` | Clears timers and cache contents. |

- LRU eviction drops the least-recently-touched rows first once `map.size` exceeds `windowSize` — a pure data policy, not a viewport-distance heuristic.
- `queryGen` is the stale-response guard: `ingest()` silently drops any page whose `detail.queryGen` doesn't match the cache's current generation, so an out-of-order response from a superseded query never corrupts the window.
- Pages splice at their own `offset`, so out-of-order arrivals are safe — order is irrelevant.
- Pure function core, no DOM — shared by the `ashlar-table` and `list` windowed paths.
- `configure`/`setGrandTotal` make the cache's own config live-observable; the owning component (`ashlar-table`/`list`) wires them to `data-ashlar-*-window-page` / `-window-threshold` / `-count` attribute changes so no re-init is required.

---

## virtual-scroll.js

What scrolling means for a list and a table alike. Shared by `list` and `ashlar-table`; not on `window.Ashlar`. Measuring a row, building rows, the spacers and the window cache stay in the component.

### createVirtualScroll(config)

Finds everything that scrolls the rows, listens to it, and asks the component to render at most once per animation frame.

```js
this._scroll = createVirtualScroll({
	host: this.dom,
	body: this.tbody,
	onFrame: function () { self._renderVirtual(); },
	onResize: function () { self._itemHeight = 0; self._measureItemHeight(); }
});
```

**Config:**

| Key | Default | Purpose |
|---|---|---|
| `host` | required | The component's element. A change of its width means that the rows may have a new height. |
| `body` | required | The element that holds the rows. |
| `from` | `body` | Where the search for scrollers starts. `ashlar-table` passes the parent of the `<table>`, because overflow does not apply to a table and its sections. |
| `onFrame()` | required | Render. Called in an animation frame after a scroll or a change of size. |
| `onResize()` | required | Measure again. Called right before `onFrame()` when the window was resized or the width of `host` changed, a hidden panel that was shown included. |

**Returns:**

| Method | Signature | Purpose |
|---|---|---|
| `metrics` | `() → { offset, height }` | `offset`: how far the first row is scrolled past the top of the visible area, negative while it is below that top. `height`: the height of the visible area. |
| `scrollBy` | `(delta)` | Scrolls the innermost element that has something to scroll, or the window. |
| `schedule` | `()` | Asks for a frame after a change that neither scrolls nor resizes a box, such as rows with a new height. |
| `destroy` | `()` | Removes every listener, the observer and a waiting frame, and puts the inline `overflow-anchor` values back. |

- **Scrollers:** every element from `from` upward whose computed `overflow-y` is `auto` or `scroll`, and always the window. The search stops after an element with `position: fixed`: an open dialog does not move with its DOM ancestors. The scrollers are looked up again whenever `onResize()` is due.
- **Visible area:** the innermost scroller's box, cut to what each scroller around it, and the window at the end, can show of it at once. Outside the window it is the nearest part, so a list below the fold has its rows before it comes into view.
- **Hidden host:** nothing is measured or rendered while the host has no width.
- **Scroll anchoring:** `overflow-anchor: none` is set inline on the host and on scrollers inside it. Rows stay in the DOM while the spacer above them changes height; the browser would anchor to such a row and scroll by the difference, without end. Elements outside the host are not touched.

### calculateVirtualWindow(offset, viewportHeight, rowHeight, totalCount, bufferRows = 15, columns = 1)

Pure math: `{ start, end, topPadding, bottomPadding }`, the range of records to render and the height of the rows left out above and below them. `rowHeight` runs from the top of one row to the top of the next. The number of rows is the same at every position except next to the end, and an offset past the last record gives the last rows.

### keepScrollPosition(el, write)

Runs `write()` and puts every scroller of `el` back where it was. For renders outside virtual scrolling, where scroll anchoring is on and the browser would follow a row to its new place.

`VIRTUAL_THRESHOLD` (200) is the number of records above which a component renders only the rows near the visible area. `BUFFER_ROWS` (15) is the number of rows kept on each side of it.

---

## resize.js

### createResize(handle, config)

Moving one edge of an element, by dragging a handle or with the arrow keys while it has focus: owns the lifecycle of one resize, clamping and animation-frame batching. What is resized and how a size is applied stay in the caller, and so do `tabindex`, `role` and the ARIA values of the handle.

**Config:**

| Key | Default | Purpose |
|---|---|---|
| `axis` | `'x'` | `'x'` reads `clientX` and the left and right arrow keys; `'y'` reads `clientY` and the up and down keys. |
| `edge` | `'end'` | `'end'` or `'start'` edge of the resized element. On `'x'`, `'end'` follows writing direction (right in LTR, left in RTL). |
| `onStart()` | required | Called on `pointerdown` and on the first arrow `keydown`; returns `{ size, min, max }` or `false` to refuse. |
| `onResize(size)` | required | Called with the clamped size, at most once per animation frame, only when it changed. |
| `onEnd(info)` | optional | Called once with `{ size, canceled }`; a canceled resize reports its start size. |

**Returns:** `{ destroy }` — removes listeners, releases capture and cancels any pending frame silently.

- Pointer capture stays on `handle`; no listeners are attached to `document` or `window`.
- Accepted `pointerdown` calls `preventDefault()` so dragging does not select text or move focus.
- `onStart()` returning `false` refuses the drag with no capture or listeners.
- Size is clamped to `{ min, max }` returned by `onStart()`.
- At most one `onResize` runs per animation frame; `pointerup` flushes a pending position before `onEnd`.
- `pointercancel` reports the start size with `canceled: true`.
- Each arrow `keydown` moves the size 10px toward the arrow (mirrored in RTL, like the pointer), from the clamped size. `keyup` or `blur` ends the key resize; `Escape` cancels it. Arrows with a modifier key and all other keys are left alone, and `preventDefault()` is called only for a handled key.
- A pointer drag and a key resize never overlap: while one is live, the other is ignored.
- `destroy()` is silent: no callback runs after it.
- The helper never writes styles or storage.

---

## positioning.js

### computePlacement(anchorRect, floatingSize, preferred, offset)

Compute viewport coordinates for a floating element (popover, tooltip,
dropdown) relative to an anchor rectangle.

```js
import { computePlacement } from '../core';

const rect = trigger.getBoundingClientRect();
const size = measureHidden(panel);
const { top, left, placement } = computePlacement(rect, size, 'bottom-end', 8);
panel.style.top  = top  + 'px';
panel.style.left = left + 'px';
panel.setAttribute('data-ashlar-placement', placement);
```

- `anchorRect` — `DOMRect` or any rect-shaped object.
- `floatingSize` — `{ width, height }`. Use `measureHidden` when the
  panel is currently hidden.
- `preferred` — `'top' | 'bottom' | 'left' | 'right'` with optional
  `-start` / `-end` alignment (floating-ui-style). Default `'bottom'`.
- `offset` — gap in pixels between anchor and floating element.
  Default `4`.
- Returns `{ top, left, placement }`. `placement` is the side that
  won (alignment suffix is preserved internally but not reported in
  the return value).
- Fallback chain: tries preferred side → opposite side → perpendicular
  pair → clamps to viewport edge if nothing fits.
- Pure function. No DOM side effects.

### measureHidden(el)

Read `offsetWidth` / `offsetHeight` of an element that may currently
be hidden via `display: none`.

```js
const { width, height } = measureHidden(panel);
```

- Temporarily applies `visibility: hidden; display: block; position:
  fixed` to force layout, reads dimensions, then restores the inline
  style values.
- Returns `{ width: 0, height: 0 }` for a falsy element.
- Brief inline-style mutation is restored before the function returns
  — the visible DOM never reflects the temporary state.

---

Persistence now lives in the standalone `persist` component — see
`components/persist/README.md`.

---

## hash.js

Shared URL-fragment codec imported by tabs and modal. All three
functions are exposed at `window.Ashlar.{hashParse, hashGet, hashSet}` for
coordinators.

### Grammar

Fragments use the format `#nsA:valA&nsB:valB` — one namespace per component
instance, `&`-separated. Foreign segments (belonging to other components) are
preserved on every write. A bare `#ns` (no `:`) encodes an empty value.

### hashParse(str = location.hash) → { ns: value }

Parse a hash string into a plain object of `{ namespace: value }` pairs.

- Strips the leading `#` before processing.
- Tolerates empty or malformed input (returns `{}`).
- Each value is `decodeURIComponent`-decoded.
- Bare `#ns` (no `:`) → `{ ns: '' }` (empty string, not `null`).

### hashGet(ns) → string | null

Read the current value for a namespace from `location.hash`. Returns the
decoded string value if the segment is present (including `''` for bare `#ns`),
or `null` if the namespace is absent.

### hashSet(ns, value)

Read-modify-write `location.hash`, updating ONLY `ns` and preserving all other
segments. Uses `location.hash =` (not `pushState`) so the browser adds a history
entry and fires `hashchange`.

THREE-STATE write:

| `value` | Effect |
|---|---|
| `null` | Removes the `ns` segment entirely |
| `''` (empty string) | Writes a bare `#ns` (no `:`) |
| any other string | Writes `#ns:encodeURIComponent(value)` |

**Identical value is a no-op** — if the resulting hash string equals the
current `location.hash`, the assignment is skipped. This prevents spurious
`hashchange` events and the loops they could cause.

### Usage note

Both tabs (anchor-trigger groups) and modal (hash-bound modals) use this
codec. Because `hashSet` is a read-modify-write that preserves foreign segments,
switching a tab never clobbers an open modal's hash segment and vice versa —
codec isolation is guaranteed by design.

See also: [Hash-state doctrine](../../docs/architecture/hash-state.md) — the five rules governing namespace ownership, foreign-segment preservation, anchor interception, coordinator wiring, and the router fragment guard.

---

## crypto.js

Built-in cryptographic utilities using the native browser **Web Crypto API** (AES-GCM 256-bit envelope encryption). These are transparently integrated into the data store for encryption at rest.

### setCryptoKey(secretString, options)

Derive a 256-bit AES-GCM key from a password or token and activate it framework-wide.

```js
import { setCryptoKey } from '../core';

// New deployments: explicit PBKDF2 with an application-specific salt
await setCryptoKey('my-super-secret-user-passphrase', {
	method: 'pbkdf2',
	salt: 'my-app:storage-salt:v1'
});

// Passing empty/falsy deactivates encryption
await setCryptoKey('');
```

- **`secretString`** — raw string value. Passing `null`, `undefined`, or an empty string deactivates encryption.
- **`options`** — optional `{ method?: 'sha256' | 'pbkdf2', salt?: string | Uint8Array, iterations?: number }`.
- **Returns** `Promise<void>`. Resolves when the key is successfully derived and imported.

### deriveCryptoKey(secretString, options)

Standalone key derivation returning a non-extractable `CryptoKey` without mutating module memory.

- **`options.method`** — `'pbkdf2'` (default) or `'sha256'`.
- **`options.salt`** — string or `Uint8Array` (defaults to `'ashlar:storage-salt:v1'` for PBKDF2).
- **`options.iterations`** — PBKDF2 iteration count (defaults to `100000`).

### Key Derivation Formats & Compatibility

| Function | Default `method` | Parameters | Threat Model & Notes |
|---|---|---|---|
| `setCryptoKey(secret, options)` | `'sha256'` (3.x compat) | Unsalted `SHA-256(secret)` → AES-GCM-256 | Fast to brute-force for weak/low-entropy secrets; retained as default in 3.x because `v: 1` envelopes do not record the KDF and changing the default would break existing at-rest caches. |
| `deriveCryptoKey(secret, options)` | `'pbkdf2'` | PBKDF2-SHA-256, `100000` iterations, `salt = options.salt \|\| 'ashlar:storage-salt:v1'` | Stronger key stretching. Using the fixed default salt only partially resists precomputation/rainbow tables across apps; pass an app- or tenant-specific `salt`. |

- **Envelope format (`v: 1`):** `{ v: 1, alg: 'AES-GCM', encrypted: true, iv, data }`. Because the KDF (`sha256` vs `pbkdf2`) and salt are **not** stored inside the envelope, data encrypted with one KDF fails closed when decrypted with the other (`Error`, or `{ ...envelope, decryptionError: true }` under `{ silent: true }`).
- **Recommendation for new deployments:** Call `setCryptoKey(secret, { method: 'pbkdf2', salt: '<app-specific-salt>' })`.
- **Future major migration strategy (deferred):** Introducing a `v: 2` envelope carrying `{ v: 2, kdf: 'pbkdf2' | 'sha256', iterations?, saltId? }` allows decrypting `v: 1` records with the legacy key, lazily re-encrypting under `v: 2` on next write, and retaining `v: 1` read support for one major version.

### getCryptoKey()

Retrieve the currently active `CryptoKey` object instance.

```js
import { getCryptoKey } from '../core';

const key = getCryptoKey(); // null or CryptoKey
```

- **Returns** `CryptoKey` or `null` if no key has been derived yet.

### encryptData(plainData, keyOrOptions = null)

Encrypt any serializable value (objects/arrays are converted to JSON strings). Enforces fail-closed semantics (throws `Error` if no key is set or encryption fails).

```js
import { encryptData } from '../core';

const result = await encryptData({ text: 'Sensitive message' });
// {
//   v: 1,
//   alg: 'AES-GCM',
//   encrypted: true,
//   iv: 'base64-iv-string...',
//   data: 'base64-ciphertext...'
// }
```

- **`plainData`** — any primitive value, array, or object.
- **`keyOrOptions`** — optional custom `CryptoKey` or options object `{ key?: CryptoKey }`. Defaults to the active key.
- **Returns** `Promise<Object>` containing version 1 envelope (`v: 1`, `alg: 'AES-GCM'`, `encrypted: true`, `iv`, `data`). Throws `Error` on failure.

### decryptData(encryptedObject, keyOrOptions = null)

Decrypt an encrypted envelope back into its original form (automatically parsing JSON strings back to objects). Supports both v1 envelopes and legacy v0 unversioned envelopes. Enforces fail-closed semantics unless `{ silent: true }` is specified.

```js
import { decryptData } from '../core';

const decrypted = await decryptData(result);
console.log(decrypted.text); // 'Sensitive message'

// Resilient bulk-read mode:
const resilient = await decryptData(corruptObject, { silent: true });
// returns { ...corruptObject, decryptionError: true } instead of throwing
```

- **`encryptedObject`** — an object generated by `encryptData`.
- **`keyOrOptions`** — optional custom `CryptoKey` or options object `{ key?: CryptoKey, silent?: boolean }`.
- **Returns** `Promise<any>`. The original plain data. Throws `Error` on decryption failure or missing key unless `{ silent: true }` is passed.

---

## matching.js

Pure string searching, tokenization, and multi-filter matching engine.

### normalizeSearchTerm(raw)

Trims and lowercases user search queries.

### tokenizeSearchQuery(raw)

Splits query on whitespace for multi-term AND matching. Returns an array of lowercase search tokens.

### matchesSearchTokens(text, tokens)

Evaluates whether text contains all search tokens (case-insensitive AND match).

### matchesFilterValues(text, values)

Evaluates whether text matches any of the active filter values (case-insensitive OR match). An array value matches when any element matches (`[]` never matches).

### parseRangeFilterKey(key)

Splits a range filter key (`field[min]` / `field[max]`) into `{ field, bound }`; returns `null` for any other key.

---

## compare.js

Type inference and localized/numeric comparison engine.

### detectValueType(values)

Iterates values in a dataset or column. If all non-empty values are finite numbers, returns `'number'`; otherwise returns `'string'`.

### compareValues(a, b, type, locale)

Performs null-safe comparison (-1, 0, 1):
- `null`/`undefined` collation: sorts first or last deterministically.
- `type === 'number'`: numeric difference `a - b`.
- `type === 'string'`: localized comparison via `Intl.Collator(locale, { numeric: true, sensitivity: 'base' })`.

---

## progress.js

Pure mathematical clamping and progress calculations.

### calculateProgress(rawValue, rawMax, min = 0)

Computes `{ value, min, max, clampedValue, percentage }` where percentage is bounded between 0% and 100%.

---

## column-lock.js

Pure column-width lock math for tables.

### columnLock(widths, hostWidth)

Returns the `<col>` widths that lock a table's columns at their current rendered widths, as `{ columns, cols }`, one entry per column-header cell that has a box. `widths` is the `offsetWidth` of each column-header cell (0 for a cell hidden by CSS); `hostWidth` is the `clientWidth` of the table's host. `cols` are percentages when the cells fit the host (a narrower host shrinks them without a horizontal scrollbar) and pixels when they overflow it. Returns `null` when no cell has a box.

### shownColumns(widths)

Returns a string with `'1'` for each column-header cell that has a box and `'0'` for one hidden by CSS. It is the `columns` value of a lock, compared by the table to detect a changed set of visible columns.

---

## selection.js

Pure selection state and record ID helpers shared by `table-select`, `table`, and `list`.

### calculateSelectionState(allIds, selectedIds)

Computes `{ totalCount, selectedCount, isAllSelected, isIndeterminate }` over `allIds`.

### toggleRowSelection(selectedSet, rowId, forceState)

Returns a new `Set` with `rowId` added, removed, or toggled immutably.

### toggleSelectAll(selectedSet, allIds, selectAll)

Returns a new `Set` with all non-null IDs in `allIds` added or removed without touching IDs outside `allIds`.

### recordSelectionId(record, idAttr, seeded = false)

Resolves a record's selection ID from `record.el.getAttribute(idAttr)` when `seeded`, otherwise via `htmlRecordKey(record, idAttr, false)` (never falling back to a plain HTML `id` attribute).

### recordSelectionIds(records, idAttr, seeded = false)

Maps `records` through `recordSelectionId` and filters out `null` entries.

---

## date.js

Pure date input parsing and ISO formatting.

### parseDateInput(raw)

Parses Date objects, ISO strings (`YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ssZ`), and Unix seconds/milliseconds timestamps into a valid `Date` instance (or `null` if invalid).

A date-only `YYYY-MM-DD` string is read as local midnight of that calendar day, not UTC midnight (the native `Date` reading), so it round-trips through `formatDateToISO` unchanged in every timezone. A non-existent calendar date (`2026-02-31`) returns `null`.

### formatDateToISO(date)

Converts a `Date` instance to standard `YYYY-MM-DD` string representation.

---

## number.js

Locale-aware number sanitizing, parsing, and formatting with cached `Intl.NumberFormat` instances.

### getSeparators(locale)

Extracts group and decimal separators dynamically from `Intl.NumberFormat` for any BCP 47 locale tag (e.g. `'en-US'`, `'mk-MK'`, `'de-DE'`, `'fr-FR'`).

### cleanNumericString(raw, groupSep, decimalSep)

Strips currency symbols, whitespace, and thousands separators, normalizing the decimal separator to `.` for reliable `parseFloat`.

### parseNumber(raw, locale)

Parses localized user input or raw strings into a valid `Number` or `NaN`.

### formatNumber(num, locale, options)

Formats a numeric value using `Intl.NumberFormat` with cached formatters. Supports `maxDecimals` and `userDecimals` constraints.

---

## Target & Event Predicates (`dom.js`)

### shouldIgnoreClick(event)

Returns `true` if the mouse click was triggered with modifier keys (`Ctrl`, `Meta`, `Shift`, `Alt`) or a non-primary mouse button (`button !== 0`).

### isTargetDisabled(element)

Returns `true` if the element or any ancestor is disabled (`.disabled`), marked with `aria-disabled="true"`, or contained inside an `[inert]` element.

### isUsableTarget(element, action)

Returns `true` if the target is connected to the DOM, visible (`isVisible`), enabled (`!isTargetDisabled`), and implements the target method (e.g. `el.click` or `el.focus`).

### isEditableTarget(element)

Returns `true` if the element is an `<input>`, `<textarea>`, `<select>`, or `[contenteditable]` container where global shortcut keys should avoid triggering unless explicitly opted-in.

---

## Typical Usage Pattern

```js
import { dispatch, dispatchCancelable, guardBody, findElements, createBatcher, fill, renderList } from '../core';

(function () {
    const DOM_SELECTOR = 'data-ashlar-example';
    const DOM_ATTRIBUTE = 'ashlarExample';
    if (window[DOM_ATTRIBUTE] !== undefined) return;

    function constructor(domRoot) {
        findElements(domRoot, DOM_SELECTOR, DOM_ATTRIBUTE, AshlarExample);
    }

    function AshlarExample(dom) {
        this.dom = dom;
        const self = this;

        // Reactive state + batched rendering
                this.state = { items: [] };
        this.batchRender = createBatcher(function () {
            if (!self._destroyed) self._render();
        });

        return this;
    }

    AshlarExample.prototype._render = function () {
        renderList(this.dom, this.state.items, 'example-item',
            function (item) { return item.id; },
            function (el, item) { fill(el, item); },
            'ashlar-example'
        );
    };

    // ... observer, init ...
    window[DOM_ATTRIBUTE] = constructor;
})();
```

---

## The `data-ashlar-value` Primitive

A locale-formatted cell/item shows a human-readable string; the raw machine
value lives in `data-ashlar-value`. Sort and filter operate on the raw value —
**never** on the formatted text.

```html
<td data-ashlar-value="1250.50">$1,250.50</td>
<td data-ashlar-value="1700000000">15 Nov 2023</td>
```

For details on using `data-ashlar-value` alongside semantic HTML5 elements like `<data>` and `<time>`, see the [HTML Markup Rules](../../docs-mcp/doctrine/html-markup-rules.md#L65-L79).

### Raw format

- **Amounts** — plain number, dot decimal, NO thousands grouping: `1250.50`.
- **Dates** — numeric Unix timestamp, consistent per column (demo uses seconds,
  e.g. `1700000000`).

### Why (the gotcha)

Sort coerces with `parseFloat(raw) || 0`. Formatted display text breaks it:

| Formatted text | `parseFloat` sees | Correct raw |
|----------------|-------------------|-------------|
| `1.250` (EU grouping) | `1.25` ❌ | `1250` |
| `15.11.2023` | `15.11` ❌ | `1700000000` (timestamp) |
| `2026-04-12` | `2026` ❌ | timestamp |

### The split

- `data-ashlar-value` — the VALUE. Universal raw attribute. Read by `core.readValue`.
- `datetime` / `value` — native HTML5 machine values on `<time>` and `<data>` elements, also read directly by `core.readValue`.
- **Type is inferred, not declared.** `core.detectValueType` scans the current value set once
  per sort operation — no `data-ashlar-*-sort` type attribute exists anymore. All non-empty values
  finite numbers → numeric compare; otherwise `core.compareValues` + `Intl.Collator` string
  compare. See `components/sort/README.md`.

### The reader

`core.readValue(el)` is the single extraction path — that is what makes the
attribute cross-component. `ashlar-table` reads through it today.

### Formatting responsibility

The client never re-formats — it only reorders/filters by raw. Formatting is
the server's job: Blade/PHP in SSR mode, or the API payload in data-driven mode.
`<html lang>` drives `Intl.Collator` for string sort.

### Per mode

- **SSR** — the raw value lives in `data-ashlar-value` on the element. `readValue`
  pulls it during `_parseRows`.
- **Data-driven** — the raw value lives in the record field (API payload); the
  rendered element may also carry `data-ashlar-value`. Sorting runs on the record
  field. Never sort formatted text.

---

## attrs.js

Standardized attribute readers, spec generators, live getter mappers, and dev-time type validation.

### `attrStr(el, name, fallback)`
Reads a string attribute. Returns `fallback` if attribute is null or empty.

### `attrInt(el, name, fallback)`
Parses integer from attribute (`parseInt(val, 10)`). Returns `fallback` if parsing results in `NaN`.

### `attrFloat(el, name, fallback)`
Parses floating point number from attribute (`parseFloat(val)`). Returns `fallback` if parsing results in `NaN`.

### `attrBool(el, name, fallback = false)`
Evaluates boolean attribute presence and values. Returns `fallback` if attribute is absent. If present, returns `false` when value is `'false'` or `'0'`, and `true` otherwise (`""`, `'true'`, `'1'`).

### `attrEnum(values, fallback)`
Higher-order function returning a cached reader function for a set of permitted string enum values. (Illustrative usage; authoritative contracts are defined in each component's documentation, e.g. [`modal`](../../docs-mcp/components/modal.md)):
```js
const readState = attrEnum(['open', 'close'], 'close');
const state = readState(el, 'data-ashlar-modal');
```

### `attrJson(el, name, fallback)`
Safely parses JSON string attribute. Returns `fallback` if attribute is missing or contains invalid JSON syntax.

### `attrSpec(spec)`
Generates an attribute definition spec for `defineAttrs`. Automatically infers the appropriate reader function from `entry.type` if `entry.read` is omitted. For full component specifications, see individual component docs and schemas:
```js
// Illustrative attribute table combining host enum and typed options:
const ATTRIBUTES = {
    'data-ashlar-modal':        { type: 'enum', values: ['open', 'close'], fallback: 'close', effect: _syncAttribute },
    'data-ashlar-scroll-delay': { prop: 'delay', type: 'integer', fallback: 450 }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);
```

### `defineAttrs(target, el, spec)`
Installs live getters on `target` mapping property names to dynamic attribute reads on `el`.

### `validateAttrValue(entry, value, attrName, componentTag)`
Validates attribute string against entry constraints (`enum`, `integer`, `float`, `boolean`, `min`, `max`, etc.) and outputs a descriptive warning via `warn()` in dev mode.

---

## query.js (URL Query Codecs)

URL query string (`?key=value`) state codecs for REST/SPA data synchronization without colliding with hash-based overlays (`#modal`, `#tab`).

### `queryParse(search)`
Parses search string (defaults to `window.location.search`) into a key-value dictionary.

### `queryGet(key, search)`
Retrieves the string value for `key` from the query string, or `null` if absent.

### `querySet(key, value)`
Updates, adds, or deletes `key` in `window.location.search` using `history.replaceState` (avoiding history pollution on typing while preserving back/forward navigation). If `value` is `null` or `""`, the parameter is removed.

### `resolveQueryParam(element, defaultParam)`
Resolves the query parameter name from an element's `data-ashlar-query` attribute, falling back to control names/IDs or `defaultParam`.

### `querySortEncode(field, direction)` / `querySortDecode(val, search)`
Encodes `{ field, direction }` into `field.direction` (e.g. `amount.desc`). Decodes compact dot-notation queries or legacy `sort_field`/`sort_dir` parameter pairs.

### `queryFilterEncode(values)` / `queryFilterDecode(val)`
Encodes and decodes comma-separated filter value lists (e.g. `?status=active,pending`).

---

## motion.js (Motion Preferences)

Shared by presentation components with JS-driven motion (`count`, `ashlar-marquee`, `reveal`, `typewriter`). CSS-only motion gates itself with `@include motion-safe`; JS-driven motion queries this helper instead.

### `prefersReducedMotion()`
Returns `true` when the user's OS/browser matches `(prefers-reduced-motion: reduce)`. Read live on every call so mid-session preference changes take effect immediately. Safely returns `false` when `window` or `window.matchMedia` is unavailable.

---

## CSP Compatibility

- **`script-src`:** Ashlar runtime modules (`components/core/*.js` and `components/*/src/*.js`) contain **zero** `new Function()`, `eval()`, inline `<script>` injection, or `on*` event-handler attribute generation, and template/fill bindings actively refuse `on*` / `srcdoc` attributes and `javascript:` URLs. A strict `script-src 'self'` policy works without `'unsafe-eval'` or `'unsafe-inline'` (provided host pages avoid inline bootstrap scripts).
- **`style-src`:** Dynamic layout positioning and visibility across runtime components use CSSOM property assignments (`el.style.top`, `el.style.width`, `el.style.display`, etc.), which do not require `style-src 'unsafe-inline'`. The single exception is `ashlar-date` (`components/date/src/date.js`), which initializes its hidden native date picker with `picker.style.cssText = '...'` — deployments using `ashlar-date` under a strict CSP need `'unsafe-inline'` (or `style-src-attr 'unsafe-inline'`) until that style is moved to CSSOM properties or a class.
- **`connect-src`:** `ashlar-icon` fetches SVG definitions from `https://cdn.jsdelivr.net` by default; allow that origin in `connect-src`, point `window.Ashlar.iconCdn` at a same-origin path, or use a precompiled local SVG sprite.


