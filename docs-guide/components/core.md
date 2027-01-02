---
title: Core
summary: Shared runtime kernel handling component registration, shared observers, templates, DOM binding, and pure utilities.
since: 3.0
category: Runtime Utilities
order: 10
---

# Core

> **Runtime utility (JavaScript kernel, not an HTML UI component)** — Core (`components/core`) runs Ashlar's single shared `MutationObserver` lifecycle and attribute bus, provides `<template>` cloning and `fill()`, and exports pure helpers used when authoring custom components or coordinators.

## When to use it

- Writing custom components or coordinators that register with `registerComponent`, render `<template>` rows with `renderList` / `fill`, or dispatch `CustomEvent`s.
- Reading live attributes via `defineAttrs` and typed readers (`attrInt`, `attrBool`, `attrEnum`).
- For detailed documentation of specialized sub-modules, see [Helpers](./helpers.md), [Reactive](./reactive.md), [Positioning](./positioning.md), [Hash](./hash.md), [Crypto](./crypto.md), and [Window Cache](./window-cache.md).

## Quick start

Import from `@livenetworks/ashlar/components/core/index.js` when bundling, or use `window.Ashlar` on IIFE pages (never load both copies on the same page):

```js
import { registerComponent, defineAttrs, attrSpec, dispatch } from '@livenetworks/ashlar/components/core/index.js';

const ATTRIBUTES = {
	'data-app-counter': { type: 'integer', prop: 'count', fallback: 0, min: 0, effect: sync }
};
const SPEC = attrSpec(ATTRIBUTES);

function sync(el) {
	const inst = el.appCounter;
	if (inst) el.textContent = String(inst.count);
}

function AppCounter(dom) {
	this.dom = dom;
	defineAttrs(this, dom, SPEC);
	sync(dom);
}

AppCounter.prototype.destroy = function () {
	delete this.dom.appCounter;
};

registerComponent('data-app-counter', 'appCounter', AppCounter, 'app-counter', {
	attributes: ATTRIBUTES
});
```

## How it works

Core maintains **one** shared `childList` observer and **one** shared body-level `attributes` observer across the entire page rather than creating one `MutationObserver` per element:

- **`registerComponent(selector, attribute, ComponentFn, componentTag, options)`** initializes matching elements on load (once any boot holds from [Include](./include.md) clear), tracks dynamically added nodes, automatically calls `instance.destroy()` on detached elements, and routes declared attribute changes to `effects` or `onAttrChange`. In production (with debug inactive and no wildcard `onAttrChange` registrations), the shared attribute observer narrows `attributeFilter` to registered attribute names to avoid waking on host `class`/`style`/`aria-*` churn.
- **`observeAttributes` and `observeLifecycle`** return an idempotent `dispose()` function to unregister handlers cleanly.
- **Single Source of Truth (`defineAttrs`)** defines live getter-only properties on `this` that read directly from DOM attributes, rejecting writes in strict mode so JS never holds stale copies.
- **Data-prefix vs. Ashlar-prefix effects:** declared `effects` fire for their exact `data-*` attribute name (supporting project prefixes like `data-app-*`), while an unscoped `onAttrChange` without `attributes` receives `data-ashlar-*` mutations only.
- **Dev warning gate & URL/attribute guards:** Library warnings use `core`'s `warn()` helper, which logs only when dev mode is active (`window.Ashlar.debug === true` or `[data-ashlar-debug]`); Ashlar does not intercept `console.warn`. `fill()`, `fillTemplate()`, `applyTokens()`, and `shouldInterceptLink()` also block `on*`/`srcdoc` attribute writes and unsafe URL schemes (`javascript:`, `vbscript:`, unsafe `data:`/`blob:`).
- **Floating overlay stack (internal):** [Popover](./popover.md) and [Dropdown](./dropdown.md) share one internal module, `core/floating-stack.js`, for the last-opened-first-closed <kbd>Escape</kbd> order, for closing child overlays together with their parent, and for marking every overlay above the first open one with `data-ashlar-floating-stacked` so CSS shows a single backdrop. It is not part of the public API (it is not exported from `components/core/index.js`).

It does **not** issue HTTP requests ([HTTP](./http.md)) or persist application records ([Data Store](./data-store.md)).

## Examples

### Keyed list rendering with `<template>` and `fill()`

`renderList()` reuses existing rows keyed by `data-ashlar-render-key` and moves only elements whose order changed.

```html
<ul id="tag-list"></ul>
<template data-ashlar-template="tag-row">
	<li><span data-ashlar-field="label"></span></li>
</template>
```

```js
import { renderList, fill } from '@livenetworks/ashlar/components/core/index.js';

renderList(
	document.getElementById('tag-list'),
	[{ id: 1, label: 'Alpha' }, { id: 2, label: 'Beta' }],
	'tag-row',
	(item) => item.id,
	(rowEl, item) => fill(rowEl, item)
);
```

## Contract

### Attributes

Core itself does not initialize a widget attribute. It handles shared binding, state, and boot markers used by its utilities and sub-modules:

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-template` | `<template>` | template name (author) | — | Identifies a template cloned via `cloneTemplate()` / `cloneTemplateScoped()`. |
| `data-ashlar-fillable` | container | presence (author) | — | Marks a fill target boundary for `ashlarFill()` and `fill()`. |
| `data-ashlar-field` | descendant | property key (author) | — | Sets `textContent` from `data[prop]` during `fill()`. |
| `data-ashlar-attr` | descendant | `attr:prop, ...` (author) | — | Sets or removes attributes from `data[prop]` during `fill()`. |
| `data-ashlar-show` | descendant | property key (author) | — | Toggles `.hidden` based on `!data[prop]` during `fill()`. |
| `data-ashlar-class` | descendant | `cls:prop, ...` (author) | — | Toggles CSS class `cls` based on `!!data[prop]` during `fill()`. |
| `data-ashlar-render-key` | list row | key string (runtime) | — | Written by `renderList()` to track row identity across updates. |
| `data-ashlar-floating-stacked` | open popover or dropdown menu | presence (runtime) | — | Written by the internal floating overlay stack on every overlay stacked above the first open one, so CSS suppresses duplicate `::backdrop` scrims. |
| `data-ashlar-value` | element | raw string (author / runtime) | — | Machine value read by `readValue()` and mirrored by formatters. |
| `data-ashlar-fill-as` | form control | property key (author) | — | Alternate property name matched by `populateForm()`. |
| `data-ashlar-debug` | `<body>` or subtree | presence (author) | — | Enables `[ashlar-*]` console warnings and attribute validation. |

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-fill` | emits | no | record object \| `null` | Dispatched by `ashlarFill()` onto matching `[data-ashlar-form]` and `[data-ashlar-fillable]` elements. |
| `ashlar-core:locale-change` | emits | no | `{}` | Dispatched on `document` by `ensureLocaleObserver()` when a `lang` attribute changes on `<html>` or descendants. |

### JavaScript API

Selected exports from `components/core/index.js` (also partially attached to `window.Ashlar`, such as `registerComponent`, `observeLifecycle`, `observeAttributes`, `withoutLifecycle`, `dispatch`, `createBatcher`, `ashlarFill`, `registerDataMapper`, `getDataMapper`, `defineAttrs`, `attrSpec`, `attrStr`, `attrInt`, `attrBool`, `attrList`, `attrEnum`, `attrFloat`, `attrJson`, `uuid`):

| Member | Description |
|---|---|
| `registerComponent(selector, attribute, ComponentFn, tag, options)` | Registers component lifecycle, shared `MutationObserver`, and attribute `effects`. |
| `observeLifecycle(entry)` / `observeAttributes(names, fn)` | Low-level shared observer hooks for custom lifecycles (`query` required in `observeLifecycle`); both return an idempotent `dispose()` function. |
| `withoutLifecycle(fn)` | Temporarily suspends `childList` observation during bulk DOM moves. |
| `holdInit()` / `releaseInit()` / `pendingCount()` / `queueBoot(fn)` | Coordinates startup boot gates (used by [Include](./include.md)). |
| `defineAttrs(inst, dom, spec)` / `attrSpec(table)` / `attrEffects(table)` | Creates live attribute getters and effect maps from a component's `ATTRIBUTES` contract. |
| `attrStr` / `attrInt` / `attrFloat` / `attrBool` / `attrList` / `attrEnum` / `attrJson` | Typed live attribute readers; `validateAttrValue` validates in dev mode. |
| `cloneTemplate` / `cloneTemplateScoped` / `fill` / `ashlarFill` / `fillTemplate` / `compileTokens` / `applyTokens` / `renderList` / `buildDict` | Template cloning, scoped DOM binding, keyed list reconciliation, and dictionary extraction. |
| `dispatch` / `dispatchCancelable` / `warn` / `requestData` / `staleDelivery` | Bubbling `CustomEvent` helpers, dev-gated warnings, and query generation guards. |
| `isUnsafeAttrName` / `isUrlAttr` / `isSafeUrl` / `shouldInterceptLink` | Attribute-name (`on*`, `srcdoc`) and URL-scheme security guards shared across template bindings, links, tables, and routing. |
| `serializeForm` / `populateForm` / `resolveFormMethod` / `interceptValueProperty` / `readValue` | Form serialization/hydration and machine-value extraction. |
| `parseDateInput` / `formatDateToISO` / `getSeparators` / `cleanNumericString` / `parseNumber` / `formatNumber` / `calculateProgress` / `compareValues` / `detectValueType` / `prefersReducedMotion` | Shared date, number, progress, sorting, and reduced-motion utilities. |
| `normalizeSearchTerm` / `tokenizeSearchQuery` / `parseSearchFields` / `matchesSearchTokens` / `collapseSearchParts` / `matchesFilterValues` / `parseRangeFilterKey` | Shared search and filter matching (`matching.js`). `matchesFilterValues(value, values)` is a trimmed, case-insensitive exact match against any of `values`; an array `value` matches when any of its elements matches. `parseRangeFilterKey('updated_at[min]')` returns `{ field: 'updated_at', bound: 'min' }`, and `null` for any key that is not a range bound. |
| `createKeyPool` / `htmlRecordKey` / `warnDuplicateKeys` / `reorderChildren` | Keyed DOM node pooling, HTML record key extraction (`htmlRecordKey(record, idAttr, fallbackToId = true)`), duplicate-key dev warnings, and minimal child reordering (`template.js`, `reorder.js`). |
| `calculateSelectionState` / `toggleRowSelection` / `toggleSelectAll` / `recordSelectionId` / `recordSelectionIds` | Immutable selection set math and record ID extraction shared by [Table Select](./table-select.md), [Table](./table.md), and [List](./list.md) (`selection.js`). |
| `columnLock` / `shownColumns` / `columnHeaderCells` / `setNumberValue` / `createResize` | Table column-width locking (`column-lock.js`), header lookup and raw/formatted numeric updates (`dom.js`), and pointer/keyboard edge resizing (`resize.js`). |
| `createBatcher` / `createWindowCache` / `createVirtualScroll` / `computePlacement` / `hash*` / `query*` / `encryptData` / `decryptData` | Re-exported runtime primitives documented in their dedicated pages. |

## Accessibility

`fill()`, `fillTemplate()`, and `applyTokens()` write exclusively through `textContent` and filtered `setAttribute` — never `innerHTML` — and reject `on*`/`srcdoc` attribute names and unsafe URI schemes (`javascript:`, `vbscript:`, unsafe `data:`/`blob:`) from record data.

## Common mistakes

- Loading both `dist/ashlar.iife.js` and importing `components/core/index.js` separately → creates two module scopes with separate registries and data mappers → pick one entry path (ES import or IIFE + `window.Ashlar`).
- Mutating `this.prop = ...` on a `defineAttrs` getter → throws `TypeError` in strict mode → update the DOM attribute via `setAttribute` instead.
- Passing `undefined` to `fill()` expecting a field to clear → `fill()` ignores `undefined` and clears only on `null` → pass `null` to clear text or remove attributes.

## Related

- [Helpers](./helpers.md) — DOM predicates, form utilities, and URL/header helpers.
- [Fill](./fill.md) — declarative trigger and event-driven DOM population.
- [Reactive](./reactive.md) — `createBatcher` microtask coalescing.
- [Positioning](./positioning.md) — floating overlay placement math.
- [Hash](./hash.md) — URL fragment state codec.
- [Crypto](./crypto.md) — Web Crypto AES-GCM encryption helpers.
- [Window Cache](./window-cache.md) — sliding-window sparse cache.
