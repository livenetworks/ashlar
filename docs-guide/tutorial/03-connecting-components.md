---
title: "3. Connecting components"
summary: Connect triggers, forms, modals, and toast notifications using Fill, UI Coordinator, and a small project coordinator.
since: 3.0
category: Tutorial
order: 3
---

# 3. Connecting components

> **Series: Building an application with Ashlar (Part 3 of 6)**
> Previous: [2. Adding behavior](./02-adding-behavior.md)

In Part 2 we activated individual components. Now we need them to **work together**:

1. Clicking **Add user** should clear previous form values and open `#user-modal` in `"new"` mode.
2. Clicking **Edit** on Ada's row should prefill `#user-form` with Ada's details and open `#user-modal` in `"edit"` mode.
3. Completing an action should close any open modal and show a non-blocking **Toast** notification.

## 1. Reset or prefill the form on click (`Fill`)

[Fill](../components/fill.md) lets one `<button>` both open `#user-modal` and populate (or reset) `#user-form`.

- **Replace** the **Add user** button in `.page-header` to add `data-ashlar-fill-form="user-form"` with **no** `data-ashlar-fill-*` field attributes — passing `null` so the form resets cleanly:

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

- **Replace** Ada's **Edit** button in `<tbody>` to pass field values alongside `data-ashlar-modal-mode="edit"`:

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

**Expected result:** Clicking **Edit** fills `#user-form`, clears any stale validation errors, rewrites `action` to `/api/users/1` with `_method="PUT"`, switches the dialog title to **Edit user**, and opens `#user-modal`. Clicking **Add user** afterwards resets every field and switches the title back to **Add user**.

## 2. Add a Toast region and `UI Coordinator`

**Add this** [Toast](../components/toast.md) live region as the first child of `<body>`, and add `data-ashlar-ui-coordinator` ([UI Coordinator](../components/ui-coordinator.md)) onto `<main class="app-main">`:

```html
<body>
	<!-- Add this: top-layer toast container -->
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
		<!-- Update <main>: add data-ashlar-ui-coordinator -->
		<main class="app-main" data-ashlar-ui-coordinator>
			<!-- Keep all content from Part 2 -->
		</main>
	</div>
</body>
```

**Expected result:** Opening `users.html#user-modal` now opens the dialog automatically from the URL hash, and closing the dialog strips `#user-modal` from the URL. *(If your project submits forms directly to a server with `data-ashlar-ajax`, `UI Coordinator` also turns `{ message: "..." }` responses into toasts and closes the parent modal automatically.)*

## 3. Built-in coordinators vs. your project coordinator

Notice an important architectural distinction before we write our first script:

- **Built-in coordinators** (`UI Coordinator`, and in Parts 4–5 `Data Coordinator` and `Table Coordinator`) handle **standard, reusable mechanics** shared across every screen — hash routing, store-to-API syncing, or clearing table filters.
- **Project coordinators** are small application scripts (~20–60 lines) that own **your screen's domain workflow** — deciding when `#user-modal` closes, which toast message makes sense for your users, and how row actions behave. Built-in coordinators do **not** replace project coordinators; they remove the low-level plumbing so your project coordinator stays short and readable.

Let's sketch our project coordinator (`users-coordinator.js`) in pseudo-code first, keeping a clean separation between **local UI responsiveness** (closing the dialog when the local store accepts the form) and **server confirmation** (showing a `"User created"` / `"User updated"` toast only after the server confirms the write):

```text
when users store commits a local create or update:
    close user-modal so the updated directory is visible right away

when users-api confirms "created (record)" from the server:
    show success toast ("Added " + record.name)

when users-api confirms "updated (record)" from the server:
    show success toast ("Saved changes for " + record.name)

when users-api confirms "deleted" from the server:
    show info toast ("Member removed")
```

**Add this** as `users-coordinator.js` and load it with `<script src="./users-coordinator.js" defer></script>` right after `ashlar.iife.js`:

```js
(function () {
	const modal = document.getElementById('user-modal');

	function notify(type, title, message) {
		window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
			detail: { type, title, message }
		}));
	}

	// 1. Local commit -> dismiss the modal immediately
	function closeModalOnLocalCommit(e) {
		if (e.detail?.store !== 'users') return;
		if (modal) modal.setAttribute('data-ashlar-modal', 'close');
	}
	document.addEventListener('ashlar-data-store:created', closeModalOnLocalCommit);
	document.addEventListener('ashlar-data-store:updated', closeModalOnLocalCommit);

	// 2. Server confirmation -> show verified success notifications
	document.addEventListener('ashlar-api-connector:created', (e) => {
		if (!e.detail?.record) return;
		notify('success', 'User created', `Added ${e.detail.record.name}.`);
	});

	document.addEventListener('ashlar-api-connector:updated', (e) => {
		if (!e.detail?.record) return;
		notify('success', 'User updated', `Saved changes for ${e.detail.record.name}.`);
	});

	document.addEventListener('ashlar-api-connector:deleted', () => {
		notify('info', 'User removed', 'The member has been removed from the workspace.');
	});
})();
```

Notice how clean the boundaries remain: every command travels through a DOM attribute (`setAttribute('data-ashlar-modal', 'close')`) or a `CustomEvent` (`ashlar-toast:enqueue`), with zero imports between components.

## Next step

Right now our two table rows are still hardcoded in HTML. Continue to **[4. Working with data](./04-working-with-data.md)** to add a local-first `Data Store`, `API Connector`, and `Data Coordinator` so creating, editing, and deleting users works end to end.
