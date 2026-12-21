# 🏛️ Component Authoring & Code Architecture Standards

> **Developer Reference Guide for Ashlar JavaScript Components**  
> This guide establishes the pragmatic coding standards, model separation boundaries, and architectural patterns in Ashlar.

---

## 1. The Pragmatic Model Principle: When to Split

In Ashlar, the decision to extract a standalone `src/{component}-model.js` is governed by **algorithmic complexity and testability**, not dogmatic formality:

```
                 Does the component contain:
 • Complex string parsing / tokenization / normalization?
 • Mathematical / date / formatting calculations?
 • Non-trivial comparison / filtering / sorting algorithms?
 • Rich domain rules with edge cases that need unit tests?
                     /               \
                   YES                NO (Micro-behavior / DOM trigger)
                  /                     \
       ┌──────────────────────┐      ┌─────────────────────────────┐
       │ Extract *-model.js   │      │ Single File Component       │
       │ + 100% Unit Tests    │      │ Consumes core helpers    │
       │                      │      │ (shouldIgnoreClick,         │
       │ (key, number,  │      │  isTargetDisabled,          │
       │  chart, tabs,  │      │  isUsableTarget,            │
       │  sortable,        │      │  isEditableTarget,          │
       │  validate,        │      │  matching, progress, date,  │
       │  date, slug,   │      │  number...)                 │
       │  upload,          │      │                             │
       │  autosave,        │      │ (search, filter,      │
       │  data-store)      │      │  confirm, toggle,     │
       │                      │      │  accordion, dropdown, │
       │                      │      │  tooltip, popover)    │
       └──────────────────────┘      └─────────────────────────────┘
```

### The Honest Model Boundary & Definition of Done (DoD)
* A **Model (`*-model.js`)** must be **deterministic, pure, and free of global dependencies**.
* **Zero Globals & Zero Side-Effects:** No access to `window`, `document`, or `localStorage`. Functions take inputs and return outputs.
* **No Speculative Code:** A function enters a model **only if the DOM shell or system already actively calls it** — never for hypothetical "might be needed" utilities.
* **The 2-Consumer Lifting Rule:** If a pure helper is consumed by 2 or more distinct components (e.g. `calculateProgress`, `parseDateInput`, `formatNumber`, `matchesSearchTokens`, `matchesFilterValues`), it is lifted to `core` sub-modules (`progress.js`, `date.js`, `number.js`, `matching.js`, `compare.js`) to guarantee **0 sibling cross-component imports**. *Shared Infrastructure, Minimal Component Responsibility:* the same applies to lifecycle mechanics with identical semantics across 2 or more components (e.g. deferred form-reset subscription → `bindFormReset`, document-order sorting → `compareDocumentOrder`). Core owns the domain-neutral mechanics; each component keeps only what the event means for it. Prefer native DOM collections (`form.elements`) and the central lifecycle over parallel registries, state mirrors, repeated scans, or multi-pass reconciliation — add bookkeeping only when a demonstrated contract requires it.
* **Testing Value:** If a function merely wraps `a || b` or `Boolean(x)`, it does **not** belong in a separate model file. Model files exist to protect complex business and algorithmic logic against regressions.

---

## 2. Core Shared Primitives in `core`

General browser event predicates, DOM guards, and domain primitives belong centrally in **`core`** to eliminate duplication across components:

* **`shouldIgnoreClick(event)`**: Detects modifier keys (`Ctrl`, `Meta`, `Shift`, `Alt`) or non-primary mouse buttons (`button !== 0`).
* **`isTargetDisabled(element)`**: Checks `.disabled`, `aria-disabled="true"`, or `[inert]` ancestors.
* **`isUsableTarget(element, action)`**: Full predicate verifying connection, enablement, visibility (`isVisible`), and method support.
* **`isEditableTarget(element)`**: Detects if the target is an editable input, textarea, select, or `[contenteditable]` container.

---

## 3. Two-Tier Component Structure (For Domain-Heavy Components)

When a component meets the Pragmatic Model Principle (e.g. `key`, `validate`, `date`, `number`, `chart`, `tabs`, `slug`), it is structured into two tiers:

```
components/{name}/
├── src/
│   ├── {name}-model.js    <-- Pure domain logic & algorithms (Tested in tests/{name}.test.js)
│   └── ln-{name}.js       <-- DOM shell (registerComponent, MutationObserver, events)
└── ln-{name}.js           <-- Compiled bundle
```

### Example: Domain Model (`src/key-model.js`)
```javascript
/**
 * Normalizes shortcut keys to canonical forms and sorts modifiers.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeShortcut(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const parts = raw.split('+').map(p => p.trim()).filter(Boolean);
    if (!parts.length) return '';
    // ... modifier sorting and key canonicalization ...
    return parts.join('+');
}

/**
 * Normalizes keyboard event to shortcut string descriptor.
 * @param {KeyboardEvent} event
 * @returns {string}
 */
export function eventToShortcut(event) {
    if (!event) return '';
    const key = canonicalKey(event.key);
    if (!key || MODIFIER_ORDER.indexOf(key) !== -1) return '';
    const parts = [];
    if (event.ctrlKey) parts.push('Ctrl');
    if (event.altKey) parts.push('Alt');
    if (event.shiftKey) parts.push('Shift');
    if (event.metaKey) parts.push('Meta');
    parts.push(key);
    return parts.join('+');
}
```

---

## 4. Lifecycle & Event Contract Rules

1. **Cancelable `before-*` Events:**
   * Dispatch `dispatchCancelable(el, 'ashlar-{name}:before-{action}', detail)` **only when the state transition is logically cancelable** by an application coordinator.
   * Do not invent cancelable pre-events for actions where the browser must unconditionally proceed with a native default (e.g. final button clicks).

2. **Attribute as Single Source of Truth:**
   * Component state is written to DOM attributes (`setAttribute`); the shared core attribute observer dispatches the change to the component's declared reaction (`effects` / `onAttrChange` in `registerComponent`, or an `observeAttributes` handler), which updates visual/ARIA state and emits post-fact events.

3. **Zero Hardcoded Display Text in JS:**
   * User-facing text must come from `<template>` clones, `data-ashlar-*-dict` dictionaries via `buildDict()`, or browser `Intl` APIs. Never hardcode English labels into JS models or components.

4. **Clean, Leak-Proof `destroy()`:**
   * Teardown must remove any event listeners, clear instance references, and delete `el[DOM_ATTRIBUTE]`.

5. **Named Constructors (PascalCase 1:1 with `DOM_ATTRIBUTE`):**
   * Name every component constructor in PascalCase matching `DOM_ATTRIBUTE` 1:1 (e.g., `AshlarDate`, `AshlarSearchControl`, `TaskActivity`). Never use generic `_component`/`_constructor` or bare JS globals like `Date`/`Number`.
