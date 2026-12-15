# debug

> Activated via the `data-ashlar-debug` attribute on `<body>` (or an element inside `<body>`). It activates dev-mode diagnostics (`isDevMode()`, gating library `warn()` calls without patching global `console.warn`), listens to DOM mutations and `ashlar-*` CustomEvents, verifies cross-references (`data-ashlar-*-for`, `data-ashlar-*-source`), and flags misspelled library attributes against the schema manifest using Levenshtein distance. It introduces zero production overhead, remaining dormant or excluded outside development mode without modifying DOM structure.

---

## 1. Philosophy & Purpose

In production, libraries should remain completely silent and zero-overhead. In development, however, missing templates, broken target IDs (`data-ashlar-toggle-for`), unresolved data stores (`data-ashlar-table-source`), and attribute spelling typos (`data-ashlar-tabl-source`) lead to silent failures and wasted debugging time.

The `debug` component solves this by providing:
1. **Dev-Mode Warning Scope**: Activates `isDevMode()` for `data-ashlar-debug` subtrees so library `warn()` calls log only in dev-enabled scopes (Ashlar never patches `console.warn`).
2. **Generic Cross-Reference Contract Verifier**:
   - Validates that `data-ashlar-*-for` target IDs resolve to existing DOM elements.
   - Validates that `data-ashlar-*-source` and `data-ashlar-*-store` consumers resolve to declared `[data-ashlar-data-store]` providers.
   - Flags duplicate `[data-ashlar-data-store]` instances across the document.
   - Detects misspelled `data-ashlar-*` attributes against the schema-generated attribute manifest.
3. **Console Observation Layer**: Logs every `ashlar-*` CustomEvent dispatched through `core`, and every library attribute mutation, to the console — the library's whole runtime life, visible on demand.
4. **Zero Production Overhead**: Runs strictly in dev mode (`data-ashlar-debug` attribute or `dist/ashlar-dev.js`).

---

## 2. Minimal Blueprint

Add the `data-ashlar-debug` attribute to `<body>`, or to any element whose
subtree should be observed:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <!-- Core library and Dev Verifier -->
    <script src="dist/ashlar.iife.js" defer></script>
</head>
<body data-ashlar-debug>
    <!-- Broken references or typos will be reported clearly in the console -->
    <button data-ashlar-toggle-for="sidebar-menu">Toggle</button>
    <div id="sidebar-menu">Sidebar Content</div>
</body>
</html>
```

The dev-mode warning scope (§1), the cross-reference verifier (§3), and
the console observation layer (§6) activate on elements inside `<body>`'s
subtree — see §6 for the observation layer's host-containment rule.
Placing `data-ashlar-debug` on `<html>` is unsupported and ignored.

---

## 3. Generic Resolvers & Diagnostic Rules

| Rule | Pattern | Description | Example Warning |
|---|---|---|---|
| **ID References** | `data-ashlar-*-for="id"` | Verifies target `#id` exists in the document | `[debug] Unresolved ID reference: <button data-ashlar-toggle-for="menu"> targets "#menu", but no element with id="menu" exists in the document.` |
| **Store References** | `data-ashlar-*-source="store"` | Verifies `[data-ashlar-data-store="store"]` exists in the DOM | `[debug] Unresolved store reference: <table data-ashlar-table-source="users"> targets store "users", but no [data-ashlar-data-store="users"] exists in the document.` |
| **Store Uniqueness** | `[data-ashlar-data-store]` | Ensures store names are globally unique | `[debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="users". Store names must be unique across the document.` |
| **Attribute Spelling** | `data-ashlar-*` | Checks against generated attribute manifest and suggests typos | `[debug] Unknown attribute "data-ashlar-table-sorce" on <table>. Did you mean "data-ashlar-table-source"?` |

---

## 4. Programmatic API

When debug mode is loaded, `window.Ashlar.debug` is available for on-demand verification and testing:

```javascript
// Perform a synchronous scan of the document (or a specific subtree)
const report = window.Ashlar.debug.verify(document.body, { silent: false });

console.log(`Found ${report.total} issue(s):`);
console.log(report.idIssues);
console.log(report.storeIssues);
console.log(report.uniquenessIssues);
console.log(report.spellingIssues);

// Schedule a debounced verification that waits for lifecycle boot queue to settle
window.Ashlar.debug.schedule(document.body, 50, (report) => {
    console.log('DOM verification completed:', report);
});
```

---

## 5. Lifecycle Coordination & False-Alarm Prevention

The verifier hooks into `window.Ashlar`'s `queueBoot` and `pendingCount()`:
- If asynchronous initialization is in progress (`holdInit` > 0 from `include` or router), verification is queued and executes only after boot holds are released.
- Rapid DOM mutations are debounced to ensure sibling elements (e.g. stores and consumers) have fully settled before invariants are asserted.

---

## 6. Console Observation Layer

While a host is active, `core`'s `dispatch()`, `dispatchCancelable()`, and
`ashlarFill()` log every `ashlar-*` CustomEvent they emit — event name, target
element, and detail payload — to the console via `console.groupCollapsed`.
The shared attribute observer likewise logs every mutation of a
`data-ashlar-*` attribute, and of any attribute the library's reactive
registry already observes (`lang`, `href`, `datetime`), as an `old →
new` pair. Page attributes the library has no opinion on (`class`,
`style`, `aria-*`) are never logged — this is the library's runtime life,
not the page's.

**Host containment.** A host is any element carrying `data-ashlar-debug`.
Multiple hosts may be active at once. An event or attribute mutation is
logged only when some active host `.contains()` the target element — this
layer observes its own subtree, exactly like every other component in the
library. Placing `data-ashlar-debug` on `<body>` observes the whole page;
placing it on a smaller container scopes logging to that container's
descendants only.

**Page-wide exception.** A handful of `dispatch()` calls target `window` or
`document` directly — `ashlar-toast:enqueue`, `ashlar-data-store:online` /
`offline` / `quota-exceeded`, `ashlar-core:locale-change` — because no element
subtree can contain a target that isn't an element. These log only when
`document.body` itself is a host.

**Scope.** `data-ashlar-debug` is read from elements inside `document.body`'s
subtree via the shared attribute observer, and is re-evaluated on every
mutation of that attribute — adding or removing it on any descendant of
`<body>` (including `<body>` itself) takes effect immediately, without a
reload, whether added, removed, or toggled in the DOM inspector. An element
that already carries `data-ashlar-debug` at the moment it is inserted into the
document — via `innerHTML`, `appendChild`, `include`, or a router view
swap — becomes an active host immediately on insertion, and stops being one
the moment it is removed. `<html>` is not a supported host for this layer —
unlike the console warning filter in §1, which still reads `data-ashlar-debug`
from `<html>` or `<body>`. The two checks are independent and are not
required to agree.

Nothing is logged via `console.warn` or `console.debug` — `console.warn`
is reserved for markup-error diagnostics (see above), and Chrome hides
`console.debug` below its Verbose log level by default.
