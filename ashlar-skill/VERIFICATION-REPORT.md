# Knowledge Verification Report (`ashlar-skill`)

> **Audited Repository Baseline:** `@livenetworks/ashlar` **v3.2.2**  
> **Audit Scope:** Live source code (`components/`, `theme/`, `scripts/`, `package.json`, `tests/`), repository doctrines (`DOCTRINE.md`, `CLAUDE.md`, `PRESENTATION-DOCTRINE.md`, `docs/`), `docs-mcp/` corpus, and `ln-ashlar` MCP tool outputs.  
> **Library Files Modified:** **None** (read-only audit).

---

## Audit Provenance & Confidence

This report records findings from the **v3.2.2** repository audit conducted when this Skill package was authored. The Skill archive itself does not bundle the audited Ashlar source repository, command transcripts, MCP responses, or CI logs, so readers of the standalone archive cannot independently re-verify every row without access to the `ln-ashlar` repository. Treat the table below as **reported baseline audit evidence** and re-check version-specific details against the target checkout before relying on them.

### Module-Count Terminology

The baseline figures describe distinct populations and must not be conflated:

- **67 indexed documentation entries** in `docs-mcp/components/`.
- **60 compiled standalone component directories/bundles** under `components/` (excluding `core/` and `assets/`).
- **27 JavaScript modules** under `components/core/`.
- **64 unit test files** under `tests/*.test.js`.

These numbers are v3.2.2 baseline observations, not permanent architectural constants.

---

## 1. Verified Implementation Facts (v3.2.2)

| Domain | Verified Fact | Authoritative Source Checked |
| --- | --- | --- |
| **Package & Dependencies** | `@livenetworks/ashlar@3.2.2`, `"type": "module"`, zero runtime `dependencies`, dual GPL-3.0-or-later / commercial license | `package.json` |
| **Module Counts** | 67 indexed documentation entries in `docs-mcp/components/`; 60 compiled standalone component dirs/bundles in `components/` (excl. `core/`, `assets/`); 27 JS modules in `components/core/`; 64 `tests/*.test.js` files (v3.2.2 baseline — re-count on target checkout) | `docs-mcp/components/`, `components/core/`, `tests/`, `list_components` MCP |
| **CI Integrity Baseline** | `check:doc-links` (304 files, 0 broken), `sync:schemas:check` (61 dirs, 324 component attrs, 14 CSS-only attrs), `sync:events:check` (268 cataloged, 0 drift), `sync:css-tokens:check` (fresh), `generate:llms:check` (up to date) — all passed | Live script execution |
| **Boot & Import Order** | `http` → `include` (first `registerComponent` caller) → `validate` before `ajax` → `persist` before `tabs`/`toggle`/`filter`/`search`/`sort` → `repeater` before `translations` | `components/index.js` |
| **Public Runtime Surface** | Named ES module helpers live in `components/core/index.js`; `dist/ashlar.js` is side-effect-only; `window.Ashlar` hosts the IIFE subset plus `router`, `http`, `ashlarTheme`, `ashlarDebug`, `ashlarDataStore`, `setStorageKey` (`data-store.js`), `iconCdn`/`iconCustomCdn`. No `window.ashlarCore` exists | `components/core/*.js`, `components/*/src/*.js` |
| **Shared Observers** | One `_attrObserver` (dynamic `attributeFilter` in production; `byReactive` matches declared `data-*` under any prefix; `extraAttributes` required for native attrs) and one `_lifecycleObserver` (`[contenteditable]` bailout, same-task move check, `withoutLifecycle` drain) | `components/core/lifecycle.js` |
| **Typed Attributes** | Closed 9-type taxonomy (`enum`, `integer`, `float`, `boolean`, `string`, `list`, `json`, `trigger`, `marker`), getter-only `defineAttrs`, `attrEffects` returning `null` when empty, dev-only validation rejecting `<html>` as debug host | `components/core/attrs.js`, `components/core/events.js` |
| **Loop Detection** | Dev-only microtask loop detector warns at `LIMIT = 100` consecutive rounds without halting execution | `components/core/loop-watch.js` |
| **Templates & Rendering** | `cloneTemplate` `Map<string, WeakRef>`, `fill()` skips root & nested `[data-ashlar-fillable]`/`[data-ashlar-render-key]`, `compileTokens`/`applyTokens` diffs against `b.last`, `renderList` uses `createKeyPool` + LIS `reorderChildren` (`moveBefore`), `buildDict` removes read nodes | `components/core/template.js`, `components/toast/src/toast.js` |
| **Data Layer** | Single IDB DB per page, `dom.id` as store name, seed read/write barrier, `isLoaded`/`canServe`, `_mutationChain`, `store.settled`, Web Crypto runs before `db.transaction()`, `api-connector` owns query debounce (`200ms`) keyed per `(view, offset)` | `components/data-store/src/data-store.js`, `components/data-coordinator/src/data-coordinator.js`, `components/api-connector/src/api-connector.js`, `components/api-queue/src/api-queue.js` |
| **Routing & URL State** | Specificity sort (static > `:param` > `*`), `"__primary__"` reserved, federated 404 preserves DOM, `_teardownOutlet` destroys `ashlar*` + external popovers, `startViewTransition` respects `prefers-reduced-motion`, 3-state `hashGet`, `querySet` via `replaceState`, `persist` on 5 components | `components/router/src/router.js`, `components/core/hash.js`, `components/core/query.js`, `components/persist/src/persist.js` |
| **Build Entry Convention** | `scripts/build.mjs:173` compiles `components/<name>/src/<name>.js` into `components/<name>/<name>.js` | `scripts/build.mjs` |
| **Security Guards** | `isUnsafeAttrName` blocks `on*`/`srcdoc`; `isSafeUrl` allows empty/relative/`http`/`https`/`mailto`/`tel` + raster `data:image/*` on `src`/`poster` only, rejecting `javascript:`/`vbscript:`/`blob:`/`data:text/html` | `components/core/dom.js` |

---

## 2. Epistemic Classification Summary

- **Mandatory Architectural Principles:** DOM-first control plane, Three-Layer separation, CQS, zero sibling imports, zero runtime deps, zero dynamic eval, HTML `<template>` / zero JS display text, `confirm` vs `modal`, `obfuscator` on public contacts, 4-layer CSS tokens + 9 invariants, 4 CSSOM invariants, leak-proof `destroy()` without `:destroyed`.
- **Established Conventions:** PascalCase constructor matching `DOM_ATTRIBUTE` 1:1, `src/<name>.js` + optional `src/<name>-model.js`, lazy delegated click listeners with instance `Set`, Detail Guard (`e.detail && e.detail.prop`), static string literals for CI scanners, `spa-starter` 3-zone HTML architecture.
- **Recommendations:** Prefer unprefixed MCP `generate_*` tools, keep route coordinators ~20–60 lines, narrow `fill()` scopes, load `ashlar-dev.*` only in dev/staging, self-host icons in high-security deployments.
- **Known Limitations:** Documented verbatim from `docs/reactive.md` §13 and source (`no automatic JS tracking/memoization`, `undefined` vs `null` in `fill()`, mixed sync JS + attr write ordering, effects cannot be paused individually, loop detector warns without halting, `[contenteditable]` skipped by lifecycle observer, `data-coordinator` has no `getQuery()`, encrypted IDB async splits can emit 2 deliveries, `record.html` re-parses as a unit when changed).

---

## 3. Historical Architectural Decisions (Preserved vs. Obsolete)

> *Only decisions directly evidenced by repository files, doctrines, or comments are listed — no unverified history was invented.*

### Preserved (Still Active in v3.2.2)
- **DOM-first attribute control plane** and Three-Layer CQS architecture (`DOCTRINE.md`).
- **Zero runtime npm dependencies** and pure native W3C standards (`package.json`, `README.md`).
- **Native top-layer stacking** (`<dialog>.showModal()` and Popover API) over z-index battles (`theme/`, `modal`, `popover`, `dropdown`, `tooltip`, `toast`).
- **4-layer CSS token cascade** + Skin Color Independence + Dual CSS Engine parity (Native SCSS + Tailwind v4).
- **Pragmatic Two-Tier `*-model.js` separation** (`docs/architecture/component-coding-standards.md`).
- **Multi-namespace compound URL `#hash` codec** (`components/core/hash.js`).

### Obsolete / Retired (Do Not Use)
- **Legacy `ln-*` prefixes** (`data-ln-*`, `ln-*:*`, `el.ln*`, `src/ln-*.js`, `generate_ln_*`): Replaced by `data-ashlar-*`, `ashlar-*:*`, `el.ashlar*`, `src/<name>.js`, and unprefixed `generate_*`.
- **`window.ashlarCore` global:** Referenced in older local skills — does **not** exist in v3.2.2. Replaced by ES module `components/core/index.js` and `window.Ashlar`.
- **Inline `<script data-ashlar-mapper>` mappers:** Deprecated and disabled for CSP/XSS compliance; replaced by `registerDataMapper`.
- **`data-ashlar-api-credentials` attribute:** Deprecated and removed; replaced by implicit `credentials: 'same-origin'` HttpOnly cookie auth.
- **Per-view private data queries (`currentFilters`/`currentSearch`/`currentSort` pushed from view to coordinator):** Replaced by Shared Query Architecture on the data source (`docs/architecture/shared-query.md`).
- **Unfiltered `document.body` attribute observer in production:** Upgraded to dynamic `_computeAttrFilter()` in `components/core/lifecycle.js` when debug is inactive and no wildcard catch-all is registered.
- **Removed `demo/reactive-showcase/` and `demo/spa/`:** Replaced externally by the Meridian Operations reference repo (`README.md:222`).

---

## 4. Source-vs-Documentation Discrepancies Found (8 Items)

Every discrepancy below was verified directly against live v3.2.2 source. The skill follows **live source** in every case:

| # | Stale Doc / File | What the Doc Claims | Actual v3.2.2 Source Behavior |
| --- | --- | --- | --- |
| **1** | `.agents/skills/ashlar-developer/SKILL.md` & `ashlar-js-architect/SKILL.md` | Instructs using `window.ashlarCore.registerComponent` / `attrSpec` / `defineAttrs` and naming files `ashlar-{name}.js` / `model.js`. | `window.ashlarCore` does not exist (use `../../core` ESM or `window.Ashlar`). `scripts/build.mjs:173` compiles `components/<name>/src/<name>.js` (and `*-model.js`). |
| **2** | `docs-mcp/doctrine/data-layer.md:82-85` | Example markup uses `data-ashlar-data-mapper`, `data-ashlar-store-indexes`, `data-ashlar-rest-connector`, `data-ashlar-rest-base-url`, `data-ashlar-rest-path`. | Real attributes are `data-ashlar-data-coordinator-mapper`, `data-ashlar-data-store-indexes`, `data-ashlar-api-connector`, `data-ashlar-api-base-url`, `data-ashlar-api-path`. |
| **3** | `components/debug/src/debug-verifier.js:162-166,203` *(code/doc mismatch)* | Checks `[data-ashlar-data-store="<name>"]` and `window.Ashlar.ashlarDataStore.getStore(name)`. | `components/data-store/src/data-store.js:211` treats `data-ashlar-data-store` as a valueless marker and reads `dom.id`; `getStore` is not attached on `window.Ashlar.ashlarDataStore`. |
| **4** | `docs-mcp/components/table.md` (`get_events("table")`) | States `table-coordinator` intercepts `ashlar-search:change` and dispatches `ashlar-table:set-search` in data-driven mode. | `components/table-coordinator/src/table-coordinator.js:181-185` explicitly does **not** forward query state; `docs/architecture/shared-query.md` confirms the source owns queries. |
| **5** | `docs/architecture/security.md:40` | States all `core/crypto.js` functions are re-exported under `window.Ashlar`. | `components/core/crypto.js:288-291` attaches **only** `window.Ashlar.uuid`; `data-store.js:680` attaches `window.Ashlar.setStorageKey = setCryptoKey`. All other crypto helpers are ES module exports only. |
| **6** | `DOCTRINE.md` §3 (`State Lives in Attributes`) | Lists only `toast`'s `.ashlar-enter` / `.ashlar-out` as the library transient-class exception (plus `.hidden` in `component-router.md`). | Live code also syncs `.open` (`toggle.js:92,145,155`), `body.ashlar-modal-open` (`modal.js:121,193,228`), `.ashlar-validate-valid`/`-invalid` (`validate.js`), `.ashlar-ajax--loading` (`ajax.js`), and `.ashlar-filter-active` (`table-coordinator.js`; removed in v3.3.0). |
| **7** | `docs/architecture/component-coding-standards.md`, `docs-mcp/doctrine/js-component-model.md`, `README.md`, `docs/reactive.md` | Residual `ln-` identifiers (`src/ln-{name}.js`, `el.ln{Name}`, `ln-*-connector`, `ln-mapper`, `LnTime`), stale `*-model.js` classification (`filter`/`progress`/`sortable` vs actual `src/` dirs), and reference to removed `demo/reactive-showcase/`. | Current codebase uses `ashlar` prefixes, has `filter-model.js` and `progress-model.js` (no `sortable-model.js`), and hosts the full app showcase in the external Meridian Operations repo. |
| **8** | `PRESENTATION-DOCTRINE.md` §2 | Lists `data-ashlar-skin` values `default \| soft \| glass \| outline \| hairline`. | `components/theme/src/theme.js:31` declares `values: ['glass', 'outline', 'hairline', 'enterprise-edge']`. |

Also noted during inspection: `components/toggle/src/toggle.js:116-125` omits removing `aria-expanded` on foreign `[data-ashlar-toggle-for]` triggers in `destroy()`, whereas `DOCTRINE.md` §5 explicitly requires cleaning foreign ARIA traces; and `components/core/lifecycle.js:597` exposes `window.Ashlar.observeAttributes` even though `docs/reactive.md:47` lists it as not on `window.Ashlar`.

---

## 5. Assumptions & Unresolved Questions for Maintainers

1. **Verifier alignment:** Should `components/debug/src/debug-verifier.js` be updated to resolve store names from `el.id` on `[data-ashlar-data-store]` (and remove the dead `getStore` lookup)?
2. **Global crypto surface:** Should `components/core/crypto.js` expose `setCryptoKey`, `clearCryptoKey`, `encryptData`, and `decryptData` on `window.Ashlar` for IIFE-only apps, or should `docs/architecture/security.md` be narrowed to ES module imports + `window.Ashlar.setStorageKey`?
3. **Skin enum parity:** Is `'soft'` skin planned/retired relative to `components/theme/src/theme.js:31`, and should `'default'` be represented as attribute absence or an explicit enum value?
4. **Runtime convenience classes:** Should `toggle`'s `.open`, `modal`'s `body.ashlar-modal-open`, `validate`'s `.ashlar-validate-*`, and `ajax`'s `.ashlar-ajax--loading` be explicitly cataloged as allowed internal CSS hooks in `DOCTRINE.md` §3, or migrated to `data-ashlar-*` attributes in a future major version? (`table-coordinator`'s `.ashlar-filter-active` is no longer part of this question: v3.3.0 removed it in favour of CSS on `data-ashlar-filter-values`.)
5. **`toggle.destroy()` ARIA cleanup:** Should `components/toggle/src/toggle.js` remove `aria-expanded` on foreign `[data-ashlar-toggle-for]` triggers when the panel is destroyed (noting the case where multiple panels might not share one trigger)?
6. **`observeAttributes` public status:** Should `window.Ashlar.observeAttributes` remain an intentional runtime global (`lifecycle.js:597`) or stay restricted to ES module internal use as described in `docs/reactive.md`?
7. **Automated `sync:events` check coverage:** Note `scripts/sync-events.mjs` scans `components/*/src/*.js` with static regex heuristics — confirm whether custom app docs or external plugins intend to adopt a separate validation script.

---

## 6. v3.3.0 Delta (verified against v3.3.0 source)

Only the facts below were re-verified for v3.3.0; the rest of this report remains the v3.2.2 audit.

| Area | Verified Fact | Source |
| --- | --- | --- |
| **Range filters** | `data-ashlar-filter-range` (`number`/`date`), `-unit` (`s`/`ms`), `-scale` (default `1`); inputs named `field[min]` / `field[max]`; state `min..max` in typed units; two `ashlar-filter:change` events per change | `components/filter/src/filter.js`, `components/filter/src/filter-model.js` |
| **Data-store matching** | OR within a key, AND across keys, array values match "any of", `field[min]` / `field[max]` inclusive numeric bounds | `components/data-store/src/data-store-model.js` (`filterRecords`), `components/core/matching.js` |
| **Core export** | `parseRangeFilterKey` exported from `components/core/index.js` | `components/core/index.js`, `components/core/matching.js` |
| **Unsupported range paths** | SSR `ashlar-table`, SSR `list` and the filter's DOM path ignore range keys and warn once in dev mode | `components/table/src/table.js`, `components/list/src/list.js`, `components/filter/src/filter.js` |
| **Active-filter indicator** | `.ashlar-filter-active` removed; CSS `filter-active-state` reads `data-ashlar-filter-values` in the popover right after the trigger | `theme/config/mixins/_filter.scss`, `theme/components/_filter.scss`, `theme/config/mixins/_table.scss` |
| **Table event guard** | `ashlar-search:change` / SSR `ashlar-filter:change` handled only when dispatched on the table root or its own `<table>` | `components/table/src/table.js` |
| **Column width re-lock** | owned `<colgroup>` re-locked in the virtual-scroll frame on host width or visible-column change; data-driven tables leaving virtual mode return to automatic layout | `components/table/src/table.js`, `components/table/src/table-model.js` |
| **Popover cap** | `max-block-size: min(var(--popover-max-height, 100dvh), calc(100dvh - 2 * var(--size-md)))`; structured popovers `min(80dvh, 36rem)` | `theme/config/mixins/_popover.scss` |
