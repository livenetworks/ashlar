---
title: "3. Connecting components"
summary: Connect triggers, forms, modals, and toast notifications using Fill, UI Coordinator, and a 20-line event coordinator.
since: 3.0
category: Tutorial
order: 3
---

# 3. Connecting components

> **Series: Building an application with Ashlar (Part 3 of 6)**
> Previous: [2. Adding behavior](./02-adding-behavior.md)

In Part 2 we activated individual components. Now we need them to **work together**:

1. Clicking **Add user** should reset `#user-form` to blank fields and open `#user-modal` in `"new"` mode.
2. Clicking **Edit** on Ada's row should populate `#user-form` with Ada's details and open `#user-modal` in `"edit"` mode.
3. Saving or deleting a user should close any open modal and show a non-blocking **Toast** notification.

Let's see how Ashlar solves steps 1 and 2 declaratively in HTML, and how a tiny coordinator handles cross-component reactions.

## 1. Reset or prefill the form on button click (`Fill`)

[Fill](../components/fill.md) lets one `<button>` both open a modal (`data-ashlar-modal-for`) and populate or reset a form (`data-ashlar-fill-form`).

- On **Add user**, passing `data-ashlar-fill-form="user-form"` with **no** `data-ashlar-fill-*` field attributes sends `null` to `#user-form`, resetting previous edits cleanly:

```html
<button
	type="button"
	class="btn"
	data-ashlar-modal-for="user-modal"
	data-ashlar-modal-mode="new"
	data-ashlar-fill-form="user-form">
	<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-user-plus"></use></svg>
	Add user
</button>
```

- On an **Edit** button, adding `data-ashlar-fill-<field>` attributes passes `{ id, name, email, role, status }` into `#user-form` and opens `#user-modal` in `"edit"` mode in a single click:

```html
<button
	type="button"
	class="btn btn-sm btn-ghost"
	data-ashlar-modal-for="user-modal"
	data-ashlar-modal-mode="edit"
	data-ashlar-fill-form="user-form"
	data-ashlar-fill-id="1"
	data-ashlar-fill-name="Ada Lovelace"
	data-ashlar-fill-email="ada@example.org"
	data-ashlar-fill-role="Admin"
	data-ashlar-fill-status="active">
	Edit
</button>
```

When you click **Edit**, three independent components react without knowing about each other:

1. `Fill` dispatches `ashlar-fill` on `#user-form`.
2. `Form` fills `id`, `name`, `email`, `role`, and `status`, fires `input`/`change` events so `Validate` clears old errors, and rewrites `action` to `/api/users/1` with `_method="PUT"`.
3. `Modal` sets `data-ashlar-modal-mode="edit"` (switching the header to **Edit user**) and opens `<dialog>`.

## 2. Add a Toast container and `UI Coordinator`

Place a [Toast](../components/toast.md) live region near the top of `<body>` so notifications stack in the browser's top layer (even above open dialogs), and add `data-ashlar-ui-coordinator` ([UI Coordinator](../components/ui-coordinator.md)) to `<main>`:

```html
<ul
	id="ashlar-toast-container"
	data-ashlar-toast
	aria-live="polite"
	aria-atomic="false">
	<template data-ashlar-template="ashlar-toast-item">
		<li data-ashlar-toast-item data-ashlar-attr="class:type">
			<div class="icon">
				<ul>
					<li data-ashlar-toast-when="success">✓</li>
					<li data-ashlar-toast-when="error">✕</li>
					<li data-ashlar-toast-when="warn">!</li>
					<li data-ashlar-toast-when="info">i</li>
				</ul>
			</div>
			<section class="content">
				<header>
					<strong class="title" data-ashlar-field="title"></strong>
					<button type="button" data-ashlar-toast-close aria-label="Close">&times;</button>
				</header>
				<main class="body" data-ashlar-field="message"></main>
			</section>
		</li>
	</template>
</ul>

<div class="app-wrapper">
	<main class="app-main" data-ashlar-ui-coordinator>
		<!-- page content -->
	</main>
</div>
```

What `data-ashlar-ui-coordinator` gives you right away:

- **Deep-linkable modals:** Navigating to `users.html#user-modal` (or clicking `<a href="#user-modal">`) opens the dialog automatically, and closing the dialog cleans `#user-modal` out of the URL hash.
- **Server-rendered AJAX mediation:** If your project uses progressive server endpoints ([AJAX](../components/ajax.md) with `data-ashlar-ajax` on `<form>`), any `{ message: "User saved" }` JSON response automatically closes the parent modal and shows a success toast — zero custom script required.

## 3. Writing your own project coordinator

When your page uses local-first data stores (Parts 4–6) or custom UI reactions, you write a tiny **project coordinator**. Remember from [Core concepts](../concepts.md#5-coordinators-making-independent-components-work-together) what a coordinator does: **it listens to events from one component and tells neighboring components what to do next**.

First, design the behavior in plain pseudo-code:

```text
when users-store emits "created (record)":
    close user-modal
    show success toast ("Added " + record.name)

when users-store emits "updated (record)":
    close user-modal
    show success toast ("Saved changes for " + record.name)

when users-store emits "deleted":
    show info toast ("User removed")
```

Here is that exact coordinator in standard JavaScript (`users-coordinator.js`), ready for Part 4:

```js
(function () {
	const modal = document.getElementById('user-modal');

	function notify(type, title, message) {
		window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
			detail: { type, title, message }
		}));
	}

	document.addEventListener('ashlar-data-store:created', (e) => {
		if (!e.detail || e.detail.store !== 'users-store') return;
		if (modal) modal.setAttribute('data-ashlar-modal', 'close');
		notify('success', 'User created', `Added ${e.detail.record.name}.`);
	});

	document.addEventListener('ashlar-data-store:updated', (e) => {
		if (!e.detail || e.detail.store !== 'users-store') return;
		if (modal) modal.setAttribute('data-ashlar-modal', 'close');
		notify('success', 'User updated', `Saved changes for ${e.detail.record.name}.`);
	});

	document.addEventListener('ashlar-data-store:deleted', (e) => {
		if (!e.detail || e.detail.store !== 'users-store') return;
		notify('info', 'User removed', 'The member has been removed from the workspace.');
	});
})();
```

Notice how clean the boundaries remain:

- Neither `Modal`, `Form`, `Toast`, nor `Data Store` was modified or subclassed.
- Every command travels through a DOM attribute (`setAttribute('data-ashlar-modal', 'close')`) or a `CustomEvent` (`ashlar-toast:enqueue`).

## Next step

Right now our two table rows are still hardcoded in HTML. Continue to **[4. Working with data](./04-working-with-data.md)** to add a local-first `Data Store`, `API Connector`, and `Data Coordinator` so creating, editing, and deleting users works end to end.
