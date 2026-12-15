# Phase 7 — P1.6 cross-browser test coverage

**Goal:** run the most important headless suites on more than Chromium, reusing the existing `puppeteer-core` harness. Report honestly what is and is not covered.

## 1. Verified context

- `tests/headless/_harness.mjs:6-33`: `BROWSER_CANDIDATES` (Chromium-family paths) → `puppeteer.launch({ executablePath, ... })`. Also check `_dual_harness.mjs` and `perf-harness.mjs` for their own launch code.
- `tests/headless/run-all.mjs` runs every non-underscore `.mjs` sequentially as a child process.
- Sites are served from `http://localhost/ln-ashlar/` (Laragon).
- `puppeteer-core ^25` supports **Firefox** over WebDriver BiDi (`browser: 'firefox'` + a local Firefox executable). It does **not** support WebKit/Safari.

## 2. Steps

1. **Inventory**: list each suite's browser-specific APIs (`page.evaluateHandle`, CDP sessions `page.target().createCDPSession()`, `page.coverage`, `page.tracing`, `emulateCPUThrottling`, request interception). CDP-only features do not work in Firefox/BiDi — those suites stay Chromium-only.
2. **Harness switch** (minimal change in `_harness.mjs`):
   - `ASHLAR_BROWSER=chrome|firefox` env var (default `chrome`, unchanged behaviour).
   - Firefox candidates: `C:\Program Files\Mozilla Firefox\firefox.exe` (+ `FIREFOX_PATH` override).
   - `puppeteer.launch({ browser: 'firefox', executablePath, headless: true })`.
   - If the executable is missing → exit with a clear "browser not installed" message and a distinct exit code; `run-all` reports it as *skipped*, not passed.
3. **Priority set** (run on Firefox first; extend only if green):
   `load-order, toggle, modal, tabs, accordion, forms, validate, editor, editor-security, include, data-store-seed, store, router, render-list, list, table, toast, popover, dropdown`.
   These cover lifecycle, attributes, events, reactivity, rendering and the Phase 3 security boundary.
4. **Runner**: `node tests/headless/run-all.mjs --browser=firefox [names]` or `ASHLAR_BROWSER=firefox npm run test:headless`. Add an npm script only if consistent with existing scripts (e.g. `test:headless:firefox`).
5. **Failures**: classify each Firefox failure as (a) test relies on Chromium-only API → mark suite Chromium-only in a list inside the harness, (b) real Ashlar cross-browser bug → record in REPORT; fix only if small and clearly a defect, otherwise open a follow-up item. Do not weaken assertions to make Firefox pass.

## 3. WebKit — decision for the user

WebKit needs Playwright (`playwright-core` + WebKit build) — a **new dev dependency**. Present the options in REPORT and ask; do not install without approval:

- A: accept the limitation; document "Safari/WebKit not covered by automated tests".
- B: add `playwright-core` as a dev dependency and a thin adapter for the priority set only.

## 4. Documentation

`tests/headless/README.md`: supported browsers, how to run Firefox, Chromium-only suites list and why, WebKit status. Do not claim cross-browser support beyond what ran.

## 5. Done criteria

- [ ] Chromium results unchanged (`npm run test:headless`).
- [ ] Firefox run of the priority set — exact pass/fail/skip per suite in REPORT.md "Phase 7".
- [ ] Chromium-only suites listed with reasons; WebKit decision recorded.
