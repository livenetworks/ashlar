# Missing & Out-of-Date Ashlar Architectural Documentation

> Actionable backlog for maintainers of the main `ln-ashlar` repository. These gaps and mismatches were uncovered while auditing v3.2.2 to build `ashlar-skill/`. **No main-repo files were modified.**

---

## Priority 1: Missing Architectural Documentation (High Impact for AI & Humans)

| # | Missing Topic | Target Repo Doc(s) | What to Document |
| --- | --- | --- | --- |
| **1** | **5 Load-Bearing Import-Order Invariants in `components/index.js`** | `docs/architecture/component-guide.md`, `docs-mcp/guides/component-authoring.md` | Currently documented only as inline comments in `components/index.js`. Document: (1) `http` first, (2) `include` first `registerComponent` caller (`holdInit()`), (3) `validate` before `ajax`, (4) `persist` before `tabs`/`toggle`/`filter`/`search`/`sort`, (5) `repeater` before `translations`, plus synchronous `<head>` placement of `ashlar-theme.iife.js`. |
| **2** | **CI Static Scanner Constraints (`sync:schemas` & `sync:events`)** | `DOCTRINE.md`, `docs-mcp/guides/component-authoring.md` | Document `scripts/sync-schemas.mjs` literal-key constraint, `scripts/sync-events.mjs` `scanDynamicGuard` rules (static literals, inline ternaries, 300-char local `const` window), `DYNAMIC_ALLOWLIST`, `COLONLESS_ALLOWLIST`, and required `### Events API` table format in `docs-mcp/components/*.md`. |
| **3** | **Dynamic `_attrObserver` `attributeFilter` & `extraAttributes` Rule** | `DOCTRINE.md` §3, `docs-mcp/doctrine/js-component-model.md` | Update wording that still implies an unfiltered body observer (`js-component-model.md:190`), and explicitly document that `effects` only indexes `data-*` attributes — native HTML attributes (`datetime`, `lang`, `open`, `href`) require `extraAttributes` + `onAttributeChange`. |
| **4** | **`fill(root, data)` Root-Exclusion (`DocumentFragment`) Pattern** | `docs-mcp/components/core.md`, `docs-mcp/doctrine/data-flow.md` | Document that `fill()` uses `querySelectorAll` and does not match `root` itself, so attributes on a template root element (`<li>`) must be filled on the `DocumentFragment` before extracting `firstElementChild` — and transient classes (e.g., `.ashlar-enter`) must be added *after* `fill()`. |
| **5** | **IndexedDB + Web Crypto Transaction Ordering Invariant** | `docs/architecture/security.md`, `docs-mcp/doctrine/data-layer.md` | Document that `encryptData()` must run **before** opening `db.transaction(...)` (as implemented in `components/data-store/src/data-store.js:160-170`) because `await`ing Web Crypto inside an active IDB transaction auto-closes it (`TransactionInactiveError`). |
| **6** | **Complete `window.Ashlar` vs. ES Module Export Matrix** | `components/core/README.md`, `docs-mcp/components/core.md` | Consolidate the authoritative table currently living mainly in `docs/reactive.md` (and reconcile `observeAttributes` and `window.Ashlar.setStorageKey`). |
| **7** | **Build Entry Filename Requirement (`src/<name>.js`)** | `docs/architecture/component-coding-standards.md`, `docs-mcp/guides/component-authoring.md` | Explicitly state that `scripts/build.mjs:173` requires `components/<name>/src/<name>.js` (not `ashlar-<name>.js` or `ln-<name>.js`) to emit standalone component IIFEs. |

---

## Priority 2: Stale or Contradictory Existing Documents to Fix

| # | File | Issue to Fix |
| --- | --- | --- |
| **1** | `.agents/skills/ashlar-developer/SKILL.md`, `.agents/skills/ashlar-js-architect/SKILL.md`, `.agents/skills/SKILL.md` | Replace non-existent `window.ashlarCore.*` with `../../core` / `@livenetworks/ashlar/components/core/index.js` / `window.Ashlar`; fix `ashlar-{name}.js` / `model.js` to `<name>.js` / `<name>-model.js`; clean duplicate numbered steps in `ashlar-js-architect`, `ashlar-scss-architect`, and `ashlar-frontend-architect`. |
| **2** | `docs-mcp/doctrine/data-layer.md` (lines 82–85) | Replace stale attributes (`data-ashlar-data-mapper`, `data-ashlar-store-indexes`, `data-ashlar-rest-connector`, `data-ashlar-rest-base-url`, `data-ashlar-rest-path`) with real v3.2.2 attributes (`data-ashlar-data-coordinator-mapper`, `data-ashlar-data-store-indexes`, `data-ashlar-api-connector`, `data-ashlar-api-base-url`, `data-ashlar-api-path`). |
| **3** | `docs-mcp/components/table.md` (`Events API`) | Correct the `ashlar-search:change` description claiming `table-coordinator` forwards search queries via `ashlar-table:set-search` in data-driven mode (contradicts `table-coordinator.js:181-185` and `shared-query.md`). |
| **4** | `docs/architecture/security.md` (line 40) | Fix claim that all `core/crypto.js` functions are exposed on `window.Ashlar`; clarify ES module imports vs. `window.Ashlar.uuid` and `window.Ashlar.setStorageKey`. |
| **5** | `DOCTRINE.md` §3 | Reconcile the "no state classes" rule with verified internal runtime sync classes (`.open` in `toggle`, `body.ashlar-modal-open` in `modal`, `.hidden` in `tabs`/`validate`/`fill`, `.ashlar-validate-*`, `.ashlar-ajax--loading`; `.ashlar-filter-active` was removed in v3.3.0). |
| **6** | `PRESENTATION-DOCTRINE.md` §2 | Align `data-ashlar-skin` values (`default \| soft \| glass \| outline \| hairline`) with `components/theme/src/theme.js:31` (`glass`, `outline`, `hairline`, `enterprise-edge`). |
| **7** | `docs/architecture/component-coding-standards.md`, `docs-mcp/doctrine/js-component-model.md`, `README.md`, `docs/reactive.md` | Sweep remaining legacy `ln-` prefixes (`src/ln-{name}.js`, `el.ln{Name}`, `ln-*-connector`, `ln-mapper`, `LnTime`), update the `*-model.js` diagram/list (`filter`/`progress` vs `sortable`), and update the removed `demo/reactive-showcase/` reference in `docs/reactive.md:245`. |
| **8** | `components/debug/src/debug-verifier.js` & `docs-mcp/components/debug.md` | Document (or fix) `verifyStoreReferences` / `verifyStoreUniqueness` mismatch against `data-store.js`'s `id`-based store naming and dead `window.Ashlar.ashlarDataStore.getStore` check. |
| **9** | `components/core/README.md` / `docs/reactive.md` | Note that `data-ashlar-debug` on `<html>` (`document.documentElement`) is explicitly rejected by `events.js:31`, and clarify `observeAttributes` availability on `window.Ashlar`. |
