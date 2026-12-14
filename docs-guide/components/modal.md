---
title: Modal
summary: Accessible dialogs built on the native <dialog> element.
since: 3.0
category: UI Components
order: 11
---

# Modal

> A modal is a native `<dialog>` with `data-ashlar-modal`. Buttons open and close it; Ashlar keeps the open/closed state in the attribute, locks page scroll and moves focus for you.

## When to use it

- Short, focused tasks that must be finished or dismissed: editing a record, confirming a bulk action.
- For a single low-impact action (deleting one table row) prefer in-place confirmation (`confirm`) instead. Bulk or high-impact actions should always use a modal that lists what is affected.

## Quick start

```html
<button type="button" data-ashlar-modal-for="hello">Open</button>

<dialog class="ashlar-modal" data-ashlar-modal id="hello">
	<form>
		<header>
			<h3>Hello</h3>
			<button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
		</header>
		<main><p>Modal content goes here.</p></main>
		<footer>
			<button type="button" data-ashlar-modal-close>Close</button>
		</footer>
	</form>
</dialog>
```

## How it works

The `data-ashlar-modal` attribute is the single source of truth: `"open"` or `"close"`. Changing it (by a trigger, by script, or by pressing <kbd>Escape</kbd>) calls the native `showModal()` / `close()`. Focus trapping comes from the browser; Ashlar focuses the first suitable field and toggles `.ashlar-modal-open` on `<body>`.

The modal does **not** submit forms or close itself after a successful save — that is the job of your coordinator, which listens to the events below.

## Examples

### One dialog for "new" and "edit"

Triggers pass a mode; elements with `data-ashlar-modal-when` are shown only in the matching mode.

```html
<button type="button" data-ashlar-modal-for="user-modal" data-ashlar-modal-mode="new" data-ashlar-fill-form="user-form">Add user</button>

<dialog class="ashlar-modal" data-ashlar-modal data-ashlar-modal-mode="new" id="user-modal">
	<form id="user-form" data-ashlar-form>
		<header>
			<h3>
				<span data-ashlar-modal-when="new">Add user</span>
				<span data-ashlar-modal-when="edit">Edit user</span>
			</h3>
		</header>
		<main><label>Name <input type="text" name="name" autofocus></label></main>
		<footer>
			<button type="button" data-ashlar-modal-close>Cancel</button>
			<button type="submit">Save</button>
		</footer>
	</form>
</dialog>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-modal` | `<dialog>` | `open` \| `close` | — | Open/closed state. |
| `data-ashlar-modal-for` | trigger | modal `id` | — | Binds a trigger to a modal. |
| `data-ashlar-modal-close` | any child | presence | — | Closes the surrounding modal on click. |
| `data-ashlar-modal-mode` | `<dialog>` | `new` \| `edit` | `new` | Form mode; drives `data-ashlar-modal-when`. |
| `data-ashlar-modal-when` | child | `new` \| `edit` | — | Visible only in the matching mode. |

### Events

All events bubble; `detail` is `{ modalId, target }` for the ones the modal emits.

| Event | Direction | Cancelable | When |
|---|---|---|---|
| `ashlar-modal:request-open` | listens | no | Ask a modal to open. |
| `ashlar-modal:request-close` | listens | no | Ask a modal to close. |
| `ashlar-modal:before-open` | emits | **yes** | State becomes `open`, before focus/styles. |
| `ashlar-modal:open` | emits | no | Open, scroll locked, focus set. |
| `ashlar-modal:before-close` | emits | **yes** | Close requested; `preventDefault()` keeps it open. |
| `ashlar-modal:close` | emits | no | Closed, scroll lock released. |

### JavaScript API

Available on the element as `dialog.ashlarModal`.

| Member | Description |
|---|---|
| `isOpen` | `true` while open. |
| `open()` / `close()` / `toggle()` | Write the attribute. |
| `destroy()` | Remove listeners and release the scroll lock. |

## Accessibility

`<dialog>` provides focus trapping, the modal role and <kbd>Escape</kbd>. Give the dialog a heading, and an `aria-label` on icon-only close buttons.

## Common mistakes

- Expecting the modal to close after a successful submit → close it from your coordinator on the success event.
- Using a checkbox to hold open/closed state → use the `data-ashlar-modal` attribute.

## Related

- Full agent-oriented reference: `docs-mcp/components/modal.md`.
