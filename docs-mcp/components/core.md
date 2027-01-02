---
name: core
classification: service
status: stable
domain: frontend
summary: Shared utility primitives, DOM binding engines, template cloning, and component initialization helpers for Ashlar.
source: components/core/index.js
tags: [core, helpers, dom-binding, templates, service]
---

# ⚙️ core

> **Classification:** ⚙️ Service (Layer 3 - Shared Infrastructure Primitives)

---

## 1. Core Behavior & Responsibility

`core` serves as the base layer of the Ashlar architecture. It exports common DOM utilities, template rendering functions, event dispatchers, form serialization, component registration, dictionary builders, and reactive state management primitives.

The JavaScript source is entry-pointed at [index.js](../../components/core/index.js) and implemented across modular sub-files in [components/core/](../../components/core/).

Key responsibilities include:
- **Component Lifecycle Registration (`registerComponent`):** Registers component classes with MutationObserver-based lifecycle management — a single library-wide shared `childList` observer for auto-instantiation and teardown, plus a single library-wide shared attribute observer (installed once on `document.body`, narrowed via `attributeFilter` in production from declared `attributes`/`observeAttributes` and unfiltered when debug or wildcard `onAttrChange` is active) that dispatches attribute mutations to each component's declared reaction (`attributes` / `effects` / `onAttrChange`, or the earlier `onAttributeChange` / `extraAttributes`, both still supported).
- **Template System (`cloneTemplate`, `cloneTemplateScoped`, `fillTemplate`):** Clones HTML `<template>` tags safely and interpolates text nodes and attribute placeholders (`{{ prop }}`).
- **Declarative DOM Binding (`fill`, `ashlarFill`):** Maps Javascript objects directly onto DOM elements via `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, and `data-ashlar-class`, and broadcasts `ashlar-fill` events across form and display containers.
- **Event Dispatch & Request Primitives (`dispatch`, `dispatchCancelable`, `requestData`):** Emits custom events with standard `bubbles: true` settings and handles cancelable lifecycle hooks and table/list pagination data requests.
- **Form & Input Processing (`serializeForm`, `populateForm`, `resolveFormMethod`, `interceptValueProperty`, `bindFormReset`, `readValue`):** Serializes typed inputs (booleans, numbers, multi-selects), populates HTML forms, intercepts value properties, binds deferred coalesced form-reset callbacks, and reads raw `data-ashlar-value` machine values.
- **Network, Headers & Mapping (`shouldInterceptLink`, `buildUrl`, `getHeaders`, `parseHeaders`, `registerDataMapper`, `getDataMapper`):** Standardizes URL path join math, link interception, JSON headers, and domain record ingress/egress mappers.
- **Sub-module Aggregation:** Re-exports the render batcher (`reactive`), window caches (`window-cache`), persistence (`persist`), hash state (`hash`), floating UI math (`positioning`), and encryption (`crypto`).

> [!IMPORTANT]
> **What the module does NOT do (Orthogonality Doctrine):**
> - **UI Control Logic:** `core` provides functions and component registration hooks, not interactive widgets or DOM state observers itself.
> - **Network Requests:** Fetching data is handled by [`http`](./http.md) and backend connectors.
> - **Direct CSS Manipulation:** Style changes are handled strictly through class toggling (`data-ashlar-class`, `data-ashlar-show`) or explicit positioning coordinate writes.

---

## 2. Minimal HTML Markup & Usage Variants

`core` functions are imported directly into custom components and coordinators:

```javascript
import { registerComponent, cloneTemplate, fill, dispatch } from '../../core';

// 1. Register a custom component with automatic MutationObserver lifecycle.
// Declare `attributes` (or `effects`) so the shared observer indexes them and filters DOM mutations in production;
// `onAttrChange` without an `attributes` table receives `data-ashlar-*` names only (unfiltered).
registerComponent('[data-ashlar-card]', 'ashlarCard', MyCardComponent, 'ashlar-card', {
    attributes: {
        'data-ashlar-card-status': {
            type: 'string',
            effect: (dom, attrName, oldValue) => dom.ashlarCard.render(),
            description: 'Card status value'
        }
    }
});

// 2. Clone a template by name and fill fields
const clone = cloneTemplate('user-card', 'my-component');
fill(clone, { name: 'Jane Doe', role: 'Admin' });

// 3. Append to DOM and notify surrounding coordinators
document.body.appendChild(clone);
dispatch(document.body, 'user-card:created', { name: 'Jane Doe' });
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

This service module exposes no declarative HTML attributes directly on itself.

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `registerComponent` | `(selector: String, attribute: String, ComponentFn: Class\|Function, componentTag?: String, options?: Object)` | `Function` | Registers a component constructor with MutationObserver subtree tracking, auto-instantiation, and automatic `destroy()` teardown on node removal. Attribute reactions are declared via `options.effects` (per-name handlers) and/or `options.onAttrChange` (catch-all), dispatched by the one shared body-level attribute observer: declared effects run for their exact name under any `data-` prefix (undeclared `data-app-*` names run nothing), while unscoped `onAttrChange` receives `data-ashlar-*` names only; `options.onAttributeChange` / `options.extraAttributes` remain supported for native attributes and components still on per-list registration. |
| `attrStr` | `(el: HTMLElement, name: String, fallback?: String)` | `String` | Live-reads a string attribute; returns `fallback` when absent. |
| `attrInt` | `(el: HTMLElement, name: String, fallback?: Number)` | `Number` | Live-reads an integer attribute (`parseInt(..., 10)`); returns `fallback` on `NaN`. `"0"` stays `0`. |
| `attrBool` | `(el: HTMLElement, name: String, fallback?: Boolean)` | `Boolean` | Live-reads a boolean attribute (`false`/`0` -> `false`, other present values -> `true`; uses `!!fallback` when absent). |
| `attrList` | `(el: HTMLElement, name: String)` | `Array<String>` | Live-reads a comma-separated attribute into a trimmed, non-empty string array. |
| `attrEnum` | `(values: Array<String>, fallback?: any)` | `Function` | Returns a cached `(el, name)` reader returning `fallback` unless raw attribute value is in `values`. |
| `attrFloat` | `(el: HTMLElement, name: String, fallback?: Number)` | `Number` | Live-reads a floating-point attribute (`parseFloat`); returns `fallback` on `NaN`. |
| `attrJson` | `(el: HTMLElement, name: String, fallback?: any)` | `any` | Live-reads and parses a JSON attribute; returns `fallback` when empty or invalid JSON. |
| `attrSpec` | `(table: Object)` | `Object` | Compiles a component's declarative `ATTRIBUTES` map into a `defineAttrs` spec, auto-inferring readers from `type`. |
| `attrEffects` | `(table: Object)` | `Object\|null` | Extracts the `{ [attrName]: effectFn }` map from a component's `ATTRIBUTES` table, or `null` if none declare `effect`. |
| `validateAttrValue` | `(entry: Object, value: String\|null, attrName: String, componentTag?: String, el?: Element)` | `Boolean` | Validates a raw attribute value against an `ATTRIBUTES` entry (`enum`, `integer`, `float`, `boolean`, `json`), logging via `warn()` in dev mode. |
| `defineAttrs` | `(instance: Object, dom: HTMLElement, spec: Object)` | `Object` | Installs getter-only properties on `instance` that re-read `dom`'s attributes on every access via the typed readers above (or a custom reader of the same `(el, name, fallback)` shape). Assignment throws in strict mode — nothing is copied into instance state. |
| `observeAttributes` | `(names: Array<String>, handler: Function)` | `Function` | Registers a raw handler on the shared attribute observer for components that own their own lifecycle and need only the attribute half of the invariant — no instance gate, no `data-ashlar-` prefix gate. `handler(el, attributeName, oldValue)`. Returns an idempotent disposer. |
| `observeLifecycle` | `(entry: { query: String, onInit?: Function, onSubtreeChange?: Function, onDestroy?: Function })` | `Function` | Shared `childList` observer for a component that cannot use `registerComponent`. `query` is required: only matching elements are reported, and a missing one throws. Registering the same entry object twice is a no-op. Returns an idempotent disposer. |
| `withoutLifecycle` | `(fn: Function)` | `any` | Temporarily drains and disconnects the shared `childList` lifecycle observer while running synchronous DOM reordering `fn`. |
| `cloneTemplate` | `(name: String, componentTag?: String)` | `DocumentFragment\|null` | Clones a `<template data-ashlar-template="name">` element. A cached template is used only while it is connected and still carries its name. |
| `cloneTemplateScoped` | `(root: HTMLElement, name: String, componentTag?: String)` | `DocumentFragment\|null` | Searches for a scoped `<template data-ashlar-template="name">` within `root` before falling back to document-global lookup. |
| `fillTemplate` | `(clone: DocumentFragment\|HTMLElement, data: Object)` | `DocumentFragment\|HTMLElement` | Replaces `{{ prop }}` placeholders inside text nodes and element attribute values (skipping `on*` / `srcdoc` attributes and stripping unsafe URL schemes on `href`/`src`/`action`/`formaction`). A missing, `null`, or `undefined` value prints an empty string. |
| `compileTokens` | `(root: HTMLElement\|DocumentFragment)` | `{ texts: Array, attrs: Array }` | Pre-compiles `{{ key }}` text and safe attribute bindings once on a cloned row for fast repeated `applyTokens` updates. |
| `applyTokens` | `(bindings: Object, data: Object)` | `void` | Applies `data` to pre-compiled token bindings, diff-skipping unchanged values and stripping unsafe URL schemes. |
| `fill` | `(root: HTMLElement\|DocumentFragment, data: Object)` | `HTMLElement\|DocumentFragment` | Binds data to `[data-ashlar-field]`, `[data-ashlar-attr]`, `[data-ashlar-show]`, and `[data-ashlar-class]` elements inside `root`. `undefined` or missing properties are not written, `null` clears (empty text or `removeAttribute`), `''` writes an empty string, only differing values are written, `data-ashlar-attr="value:x"` also sets `.value`, `data-ashlar-attr` refuses `on*`/`srcdoc` and unsafe URL schemes, and elements inside a nested `[data-ashlar-fillable]` or `renderList` row are skipped. |
| `ashlarFill` | `(container: HTMLElement, record: Object\|null)` | `HTMLElement` | Dispatches `ashlar-fill` custom event to `[data-ashlar-form]` and `[data-ashlar-fillable]` descendants (or container itself). `null` triggers form/display clear. |
| `renderList` | `(container: HTMLElement, items: Array, templateName: String, keyFn: Function, fillFn: Function, componentTag?: String)` | `void` | Keyed DOM list renderer matching `data-ashlar-render-key`. A row whose key stays is the same element and only rows that change place are moved; duplicate keys render every item and warn in development, and a throwing `keyFn` or `fillFn` leaves the container as it was. |
| `reorderChildren` | `(parent: HTMLElement, ordered: Array<HTMLElement>)` | `void` | Reconciles `parent`'s child order to `ordered` with minimal DOM moves using LIS and `moveBefore` when connected. |
| `warnDuplicateKeys` | `(tag: String, name: String, keys: Array, container: HTMLElement, prefix?: String)` | `void` | Logs a single dev-mode warning via `warn()` listing any duplicate keys rendered in a list or table. |
| `createKeyPool` | `()` | `{ add: Function, take: Function }` | Builds an O(1) lookup pool of existing keyed DOM rows (supporting duplicate/null keys without prototype collisions). |
| `htmlRecordKey` | `(record: Object, idAttr?: String, fallbackToId?: Boolean)` | `String\|null` | Resolves a stable string key from `record.id` or the root tag's `idAttr` (and `id` when `fallbackToId` is `true`, the default) in `record.html`. |
| `dispatch` | `(element: HTMLElement, eventName: String, detail?: Object)` | `void` | Dispatches a bubbling `CustomEvent` (`bubbles: true`). |
| `dispatchCancelable` | `(element: HTMLElement, eventName: String, detail?: Object)` | `CustomEvent` | Dispatches a bubbling, cancelable `CustomEvent` (`cancelable: true`). Returns the event object to check `event.defaultPrevented`. |
| `requestData` | `(component: Object, eventName: String, keyName: String)` | `void` | Re-filters, sorts, and re-renders list/table components, then dispatches data request event with current sort, filter, and search state. |
| `staleDelivery` | `(view: Object, detail?: Object)` | `Boolean` | Returns `true` when an incoming data delivery's `queryGen` is older than the view's current generation (or mismatched in windowed mode). |
| `isDevMode` | `(el?: Element)` | `Boolean` | Returns `true` when `window.Ashlar.debug === true` or `el` resides inside an active `[data-ashlar-debug]` scope (excluding `<html>`). |
| `hasActiveDebug` | `()` | `Boolean` | Fast check for whether global debug, a debug sink, or any `[data-ashlar-debug]` host exists in the document. |
| `warn` | `(message: String, ...rest)` | `void` | Library warning helper that prints `console.warn` only when `isDevMode()` holds for the first `Element` argument (or globally). |
| `setDebugSink` | `(sink: Function\|null, isContained?: Function)` | `void` | Installs or clears the debug event/attribute sink and containment check used by `components/debug`, refreshing the attribute observer filter. |
| `setPersistSink` | `(sink: Object\|null)` | `void` | Installs or clears the persistence restore/save sink used by `components/persist`. |
| `buildDict` | `(root: HTMLElement, selector: String)` | `Object` | Reads hidden list item dictionary strings (e.g. `<li data-ashlar-dict="key">Value</li>`) into a key-value object and removes them from the DOM. |
| `guardBody` | `(setupFn: Function, componentTag: String)` | `void` | Defers script execution until `DOMContentLoaded` if `document.body` is not yet available. |
| `findElements` | `(root: HTMLElement, selector: String, attribute: String, ComponentClass: Class)` | `void` | Instantiates `ComponentClass` on all matching elements under `root` that lack `el[attribute]`. |
| `isVisible` | `(el: HTMLElement)` | `Boolean` | Returns true if element has a non-zero layout width/height or bounding client rects. |
| `setHidden` | `(saved: Map, el: HTMLElement, hidden: Boolean)` | `void` | Saves initial `hidden`/`.hidden` state in `saved` and toggles native `el.hidden`. |
| `restoreHidden` | `(saved: Map, el: HTMLElement)` | `void` | Restores `el`'s original `hidden` attribute and `.hidden` class saved by `setHidden`. |
| `isUnsafeAttrName` | `(name: String)` | `Boolean` | Returns `true` for inline `on*` event handler attribute names and `srcdoc`. |
| `isUrlAttr` | `(name: String)` | `Boolean` | Returns `true` for URL-bearing attributes (`href`, `src`, `action`, `formaction`, `xlink:href`, `poster`, `data`). |
| `isSafeUrl` | `(value: unknown, attrName?: String)` | `Boolean` | Rejects `javascript:`, `vbscript:`, `blob:`, and unsafe `data:` schemes (allowing empty/relative paths, `http:`, `https:`, `mailto:`, `tel:`, and raster `data:image/*` on `src`/`poster`). |
| `compareDocumentOrder` | `(a: Node, b: Node)` | `Number` | `Array.prototype.sort` comparator for document (tree) order (`FOLLOWING` → `-1`, `PRECEDING` → `1`, same node → `0`). |
| `readValue` | `(el: HTMLElement)` | `String` | Reads native `value` if present, then `data-ashlar-value`, then `datetime` on `<time>`, else returns trimmed `textContent`. Single path for machine value extraction. |
| `setNumberValue` | `(el: HTMLElement\|null, val: Number\|null)` | `void` | Writes the raw number into `data-ashlar-value` (and `<data>` `.value`), and updates `el.ashlarNumber.value` or `textContent`. `null` or `NaN` clears all three. |
| `columnHeaderCells` | `(host: HTMLElement)` | `HTMLTableCellElement[]` | Returns the `<th>` elements of the last `<tr>` of the host's `<thead>` as an array, or `[]` when there is no `<thead>` or row. |
| `interceptValueProperty` | `(dom: HTMLElement, descriptor: PropertyDescriptor, callbacks: { get?: Function, set?: Function })` | `void` | Intercepts programmatic `value` getter/setter on inputs to sync custom formatting. |
| `bindFormReset` | `(control: Element, callback: Function)` | `{ cancel: Function, dispose: Function }` | Runs `callback` one macrotask after a native `reset` of the control's owning form restores control values — once per burst of resets, only if at least one reset was not cancelled, never after `cancel()`/`dispose()` or while `control` is disconnected. Owner is resolved at each reset (`control.form` or `closest('form')`). `cancel()` drops a pending callback superseded by a newer write; `dispose()` is idempotent. |
| `coerceBool` | `(value: unknown)` | `Boolean` | Coerces form strings (`'false'`, `'0'`, `''`, `'off'`, `'no'`) to `false` and other truthy values to `true`. |
| `serializeForm` | `(form: HTMLFormElement, opts?: { typed?: Boolean, exclude?: String })` | `Object` | Serializes form inputs into a plain JavaScript object. Option `typed: true` converts numbers to `Number` and single checkboxes to booleans. |
| `populateForm` | `(form: HTMLFormElement, data: Object)` | `Array<HTMLElement>` | Populates form elements matching field names or `data-ashlar-fill-as` overrides. |
| `resolveFormMethod` | `(form: HTMLFormElement)` | `String` | Determines effective HTTP method (`_method` hidden input value or `form.method`). |
| `getLocale` | `(el?: HTMLElement)` | `String` | Detects document or element BCP 47 locale tag (e.g. `"en-US"`, `"mk-MK"`). |
| `registerLocaleFallback` | `(langPrefix: String, dictionary: Object)` | `void` | Registers fallback month and day names for a language prefix (e.g. `"mk"`). |
| `getLocaleFallback` | `(lang: String)` | `Object\|null` | Retrieves registered fallback month/day dictionary for a language code. |
| `shouldInterceptLink` | `(event: MouseEvent, anchor: HTMLAnchorElement)` | `Boolean` | Checks if a link click should be intercepted by in-app SPA routers (left click, same origin, safe URL scheme, non-blank, non-download). |
| `buildUrl` | `(...segments: Array<String>)` | `String` | Joins URL path segments, stripping duplicate slashes. |
| `getHeaders` | `(customHeaders?: Object, auth?: String)` | `Object` | Compiles standard JSON headers with optional Bearer token or custom headers. |
| `parseHeaders` | `(str: String, componentName?: String)` | `Object` | Safely parses a JSON header string, returning an empty object on error. |
| `registerDataMapper` | `(name: String, mapper: { ingress: Function, egress: Function })` | `void` | Registers domain data mappers for record transformation in connectors/stores. |
| `getDataMapper` | `(name: String)` | `Object` | Retrieves a registered data mapper (or identity fallback). |
| `holdInit` | `()` | `void` | Increments the global boot holds counter to block component initialization. |
| `releaseInit` | `()` | `void` | Decrements the global boot holds counter, draining the boot queue when it reaches zero. |
| `pendingCount` | `()` | `Number` | Returns the current active boot hold count. |
| `queueBoot` | `(fn: Function)` | `void` | Enqueues `fn` to run once active boot holds drain (or via `setTimeout(fn, 0)` when `0`). |
| `VIRTUAL_THRESHOLD` | `const Number` | `200` | Record count threshold above which virtual scrolling activates in `table`/`list`. |
| `BUFFER_ROWS` | `const Number` | `15` | Default overscan row count kept above and below the visible virtual window. |
| `calculateVirtualWindow` | `(offset: Number, viewportHeight: Number, rowHeight: Number, totalCount: Number, bufferRows?: Number, columns?: Number)` | `Object` | Computes `{ start, end, topPadding, bottomPadding }` for the visible slice. |
| `keepScrollPosition` | `(el: HTMLElement, write: Function)` | `void` | Runs `write()` and restores ancestor/document scroll positions (`behavior: 'instant'`). |
| `createVirtualScroll` | `(config: { host: HTMLElement, body: HTMLElement, from?: HTMLElement, onFrame: Function, onResize: Function })` | `Object` | Tracks scrollport/resize observers and returns `{ metrics, scrollBy, schedule, destroy }`; `schedule()` asks for a frame after a change that neither scrolls nor resizes a box. |
| `createResize` | `(handle: HTMLElement, config: { axis?: 'x'\|'y', edge?: 'end'\|'start', onStart: Function, onResize: Function, onEnd?: Function })` | `Object` | Manages moving one edge by pointer (with capture) or arrow keys (10px per keydown, `Escape` cancels), clamping, RTL-aware axis/edge sign, and rAF batching; returns `{ destroy }`. |
| `queryParse` | `(searchStr?: String)` | `Object` | Parses `location.search` (or `searchStr`) into a key-value map. |
| `queryGet` | `(key: String)` | `String\|null` | Reads a single query parameter from `window.location.search`. |
| `querySet` | `(key: String, value: String\|null)` | `void` | Updates or deletes a URL query parameter via `history.replaceState` without reloading. |
| `resolveQueryParam` | `(el: Element, defaultSuffix?: String)` | `String\|null` | Resolves query parameter key from `[data-ashlar-query]` or target component ID. |
| `querySortEncode` | `(fieldOrColumn: String, direction: String)` | `String\|null` | Encodes sort field and direction as `field.asc` / `field.desc` (`null` for `none`). |
| `querySortDecode` | `(val: String, queryParams?: Object)` | `{ fieldOrColumn: String, direction: String }\|null` | Decodes query sort strings or legacy `sort_field`/`sort_dir` parameters. |
| `queryFilterEncode` | `(values: Array<String>)` | `String\|null` | Encodes selected filter values as a comma-separated URI-encoded string. |
| `queryFilterDecode` | `(val: String)` | `Array<String>` | Decodes comma-separated URI-encoded filter values back into strings. |
| `uuid` | `()` | `String` | Generates a cryptographically secure v4 UUID (`crypto.randomUUID` or `crypto.getRandomValues` fallback; fails closed if unavailable). |
| `uint8ToBase64` | `(bytes: Uint8Array)` | `String` | Encodes a `Uint8Array` into Base64 in 32 KB chunks. |
| `base64ToUint8` | `(base64: String)` | `Uint8Array` | Decodes a Base64 string into a `Uint8Array`. |
| `calculateProgress` | `(rawValue: unknown, rawMax?: unknown, min?: Number)` | `Object` | Computes `{ value, min, max, clampedValue, percentage }` with numerical clamping. |
| `calculateSelectionState` | `(allIds: Array, selectedIds: Set\|Array)` | `Object` | Computes `{ totalCount, selectedCount, isAllSelected, isIndeterminate }` over `allIds`. |
| `toggleRowSelection` | `(selectedSet: Set, rowId: String\|Number, forceState?: Boolean)` | `Set` | Returns a new `Set` with `rowId` added, removed, or toggled immutably. |
| `toggleSelectAll` | `(selectedSet: Set, allIds: Array, selectAll: Boolean)` | `Set` | Returns a new `Set` with all non-null IDs in `allIds` added or removed without touching other IDs. |
| `recordSelectionId` | `(record: Object\|null, idAttr: String, seeded?: Boolean)` | `String\|null` | Resolves a record's selection ID from `record.el` when `seeded`, else via `htmlRecordKey(record, idAttr, false)` (no plain `id` fallback). |
| `recordSelectionIds` | `(records: Array, idAttr: String, seeded?: Boolean)` | `String[]` | Maps `records` through `recordSelectionId`, omitting `null` entries. |
| `columnLock` | `(widths: Number[], hostWidth: Number)` | `Object\|null` | Computes the `<col>` widths `{ columns, cols }` that lock a table's columns: percentages when the header cells fit the host, pixels when they overflow it, one per cell that has a box; `null` when none has one. |
| `shownColumns` | `(widths: Number[])` | `String` | Returns `'1'` for each column-header cell that has a box and `'0'` for one hidden by CSS; the `columns` value of a lock. |
| `parseDateInput` | `(raw: unknown)` | `Date\|null` | Parses ISO strings, Unix timestamps (seconds or ms), or Date objects into a valid `Date` or `null`. A date-only `YYYY-MM-DD` is local midnight of that day (not UTC), so it round-trips through `formatDateToISO` in every timezone; a non-existent calendar date returns `null`. |
| `formatDateToISO` | `(date: Date)` | `String` | Formats a Date object to standard `YYYY-MM-DD` string. |
| `getSeparators` | `(locale?: String)` | `Object` | Extracts localized grouping and decimal separators (`{ groupSep, decimalSep, fmt }`). |
| `cleanNumericString` | `(raw: String, groupSep: String, decimalSep: String)` | `String` | Normalizes localized user numeric input by stripping currency/whitespace and standardizing decimal separator to `.`. |
| `parseNumber` | `(raw: unknown, locale?: String)` | `Number` | Parses localized numeric strings into a valid `Number` or `NaN`. |
| `formatNumber` | `(num: Number, locale?: String, options?: Object)` | `String` | Formats a number with `Intl.NumberFormat` with cached formatters and decimal limits. |
| `shouldIgnoreClick` | `(event: MouseEvent)` | `Boolean` | Returns true if click was with modifier keys (Ctrl/Meta/Shift/Alt) or non-primary mouse button (`button !== 0`). |
| `isTargetDisabled` | `(element: HTMLElement)` | `Boolean` | Returns true if element or any ancestor is disabled, has `aria-disabled="true"`, or is inside `[inert]`. |
| `isUsableTarget` | `(element: HTMLElement, action: String)` | `Boolean` | Returns true if element is connected, visible, enabled, and supports the requested action method. |
| `isEditableTarget` | `(element: HTMLElement)` | `Boolean` | Returns true if element is an `<input>`, `<textarea>`, `<select>`, or `[contenteditable]` container. |
| `ensureLocaleObserver` | `(callback: Function)` | `void` | Subscribes a callback to `MutationObserver` watching `document.documentElement` (`lang` / `dir` attribute changes). |
| `detectValueType` | `(values: Iterable<any>)` | `'number'\|'string'` | Detects if all non-empty values in a collection are finite numbers, otherwise resolves to `'string'`. |
| `compareValues` | `(a: any, b: any, type: String, locale?: String)` | `Number` | Performs type-aware null-safe comparison (-1, 0, 1) using numeric subtraction or localized `Intl.Collator`. |
| `normalizeSearchTerm` | `(raw: unknown)` | `String` | Trims and lowercases search input. |
| `tokenizeSearchQuery` | `(raw: unknown)` | `Array<String>` | Tokenizes search queries on whitespace for multi-term AND matching. |
| `parseSearchFields` | `(rawFields: unknown)` | `Array<String>\|null` | Parses comma-separated search field selectors into trimmed field names. |
| `matchesSearchTokens` | `(text: String, tokens: Array<String>)` | `Boolean` | Evaluates case-insensitive AND matching of tokens across text content. |
| `collapseSearchParts` | `(parts: Array<String>)` | `String` | Joins and normalizes collected text parts into lowercase searchable text. |
| `matchesFilterValues` | `(text: String \| Array, values: Array<String>)` | `Boolean` | Evaluates case-insensitive OR matching of active filter values. An array value matches when any element matches. |
| `parseRangeFilterKey` | `(key: String)` | `{ field, bound } \| null` | Splits a range filter key (`field[min]` / `field[max]`) into field and bound. |
| `prefersReducedMotion` | `()` | `Boolean` | Returns `true` when `(prefers-reduced-motion: reduce)` matches. Read live on every call for JS-driven motion components (`motion.js`). |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-fill` | Emits | No | Dispatched by `ashlarFill` to trigger data population or reset across fillable containers. | `Object` (record data) \| `null` (reset signal) |
| `ashlar-core:locale-change` | Emits | No | Dispatched on `document` whenever a `lang` attribute changes anywhere in the page; `date`, `number` and `time` re-format on it, and `external-links` refreshes its hints. The language is switched by setting `lang` — never by dispatching this event. | `{}` |

---

## 4. Sub-Module Export Summary

`core` re-exports infrastructure modules and pure primitives from sub-files:

- [`reactive`](./reactive.md) — `createBatcher`
- [`window-cache`](./window-cache.md) — `createWindowCache`
- [`persist`](./persist.md) — `persistGet`, `persistSet`, `persistRemove`, `persistClear`
- [`hash`](./hash.md) — `hashParse`, `hashGet`, `hashSet`, `hashLinkClick`, `hashSortEncode`, `hashSortDecode`, `hashFilterEncode`, `hashFilterDecode`, `resolveHashNamespace`
- **`query.js`** — `queryParse`, `queryGet`, `querySet`, `resolveQueryParam`, `querySortEncode`, `querySortDecode`, `queryFilterEncode`, `queryFilterDecode`
- [`positioning`](./positioning.md) — `computePlacement`, `measureHidden`
- [`crypto`](./crypto.md) — `setCryptoKey`, `getCryptoKey`, `clearCryptoKey`, `hasCryptoKey`, `deriveCryptoKey`, `encryptData`, `decryptData`, `uint8ToBase64`, `base64ToUint8`, `uuid`
- **`attrs.js`** — `attrStr`, `attrInt`, `attrBool`, `attrList`, `attrEnum`, `attrFloat`, `attrJson`, `validateAttrValue`, `defineAttrs`, `attrSpec`, `attrEffects`
- **`dom.js`** — `guardBody`, `isVisible`, `shouldIgnoreClick`, `isTargetDisabled`, `isUsableTarget`, `isEditableTarget`, `shouldInterceptLink`, `readValue`, `setHidden`, `restoreHidden`, `isUnsafeAttrName`, `isUrlAttr`, `isSafeUrl`, `compareDocumentOrder`, `columnHeaderCells`, `setNumberValue`
- **`form.js`** — `coerceBool`, `resolveFormMethod`, `serializeForm`, `populateForm`, `interceptValueProperty`, `bindFormReset`
- **`events.js`** — `dispatch`, `dispatchCancelable`, `requestData`, `staleDelivery`, `warn`, `isDevMode`, `hasActiveDebug`, `setDebugSink`, `setPersistSink`
- **`virtual-scroll.js`** — `VIRTUAL_THRESHOLD`, `BUFFER_ROWS`, `calculateVirtualWindow`, `createVirtualScroll`, `keepScrollPosition`
- **`resize.js`** — `createResize`
- **`reorder.js`** — `reorderChildren`
- **`template.js`** — `cloneTemplate`, `cloneTemplateScoped`, `fill`, `ashlarFill`, `fillTemplate`, `compileTokens`, `applyTokens`, `warnDuplicateKeys`, `createKeyPool`, `htmlRecordKey`, `renderList`, `buildDict`
- **`selection.js`** — `calculateSelectionState`, `toggleRowSelection`, `toggleSelectAll`, `recordSelectionId`, `recordSelectionIds`
- **`date.js`** — `parseDateInput`, `formatDateToISO`
- **`number.js`** — `getSeparators`, `cleanNumericString`, `parseNumber`, `formatNumber`
- **`progress.js`** — `calculateProgress`
- **`column-lock.js`** — `columnLock`, `shownColumns`
- **`matching.js`** — `normalizeSearchTerm`, `tokenizeSearchQuery`, `parseSearchFields`, `matchesSearchTokens`, `collapseSearchParts`, `matchesFilterValues`, `parseRangeFilterKey`
- **`compare.js`** — `detectValueType`, `compareValues`
- **`motion.js`** — `prefersReducedMotion`

---

## 5. Accessibility (ARIA) & Common Pitfalls

- **Sanitization & Injection:** `fillTemplate` and `fill` use `textContent` and `setAttribute` exclusively. They never assign `innerHTML`, preventing XSS vulnerabilities from untrusted record fields.
- **Common Pitfall — Untyped Serialization:** In default (untyped) `serializeForm(form)` mode, numeric inputs return strings (`"123"` instead of `123`) and single checkboxes return `["on"]` (or field value array) rather than a boolean (`true`/`false`). Pass `{ typed: true }` when submitting JSON payloads to ensure proper type coercions.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    participant App as Application / Form
    participant Core as core (helpers)
    participant DOM as Component DOM / Template

    App->>Core: registerComponent('[data-ashlar-widget]', 'ashlarWidget', WidgetClass, 'ashlar-widget', { effects })
    Core->>DOM: shared childList observer tracks added/removed nodes
    Core->>DOM: shared body-level attribute observer dispatches declared data-* / data-ashlar-* mutations to effects/onAttrChange
    
    App->>Core: cloneTemplate('row-template')
    Core->>DOM: Clone <template> node
    Core-->>App: Return DocumentFragment

    App->>Core: ashlarFill(container, record)
    Core->>DOM: Dispatch 'ashlar-fill' CustomEvent
    DOM->>App: Form/Fillable handles data population
```

---

## 7. Related Components

- [`helpers`](./helpers.md) — Complete helper function reference for DOM and form operations.
- [`reactive`](./reactive.md) — Microtask render batching.
- [`persist`](./persist.md) — Namespaced `localStorage` persistence.
- [`guides/component-authoring`](../guides/component-authoring.md) — Guide to authoring custom components using core primitives.
