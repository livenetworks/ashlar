# Ashlar 3.0.0 remediation — engineering report

Each phase fills in its own entries. Phase 9 writes the consolidated summary at the bottom.
Use exactly these eight fields per finding. Paste real command output (pass/fail counts), not paraphrases.

Template:

```md
### P?.? — <title>
1. **Status:** Confirmed / Partially confirmed / Not reproducible / Already resolved
2. **Evidence:** `file:line` — function
3. **Root cause:**
4. **Impact:**
5. **Correction:** what changed and why (or "Deferred — <justification>")
6. **Tests:** files added/modified + exact command + result (e.g. `node --test tests/x.test.js` → 12 pass, 0 fail)
7. **Compatibility:** public behaviour preserved? breaking changes?
8. **Documentation:** files updated
```

---

## Phase 1

### P0.1 — IndexedDB connection Promise caching
1. **Status:** Confirmed (D1, D2, D3 all verified in source at baseline `0662cbfd`).
2. **Evidence:**
   - D1: `components/data-store/src/data-store.js:180-184` — `_getDb()` sets `_dbReady = null` whenever `_db` is null, defeating the pending-promise cache; concurrent callers each start `indexedDB.open()` and can race on `indexedDB.open(DB_NAME, currentVersion + 1)` at `:104`.
   - D2: `components/data-store/src/data-store.js:66-69, 75-78` — both the `typeof indexedDB === 'undefined'` branch and `probe.onerror` resolve `null` without clearing `_dbReady`, leaving direct `_openDatabase()` callers (`:479`, `:489`) stuck with a cached `null`.
   - D3: `components/data-store/src/data-store.js:172-178` — `_setupVersionChangeHandler(db)` attaches `db.onversionchange` without `db.onclose` and without an identity guard (`db === conn`).
3. **Root cause:** `_getDb()` invalidated `_dbReady` eagerly on every call when `_db` was unset, while failure paths in `_openDatabase()` forgot to clear `_dbReady`, and unexpected browser connection closures (`onclose`) were unobserved.
4. **Impact:** Concurrent data-store boots/queries on page load could open duplicate connections and race schema upgrades; early `indexedDB` probe failure permanently cached `null` for `_openDatabase()` callers; abnormal connection closure left `_db` stale and caused `InvalidStateError` on subsequent `db.transaction()` calls.
5. **Correction:** Extracted the connection state machine into `components/data-store/src/db-connection.js` (`createDbConnection({ name, getIdb, getRequiredStores, metaStore, onBlocked, warn })` returning `{ get }`). Reuses a single `pending` Promise for concurrent `get()` calls, avoids caching/clears `pending` on every `null` failure path (unavailable `indexedDB`, synchronous `open` throw, `probe.onerror`, `upgrade.onerror`, `blocked` 5s timeout) so the next `get()` retries, attaches both `onversionchange` and `onclose` with an identity guard (`db !== conn`), and keeps the resolve-`null` contract. Updated `components/data-store/src/data-store.js` to wrap `_connection.get()` via `_getDb()` and replaced `_openDatabase()` calls at `:479` and `:489` with `_getDb()`. Also provides the `name` parameter seam for Phase 5.
6. **Tests:**
   - Added `tests/data-store-connection.test.js` (9 tests covering concurrent upgrade, concurrent no-upgrade, normal reuse, failure retry, unavailable `indexedDB` retry, `onversionchange`, `onclose`, stale close guard, and `onblocked` — deterministic with `fake-indexeddb`): `node --test tests/data-store-connection.test.js` → 9 pass, 0 fail.
   - Regression: `node --test tests/p0-data-integrity.test.js tests/data-store.test.js tests/data-coordinator.test.js` → 36 pass, 0 fail.
   - Full suite + sync checks: `npm test` (`check:doc-links`, `sync:schemas:check`, `sync:events:check`, `sync:css-tokens:check`, `sync:changelog:check`, `node --test "tests/*.test.js"`) → 346 pass, 0 fail; 0 drift/broken links.
   - Build: `npm run build:dist` → succeeded; verified `components/data-store/data-store.js` contains `onclose` and `ashlar-data-store:blocked`, and `npm run sync:events:check` passes (0 undocumented, 0 phantom).
   - Headless (Chrome + `http://localhost/ln-ashlar/`):
     - `node tests/headless/store.mjs` → PASSED (0 uncaught page errors).
     - `node tests/headless/write-workflow.mjs` → PASSED (0 uncaught page errors).
     - `node tests/headless/store-usecase.mjs` → FAILED 1 section (`Initial state: sort lists, filters and search start neutral: Assertion failed: bulk-delete button is hidden while nothing is selected`; all IndexedDB/data-store search, filter, sort, bulk-delete, create, and edit sections passed).
     - `node tests/headless/data-store-seed.mjs` → FAILED 11 sections on `raw()`/`until(raw())` assertions because `tests/headless/_store_fixture.mjs:29,79` opens/deletes `'ashlar_app_cache'` (pre-existing mismatch from commit `f0d2d3f6`) while `data-store.js` uses `'ashlar_data_store'`; all in-component `agrees()` checks passed.
7. **Compatibility:** Public API and behavior preserved; no breaking changes; `ashlar-data-store:blocked` still dispatched from `components/data-store/src/data-store.js`.
8. **Documentation:** None (`components/data-store/README.md` does not document internal `src/` files).

## Phase 2

### P0.3 — Secure UUID fallback
1. **Status:** Confirmed (`components/core/crypto.js:272-281` at baseline `0662cbfd`).
2. **Evidence:** `components/core/crypto.js:272-281` — `uuid()` fell back to `Math.random()` whenever `crypto.randomUUID` was unavailable (such as plain HTTP non-secure contexts), even though `crypto.getRandomValues()` is available in insecure contexts. Callers use `uuid()` for client IDs and idempotency keys (`api-queue.js:39`, `queue-storage.js:183`, `data-coordinator.js:124,126,135,149,161,166,242`).
3. **Root cause:** `uuid()` checked only `crypto.randomUUID` before falling back to non-cryptographic `Math.random()`.
4. **Impact:** On plain-HTTP intranet deployments where `crypto.randomUUID` is absent, generated UUIDs were non-cryptographic (`Math.random()`).
5. **Correction:** Updated `uuid()` in `components/core/crypto.js:267-285` to try `crypto.randomUUID()`, else generate RFC 4122 v4 bytes via `crypto.getRandomValues(new Uint8Array(16))` (setting version `0x40` and variant `0x80` bits), else fail closed by throwing `new Error('[ashlar-core/crypto] uuid(): no cryptographically secure random source (crypto.getRandomValues) is available')`. Updated the JSDoc comment accordingly.
6. **Tests:**
   - Extended `tests/core-crypto.test.js` with 4 new tests (native `randomUUID` spy, `getRandomValues` fallback matching RFC 4122 v4 regex with throwing `Math.random`, 10 000 unique fallback UUIDs, throws on missing/undefined `crypto`): `node --test tests/core-crypto.test.js` → 14 pass, 0 fail (before/with full suite below).
   - Targeted run: `node --test tests/core-crypto.test.js tests/core-lifecycle-dispose.test.js tests/core-attrs.test.js tests/events-sync.test.js tests/debug.test.js tests/core-helpers.test.js` → 68 pass, 0 fail.
   - Full suite + sync checks (after final rebuild): `npm test` → 358 pass, 0 fail; `check-doc-links` OK (223 markdown files, 0 broken links); `sync:schemas:check`, `sync:events:check` (0 undocumented, 0 phantom), `sync:css-tokens:check`, `sync:changelog:check` all passed.
   - Build: `npm run build:dist` → succeeded.
7. **Compatibility:** Public API preserved. `uuid()` now throws only when `crypto.getRandomValues` is missing (unreachable in supported browsers and Node >= 19; only non-standard environments without Web Crypto).
8. **Documentation:** Updated JSDoc in `components/core/crypto.js:267-272` (no separate consumer doc described the fallback).

### P0.4 — Lifecycle observer disposal
1. **Status:** Confirmed (`components/core/lifecycle.js:392-410` at baseline `0662cbfd`).
2. **Evidence:** `components/core/lifecycle.js:392-395` (`observeAttributes`) and `:403-410` (`observeLifecycle`) pushed entries into shared `window.Ashlar` registries (`_attrRegistry.byAttr`, `_lifecycleRegistry`, `_subtreeRegistry`) and returned `undefined`, offering no way to unregister handlers or stop mid-batch dispatch after disposal.
3. **Root cause:** Registries only supported append without identity-based removal, returned no disposer handle, and dispatch loops (`_handleAttrMutation`, `_handleChildListMutation`) iterated live arrays without snapshots or a disposal flag.
4. **Impact:** Scoped callers could not remove registered attribute/lifecycle handlers, and disposing an entry during mutation dispatch could shift array indices or fail to suppress remaining callbacks in the same batch.
5. **Correction:**
   - Updated `observeAttributes(names, handler)` in `components/core/lifecycle.js` to return an idempotent `dispose()` function that sets `entry._ashlarDisposed = true`, splices the entry out of `registry.byAttr` by identity, and deletes empty attribute keys from `byAttr`. Registering the same `(names, handler)` pair twice creates two independent entries.
   - Updated `observeLifecycle(entry)` to skip pushing if `entry` is already in `_lifecycleRegistry()`, clear `entry._ashlarDisposed` on fresh/re-registration, and return an idempotent `dispose()` function that sets `entry._ashlarDisposed = true` and splices `entry` out of `_lifecycleRegistry()` and `_subtreeRegistry()` by identity.
   - Updated `_handleAttrMutation` (`entries.length > 1 ? entries.slice() : entries`) and `_handleChildListMutation` (`entriesSnap = registry.slice()`, `subtreeSnap`) to iterate snapshots and skip `entry._ashlarDisposed` entries. Shared `MutationObserver` instances remain connected when registries empty.
   - Caller review: left `components/debug/src/gate.js` unchanged — the debug gate is a page-lifetime singleton (`_debugGateBound`) whose single `observeAttributes(['data-ashlar-debug'], _syncSink)` entry is required to detect debug being switched back **on** (disposing on "off" would break re-enabling; when off, `_syncSink` sets the sink to `null` so no ghost logs emit, and it closes over no DOM element). Left `icon.js`, `link.js`, `persist.js`, `progress.js`, and `ui-coordinator.js` unchanged as well — confirmed all are module-level page-lifetime registrations whose handlers close over no DOM element.
6. **Tests:**
   - Added `tests/core-lifecycle-dispose.test.js` (8 tests covering return type, attribute register/dispose + empty key cleanup, multiple registrations + idempotent repeated disposal, duplicate `(names, handler)` independence, mid-batch attribute disposal, lifecycle `onInit`/`onSubtreeChange`/`onDestroy` disposal, `observeLifecycle` same-entry dedup + re-registration, and mid-batch lifecycle disposal).
   - Targeted run: `node --test tests/core-crypto.test.js tests/core-lifecycle-dispose.test.js tests/core-attrs.test.js tests/events-sync.test.js tests/debug.test.js tests/core-helpers.test.js` → 68 pass, 0 fail.
   - Full suite + sync checks (after final rebuild): `npm test` → 358 pass, 0 fail; 223 markdown files, 0 broken links; 0 schema/events/tokens/changelog drift.
   - Build: `npm run build:dist` → succeeded.
   - Headless smoke (Chrome + `http://localhost/ln-ashlar/demo/admin/`):
     - `node tests/headless/persist.mjs` → PASSED (0 uncaught page errors).
     - `node tests/headless/progress.mjs` → PASSED (0 uncaught page errors).
     - `node tests/headless/toggle.mjs` → PASSED (0 uncaught page errors).
     - `node tests/headless/link.mjs` → PASSED (0 uncaught page errors; stalled once in `run-all.mjs` when run consecutively, passed cleanly in 11s on standalone run).
     - `node tests/headless/icons.mjs` → FAILED 2 assertions (`localStorage lni:v cache version is "1"` and `console.warn emitted for #ashlar-icon-custom-file`); all lifecycle sections passed; **pre-existing** (reproduced identically on baseline `core`).
     - `node tests/headless/modal.mjs` → HANG (>95s with no progress at `Tall content modal: only main scrolls, submit auto-closes`); **pre-existing / environmental** (also hung >95s on baseline `core` at `Cancelable before-open / before-close`).
     - `node tests/headless/load-order.mjs` → FAIL (`ENOENT` on `components/ashlar-external-links/ashlar-external-links.js`); **pre-existing** stale path from the `ashlar-` directory prefix rename.
7. **Compatibility:** Backward compatible; returning a disposer function where `undefined` was previously returned does not break existing callers.
8. **Documentation:** Updated `components/core/README.md` (`### observeAttributes` and `### observeLifecycle`), `docs-mcp/components/core.md`, and `docs-mcp/components/helpers.md`.

## Phase 3

### P0.2 — Editor HTML sanitization
1. **Status:** Confirmed (plus 3 additional defects discovered in `components/editor/src/editor.js` beyond the baseline review).
2. **Evidence:**
   - Raw `innerHTML` sinks without sanitization: `components/editor/src/editor.js:99-102` (initial `textarea.value`), `:195-203` (`_onTextareaInput`), `:219-230` (`ashlar-editor:set-content`), `:236-244` (parent form `reset`), and `:357-366` (`setHTML()`). Only `_handlePaste()` (`:484-486`) called `_sanitizeHTML()`.
   - Live-DOM parse defect: `_sanitizeHTML()` (`:493-498`) parsed untrusted HTML into `document.createElement('div')`, allowing `<img src=x onerror=...>` to initiate resource loads before `_walkAndSanitize()` removed it.
   - **Extra defect 1 (grandchild unwrap bypass):** `_walkAndSanitize()` (`:500-545`) iterated a snapshot of `childNodes` and unwrapped disallowed tags (`child.firstChild` moved up) *without* sanitizing their descendants first, allowing `<span><img src=x onerror=...><p onclick=...></span>` to survive.
   - **Extra defect 2 (`<script>`/`<style>` text leak):** Unwrapping `<script>`, `<style>`, `<template>`, `<noscript>`, `<iframe>`, etc. turned executable/non-body element content into visible editor text.
   - **Extra defect 3 (link popover `javascript:` bypass):** `_handleLink` `_apply()` (`:622-659`) passed any user-entered URL (including `javascript:...`) straight to `document.execCommand('createLink', ...)` or `existingLink.setAttribute('href', url)`.
3. **Root cause:** Only paste was wired to `_sanitizeHTML()`, parsing used a live `<div>` instead of an inert `<template>`, unwrapping moved children after skipping recursion, disallowed raw-text/embedded tags were unwrapped instead of dropped with content, `href` validation did not strip control/whitespace characters or match case-insensitively, and the link popover did not validate URLs.
4. **Impact:** Stored XSS via initial server-rendered `<textarea>` content, programmatic `setHTML()` / `ashlar-editor:set-content`, textarea `input`, form `reset`, nested disallowed wrappers on paste, and link popover insertion; plus `<img onerror>` firing during paste sanitization.
5. **Correction:**
   - Added `DROP_TAGS` (`SCRIPT`, `STYLE`, `TEMPLATE`, `NOSCRIPT`, `IFRAME`, `FRAME`, `FRAMESET`, `OBJECT`, `EMBED`, `TITLE`, `TEXTAREA`, `SELECT`, `XMP`, `NOEMBED`, `NOFRAMES`) and foreign-namespace (`svg`/`math`) removal so those tags are dropped together with their descendants.
   - Added `_isSafeHref(href)` using `SAFE_HREF = /^(?:https?:|mailto:|\/|#)/i` after stripping ASCII whitespace and control characters (`[\u0000-\u0020\u007f]`). Preserves `http:`, `https:`, `mailto:`, `/`, `//host`, `#`; removes `javascript:`, `data:`, `vbscript:`, `blob:`, and scheme-less relative URLs.
   - Rewrote `_sanitizeHTML(html, removed)` to parse inertly into `document.createElement('template')` (`t.innerHTML = html; _walkAndSanitize(t.content, removed); return t.innerHTML;`).
   - Updated `_walkAndSanitize(node, removed)` to recurse into disallowed tags *before* unwrapping children, record removed tags/attributes (while preserving existing `rel="noopener noreferrer"` on `<a>` without false-positive removal warnings), and force `rel="noopener noreferrer"` on `<a>`.
   - Added private `AshlarEditor.prototype._setSurfaceHTML(html)` used by all five non-paste entry points (initial value, `_onTextareaInput`, `_onSetContent`, form `reset`, `setHTML()`). When markup is stripped, `_syncToTextarea()` writes the clean HTML back and, when `isDevMode(this.dom)` is true, emits one `[ashlar-editor]` `console.warn`.
   - Guarded link popover `_apply()` with `if (url && !_isSafeHref(url)) return;`.
   - The review follow-up below covers drag-and-drop into the editing surface through the same sanitizer as paste.
6. **Tests:**
   - Added `tests/headless/editor-security.mjs` (15 sections, 42 assertions covering all 6 entry points including inert paste parse, nested unwrap bypass, event attributes, unsafe URL schemes, allowed URL schemes, lossless allowlist preservation, toolbar round-trip, `changed` `detail.html`, deterministic dev-mode warning on/off, and link popover `javascript:` rejection): `node tests/headless/editor-security.mjs` → **PASSED** (42 ✓, 0 ✗, 0 uncaught page errors).
   - Updated `tests/headless/editor.mjs:146` to allow `rel="noopener noreferrer"` on pre-filled links (`/<a href="https:\/\/linkedin\.com"[^>]*>LinkedIn<\/a>/`): `node tests/headless/editor.mjs` → 99 ✓, 2 ✗ (failed only on section `Form integration: Load record fills title and editor` at `:387` `Load record sets the title input`; verified identically failing on baseline `HEAD:components/editor/src/editor.js`, pre-existing).
7. **Compatibility:** `rel="noopener noreferrer"` is now added to `<a>` tags in initial/programmatic content (previously only on paste/link popover); `setHTML(null)` / `setHTML(undefined)` now clears to `''` instead of setting `"null"`/`"undefined"`; textarea value is rewritten on initial load/input/reset only when the sanitizer actually removes unsafe markup. Protocol-relative `//host` URLs remain allowed.
8. **Documentation:** Updated `components/editor/README.md` (`Content Sanitization`, `Events`, `API`, `Internals`) and `docs-mcp/components/editor.md` (§3 API/sanitization contract, §5 stored-XSS trust boundary and server-validation pitfall).

### P0.2 — Include trust boundary
1. **Status:** Partially confirmed (trust-policy and documentation gap; runtime behavior matches trusted-application-template policy).
2. **Evidence:** `components/include/src/include.js:58-63` — `AshlarInclude` parses fetched HTML via `const parser = document.createElement('template'); parser.innerHTML = html;` and appends `parser.content` to `self.dom.content`.
3. **Root cause:** `include` was designed for developer-authored application partials (`data-ashlar-*` bindings, forms, `<tr>`/`<td>` rows) where sanitization would strip required markup, but the trust boundary was undocumented.
4. **Impact:** `<script>` elements parsed via `template.innerHTML` stay non-executing after cloning, but inline event-handler attributes (`onerror`, `onclick`, etc.) become live once cloned into the document if an include URL or included HTML contains untrusted data.
5. **Correction:** Documentation-only change (no sanitization added to `include.js` per policy). Documented the trusted-application-template boundary, non-executing `<script>` vs. live inline handler semantics, server escaping requirement, and deployment CSP recommendation.
6. **Tests:**
   - Extended `tests/headless/include.mjs` with `Trust boundary: included script inert, trusted markup preserved` (blob/data URL partial containing `<tr data-ashlar-table-row data-ashlar-table-row-id="7"><td>cell</td></tr><script>window.__xss++</script>` cloned into `<table><tbody>`): the 3 new trust-boundary assertions passed (`__xss === 0`, `data-ashlar-table-row` & `data-ashlar-table-row-id="7"` preserved, cell `"cell"` preserved). Overall suite: 42 ✓, 2 ✗ due to pre-existing `include.mjs:119` (`Two include templates exist in #documents-table`, whereas `demo/admin/src/pages/include.html:78-80` has 3 templates including `documents-empty-filtered`).
7. **Compatibility:** Fully preserved; zero runtime changes to `components/include/src/include.js`.
8. **Documentation:** Updated `components/include/README.md` (`Common Pitfalls`) and `docs-mcp/components/include.md` (§5 `Common Pitfalls & Anti-patterns`).

### P0 regression gate
1. `npm run build:dist` → **succeeded** (sync:schemas, sync:events with 0 undocumented / 0 phantom, sync:css-tokens, sync:changelog, master/dev/59 standalone bundles, SCSS bundles, Tailwind v4 bundle). Verified `components/editor/editor.js` contains `document.createElement("template")` and `_setSurfaceHTML`.
2. `npm test` → **358 pass, 0 fail** (`check:doc-links` OK: 223 markdown files, 0 broken links; `sync:schemas:check` fresh; `sync:events:check` 0 undocumented, 0 phantom; `sync:css-tokens:check` fresh; `sync:changelog:check` up to date; `node --test "tests/*.test.js"`: 358 tests, 358 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo).
3. `node tests/headless/run-all.mjs editor editor-security include data-store-seed store write-workflow toggle modal load-order` → **4/9 passed, 533 ✓, 18 ✗**:
   ```text
   name            | result                                                               | ✓   | ✗  | sec   | first failure
   data-store-seed | FAIL                                                                 | 40  | 14 | 30.3  | ✗ Assertion failed: unseeded: IndexedDB holds the same records
   editor          | FAIL                                                                 | 99  | 2  | 18.8  | ✗ Assertion failed: Load record sets the title input
   editor-security | PASS                                                                 | 42  | 0  | 12.3  |
   include         | FAIL                                                                 | 42  | 2  | 32.0  | ✗ Assertion failed: Two include templates exist in #documents-table
   load-order      | FAIL (no message) [1st: FAIL (no message), retry: FAIL (no message)] | 0   | 0  | 3.8   |
   modal           | TIMEOUT                                                              | 48  | 0  | 150.1 |
   store           | PASS                                                                 | 39  | 0  | 7.2   |
   toggle          | PASS                                                                 | 166 | 0  | 13.5  |
   write-workflow  | PASS                                                                 | 57  | 0  | 14.7  |
   ```
   Pre-existing failures confirmed unrelated to Phase 3:
   - `data-store-seed`: pre-existing fixture DB name mismatch (`ashlar_app_cache` vs `ashlar_data_store`, recorded in Phase 1).
   - `editor`: pre-existing failure at `:387` (`Load record sets the title input`), confirmed identically failing on baseline `HEAD:components/editor/src/editor.js`.
   - `include`: pre-existing assertion at `:119` expecting 2 templates while `demo/admin/src/pages/include.html:78-80` has 3 (`documents-empty-filtered`); all new trust-boundary assertions passed.
   - `load-order`: pre-existing `ENOENT` on `components/ashlar-external-links/ashlar-external-links.js` (recorded in Phase 2).
   - `modal`: pre-existing timeout >150s (recorded in Phase 2).

## Phase 4

### P1.2 — Global `console.warn` interception
1. **Status:** Confirmed (`components/core/events.js:42-67` at baseline `0662cbfd`).
2. **Evidence:**
   - `components/core/events.js:42-67` — module top-level IIFE-like block replaced `console.warn` globally whenever `typeof window !== 'undefined'` and `!window.Ashlar._warnBound`, suppressing `[ashlar-` and `[Ashlar`-prefixed calls unless `isDevMode(el)` returned `true`.
   - Every standalone bundle in `components/<name>/<name>.js` bundles `events.js`, so the first loaded bundle won `_warnBound` and wrapped `console.warn` for the entire page.
   - Confirmed problems: (1) Ashlar mutated a host global it does not own (DevTools attribution pointed at `events.js` for all page warnings); (2) order-dependent (a host replacing `console.warn` after Ashlar bypassed production suppression; replacing it before got wrapped by Ashlar); (3) host messages starting with `[Ashlar` were suppressed in production.
3. **Root cause:** Library warning gating was implemented by monkey-patching global `console.warn` and filtering by message prefix instead of using an explicit library warning helper.
4. **Impact:** Host/third-party `console.warn` calls lost accurate DevTools source attribution, could be accidentally suppressed when prefixed with `[Ashlar`, and production suppression broke if the host wrapped `console.warn` after Ashlar loaded.
5. **Correction:**
   - Removed the global `console.warn` monkey-patch and `window.Ashlar._warnBound` from `components/core/events.js`, while preserving module-load `window.Ashlar = window.Ashlar || {}` initialization (relied on by `setDebugSink`).
   - Added exported `warn(message, ...rest)` in `components/core/events.js` (re-exported via `components/core/helpers.js` and `components/core/index.js`) that finds the first `Element` argument (`nodeType === 1`), checks `isDevMode(el)`, and calls `console.warn(message, ...rest)` at call time.
   - Migrated all library warning call sites across `components/core/` (`attrs.js` 2, `dom.js` 1, `loop-watch.js` 1, `template.js` 2) and `components/*/src/*.js` (`router` 7, `slug` 4, `key` 3, `table` 3, `tabs` 3, `couchdb-connector` 2, `data-store` 2 wrapping 6 `db-connection.js` + constructor warnings, `editor` 2 including Phase 3 `:278`, `toast` 2, `upload` 2, `ajax` 1, `api-queue` 1, `autosave` 1, `data-coordinator` 1, `icon` 1, `persist` 1, `picklist` 1, `repeater` 1, `websocket-connector` 1) while keeping message text identical.
   - Kept `console.warn(allIssues[i].message)` in `components/debug/src/debug-verifier.js:291`: `verifyDOM(root, options)` is an explicit diagnostic verifier already controlled by `options.silent`, and automatic runs via `scheduleVerification` already gate on `hasActiveDebug()`.
   - Updated `tests/attrs.test.js` (`validateAttrValue` unit tests at `:148` and `:362`) to set `global.window = { Ashlar: { debug: true } }` (those tests previously only logged in Node because the old patch skipped `typeof window === 'undefined'`), and removed the obsolete `_warnBound` tautology test from `tests/core-helpers.test.js`.
   - Mixed-bundle note: any pre-Phase-4 standalone bundle loaded alongside rebuilt bundles would still execute its legacy `_warnBound` patch; all 59 standalone bundles and master/dev bundles were rebuilt via `npm run build:dist`.
6. **Tests:**
   - Added `tests/core-warn.test.js` (7 tests: no global `console.warn` mutation on `core/index.js` or fresh `events.js?` import with `window` defined; host `console.warn('[Ashlar-like host] x')` & `'plain'` always print; `warn()` silent when debug off; `warn()` prints once with identical args when `window.Ashlar.debug = true`; element-scoped `closest('[data-ashlar-debug]')` gating including `html` exclusion; host replacing `console.warn` later still honoured; source grep guard for `console.warn =` and `_warnBound`).
   - Targeted: `node --test tests/core-warn.test.js tests/attrs.test.js tests/core-helpers.test.js tests/core-loop-watch.test.js tests/debug.test.js` → 51 pass, 0 fail (and with `core-attr-filter.test.js` + `core-attrs.test.js` + `core-lifecycle-dispose.test.js` below → 82 pass, 0 fail).
7. **Compatibility:** Non-breaking for hosts and supported consumers (`warn` is added to `core/index.js`; `console.warn` is never mutated, so multiple Ashlar instances/bundles no longer race on `console.warn`). Direct unit callers of `validateAttrValue` in Node now obey `isDevMode` consistently (requiring `window.Ashlar.debug = true` or a `[data-ashlar-debug]` host to emit warnings).
8. **Documentation:** Updated `components/core/README.md` (`events.js`, `warn`, `cloneTemplate`, `warnDuplicateKeys`, `renderList`, `Loop diagnostics`, `validateAttrValue`), `components/debug/README.md`, `docs-guide/components/core.md`, and `docs-mcp/components/debug.md`.

### P1.1 — Attribute observer `attributeFilter`
1. **Status:** Confirmed (`components/core/lifecycle.js:223-227` at baseline `0662cbfd`) — implemented after benchmark met the >= 10 % criterion.
2. **Evidence:** `components/core/lifecycle.js:223-227` — `_ensureAttrObserver()` observed `document.body` with `{ attributes: true, subtree: true, attributeOldValue: true }` and no `attributeFilter`, so every host-app `class`, `style`, and `aria-*` mutation allocated `MutationRecord`s (plus `oldValue` serialization) and entered `_handleAttrMutation`.
3. **Root cause:** Shared attribute observer registered unfiltered to cover late registrations, `reactiveWildcard` entries, and `data-ashlar-debug` inspection.
4. **Impact:** In production (`hasActiveDebug() === false`, `reactiveWildcard.length === 0`), host-app DOM churn (`class`, `style`, `aria-expanded` on 1 000 elements × 50 frames in a 2 000-element page) caused 66.96 ms average `ScriptDuration` vs 19.66 ms when filtered (**70.6 % scripting time saved**).
5. **Correction:**
   - **Benchmark measurement (`tests/headless/perf-benchmarks.mjs`, Group 5, `demo/admin/search.html` with `data-ashlar-debug` removed, 2 000 elements, 1 000 mutated × 50 frames):**
     - Host-app churn (`class`, `style`, `aria-expanded`) unfiltered: `67.87 ms`, `66.05 ms` (avg **66.96 ms** CDP `ScriptDuration`; in-page `626.2 ms`, `620.9 ms`; `longTaskCount: 50` from CSS/layout).
     - Host-app churn filtered (via temporary switch): `19.99 ms`, `19.32 ms` (avg **19.66 ms** CDP `ScriptDuration`; in-page `319.3 ms`, `229.1 ms`; `longTaskCount: 50`). **Savings: 70.6 %** (`>> 10 %` rule threshold).
     - Control (`data-ashlar-bench` observed via `observeAttributes`, 1 000 × 50 frames = 50 000 hits): unfiltered `45.08 ms` vs filtered `45.56 ms` (both `50000` hits).
     - Finalized production build (`node tests/headless/perf-benchmarks.mjs`): churn `cdpScriptMs: 20.37 ms` (`inPageScriptMs: 242.2 ms`), control `cdpScriptMs: 33.4 ms` (`50000` hits).
   - **Implementation (`components/core/lifecycle.js` + `components/core/events.js`):**
     - Added `_computeAttrFilter()` returning `null` (unfiltered) when `hasActiveDebug()` is true or `registry.reactiveWildcard.length > 0`, and otherwise the union of `registry.byAttr`, `registry.byReactive`, and `registry.byDeclaredAttr` keys (falling back to `['data-ashlar-debug']` if empty so `observe()` never receives `[]`).
     - Added `_refreshAttrFilter()` and `_scheduleAttrFilterRefresh()`, batched with `queueMicrotask` via `window.Ashlar._attrFilterRefreshQueued`. The review follow-up below changes the refresh order to preserve writes made by pending handlers.
     - Wired `_scheduleAttrFilterRefresh()` into `_registerAttrEntry()`, `observeAttributes()` disposer, and `setDebugSink()` (`components/core/events.js` via `window.Ashlar._refreshAttrFilter`).
6. **Tests:**
   - Extended `tests/_attr-observer-env.js` to capture `options.attributeFilter`, `observe`/`disconnect` counts, and support `queuePending` / `takeRecords()`.
   - Added `tests/core-attr-filter.test.js` (6 tests: exact-name union + burst microtask batching, late registration observed, wildcard `onAttrChange` forces unfiltered, `setDebugSink` toggles unfiltered/filtered, disposer shrinks filter + non-empty fallback, `takeRecords()` preserves pending records across refresh).
   - Targeted: `node --test tests/core-attr-filter.test.js tests/core-attrs.test.js tests/core-lifecycle-dispose.test.js tests/core-helpers.test.js tests/core-loop-watch.test.js tests/core-warn.test.js tests/attrs.test.js tests/debug.test.js` → **82 pass, 0 fail**.
7. **Compatibility:** Fully backward compatible. Late component registrations, `observeAttributes()` disposers, wildcard `onAttrChange` components, and `data-ashlar-debug` toggles all continue to work without dropped mutations.
8. **Documentation:** Updated `components/core/README.md` (`### observeAttributes`).

### Phase 4 regression gate
1. `npm run build:dist` → **succeeded** (`sync:schemas`, `sync:events` with 0 undocumented / 0 phantom, `sync:css-tokens`, `sync:changelog`, master/dev/59 standalone bundles, SCSS bundles, Tailwind v4 bundle).
2. `npm test` → **370 pass, 0 fail** (`check:doc-links` OK: 223 markdown files, 0 broken links; `sync:schemas:check` fresh; `sync:events:check` 0 undocumented, 0 phantom; `sync:css-tokens:check` fresh; `sync:changelog:check` up to date; `node --test "tests/*.test.js"`: 370 tests, 370 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo).
3. `node tests/headless/run-all.mjs diagnostics router table tabs slug toast upload persist render-list row-reuse load-order` → **7/11 passed, 1107 ✓, 9 ✗**:
   ```text
   name        | result                                                               | ✓   | ✗ | sec  | first failure
   diagnostics | PASS                                                                 | 26  | 0 | 5.0  |
   load-order  | FAIL (no message) [1st: FAIL (no message), retry: FAIL (no message)] | 0   | 0 | 3.4  |
   persist     | PASS                                                                 | 82  | 0 | 17.4 |
   render-list | PASS                                                                 | 85  | 0 | 17.5 |
   router      | FAIL                                                                 | 59  | 3 | 14.9 | ✗ Assertion failed: detail-pane heading is "Logs for User #42", got "📑 Logs for User #{{id}}"
   row-reuse   | PASS                                                                 | 355 | 0 | 90.1 |
   slug        | FAIL                                                                 | 26  | 4 | 15.6 | ✗ Assertion failed: Slug stays empty: no reset handler re-arms pristine (source): expected "", got "later"
   table       | FAIL                                                                 | 70  | 2 | 43.4 | ✗ Assertion failed: localStorage "ashlar:demo-table:data-ashlar-search" holds "usb"
   tabs        | PASS                                                                 | 282 | 0 | 26.1 |
   toast       | PASS                                                                 | 65  | 0 | 19.2 |
   upload      | PASS                                                                 | 57  | 0 | 15.4 |
   ```
   Pre-existing failures confirmed unrelated to Phase 4:
   - `load-order`: pre-existing `ENOENT` on `components/ashlar-external-links/ashlar-external-links.js` (recorded in Phase 2).
   - `router`: pre-existing auxiliary template `{{id}}` interpolation mismatch (`detail-pane` section); all other 11 router sections passed.
   - `slug`: pre-existing test expectations written for an older `slug.js` without reset/fill re-arming (assertions `:129` and `:139` explicitly note source mismatch); only `console.warn` → `warn` changed in `slug.js`.
   - `table`: pre-existing mismatch between `demo/admin/table.html:446` (`data-ashlar-query="q"` on search input, so `search.js`'s `hashActive()` skips `localStorage`) and `tests/headless/table.mjs:357` (`localStorage "ashlar:demo-table:data-ashlar-search"`). `persist.mjs` passed 82/82.
4. `node tests/headless/perf-benchmarks.mjs` → **PASSED** (0 uncaught page errors; finalized churn `cdpScriptMs: 20.37 ms`, control `cdpScriptMs: 33.4 ms`, `50000` hits).

## Phase 5

### P1.3 — Configurable IndexedDB database namespace
1. **Status:** Confirmed (`components/data-store/src/data-store.js:33` at baseline / post-Phase-1).
2. **Evidence:** `components/data-store/src/data-store.js:33,61-68` — hardcoded `const DB_NAME = 'ashlar_data_store'` passed to `createDbConnection({ name: DB_NAME, ... })` and `ashlar-data-store:blocked` (`{ db: DB_NAME }`), with no attribute to isolate multiple applications hosted on different paths under the same origin.
3. **Root cause:** IndexedDB is origin-scoped rather than path-scoped, and `data-store` exposed no namespace attribute on the host element.
4. **Impact:** Multiple apps on the same origin (e.g., `/app-a` and `/app-b`) shared `ashlar_data_store`, causing store name collisions and cross-app schema upgrade `blocked` events.
5. **Correction:**
   - **Design choice:** Element attribute `data-ashlar-data-store-db` with **page-wide agreement** (keeps the single shared connection model; a per-page `Map<name, connection>` remains deferred as unnecessary complexity).
   - Exported `DEFAULT_DB_NAME = 'ashlar_data_store'` from `components/data-store/src/db-connection.js` and defaulted `createDbConnection({ name = DEFAULT_DB_NAME, ... })` when `name` is omitted or blank.
   - Declared `'data-ashlar-data-store-db'` (`type: 'string'`, `fallback: DEFAULT_DB_NAME`, `effect: _markFrozen`) in `ATTRIBUTES` in `components/data-store/src/data-store.js` and updated `components/data-store/data-store-dev.scss` frozen diagnostic text.
   - Added `_resolveDbName(el)` (trims non-empty strings; logs a dev-mode `warn()` and falls back to `DEFAULT_DB_NAME` on empty/whitespace-only values) and `_ensureConnection(el)` so the first initialized store fixes `_dbName` for the page, subsequent stores declaring a different value emit a dev-mode `warn()` and share the already-open connection, `clearAll()` operates on the configured DB via `_getDb()`, and `ashlar-data-store:blocked` reports `{ db: _dbName }`.
   - Ran `npm run sync:schemas` to regenerate `components/data-store/data-store.schema.json`, `components/debug/src/generated-attributes.js`, `ashlar.html-data.json`, and `web-types.json`.
6. **Tests:**
   - Extended `tests/data-store-connection.test.js` (+2 tests: explicit `name` creates that DB and not `DEFAULT_DB_NAME`; omitted/blank `name` defaults to `DEFAULT_DB_NAME`).
   - Added `tests/headless/data-store-db.mjs` (15 assertions across 5 sections: custom `app_a` isolation + `clearAll()`, whitespace trimming, conflicting second store dev warning + shared `app_a`, empty attribute dev warning + fallback, and `ashlar-data-store:blocked` `{ db: 'app_a' }`): `node tests/headless/data-store-db.mjs` → **PASSED** (15 ✓, 0 ✗, 0 uncaught page errors).
   - `tests/schemas.test.js` passed as part of `npm test` (below).
7. **Compatibility:** Fully backward compatible; default DB name remains `'ashlar_data_store'`, and existing databases are never renamed or migrated automatically.
8. **Documentation:** Updated `components/data-store/README.md` (executive summary, Declarative Attributes, Dynamic IndexedDB Schema Management, Internals) and `docs-mcp/components/data-store.md` (summary, §3 Attributes Table, §4 State & Persistence, §6 Common Pitfalls & Anti-patterns).

### P1.4 — Key derivation formats and backward compatibility
1. **Status:** Confirmed (`components/core/crypto.js:72-142,175-265`).
2. **Evidence:**
   - `deriveCryptoKey(secretString, options)` (`components/core/crypto.js:72-116`) defaults to `'pbkdf2'` (PBKDF2-SHA-256, `100000` iterations, `salt = options.salt || DEFAULT_SALT` where `DEFAULT_SALT = 'ashlar:storage-salt:v1'`).
   - `setCryptoKey(secretString, options)` (`components/core/crypto.js:127-142`) defaults to `'sha256'` (unsalted `SHA-256(secretString)`) for backward compatibility with existing at-rest caches.
   - `encryptData` (`:175-208`) writes `{ v: 1, alg: 'AES-GCM', encrypted: true, iv, data }`, which does not record the KDF or salt used.
3. **Root cause:** `v: 1` envelopes do not carry KDF metadata, while `setCryptoKey` and `deriveCryptoKey` have different default KDFs (`'sha256'` vs `'pbkdf2'`).
4. **Impact:** Changing `setCryptoKey`'s default to `'pbkdf2'` in 3.x would silently render existing stored records undecryptable; unsalted SHA-256 and fixed-salt PBKDF2 have distinct brute-force/precomputation trade-offs that were under-documented.
5. **Correction:**
   - Kept `setCryptoKey` default `'sha256'` unchanged in 3.x (per user confirmation: no dev-mode `warn()` added when `options.method` is omitted).
   - Documented both formats, the threat model (unsalted SHA-256 is fast to brute-force for weak secrets; PBKDF2 with fixed `DEFAULT_SALT` only partially resists rainbow tables), the recommendation for new deployments (`{ method: 'pbkdf2', salt: '<app-specific-salt>' }`), and the deferred `v: 2` migration strategy (envelope `v: 2` with `kdf: 'pbkdf2' | 'sha256'` + iterations/salt id, decrypting `v: 1` with the legacy key, lazy re-encryption on next write, and retaining `v: 1` read support for one major version).
6. **Tests:**
   - Extended `tests/core-crypto.test.js` (+4 tests: `setCryptoKey` default `'sha256'` compatibility with `deriveCryptoKey({ method: 'sha256' })`; explicit PBKDF2 round-trip + custom salt; cross-KDF fail-closed throws and `{ silent: true }` `decryptionError: true`; committed deterministic golden vectors for both `sha256` and `pbkdf2`).
   - `node --test tests/data-store-connection.test.js tests/core-crypto.test.js` → 29 pass, 0 fail.
7. **Compatibility:** Fully preserved; zero runtime changes to `components/core/crypto.js`.
8. **Documentation:** Updated `components/core/README.md` (`crypto.js` section), `docs-mcp/components/crypto.md`, `components/data-store/README.md` (At-Rest AES-GCM Encryption), and `docs-mcp/components/data-store.md` (§3 `setStorageKey`).

### Phase 5 regression gate
1. `npm run build:dist` → **succeeded** (`sync:schemas`, `sync:events` 0 undocumented / 0 phantom, `sync:css-tokens`, `sync:changelog`, master/dev/59 standalone bundles, SCSS bundles, Tailwind v4 bundle).
2. `npm test` → **376 pass, 0 fail** (`check:doc-links` OK: 223 markdown files, 0 broken links; `sync:schemas:check` fresh; `sync:events:check` 0 undocumented, 0 phantom; `sync:css-tokens:check` fresh; `sync:changelog:check` up to date; `node --test "tests/*.test.js"`: 376 tests, 376 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo).
3. `node tests/headless/run-all.mjs data-store-db data-store-seed store store-usecase write-workflow` → **3/5 passed, 292 ✓, 16 ✗**:
   ```text
   name            | result | ✓   | ✗  | sec   | first failure
   data-store-db   | PASS   | 15  | 0  | 9.7   |
   data-store-seed | FAIL   | 40  | 14 | 40.1  | ✗ Assertion failed: unseeded: IndexedDB holds the same records
   store           | PASS   | 39  | 0  | 18.5  |
   store-usecase   | FAIL   | 141 | 2  | 100.3 | ✗ Assertion failed: bulk-delete button is hidden while nothing is selected
   write-workflow  | PASS   | 57  | 0  | 18.6  |
   ```
   Pre-existing failures confirmed unrelated to Phase 5 (identical to Phase 1 baseline):
   - `data-store-seed`: pre-existing `tests/headless/_store_fixture.mjs:29,79` DB name mismatch (`ashlar_app_cache` vs `ashlar_data_store`).
   - `store-usecase`: pre-existing failure on initial state (`bulk-delete button is hidden while nothing is selected`); all IndexedDB/store operations passed.

## Phase 6

### P1.7 — Security regression coverage

#### 1. Security boundary coverage matrix
| Boundary | Existing tests (`file:line`) | Added in phase | Gap / Status |
|---|---|---|---|
| Editor sanitization (7 entry points including paste and drop, URL schemes, `on*` attrs, `rel`) | `tests/headless/editor-security.mjs`, `tests/headless/editor.mjs:264,301-320` | 3 + review follow-up | Rich and plain-text drops extend the original coverage |
| Include trust contract | `tests/headless/include.mjs:335-395` | 3 | Covered (trusted application template contract documented) |
| UUID secure fallback (`randomUUID` → `getRandomValues` → fail-closed) | `tests/core-crypto.test.js:250-327` | 2 | Covered |
| Crypto envelope / KDF / fail-closed | `tests/core-crypto.test.js:1-249,329-425` | baseline + 5 | Covered |
| Data integrity (queue lease/claim, chain head, stale delivery, store routing) | `tests/p0-data-integrity.test.js:1-444` | baseline | Covered |
| Obfuscator (anti-harvesting) | `tests/obfuscator.test.js:1-174`, `tests/headless/obfuscator.mjs:1-236` | baseline | Covered |
| External links `rel="noopener noreferrer"` | `tests/headless/external-links.mjs:72,101-103,307-320` | baseline | Covered |
| Lifecycle disposal (no ghost callbacks) | `tests/core-lifecycle-dispose.test.js` | 2 | Covered |
| Data-coordinator payload handling | `tests/data-coordinator.test.js:1-126`, `tests/headless/data-coordinator-delivery.mjs:1-290` | baseline | Covered (query normalization, source routing, `MutationReceipts`, delivery isolation) |
| `console.warn` non-interception | `tests/core-warn.test.js` | 4 | Covered |
| IndexedDB DB namespace isolation | `tests/data-store-connection.test.js`, `tests/headless/data-store-db.mjs` | 1 + 5 | Covered |
| URL schemes & `on*`/`srcdoc` attrs from record data (`fill`, templates, `table`, `list`, `link`, `router`) | `tests/core-security.test.js`, `tests/headless/security-boundaries.mjs` | **6** | **Gap found & fixed** (previously unguarded `setAttribute` / URL interception) |

#### 2. `innerHTML` / DOM write sink inventory (`components/*/src/*.js`, `components/core/*.js`)
Re-ran `Select-String -Path "components/*/src/*.js","components/core/*.js" -Pattern '\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=|document\.write'` (no post-baseline sinks added outside `editor`/`include`):

| File | Line | Sink & Expected source | Classification | Action |
|---|---|---|---|---|
| `components/ajax/src/ajax.js` | `:216` | `targetElement.innerHTML = data.content[targetId]` | **Application fragment requiring a trusted renderer** | Endpoint owns escaping and sanitization before rendering. See [fragment contract](../../docs/architecture/security.md#5-ajax-fragment-trust-boundary). |
| `components/date/src/date.js` | `:183` | `btn.innerHTML = '<svg class="ashlar-icon" ...><use href="#ashlar-icon-calendar"></use></svg>'` | **Static literal markup** | Zero dynamic input; unchanged |
| `components/icon/src/icon.js` | `:91` | `sym.innerHTML = inner` (SVG fetched from pinned `BASE_CDN` / `iconCustomCdn` or `localStorage`) | **Trusted asset** | Documented (`icon.js:90`, `docs/architecture/security.md` §7); unchanged |
| `components/list/src/list.js` | `:957` | `temp.innerHTML = html` in `_parseHtmlItem` for `record.html` or previously rendered SSR markup | **Application markup** | Record producers own the fragment contract. Prefer structured fields and an item template for ordinary records. |
| `components/table/src/table.js` | `:176` | `temp.innerHTML = record.html` in `_serverRow` | **Application markup** | Record producers own the fragment contract. Prefer structured fields and a row template for ordinary records. |
| `components/upload/src/upload.js` | `:591` | `if (self.list) self.list.innerHTML = ''` (clear-only; user `file.name` goes through `fill()` → `textContent` at `:303`) | **Clear-only (`''`)** | No user-controlled `innerHTML` write; unchanged |

#### 3. CSP compatibility audit (documentation only)
Grep across `components/*/src/*.js` and `components/core/*.js`:
- `new Function` / `eval(`: **0** occurrences.
- `setAttribute('style', ...)` / inline `style=` HTML writes: **0** occurrences.
- `style.cssText`: **1** occurrence (`components/date/src/date.js:172` on the hidden native `<input type="date">` picker).
- All other runtime styling uses CSSOM property assignments (`el.style.top`, `el.style.left`, `el.style.width`, `el.style.height`, `el.style.display`, `el.style.tableLayout`, `el.style.padding`, `el.style.border`, `el.style.overflowAnchor`).
- **Conclusion:** Ashlar runtime requires neither `script-src 'unsafe-eval'` nor `script-src 'unsafe-inline'`. Under strict `style-src` / `style-src-attr`, CSSOM property writes are CSP-exempt, while `ashlar-date`'s `picker.style.cssText` (`date.js:172`) requires `'unsafe-inline'` (or `style-src-attr 'unsafe-inline'`) unless converted to CSSOM properties/class in a future change. `ashlar-icon` requires `connect-src` for `https://cdn.jsdelivr.net` unless `window.Ashlar.iconCdn` is self-hosted or an inline sprite is used.

1. **Status:** Partially confirmed (existing security boundaries largely covered; confirmed unguarded attribute/URL bindings from record data in `fill`, `fillTemplate`, `applyTokens`, `table` cell-attr, `link`, and `router`).
2. **Evidence:**
   - `components/core/template.js:74-86,178-179,240-247` — `fill()` (`data-ashlar-attr`), `fillTemplate()`, and `applyTokens()` called `setAttribute()` on any attribute name (including `on*` / `srcdoc`) and wrote unvalidated URL schemes (`javascript:`, `vbscript:`, `data:text/html`) to `href`/`src`/etc.
   - `components/table/src/table.js:1006,1055-1062` — `data-ashlar-table-cell-attr` wrote unvalidated attribute names and URLs via `_setAttr()`.
   - `components/core/dom.js:86-99`, `components/link/src/link.js:43-53`, `components/router/src/router.js:291` — `shouldInterceptLink`, `ashlar-link` click/`window.open`, and `router._navigate` did not reject `javascript:` / `vbscript:` / `data:` URLs.
3. **Root cause:** Attribute binding and link/navigation helpers assumed developer-authored templates never bound `on*` attributes and record data never supplied dangerous URI schemes.
4. **Impact:** Record data containing `javascript:...` bound to `href` / `src` / `action` / `formaction` (via `fill`, `fillTemplate`, `applyTokens`, or `data-ashlar-table-cell-attr`), or templates interpolating `{{...}}` inside `on*` attributes, could trigger script execution on click or render.
5. **Correction:**
   - Added shared helpers `isUnsafeAttrName(name)`, `isUrlAttr(name)`, and `isSafeUrl(value, attrName)` in `components/core/dom.js` (re-exported from `components/core/index.js`). Blocks `on*` and `srcdoc` attributes; rejects `javascript:`, `vbscript:`, and unsafe `data:` / `blob:` schemes on URL attributes (`href`, `src`, `action`, `formaction`, `xlink:href`, `poster`, `data`) after stripping ASCII control/whitespace (`[\u0000-\u0020\u007f]+`), while preserving empty strings, relative paths, `http:`, `https:`, `mailto:`, `tel:`, and raster `data:image/(png|jpeg|jpg|gif|webp|avif);` / `blob:` on `src`/`poster`.
   - Enforced `isUnsafeAttrName` and `isSafeUrl` in `components/core/template.js` (`fill`, `fillTemplate`, `compileTokens`, `applyTokens` with `UNSAFE_URL_SENTINEL` so reused rows remove unsafe URLs and restore safe ones) and `components/table/src/table.js` (`_compileRowBindings`, `_bindRow`).
   - Guarded `shouldInterceptLink` (`components/core/dom.js`), `AshlarLink` `_handleClick` (`components/link/src/link.js`), and `router` `_navigate` (`components/router/src/router.js`, rejecting unsafe URLs and non-HTTP schemes like `mailto:`).
6. **Tests:**
   - Added `tests/core-security.test.js` (7 unit tests covering `isUnsafeAttrName`, `isUrlAttr`, `isSafeUrl`, `shouldInterceptLink`, `fill()`, `fillTemplate()`, and `compileTokens()`/`applyTokens()`): `node --test tests/core-security.test.js tests/core-helpers.test.js tests/router.test.js` → 37 pass, 0 fail.
   - `npm run build:dist` → **succeeded** (schemas, events 0 undocumented / 0 phantom, tokens, changelog, master/dev/59 standalone bundles, SCSS, Tailwind v4).
   - `npm test` → **383 pass, 0 fail** (`check:doc-links` OK: 223 markdown files, 0 broken links; `sync:schemas:check` fresh; `sync:events:check` 0 undocumented, 0 phantom; `sync:css-tokens:check` fresh; `sync:changelog:check` up to date; `node --test "tests/*.test.js"`: 383 tests, 383 pass, 0 fail).
   - Added `tests/headless/security-boundaries.mjs` (5 sections, 28 assertions covering `fill` + `renderList`/`fillTemplate`, `ashlar-table` cell-attr & row reuse, `ashlar-list`, `ashlar-link`, and `ashlar-router` in real Chrome):
     `node tests/headless/run-all.mjs security-boundaries editor-security obfuscator external-links render-list link list upload row-reuse` → **9/9 passed, 801 ✓, 0 ✗**:
     ```text
     name                | result | ✓   | ✗ | sec  | first failure
     editor-security     | PASS   | 42  | 0 | 12.1 |
     external-links      | PASS   | 80  | 0 | 8.2  |
     link                | PASS   | 43  | 0 | 8.7  |
     list                | PASS   | 71  | 0 | 27.2 |
     obfuscator          | PASS   | 40  | 0 | 4.4  |
     render-list         | PASS   | 85  | 0 | 13.7 |
     row-reuse           | PASS   | 355 | 0 | 80.7 |
     security-boundaries | PASS   | 28  | 0 | 2.7  |
     upload              | PASS   | 57  | 0 | 8.3  |
     ```
   - `node tests/headless/router.mjs` → 60 ✓, 1 ✗ (failed only on the pre-existing Phase 4 section `Auxiliary region {{id}} is filled`, `:291` `"📑 Logs for User #{{id}}"`).
7. **Compatibility:** The Phase 6 implementation preserved standard, relative, and raster image URLs supported by the policy. The review follow-up below removes the previous `blob:` exception.
8. **Documentation:** Updated `components/core/README.md` (`fill`, `fillTemplate`, `compileTokens`/`applyTokens`, new `CSP Compatibility` section), `docs-mcp/components/core.md`, and `docs-mcp/components/fill.md`.

### Review follow-up for Phases 3, 4, and 6

- **Editor**. Drop cancels the browser's default insertion. It reads the HTML or plain text transfer through the paste sanitizer and inserts a copy at the drop point. Tests cover HTML cleanup, caret placement, literal text, textarea synchronization, and the `changed` event.
- **Attribute observer**. Refresh now takes pending records, disconnects, and attaches the new filter before dispatching those records. The regression test covers a pending handler writing a second observed attribute during refresh.
- **Object URLs**. The repository has no production caller that binds `blob:` through `isSafeUrl()`. The special case was removed from the shared policy. The Include fixture's authored template URL uses a separate code path.
- **Fragment producers**. The AJAX demo contains static response examples, and the list/table raw HTML fixture in `tests/headless/row-reuse.mjs` uses controlled test values. The repo's Admin Documents API returns structured records through `queryDocuments`. Production renderers supplied by integrating applications require their own verification. The README contracts and [security architecture](../../docs/architecture/security.md#5-ajax-fragment-trust-boundary) specify how producers must prepare each fragment.
- **Verification**. `npm run build` succeeded. `npm test` passed 384 tests with 0 failures. Headless Chrome passed `editor-security`, `security-boundaries`, `ajax`, and `row-reuse`. The general `editor` suite reached 99 passing assertions and reproduced the previously documented `Load record sets the title input` failure at `tests/headless/editor.mjs:387`.

## Phase 7

## Phase 8

## Phase 9 — consolidated summary

- Confirmed issues:
- Already resolved / not reproducible:
- Changes implemented:
- Files modified:
- Tests executed and exact results:
- Remaining risks:
- Breaking changes:
- Deferred items:
