---
name: debug
classification: simple
status: stable
domain: frontend
summary: Development diagnostics and contract verifier providing console log suppression, generic cross-reference validation (*-for, *-source), typo detection, and CSS visual linter integration.
source: components/debug/src/debug.js
tags: [debug, diagnostics, verifier, contracts, linter, dev-tooling]
---

# 🛠️ debug

> **Classification:** 🟢 Simple Component / Service (Layer 1 - Developer Tooling & Contract Verifier)  
> Activated via the `data-ashlar-debug` attribute on `<body>` (or an element inside `<body>`). It gates library console warnings (`[ashlar-`), listens to DOM mutations and `ashlar-*` CustomEvents, verifies cross-references (`data-ashlar-*-for`, `data-ashlar-*-source`), and flags misspelled library attributes against the schema manifest using Levenshtein distance. It introduces zero production overhead, remaining dormant or excluded outside development mode without modifying DOM structure.

---

## 1. Core Behavior & Responsibility

`debug` provides runtime developer diagnostics, cross-element contract verification, and visual HTML linting for Ashlar. It fulfills four primary functions:

1. **Global Warning Suppressor / Filter:** Intercepts console warnings prefixed with `[ashlar-` or `[window.Ashlar`. By default, these warnings are suppressed to keep production browser logs clean. When `data-ashlar-debug` is placed on `<body>`, warnings are logged to the console. When placed on a nested container, warnings and event logs are strictly scoped to that container's subtree.
2. **Generic Cross-Reference Contract Verifier:**
   - **ID References (`*-for`):** Scans all `data-ashlar-*-for` attributes (e.g. `data-ashlar-toggle-for`, `data-ashlar-modal-for`, `data-ashlar-tabs-for`, `data-ashlar-search-for`, `data-ashlar-popover-for`) and verifies that the referenced element `id` exists in the document.
   - **Store References (`*-source`, `*-store`):** Scans consumer store attributes (e.g. `data-ashlar-table-source`, `data-ashlar-list-source`, `data-ashlar-chart-source`, `data-ashlar-editor-source`) and verifies that a matching `[data-ashlar-data-store="NAME"]` exists.
   - **Store Uniqueness:** Flags duplicate `[data-ashlar-data-store]` instances with identical names.
   - **Attribute Typo Detection:** Compares unknown `data-ashlar-*` attributes against the schema-generated attribute manifest via Levenshtein distance and suggests closest matches.
3. **Lifecycle Timing Coordination:** Waits for asynchronous boot holds (`pendingCount() === 0` via `queueBoot`) and debounces rapid DOM mutations so newly mounted elements and templates settle before running assertions.
4. **Visual HTML Linter (Dev CSS):** In conjunction with `ashlar-dev.css`, visually highlights local HTML structural errors and un-semantic markup directly in the browser UI.

JavaScript source: [`debug.js`](../../components/debug/src/debug.js) and [`debug-verifier.js`](../../components/debug/src/debug-verifier.js).

> [!IMPORTANT]
> **Zero Production Overhead Guarantee:**
> - **Production Mode:** When `data-ashlar-debug` is omitted and `window.Ashlar.debug` is falsy, the `hasActiveDebug()` gate bypasses attribute collection and validation immediately.
> - **Standalone Dev Bundle:** The verifier is compiled into `dist/ashlar-dev.js` and `demo/dist/ashlar-dev.js`, maintaining 0 bytes in pure production bundles.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Place `data-ashlar-debug` on `<body>` (or any container whose subtree you wish to debug):

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="stylesheet" href="dist/ashlar-dev.css" />
  <script src="dist/ashlar.iife.js" defer></script>
</head>
<body data-ashlar-debug>
  <!-- Valid connection -->
  <button data-ashlar-toggle-for="user-menu">Toggle Menu</button>
  <div id="user-menu">Menu Content</div>

  <!-- Broken connection: will trigger [debug] Unresolved ID reference warning -->
  <button data-ashlar-toggle-for="missing-sidebar">Broken Toggle</button>
</body>
</html>
```

### Programmatic Diagnostics API

```javascript
// Perform a synchronous scan and inspect the diagnostic report
const report = window.Ashlar.debug.verify(document.body, { silent: false });
console.log(report.total, report.idIssues, report.storeIssues, report.spellingIssues);

// Schedule a debounced verification respecting boot queue holds
window.Ashlar.debug.schedule(document.body, 50, (report) => {
  console.log('Verification finished:', report);
});
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|
| `data-ashlar-debug` | `html` / `body` | Flag | — | Activates dev warnings, runs contract verification, and enables visual CSS dev styles. |
| `data-ashlar-debug` | Any element | Flag | — | Attaches component debug instance to `element.ashlarDebug`. |

### Generic Verification Rules

| Rule Category | Attribute Pattern | Checked Invariant | Diagnostic Output (`console.warn`) |
|---|---|---|---|
| **ID References** | `data-ashlar-*-for="id"` | Target `#id` must exist in document. | `[debug] Unresolved ID reference: <button data-ashlar-toggle-for="menu"> targets "#menu", but no element with id="menu" exists in the document.` |
| **Store References** | `data-ashlar-*-source="name"` | `[data-ashlar-data-store="name"]` must exist. | `[debug] Unresolved store reference: <table data-ashlar-table-source="users"> targets store "users", but no [data-ashlar-data-store="users"] exists in the document.` |
| **Store Uniqueness** | `[data-ashlar-data-store]` | Store names must be unique across the document. | `[debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="users". Store names must be unique across the document.` |
| **Attribute Spelling** | `data-ashlar-*` | Must exist in schema manifest. | `[debug] Unknown attribute "data-ashlar-table-sorce" on <table>. Did you mean "data-ashlar-table-source"?` |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|

*(debug emits and listens to no custom ashlar-* events)*

---

## 4. CSS Styling & Behavioral Concept

The visual diagnostic styling lives strictly within `ashlar-dev.css` (compiled from [ashlar-dev.scss](../../theme/ashlar-dev.scss)):
- **Scope Isolation:** All CSS lint rules are nested under `:is(html, body)[data-ashlar-debug]`.
- **Structural Errors:** Outlines invalid nesting (e.g. form controls outside form wrappers) with high-visibility dashed borders and warning badges.
- **Separation of Concerns:** Pure visual/local validation is performed by CSS, while cross-element resolution (IDs, store providers) is handled by `debug-verifier.js`.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- **Broken Target Detection:** Identifies missing target IDs on triggers (`data-ashlar-toggle-for`, `data-ashlar-modal-for`, `data-ashlar-tabs-for`) which would otherwise break keyboard focus and screen reader navigation.
- **Common Pitfalls:**
  - **Shipping `ashlar-dev.css` / `ashlar-dev.js` to Production:** Include only `ashlar.css` and `ashlar.js` in production builds.
  - **Expecting Instant Scans During SSR/Boot:** The verifier deliberately defers assertions until `queueBoot` holds are released to prevent false positives while partial DOM trees load.

---

## 6. Sequence & Lifecycle Flow

```mermaid
sequenceDiagram
    participant DOM as Document DOM
    participant Core as core (queueBoot)
    participant Debug as debug (Verifier)
    participant Console as Browser Console

    Note over DOM, Debug: DOM Boot with [data-ashlar-debug]
    DOM->>Debug: Initialize ashlarDebug
    Debug->>Core: Check pendingCount() & queueBoot
    Core-->>Debug: Boot holds drained & DOM settled
    Debug->>DOM: Scan ID refs (*-for), Store refs (*-source), Typo attributes
    alt Unresolved Reference Found
        Debug->>Console: console.warn("[debug] Unresolved reference...")
    else Clean Valid Markup
        Debug->>Console: (Silent - 0 warnings)
    end
```

---

## 7. Related Components & Coordinators

- **Source Modules:**
  - [`debug.js` (Component Shell)](../../components/debug/src/debug.js)
  - [`debug-verifier.js` (Verification Engine)](../../components/debug/src/debug-verifier.js)
  - [`generated-attributes.js` (Attribute Manifest)](../../components/debug/src/generated-attributes.js)
- **Coordinators & Core:**
  - [`core/lifecycle.js` (queueBoot, pendingCount)](../../components/core/lifecycle.js)
  - [`ui-coordinator.js`](../../components/ui-coordinator/src/ui-coordinator.js)
- **Modular Component Dev Styles:**
  - [ashlar-table-dev.scss](../../components/table/table-dev.scss)
  - [ashlar-toggle-dev.scss](../../components/toggle/toggle-dev.scss)
  - [ashlar-modal-dev.scss](../../components/modal/modal-dev.scss)
