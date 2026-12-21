---
name: ashlar
description: >-
  Official engineering skill for the Ashlar (@livenetworks/ashlar) zero-dependency,
  DOM-first frontend architecture. Use when building, extending, styling, debugging,
  reviewing, or maintaining applications or library components built with Ashlar:
  data-ashlar-* semantic HTML contracts, autonomous vanilla JS components, event-driven
  coordinators, core runtime primitives, local-first data-store/data-coordinator
  pipelines, SPA router views, token-driven SCSS or Tailwind v4 themes, or ln-ashlar
  MCP workflows.
---

# Ashlar AI Engineering Skill

> **Target Baseline:** `@livenetworks/ashlar` **v3.3.0** (DOM-First, zero runtime dependencies, W3C web standards).  
> **Mental Model:** *HTML defines the interface. CSS shapes its presentation. JavaScript brings it to life. The DOM is the public control plane.*

This skill makes any coding agent effective with Ashlar across **consumer applications**, **integrations/extensions**, and **Ashlar library development**. It is model-independent and requires no prior conversation history.

---

## 1. When to Activate

Activate this skill whenever a task involves:

- Writing or reviewing semantic HTML using `data-ashlar-*` attributes or `<template data-ashlar-template>` fragments.
- Authoring, modifying, or debugging vanilla JS components or Layer 2 coordinators in an Ashlar app or inside the `ln-ashlar` repository.
- Wiring `data-store`, `data-coordinator`, `api-connector`, `couchdb-connector`, `websocket-connector`, `api-queue`, `ajax`, `form`, `validate`, `table`, `list`, or `router`.
- Styling or theming with Ashlar's 4-layer CSS tokens, SCSS mixins, `ashlar-core.css`, `ashlar-theme.css`, `ashlar-landing.css`, `ashlar-relaxed.css`, or `ashlar-tailwind.css`.
- Running Ashlar builds, schema/event/token sync scripts, diagnostics (`debug`, `ashlar-dev.css`), or `ln-ashlar` MCP reviews/generators.

---

## 2. Rule Zero — Mandatory Pre-Flight

**Read the live source before you write. Never invent. Never assume — ask.**

1. **Claim → Grep → Propose:** Before asserting that an attribute, event, method, mixin, CSS token, or component exists, verify it in live source code or schemas — never from memory or prior examples.
2. **Never Invent APIs:** If a `data-ashlar-*` attribute, `ashlar-*:*` event, token, mixin, or global helper is not in the live source or schemas, it does not exist. Report the gap instead of inventing plausible names.
3. **Stop Conditions:** Ask before proceeding when requirements are ambiguous (multiple valid approaches) or novel (zero precedent in the codebase).
4. **Evidence Order (Source Wins Over Docs):** `live source / package exports → generated schemas / event catalogs → automated tests → official docs → prior context`. When docs disagree with live source, follow live source and report the discrepancy.

### Version & Scope Guard

1. Check the installed/repository version in `node_modules/@livenetworks/ashlar/package.json` or `package.json`. References in this package target **v3.3.0**. Each reference file's *Verified against* header names the version that file was last checked against; the v3.3.0 changes are listed in [`./CHANGELOG.md`](./CHANGELOG.md) (Skill 1.3.0).
2. If the target version differs (or cannot be determined), treat concrete API names, attributes, events, file paths, module counts, and build commands as **unverified** until confirmed against that version's source, schemas, or MCP catalog.
3. Classify your work mode before applying rules (details in [`./references/working-modes.md`](./references/working-modes.md)):
   - **Consumer Application Mode:** Uses public package contracts; library-only repo constraints do **not** apply.
   - **Integration / Extension Mode:** Uses public contracts for project-specific components/adapters/coordinators without touching package internals.
   - **Ashlar Library Development Mode:** Changes inside `ln-ashlar` (`components/`, `theme/`, `scripts/`, `docs-mcp/`, `tests/`); library-repository rules apply strictly.

### Inspection Order

**When the `ln-ashlar` MCP server is available:**
1. Read the installed version and pass it as `version` on every tool call.
2. Call `get_component_router` to choose the right component before emitting markup.
3. Call `get_markup` for canonical HTML, `get_attribute` for attribute contracts, `get_events` / `who_handles` for wiring, `get_api` for programmatic JS APIs, and `get_doctrine` / `search_docs` for architecture and styling.
4. Always pass `async: true` to `review_plan` and `review_code`, then poll `get_review_result({ job_id })` to avoid HTTP timeouts.

**When working inside the Ashlar repo (or without MCP):**
1. Inspect `llms.txt`, `DOCTRINE.md`, and `docs-mcp/component-router.md`.
2. Verify contracts in `components/<name>/<name>.schema.json`, `docs-mcp/schemas/ashlar-attributes-schema.json`, and `docs-mcp/schemas/ashlar-events-index.json`.
3. Read live source in `components/<name>/src/*.js`, `components/core/*.js`, and `theme/**/*.scss`.

---

## 3. Architectural Constraints (Scoped by Mode)

Rules below are tagged as **Invariant** (architectural/runtime/public contract), **Library-only** (`ln-ashlar` repo edits only), or **Convention** (established default with documented exceptions in [`./references/core-principles.md`](./references/core-principles.md)).

### A. Core Invariants & Mandatory Ashlar Rules (All Modes — 10 Rules)

1. **DOM-First & Light-DOM Runtime Boundary *(Invariant)*:** HTML is structural truth; zero Virtual DOM or React/Vue/Angular/Svelte component trees inside Ashlar components. In **Consumer/Extension modes**, TypeScript tooling or external domain engines (e.g., audio/canvas engines) may be integrated behind a Project Coordinator — **but never mount `data-ashlar-*` elements inside a Shadow DOM root**, because Ashlar's `document.body` `MutationObserver`s and `ashlar.css` do not pierce Shadow roots.
2. **Three-Layer Separation & Lean Coordinators *(Invariant / Convention)*:**
   - **Layer 1 (Component):** Autonomous DOM/state module; zero sibling imports; never opens modals, shows toasts, or reads external forms.
   - **Layer 2 (Coordinator):** Mediates bubbling events via `setAttribute` or `*:request-*` events. App route/feature coordinators are lean IIFEs (~20–60 lines), never pseudo-classes with `mount()`/`unmount()`.
   - **Layer 3 (Core):** `components/core/` primitives and shared utilities.
3. **Command & Query Separation — CQS *(Invariant)*:** Coordinators never call component prototype mutation methods directly (`el.ashlarModal.open()` is forbidden). Mutate strictly via `setAttribute` or `ashlar-{name}:request-*` events. Direct reads of documented public state properties are allowed.
4. **Three Non-Overlapping State Boundaries *(Invariant)*:**
   - **UI control state** → observable `data-ashlar-*` / `data-{project}-*` DOM attributes (zero drifting JS mirrors; no external state classes).
   - **Application data** → `data-store` (IndexedDB), never serialized into DOM attributes.
   - **Operational mechanics & transient status** → private JS memory (`AbortController`, `_queryGen`, timers, `createBatcher`, connecting/loading flags announced via events).
5. **Zero Manual Instantiation & Leak-Proof Teardown *(Invariant)*:** Components self-mount and self-destroy via `registerComponent` and shared `document.body` `MutationObserver`s — never call `new AshlarX(el)`. Async components maintain `AbortController` and `_queryGen` (`staleDelivery`). `destroy()` aborts requests, clears timers, removes every listener and foreign trace (e.g., `aria-expanded` on `[data-ashlar-*-for]` triggers), preserves authored host attributes, deletes `this.dom[DOM_ATTRIBUTE]`, and **never** emits a `:destroyed` event.
6. **HTML `<template>` & Zero JS Display Text *(Invariant)*:** Build dynamic DOM by cloning `<template data-ashlar-template="...">` and binding via `fill()` / `renderList()` / `compileTokens()`. **Table Row Trap:** `ashlar-table` row templates use `{{ field }}` + `data-ashlar-table-cell-attr`, never `data-ashlar-field`. Translatable text lives in `<ul hidden><li data-ashlar-{component}-dict="key">...</li></ul>` (`buildDict()`) or browser `Intl` (documented exceptions: `confirm` Two-Element Mode and measurement unit symbol fallbacks after dictionary lookup).
7. **Semantic HTML5, Mandatory `<ul>/<li>` UI Grouping & UX Safety *(Invariant / Convention)*:** Use semantic landmarks (`<section>`, `<article>`, `<header>`, `<footer>`, `<aside>`, `<main>`, `<nav>`, `<search>`) where semantics fit; neutral classed wrappers like `<div class="form-element">` are valid when no landmark fits (avoid unclassed bare `<div>` soup). **Repeating sibling UI groups (cards, pills, chips, button groups, tabs, options, accordions) MUST use `<ul>/<li>` or `<ol>/<li>`**, because Ashlar resets structural lists (`list-style: none`) and SCSS/JS selectors target `> li`. Bind clicks only to `<button>` or `<a>`; use `<time datetime>`, `<data value>`, native `<dialog>`, and Popover API; protect public `mailto:`/`tel:` with `data-ashlar-obfuscator`; use `confirm` strictly for single-element low-impact actions and `modal` for bulk or high-impact actions.
8. **Strict Token & Mixin Styling *(Invariant)*:** Zero raw hex colors, zero decorative inline `style="..."` (only dynamic runtime JS geometry such as floating positioning or virtual-scroll spacers writes `el.style.*`), and zero feature/page-prefixed one-off classes (single-instance layout positioning belongs under `#id`). Mixins read primitive tokens (`--color-bg`, `--color-fg`, `--color-border`, `--padding-x`, `--gap`, etc.) only; local `#id` overrides rebind primitives; state is styled via `[data-ashlar-*]` / `[aria-*]` / `[hidden]`. Follow CSS logical properties and the 4 CSSOM selector invariants.
9. **Single Valid Bundle Consumption Route *(Invariant)*:**
   - **ES modules:** Import named helpers from `@livenetworks/ashlar/components/core/index.js` (`../../core` inside the library repo). Do **not** import helpers from the default package entry `dist/ashlar.js` (side-effect-only, no named exports).
   - **Script-tag / IIFE:** Load `dist/ashlar-theme.iife.js` synchronously in `<head>` before CSS and `dist/ashlar.iife.js` with `defer`, reading helpers from `window.Ashlar`.
   - Never load both ESM and `dist/ashlar.iife.js` on the same page. **There is no `window.ashlarCore` global.**
10. **Reuse Before Inventing *(Convention)*:** Check shipped Ashlar modules, `components/core/` helpers, and the MCP catalog before writing custom UI or utility code.

### B. Library-Repository Rules (Only When Modifying `ln-ashlar` — 2 Rules)

11. **Static Scanner Literals & Sync Pipeline *(Library-only)*:** Keep `data-ashlar-*` keys in `ATTRIBUTES` and `ashlar-*:*` event names passed to `dispatch`/`dispatchCancelable`/`addEventListener` as static string literals (never concatenated) so `scripts/sync-schemas.mjs` and `scripts/sync-events.mjs` pass CI. Run required `sync:*`, `generate:llms`, and `npm test` checks before completing library changes.
12. **2-Consumer Lifting, Import Order & Zero Runtime Deps *(Library-only)*:** Lift pure helpers needed by 2+ components into `components/core/`; preserve the 5 load-bearing import-order invariants in `components/index.js`; follow `components/<name>/src/<name>.js` (+ pragmatic `*-model.js`); never add runtime npm dependencies, Shadow DOM, Custom Elements, or `Proxy`/signals to the library runtime.

---

## 4. Reference Map (Progressive Disclosure)

Load only the references relevant to the current task:

| Task / Domain | Read |
| --- | --- |
| Working modes, rule levels, version guard, evidence standard | [`./references/working-modes.md`](./references/working-modes.md) |
| Overall topology, module inventory, exports, import order | [`./references/architecture.md`](./references/architecture.md) |
| Philosophy, DOM-first rules, CQS, verified exceptions | [`./references/core-principles.md`](./references/core-principles.md) |
| Authoring components, Two-Tier `*-model.js`, Two-Host pattern | [`./references/component-development.md`](./references/component-development.md) |
| Boot gate, `MutationObserver`, `withoutLifecycle`, `destroy()` | [`./references/component-lifecycle.md`](./references/component-lifecycle.md) |
| `ATTRIBUTES`, `defineAttrs`, `createBatcher`, loop diagnostics | [`./references/state-and-reactivity.md`](./references/state-and-reactivity.md) |
| Event bus, `effects` vs `extraAttributes`, static scanners | [`./references/events-and-observers.md`](./references/events-and-observers.md) |
| `<template>`, `fill()`, `renderList`, `{{ }}` vs table trap, i18n | [`./references/templates-and-rendering.md`](./references/templates-and-rendering.md) |
| `data-store`, `data-coordinator`, connectors, `api-queue`, `ajax`, `http` | [`./references/data-and-storage.md`](./references/data-and-storage.md) |
| SPA `router`, 3-zone layout, `#hash`, `?query`, `persist` | [`./references/routing.md`](./references/routing.md) |
| 4-layer tokens, SCSS mixins, skins, Tailwind v4, CSSOM rules | [`./references/styling-and-theming.md`](./references/styling-and-theming.md) |
| `form`, `validate`, `repeater`, `translations`, `confirm`, `obfuscator` | [`./references/forms-and-validation.md`](./references/forms-and-validation.md) |
| CSP, XSS boundaries, Web Crypto, WCAG 2.2 AA & ARIA | [`./references/security-and-accessibility.md`](./references/security-and-accessibility.md) |
| `debug`, `verifyDOM`, `ashlar-dev.css`, unit/visual tests, playbooks | [`./references/testing-and-debugging.md`](./references/testing-and-debugging.md) |
| Benchmarks, `VIRTUAL_THRESHOLD`, windowing, CSSOM cost | [`./references/performance.md`](./references/performance.md) |
| Concrete ❌/✅ architectural mistakes to avoid | [`./references/anti-patterns.md`](./references/anti-patterns.md) |
| `ln-ashlar` MCP tools, sync scripts, `docs-mcp` vs `docs-guide` | [`./references/mcp-and-tooling.md`](./references/mcp-and-tooling.md) |
| End-to-end 6-phase app, extension & library runbooks | [`./references/implementation-workflow.md`](./references/implementation-workflow.md) |

Additional skill package metadata: [`./README.md`](./README.md) (installation & file inventory), [`./CHANGELOG.md`](./CHANGELOG.md) (skill version history), [`./VERIFICATION-REPORT.md`](./VERIFICATION-REPORT.md) (reported v3.2.2 audit findings, provenance, discrepancies, historical decisions), [`./MISSING-DOCUMENTATION.md`](./MISSING-DOCUMENTATION.md) (upstream doc gaps).

---

## 5. Controlled Implementation Workflow

Follow this 6-phase sequence (expanded runbooks in [`./references/implementation-workflow.md`](./references/implementation-workflow.md)):

1. **Classify & Inspect:** Determine Consumer Application, Integration / Extension, or Ashlar Library Development Mode; verify the installed version; query MCP / live source / schemas first; resolve ambiguities before editing.
2. **Pre-Flight Design:** Verify HTML semantics (`<ul>/<li>` UI groups, landmarks/structural wrappers), state tier, CQS boundary, existing component reuse, and styling tokens. Run `review_plan({ async: true })` when MCP review is available.
3. **Implement Minimally:** Apply the smallest standards-compliant change using established Ashlar primitives. Never edit unrelated public APIs.
4. **Synchronize & Build (Library Repo):** Run `npm run sync:schemas`, `npm run sync:events`, `npm run sync:css-tokens`, `npm run generate:llms`, and `npm run build` as appropriate (or `npm run build:dist`).
5. **Verify:** Run `npm test` (checks doc links, schemas, events, CSS tokens, changelog, `llms.txt`, and unit tests under `tests/*.test.js`). Avoid running heavy backend suites for frontend-only changes.
6. **Audit:** Confirm `git status` / diff stays strictly in scope, check for zero stale warnings (`verifyDOM` in dev mode), and run `review_code({ async: true })` when available.
