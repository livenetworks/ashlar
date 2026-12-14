---
title: Reactive
summary: JavaScript microtask batcher (createBatcher) that merges multiple rapid state updates into a single DOM render pass.
since: 3.0
category: Runtime Utilities
order: 12
---

# Reactive

> **Runtime utility (JavaScript API, not an HTML UI component)** — `createBatcher(renderFn, afterRender)` merges multiple rapid updates happening in the same turn into **one** DOM render pass, preventing redundant redraws without needing a Virtual DOM.

## Do you need to call this directly?

- **Building pages with Ashlar HTML attributes?** **No.** Built-in components like [Table](./table.md), [List](./list.md), [Search](./search.md), and [Core](./core.md)'s attribute observer already batch their own updates internally.
- **Writing a custom JavaScript component or renderer?** **Yes**, if one user action (such as clicking "Reset all") can change three or four inputs at once and you want your custom DOM render function to run once instead of four times.

## Quick start

Wrap your DOM update function with `createBatcher`:

```js
import { createBatcher } from '@livenetworks/ashlar';

const scheduleRender = createBatcher(
	() => {
		listEl.textContent = items.join(', ');
	},
	() => {
		listEl.dispatchEvent(new CustomEvent('app:rendered', { bubbles: true }));
	}
);

// Suppose search, filter, and sort all reset synchronously:
scheduleRender();
scheduleRender();
scheduleRender();
// renderFn() and afterRender() execute only ONCE at the end of the current turn.
```

## How it works

Imagine clearing a toolbar that resets a search box, two filters, and a sort direction in the same click handler. Without batching, a view listening to all four changes would rebuild its DOM four times before the browser even paints a single frame.

`createBatcher` solves this with a tiny internal flag (`pending` — an example of private *runtime implementation state*, never exposed on the DOM):

1. The first `schedule()` call sets `pending = true` and queues a flush with `queueMicrotask()`.
2. Any further `schedule()` calls during the same synchronous JavaScript turn see `pending === true` and return immediately with zero extra work.
3. At the end of the turn — still before the browser repaints the screen — the microtask resets `pending = false`, runs `renderFn()`, and then calls `afterRender()` if provided.

In development mode (`data-ashlar-debug`), `createBatcher` also tracks consecutive microtask rounds (`loop-watch.js`). If `renderFn` accidentally schedules another render inside itself 100 times in a row without yielding, Ashlar logs a `[ashlar-core]` runaway-loop warning to the console so you can spot the bug immediately.

## Contract

### Attributes

None. `reactive` is a pure JavaScript runtime utility with no HTML attributes.

### Events

None. `reactive` listens to and dispatches no DOM events.

### JavaScript API

Exported by `components/core/reactive.js`, re-exported from [Core](./core.md), and available on `window.Ashlar.createBatcher`.

| Member | Description |
|---|---|
| `createBatcher(renderFn, afterRender?)` | Returns a zero-argument `schedule()` function that coalesces multiple synchronous calls into one microtask invoking `renderFn()` followed by optional `afterRender()`. |
| `window.Ashlar.createBatcher` | Global mirror of `createBatcher` for plain `<script>` pages. |

## Accessibility

Because batching only defers redundant intermediate writes until the end of the current microtask turn, focus updates and ARIA changes finish in a single consistent paint before the browser handles the next user event.

## Common mistakes

- Reading updated DOM measurements on the line right after `schedule()` → `renderFn()` has not run yet because it waits for the microtask flush → read DOM dimensions inside `afterRender` or after `await Promise.resolve()`.
- Mutating an observed state unconditionally inside `renderFn()` so it calls `schedule()` again forever → enable [Debug](./debug.md) (`<body data-ashlar-debug>`) during development to surface the 100-round loop warning.

## Related

- [Core](./core.md) — shared runtime kernel and `MutationObserver` bus.
- [Debug](./debug.md) — enables development warnings including runaway render-loop detection.
- [Table](./table.md), [List](./list.md), and [Search](./search.md) — UI components that use `createBatcher` internally.
