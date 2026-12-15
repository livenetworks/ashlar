# Phase 9 — P2 evaluation + consolidated final report

**Rule:** P2 items are **evaluated, not implemented**. Implementation requires a concrete use case found in the codebase and the user's approval → separate plan.

## 1. P2 evaluations (record each in REPORT.md "Phase 9": finding, evidence, recommendation)

| Item | What to check | Likely outcome |
|---|---|---|
| P2.1 `createBatcher()` `components/core/reactive.js` | Returns only `schedule()`; microtask-based. Grep callers: does any component need to cancel a pending render on `destroy()` (does it guard with `_destroyed` instead)? Any test needing synchronous `flush()`? | Add `cancel()` only if ≥1 component currently works around a pending render after destroy. Otherwise defer. |
| P2.2 `derive()` | Does any component manually recompute derived attribute values in several places (duplicated logic)? DOM-first architecture keeps derived state in attributes/effects. | Most likely: not needed; reject with reasoning. |
| P2.3 Dev tooling | Existing: debug gate, typo/cross-ref validation, event + attribute logging (`components/debug`). Missing candidates: component inspection (`el.ashlar*` instances list), event timeline, lifecycle tracing, perf profiling. | Recommend at most one, scoped to the debug component, as a separate plan. |
| P2.4 Memory/perf | Reuse `perf-harness.mjs`. Candidate scenario: mount/destroy 1 000× a component tree, then `queryObjects`/heap snapshot via CDP to count detached nodes; Phase 2 disposers make ghost callbacks testable. | Propose one scenario added to the existing perf infra; no second system. |
| P2.5 Property-based testing | Candidates: `attrSpec`/attr parsers (`core/attrs.js`), data-store model (`sort/filter/query`), hash/query codecs. Dependency `fast-check` vs. a tiny seeded generator in tests. | Recommend a seeded in-repo generator for attribute parsers only if existing tests miss edge cases; dependency only with approval. |

## 2. Full verification run

Run everything once more on the final tree and paste exact output summaries:

1. `npm test`
2. `npm run build:dist` (and `npm run build` if demos are affected)
3. `npm run test:headless` (Chromium)
4. Targeted compatibility regressions documented in Phase 7
5. `npm run test:perf:compare` (confirm no regression vs. baseline)

## 3. Consolidated report

Fill "Phase 9 — consolidated summary" in [REPORT.md](./REPORT.md):

- Confirmed issues · already resolved / not reproducible · changes implemented · files modified (`git diff --stat 0662cbfd`) · tests executed with exact results · remaining risks · breaking changes (expected: none) · deferred items with justification (e.g. P1.1 if benchmark negative, P1.4 default change, WebKit, P2 items).

Then tick the last box in [00-index.md](./00-index.md). Version bump, changelog, `releases/`, commit and publish remain with the user.
