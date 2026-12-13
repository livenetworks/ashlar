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

## 2.7. Phase D: custom coordinator tutorial

Authored the developer tutorial and MCP-indexed guide teaching custom Layer 2 application coordinators on top of `ln-core`, `ln-data-store`, and `ln-data-coordinator`:
- **`docs/custom-coordinator.md` & `docs-mcp/guides/custom-coordinator.md`:**
  - Architectural breakdown of Component, Coordinator, Store, Shared Data, Reactive Update, and DOM-First State, with a side-by-side comparison of automatic DOM attribute observation (`MutationObserver` → `ATTRIBUTES` `effect`) vs. explicit JavaScript state scheduling (`createBatcher` `schedule()`).
  - Four Mermaid architecture diagrams matching actual source behaviour: (1) shared data write & `store.settled` fan-out, (2) DOM attribute mutation → echo check → reactive index → declared effect, (3) JS state mutation → `schedule()` → `queueMicrotask` → `fill` / `renderList`, and (4) DOM insertion/removal → shared lifecycle observer → init / same-task move preservation / `destroy()`.
  - Complete 11-step walkthrough of `ln-task-coordinator` (responsibility split & disjoint multi-writer field ownership, registration & subtree-scoped `_on`, store connection & `_query()` attribute parsing boundary, consumer `request-data` / `set-*` handshake, action routing, coalesced shared data updates, local JS state batching, DOM attribute state, non-memoised pure derived statistics, `destroy()` teardown, and headless testing).
  - Verbatim executable HTML shell, store configuration, `ln-task-coordinator.js`, `ln-task-details.js`, and `ln-task-statistics.js`.
- **`tests/headless/task-coordinator.mjs`:** Dedicated headless Chrome verification of all eight Step 11 coordinator scenarios (initialization, multiple consumers, three concurrent writers, create & delete-selected updates, error alert recovery, dynamic consumer insertion, consumer removal cleanup, and coordinator `destroy()` + DOM removal teardown).

## 2.8. Phase E: post-refactor benchmarks and parity

Re-ran `npm run parity` and `npm run bench` in `benchmarks/reactivity/` (committed in `37cd7055`; 5 randomized rounds, Intel i5-1250P, 32 GB RAM, Windows 11, Node 22.21.1, Chrome 158.0.8127.108, Vue 3.5.47, Svelte 5.60.2). Full tables and round spreads are stored in `benchmarks/reactivity/results/RESULTS.md` and `benchmarks/reactivity/results/PARITY.md`.

### Non-windowed keyed list (`renderList`, 10,000 live DOM rows)

Script median in ms (and total = script + style + layout where available):

| List scenario (10,000 rows) | Ashlar before (script / total ms) | Ashlar after (script / total ms) | `ashlar-core` after (script / total ms) | Vue 3.5.47 (script / total ms) | Svelte 5.60.2 (script / total ms) | Node & focus kept |
| --- | --- | --- | --- | --- | --- | --- |
| Change one row | 446.2 / 824 | **58.6 / 67.9** (1 text write) | **48.8 / 56.4** | 26.4 / 36.0 | 1.00 / 11.7 | yes / yes |
| Swap two rows | — / 741 | **37.8 / 47.3** (2 moves) | **36.2 / 48.1** | 42.2 / 53.0 | 166.4 / 178.6 | yes / yes |
| Append 100 rows | — / 700 | **34.3 / 49.0** (100 added) | **33.9 / 48.8** | 36.0 / 50.8 | 119.5 / 138.4 | yes / yes |
| Replace all, one differs | 431.5 / 816 | **31.8 / 40.9** (1 text write) | **31.3 / 42.6** | 41.5 / 50.8 | 433.2 / 443.2 | yes / yes |
| Create all | 308.7 / 596 | **418.6 / 806.5** | **146.2 / 520.6** | 69.7 / 430.5 | 1,556.1 / 1,974.8 | — |

### Virtual / windowed `ln-list` (separate DOM topology — ~82 resident rows)

| `ln-list` operation | 1,000 records (script / total ms) | 10,000 records (script / total ms) | Node & focus kept |
| --- | --- | --- | --- |
| Create | 6.97 / 11.7 | 8.03 / 13.9 | — |
| Change one row | 0.50 / 0.51 | 0.62 / 0.63 | yes / yes |
| Swap two rows | 0.89 / 1.50 | 1.11 / 1.66 | yes / yes |
| Append 100 rows | 0.61 / 1.00 | 0.95 / 1.38 | yes / yes |
| Replace all, one differs | 0.53 / 0.54 | 0.84 / 0.85 | yes / yes |

### Other scenarios & parity highlights

- **One of 1,000 independent cells changes (`S2b`):** script median dropped from **9.70 ms** (1,000 text writes) to **3.32 ms** (**1 text write**; Vue 2.89 ms, Svelte 0.37 ms).
- **Net-zero mutation (`a → b → a`, `S5`):** text writes dropped from **110** to **0**.
- **Mount / unmount 1,000 components (`S6`):** mount **59.6 ms** (`ashlar-core` 22.0 ms, Vue 11.0 ms, Svelte 12.8 ms); unmount **41.9 ms** (`ashlar-core` 9.97 ms, Vue 7.02 ms, Svelte 5.50 ms); retained JS heap after 20 cycles **57.9 KB** (0 post-unmount effect runs). The `Create all 10,000` increase in the full bundle reflects 60 lifecycle registrations scanned per newly created element (`ashlar-core` with 1 registration is 146.2 ms script).
- **Parity (`PARITY.md`):** 10 bound values 1 changed (`10 → 1` write); 10 store writes in one block (`10, 10, 10 → 1, 1, 1` updates per component); duplicate keys render every row and emit a dev warning; self-writing effect emits `[ln-core]` loop warning in development; focus in an unaffected row survives every list update.

## 2.9. Phase F: final documentation structure

Integrated all reactive and custom-coordinator documentation across the human docs (`docs/`), the MCP agent corpus (`docs-mcp/`), `llms.txt` / `llms-full.txt`, and the demo hub (`demo/`):
- **13-section Reactive Architecture reference (`docs/reactive.md` & `docs-mcp/guides/reactive-architecture.md`):** Reorganized into the 13 required sections (Reactive Architecture & Public vs. Internal API matrix, DOM-First State, Attribute Observation, Explicit JS State Updates, Render Batching, Shared Data, Data Store & Coordinator, Building a Custom Coordinator, Custom Coordinator Complete Example, Lifecycle & Cleanup, Rendering & Keyed Lists, Performance Considerations, Known Limitations).
- **Dedicated showcase documentation (`docs/reactive-showcase.md` & `docs-mcp/patterns/reactive-workspace.md`):** Documented build/run commands, architecture topology, multi-writer field ownership, and scenarios A–K for `demo/reactive-showcase/`.
- **Core reference alignment:**
  - Updated `components/COMPONENTS.md` to replace the legacy private per-component `MutationObserver` and manual `DOMContentLoaded` boilerplate with `registerComponent` and the shared `ln-core` lifecycle/attribute observers.
  - Cross-linked `components/ln-core/README.md` (`## Reactive Rendering Pattern`) with `docs/reactive.md` and `docs/custom-coordinator.md`.
  - Corrected `docs-mcp/components/ln-table.md` (`data-ln-value` read by `readValue()`, `data-ln-table-cell-attr` compiled by `ln-table`).
- **Navigation, demo hub, sitemap & AI bundles:**
  - Linked `docs/custom-coordinator.md` and `docs/reactive-showcase.md` from `docs/README.md`, `docs/architecture/coordinator.md`, `docs-mcp/guides/coordinator-authoring.md`, `README.md`, and `CLAUDE.md`.
  - Added the `reactive-showcase/` card to `demo/index.html`, documented `reactive-showcase/` in `demo/README.md`, added `reactive-showcase/index.html` and `reactive-showcase/checks.html` to `demo/admin/src/build-pages.mjs` (`demo/sitemap.xml`), and wired `build:demo-reactive` into `package.json` (`build:demos`).
  - Added `reactive-architecture.md`, `custom-coordinator.md`, and `reactive-workspace.md` to `scripts/generate-llms.mjs` and regenerated `llms.txt` and `llms-full.txt`.

## 2.10. Phase G: independent review resolution & final QA

Addressed all remaining functional, architectural, and documentation issues identified during the independent review of `feat/reactive-improvements-2.8.0` (`5d105194`):

### Bugs Fixed
1. **`ln-task-details` stale selection state on `{ task: null }` (`demo/reactive-showcase/src/app/ln-task-details.js`):**
   - Previously `_onSet` ignored `e.detail.task === null`, leaving the previously selected task's title, description, status/priority badges, assignee, due date, note, and `aria-pressed` button states rendered when selection was cleared or the selected task was deleted.
   - Fixed by mapping all 7 bound `FIELDS` (`title`, `description`, `status`, `priority`, `assignee`, `due`, `note`) to `null` in a module-level `BLANK` object (`fill(dom, task ? Object.assign({}, BLANK, task) : BLANK)`), resetting every status button's `aria-pressed` to `'false'` when `task` is `null`, adding an `e.detail` guard, and reusing `BLANK` in `destroy()` with zero state duplication.
2. **Showcase audit `checks.html` empty `bulk-delete` timeout (`demo/reactive-showcase/src/checks/shared-store.js` & `scenarios/g-communication.js`):**
   - Since commit `7fee5ffb`, `ln-data-coordinator` ignores `request-bulk-delete` with empty `ids: []`. `shared-store.js` (`reset()`) awaited a store write even when `ids.length === 0`, causing 7 checks (`C6`, `G1`–`G6`) to time out (`Error: store did not answer`). Guarded `bulk-delete` with `if (ids.length)` and rebuilt `demo/reactive-showcase/dist/showcase.js`.
3. **Eliminated remaining DOM replacement paths in `ln-list` and `ln-table` (`components/ln-core/template.js`, `components/ln-list/src/ln-list.js`, `components/ln-table/src/ln-table.js`):**
   - Lifted `htmlRecordKey(record, idAttr)` into `ln-core/template.js` (resolves `String(record.id)` or extracts the root opening tag's `data-ln-item-id` / `data-ln-table-row-id` / `id` attribute from `record.html`).
   - Removed `_replaceItemsHTML` (`this.tbody.replaceChildren(..._templates(this.tbody))` + `insertAdjacentHTML`) from `ln-list` and `this.tbody.innerHTML = html.join('')` from `ln-table`.
   - **SSR mode (`!isDataDriven`) & pre-delivery hybrid seed (`_hasInitialSeed`):** `_parseChildren()` and `_parseRows()` retain each authored DOM element (`entry.el`) and reorder live elements via `reorderChildren` across boot, search, filter, sort, virtual scroll (`> 200`), source toggling (`_syncSource`), and `destroy()` without re-parsing HTML. Wrapped `ln-table._renderAll` in `keepScrollPosition` so restoring >200 server-rendered rows on `destroy()` preserves the exact scroll offset (`3000px`).
   - **Data-driven `data[i].html` mode (no row `<template>`):** Reuses existing DOM elements in place across plain, virtual (`> 200`), and windowed modes whenever `htmlRecordKey` matches and `el._lnHtml === record.html` (and by `record` object reference during unkeyed virtual scrolling). Fixed `ln-table._renderVirtual` (`> 200` rows) in `data[i].html` mode so it renders via `_rowsFor` + `reorderChildren` instead of failing in `_assignPool` / `_createTemplateRow()` with 0 rows.
   - **Token-less `ln-table` templates & `ln-list` generated-span fallback:** Removed the `(!t.texts.length && !t.attrs.length)` exclusion in `ln-table`'s `_rowsById` so column-mapped (`<th data-ln-table-col>`) and `data-ln-table-cell-attr`-only templates preserve keyed DOM identity; added `_reuseGeneratedItem` in `ln-list` so generated-span items reuse keyed elements via `fill()` when non-null property keys match.
   - Synchronized `components/ln-list/ln-list.schema.json` via `npm run sync:ln-schemas` and rebuilt all JS bundles (`dist/*`, `demo/dist/*`, and 59 standalone `components/ln-*/ln-*.js` bundles) with zero CSS changes.

### Tests Added & Results
- **Node unit tests (`npm test` & `npm run test:p0`):** Added `htmlRecordKey` unit coverage in `tests/ln-core-helpers.test.js` (**308/308** Node tests pass; **24/24** `p0-data-integrity` tests pass; 223 markdown files link-checked with 0 broken links; `sync:ln-schemas:check`, `sync:ln-events:check`, `sync:css-tokens:check`, `sync:changelog:check`, `generate:llms:check`, and MCP `validate_docs` across 130 files all pass with 0 issues).
- **Extended `tests/headless/task-coordinator.mjs` & `tests/headless/reactive-workspace.mjs`:** Verified actual rendered `ln-task-details` fields, `data-status`, `data-priority`, `<time datetime>`, and `aria-pressed` across task selection, selection clearing (`request-new` & inspector clear), selected-task deletion, subsequent task re-selection + status mutation, and `lnTaskDetails.destroy()` listener teardown (**all pass**).
- **Verified `tests/headless/reactive-showcase.mjs`:** **52/52** checks pass across both runs (`C6` and `G1`–`G6` restored) + 43 live controls + layout checks.
- **Extended `tests/headless/row-reuse.mjs`:** Added listener non-duplication assertions to the 6-mode template matrix, plus dedicated acceptance sections for `list` & `table` `data[i].html` across `plain`, `virtual`, and `windowed` modes (DOM identity, focus/caret/typed text, selection, nested `ln-progress` preservation, reorder, delete, insert, non-duplicated listeners, virtual scroll reuse, post-`destroy()` guard), `list` & `table` SSR mode boot/sort/filter/restore identity, token-less `ln-table` template & generated-span `ln-list` reuse, and unkeyed `data[i].html` scroll preservation vs. distinct-payload replacement (**all pass, 0 uncaught errors**).
- **Full virtual scroll & table/list regression suites:** `virtual-scroll.mjs` (**314/314 pass**), `table-window.mjs` (**61/61 pass**), `table-seed.mjs`, `table-filter.mjs`, `tables.mjs`, `view-source.mjs`, `render-list.mjs`, `data-store-seed.mjs`, `data-coordinator-delivery.mjs`, `loop-prefix.mjs`, `diagnostics.mjs`, `store.mjs`, `coordinator.mjs` (**all pass**).

### Post-QA Benchmark & Parity Comparison (`benchmarks/reactivity/`)
Re-ran `node parity.mjs` and the full 5-round `node run.mjs` (636 s, Chrome 158.0.8127.108, Intel i5-1250P, 32 GB RAM):
- **Behavioral parity (`PARITY.md`):** 100% identical to baseline across every production and development probe (only timestamp changed).
- **DOM operations & node/focus preservation (`RESULTS.md`):** 100% identical DOM write/add/remove counts across all list sizes (`100`, `1,000`, `10,000`) and virtual/windowed `ashlar-ln-list`; `yes / yes` node reuse and focus preservation on every update, swap, prepend, remove, append, and replace operation.
- **Execution time comparison (Baseline → Final QA, `ashlar` full bundle script / total median ms):**
  - `100` rows: `updateOne` `0.56 / 0.84` → `0.72 / 1.07` (`ashlar-core`: `0.64 / 0.93` → `0.62 / 0.92`), `updateEvery10` `0.77 / 1.44` → `0.74 / 1.51`, `swap` `0.71 / 1.31` → `0.75 / 1.33`, `append100` `4.50 / 7.62` → `5.13 / 8.27`, `replaceAll` `0.82 / 1.19` → `1.00 / 1.34`.
  - `1,000` rows: `updateOne` `5.87 / 6.97` → `6.95 / 7.98` (`ashlar-core`: `4.77 / 5.87` → `4.54 / 5.53`), `updateEvery10` `3.79 / 6.68` → `3.62 / 6.49`, `swap` `3.06 / 4.77` → `2.99 / 4.65`, `append100` `6.46 / 11.5` → `6.65 / 11.5`, `replaceAll` `3.47 / 4.71` → `3.35 / 4.70`.
  - `10,000` rows: `create` `418.6 / 806.5` → `368.6 / 700.2`, `updateOne` `58.6 / 67.9` → `44.2 / 55.1`, `updateEvery10` `50.2 / 87.3` → `44.5 / 76.8`, `swap` `37.8 / 47.3` → `33.8 / 45.3`, `append100` `34.3 / 49.0` → `38.5 / 55.2`, `replaceAll` `31.8 / 40.9` → `30.1 / 41.4`.
  - Virtual/windowed `ashlar-ln-list` (`~82` resident rows): at `1,000` records `0.65–1.22 ms` script (`0.72–1.92 ms` total); at `10,000` records `0.75–1.76 ms` script (`1.01–2.43 ms` total).
  - Component lifecycle (`S6` 1,000 mount/unmount): mount `59.6 / 94.5` → `53.8 / 85.3`, unmount `41.9 / 42.0` → `38.2 / 38.3`, retained JS heap `57.9 KB` → `54.5 KB` (`0` post-unmount effect runs). Zero regressions.

### Documentation Changes
- Updated `docs/custom-coordinator.md` (`ln-task-details.js` `BLANK` clearing snippet), `components/ln-list/README.md`, `components/ln-table/README.md`, `docs/reactive.md`, `docs-mcp/guides/reactive-architecture.md`, `docs-mcp/components/ln-list.md` (including fixing `data-ln-fill` → `data-ln-field`), `docs-mcp/components/ln-table.md`, `docs-mcp/components/ln-core.md` (single shared `childList` observer + declared `data-*` effects), and `docs/architecture/component-guide.md` (`lnDataStore`, `registerComponent`, `WeakRef` template cache). Regenerated `llms.txt` and `llms-full.txt`.

### Intentional Backwards-Compatible Limitations & Remaining Boundaries
- **Changed `data[i].html` single-row re-parse:** In `ln-list` / `ln-table` HTML-row mode (no `<template>`), unaffected keyed rows (`el._lnHtml === record.html`) preserve their exact DOM element, focus, listeners, and nested components. When a keyed row's *own* `record.html` string changes, that single row is re-parsed as a unit rather than introducing a second HTML-string diffing/VDOM engine. Applications needing intra-row in-place updates on a changing record should use `<template>` with `{{ }}` / `fill()` bindings.
- **Unkeyed `data[i].html` across distinct payloads:** When `data[i].html` carries neither `record.id` nor a root `data-ln-*-id` / `id` attribute, no stable identity exists across distinct `set-data` payloads, so elements are replaced cleanly to avoid misattributing user input state across unrelated items (while virtual scrolling over the same `_data` array still reuses visible elements by `record` reference).
- **Core DOM-first boundaries (unchanged by design):** No `Proxy` / signals / automatic JS state tracking (`schedule()` required); no memoised computed selectors; `fill()` skips `undefined` and clears on `null` / `''`; dev loop diagnostics warn at 100 rounds without halting execution; `[contenteditable]` subtrees are ignored by the lifecycle observer; full-bundle bulk raw DOM creation scans all 60 registered component selectors.

## 3. Status after Phase F

All phases (A, A8, B, C, D, E, F, G) are complete on branch `feat/reactive-improvements-2.8.0`.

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
- [x] Regression check of every phase against the base commit `f402bb32`. Repaired `ln-list` scroll anchoring in A8.
- [x] Benchmark baseline (§1.4) and post-refactor benchmark & parity comparison (§2.8, `benchmarks/reactivity/results/`).
- [x] Phase B, DOC-1 to DOC-4 (public docs, `docs-mcp`, `.claude` skills/agent) and stale Phase A docs.
- [x] Phase C, the showcase "Ashlar Reactive Workspace", with its corrections (§2.6).
- [x] Phase D, the custom coordinator tutorial (`docs/custom-coordinator.md`, `docs-mcp/guides/custom-coordinator.md`, `tests/headless/task-coordinator.mjs`).
- [x] Phase E, the benchmark after the changes, normal vs windowed, and `benchmarks/reactivity/results/`.
- [x] Phase F, the final documentation structure, dedicated showcase page, demo hub/sitemap wiring, and `llms.txt` / `llms-full.txt`.
- [x] Phase G, independent review resolution (`ln-task-details` null-clearing, `shared-store.js` empty bulk-delete guard, full SSR & `data[i].html` & column-template keyed DOM preservation in `ln-list` / `ln-table`, post-QA benchmark & full test gate).
- [x] §10 QA checklist, the final change summary, and the API-changes section of this report.

## 4. Public API and Behavioral Changes

All existing public function signatures, component selectors, and events remain backward-compatible:

1. **`ln-data-store` (`el.lnDataStore.settled`):** Added read-only `settled` getter returning a non-rejecting `Promise` that resolves when every store mutation queued up to that point has settled.
2. **`window.lnCore` (`createBatcher`, `dispatch`):** Exposed `createBatcher` and `dispatch` on `window.lnCore` so script-tag / IIFE pages can author batched components and coordinators without importing a duplicate copy of `ln-core`. `observeAttributes` remains module-only.
3. **`registerComponent` project `data-*` prefixes:** Attributes starting with `data-` declared in `options.attributes` or `options.effects` now trigger their declared reactions under any project prefix (e.g. `data-app-*`, `data-acme-*`). Unscoped `onAttrChange` remains `data-ln-*`-only; native attributes remain on `extraAttributes` + `onAttributeChange`.
4. **`fill(root, data)` semantics:** Diff-checks before writing; `null` clears (`textContent = ''`, `removeAttribute`, `.value = ''`), `undefined` and missing keys write nothing, `''` writes empty string; `data-ln-attr="value:prop"` also synchronizes `control.value`; nested `[data-ln-fillable]` and `[data-ln-render-key]` subtrees are skipped. `fillTemplate` prints `''` for `null` (matching `fill` and row templates).
5. **Module-only internal helpers (`components/ln-core/index.js`):** Exported `reorderChildren`, `compileTokens`, `applyTokens`, `warnDuplicateKeys`, `createKeyPool`, `htmlRecordKey`, `VIRTUAL_THRESHOLD`, `BUFFER_ROWS`, `calculateVirtualWindow`, `createVirtualScroll`, and `keepScrollPosition` for shared use across `ln-core`, `ln-list`, and `ln-table` (`calculatePoolSize` removed from `table-model.js` as unused).

## 5. Quality Assurance Checklist

### Core
- [x] Seeded store reads current data after every write (`data-store-seed.mjs`).
- [x] Unseeded store continues to work (`data-store-seed.mjs`, `store.mjs`).
- [x] `renderList()` preserves existing keyed rows (`render-list.mjs`).
- [x] Special object-property keys (`constructor`, `__proto__`, `""`, numbers) work (`render-list.mjs`).
- [x] Duplicate keys produce useful dev diagnostics and lose no rows (`render-list.mjs`, `row-reuse.mjs`).
- [x] `fill()` avoids unchanged writes (`render-list.mjs`, `PARITY.md`).
- [x] Nested component fields (`[data-ln-fillable]`, `[data-ln-render-key]`) are not overwritten by parent fills (`render-list.mjs`).
- [x] `null`, `undefined`, missing fields and empty strings follow documented rules (`render-list.mjs`).
- [x] `ln-list` performs incremental updates (`row-reuse.mjs`).
- [x] `ln-table` performs incremental updates (`row-reuse.mjs`).
- [x] Focus survives unrelated row updates (`row-reuse.mjs`, `reactive-workspace.mjs` scenario J).
- [x] Windowed and virtual-scroll rendering remain correct across layouts (`virtual-scroll.mjs`, `table-window.mjs`).
- [x] Store notifications are batched via `store.settled` (`data-coordinator-delivery.mjs`).
- [x] No writes are lost (`data-coordinator-delivery.mjs`, `p0-data-integrity.test.js`).
- [x] Endless loops are diagnosed in development (`ln-core-loop-watch.test.js`, `loop-prefix.mjs`).
- [x] Pending rendering does not run after `destroy()` (`row-reuse.mjs`, `virtual-scroll.mjs`, `task-coordinator.mjs`).
- [x] Template replacement invalidates stale cache entries (`render-list.mjs`).
- [x] Lifecycle cleanup remains correct (`reactive-workspace.mjs` scenario H, `task-coordinator.mjs`).

### Showcase
- [x] Uses the real Ashlar library (`demo/dist/ashlar.iife.js` + `demo/dist/ashlar.css`).
- [x] Uses a real `ln-data-store` (`#tasks-store`, `#compare-*`, `#bench-*`).
- [x] Uses a custom coordinator (`ln-task-coordinator`).
- [x] Contains multiple independent consumers (`ln-task-list`, `ln-task-details`, `ln-task-form`, `ln-task-statistics`, `ln-task-activity`).
- [x] Demonstrates multiple writers (scenario B).
- [x] Demonstrates seeded and unseeded initialization (scenarios E and F).
- [x] Demonstrates DOM attribute observation (scenario G + live Attribute Inspector).
- [x] Demonstrates explicit JavaScript scheduling (`createBatcher` in `ln-task-statistics` & `ln-task-activity`, scenarios C & I).
- [x] Demonstrates batching (scenario I).
- [x] Demonstrates lifecycle cleanup (scenario H).
- [x] Demonstrates focus preservation (scenario J).
- [x] Demonstrates large datasets — 100, 1,000, and 10,000 records, normal vs. windowed separated (scenario K).
- [x] Displays real measurements (scenarios A–K).

### Documentation
- [x] No false `Proxy` / `reactiveState` / `deepReactive` claims remain (`docs/`, `docs-mcp/`, `DOCTRINE.md`, `llms*.txt`, `.claude/`).
- [x] All examples use actual APIs (`docs/reactive.md`, `docs/custom-coordinator.md`).
- [x] Custom coordinator tutorial is complete (Steps 1–11 in `docs/custom-coordinator.md` and `docs-mcp/guides/custom-coordinator.md`).
- [x] All diagrams match actual source behaviour (4 diagrams in `custom-coordinator.md` + workspace topology in `reactive-showcase.md`).
- [x] Public API and internal API are clearly distinguished (`docs/reactive.md` §1 table).
- [x] Documentation validation & link checks succeed (`validate_docs`, `check:doc-links`, `generate:llms:check`, `sync:ln-schemas:check`, `sync:ln-events:check`).
- [x] Showcase links work (`docs/reactive-showcase.md`, `demo/index.html`, `demo/sitemap.xml`).

### Regression
- [x] Existing node test suite passes (`npm test`).
- [x] New node and headless tests pass (`ln-core-reorder`, `ln-core-loop-watch`, `ln-core-attr-prefix`, `ln-core-virtual-scroll`, `data-store-seed`, `render-list`, `data-coordinator-delivery`, `row-reuse`, `loop-prefix`, `virtual-scroll`, `reactive-workspace`, `task-coordinator`, `reactive-showcase`).
- [x] Benchmark and parity suites complete (`benchmarks/reactivity/results/`).
- [x] No unexplained performance regression (full-bundle 60-registration mount scan cost documented in §2.8 and `docs/reactive.md` §12).
- [x] No unrelated component behaviour has changed.

## 6. Final Change Summary (vs. baseline `f402bb32`)

### Core (`components/ln-core/`)
- Modified: `events.js`, `index.js`, `lifecycle.js`, `reactive.js`, `template.js`, `README.md`
- Added: `loop-watch.js`, `reorder.js`, `virtual-scroll.js`

### Components & Bundles
- Modified source: `components/ln-data-store/src/ln-data-store.js`, `components/ln-data-coordinator/src/ln-data-coordinator.js`, `components/ln-list/src/ln-list.js`, `components/ln-table/src/ln-table.js`, `components/ln-table/src/table-model.js`
- Modified component docs: `components/COMPONENTS.md`, `components/ln-data-store/README.md`, `components/ln-data-coordinator/README.md`, `components/ln-fill/README.md`, `components/ln-list/README.md`, `components/ln-table/README.md`
- Rebuilt bundles: `dist/*`, `demo/dist/*`, `components/ln-*/ln-*.js`

### Tests (`tests/`)
- Added Node tests & helpers: `tests/_attr-observer-env.js`, `tests/ln-core-attr-prefix.test.js`, `tests/ln-core-loop-watch.test.js`, `tests/ln-core-reorder.test.js`, `tests/ln-core-virtual-scroll.test.js`
- Modified Node tests: `tests/ln-table.test.js`
- Added headless tests & fixtures: `tests/headless/_store_fixture.mjs`, `tests/headless/data-coordinator-delivery.mjs`, `tests/headless/data-store-seed.mjs`, `tests/headless/loop-prefix.mjs`, `tests/headless/reactive-showcase.mjs`, `tests/headless/reactive-workspace.mjs`, `tests/headless/render-list.mjs`, `tests/headless/row-reuse.mjs`, `tests/headless/task-coordinator.mjs`, `tests/headless/virtual-scroll.mjs`
- Modified headless tests: `tests/headless/table-window.mjs`

### Showcase & Demos (`demo/`)
- Added: `demo/reactive-showcase/index.html`, `demo/reactive-showcase/checks.html`, `demo/reactive-showcase/build.mjs`, `demo/reactive-showcase/workspace.scss`, `demo/reactive-showcase/showcase.scss`, `demo/reactive-showcase/dist/*`, `demo/reactive-showcase/src/app/ln-task-coordinator.js`, `ln-task-list.js`, `ln-task-details.js`, `ln-task-form.js`, `ln-task-statistics.js`, `ln-task-activity.js`, `demo/reactive-showcase/src/scenarios/*`, `demo/reactive-showcase/src/checks/**`
- Modified: `demo/index.html`, `demo/README.md`, `demo/sitemap.xml`, `demo/admin/src/build-pages.mjs`, `demo/admin/src/pages/accordion.html`, `demo/admin/accordion.html`, `demo/landing/index.html`, `demo/workspace/app.js`, `demo/workspace/index.html`, `package.json`

### Documentation (`docs/`, `docs-mcp/`, root, `.claude`)
- Added: `docs/custom-coordinator.md`, `docs/reactive-showcase.md`, `docs-mcp/guides/custom-coordinator.md`, `docs-mcp/guides/reactive-architecture.md`, `docs-mcp/patterns/reactive-workspace.md`, `plans/reactive-audit-2.8.0.md`, `plans/reactive-improvements-2.8.0.md`
- Modified: `README.md`, `CLAUDE.md`, `DOCTRINE.md`, `docs/README.md`, `docs/reactive.md`, `docs/architecture/component-guide.md`, `docs/architecture/coordinator.md`, `docs/architecture/data-flow.md`, `docs/architecture/reference.md`, `docs-mcp/component-router.md`, `docs-mcp/components/ln-core.md`, `ln-data-coordinator.md`, `ln-data-store.md`, `ln-fill.md`, `ln-helpers.md`, `ln-list.md`, `ln-reactive.md`, `ln-table.md`, `docs-mcp/guides/component-authoring.md`, `coordinator-authoring.md`, `docs-mcp/schemas/ln-ashlar-events-by-component.json`, `ln-ashlar-events-index.json`, `scripts/generate-llms.mjs`, `llms.txt`, `llms-full.txt`, `.claude` submodule

### Benchmarks (`benchmarks/reactivity/`)
- Added: `benchmarks/reactivity/` harness, Vue/Svelte/Ashlar targets, parity probes, and before/after results (`benchmarks/reactivity/results/RESULTS.md`, `PARITY.md`, `latest.json`, `parity.json`)
