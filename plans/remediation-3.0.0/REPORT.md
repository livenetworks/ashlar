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
   - **Remaining risk:** Native browser drag-and-drop of HTML into the `contenteditable` surface does not trigger `paste` and is not routed through `_sanitizeHTML()` (documented in Phase 6/Phase 9 tracking if needed).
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

## Phase 5

## Phase 6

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
