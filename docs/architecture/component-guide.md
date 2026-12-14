# Ashlar JS Component Guide

> Concrete patterns for building Ashlar components.
> For the modern **Two-Tier Isolated Domain Model (`*-model.js` + `ashlar-*.js`) Archetype** → see [Component Authoring & Code Architecture Standards](component-coding-standards.md).
> For general JS principles (IIFE, CustomEvent, coordinator pattern) → see `js` skill in claude-skills.
> This document covers Ashlar SPECIFIC conventions that go beyond the generic patterns.

---

## Component Skeleton

Every Ashlar component uses `registerComponent` from `core` to manage end-to-end component registration, auto-initialization via MutationObserver, and lifecycle binding:

```javascript
import { registerComponent } from '../core';

(function () {
	const DOM_SELECTOR = 'data-ashlar-{name}';
	const DOM_ATTRIBUTE = 'ashlar{Name}';

	if (window[DOM_ATTRIBUTE] !== undefined) return;

	// --- Module-level state (shared across all instances) ---
	const _cache = {};

	// --- Constructor ---
	function AshlarName(dom) {
		this.dom = dom;
		// init logic here
	}

	// --- Instance methods (on prototype) ---
	AshlarName.prototype.render = function () { /* ... */ };
	AshlarName.prototype.destroy = function () {
		// cleanup: remove from pools, cancel timers, delete dom ref
		delete this.dom[DOM_ATTRIBUTE];
	};

	// --- Private helpers ---
	function _helper() { /* ... */ }

	// --- Boot via Core Registration ---
	registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarName, 'ashlar-{name}', {
		// Optional hooks:
		// effects: { 'data-ashlar-{name}-state': function (target, name, oldValue) { ... } },
		// onAttrChange: function (target, name, oldValue) { ... },  // catch-all
		// onInit: function (root) { ... }
	});
})();
```

### What `registerComponent` Does

`registerComponent(selector, attribute, ComponentFn, componentTag, options)` from `core`:

1. Walks the document (and subsequent AJAX injections via MutationObserver) to find matching elements.
2. Guards against double-initialization by checking `element[DOM_ATTRIBUTE]`.
3. Instantiates the component: `element[DOM_ATTRIBUTE] = new ComponentFn(element)`.
4. Binds dynamic attribute updates on the host to `effects` / `onAttrChange` reactions (dispatched by the single shared body-level attribute observer) and subtree insertions to `onInit` hooks.
5. Exposes the constructor at `window[DOM_ATTRIBUTE]`.

### Four Conventions Every Skeleton Encodes

The skeleton above looks small, but it encodes four non-negotiable
conventions. Every one of the 30+ `ashlar-*` components follows all four
— when you read a neighbor component and wonder "why is it shaped
like this?", the answer is one of these:

- **Paired `DOM_SELECTOR` / `DOM_ATTRIBUTE` / constructor name.** `data-ashlar-{name}`
  is the HTML hook; `ashlar{Name}` is the JS key used for both the window
  entry and the per-element instance; and the constructor function name is
  PascalCase 1:1 with `DOM_ATTRIBUTE` — `data-ashlar-modal` ↔ `ashlarModal` ↔
  `function AshlarModal(dom)` — so a reader can jump from markup to JS without
  a lookup table and DevTools stack traces show the exact component type.
  Never use generic `_component`/`_constructor` or bare JS built-ins (`Date`, `Number`).

- **Instance lives on the DOM element, not on `window`.** `window.ashlarModal`
  is just the constructor. Each `[data-ashlar-modal]` element gets its own
  instance at `el.ashlarModal`. Multiple instances coexist; there is no
  global registry.

- **Paired before/after events for every state change.** State-changing
  prototype methods dispatch `ashlar-{name}:before-{action}` (cancelable,
  fires before) and `ashlar-{name}:{action}` (non-cancelable, fires after).
  See `## Lifecycle Events` in [components/COMPONENTS.md](../../components/COMPONENTS.md)
  for the contract.

- **`destroy()` is a contract, not a convenience.** Every component
  exposes `destroy()` on its instance. It removes pool memberships,
  disconnects observers, removes `addEventListener` registrations kept
  as instance refs, and deletes `el[DOM_ATTRIBUTE]`. The checklist at
  the bottom of this file enumerates what must be cleaned up.

Attribute sync — the MutationObserver hook that translates external
`setAttribute(...)` calls into internal state — is a separate
convention covered under `## MutationObserver — Attribute Watching`
below, because not every component needs it.

---

## Zero Display Text — Hard Rule

**JS components contain ZERO user-facing text.** No strings that the user sees — not "Loading...", not "No results", not "Delete", not "Close". Nothing.

All display text comes from outside the component:

| Text Type | Source | Who Provides It |
|-----------|--------|-----------------|
| Static UI text (headings, labels, messages) | `<template>` elements | Blade renders translated text: `{{ __('No documents yet') }}` |
| Dynamic labels (button text, toast messages) | `data-ashlar-*-dict` attribute | Blade renders JSON with translations |
| Formatted values (dates, numbers, currency) | `Intl` API | Browser localizes automatically from `<html lang>` |

**Why:** Ashlar is a multilingual library. If "No results" is hardcoded in JS, it can't be translated. Templates and dictionaries are rendered by Blade, which has access to Laravel's translation system (`__()`, `@lang`).

**What IS allowed in JS:**
- Console messages: `console.warn('[time] Missing datetime')` — developer-only, not user-facing
- Attribute values: `'true'`, `'false'`, class names — technical, not display
- Event names: `'ashlar-data-store:request-create'` — internal, not display
- Exceptions & unit fallbacks: see [DOCTRINE.md](../../DOCTRINE.md#4-html-template-system--zero-js-display-text) for authoritative rules and fallback exceptions.

```javascript
// WRONG — hardcoded display text
dom.textContent = 'No results found'
dom.title = 'Click to sort ascending'
button.textContent = 'Loading...'

// RIGHT — text from template
const fragment = _cloneTemplate('empty-state')   // template has translated text
container.appendChild(fragment)

// RIGHT — text from dictionary (buildDict from core)
const dict = buildDict(dom, 'data-ashlar-example-dict')
button.textContent = dict['loading'] || 'Loading...'  // fallback only for dev, Blade always provides dict

// RIGHT — text from Intl
dom.textContent = new Intl.DateTimeFormat(locale).format(date)
```

---

## Attribute Reactions — `effects` / `onAttrChange`

`findElements` watches for NEW elements (childList) via `registerComponent`'s
own observer. Reactions to ATTRIBUTE CHANGES on an already-initialized host
go through the single shared attribute observer `core` installs once on
`document.body` — **never** a private, per-component `MutationObserver` on
your own element.

Declare the reaction in the same `registerComponent` call:

```javascript
const ATTRIBUTES = {
    'data-ashlar-time':        { type: 'enum', values: ['relative', 'short', 'medium', 'long', 'iso'], fallback: 'relative', effect: _onAttributeChange, description: 'Time format style preset or activator' },
    'data-ashlar-time-locale': { type: 'string', effect: _onAttributeChange, description: 'BCP 47 language tag override for time formatting' }
};

registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarTime, 'time', {
    attributes: ATTRIBUTES,
    extraAttributes: ['datetime', 'lang'],
    onAttributeChange: _onAttributeChange
});
```

- A declared effect (in `attributes` or `effects`) runs for its exact name when
  the name starts with `data-`, under any prefix; an undeclared `data-app-*`
  name runs nothing. The unscoped `onAttrChange` catch-all receives `data-ashlar-*`
  names only. Native attribute names (`datetime`, `lang`, `open`) go in
  `extraAttributes` with `onAttributeChange`.
- No attribute list to maintain for performance — the shared observer already
  watches every mutation under `<body>`. Cost is one Map lookup per mutation,
  guarded by an echo check (`oldValue === current value` → skip); a `data-`
  name costs a second lookup into the reactive index, which is keyed by the
  names you declare, so a mutation no component declared reaches no component.
  Declaring an `effect` is what puts your component on that index — the cost of
  a reaction is paid by the pages that use it, not by every page in the build.
- **Do not add your own attribute `MutationObserver`** for attributes on your
  own host element — that duplicates delivery and drifts from the shared
  invariant.
- Cross-check siblings that read the same attribute — `time` reacts to
  `datetime`, so `date`'s text mode must too.
- A component for native elements (every link, every image) is not a special
  case. Register it with an element selector: `external-links` uses
  `registerComponent('a[href], area[href]', …)`. Attributes named in brackets
  are observed, so an `href` change reaches `onAttributeChange`.
- One permanent exception keeps a private observer, and it is not a pattern to
  copy: `progress` must read an attribute on its **parent**, outside the
  host-only boundary the shared observer covers.
- `observeAttributes(names, handler)` and `observeLifecycle({ query, … })` are
  the two halves of the shared observers, for the rare component that cannot
  have an instance on its host (`icon`, `link`). `query` is required.
  See `components/core/README.md`.

---

## Shared Resource Pools

When multiple instances share a resource (timer, formatter, connection), manage it at module level, not per-instance.

### Shared Interval (time pattern)

For components that need periodic updates (relative timestamps, polling indicators):

```javascript
const _pool = new Set()        // instances that need updates
let _intervalId = null

function _startInterval() {
    if (_intervalId) return
    _intervalId = setInterval(_tick, 60000)   // 60s
}

function _stopInterval() {
    if (_pool.size > 0) return
    clearInterval(_intervalId)
    _intervalId = null
}

function _tick() {
    for (const instance of _pool) {
        // Clean up orphaned elements (removed from DOM without destroy())
        if (!document.body.contains(instance.dom)) {
            _pool.delete(instance)
            continue
        }
        instance.render()
    }
    _stopInterval()   // stops if pool is now empty
}

// In constructor:
function AshlarTime(dom) {
    this.dom = dom
    _pool.add(this)
    _startInterval()
}

// In destroy:
AshlarTime.prototype.destroy = function () {
    _pool.delete(this)
    _stopInterval()
    delete this.dom[DOM_ATTRIBUTE]
}
```

**Rules:**
- ONE interval for ALL instances (never per-element)
- Interval starts when first instance needs it, stops when last is removed
- `_tick` always checks `document.body.contains()` — elements can be removed from DOM without `destroy()` being called (innerHTML replacement, etc.)
- `Set` (not `WeakSet`) because we need to iterate — but we clean up manually

### Formatter Cache (time pattern)

`Intl.DateTimeFormat` and `Intl.RelativeTimeFormat` are expensive to create. Cache by key:

```javascript
const _formatters = {}

function _getFormatter(locale, options) {
    const key = locale + ':' + JSON.stringify(options)
    if (!_formatters[key]) {
        _formatters[key] = new Intl.DateTimeFormat(locale, options)
    }
    return _formatters[key]
}
```

Apply this pattern whenever creating reusable objects: formatters, regex patterns, template references.

---

## Template Cloning

DOM structure belongs in `<template>` elements. JS fills values, never creates structure.

```javascript
const _tmplCache = {}

function _cloneTemplate(name) {
    if (!_tmplCache[name]) {
        const tmpl = document.querySelector('[data-ashlar-template="' + name + '"]')
        if (!tmpl) {
            console.warn('[ashlar-' + name + '] Template not found: ' + name)
            return null
        }
        _tmplCache[name] = tmpl
    }
    return _tmplCache[name].content.cloneNode(true)
}
```

**Rules:**
- `cloneTemplate` in `core` caches templates via `Map` + `WeakRef` and automatically re-queries if a cached `<template>` is disconnected or renamed
- Always check return value — template might not exist
- Missing template = `console.warn` + return null (never throw)
- JS fills values via `querySelector` on the cloned fragment, then appends to DOM

---

## Dictionary Pattern (Localization)

For components that display text to users, use hidden elements with `buildDict` from ashlar-core:

```html
<div data-ashlar-toast>
    <ul hidden>
        <li data-ashlar-toast-dict="close">Close</li>
        <li data-ashlar-toast-dict="dismiss">Dismiss all</li>
    </ul>
</div>
```

```javascript
import { buildDict } from '../core';

// Init — reads all dict elements, builds object, removes from DOM
const dict = buildDict(dom, 'data-ashlar-toast-dict');

// Usage — O(1) property access
dict['close']    // 'Close'
dict['dismiss']  // 'Dismiss all'
```

**Rules:**
- Convention: `data-ashlar-{component}-dict="key"` on `<li>` elements inside a single `<ul hidden>`
- `buildDict` reads once at init, removes elements, returns plain object
- Access missing keys with fallback: `dict['key'] || 'default'`
- Blade/server translates the text — JS never contains display strings

### Intl API as Alternative

For date/number formatting, prefer `Intl` over dictionaries:

```javascript
// Locale from HTML lang attribute
const locale = dom.getAttribute('data-ashlar-time-locale')
    || document.documentElement.lang
    || undefined    // browser default

// Intl handles localization automatically
new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
new Intl.RelativeTimeFormat(locale, { style: 'short' })
new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })
```

**Use `Intl` for:** dates, times, numbers, currencies, relative time.
**Use dict for:** UI labels, button text, messages, custom strings.

---

## Accessibility Attributes

Components that change DOM content must update ARIA attributes:

```javascript
// Title attribute for hover context (time)
dom.title = fullFormattedDate    // "January 15, 2025 at 14:30"

// aria-expanded for toggles
trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false')

// aria-busy for loading
container.setAttribute('aria-busy', 'true')

// aria-live for dynamic content updates
container.setAttribute('aria-live', 'polite')   // screen readers announce changes
```

**Rules:**
- `title` attribute on abbreviated content (short dates, truncated text) — full value on hover
- `aria-expanded` on toggle triggers — JS updates, not just CSS
- `aria-live="polite"` on areas that update dynamically (search results, counters)
- `aria-busy="true"` during loading — removed when content ready

---

## Data Flow With ashlar-data-store

Components that display server data connect to `ashlar-data-store` through the coordinator. The component never touches IndexedDB directly.

### Data Component Pattern

```javascript
// Component emits request for data
dom.dispatchEvent(new CustomEvent('ashlar-{component}:request-data', {
    bubbles: true,
    detail: { sort, filters, search }
}))

// Component receives data via event
dom.addEventListener('ashlar-{component}:set-data', function (e) {
    _renderData(instance, e.detail.data)
    _updateFooter(instance, e.detail.total, e.detail.filtered)
})
```

### Coordinator Connects Them

```javascript
// Coordinator listens for data requests
document.addEventListener('ashlar-{component}:request-data', function (e) {
    storeEl.ashlarDataStore.getAll(e.detail).then(function (result) {
        componentEl.dispatchEvent(new CustomEvent('ashlar-{component}:set-data', {
            bubbles: true, detail: result
        }))
    })
})

// Coordinator re-feeds data when store syncs
document.addEventListener('ashlar-data-store:synced', function (e) {
    // Re-query with component's current state
    storeEl.ashlarDataStore.getAll({
        sort: componentEl.ashlarComponent.currentSort,
        filters: componentEl.ashlarComponent.currentFilters,
        search: componentEl.ashlarComponent.currentSearch
    }).then(function (result) {
        componentEl.dispatchEvent(new CustomEvent('ashlar-{component}:set-data', {
            bubbles: true, detail: result
        }))
    })
})
```

**Rules:**
- Component NEVER imports or references store directly
- Component requests data via event, receives via event
- Coordinator is the ONLY bridge between component and store
- Re-feed data on `ashlar-data-store:synced` to pick up background changes

---

## Error Handling

```javascript
// Recoverable — warn and continue
if (!dom) {
    console.warn('[time] Init called with null element')
    return
}

// Already initialized — silent (normal during MutationObserver re-fires)
if (dom[DOM_ATTRIBUTE]) return

// Missing required attribute — warn and skip
const value = dom.getAttribute('datetime')
if (!value) {
    console.warn('[time] Missing datetime attribute:', dom)
    return
}

// JSON parse failure — warn with context
try {
    return JSON.parse(raw)
} catch (e) {
    console.warn('[time] Invalid JSON in dict:', raw)
    return {}
}
```

**Rules:**
- Prefix ALL warnings: `[ashlar-{component}]`
- Missing element/attribute = warn + return (never throw)
- Already initialized = silent return (not a warning)
- JSON parse = try/catch, warn, return default
- Never `alert()`, `confirm()`, `prompt()`
- Never throw exceptions that break the page

---

## Naming Reference

| Element | Convention | Example |
|---------|-----------|---------|
| Data attribute | `data-ashlar-{component}` | `data-ashlar-time` |
| Window API | `window.Ashlar.{component}` | `window.Ashlar.ashlarTime` |
| DOM instance | `el.ashlar{Component}` | `el.ashlarTime` |
| Event (notification) | `ashlar-{component}:{action}` | `ashlar-time:rendered` |
| Event (request) | `ashlar-{component}:request-{action}` | `ashlar-data-store:request-create` |
| Event (before, cancelable) | `ashlar-{component}:before-{action}` | `ashlar-modal:before-close` |
| Dictionary attribute | `data-ashlar-{component}-dict` | `data-ashlar-toast-dict` |
| Template | `data-ashlar-template="{name}"` | `data-ashlar-template="row"` |
| Private function | `_functionName` | `_render`, `_tick` |

---

## Checklist — Before Shipping a Component

### Code
- [ ] Guard: `if (window[DOM_ATTRIBUTE] !== undefined) return`
- [ ] Uses `registerComponent` from `core` (not custom MutationObserver for init)
- [ ] **Zero display text in JS** — all user-facing text from templates, dict, or Intl
- [ ] Attribute reactions declared via `effects` / `onAttrChange` in `registerComponent` (or `observeAttributes` for a bespoke lifecycle) — no private attribute `MutationObserver` on your own host
- [ ] every attribute your reaction (or a helper it calls synchronously) reads as a render/derive input is covered by an `effects` key, `onAttrChange`, or read live via `defineAttrs` at render time — nothing parsed once into instance state and left to drift
- [ ] Shared resources (intervals, connections) at module level, not per-instance
- [ ] Shared interval checks `document.body.contains()` on tick (orphan cleanup)
- [ ] Formatter/template caches at module level
- [ ] `destroy()` method: removes from pools, disconnects observers, deletes DOM reference
- [ ] `destroy()` removes ALL `addEventListener` listeners added during any lifecycle phase (init, open/show) — not just observers and pool references
- [ ] Overlay components only: document-level listeners are paired with open/close (added on open, removed on close) — see the JS skill §Overlay Components
- [ ] Trigger re-init guard: `btn[DOM_ATTRIBUTE + 'Trigger'] = true` before `addEventListener` (prevents duplicate listeners when MutationObserver re-fires on existing triggers)
- [ ] All warnings prefixed with `[ashlar-{component}]`
- [ ] Dict pattern with try/catch and fallback defaults
- [ ] `title` attribute on abbreviated content (hover for full value)
- [ ] ARIA attributes updated on state changes
- [ ] No inline styles via JS — use class toggles or CSS-driven state
- [ ] No direct store/HTTP access — data via coordinator events
- [ ] Works when injected dynamically (MutationObserver auto-init)

### Documentation
- [ ] `components/{name}/README.md` — usage guide: attributes, events, API, HTML examples
- [ ] `demo/admin/{name}.html` — interactive demo with live examples
