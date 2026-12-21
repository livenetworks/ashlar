# Testing, Diagnostics & Debugging Reference

> **Verified against:** `components/core/events.js`, `components/debug/src/debug.js`, `components/debug/src/debug-verifier.js`, `package.json`, `tests/headless/README.md`, and `docs/architecture/diagnostics.md` (`v3.2.2`).

---

## 1. Activating Scoped Development Mode

Production pays near-zero diagnostic overhead because checks gate behind `hasActiveDebug()` / `hasDebugFlag()` (`components/core/events.js`):

- **Global mode:** Set `window.Ashlar.debug = true;` before (or alongside) runtime activity.
- **Scoped DOM mode:** Add `data-ashlar-debug` to `<body>` or any container **inside** `<body>`.
  - **Edge case (`events.js:31`):** Placing `data-ashlar-debug` on `<html>` (`document.documentElement`) is **invalid** and explicitly ignored because `<html>` sits outside the observed `document.body` subtree.
- **Library warning helper:** Always emit runtime warnings via `warn(message, el)` (prints only when `isDevMode(el)` holds). Never use raw `console.warn` for dev diagnostics, never use `alert()`/`confirm()`/`prompt()`, and never throw across observer handlers.

---

## 2. Automated Diagnostics (`ashlar-dev.js` & `ashlar-dev.css`)

### A. DOM Contract Verifier (`components/debug/src/debug-verifier.js`)

Load `dist/ashlar-dev.js` (`@livenetworks/ashlar/dev.js`). Call `window.Ashlar.ashlarDebug.verify(root?, { silent? })` (or `schedule(root?, delay?, cb?)`):

| Check | Function | What It Flags |
| --- | --- | --- |
| **ID references** | `verifyIdReferences` | Empty or unresolved `data-ashlar-*-for="targetId"` references. |
| **Attribute spelling** | `verifyAttributeSpelling` | Unknown `data-ashlar-*` attributes compared against generated `VALID_ATTRIBUTES`, suggesting closest match via Levenshtein distance. |
| **Store uniqueness** | `verifyStoreUniqueness` | Duplicate store names declared on `data-ashlar-data-store`. |
| **Store references** | `verifyStoreReferences` | Empty or unresolved `data-ashlar-*-source` / `data-ashlar-*-store` targets. |

> **Known v3.2.2 Verifier Caveat (`debug-verifier.js:162-166,203`):** `verifyStoreReferences` queries `[data-ashlar-data-store="<name>"]` and checks a non-existent `window.Ashlar.ashlarDataStore.getStore(name)`, while `data-store.js:211` treats `data-ashlar-data-store` as a valueless marker and uses `el.id` as the store name. If you author bare `<li id="users" data-ashlar-data-store>`, `verifyStoreReferences` can report a false-positive `store-unresolved` warning. Always check live source before changing markup to appease that check.

### B. CSS-Only Visual DOM Linter (`dist/ashlar-dev.css`)

Link `ashlar-dev.css` strictly in local/staging environments alongside `[data-ashlar-debug]`. Modular rules in `components/<name>/<name>-dev.scss` (aggregated by `theme/ashlar-dev.scss`) surface structural markup errors visually via two SCSS mixins:

- `@include dev-dom-error("message")` — red dashed border + warning banner on block/container elements (including `[data-ashlar-data-store-frozen]`).
- `@include dev-inline-error("message")` — inline warning label next to invalid controls.

---

## 3. Verification & Test Suites (`package.json`)

| Command | Scope |
| --- | --- |
| `npm test` | **Primary CI gate:** runs `check:doc-links`, `sync:schemas:check`, `sync:events:check`, `sync:css-tokens:check`, `sync:changelog:check`, `generate:llms:check`, and `node --test "tests/*.test.js"` (64 Node unit test suites using lightweight DOM mocks and `fake-indexeddb`). |
| `node --test tests/<name>.test.js` | Targeted unit test for one model or core module (e.g., `attrs.test.js`, `data-store.test.js`, `router.test.js`, `table.test.js`, `contrast.test.js`, `sass-consistency.test.js`, `schemas.test.js`, `events-sync.test.js`). |
| `npm run test:p0` | Runs `tests/p0-data-integrity.test.js`. |
| `npm run test:headless` | Runs full headless Puppeteer suite (`tests/headless/run-all.mjs`). |
| `npm run test:visual` | Compares Ashlar SCSS vs. Tailwind CSS v4 across 67 demo admin pages (`--static`, `--interactive`, or specific page names). |
| `npm run test:dual -- --all` | Dual-engine layout and reactive assertions across all pages. |
| `npm run test:perf` / `test:perf:compare` | Benchmarks interaction latency, DOM node churn, and JS heap across 46 interactive JS components; flags `>20%` regressions against `tests/headless/perf-history.json`. |
| `npm run build` / `npm run build:dist` | Full build (`dist/` bundles, standalone component IIFEs, SCSS/Tailwind CSS, sync scripts, demos). |

**Scope discipline:** On frontend/CSS/markup tasks, verify with builds, sync checks, and JS unit tests — do **not** run heavy backend test suites (e.g., PHPUnit, database migrations, or server tests unless server files changed). If browser automation is unavailable or restricted in the environment, rely on code inspection, builds, and unit tests, and provide concise manual verification steps.

---

## 4. Symptom-to-Cause Debugging Playbook

| Symptom | Likely Cause (Verified) | Fix |
| --- | --- | --- |
| Nothing auto-initializes on load | Script loaded before `<body>` without `defer` (check `guardBody` warning) or imported `dist/ashlar.js` instead of `core/index.js` helpers | Add `defer` (or `type="module"`), use correct bundle export. |
| Dev warnings or attribute validation never fire | `data-ashlar-debug` placed on `<html>` instead of `<body>` or inner container | Move `data-ashlar-debug` to `<body>` or a subtree wrapper. |
| Table row renders blank cells | Put `data-ashlar-field="x"` inside `ashlar-table` row `<template>` | Replace with `{{ x }}` and `data-ashlar-table-cell-attr="x:attr"`. |
| Template root `<li>` misses `class:type` | Called `fill(li, data)` instead of `fill(fragment, data)` | Run `fill(fragment, data)` before reading `fragment.firstElementChild` (and add transient classes after `fill()`). |
| Outer `fill()` skips nested fields | Element sits inside a nested `[data-ashlar-fillable]` or `[data-ashlar-render-key]` | Expected ownership boundary; dispatch `ashlar-fill` to that inner container. |
| Form resets or double-fills unexpectedly | Missing `if (e.target !== self.dom) return;` on custom `ashlar-fill` listener | Guard against bubbled events from nested `[data-ashlar-fillable]`. |
| `form` + `ajax` submits invalid fields | `ajax` loaded before `validate` | Preserve `components/index.js` order (`validate` before `ajax`). |
| Double fetches on search/filter | Directed `search`/`filter` at table AND coordinator, or added custom query forwarder | Point controls only at the source store ID (`data-ashlar-search-for="orders"`). |
| `form` with coordinator triggers warning & AJAX request | Both `data-ashlar-ajax` and `data-ashlar-data-coordinator-scope` present | Remove `data-ashlar-ajax` from coordinator-scoped forms. |
| Modal / store disappears after route change | Placed `<dialog data-ashlar-modal>` or `[data-ashlar-data-store]` inside `[data-ashlar-outlet]` | Move to persistent zone outside the outlet. |
| Component inside rich-text editor never mounts | `_lifecycleObserver` deliberately skips `[contenteditable]` subtrees | Move interactive components outside editable body. |
| Async response ignored silently | `staleDelivery()` dropped outdated `queryGen` | Expected stale-response guard; ensure caller passes current `queryGen` (or omit when untagged). |
| Dev warning: `"ran 100 rounds in a row"` | Effect writes its own observed attribute to a new value, or `renderFn` calls `schedule()` | Separate trigger attribute from output or guard equality before writing. |
| `sync:events:check` or `sync:schemas:check` fails | Concatenated `data-ashlar-*` attribute or `ashlar-*:*` event name, or missing `### Events API` doc row | Use static string literals and update `docs-mcp/components/<name>.md`. |
| IndexedDB `TransactionInactiveError` | `await`ed Web Crypto (`encryptData`) or network call inside open `db.transaction()` | Prepare encrypted payloads **before** opening the transaction. |
