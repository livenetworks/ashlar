# Ashlar Architecture Reference

> **Baseline:** `@livenetworks/ashlar` **v3.2.2** (`"type": "module"`, GPL-3.0-or-later / commercial dual license, zero runtime npm dependencies).  
> **Classification:** *Verified Implementation Facts* from `package.json`, `components/index.js`, `components/core/index.js`, `scripts/build.mjs`, and `docs-mcp/components/`.

---

## 1. Browser Baseline

Ashlar relies directly on native top-layer primitives (`<dialog>.showModal()` and Popover API), `:has()`, `@container`, `CustomEvent`, and Web Crypto API:

| Browser | Minimum Version |
| --- | --- |
| Chrome / Edge | 114+ |
| Safari | 17.4+ |
| Firefox | 125+ (`128+` if consuming optional `tailwind.css`) |

*(Source: `README.md`.)*

---

## 2. Dual-Core Rendering Modes

Ashlar supports three rendering topologies with the same component runtime:

| Mode | Server Responsibility | Client Responsibility | Typical Use Case |
| --- | --- | --- | --- |
| **1. SSR Progressive Enhancement** (default) | Renders complete, indexable semantic HTML (Laravel, Go, Rails, Django, etc.). | Auto-activates behavior on `data-ashlar-*` attributes with zero VDOM hydration step. `ajax` optionally swaps server HTML fragments. | Server-rendered apps, admin dashboards, content/marketing sites. |
| **2. Client-Cache / Hybrid** | Serves HTML shell + REST/CouchDB/WebSocket JSON API. | `data-store` (IndexedDB) + `data-coordinator` + connectors + optional `api-queue` feed `table`, `list`, `chart`, `stat`, `options`. | Large datasets (>200–10,000+ rows), offline-capable CRUD, multi-view sync. |
| **3. SPA Mode** | Serves shell HTML + JSON API (with SPA fallback rewrite). | `router` swaps `<template data-ashlar-route>` views into `[data-ashlar-outlet]` using 3-zone HTML (`shell`, `persistent`, `routes`). | Client-driven workspaces and installable PWAs. |

No Virtual DOM hydration mismatch exists in any mode because Ashlar enhances live server markup directly rather than reconstructing a parallel JS component tree.

---

## 3. Three-Layer Runtime Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│ Layer 2: Coordinators (Wiring & Cross-Component Mediation)      │
│ • Built-in: accordion, dropdown, table-coordinator,             │
│   data-coordinator, ui-coordinator, router, translations        │
│ • Project: lean IIFE mediators (~20–60 lines) or wrapper-scoped │
│   custom coordinators using data-{project}-* attributes         │
└───────────────────────────────┬─────────────────────────────────┘
                                │ CustomEvents (bubbles: true) / setAttribute()
┌───────────────────────────────▼─────────────────────────────────┐
│ Layer 1: Autonomous Components (Data & DOM Modules)             │
│ • Self-contained IIFEs managing own DOM, ARIA, internal state   │
│ • Zero sibling imports; never open modals or show toasts        │
│ • Optional pure Two-Tier model: src/{name}-model.js             │
└───────────────────────────────┬─────────────────────────────────┘
                                │ ES module imports (or window.Ashlar)
┌───────────────────────────────▼─────────────────────────────────┐
│ Layer 3: Ashlar Core (components/core/)                         │
│ • 27 focused ES modules re-exported via core/index.js           │
│ • Shared MutationObservers, fill(), renderList(), attrs, crypto │
└─────────────────────────────────────────────────────────────────┘
```

### `components/core/` Module Map (27 JS Modules)

| Domain | Files |
| --- | --- |
| **Facade / Barrels** | `index.js` (public barrel), `helpers.js` (backward-compatible re-export barrel; imports `events.js` first to guarantee `window.Ashlar` exists) |
| **Runtime Kernel & Observation** | `lifecycle.js` (`registerComponent`, `findElements`, `observeAttributes`, `observeLifecycle`, `withoutLifecycle`, boot gate), `events.js` (`dispatch`, `dispatchCancelable`, `requestData`, `staleDelivery`, debug/persist sinks, `warn`), `loop-watch.js` (dev-only 100-round microtask loop detector), `reactive.js` (`createBatcher`) |
| **Attributes & DOM** | `attrs.js` (`attrStr`, `attrInt`, `attrFloat`, `attrBool`, `attrList`, `attrEnum`, `attrJson`, `validateAttrValue`, `defineAttrs`, `attrSpec`, `attrEffects`, internal `reactiveNames`), `dom.js` (`guardBody`, `isVisible`, `shouldIgnoreClick`, `isEditableTarget`, `isTargetDisabled`, `isUsableTarget`, `shouldInterceptLink`, `readValue`, `setHidden`, `restoreHidden`, `isUnsafeAttrName`, `isUrlAttr`, `isSafeUrl`) |
| **Templates & Rendering** | `template.js` (`cloneTemplate`, `cloneTemplateScoped`, `fill`, `ashlarFill`, `fillTemplate`, `compileTokens`, `applyTokens`, `renderList`, `buildDict`, `createKeyPool`, `htmlRecordKey`, `warnDuplicateKeys`), `reorder.js` (`reorderChildren` using LIS + `moveBefore`), `virtual-scroll.js` (`VIRTUAL_THRESHOLD`, `BUFFER_ROWS`, `calculateVirtualWindow`, `createVirtualScroll`, `keepScrollPosition`), `window-cache.js` (`createWindowCache`) |
| **Forms, HTTP & Security** | `form.js` (`coerceBool`, `resolveFormMethod`, `serializeForm`, `populateForm`, `interceptValueProperty`), `http.js` (`buildUrl`, `getHeaders`, `parseHeaders`, `registerDataMapper`, `getDataMapper`), `crypto.js` (`setCryptoKey`, `getCryptoKey`, `clearCryptoKey`, `hasCryptoKey`, `deriveCryptoKey`, `encryptData`, `decryptData`, `uint8ToBase64`, `base64ToUint8`, `uuid`) |
| **URL State** | `hash.js` (`hashParse`, `hashGet`, `hashSet`, `hashLinkClick`, `resolveHashNamespace`, `hashSortEncode/Decode`, `hashFilterEncode/Decode`), `query.js` (`queryParse`, `queryGet`, `querySet`, `resolveQueryParam`, `querySortEncode/Decode`, `queryFilterEncode/Decode`) |
| **Pure Lifted Algorithms** | `compare.js` (`detectValueType`, `compareValues`), `matching.js` (`normalizeSearchTerm`, `tokenizeSearchQuery`, `parseSearchFields`, `matchesSearchTokens`, `collapseSearchParts`, `matchesFilterValues`, `parseRangeFilterKey` (v3.3.0)), `date.js` (`parseDateInput`, `formatDateToISO`), `number.js` (`getSeparators`, `cleanNumericString`, `parseNumber`, `formatNumber`), `progress.js` (`calculateProgress`), `locale.js` (`getLocale`, `registerLocaleFallback`, `getLocaleFallback`, `ensureLocaleObserver`), `motion.js` (`prefersReducedMotion`), `positioning.js` (`computePlacement`, `measureHidden`) |

---

## 4. Complete 67-Module Inventory (Verified v3.2.2)

Every indexed module in `docs-mcp/components/` and `components/`:

| Category | Modules (`components/<name>/` unless noted) | Classification |
| --- | --- | --- |
| **Overlays & Dialogs (4)** | `modal`, `popover`, `tooltip`, `confirm` | `simple` |
| **Data Display & Tables (6)** | `table` (`data-ashlar-table`), `list`, `chart`, `progress`, `circular-progress`, `stat` | `simple` |
| **Forms, Inputs & Validation (13)** | `form`, `fill`, `validate`, `upload`, `autosave`, `autoresize` *(CSS-only, no `components/autoresize/` dir)*, `picklist`, `repeater`, `options`, `date`, `number`, `editor`, `slug` | `simple` |
| **Navigation & State (7)** | `nav`, `tabs`, `scroll`, `scrollspy`, `link`, `external-links` (`simple`); `router` (`coordinator`) | `simple` / `coordinator` |
| **Presentation & Motion (4)** | `count`, `marquee`, `reveal`, `typewriter` | `simple` |
| **Feedback (1)** | `toast` | `simple` |
| **State & Interaction Primitives (5)** | `toggle`, `sortable`, `key` (`simple`); `accordion`, `dropdown` (`coordinator`) | `simple` / `coordinator` |
| **Data Flow, Storage & Connectors (13)** | `data-store`, `ajax`, `include`, `api-connector`, `api-queue`, `couchdb-connector`, `websocket-connector`, `filter`, `search`, `sort` (`simple`); `data-coordinator`, `table-coordinator`, `ui-coordinator` (`coordinator`) | `simple` / `coordinator` |
| **Utilities & Core Services (14)** | `core`, `helpers`, `http`, `icon`, `crypto`, `hash`, `reactive`, `theme`, `positioning`, `window-cache` (`service`); `time`, `obfuscator`, `translations`, `persist`, `debug` (`simple`) | `service` / `simple` |

*Note:* Count above totals **67** indexed docs in `docs-mcp/components/` (`core`, `helpers`, `crypto`, `hash`, `reactive`, `positioning`, `window-cache` are core modules documented alongside component folders; `autoresize` is pure CSS using `field-sizing: content`). Note that `breadcrumbs` is also a pure CSS/HTML pattern (`docs-mcp/css/breadcrumbs.md`), not a JS component.

*Implementation fact:* `components/` contains **60** compiled standalone component directories (excluding `core/` and `assets/`), matching `scripts/build.mjs` (`components/` loop) and `sync-schemas.mjs` output.

---

## 5. Package Exports & Bundle Topology

From `package.json` and `scripts/build.mjs`:

| Export / Artifact | File | Purpose |
| --- | --- | --- |
| `@livenetworks/ashlar` (`.`) | `dist/ashlar.js` | ES module master bundle (**side-effect-only auto-init — no named JS exports**). |
| Script-tag master bundle | `dist/ashlar.iife.js` | Self-executing IIFE exposing public runtime helpers on `window.Ashlar`. |
| `@livenetworks/ashlar/components/core/index.js` | `components/core/index.js` | Full named ES module API for custom components/coordinators bundled with Vite/Rollup/esbuild. |
| `@livenetworks/ashlar/components/*` | `components/<name>/<name>.js` | Standalone per-component IIFE bundles (and raw `src/` files). |
| `@livenetworks/ashlar/theme-init.js` | `dist/ashlar-theme.iife.js` | Synchronous `<head>` pre-paint theme bootstrap (anti-FOUC). |
| `@livenetworks/ashlar/dev.js` | `dist/ashlar-dev.js` | Development diagnostics bundle (`debug` + `verifyDOM` + console sink). |
| `@livenetworks/ashlar/core.css` | `dist/ashlar-core.css` | Functional state-only CSS (zero tokens/theme skin; headless mode). |
| `@livenetworks/ashlar/theme.css` | `dist/ashlar-theme.css` | Full visual design system (tokens, base, mixins, components). |
| `@livenetworks/ashlar/full.css` | `dist/ashlar.css` | Combined `ashlar-core.css` + `ashlar-theme.css`. |
| `@livenetworks/ashlar/landing.css` / `./presentation.css` | `dist/ashlar-landing.css` | Presentation/marketing site bundle. |
| `@livenetworks/ashlar/tailwind.css` | `dist/ashlar-tailwind.css` | Tailwind CSS v4 semantic-parity bundle (requires Firefox 128+). |
| `@livenetworks/ashlar/dev.css` | `dist/ashlar-dev.css` | CSS-only visual DOM linter (`[data-ashlar-debug]`). |
| *(demo/build only)* | `dist/ashlar-relaxed.css` | Alternative build-time Design binding layer (`theme/ashlar-relaxed.scss`). |

### ES Module vs. `window.Ashlar` Global Surface (Critical Distinction)

Never load **both** ES module imports from `components/core/index.js` and `dist/ashlar.iife.js` on the same page — a second copy of `core` overwrites module-level state (`registerDataMapper` registry, locale fallbacks, `_cryptoKey`).

| Helper Group | ES Module (`core/index.js`) | `window.Ashlar` (IIFE) |
| --- | --- | --- |
| `registerComponent`, `observeLifecycle`, `withoutLifecycle` | Yes | Yes |
| `observeAttributes` | Yes | Yes *(note: `lifecycle.js:597` assigns it inside `registerComponent`; `docs/reactive.md` classifies it as internal/advanced)* |
| `defineAttrs`, `attrSpec`, `attrStr`, `attrInt`, `attrFloat`, `attrBool`, `attrList`, `attrEnum`, `attrJson` | Yes | Yes |
| `createBatcher`, `dispatch`, `fill`, `ashlarFill`, `fillTemplate`, `renderList` | Yes | Yes |
| `coerceBool`, `populateForm`, `serializeForm`, `resolveFormMethod` | Yes | Yes |
| `hash*` (all 8 exports), `query*` (all 8 exports) | Yes | Yes |
| `registerDataMapper`, `getDataMapper`, `registerLocaleFallback`, `getLocaleFallback`, `ensureLocaleObserver`, `uuid` | Yes | Yes |
| `dispatchCancelable`, `cloneTemplate`, `cloneTemplateScoped`, `buildDict`, `getLocale`, `readValue`, `isVisible`, `setHidden`, `restoreHidden`, `guardBody`, `findElements`, `shouldIgnoreClick`, `isTargetDisabled`, `isUsableTarget`, `isEditableTarget`, `shouldInterceptLink`, `isUnsafeAttrName`, `isUrlAttr`, `isSafeUrl`, `interceptValueProperty`, `requestData`, `staleDelivery`, `compileTokens`, `applyTokens`, `reorderChildren`, `createKeyPool`, `htmlRecordKey`, `warnDuplicateKeys`, `createVirtualScroll`, `calculateVirtualWindow`, `keepScrollPosition`, `createWindowCache`, `setCryptoKey`/`encryptData`/`decryptData` | Yes | No *(except `window.Ashlar.setStorageKey = setCryptoKey` installed by `data-store.js`)* |
| Component singletons | — | `window.Ashlar.router`, `window.Ashlar.http`, `window.Ashlar.ashlarTheme`, `window.Ashlar.ashlarDebug` (`verify`, `schedule`), `window.Ashlar.ashlarDataStore` (`clearAll`, `init`, `setStorageKey`), `window.Ashlar.iconCdn`, `window.Ashlar.iconCustomCdn` |
| Private runtime properties | — | `window.Ashlar._attrRegistry`, `_lifecycleRegistry`, `_lifecycleObserver`, `_attrObserver`, `_subtreeRegistry`, `_debugSink`, `_debugIsContained`, `_persistSink`, `_bootHolds`, `_bootQueue`, `_themeBound`, `_fillBound`, `_fillDeclarativeBound`, `_debugGateBound`, `_localeObserverBound` — **never read or mutate from app/component code.** |

*(Verified via source scan of `components/core/*.js` and `components/*/src/*.js`.)*

---

## 6. Critical Import & Boot-Order Invariants (`components/index.js`)

The order of imports inside `components/index.js` is **load-bearing**, not alphabetical. Preserving these 5 constraints prevents silent runtime failures:

1. **`http` loads first (line 9):** Wraps `window.fetch` before `include` or any other module issues requests.
2. **`include` is the first `registerComponent` caller (line 15):** Under `<script defer>`, `document.readyState` is already `'interactive'`, so `registerComponent` boots synchronously during module evaluation. `include` must run its sweep first to raise `holdInit()` before other components initialize against incomplete `<template>` definitions.
3. **`validate` imports before `ajax` (line 24 before 25):** Same-target `submit` listeners fire in registration order. `validate`'s submit gate must attach before `ajax`'s so `ajax` observes `e.defaultPrevented` on invalid forms. (`data-coordinator`'s document bubble-phase listener runs after form listeners regardless of order.)
4. **`persist` imports before `tabs`, `toggle`, `filter`, `search`, `sort` (line 39):** Installs `setPersistSink` into `core`'s `_initElement` hook before those five components run their boot sweeps. (This is an import-order requirement, not a boot gate.)
5. **`repeater` imports before `translations` (line 71 before 72):** On a shared `ashlar-fill`, repeated rows must be constructed before `translations` clones active language fields.
6. **`theme` loads separately in `<head>`:** `dist/ashlar-theme.iife.js` must load **synchronously** (no `defer`, `async`, or `type="module"`) before stylesheets to prevent light/dark FOUC, even though `components/index.js` also lists `./theme/src/theme.js` (protected by a double-load symbol guard).
