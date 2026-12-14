---
title: HTTP
summary: Transparent fetch wrapper that deduplicates concurrent GET/HEAD calls and supports explicit-key request cancellation via events.
since: 3.0
category: Runtime Utilities
order: 15
---

# HTTP

> **Runtime service** — `window.Ashlar.http` wraps `window.fetch` automatically so duplicate in-flight `GET`/`HEAD` requests to the same URL are cancelled, and lets custom scripts dispatch `ashlar-http:request` with a `key` to deduplicate rapid writes such as drag-reorder `POST`s.

## When to use it

- Automatically loaded when Ashlar runs — every `fetch()` call benefits from `GET`/`HEAD` deduplication with no code changes.
- Use `ashlar-http:request` with a `key` when rapid non-idempotent requests (for example drag-and-drop reorder `POST`s using `FormData`) should cancel earlier in-flight requests sharing the same key.
- When you need custom JSON/auth headers or response parsing, call `fetch()` directly (or use [AJAX](./ajax.md) / [API Connector](./api-connector.md)), because `ashlar-http:request` does not forward custom `headers`.

## Quick start

```js
// Path A: native fetch() — second GET to the same URL aborts the first
fetch('/api/search?q=ash');
fetch('/api/search?q=ashlar');
```

## How it works

`http` runs two independent deduplication paths:

1. **Path A (`window.fetch` wrapper):** Intercepts all `fetch()` calls, builds a key from `METHOD + URL`, and for `GET` and `HEAD` aborts any earlier in-flight request with the same key. `POST`, `PUT`, `PATCH`, and `DELETE` are never auto-cancelled here. Consumer `AbortSignal`s are combined cleanly with the wrapper's controller.
2. **Path B (`ashlar-http:request` event):** Listens on `document` for bubbling `ashlar-http:request` events (`{ url, method?, body?, key?, signal? }`). If `detail.key` matches an active request, that earlier request is aborted regardless of HTTP method. On completion, `http` dispatches `ashlar-http:response` (`{ ok, status, response }`) on the originating element, or `ashlar-http:error` (`{ ok: false, status: 0, error }`) on network errors (`AbortError` is silent).

It does **not** inject CSRF/auth headers, retry failed requests, or read/parse the `Response` body stream.

## Examples

### Deduplicating rapid reorder POSTs with an explicit key

```js
const list = document.getElementById('task-list');

list.addEventListener('ashlar-sortable:reordered', () => {
	const body = new FormData();
	for (const item of list.children) {
		body.append('ids[]', item.dataset.id);
	}
	list.dispatchEvent(new CustomEvent('ashlar-http:request', {
		bubbles: true,
		detail: {
			url: '/api/tasks/reorder',
			method: 'POST',
			body,
			key: 'reorder-' + list.id
		}
	}));
});

list.addEventListener('ashlar-http:response', (e) => {
	if (!e.detail.ok) console.error('Reorder failed:', e.detail.status);
});
```

### Cancelling active requests by event

```js
document.dispatchEvent(new CustomEvent('ashlar-http:cancel', {
	detail: { key: 'reorder-task-list' } // or { url: '...' } or { all: true }
}));
```

## Contract

### Attributes

None. `http` is a headless window-level service with no HTML attributes.

### Events

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-http:request` | listens | no | `{ url, method?, body?, key?, signal? }` | On `document` (must set `bubbles: true`); executes wrapped `fetch` and deduplicates by `key` if provided. |
| `ashlar-http:cancel` | listens | no | `{ key?, url?, all? }` | On `document`; aborts matching in-flight requests. |
| `ashlar-http:response` | emits | no | `{ ok, status, response }` | On the triggering element when `fetch` resolves (any HTTP status). |
| `ashlar-http:error` | emits | no | `{ ok: false, status: 0, error }` | On the triggering element on network failure (`AbortError` is silent). |

### JavaScript API

Exposed at `window.Ashlar.http`.

| Member | Description |
|---|---|
| `cancel(url)` | Aborts active Path A requests matching `url`; returns `true` if any were aborted. |
| `cancelByKey(key)` | Aborts the active Path B request matching `key`; returns `true` if aborted. |
| `cancelAll()` | Aborts every in-flight request across both Path A and Path B. |
| `inflight` | Read-only getter returning an array of active `{ method, url }` and `{ key }` entries. |
| `destroy()` | Cancels all requests, removes document listeners, restores the original `window.fetch`, and deletes `window.Ashlar.http`. |

## Accessibility

Headless service with no DOM footprint. Cancelling superseded requests helps avoid out-of-order updates to live regions.

## Common mistakes

- Dispatching `ashlar-http:request` without `bubbles: true` → the listener on `document` never receives it → always set `{ bubbles: true }`.
- Passing `headers` inside `ashlar-http:request` `detail` → Path B forwards only `{ method, body, signal }` → use `FormData` or call `fetch()` directly when custom headers are needed.
- Reading `e.detail.response.json()` twice across multiple listeners → a `Response` stream can only be consumed once → read it in a single owner.

## Related

- [AJAX](./ajax.md) — HTML-over-the-wire link and form requests.
- [API Connector](./api-connector.md) — REST driver with JSON headers and query debouncing.
- [Sortable](./sortable.md) — drag-to-reorder events commonly paired with `key`.
