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
