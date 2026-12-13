# Reactivity benchmark: Ashlar, Vue 3, Svelte 5

Runs the same state changes on the same visible DOM in every target and records how long each
one takes and how much work it does. Results: `results/RESULTS.md`, generated from
`results/latest.json`.

## Run

```bash
npm ci
npm run bench          # full run, writes results/latest.json and results/RESULTS.md
npm run bench:quick    # smoke run, writes results/quick.json and results/QUICK.md (git-ignored)
npm run report         # rebuilds RESULTS.md from latest.json
```

- The repository root must contain `dist/ashlar.iife.js`. If it is missing, run `npm run build:dist` there.
- Chrome is looked up in the usual places. Set `CHROME_PATH` to use another one.
- Plug the laptop in and close other programs. Judge noise by the `round spread` column.

## Targets

| Target | What it is |
| --- | --- |
| `ashlar` | The shipped `dist/ashlar.iife.js` is loaded. Component state, `createBatcher`, `fill`, `renderList`. |
| `ashlar-core` | The same component code without the bundle. The difference from `ashlar` is the cost of the bundle's lifecycle registrations. |
| `vue` | `<script setup>`, deep `ref` / `reactive`, `computed`, `watchEffect`, keyed `v-for`. |
| `svelte` | Runes: `$state`, `$derived`, `$effect`, keyed `{#each}`. |
| `ashlar-targeted` | Hand-written targeting, not automatic: the author calls `fill(rowEl, item)` on the rows that changed. Shown only for the operations where that applies. |
| `svelte-raw` | Hand-tuned for long lists: a `$state.raw` array of objects with a `$state` label. |
| `ashlar-ln-list` | The library's `ln-list`, fed through its `ln-list:set-data` event. It renders only the rows near the viewport, so it has its own tables and must not be compared with the others. |

Ashlar's `createBatcher` is imported from `components/ln-core/index.js`, because the bundle does
not expose it. The page therefore has two copies of `ln-core`; they share one registry.

## Scenarios

| | Operation |
| --- | --- |
| S1 | 10,000 synchronous mutations of one bound value. Ashlar also runs it with the value in an attribute that has a declared effect. |
| S2 | (a) One source shown in 1,000 cells. (b) 1,000 independent cells, one changed. |
| S3 | `a → b → c → d` and an unrelated `z`. Counts only. Ashlar has no computed values, so the chain is three plain functions called by the render function. |
| S4 | List of 100, 1,000 and 10,000 rows: create, update one, update every 10th, swap two, insert at the head, remove from the middle, append 100, replace all objects, clear. "Replace all" keeps the ids and changes one label, like a refetch. |
| S5 | 1,000 synchronous mutations across 10 properties and 100 rows, and a net-zero change (`a → b → a`). |
| S6 | Mount and unmount 1,000 small components, each with state and one effect on a shared source. Ashlar has no shared source: the parent writes an attribute on each child. |

The data comes from a seeded generator. Each row is
`<li><b>id</b> <span>label</span></li>` in every target. Framework marker attributes and text
nodes are allowed and listed in the results.

## How it is measured

**Two builds, two passes.** Counters exist only in the counting build; a build-time constant
removes them from the timing build. No time is ever taken with a counter or an observer attached.

**Timing.** One sample is:

1. Wait for the previous frame to finish, then start a new task.
2. Run the operation. The end of this call is `sync`.
3. Let 100 microtask turns pass. Batchers, framework schedulers and `MutationObserver` callbacks
   all run here. The end is `script`.
4. Read `document.body.offsetHeight`, which forces style and layout. The end is `total`.

Steps 2 to 4 happen in one task, so the browser cannot render a frame in the middle. Waiting for a
later task instead (a `MessageChannel` message) was tried and rejected: Chrome often rendered
a frame first, which put style, layout and paint inside `script`. The counting pass waits for that
later task too, and a target that did work after step 3 is reported as failed.
The cost of measuring an empty operation is listed in the environment table.

**Counting.** A `MutationObserver` on the container counts elements added and removed, text writes and
attribute writes. Counters in the code count renders, effects, derived functions and value
bindings evaluated. "Value binding" is the expression in the `<span>`. In Vue a render is a component re-render.
In Ashlar it is one call of the function passed to `createBatcher`. Svelte has no component
re-render, so that column is empty.

**Correctness.** After every operation, the text of every row is compared with the expected data.
A target that shows the wrong text is listed under "Failed" with the reason and gets no numbers for that visit.

**Samples.** Each target × scenario × size × round runs in a new browser context. Warm-up
cycles are thrown away. Targets take turns within a round, and the starting target changes each
round. Counts of rounds and cycles are in `run.mjs` and in the result file.
`round spread` is the range of the per-round medians divided by the overall median.

**Memory.** Heap is read after a forced garbage collection, before and after 20 mount/unmount
cycles. Warm-up cycles come first, so caches are already filled.

## Not measured

- Paint and compositing.
- Download, parse and start-up time.
- CSS: no target loads a stylesheet. An application's selectors would change `total`.
- Input latency and scrolling.

## Choices that affect fairness

- Every target holds nested data, `{ id, data: { label } }`. `fill` has no dotted paths, so the Ashlar row
  function passes `{ label: item.data.label }`. `svelte-raw` uses its own row class with a flat label.
- Vue and Svelte use deep reactive state because the scenario changes nested data. In Svelte, a
  long `$state` array is much slower to create than a `$state.raw` one, which is why `svelte-raw` is included.
- Vue renders all rows in one component. A component per row, or `v-memo`, would reduce the work of small updates.
- Ashlar rows write the id once, through `{{ id }}`, and only the label through `fill`.
- Ashlar's `renderList` is used as is. `withoutLifecycle` could skip the lifecycle observer for
  reordering, but it also skips starting components in new rows.
- Each page registers only the Ashlar component its scenario needs, plus the bundle's own.
