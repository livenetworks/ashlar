# Phase 6 — P1.7 security regression coverage

**Goal:** a complete, deduplicated picture of security-relevant tests after Phases 1–5, and tests for any confirmed boundary still uncovered. Mostly audit + gap filling, not new mechanisms.

## 1. Inventory existing coverage first

Produce a table in REPORT.md (Phase 6) — one row per boundary:

| Boundary | Existing tests (file:line) | Added in phase | Gap? |
|---|---|---|---|
| Editor sanitization (6 entry points, URL schemes, event attrs) | `tests/headless/editor-security.mjs` | 3 | |
| Include trust contract | `tests/headless/include.mjs` | 3 | |
| UUID secure fallback | `tests/core-crypto.test.js` | 2 | |
| Crypto envelope / KDF / fail-closed | `tests/core-crypto.test.js` (`:178-211` existed at baseline) | 5 | |
| Data integrity (P0 suite) | `tests/p0-data-integrity.test.js` | baseline | |
| Obfuscator (anti-harvesting) | `tests/obfuscator.test.js`, `tests/headless/obfuscator.mjs` | baseline | |
| External links `rel` | `tests/headless/external-links.mjs` | baseline | |
| Lifecycle disposal (no ghost callbacks) | `tests/core-lifecycle-dispose.test.js` | 2 | |
| Data-coordinator payload handling | `tests/data-coordinator.test.js:48-60` | baseline | check what it covers |

Use `Select-String` over `tests/` for `javascript:`, `onerror`, `<script`, `sanitiz`, `getRandomValues`, `rel=` to find coverage. Do not duplicate a case that already exists.

## 2. `innerHTML` sink inventory (classification only)

Baseline sinks outside the editor/include:

| File | Count | Expected source | Classify as |
|---|---|---|---|
| `components/ajax/src/ajax.js` | 1 | same-origin server HTML response | trusted server output (document) |
| `components/date/src/date.js` | 1 | ? | read and classify |
| `components/icon/src/icon.js` | 1 | SVG sprite / icon markup | trusted asset |
| `components/list/src/list.js` | 1 | record HTML from server / template | trusted server output? |
| `components/table/src/table.js` | 1 | ? | read and classify |
| `components/upload/src/upload.js` | 1 | ? (file names are user-controlled!) | read carefully |

For each: read the line, decide **trusted template / trusted server output / user-controlled**. Only a sink that writes **user-controlled strings** (e.g. an uploaded file name, a record field) without escaping is a confirmed defect → fix minimally (prefer `textContent` / `fill()` / `cloneTemplate()`, which are the Ashlar conventions) with a regression test. Everything else: record the classification and the docs note.

Re-run the grep to catch sinks added after baseline:
`Select-String -Path components/*/src/*.js,components/core/*.js -Pattern '\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=|document\.write'`

## 3. Gap tests to add (only if the inventory shows a gap)

- Unsafe URL schemes in any component that writes `href`/`src` from data (check `link`, `router`, `fill` URL bindings) — `javascript:` must not be produced from record data.
- Event-handler attributes from data: `fill()` / template bindings must not set `on*` attributes from record values (check `components/core/template.js` / `fill`).
- Keep everything deterministic: no network, fixed seeds, no timing-dependent assertions without explicit waits.

## 4. CSP note (documentation only)

Review whether Ashlar needs `unsafe-inline` / `unsafe-eval`: grep for `new Function`, `eval(`, inline `style=` writes vs. `style.setProperty`. Record findings in REPORT and, if useful, a short "CSP compatibility" paragraph in `components/core/README.md`. No runtime subsystem.

## 5. Done criteria

- [ ] Coverage matrix and sink classification in REPORT.md "Phase 6".
- [ ] Confirmed gaps fixed + tested; unconfirmed items documented, not changed.
- [ ] `npm test` + relevant headless suites — exact results.
