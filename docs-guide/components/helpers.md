---
title: Helpers
summary: Core DOM predicates, event dispatchers, form serialization/population, template binding, locale, and lifecycle helpers.
since: 3.0
category: Runtime Utilities
order: 11
---

# Helpers

> **Runtime utility (JavaScript API, not an HTML UI component)** — `components/core/helpers.js` gathers Ashlar's shared DOM, template, form serialization, event dispatch, locale, and comparison functions into one import path for custom components and coordinators.

## When to use it

- Authoring custom components or project coordinators that need safe DOM queries, template cloning, `fill()`, form serialization, event dispatch, or locale lookups without reimplementing browser glue.
- For individual specialized utilities, see [Core](./core.md), [Fill](./fill.md), [Reactive](./reactive.md), [Positioning](./positioning.md), [Hash](./hash.md), and [Crypto](./crypto.md).

## Quick start

```js
import { serializeForm, populateForm, fill, dispatch } from '@livenetworks/ashlar/components/core/index.js';

const form = document.querySelector('#profile-form');
const payload = serializeForm(form, { typed: true });

fill(document.getElementById('summary'), payload);
dispatch(form, 'app-profile:saved', { payload });
```

## How it works

`helpers.js` keeps pure utility logic decoupled from any component instance across seven sub-modules (`events.js`, `dom.js`, `form.js`, `http.js`, `locale.js`, `template.js`, `lifecycle.js`, plus `compare.js`):

- **Safe DOM population:** `fill()` and `fillTemplate()` use `textContent` and filtered `setAttribute` exclusively (never `innerHTML`), skip `undefined` keys, clear on `null`, block `on*`/`srcdoc` attributes and unsafe URL schemes, and respect `[data-ashlar-fillable]` and `[data-ashlar-render-key]` nesting boundaries.
- **Typed form serialization:** `serializeForm(form)` returns strings by default; passing `{ typed: true }` converts `number`/`range` inputs to `Number` (or `null` when empty) and single checkboxes to booleans.
- **Centralized event and warning sinks:** `dispatch()` / `dispatchCancelable()` always bubble (`bubbles: true`) and feed Core's debug sink when [Debug](./debug.md) is active.

## Examples

### Reading raw machine values and sorting consistently

Use `readValue()`, `detectValueType()`, and `compareValues()` so formatted numbers/dates sort by their underlying values rather than display text.

```js
import { readValue, detectValueType, compareValues, getLocale } from '@livenetworks/ashlar/components/core/index.js';

const cells = Array.from(document.querySelectorAll('td[data-col="amount"]'));
const values = cells.map((td) => readValue(td));
const type = detectValueType(values); // 'number' or 'string'
const locale = getLocale(cells[0]);

cells.sort((a, b) => compareValues(readValue(a), readValue(b), type, locale));
```

## Contract

### Attributes

`helpers` processes Core's binding attributes (`data-ashlar-template`, `data-ashlar-fillable`, `data-ashlar-field`, `data-ashlar-attr`, `data-ashlar-show`, `data-ashlar-class`, `data-ashlar-fill-as`, `data-ashlar-render-key`, `data-ashlar-value`) documented on [Core](./core.md) and [Fill](./fill.md).

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-fill` | emits | no | record object \| `null` | Dispatched by `ashlarFill()` onto `[data-ashlar-form]` and `[data-ashlar-fillable]` targets. |
| `ashlar-core:locale-change` | emits | no | `{}` | Dispatched on `document` by `ensureLocaleObserver()` when a `lang` attribute mutates. |

### JavaScript API

Re-exported from `components/core/index.js` and `components/core/helpers.js` (some functions are also attached to `window.Ashlar` as noted in [Core](./core.md)).

| Group | Members |
|---|---|
| **Lifecycle & observers** | `registerComponent`, `findElements`, `observeAttributes`, `observeLifecycle`, `withoutLifecycle`, `holdInit`, `releaseInit`, `pendingCount`, `queueBoot` |
| **Templates & binding** | `cloneTemplate`, `cloneTemplateScoped`, `fill`, `ashlarFill`, `fillTemplate`, `renderList`, `buildDict` |
| **Events & debug gates** | `dispatch`, `dispatchCancelable`, `warn`, `requestData`, `setDebugSink`, `setPersistSink`, `hasActiveDebug`, `isDevMode` |
| **DOM & interaction checks** | `guardBody`, `isVisible`, `shouldIgnoreClick`, `isEditableTarget`, `isTargetDisabled`, `isUsableTarget`, `shouldInterceptLink`, `isUnsafeAttrName`, `isUrlAttr`, `isSafeUrl`, `readValue`, `setHidden`, `restoreHidden` |
| **Forms** | `coerceBool`, `resolveFormMethod`, `serializeForm`, `populateForm`, `interceptValueProperty` |
| **HTTP & mappers** | `buildUrl`, `getHeaders`, `parseHeaders`, `registerDataMapper`, `getDataMapper` |
| **Locale & sorting** | `getLocale`, `ensureLocaleObserver`, `registerLocaleFallback`, `getLocaleFallback`, `detectValueType`, `compareValues` |

## Accessibility

Target predicates (`shouldIgnoreClick`, `isTargetDisabled`, `isUsableTarget`, `isEditableTarget`) respect `disabled`, `aria-disabled="true"`, `[inert]`, and `[contenteditable]` boundaries consistently across components. `setHidden` and `restoreHidden` use native `hidden` while preserving authored `.hidden` classes.

## Common mistakes

- Calling `serializeForm(form)` without `{ typed: true }` when building JSON API payloads → single checkboxes serialize as `["on"]` and numbers as strings → pass `{ typed: true }`.
- Setting `el.value = ...` directly on [Date](./date.md) or [Number](./number.md) inputs instead of `populateForm()` + dispatching `input`/`change` → formatter and validation listeners miss the update.

## Related

- [Core](./core.md) — full Core module overview and typed attribute readers.
- [Fill](./fill.md) — declarative click triggers and `ashlarFill()`.
- [Form](./form.md) — uses `populateForm` and `resolveFormMethod`.
