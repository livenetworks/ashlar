# Core Architectural Principles

> This document explains Ashlar's foundational philosophy, hard constraints, and **verified legitimate exceptions** where real source code pragmatically diverges from idealized rules.

---

## 1. Epistemic Labels Used in This Skill

Throughout these references, statements are separated by category:

- **Mandatory Architectural Principle** — Binding design constraint defined in `DOCTRINE.md` / `CLAUDE.md`.
- **Verified Implementation Fact** — Behavior confirmed directly in live v3.2.2 source code.
- **Established Convention** — Consistent codebase pattern used across components even if undocumented.
- **Recommendation** — Practical engineering guidance where multiple valid choices exist.
- **Known Limitation** — Verified boundary or trade-off in the current implementation.

---

## 2. DOM-First Philosophy *(Mandatory Architectural Principle)*

> **Core Axiom:** *The DOM is the public, observable state surface (Control Plane), while JavaScript maintains implementation mechanics and local-first application data.*

1. **HTML Is the Foundation & Source of Structural Truth:** Interfaces are authored as complete, semantic HTML5 documents or `<template>` fragments. JavaScript enhances existing markup; it does not author UI trees.
2. **Attribute-Driven Configuration & Control:** Behavior and external state are configured through `data-ashlar-*` (or project-scoped `data-{project}-*`) attributes. Modifying a host attribute in browser DevTools immediately activates the component's effect via the shared `MutationObserver` — no rebuild, no special DevTools plugin.
3. **Zero Virtual DOM & Zero Hydration Mismatch:** Ashlar never mirrors the DOM into a secondary JS tree. Direct, diff-checked helpers (`fill()`, `applyTokens()`, `renderList()`, `reorderChildren()`) update only changed nodes in place.
4. **Native Vanilla JavaScript:** All shipped library modules are plain ES modules with IIFE component closures and zero runtime npm dependencies. Client components do not assume TypeScript, decorators, JSX, or build-time compilers. (TypeScript exists in the repository strictly for local dev/demo servers such as `server.ts` and `worker.ts`.)
5. **No Framework Component Patterns:** React/Vue/Angular/Svelte abstractions — Virtual DOM diffing, `useEffect`-style hooks, `new Proxy` / signal graphs, Shadow DOM, `customElements.define`, and pseudo-class SPA controllers (`mount()`/`unmount()`) — conflict with Ashlar's runtime model and must not be introduced.
6. **Long-Term Standards Alignment:** Core primitives build directly on W3C standards: `<dialog>`, Popover API, `CustomEvent`, `MutationObserver`, `IntersectionObserver`, CSS `:has()`, `@container`, logical properties, `Intl`, IndexedDB, and Web Crypto API.

---

## 3. Core Design Doctrines *(Mandatory Architectural Principles)*

### Command & Query Separation (CQS)

| Direction | Allowed | Forbidden |
| --- | --- | --- |
| **Command (Mutation)** | `el.setAttribute('data-ashlar-modal', 'open')` or `dispatch(el, 'ashlar-modal:request-open', {})` | `el.ashlarModal.open()`, `store.create(...)` from a coordinator |
| **Query (Read State)** | `el.ashlarModal.isOpen`, `el.getAttribute('data-ashlar-modal')`, `store.getAll(...)` after `store.ready` | Reading private `_`-prefixed fields or `window.Ashlar._*` runtime internals |

### Component Isolation & Zero Sibling Imports

- Layer 1 components never import or reference sibling components (e.g., `modal.js` never imports `toast.js`; `table.js` never imports `filter.js`).
- Communication happens exclusively through bubbling `CustomEvent`s (`{ bubbles: true }`) or attribute writes orchestrated by a Layer 2 coordinator.
- **Self-Cleanup Only:** A component never deletes or rewrites attributes/classes created by a sibling component. Two components sharing an element must produce the same result in any load order.

### The 2-Consumer Lifting Rule

When **2 or more** distinct components need the same pure algorithm, parsing logic, or math formula, lift it into a dedicated module under `components/core/` instead of cross-importing:

- `components/core/matching.js` — search tokenization & filter matching (`search`, `filter`, `list`, `table`).
- `components/core/compare.js` — type detection & localized `Intl.Collator` comparison (`sort`, `list`, `table`).
- `components/core/date.js` — timezone-safe `parseDateInput` & `formatDateToISO` (`date`, `time`).
- `components/core/number.js` — localized parsing/formatting (`number`, `count`, `stat`).
- `components/core/progress.js` — clamped percentage math (`progress`, `circular-progress`).
- `components/core/positioning.js` — viewport-aware placement (`dropdown`, `popover`, `tooltip`).
- `components/core/virtual-scroll.js` & `window-cache.js` & `reorder.js` — virtualization & LIS reconciliation (`table`, `list`, `template.js`).

### Present Children Only

A coordinator over **independent participants** (`data-coordinator` over store/connector/queue, `ui-coordinator`) works with whichever children exist in the DOM — including none. An absent optional child is a valid topology, not an error. Only a coordinator **defined by** its children (`accordion` over `toggle`) requires them.

### Deterministic DOM vs. Phantom Race Conditions

Because bubbling `CustomEvent`s can originate only from elements physically attached and initialized in the live DOM, Virtual-DOM timing gaps ("unmounted component setState race conditions") do not exist in Ashlar coordinators. Avoid speculative defensive guards (`if (!el) return;` chains for structurally guaranteed elements) — they violate **No Speculative Code** and hide real markup bugs.

*(Exception: Asynchronous callbacks — `fetch`, IndexedDB, `setTimeout`, `queueMicrotask` — **must** guard `if (this._destroyed) return;` because teardown can occur while work is in flight.)*

### No Speculative Code (Definition of Done)

Functions enter a `*-model.js` or `core/` module only when a live caller uses them. Dead exports, "might be needed later" helpers, and speculative extension points are excluded.

### Lightweight Route & Feature Coordinators

Application-level page and route coordinators must be lean, declarative IIFEs (~20–60 lines) that listen to `ashlar-router:navigated` or domain events, query state, dispatch `ashlar-fill` or `request-*` events, and react to lifecycle notifications. Do not author them as heavy pseudo-classes with `prototype`, `mount()`, and `unmount()`.

---

## 4. State Ownership Boundary Summary

| Tier | Where It Lives | Examples | Rule |
| --- | --- | --- | --- |
| **1. Public Control State** | DOM `data-ashlar-*` / `data-{project}-*` attributes | `open`/`close`, active tab key, sort field/dir, search term, modal mode | Observable, editable from outside; component obeys it via `effects`. |
| **2. Application Data** | `data-store` + IndexedDB | Record collections, row caches, sync metadata, offline queue | Never serialized into DOM attributes. |
| **3. Operational Mechanics & Transient Status** | Private JS fields on component instance | `AbortController`, `_queryGen`, debounce timers, `createBatcher`, connecting/uploading/loading flags | Never mirrored into public `data-ashlar-*` attributes; status changes emit events so coordinators decide presentation. |

---

## 5. Verified Legitimate Exceptions *(Verified Implementation Facts)*

Blindly applying doctrines without knowing these real exceptions causes friction and incorrect refactors:

| Doctrine | Legitimate Exception in v3.2.2 Source | Exact Scope / Reason |
| --- | --- | --- |
| HTML `<template>` for all dynamic DOM | **Micro-component exception (`confirm`)** | Behavioral button decorator uses Two-Element Mode (`data-ashlar-confirm-idle` / `data-ashlar-confirm-active`) or attribute string instead of `<template>`. |
| Zero display text in JS | **Measurement unit fallbacks** | Universal unit symbols (`'B'`, `'KB'`, `'MB'`, `'GB'`, `'ms'`, `'s'`) may act as runtime fallbacks only **after** checking the HTML dictionary (`buildDict`) first. |
| Self-cleanup only (never touch sibling output) | **`obfuscator` read-only skip** | `obfuscator` explicitly skips `[data-ashlar-external-links-hint]` so accessibility hints stay readable (`DOCTRINE.md` §2). |
| State lives in attributes, never classes | **Transient animation class** | `toast` adds/removes `.ashlar-enter` / `.ashlar-out` within one animation/removal cycle and nothing reads them back (`toast.js:112,152,160`). |
| State lives in attributes, never classes | **Sanctioned functional `.hidden` class** | `tabs` (`tabs.js:166`), `validate` (`validate.js:51,66,165`), `fill` (`template.js:107`), and `table-coordinator` (`table-coordinator.js:60,95,98`) toggle `.hidden` (paired with `panel.hidden` in `tabs`). `DOCTRINE.md` & `component-router.md` note this does not license ad-hoc utility classes. |
| State lives in attributes, never classes | **Internal runtime CSS sync classes** *(note doc discrepancy)* | Components sync `.open` (`toggle.js:92,145,155`), `body.ashlar-modal-open` (`modal.js:121,193,228`), `.ashlar-validate-valid`/`-invalid` (`validate.js:54-55,171-174`), and `.ashlar-ajax--loading` (`ajax.js:131,137`) (line numbers from the v3.2.2 audit). `.ashlar-filter-active` was removed in v3.3.0: `table-coordinator` writes no indicator, and the active-filter look is CSS on the filter root's `data-ashlar-filter-values`. **External callers must still only write `data-ashlar-*` attributes, never these classes.** See `../VERIFICATION-REPORT.md` §4. |
| Zero inline `el.style.*` in JS | **Dynamic geometry & native picker** | `positioning.js` floating coordinates, `virtual-scroll` spacer heights, progress widths/dash offsets, and `date`'s hidden native picker input (`docs-mcp/doctrine/js-component-model.md`). Never use `el.style.*` for decorative styling or show/hide toggles. |
| Overlay document-level listeners | **Overlay exception** | `modal`, `dropdown`, `popover`, `tooltip` may attach up to three document-level touchpoints paired to open/close (dismissal Escape/outside-click, focus management, one body state hook) acting strictly as sensors feeding their own attribute state machine. |
| Single-element vs. bulk confirmation | **`confirm` vs. `modal`** | `confirm` (two-click in-place) is strictly for single-element, low-impact actions. Bulk/multi-item or high-impact operations **must** use a `<dialog data-ashlar-modal>` listing affected resources and explicit Confirm/Cancel buttons. |
| Anti-harvesting | **`obfuscator` default** | Publicly authored `mailto:` and `tel:` links must use `data-ashlar-obfuscator` unless explicitly asked to leave raw text. |
