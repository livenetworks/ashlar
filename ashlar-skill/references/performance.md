# Performance Engineering Reference

> **Verified against:** `docs/reactive.md` §12, `components/core/virtual-scroll.js`, `components/core/window-cache.js`, `components/core/reorder.js`, `components/core/lifecycle.js`, and `theme/README.md` (`v3.2.2`).

---

## 1. Benchmark Baseline (Published Repository Measurements)

The following measurements are recorded in `docs/reactive.md` §12 (Puppeteer harness, `benchmarks/reactivity/`, Intel Core i5-1250P, 32 GB RAM, Windows 11, Node 22.21.1, Chrome 158, Ashlar 2.8.0 baseline — treat exact ms numbers as architectural order-of-magnitude profiles rather than live v3.2.2 CI guarantees):

- **Raw state mutation (10,000 updates to one value):** Plain JS object mutation ~**22.5 ns/op** (flush **0.27 ms**, 1 render, 1 text write) because there are zero `Proxy` or signal traps. Mutating via `setAttribute` 10,000 times costs ~**1,496.5 ns/op** (still coalesced into 1 render).
- **1,000 independent bound cells, 1 changed:** Diff-guarded `fill()` performs **1 text write** in ~**3.32 ms script / 4.51 ms total**.
- **10,000 live DOM rows (`renderList` non-windowed):** Single-row update ~**58.6 / 67.9 ms**, swap 2 rows ~**37.8 / 47.3 ms** (2 moves), append 100 rows ~**34.3 / 49.0 ms**, create all 10,000 ~**418.6 / 806.5 ms** (full bundle) vs **146.2 / 520.6 ms** (`ashlar-core` only).
- **10,000 records with virtual/windowed `list` (~82 resident rows):** Create ~**8.03 / 13.9 ms**, update 1 row ~**0.62 / 0.63 ms**, swap 2 rows ~**1.11 / 1.66 ms**, append 100 rows ~**0.95 / 1.38 ms**.

*(Never compare virtual/windowed ~82-row timings directly against 10,000-live-DOM-row timings — they are different DOM topologies.)*

---

## 2. Collection Scaling Ladder

Choose the right rendering strategy based on dataset size and backing source:

| Dataset Scale | Strategy | Mechanism |
| --- | --- | --- |
| **`<= 200` items** | Plain `renderList` / `list` / `ashlar-table` | `createKeyPool` + LIS `reorderChildren` (`Element.moveBefore` preserves focus/caret; `insertBefore` fallback). |
| **`201 – ~5,000` items** *(local/cached)* | Automatic client virtual scrolling | Shared `virtual-scroll.js` engine activates automatically above **`VIRTUAL_THRESHOLD = 200`** with **`BUFFER_ROWS = 15`** (~82 resident DOM rows). Handles scroll-container discovery, `overflow-anchor: none` scroll stability, `ResizeObserver` re-measurement, and `keepScrollPosition`. |
| **`5,000+` items** *(remote API)* | Server-side sliding-window paging | Add `data-ashlar-table-window="1000"` or `data-ashlar-list-window="1000"` (plus optional `-window-page="200"`, `-window-threshold="25"`, `-count`). Backed by `window-cache.js` (sparse cache, LRU eviction, `queryGen` guarding). |

**Table column widths (v3.3.0):** `ashlar-table` locks column widths with an owned `<colgroup>` (plus inline `table-layout: fixed`). While virtual or windowed, it re-locks inside the scroll frame when the host width or the set of visible header cells changes, with no extra observer. A data-driven table showing 200 rows or fewer uses automatic layout (a hydrated one keeps the lock from its server-rendered rows until it first leaves virtual mode). An authored `<colgroup>` (even an empty one) or CSS `table-layout: fixed` opts out.

---

## 3. Core Runtime Performance Rules

1. **Batch JS updates with `createBatcher`:** Coalesce multiple synchronous state edits into one microtask render. Always mutate DOM attributes *before* calling `schedule()` so `MutationObserver` and batcher coalesce into one pass.
2. **Batch multi-record store writes:** Issue bulk `request-create` / `request-update` events in one synchronous block so `data-coordinator` coalesces downstream view refreshes via `store.settled`.
3. **Avoid `attrList` in per-row loops:** `attrList(el, name)` allocates a new trimmed array on every call (`attrs.js:31`). Read once outside loops.
4. **Scope `fill()` narrowly:** `fill(root, data)` checks every binding in `root` (`O(bindings)` JS checks, `O(changed)` DOM writes). Pass a row element or small section rather than `document.body`.
5. **Wrap bulk DOM reorders in `withoutLifecycle(fn)`:** Prevents `_lifecycleObserver` from scanning moved nodes against all 60 registered component selectors.
6. **Bundle selection for massive DOM inserts:** In the full bundle, `_lifecycleObserver` checks every newly inserted element against all 60 registered selectors. Apps that insert thousands of raw nodes at once can import only needed components from `@livenetworks/ashlar/components/<name>/src/<name>.js` to shrink scan cost linearly.
7. **Keep `data-ashlar-debug` off in production & avoid unscoped `onAttrChange`:** Production keeps a narrow `attributeFilter` on `_attrObserver` so unrelated DOM mutations bail out at browser level without entering JS.
8. **Pool expensive resources at module scope:** Cache `Intl.NumberFormat` / `Intl.DateTimeFormat` / `Intl.Collator`, share a single `setInterval` ticker across active instances, share lazy delegated click listeners, and rely on `WeakRef` template caching.

---

## 4. Known Reactivity Overhead Boundaries (`docs/reactive.md` §13)

- **No automatic memoization:** Derived values recompute on each render pass; keep derived functions pure and cheap.
- **Unrelated-field store refreshes:** `data-coordinator` delivers store updates to all views bound to that store even if a view does not display the modified field. `fill()` diff-checking skips untouched DOM writes.
- **Encrypted `data-store` batching:** Async Web Crypto decryption splits `getById` across tasks, so rapid concurrent writes with encryption enabled can occasionally produce two view deliveries instead of one (final data stays consistent).
- **Opaque `record.html` rows:** Changing `record.html` re-parses that entire row (no HTML-string VDOM diffing), though unchanged keyed rows preserve their DOM identity.

---

## 5. CSSOM & Rendering Performance

1. **Consolidate compound `:has()` queries via `:is(...)`** inside structural mixins.
2. **Use natural cascade order instead of `:not(:has(...))`** negative ancestor scans.
3. **Use CSS logical properties** (`padding-inline`, `margin-block`) to halve emitted declarations.
4. **Scope container state checks to direct children (`>`)** (e.g., `li:has(> a:hover)::before`).
5. **Collapse with `grid-template-rows: 0fr` / `1fr`**, never animated `max-height`.
6. **Compositor-only animations:** `transform`, `opacity`, and `filter` only — never layout properties (`top`, `left`, `width`, `height`, `margin`, `padding`).
