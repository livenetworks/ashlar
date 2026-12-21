# Controlled Implementation Workflow

> Use this 6-phase workflow for every Ashlar task. First classify **Consumer Application**, **Integration / Extension**, or **Ashlar Library Development** mode in [`./working-modes.md`](./working-modes.md) so library-only rules are never imposed on consumer apps.

---

## Phase 1: Classify & Inspect (Rule Zero)

1. **Classify the task (3 modes):**
   - **Consumer Application → Runbook A:** Pages, modals, CRUD flows, themes, and app coordinators consuming `@livenetworks/ashlar`.
   - **Integration / Extension → Runbook A + Extension Boundaries:** Project-specific `data-{app}-*` components, adapters, or connectors wrapping external engines (follow ownership & light-DOM rules in [`./working-modes.md`](./working-modes.md)).
   - **Ashlar Library Development → Runbook B:** Modifying or adding modules inside `components/`, `theme/`, `scripts/`, `docs-mcp/`, or `docs-guide/` in the `ln-ashlar` repository.
2. **Inspect before proposing or editing (`claim → grep → propose`):**
   - If `ln-ashlar` MCP is connected: read installed version from `package.json` / `node_modules/@livenetworks/ashlar/package.json` → `get_component_router` → `get_markup` / `get_attribute` / `get_events` / `get_api` / `get_doctrine`.
   - Verify against live source (`components/<name>/src/*.js`, `components/core/*.js`, `theme/**/*.scss`) and schemas (`components/<name>/<name>.schema.json`).
3. **Check stop conditions:** If requirements have multiple valid interpretations or introduce a pattern with zero precedent in the repo, pause and ask the user before implementing.

---

## Phase 2: Pre-Flight Architectural Design Checklist

Confirm every item before writing code:

- **Reuse:** Does an existing module or `components/core/` helper already solve this? Check the live catalog — doc entries (67 in v3.2.2) and compiled component bundles (60 in v3.2.2) are separate counts (see [`./architecture.md`](./architecture.md)).
- **HTML Semantics:** Landmarks where semantics fit; `<div class="...">` structural wrappers (e.g., `.form-element`) are valid when no landmark fits (avoid unclassed bare `<div>` soup); **repeating sibling UI groups MUST use `<ul>/<li>` or `<ol>/<li>`**; `<button>`/`<a>` for clickables, `aria-label` on icon-only buttons, `aria-hidden="true"` on decorative SVGs, `<time datetime>`, `<data value>`, `data-ashlar-obfuscator` on public `mailto:`/`tel:`, `confirm` (single item) vs `modal` (bulk/high-impact).
- **State Ownership:** UI control state in attributes, records in `data-store`, operational mechanics & transient status in JS memory. Zero drifting JS mirrors.
- **Layer Boundary & CQS:** Zero sibling imports; mutations strictly via `setAttribute` or `*:request-*` events; read-only property queries allowed.
- **Styling:** Tokens/mixins only (primitives inside mixins, no raw hex, no inline `style="..."`), logical properties, state styled via attributes, 4 CSSOM selector invariants.
- **Plan Review (optional, MCP):** When available, call `review_plan({ ..., async: true })` and poll `get_review_result({ job_id })`.

---

## Phase 3: Runbook A — Consumer Application Development

1. **Choose Bundle Route (never mix both on one page):**
   - Bundled ES modules → import helpers from `@livenetworks/ashlar/components/core/index.js`; import `@livenetworks/ashlar` once for auto-init.
   - Script-tag / SSR → load `dist/ashlar-theme.iife.js` **synchronously in `<head>`** before CSS, then `dist/ashlar.iife.js` with `defer`; read helpers from `window.Ashlar`.
2. **Author Semantic HTML First:**
   - Start with complete SSR markup or SPA 3-zone layout (`shell`, `persistent`, `routes` — modals, stores, coordinators, and toast hosts **always** outside `[data-ashlar-outlet]`).
   - Add `<template data-ashlar-template="...">` for runtime dynamic lists (`{{ field }}` + `data-ashlar-table-cell-attr` inside `ashlar-table`; `{{ field }}` and/or `fill()` inside `list` / `renderList`).
3. **Wire Data & CRUD (When Applicable):**
   - Register CSP-safe mappers via `registerDataMapper`.
   - Use verified `data-ashlar-data-coordinator`, `data-ashlar-data-store` (store name on `id`), `data-ashlar-api-connector`, optional `data-ashlar-api-queue`.
   - Point `search`, `filter`, and `sort` at the **source store ID**, not the table/list view.
   - Add `data-ashlar-data-coordinator-scope="<storeId>"` on forms (and **do not** add `data-ashlar-ajax`).
   - Handle honest 3-stage UX: local commit (close modal/update UI), server confirmation (success toast), failure (`422` → `ashlar-validate:set-custom`, `409`/error → toast/rollback).
4. **Add Project Coordinator (Only If Declarative Attributes Aren't Enough):**
   - Write a lean IIFE (~20–60 lines) reacting to bubbling events and `ashlar-router:navigated` (persistent store-error listeners live outside route views).
   - For multi-instance workspaces, register a wrapper-scoped `data-{app}-*` coordinator.
5. **Style with Semantic Selectors & Primitives:**
   - Override primitives (`--color-bg`, `--color-fg`, `--padding-x`) on `#id` or scoped selectors; use `data-ashlar-mode`, `data-ashlar-theme`, `data-ashlar-skin`, `data-ashlar-density` islands.

---

## Phase 4: Runbook B — Ashlar Library Maintenance (`ln-ashlar`)

1. **Author Component Under `components/<name>/`:**
   - Create `src/<name>.js` (exact filename required by `scripts/build.mjs`).
   - Extract pure, zero-DOM `src/<name>-model.js` if algorithmic complexity justifies unit tests (2-Consumer Lifting Rule: shared pure algorithms go to `components/core/`).
   - Follow canonical template in [`./component-development.md`](./component-development.md): double-load guard, literal-key `ATTRIBUTES` map, `attrSpec` + `defineAttrs`, PascalCase constructor matching `DOM_ATTRIBUTE`, static literal event names, `AbortController`/`_queryGen` if async, complete leak-proof `destroy()` (no `:destroyed` event), `buildDict`/`Intl` for display text.
2. **Register Import Order in `components/index.js`:**
   - Preserve the 5 load-bearing ordering constraints: `http` first → `include` first `registerComponent` caller → `validate` before `ajax` → `persist` before `tabs`/`toggle`/`filter`/`search`/`sort` → `repeater` before `translations`.
3. **Add Stylesheets (If Visual/State Rules Needed):**
   - Co-located `components/<name>/src/<name>.scss` → functional state rules **only** (zero tokens/colors).
   - `theme/config/mixins/_<name>.scss` + `theme/components/_<name>.scss` → visual theme recipes & bindings (primitives only, logical properties, 4 CSSOM invariants).
   - `components/<name>/<name>-dev.scss` → dev diagnostics via `dev-dom-error` / `dev-inline-error` under `[data-ashlar-debug]`, imported in `theme/ashlar-dev.scss`.
   - Update `theme/tailwind/` if visual component changes must keep Tailwind v4 parity.
4. **Update Documentation & Allowlists:**
   - Write/update `components/<name>/README.md` and `docs-mcp/components/<name>.md` (mental-model blockquote + 7 mandatory headings + `### Events API` table + relative links only).
   - Do **not** edit `docs-guide/` unless explicitly doing a human-docs update (`docs-guide/_AUTHORING.md`).
   - Avoid adding dynamic event construction; if genuinely unavoidable, update `DYNAMIC_ALLOWLIST` in `scripts/sync-events.mjs`.
5. **Add Unit Tests:**
   - Test `src/<name>-model.js` or core behavior in `tests/<name>.test.js` (`node:test`).
6. **Synchronize & Build:**
   - Run `npm run sync:schemas`, `npm run sync:events`, `npm run sync:css-tokens`, `npm run generate:llms`, and `npm run build` (or simply `npm run build` which executes `build:dist` + dev CSS + demos).

---

## Phase 5: Verification & Quality Gates

- **Library repo (minimum required):**
  ```sh
  npm test
  ```
  Verifies doc links, attribute schemas, event catalogs, CSS token tables, changelog, `llms.txt`, and all 64 Node unit tests.
- **Targeted iteration:**
  ```sh
  node --test tests/<name>.test.js
  ```
- **Visual / dual-engine / perf (when headless Chrome is available and permitted):**
  ```sh
  npm run test:visual -- <page>
  npm run test:dual -- <page>
  npm run test:perf -- <component>
  ```
- **Consumer apps:** Load `ashlar-dev.js` + `ashlar-dev.css` with `[data-ashlar-debug]` on `<body>`, inspect for red visual linter banners and `verifyDOM()` output (bearing in mind the `debug-verifier.js` bare `data-ashlar-data-store` caveat in [`./testing-and-debugging.md`](./testing-and-debugging.md)).
- **Scope discipline:** Do not run unrelated backend suites for frontend/CSS/markup changes.

---

## Phase 6: Post-Implementation Audit

1. Review `git status` and `git diff` to ensure zero unintended changes to public APIs, unrelated components, or shared `core/`/`theme/` infrastructure.
2. When `ln-ashlar` MCP is connected, optionally submit changes to `review_code({ ..., async: true })` and poll `get_review_result({ job_id })`.
3. Report concisely: files changed, commands run and exit codes, any verified discrepancies or unresolved questions, and manual checks if browser verification was not run.
