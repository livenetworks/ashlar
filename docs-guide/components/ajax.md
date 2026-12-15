---
title: AJAX
summary: Intercept same-origin links and forms to fetch JSON responses and swap page regions without full reloads.
since: 3.0
category: Data & Network
order: 15
---

# AJAX

> Add `data-ashlar-ajax` to a container, link, or form to turn standard clicks and submissions into `fetch()` requests that update target elements from a JSON response and push history entries.

## When to use it

- Server-rendered apps that return JSON payloads containing HTML fragments (`{ title, content: { targetId: html } }`) for partial page updates.
- When a form writes to a [Data Coordinator](./data-coordinator.md) via `data-ashlar-data-coordinator-scope`, do **not** use `ajax` — the coordinator already owns the write pipeline.
- For client-side template routing without server-rendered fragments, use [Router](./router.md).

## Quick start

```html
<div data-ashlar-ajax>
	<nav>
		<a href="/reports/summary">Summary</a>
		<a href="/logout" data-ashlar-ajax="false">Log out</a>
	</nav>

	<main id="panel" aria-live="polite">
		<p>Select a report.</p>
	</main>
</div>
```

When `/reports/summary` responds with:

```json
{
	"title": "Summary report",
	"content": {
		"panel": "<p>Loaded via AJAX.</p>"
	}
}
```

Ashlar updates `document.title`, replaces `#panel` with the returned HTML, pushes `/reports/summary` to browser history, and emits `ashlar-ajax:success`.

## How it works

On click or submit inside `[data-ashlar-ajax]`, the component sends a request with `X-Requested-With: XMLHttpRequest` and `Accept: application/json`. If a `<meta name="csrf-token">` tag is present, its `content` is sent as `X-CSRF-TOKEN` (and appended as `_token` on `FormData` submits).

While in flight, the clicked link or submitted form gets `.ashlar-ajax--loading`, a temporary `<span class="ashlar-ajax-spinner">`, and disabled submit buttons. A newer `GET` request automatically aborts any earlier in-flight `GET` and emits `ashlar-ajax:aborted`. Non-`GET` requests are never aborted.

It deliberately skips:
- Elements carrying `data-ashlar-ajax="false"`.
- Forms carrying `data-ashlar-data-coordinator-scope` (logs a warning and skips).
- External links (`link.hostname !== window.location.hostname`) and links containing `#` in `href`.
- Clicks on nested controls inside a link (`button`, `input`, `select`, `textarea`, `label`, `summary`, `[role="button"]`, `[data-ashlar-sortable-handle]`).

It does **not** run constraint validation itself — pair it with [Validate](./validate.md) on `<form>`, which runs first and cancels submission before `ajax` fires.

## Examples

### Form submission with validation

`validate` checks fields before `ajax` sends the request; [UI Coordinator](./ui-coordinator.md) listens for `ashlar-ajax:success` and `ashlar-ajax:error` to show toasts.

```html
<form action="/api/profile" method="post" data-ashlar-ajax>
	<label>
		Display name
		<input type="text" name="name" required data-ashlar-validate>
	</label>
	<button type="submit" class="btn">Save</button>
</form>
```

### Opting out inside an AJAX region

```html
<div data-ashlar-ajax>
	<a href="/dashboard">Dashboard</a>
	<a href="/export.csv" data-ashlar-ajax="false">Download CSV</a>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-ajax` | container, `<a>`, `<form>` | presence \| `false` (author) | — | Enables AJAX interception on the element or its descendants; `"false"` excludes an element. |
| `data-ashlar-data-coordinator-scope` | `<form>` | string (author) | — | Excludes the form from `ajax` so the [Data Coordinator](./data-coordinator.md) handles submission. |

### Events

All events bubble (`bubbles: true`) and are dispatched on the triggering `<a>` or `<form>`.

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-ajax:before-start` | emits | **yes** | `{ method, url }` | Before sending `fetch`; `preventDefault()` cancels the request. |
| `ashlar-ajax:start` | emits | no | `{ method, url }` | After the request starts and loading classes are applied. |
| `ashlar-ajax:success` | emits | no | `{ method, url, data }` | HTTP `2xx` with valid JSON (or empty body). |
| `ashlar-ajax:error` | emits | no | `{ method, url, status, data, error }` | Non-2xx status, invalid JSON, or network error (`status: 0`). |
| `ashlar-ajax:complete` | emits | no | `{ method, url }` | After cleanup, following `success` or `error`. |
| `ashlar-ajax:aborted` | emits | no | `{ method, url }` | When a newer `GET` supersedes this in-flight `GET` (replaces `success`/`error`/`complete`). |

### JavaScript API

Available on the host element as `el.ashlarAjax`.

| Member | Description |
|---|---|
| `destroy()` | Removes attached `click` and `submit` listeners from links and forms inside the host. |

## Accessibility

Add `aria-live="polite"` to target containers whose `innerHTML` is replaced so screen readers announce updated content. Because `ajax` updates `document.title` when `data.title` is present, assistive tools also announce page changes after navigation.

## Common mistakes

- Returning raw HTML instead of JSON → JSON parsing fails and `ashlar-ajax:error` fires → return `{ "title": "...", "content": { "target-id": "<p>...</p>" } }`.
- Passing unsanitized user HTML in `data.content[targetId]` → `ajax` inserts server-rendered HTML fragments verbatim without client sanitization → escape/sanitize untrusted fields on the server before returning the fragment.
- Combining `data-ashlar-ajax` and `data-ashlar-data-coordinator-scope` on the same `<form>` → `ajax` skips the form → use only one transport path.
- Putting arbitrary values like `data-ashlar-ajax="sidebar"` → unsupported → use bare `data-ashlar-ajax` or `data-ashlar-ajax="false"`.

## Related

- [Router](./router.md) — client-side SPA routing with `<template>` outlets.
- [Form](./form.md) — populates forms and spoofs REST methods.
- [UI Coordinator](./ui-coordinator.md) — displays toast notifications on `ashlar-ajax:success` and `ashlar-ajax:error`.
