# Ashlar 3.0.0 — Engineering Remediation: index

Source: the engineering review "Ashlar 3.0.0 — Engineering Review & Remediation" (2026-12-15).
Baseline: `0662cbfd` (`package.json` version `3.0.0`).

The work is split into **9 phases**. Run each phase in a **fresh chat** so the context stays small.
Each phase file is self-contained: it lists the verified context, the steps, the tests and the done criteria.

> [!IMPORTANT]
> A phase starts by re-reading **only** its own file, this index and [REPORT.md](./REPORT.md).
> A phase ends by filling in its entries in `REPORT.md` and ticking its box below. Nothing is "done" without test evidence.

## Phases

| # | File | Review items | Size | Depends on |
|---|---|---|---|---|
| 1 | [01-p0-data-store-connection.md](./01-p0-data-store-connection.md) | P0.1 | S | — |
| 2 | [02-p0-uuid-and-lifecycle-disposers.md](./02-p0-uuid-and-lifecycle-disposers.md) | P0.3, P0.4 | M | — |
| 3 | [03-p0-html-trust-boundary.md](./03-p0-html-trust-boundary.md) | P0.2 (+ P0 gate) | L | 1, 2 |
| 4 | [04-p1-console-warn-and-attr-observer.md](./04-p1-console-warn-and-attr-observer.md) | P1.2, P1.1 | M–L | 3 |
| 5 | [05-p1-data-store-namespace-and-crypto-formats.md](./05-p1-data-store-namespace-and-crypto-formats.md) | P1.3, P1.4 | M | 1, 4 (uses the `warn()` helper) |
| 6 | [06-p1-security-coverage.md](./06-p1-security-coverage.md) | P1.7 | M | 3 |
| 7 | [07-p1-cross-browser.md](./07-p1-cross-browser.md) | P1.6 (P2 compatibility review) | M | 6 |
| 8 | [08-p1-ai-discoverability.md](./08-p1-ai-discoverability.md) | P1.5 (re-scoped to AI discoverability) | M | 4, 5, 6 |
| 9 | [09-p2-evaluation-and-final-report.md](./09-p2-evaluation-and-final-report.md) | P2.1–P2.5, final report | M | all |

Progress:

- [x] Phase 1 — Data Store connection caching (P0.1)
- [x] Phase 2 — UUID fallback + lifecycle disposers (P0.3, P0.4)
- [x] Phase 3 — HTML trust boundary: editor + include (P0.2) + P0 regression gate
- [x] Phase 4 — `console.warn` interception + attribute observer filter (P1.2, P1.1)
- [x] Phase 5 — Data Store DB namespace + crypto formats (P1.3, P1.4)
- [x] Phase 6 — Security regression coverage (P1.7)
- [x] Phase 7 — Cross-browser compatibility review (P2)
- [x] Phase 8 — AI Discoverability & Contract Consistency (P1.5)
- [x] Phase 9 — P2 evaluation + consolidated final report

## Pre-verification (done while writing these plans)

Each finding was read against the source at baseline. Phases must still re-verify before editing.

| Item | Preliminary status | Evidence |
|---|---|---|
| P0.1 | **Confirmed** | `components/data-store/src/data-store.js:180-184` — `_getDb()` sets `_dbReady = null` whenever `_db` is not yet set, so a second caller during the pending open starts a second `indexedDB.open()` (and possibly a second upgrade). `probe.onerror` (`:75-78`) resolves `null` without clearing `_dbReady`. No `db.onclose` handler. |
| P0.2 editor | **Confirmed** | `components/editor/src/editor.js` — raw `innerHTML` at `:101` (initial textarea value), `:197` (textarea `input`), `:223` (`ashlar-editor:set-content`), `:238` (form reset), `:360` (`setHTML()`). Only paste (`:484`) is sanitized. `_sanitizeHTML()` (`:493`) parses into a **live-document `<div>`**, which loads `<img src onerror>` before sanitizing — must be verified in a browser. |
| P0.2 include | **Partially confirmed** (trust question) | `components/include/src/include.js:58-61` — fetched HTML goes into `template.content` (inert). Event-handler attributes become live once the content is cloned into the document. The URL is developer-authored → treat as trusted application template; document it. |
| P0.3 | **Confirmed** | `components/core/crypto.js:276-280` — `Math.random()` fallback. Real-world path: `crypto.randomUUID` is missing in non-secure contexts (plain HTTP on LAN), while `crypto.getRandomValues` is available there. Callers: `api-queue.js:39`, `queue-storage.js:183`, `data-coordinator.js:124-242`. |
| P0.4 | **Confirmed** | `components/core/lifecycle.js:392-410` — `observeAttributes()` / `observeLifecycle()` push into shared registries and return `undefined`. Callers: `debug/src/gate.js:93`, `icon.js:150,157`, `link.js:154,176`, `persist.js:64`, `progress.js:72`, `ui-coordinator.js:124`. |
| P1.1 | **Confirmed, fix feasibility doubtful** | `lifecycle.js:221-225`. `attributeFilter` cannot express the `data-ashlar-*` prefix used by `reactiveWildcard`, the debug sink and dev validation (`:152-185`). A fast bailout already exists (`:160`). Benchmark decides. |
| P1.2 | **Confirmed** | `components/core/events.js:42-67` patches `console.warn` globally (guarded by `window.Ashlar._warnBound`, bundled into every standalone `components/<name>/<name>.js`). 49 `console.warn(` call sites in `components/*/src` + `core`. |
| P1.3 | **Confirmed** | `data-store.js:32` `const DB_NAME = 'ashlar_data_store'`. No global config pattern exists in core (`window.Ashlar.config` / `<meta>` not used). |
| P1.4 | **Confirmed (documentation + decision)** | `crypto.js:72-116` `deriveCryptoKey()` defaults to PBKDF2 (100 000 iterations, `DEFAULT_SALT`); `setCryptoKey()` (`:127-142`) defaults to unsalted SHA-256. The envelope `{v:1, alg, iv, data}` does **not** record the KDF. |
| P1.5 | **Re-scoped to AI** | TypeScript `.d.ts` dropped; replaced by AI discoverability, `llms.txt` / schema / `core.md` sync, and entry-doc consistency. |
| P1.6 | **Confirmed** | `tests/headless/_harness.mjs:6-33` launches a Chromium-family executable via `puppeteer-core`. No Firefox/WebKit. |
| P1.7 | **Partially confirmed** | Crypto has tests (`tests/core-crypto.test.js`). No editor/include security tests (`tests/headless/editor.mjs`, `include.mjs`). Other `innerHTML` sinks: `ajax`, `date`, `icon`, `list`, `table`, `upload` (inventory only). |

## Global rules for every phase

1. Inspect before modifying. If the finding no longer holds, record **Not reproducible / Already resolved** in `REPORT.md` and stop that item.
2. Preserve public APIs. Returning a value where `undefined` was returned is compatible; changing defaults or formats is not.
3. No new dependencies unless the phase file says the user must approve one first.
4. Follow `AGENTS.md` doctrines (CQS, attribute contracts, zero display text in JS, no speculative code, 2-consumer lifting rule).
5. **Never hand-edit generated files:** `components/<name>/<name>.js` bundles and `dist/` are rebuilt with `npm run build:dist`.
6. If attributes or events change: `npm run sync:schemas` / `npm run sync:events`.
7. Version bumps, `releases/`, changelog entries, commits and npm publish are **out of scope** (the user does them).
8. No browser subagent. Headless tests (`node tests/headless/<suite>.mjs`) need a local Chrome and the site served at `http://localhost/ln-ashlar/` (Laragon). If unavailable, record the suite as *pending* with the reason — do not claim it passed.
9. Do not touch anything in the "Explicitly excluded" list of the review (token governance, CSS/JS sync, visual regression, benchmark infra, `renderList()`, debug validation, schemas, reactive/coordinator architecture).
10. Docs: component behaviour changes update `components/<name>/README.md` and `docs-mcp/components/<name>.md` (7-section structure). Human docs (`docs-guide/`) only in Phase 9 if needed, following `docs-guide/_AUTHORING.md`.

## Test commands

| Purpose | Command |
|---|---|
| Unit tests (Node, fake-indexeddb) | `node --test tests/<file>.test.js` |
| Full unit + sync checks | `npm test` |
| One headless suite | `node tests/headless/<suite>.mjs` |
| All headless suites | `npm run test:headless` |
| Benchmarks (existing infra) | `npm run test:perf`, `npm run test:perf:compare` |
| Build | `npm run build:dist` |
