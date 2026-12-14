---
title: Window Cache
summary: Fixed-capacity, page-aligned sparse row cache with debounced viewport fetching and LRU eviction for virtualized scrolling in List and Table.
since: 3.0
category: Runtime Utilities
order: 14
---

# Window Cache

> **Runtime utility (JavaScript API, not an HTML UI component)** — `createWindowCache` is the fixed-capacity sparse page cache that powers `data-ashlar-table-window` and `data-ashlar-list-window`, turning rapid scrolling into debounced page fetches with bounded memory.

Window Cache sits underneath virtualized Ashlar views like [List](./list.md) and [Table](./table.md) when a dataset is too large to keep completely in the browser. It avoids fetching one page per pixel of scroll, protects visible rows during query transitions, and bounds total client memory with LRU eviction.

## When to use it

- Building a custom virtualized row consumer over [Core](./core.md) and a paged backend source.
- Working around windowed loading behavior in [List](./list.md) or [Table](./table.md) (for example, understanding why rapid scrolling waits for `fetchDebounce` before requesting rows).

**Do not use it** directly on HTML elements or for standard small/medium datasets — [List](./list.md) and [Table](./table.md) instantiate and configure Window Cache automatically whenever windowed mode is enabled.

## Quick start

```js
import { createWindowCache } from '../../components/core/window-cache.js';

const cache = createWindowCache({
	windowSize: 1000,
	pageSize: 200,
	threshold: 25,
	fetchDebounce: 120,
	queryGen: 0,
	requestPage(query, offset, limit) {
		fetch(`/api/items?offset=${offset}&limit=${limit}&search=${encodeURIComponent(query.search || '')}`)
			.then((r) => r.json())
			.then((detail) => cache.ingest(detail))
			.catch(() => cache.release(offset));
	},
	onChange() {
		renderVisibleRows();
	}
});

cache.requestInitial({ search: '' });
```

During scroll events, tell the cache which row range is visible:

```js
cache.ensure(firstVisibleIndex, lastVisibleIndex);
```

## How it works

1. **Coalesced viewport prefetching:** Calling `ensure(startRow, endRow)` pads `[startRow, endRow]` by up to `threshold` rows (capped so the requested span never exceeds `windowSize`), scans for missing indices, and schedules at most one `pageSize`-aligned `requestPage(query, offset, limit)` after `fetchDebounce` milliseconds.
2. **Generation safety (`queryGen`):** `invalidate(query)` and `revalidate()` bump `queryGen` and stage a pending swap. Out-of-order responses whose `detail.queryGen !== queryGen` are discarded by `ingest(detail)` (`returns false`).
3. **Stale-content protection during transitions:** If a transitional response resolves zero rows (`resolved === 0 && detail.filtered > 0`), `ingest(detail)` keeps the previously visible rows intact rather than flashing an empty state, and returns `false`.
4. **Bounded memory with LRU eviction:** Cached pages exceeding `windowSize` outside the active `retainedRange()` are evicted least-recently-used while preserving rows near the active viewport.

## Examples

### Invalidating on search or sort changes

When filters, sorting, or search change, call `invalidate(query)` instead of wiping rows upfront so the user keeps seeing the current rows until the new generation responds:

```js
searchInput.addEventListener('ashlar-search:change', (e) => {
	cache.invalidate({ search: e.detail.query });
});
```

### Handling failed page fetches

If a page request fails or times out, call `cache.release(offset)` in your error handler so that offset is no longer marked in-flight and scrolling back over that gap can retry cleanly.

## Contract

### Attributes

None. `window-cache` is a pure JavaScript module with no DOM element or HTML attributes.

### Events

None. Window Cache delegates network fetching and UI updates through `requestPage(query, offset, limit)` and `onChange()`.

### JavaScript API

| Member | Description |
|---|---|
| `createWindowCache(config)` | Factory returning a cache instance. Options: `windowSize` (`1000`), `pageSize` (`200`), `threshold` (`25`), `fetchDebounce` (`120`), `queryGen` (`0`), `requestPage(query, offset, limit)`, and `onChange()`. |
| `get(index)` / `has(index)` | Reads the cached row at zero-based `index` (updating recency) or tests whether that index is currently cached. |
| `peek()` | Inspects cached window metadata without modifying LRU order or scheduling fetches. |
| `logicalTotal` / `grandTotal` | Read-only totals for the currently filtered dataset and overall unfiltered dataset. |
| `queryGen` / `size` | Read-only active query generation counter and current number of cached rows in memory. |
| `ensure(startRow, endRow)` | Marks `[startRow, endRow]` as active and schedules debounced `pageSize`-aligned fetches for missing padded rows. |
| `ingest(detail)` | Incorporates a page payload, validates `queryGen`, applies pending swaps, evicts over-capacity pages, calls `onChange()`, and returns `boolean`. |
| `requestInitial(query)` | Initializes the cache for `query` and triggers the initial page fetch (`offset = 0`). |
| `invalidate(query)` / `revalidate()` | Increments `queryGen`, prepares a clean swap, and requests fresh rows for `query` (or the previous query). |
| `release(offset)` | Clears in-flight status for a page `offset` so subsequent `ensure()` calls can retry it. |
| `configure(partial)` | Updates sizing/debounce options (`windowSize`, `pageSize`, `threshold`, `fetchDebounce`) at runtime. |
| `setGrandTotal(n)` | Updates `grandTotal` explicitly without waiting for another page payload. |
| `destroy()` | Cancels pending debounce timers and releases cached row memory. |

## Accessibility

Because Window Cache renders no HTML, accessibility attributes remain the responsibility of the consuming view ([List](./list.md) or [Table](./table.md)), which uses `logicalTotal` to keep ARIA counts (`aria-rowcount`, `aria-setsize`) accurate even when only a window of rows is mounted in the DOM.

## Common mistakes

- **Passing `overscan` instead of `threshold`:** `createWindowCache` reads `threshold` (`25` default); any `overscan` option is ignored.
- **Not forwarding `queryGen` into `ingest(detail)`:** When `detail.queryGen` is omitted or stale, `ingest()` may reject valid responses after `invalidate()`.
- **Forgetting `release(offset)` on network failures:** Without releasing a failed offset, scrolling past and returning to that page leaves the rows permanently blank because the cache still thinks the fetch is in flight.

## Related

- [List](./list.md)
- [Table](./table.md)
- [Data Store](./data-store.md)
- [Core](./core.md)
