---
title: Reactive
summary: Microtask render batcher that collapses multiple synchronous updates into a single DOM render pass and warns about runaway render loops in development.
since: 3.0
order: 3
---

# Reactive

> Call `createBatcher(renderFn, afterRender)` to return a `schedule()` trigger that executes `renderFn` once per microtask tick regardless of how many state changes fire synchronously.

## When to use it

- Component internals (`search`, `filter`, `list`, `table`) where several state updates or attribute mutations may land in the same turn before repainting the DOM.
- Preventing duplicate renders and layout thrashing without introducing a virtual DOM diffing layer.
- Not needed for single-attribute side effects already handled by `core`'s `MutationObserver` dispatch.

## Quick start

Wrap your DOM render routine with `createBatcher`:

```javascript
import { createBatcher } from '@livenetworks/ashlar';

const scheduleRender = createBatcher(
	() => {
		listEl.textContent = items.join(', ');
	},
	() => {
		listEl.dispatchEvent(new CustomEvent('app:rendered', { bubbles: true }));
	}
);

// All three calls coalesce into one renderFn() + afterRender() execution:
scheduleRender();
scheduleRender();
scheduleRender();
```

## How it works

`createBatcher` maintains a closure boolean `pending`. Calling the returned `schedule()` function sets `pending = true` and queues a `queueMicrotask` flush only if one is not already queued. Subsequent `schedule()` calls during the same synchronous turn return immediately.

When the microtask executes, it resets `pending = false`, instruments the flush for runaway-loop diagnostics in development mode (`beginRound` / `noteRound` from `loop-watch.js`), calls `renderFn()`, and then calls `afterRender()` if provided. If a component schedules another render from inside `renderFn` for 100 consecutive microtask rounds without yielding to the event loop in debug mode, `loop-watch` emits a `console.warn` diagnostic without halting execution.

## Contract

### Attributes

`reactive` defines and reads no HTML attributes.

### Events

`reactive` listens to and dispatches no DOM events.

### JavaScript API

Exported by `components/core/reactive.js`, re-exported via [`core`](./core.md), and attached globally at `window.Ashlar.createBatcher`.

| Member | Description |
|---|---|
| `createBatcher(renderFn, afterRender?)` | Returns a zero-argument `schedule()` function that coalesces calls within a synchronous turn onto one microtask invoking `renderFn()` then optional `afterRender()`. |
| `window.Ashlar.createBatcher` | Global mirror of `createBatcher`. |

## Accessibility

Because batching only defers redundant intermediate DOM writes to the current microtask flush, focus and ARIA updates complete in a single consistent paint before user interaction resumes.

## Common mistakes

- Mutating state and reading updated DOM dimensions immediately after calling `schedule()` → DOM writes wait until the microtask runs → inspect DOM inside `afterRender` or after `await Promise.resolve()`.
- Having `renderFn` unconditionally mutate an observed state or call `schedule()` again → causes microtask loops; enable [`debug`](./debug.md) mode (`data-ashlar-debug`) to surface the 100-round `[ashlar-core]` loop warning automatically.

## Related

- [Core](./core.md) — shared runtime API and microtask attribute observer.
- [Debug](./debug.md) — activates development-mode runaway loop warnings.
- [List](./list.md) and [Search](./search.md) — components powered by `createBatcher`.
