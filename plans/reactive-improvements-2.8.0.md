# Ashlar 2.8.0: reactive improvements, engineering report

This report is written phase by phase. Each phase records what changed, what was tested and with what result.

## 1. Baseline

Captured on 2026-12-11 and 2026-12-13, before any source change.

### 1.1 Repository

| | |
| --- | --- |
| Branch | `main` |
| HEAD | `f402bb32` (no later commits) |
| Version | 2.8.0 (`package.json`) |
| Tracked changes | none |
| Untracked | `benchmarks/`, `demo/reactive-showcase/`, `plans/reactive-audit-2.8.0.md`, `tests/headless/reactive-showcase.mjs` (the audit's own work) |

The source is the source the audit describes. Audit line numbers for BUG-1 are off by one or two lines (446, 614, 639 instead of 448, 616, 640).

### 1.2 Node test suite

`npm test` (doc links, the four `sync:*:check` scripts, `node --test "tests/*.test.js"`): **276 tests, 276 pass**, no known failures.

### 1.3 Headless tests

The harness loads pages from `http://localhost/ln-ashlar/` and `http://ln-ashlar.test/`. Apache was not running, so the baseline used a read-only static server on the loopback address that maps both hosts to the repository (the `ln-ashlar.test` document root is taken from Laragon's own vhost file). It has no PHP and does not emulate the rewrite rules in `demo/spa/.htaccess` and `demo/docuflow/.htaccess`.

76 tests were run. Left out: `perf-*` (they write `perf-history.json`), `dual-run`, `visual-run`, `tailwind-visual`.

**51 pass**, including every test that covers the reactive work: `reactive-showcase` (all 52 checks equal the recorded expectations), `store`, `store-usecase`, `coordinator`, `write-workflow`, `api-queue`, `table-seed`, `table-filter`, `tables`, `toast`, `upload`, `modal`, `search`, `persist`, `corporate`.

Not passing before any change:

| Test | Cause | First failing assertion |
| --- | --- | --- |
| docuflow, spa | environment: `api/*` needs PHP and a rewrite | `reset failed: HTTP 404` |
| landing | environment: `docs-mcp/` has no index file, only an Apache listing answers | `all 22 URLs answer 200` |
| layout | flaky | passed on retry |
| demo-index | real | document title matches source |
| editor | real | Load record sets the title input |
| filter | real | test expects 8 `[data-ln-filter]`, page has 9 |
| forms | real | Gate focuses the first invalid field in document order |
| include | real | Two include templates exist in #documents-table |
| index | real | `#demo-basic` does not exist in `demo/admin/index.html` |
| kbd | real | Clear Log resets the status text |
| **list** | real | list is narrowed (then a 150 s timeout) |
| localization | real | Quantity (min 0): typing -5 is clamped |
| page-header | real | test expects 4 `.ph-wrap`, page has 5 |
| repeater | real | newly added repeater row auto-receives active en input |
| router | real | detail heading shows the unfilled `{{id}}` |
| scoped-theme | real | nested light island snaps back to the root `--color-bg` |
| slug | real | Slug stays empty: no reset handler re-arms pristine |
| stepper | real | upcoming label is muted |
| **table** | real | `localStorage "ln:demo-table:data-ln-search"` holds "usb" |
| **table-window** | real | total label = 10000 (then a 150 s timeout) |
| time | real | text overwritten by hand |
| tooltip | real | prose text wraps onto multiple lines |
| validate | real | email "abc": un-hidden errors differ |
| websocket-connector | real, possibly the test's own `fetch` stub | POST url is doubled |
| popover | unclear | Initial state: wait exceeded 10 s |

Every real failure gave the same first assertion in three runs. `list`, `table` and `table-window` cover code that Phase A changes, so after each phase they are compared assertion by assertion with this baseline, not only by pass or fail.

### 1.4 Benchmarks

`benchmarks/reactivity/`: `npm run parity` and `npm run bench` complete, 5 of 5 rounds. Intel i5-1250P, 32 GB, Windows 11, Node 22.21.1, Chrome 158.0.8127.108, Vue 3.5.47, Svelte 5.60.2. Target `ashlar` loads the full IIFE bundle `dist/ashlar.iife.js`, target `ashlar-core` loads `components/ln-core/index.js` from source. The audit's own result files were kept unchanged; the baseline rerun is stored outside the repository and its medians are below.

Script time in ms, median:

| List scenario | Rows | ashlar | ashlar-core | Vue | Svelte |
| --- | --- | --- | --- | --- | --- |
| Change one row | 1,000 | 41.8 | 13.5 | 1.90 | 0.21 |
| Change one row | 10,000 | 446.2 | 155.8 | 22.4 | 1.08 |
| Swap two rows | 1,000 | 42.4 | 15.3 | 2.14 | 2.93 |
| Append 100 rows | 1,000 | 44.4 | 15.0 | 2.72 | 4.40 |
| Replace all, one differs | 10,000 | 431.5 | 140.4 | 37.3 | 342.9 |
| Create all | 10,000 | 308.7 | 102.5 | 54.3 | 1,225.5 |

| Other scenario, script ms | ashlar | ashlar-core | Vue | Svelte |
| --- | --- | --- | --- | --- |
| One of 1,000 cells changes | 9.70 | 5.42 | 1.57 | 0.31 |
| Mount 1,000 components | 48.3 | 14.2 | 8.45 | 11.2 |
| Unmount 1,000 components | 34.4 | 6.86 | 5.59 | 4.78 |

These are script times. The audit's headline figures (for example 824 ms) are total times including style and layout, so the two are not comparable.

### 1.5 Audit findings checked against the source

| Finding | Status at f402bb32 |
| --- | --- |
| BUG-1 seeded store stale after writes | confirmed. Also found: a write made at start-up races the background seeding and can be wiped; seeding errors are swallowed. |
| BUG-2, BUG-4, BUG-5 `renderList` | confirmed (`template.js:152–183`) |
| BUG-3 `ln-list`/`ln-table` rebuild rows | confirmed. Also found: the `ln-table` row pool (more than 200 rows) keeps the previous record's `data-ln-table-cell-attr` value when the new value is null. |
| BUG-6 windowed `ln-list` dispatches after `destroy()` | confirmed by reading; `ln-table` has a similar start-up timer |
| BUG-7 template cache | confirmed; the cache is a plain object, so a template named `constructor` also fails |
| LIM-1, LIM-2 `fill` | confirmed |
| LIM-3 store events not batched | confirmed. A microtask batcher alone cannot fix it: the writes complete in separate IndexedDB tasks. |
| LIM-5 endless loops | confirmed by reading `reactive.js` and `lifecycle.js` |
| DOC-1 to DOC-4 | to be checked in Phase B |

No finding was already fixed.

## 2. Phase A: core fixes

### A1. Seeded store reads current data (BUG-1)

**Change.** `components/ln-data-store/src/ln-data-store.js` (818 → 825 lines), README.

- The seed answers reads only until it has been written to IndexedDB. Then it is dropped, and all four reads (`getAll`, `count`, `getById`, `aggregate`) go to IndexedDB. Until then all four read the seed through one shared source, so they agree.
- Every write path (request events, `applySync`, `applyQuery`, `fullReload`, `clearAll`) waits for the seed to be stored. A write made at start-up can no longer run before or under the seeding.
- If the seed cannot be stored, reads keep answering from it and writes are refused through the existing `ln-data-store:mutation-error` and sync-error channels instead of reporting a false success. A page fetched from the server (`applyQuery`) is still returned.
- `ready` still resolves at once for a seeded store, so the first paint does not wait for IndexedDB.
- No new attribute, event or option.

**Tests.** New `tests/headless/data-store-seed.mjs` (50 checks: seeded and unseeded CRUD, write right after construction, empty and malformed seed, IndexedDB refusing, `fullReload`, `clearAll`, string and number keys) with the shared fixture `tests/headless/_store_fixture.mjs`. Passing: `data-store-seed`, `table-seed`, `coordinator`, `write-workflow`; node tests `p0-data-integrity`, `ln-data-store`, `ln-data-coordinator` (35). Showcase check G7 changed from `missing` to `supported`; the line of `tests/headless/reactive-showcase.mjs` that asserted the defect (store and list disagree) now waits for them to agree.

**Cost.** 10,000 seeded records (`demo/admin/table-seed.html`), after the seed is stored: search 177–196 ms before, 171 ms after; sort 109–131 ms before, 116 ms after. Reading from IndexedDB instead of memory did not show up as a cost.

### A2 and A7. `renderList`, `fill`, template cache (BUG-2, BUG-4, BUG-5, BUG-7, LIM-1, LIM-2)

**Change.** `components/ln-core/template.js` (206 → 274 lines), new `components/ln-core/reorder.js`, `index.js` exports `reorderChildren`. READMEs of `ln-core` and `ln-fill`, `docs/architecture/data-flow.md`. Public signatures unchanged.

`renderList`:
- Rows are found by key through a `Map`. Keys such as `constructor`, `__proto__`, `""` and numbers work.
- A row whose key stays is reused: same element, listeners, component instances, typed text.
- Order is fixed with the fewest moves (`reorderChildren`: longest increasing subsequence; swapping two of 1,000 rows moves 2, moving the first row to the end moves 1). Where the browser has `Element.moveBefore` (Chrome 133+), a moved row also keeps focus and selection; elsewhere `insertBefore` is used.
- Duplicate keys: the n-th item with a key takes the n-th existing row with that key, so every item is rendered, in order, also in production. In development (`hasActiveDebug()`) one `console.warn` names the template, the container and the repeated keys.
- Nothing in the container changes until every item has been processed, so a throwing `keyFn` or `fillFn` leaves the list as it was.
- Children that are not rows are removed, as before.

`fill`:
- Writes only values that differ (`data-ln-field`, `data-ln-attr`; `data-ln-show` and `data-ln-class` already did through `classList.toggle`).
- `null` clears: empty text for a field, `removeAttribute` for an attribute binding. `undefined` and a missing property write nothing. `''` writes the empty string. (Owner decision 1; applied to attribute bindings too, otherwise a reused row keeps the previous record's link or image. Every `data-ln-attr` use in the repository was checked: none loses a template default through a reachable `null`.)
- An outer `fill` does not write into a nested `[data-ln-fillable]` (which gets its own `ln-fill`) nor into rows stamped by `renderList` (`[data-ln-render-key]`). Other components between the root and a field do not stop it. No new markup.
- `fillTemplate` prints nothing for `null`, as `fill` and the list and table rows do (it printed the text `null` before).

Template cache: a `Map` of `WeakRef`s. A cached template is used only while it is connected and still carries its name; otherwise it is looked up again. A replaced template is picked up and an old one is not kept alive. Requires `WeakRef` (Chrome 84, Firefox 79, Safari 14.1).

**Tests.** New `tests/headless/render-list.mjs` (85 checks, including `fillTemplate` with `null`, `undefined` and `0`, and duplicate keys on a page with no debug host: four rows, same elements reused, no warning) and node test `tests/ln-core-reorder.test.js`; `ln-core-helpers` passes. Showcase checks changed: B1 → `supported` (1 write for 1 change), F1 stays `partial` with 0 rows detached instead of 50, F6, F7, F8 → `supported`. B3 stays `missing` on purpose: the check removes a property, which is `undefined`, and `undefined` does not write. No regression in `toast`, `upload`, `modal`; `repeater`, `list`, `forms`, `spa` fail exactly as at baseline (same first assertion, same counts).

**Measured** (10,000 rows, full bundle, Chrome 158, total ms in the page): first render 166.7, render with nothing changed 40.5, one label changed 30.5, two rows swapped 31.7. The audit measured 750 ms for one changed label.

### A4. One delivery per block of store writes (LIM-3)

**Why the existing batcher could not do it.** The store runs writes one after another on its mutation chain, and each write completes in its own IndexedDB tasks. Ten creates issued in one block therefore produce ten events in ten different tasks. Coalescing within a microtask would still deliver ten times.

**Change.** `components/ln-data-coordinator/src/ln-data-coordinator.js`, `components/ln-data-store/src/ln-data-store.js`, both READMEs.

- The store has a read-only `settled` getter: a promise that resolves when every write queued so far has been answered (`created`, `updated`, `deleted` or `mutation-error`). It never rejects. This is the only addition to the public API so far.
- On the first `created`, `updated` or `deleted` event, the coordinator takes `store.settled` as it stands and delivers once when it resolves. Events that arrive meanwhile belong to writes already covered. A write queued later is answered after that point and starts the next delivery, so a steady stream of writes cannot hold the views back.
- Mutation receipts still settle per event, immediately. `ready` and `synced` keep their own immediate delivery. Persistence is unchanged.
- `_fanOutUpdate` and `_fanOutDelete` first read a snapshot with `getById`. Ten synchronous updates still give one delivery: all ten read transactions are created before the first write transaction, and IndexedDB does not start a write transaction before earlier overlapping ones have finished. With a storage key set, decryption runs after the transaction, so a late update can give a second delivery; the data is still correct.

**Tests.** New `tests/headless/data-coordinator-delivery.mjs`: one write; ten synchronous creates; ten updates of different records; ten of one record; create then update; create then delete; writes from two sources; a failing write in the middle and at the end; a second block after the first delivery; a view added and a view removed while a delivery is pending; destroy while pending. Every case delivers exactly once per view, with the final data in store and views. Showcase G3 → `supported` (1 delivery per view for 10 writes). No regression in `store`, `store-usecase`, `coordinator`, `write-workflow`, `api-queue`, `persist`, `table-filter`, `table-seed`, `data-store-seed`, `render-list`, `reactive-showcase` (708 checks).

**`list.mjs` and `table-window.mjs`, compared assertion by assertion.** These two fail when run directly, and the baseline (run under the runner's 150 s cap) is not comparable. To compare them, commit `f402bb32` was extracted read-only to a separate folder, served next to the working tree, and both tests were run on both trees with no time cap, against a PHP backend for `api.php`. The extracted tree is the base; the working tree, with A1, A2 and A4 applied, is the current tree.
- `list.mjs`: 67 pass and 2 fail on both trees, in 2 runs each. The same two assertions fail every time: `ln-list:empty` `detail.term` is empty, and the "Selected" wrapper stays visible after "Clear Selection". Both failures are pre-existing.
- `table-window.mjs`, 6 runs per tree: the base passed 61 of 61 in 5 runs, and the current tree in 4. The only failure is "rows stayed visible at request time" (`table-window.mjs:208`, a timing check made when a revalidate request is sent). It failed in run 6 on the base, and in runs 1 and 6 on the current tree. The section that runs `request-revalidate` does not go through the store, so it is outside the A4 change.
- No assertion fails on the current tree that does not also fail on the base: no regression.
- Without PHP, both trees fail the same assertions (5 in `list`, 9 in `table-window`), because those requests reach `api.php`.

### A3 and A6. `ln-list` and `ln-table` update rows in place; destroy guards (BUG-3, BUG-6)

**Change.**
- `components/ln-core/template.js` (274 → 364 lines) gains three exports, each also exported from `index.js`:
  - `compileTokens(root)`: re-runnable `{{ }}` bindings for text nodes and attributes.
  - `applyTokens(bindings, record)`: writes a binding only when its value differs from the last one written.
  - `warnDuplicateKeys`: the development warning.
- `fill` keeps an input's `.value` in step with a bound `value` attribute.
- `components/ln-list/src/ln-list.js` (1310 → 1351) and `components/ln-table/src/ln-table.js` (1814 → 1801).
- The READMEs of `ln-core`, `ln-list` and `ln-table`, and `docs/architecture/data-flow.md` §5.1, §5.2 and the §5.4 matrix.
- No option, attribute, event or markup requirement was added. `fillTemplate`, `renderList` and `cloneTemplate*` keep their signatures.

Behaviour:
- **Plain and windowed paths.** In both components a row belongs to a record by `id`. Only changed values are written, and the body is ordered with `reorderChildren`. Focus, caret, typed text, listeners and nested component instances survive a delivery.
- **Virtual pool of `ln-table`.** On a data change the pool is matched by `id`, and the rows left over are recycled for the records that enter the view. Scrolling still recycles by position (`_shiftRowPool`, unchanged).
- **`ln-list` resize.** A resize re-measures a row that is on screen instead of emptying the list.
- **`ln-list` windowed `destroy()`.** It tears the window down: a queued batch no longer renders or dispatches `ln-list:rendered` after destroy.
- **`ln-table` start-up timer.** It no longer dispatches `request-data` after `destroy()`.
- **Selection.** It is reconciled on every reused row, in both directions.
- **Duplicate ids.** They are handled as in `renderList`.
- The full list of behaviour a consumer can notice is in the plan, §0.2.

**Tests.** New `tests/headless/row-reuse.mjs`. It covers list and table in the plain, virtual and windowed modes, plus the coordinator path.
- What it checks:
  - an updated record keeps every row element, and the other rows see no mutation;
  - nested instances stay the same objects;
  - focus, typed text and caret survive;
  - reorder follows the data with the same elements;
  - delete and insert;
  - selection;
  - the mode switches;
  - `destroy` dispatches nothing afterwards and leaves no listeners.
- Changes to the test as planned (harness geometry only):
  - the list's `data-tag` binding moved to a child element, because `fill` does not bind the row element itself;
  - the list window became 120/60, because 60/30 evicted the first page;
  - rows are 70 px high in the fixture, so that a scroll keeps common rows;
  - the scroll step starts from fresh data;
  - the window-toggle step restores the value it read.
- The delete check of the virtual table now accepts a freed row that shows another record. This is the pool design the plan describes; the other five modes still require the row to leave the page.
- Showcase G5 → `supported` (`{ rows: 3, kept: 3 }`).
- Results after the build:
  - **Unchanged runs:** `render-list` 85/85, `table-window` 61/61, `table-seed` 19/19, `table-filter` 84/84, `store-usecase` 143/143, `write-workflow` 57/57, `coordinator` 95/95, `reactive-showcase` 13 sections, all passing, `headless-table-api` 22/22.
  - **Node and guards:** the helpers, reorder and table tests 20/20. `sync:ln-schemas:check`, `sync:ln-events:check` and `check:doc-links` are clean.
  - **`list` and `table`:** `list` 67/2 fails the same two assertions as before. `table` 70/1 fails "localStorage `ln:demo-table:data-ln-search` holds `usb`", which also fails on `f402bb32`.

**Measured** (one record changed, time to dispatch, Chrome, full bundle): list plain 3 ms, list virtual 3 ms, table plain 4 ms, table virtual 4 ms. The windowed modes show 0 ms because their render is deferred.

**Found, not fixed.**
- Turning `data-ln-list-window` off and back on leaves only placeholders. It does the same on `f402bb32`.
- The minifier renames `compileTokens` in the bundles, so the plan's grep for it in the bundles finds nothing. `row-reuse.mjs` runs against the rebuilt bundle.

### A5. Loop diagnostics, project prefixes, `window.lnCore` (BUG-5, LIM-5, owner decisions 2 and 3)

**Change.**
- Files: `components/ln-core/events.js` (125 → 135 lines), new `components/ln-core/loop-watch.js`, `reactive.js` (15 → 24), `lifecycle.js` (510 → 512), the `ln-core` README. In the showcase, the D6 note and a comment changed.
- **Loop diagnostics (development only).** A round is one batcher flush, or one call of the shared attribute observer that ran an effect.
  - A render function that schedules itself, or an effect that rewrites its own attribute, completes 100 such rounds without the browser getting a task. `ln-core` then prints one `console.warn` per key, naming the function or the element and attribute.
  - The loop is never stopped, and nothing else changes.
  - The counter resets with one `setTimeout(…, 0)`.
  - The gate is the new `hasDebugFlag()`: `window.lnDebug === true` or an installed debug sink. It is two property reads, with no DOM scan. `hasActiveDebug()` now calls it, so the condition is written once.
- **Project prefixes (decision 3).** An effect a component declares in `attributes` now runs for its exact name when the name starts with `data-`, under any prefix (for example `data-app-mode`).
  - The undeclared catch-all (`onAttrChange` without a table) stays limited to `data-ln-*`.
  - Native names (`datetime`, `lang`, `open`) stay on `extraAttributes` with `onAttributeChange`.
  - The debug sink also logs declared project attributes.
- **`window.lnCore` (decision 2).** It gains `createBatcher` and `dispatch`. `observeAttributes` stays internal; custom components declare effects instead.
  - Reason: the package entry `dist/ashlar.js` exports nothing. A page that loads the IIFE bundle could reach `createBatcher` only by loading a second copy of `ln-core`. That copy re-assigns `window.lnCore.registerDataMapper`, the locale fallbacks and the storage key, so mappers registered earlier are lost.
  - The README states the two supported routes. A bundled app imports `@livenetworks/ashlar/components/ln-core/index.js` and does not also load the IIFE bundle. A script-tag page uses `window.lnCore`.

**Tests.**
- **New node tests:** `tests/ln-core-loop-watch.test.js` and `tests/ln-core-attr-prefix.test.js`, with the shared `tests/_attr-observer-env.js`. The seven node files of the plan pass 68/68. The schema and event drift checks are clean.
- **New `tests/headless/loop-prefix.mjs`, 18/18.** It checks:
  - a self-scheduling render warns once;
  - a self-writing effect warns once;
  - a `data-app-*` effect runs exactly once per change;
  - an undeclared `data-app-*` name triggers nothing;
  - `window.lnCore.createBatcher` coalesces three `schedule()` calls into one render;
  - `window.lnCore.dispatch` delivers a bubbling event;
  - `observeAttributes` is `undefined`;
  - with the gate off, no warning and no timer.
- **Regression runs:** `reactive-showcase` (all 52 checks, unchanged), `modal` 126/126, `toggle` 166/166, `external-links` 80/80, `row-reuse` 281/281, `render-list` 85/85.
- **`time` 92/1.** "Text overwritten by hand" fails the same way on `f402bb32`.
- **Showcase D2 and D6 stay `missing`.**
  - D2 writes an undeclared `data-ln-*` name, so the prefix rule does not apply.
  - D6 still loops 500 times, because the diagnostic warns but never stops a loop, and the showcase page has no debug host.

**Measured** (10,000 flushes, median of three runs, the flush includes its render):
- With the gate off (production), a flush takes 31.2 µs. The added path is one `hasDebugFlag()` call per flush.
- With the gate on, a flush takes 46.6 µs.
- No comparison with the code before the change was measured. That comes with the benchmark rerun.

**Found, not fixed.**
- `lifecycle.js` calls `hasActiveDebug()` for every attribute mutation record before any bailout. With no flag set, that is a scan of `<body>`, 6.2 µs per call.
- `ln-time`, `ln-date` and `ln-number` run their reaction twice when their selector attribute changes: once as a declared effect, once through `onAttributeChange`.
- A registration that combines the legacy `effects` option with an unscoped `onAttrChange` does not get `data-app-*` effects. No component registers that way.
- In a hidden tab, timers are throttled, so 100 genuine renders of one key inside one second can give a false warning. It is a development warning only.
- A page with a `data-ln-debug` host but without the `ln-debug` component gets the other `ln-core` warnings, but not the loop warning.
- `demo/workspace/app.js` called `window.lnCore.cloneTemplate`, which nothing assigns. Fixed in A8 with a local helper.

### A8. Virtual scroll

**What was wrong.** `ln-list` and `ln-table` each had their own copy of virtual scrolling, and the copies had drifted apart.
- **A regression of A3.** `ln-list` ran away while it was scrolled: 3,000px of wheel moved it 30,000px. Since A3 the rows stay in the DOM when the window moves, so the browser anchored the scroll position to one of them and followed it each time the spacer above it changed. Before A3 every row was replaced, so there was nothing to anchor to. `ln-table` had switched scroll anchoring off, `ln-list` had not.
- **Already in 2.8.0:**
  - `ln-list` showed an empty area when `[data-ln-list-body]` itself scrolls, the layout its document taught.
  - Both took a wrapper that only has `overflow-x` for their scroller and showed an empty area.
  - `ln-table` made the page longer and longer when it was scrolled past its end.
  - Both showed an empty area after their data arrived in a hidden panel.
  - `ln-table` with more than 200 rows from the server and no row template showed no rows. With a template the rows lost every attribute except the class and the id.

**What changed.**
- New `components/ln-core/virtual-scroll.js`, shared by both components and not on `window.lnCore`: `createVirtualScroll`, `calculateVirtualWindow`, `keepScrollPosition`, `VIRTUAL_THRESHOLD`, `BUFFER_ROWS`.
  - It follows every scroller around the rows and the window, and the size of the component, through one animation frame.
  - It computes the visible part of the rows, and it switches scroll anchoring off inside the component while virtual scrolling is on.
- Measuring and building rows, the row pool, the spacers, the grid columns and the window cache stay in the components.
- `calculateVirtualWindow` moved from `table-model.js`. It knows columns, and an offset past the end gives the last rows. `calculatePoolSize` was not called by any component and is removed.
- `ln-table` renders the same number of rows at every position, as `ln-list` already did. At the top that is 15 more than before.
- A component that gets wider or narrower without a window resize measures its rows again.
- `ln-table` shows rows from the server as `ln-list` does: from the HTML the server wrote, not through a row template. Each record in the window has its own row, which keeps its element while the record stays there. The selection is applied again on every render.
- `destroy()` of a list or table with more than 200 rows from the server puts all of them back. `ln-list` left only the items near the visible area, also in 2.8.0.

**Tests.**
- New `tests/headless/virtual-scroll.mjs`, 314/314: ten layouts, list and table, plain and windowed, scrolled with the mouse wheel; hiding and showing; `destroy()`; rows that change places; a table of 300 rows from the server (scroll, search, sort, filter, selection, `destroy()`, the first delivery) and a list of 300 items (resize, `destroy()`).
- New `tests/ln-core-virtual-scroll.test.js`, 4/4.
- `tests/headless/row-reuse.mjs` did not see the runaway. It made one jump from the top, and the list ran away only when it moved on from a scrolled position; it also accepted any position above 1,000px. It now scrolls in two steps and requires the exact position. Its windowed table asks for pages of 60 records, like its windowed list, because 35 rows do not fit in a page of 30.
- `tests/headless/table-window.mjs` checked the table before the scroll had rendered and failed in more than half of its runs, also with the old bundle. It now waits 150 ms after each scroll.

| Bundle | Combinations that fail, of 36 (nine layouts, list and table, plain and windowed) |
|---|---|
| 2.8.0 | 14 |
| After Phase A | 22 |
| With A8 | 0 |

**Found, not fixed.**
- A loading row that is taller than a record is measured as the height of a record. Also in 2.8.0.
- In a grid list each spacer adds one row gap to the height of the list. Also in 2.8.0.

## 2.5. Phase B: documents

All seven steps (B1–B7) executed against baseline `e14321c1`. Documents only (plus the description string in `scripts/generate-llms.mjs`, regenerated `llms.txt` / `llms-full.txt`, and `docs-mcp/schemas/ln-ashlar-events-by-component.json` refreshed by `sync:ln-events`).

- **B1 (public docs, DOC-1 to DOC-4):** Updated `docs/architecture/reference.md`, `DOCTRINE.md`, `scripts/generate-llms.mjs`, `components/ln-data-coordinator/README.md`, `docs/architecture/component-guide.md` (replaced invalid `effects: { 'datetime' }` example with real `ln-time` `ATTRIBUTES` + `extraAttributes: ['datetime', 'lang']`), `docs-mcp/guides/component-authoring.md`, and `docs-mcp/guides/coordinator-authoring.md`.
- **B2 (`docs-mcp` core group):** Updated `docs-mcp/components/ln-core.md`, `ln-helpers.md`, `ln-reactive.md`, and `ln-fill.md` (removed Proxy references, aligned `registerComponent` prefix rules, `cloneTemplate` cache semantics, `fill` `undefined`/`null`/`''` & `.value` & nested-owner rules, `fillTemplate` empty-string behavior, `renderList` in-place reuse & duplicate-key/throw semantics, and `createBatcher` `window.lnCore` + loop-diagnostics link). `compileTokens`, `applyTokens`, `reorderChildren`, and `warnDuplicateKeys` were left out of `ln-core.md` because its table does not enumerate every export of `components/ln-core/index.js`.
- **B3 (`docs-mcp` data group):** Updated `docs-mcp/components/ln-data-store.md` (SSR seed behavior, `settled` property, `fullReload` verified against `src/ln-data-store.js:751`, `clearAll`, writes waiting for pending seed) and `docs-mcp/components/ln-data-coordinator.md` (name fallback to store child's `id`, batched `created`/`updated`/`deleted` delivery via `store.settled`). Ran `npm run sync:ln-events` to refresh `docs-mcp/schemas/ln-ashlar-events-by-component.json` (+1/-1 line) after updating the event description.
- **B4 (`docs-mcp` view group):** Updated `docs-mcp/components/ln-list.md` and `ln-table.md` (`{{ field }}` / `data-ln-table-cell-attr` bindings, pool id-matching on data change vs positional scroll recycling, row reuse by `id`, linked to both README `#row-reuse` sections).
- **B5 (`docs/reactive.md` and `components/COMPONENTS.md`):** Rewrote `docs/reactive.md` in place (removed Proxy claims, hand-written `_domObserver`, `container.textContent = ''` algorithm and performance table; corrected `fill` rules and `data-ln-field` warning; replaced `[data-ln-list="users"]` with `[data-app-user-list-body]`; rewrote Complete Example using `registerComponent`, `ATTRIBUTES`, `createBatcher`, `renderList`, `fill`, `destroy()`). Updated `components/COMPONENTS.md` (`fill()` limitations).
  - **Example verification:** Ran the Complete Example in headless Chrome via `tests/headless/_harness.mjs` (scratchpad script, not added to repo). The first run caught that `data-ln-class` on the `<li>` template root is not queried by `fill(el, ...)` (which queries descendants only); moved the `active` class toggle to `el.classList.toggle(...)` in `fillFn` and updated the example. Re-run passed 10/10 assertions + 0 uncaught page errors (load 2 rows & count 2, avatar `src` filled, select keeps both row elements & toggles `active`, add appends 1, remove drops 1, `null` email clears text, post-`destroy()` event changes nothing and emits no `changed` event).
- **B6 (`.claude` submodule):** Updated `.claude/skills/ashlar-js/SKILL.md`, `.claude/skills/ashlar-architecture/SKILL.md`, `.claude/skills/ashlar-architecture/coordinator-pattern.md`, and `.claude/agents/js-architect.md` (removed Proxy claims, documented `createBatcher`, instance fields, and `data-app-*` attribute declarations).
- **B7 (close phase):** Regenerated `llms.txt` (+1/-1) and `llms-full.txt` (+28/-26). Passed `generate:llms:check`, `check:doc-links` (218 files, 0 broken links), `sync:ln-schemas:check`, and `sync:ln-events:check` (0 undocumented, 0 phantom). Repository-wide sweep returned 0 forbidden proxy hits (only the two allowed negative statements in `docs/reactive.md:190` and `components/ln-toast/README.md:170`) and 0 `skip`/`null` hits.

## 2.6. Phase C: the showcase

The plans `reactive-c-showcase-0` to `-6` are executed: `demo/reactive-showcase/` is the "Ashlar Reactive Workspace", with the old checks on `checks.html` and the new test `tests/headless/reactive-workspace.mjs`. Corrected afterwards, together with A8:
- The lists of scenario K had two scrollbars, because a rule for the lists of scenarios E and F also applied to them.
- Record ids of scenario K were counted from the start of the page. After a reload they repeated, and loading deleted the records it had just written. They now contain the time.
- Scenario K scrolls both lists to record 10,000 and reports whether it is on screen.
- The activity timeline has a maximum height and scrolls.

## 3. Status after Phase C

Phase A (`e14321c1`) and Phase B (docs + `.claude` submodule) are committed on `feat/reactive-improvements-2.8.0`. Phase C and A8 are executed on the same branch. Plans for the steps not yet executed are in `.claude/plans/`.

**Done**
- [x] §2 Preliminary work: branch, version and commit checked; node tests, headless tests and benchmarks run; existing failures recorded apart from new ones (§1).
- [x] A1 Seeded store consistency (BUG-1).
- [x] A2 `renderList` keyed in place, guarded `fill`, ownership boundary (BUG-2, BUG-4, LIM-1, LIM-2).
- [x] A3 `ln-list` / `ln-table` rows in place, normal, virtual and windowed (BUG-3).
- [x] A4 One delivery per block of store writes (LIM-3).
- [x] A5 Loop diagnostics (BUG-5, LIM-5) and duplicate-key warnings (in A2 and A3).
- [x] A6 Destroy guards in `ln-list` and `ln-table` (BUG-6).
- [x] A7 Template cache invalidation (BUG-7).
- [x] A8 One virtual scroll for `ln-list` and `ln-table`.
- [x] Owner decision 1: `null` clears, `undefined` and missing write nothing, `''` clears. Tests are in `render-list.mjs` and `row-reuse.mjs`.
- [x] Owner decision 2: `createBatcher` and `dispatch` are on `window.lnCore`, `observeAttributes` is not (A5).
- [x] Owner decision 3: declared effects run for any `data-*` name (A5).
- [x] Regression check of every phase against the base commit `f402bb32`. It missed one failure of A3: `ln-list` ran away while it was scrolled, and the scroll case of `row-reuse.mjs` was too weak to see it. Repaired in A8.
- [x] Benchmark baseline (§1.4).
- [x] Phase B, DOC-1 to DOC-4 (public docs, `docs-mcp`, `.claude` skills/agent).
- [x] Documents made stale by Phase A (`docs/reactive.md`, `components/COMPONENTS.md`, `docs-mcp/components/*`, `docs-mcp/guides/*`, `llms.txt`, `llms-full.txt`).
- [x] Phase C, the showcase "Ashlar Reactive Workspace", with its corrections (§2.6).

**Not started**
- [ ] Phase D, the custom coordinator tutorial (follows C).
- [ ] Phase E, the benchmark after the changes, normal vs windowed, and `benchmarks/reactivity/results/`.
- [ ] Phase F, the final documentation structure.
- [ ] §10 QA checklist, the final change summary, and the API-changes section of this report.
