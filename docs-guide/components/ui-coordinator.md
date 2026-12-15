---
title: UI Coordinator
summary: Connects global URL hash modal links, modal close hash cleanup, and AJAX/upload server messages to modals and toast notifications without coupling to form internals.
since: 3.0
category: Coordinators
order: 14
---

# UI Coordinator

> **Coordinator** — Place `data-ashlar-ui-coordinator` on your page shell (`<main data-ashlar-ui-coordinator>`) to keep `#modal-id` URL hashes and anchor links synchronized with [`modal`](./modal.md), dismiss persistent shell [`dropdown`](./dropdown.md) / [`popover`](./popover.md) overlays and mobile [`toggle`](./toggle.md) drawers on client route changes or modal opens, close parent modals cleanly when [`ajax`](./ajax.md) forms succeed, and forward server `data.message` responses to [`toast`](./toast.md).

## When to use it

- App shells combining hash-linkable [`modal`](./modal.md) dialogs, [`ajax`](./ajax.md) modal forms, [`upload`](./upload.md) controls, and [`toast`](./toast.md) feedback banners with zero boilerplate page scripts.
- Skip on simple static pages with no AJAX forms or hash-addressable modals.
- Keep data-backed CRUD wiring in [`data-coordinator`](./data-coordinator.md) (do not expect `ui-coordinator` to resolve `data-store` queries).

## Quick start

Put `data-ashlar-ui-coordinator` on your layout's `<main>` alongside a `<ul data-ashlar-toast>` container:

```html
<main data-ashlar-ui-coordinator>
	<a href="#invite-modal" class="btn">Invite user</a>

	<dialog id="invite-modal" class="ashlar-modal" data-ashlar-modal>
		<form action="/api/invites" method="POST" data-ashlar-ajax>
			<header>
				<h3>Invite user</h3>
				<button type="button" data-ashlar-modal-close aria-label="Close">×</button>
			</header>
			<main>
				<div class="form-element">
					<label for="invite-email">Email</label>
					<input id="invite-email" type="email" name="email" required>
				</div>
			</main>
			<footer>
				<button type="button" class="btn btn-outline" data-ashlar-modal-close>Cancel</button>
				<button type="submit" class="btn">Send invite</button>
			</footer>
		</form>
	</dialog>
</main>
```

## How it works

`ui-coordinator` registers thin global listeners on `document` and `window` for shared application UI concerns while remaining strictly blind to internal form fields or validation rules:

1. **Modal hash navigation:** Clicking any same-tab `<a href="#modalId">` anchor whose namespace matches a mounted `[data-ashlar-modal]` element updates the hash via `hashSet` and dispatches `ashlar-modal:request-open`. It performs the same `location.hash` check after initial boot (waiting for any [`include`](./include.md) partials to finish loading), whenever a new `[data-ashlar-modal]` dialog is mounted into the DOM, on `hashchange`, and after [`router`](./router.md) transitions (`ashlar-router:navigated`). Listening to `ashlar-modal:close` removes any matching hash key via `hashSet(modal.id, null)` so closing a modal clears its URL segment cleanly (`[data-ashlar-modal-for]` buttons remain handled directly by `modal`).
2. **AJAX success mediation (`ashlar-ajax:success`):** If the server JSON includes `data.message` (either a string or `{ type, title, body }`), `ui-coordinator` dispatches `ashlar-toast:enqueue` on `window` (defaulting `type` to `"success"`). If the AJAX event originated inside an open `[data-ashlar-modal]`, it also clears the modal's URL hash and dispatches `ashlar-modal:request-close`.
3. **AJAX & upload error mediation (`ashlar-ajax:error`, `ashlar-upload:error`):** Forward server `data.message` (default `type: "error"`) or upload `detail.message` to `ashlar-toast:enqueue` while leaving any open modal visible so field errors remain accessible.
4. **Shell overlay & mobile drawer dismissal:** On non-hydration [`router`](./router.md) transitions (`ashlar-router:navigated` when `!detail.isHydration`), `ui-coordinator` closes any open `[data-ashlar-dropdown]` or `[data-ashlar-popover="open"]` overlays left mounted in `data-ashlar-route-keep` regions (such as persistent headers) and closes open mobile app-shell drawers (`.app-sidebar[data-ashlar-toggle="open"]` or scrim-paired `<aside>`) below `768px` when the primary region swaps. Similarly, when a modal opens (`ashlar-modal:open`), it closes any open dropdowns or popovers outside that modal while preserving overlays nested inside the dialog itself.

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-ui-coordinator` *(author)* | Page shell container (`<main>`) | Marker | — | Enables component discovery marker for application UI mediation. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `click`, `hashchange` | *(listens on `document` / `window`)* | — | Intercepts `<a href="#modalId">` and URL hash changes to open matching `[data-ashlar-modal]` dialogs. |
| `ashlar-router:navigated` | *(listens on `document`)* | `{ path, fullPath, params, query, target, region, isHydration }` | Re-checks `location.hash` for modals and (when `!isHydration`) closes open shell dropdowns/popovers and mobile app-shell drawers. |
| `ashlar-modal:open` | *(listens on `document`)* | `{ modalId, target }` | Closes any open dropdowns or popovers outside the opening modal. |
| `ashlar-modal:close` | *(listens on `document`)* | `{ target }` | Removes any URL hash entry matching `modal.id` when the dialog closes. |
| `ashlar-ajax:success` | *(listens on `document`)* | `{ data }` | Forwards `data.message` to `ashlar-toast:enqueue`, closes enclosing modal, and clears its URL hash. |
| `ashlar-ajax:error` | *(listens on `document`)* | `{ data }` | Forwards error `data.message` to `ashlar-toast:enqueue` while leaving modals open. |
| `ashlar-upload:error` | *(listens on `document`)* | `{ message }` | Dispatches an error toast with `detail.message`. |
| `ashlar-modal:request-open` / `request-close` | Emits *(on target modal)* | `{}` | Opens hash-matched modals or closes an enclosing modal on AJAX success. |
| `ashlar-dropdown:request-close` / `ashlar-popover:request-close` | Emits *(on open overlay)* | `{}` | Dismisses open dropdowns and popovers on SPA route swaps or when a modal opens outside them. |
| `ashlar-toggle:request-close` | Emits *(on mobile drawer)* | `{}` | Closes mobile `.app-sidebar` / scrim-paired `<aside>` drawers after primary SPA route navigation below `768px`. |
| `ashlar-toast:enqueue` | Emits *(on `window`)* | `{ type, title, message }` | Displays toast notifications returned by server or upload errors. |

### JavaScript API

Instance attached at `el.ashlarUiCoordinator` (global listeners remain module-wide once loaded).

| Member | Description |
|---|---|
| `destroy()` | Deletes the `el.ashlarUiCoordinator` instance marker from the element. |

## Accessibility

- Hash links targeting modals (`<a href="#id">`) keep focus and return-to-trigger behaviors managed inside [`modal`](./modal.md).
- AJAX errors leave modals open so inline [`validate`](./validate.md) messages stay focusable and readable.

## Common mistakes

- Forgetting to include a `<ul data-ashlar-toast>` container + `<template data-ashlar-template="ashlar-toast-item">` on pages where `ui-coordinator` runs → server messages dispatch `ashlar-toast:enqueue`, which logs `[ashlar-toast] No toast container found` if no toast container exists.
- Expecting `ui-coordinator` to synthesize custom client success strings when the server omits `data.message` → `ui-coordinator` only creates toasts when `data.message` (or `upload:error`'s `detail.message`) is present.

## Related

- [Modal](./modal.md) — dialog lifecycle opened/closed by URL hashes and AJAX submits.
- [Toast](./toast.md) — displays notifications dispatched by `ui-coordinator`.
- [AJAX](./ajax.md) and [Upload](./upload.md) — emit the success/error lifecycle events mediated here.
- [Hash](./hash.md) — underlying URL fragment parser and updater.
- [Router](./router.md) and [Include](./include.md) — client-side route swaps and deferred HTML partials whose mounted modals synchronize with `location.hash`.
- [Dropdown](./dropdown.md), [Popover](./popover.md), and [Toggle](./toggle.md) — persistent shell overlays and mobile drawers dismissed automatically across SPA navigation and modal opens.
