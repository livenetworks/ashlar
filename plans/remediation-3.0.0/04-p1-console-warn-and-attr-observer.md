# Phase 4 — P1.2 `console.warn` interception + P1.1 attribute-observer filtering

Two independent parts. If the context gets large, do Part A in one chat and Part B in a second chat.

---

## Part A — P1.2 global `console.warn` interception

### A1. Verified context

```js
// components/core/events.js:42-67  (module top level)
if (typeof window !== 'undefined') {
    window.Ashlar = window.Ashlar || {};
    if (!window.Ashlar._warnBound) {
        window.Ashlar._warnBound = true;
        const originalWarn = console.warn;
        console.warn = function (...args) {
            const isLibraryWarning = typeof args[0] === 'string' &&
                (args[0].startsWith('[ashlar-') || args[0].startsWith('[Ashlar'));
            if (isLibraryWarning) { /* find first Element arg → if (!isDevMode(el)) return; */ }
            originalWarn.apply(console, args);
        };
    }
}
```

- `events.js` is bundled into **every** standalone `components/<name>/<name>.js`; the `_warnBound` flag makes the first loaded copy win.
- `events.js:71-74` comment relies on this block having initialised `window.Ashlar` (`setDebugSink` hot path). Keep that guarantee when removing the patch.

Problems to confirm and document:

1. Ashlar mutates a global it does not own: every host/library warning passes through Ashlar's wrapper (DevTools source attribution points at `events.js` for all warnings).
2. Order-dependent: a host or test that replaces `console.warn` after Ashlar loads disables Ashlar's production suppression; one that replaced it before gets wrapped.
3. Any host message that happens to start with `[Ashlar` is suppressed in production.

### A2. Correction

1. Add an exported helper in `components/core/events.js` next to `isDevMode`:
   ```js
   /** Library warning: printed only in dev mode. Same contract as the old interceptor. */
   export function warn(message, ...rest) {
       let el = null;
       for (let i = 0; i < rest.length; i++) { if (rest[i] && rest[i].nodeType === 1) { el = rest[i]; break; } }
       if (!isDevMode(el)) return;
       console.warn(message, ...rest);
   }
   ```
   Check `components/core/index.js` export list and `window.Ashlar` globals conventions before naming (e.g. `warn` vs. `devWarn`; pick what fits existing names, avoid clashing with `warnDuplicateKeys` in `template.js:253`).
2. Migrate the 49 call sites that pass an `[ashlar-…]`/`[Ashlar…]` prefixed string (counts at baseline):
   `router 7, data-store 6, slug 4, key 3, table 3, tabs 3, core/attrs 2, core/template 2, couchdb-connector 2, toast 2, upload 2, ajax, api-queue, autosave, data-coordinator, debug-verifier, editor, icon, persist, picklist, repeater, websocket-connector, core/dom, core/loop-watch (1 each)`.
   - Mechanical replacement only; keep message text identical.
   - Warnings that are **not** prefixed keep `console.warn` (they were never suppressed).
   - `debug-verifier.js`: check whether it intentionally prints regardless of mode — preserve its current effective behaviour.
   - Do not migrate `console.error` (never suppressed).
3. Remove the global patch. Keep the `window.Ashlar = window.Ashlar || {}` initialisation at module load (needed by `setDebugSink`), and keep setting `_warnBound`? → No: delete it, but grep for readers of `_warnBound` first (`debug` component, tests).
4. Mixed bundles: an older standalone bundle (pre-change) loaded alongside new ones would still patch `console.warn`. Note in REPORT; nothing to do.
5. Rebuild bundles: `npm run build:dist`.

### A3. Tests — new `tests/core-warn.test.js` (or extend `tests/debug.test.js` if it already tests the interceptor — check first)

| Test | Assertion |
|---|---|
| No global patch | Importing `components/core/index.js` leaves `console.warn` identical (`===`) to the original. |
| Host warnings | `console.warn('[Ashlar-like host] x')` and `console.warn('plain')` always print, debug on or off. |
| Ashlar warning, debug off | `warn('[ashlar-x] msg')` prints nothing. |
| Ashlar warning, debug on (`window.Ashlar.debug = true`) | prints once with identical args. |
| Element-scoped dev mode | `warn('[ashlar-x]', el)` with `el.closest('[data-ashlar-debug]')` → prints (mirror `isDevMode(el)` semantics, see `events.js:18-40`). |
| Host replaces `console.warn` later | Ashlar warnings still honour debug state (helper reads `console.warn` at call time). |
| Grep guard | Test or script asserting no `console.warn = ` assignment remains in `components/**/src` and `components/core`. |

Multiple Ashlar instances: covered by "no global patch" — document in REPORT.

### A4. Docs

`components/core/README.md` (warnings section) and `components/debug/README.md` if it describes the interceptor: library warnings are dev-mode only; Ashlar no longer touches `console.warn`.

---

## Part B — P1.1 attribute observer `attributeFilter`

### B1. Verified context

```js
// components/core/lifecycle.js:221-225
observer.observe(document.body, { attributes: true, subtree: true, attributeOldValue: true });
```

Routing in `_handleAttrMutation` (`:150-203`) needs:

- exact names: `registry.byAttr` keys, `registry.byReactive` keys, `registry.byDeclaredAttr` keys;
- **any** `data-ashlar-*` name: `reactiveWildcard` entries (`:185`), debug sink (`:179`), and dev-mode validation.

`attributeFilter` takes exact names only. There is no prefix filter. Therefore:

- When `reactiveWildcard.length > 0` or debug is active, a filter would drop required records → must observe unfiltered.
- Otherwise a filter = union of the three key sets would be correct, but every new registration (lazy component bundles, `observeAttributes`, Phase 2 disposers) requires `takeRecords()` → process → `disconnect()` → `observe()` with the new list. Records generated between the take and the re-observe are safe (same task), but the mechanism adds complexity.
- The fast bailout at `:160` already returns before any DOM read for non-Ashlar attributes. The remaining cost is the browser allocating `MutationRecord`s for `class`/`style`/`aria-*` churn plus the callback loop.

### B2. Method — measure first (existing infra only)

1. Read `tests/headless/perf-harness.mjs`, `perf-benchmarks.mjs`, `perf-run.mjs` to see how scenarios are added. Do not create a new benchmark system.
2. Add one scenario: a page with the full bundle and ~2 000 elements; toggle `class`, `style`, `aria-expanded` on 1 000 elements × 50 frames (host-app churn), plus a control run with only `data-ashlar-*` changes. Measure total scripting time / long tasks with and without the filter (implement the filtered variant behind a temporary local switch for the measurement only).
3. Record baseline numbers in REPORT (`npm run test:perf` / `test:perf:compare` output).

### B3. Decision rule

- If the filtered variant saves **< 10 %** of scripting time in the churn scenario, or cannot be made correct when wildcard/debug entries exist → **Deferred, justified**, remove the experiment, keep the measurement in REPORT.
- If the gain is meaningful: implement
  - filter = union of exact-name keys; unfiltered whenever `reactiveWildcard.length` or debug sink/dev mode is active;
  - re-observe on registry change via a single private `_refreshAttrFilter()` (take records → handle them → disconnect → observe), batched with `queueMicrotask` so a burst of registrations re-observes once;
  - tests in `tests/core-attrs.test.js` style (`_attr-observer-env.js` fake observer must capture `options.attributeFilter`): late registration is observed; wildcard forces unfiltered; disposer shrinks the filter; no record lost across a refresh.

### B4. Done criteria (Phase 4)

- [ ] Part A: no global `console.warn` mutation; 49 sites migrated; tests pass; bundles rebuilt.
- [ ] Part B: benchmark numbers recorded; decision taken by the rule; implementation + tests only if justified.
- [ ] `npm test` and `npm run test:headless` (or the subset `debug diagnostics router table tabs slug toast upload load-order`) — exact results in REPORT.md "Phase 4".
