---
title: "6. Making it production-ready"
summary: Finish the User Management app with offline write queuing, modal bulk-delete confirmation, server error handling, accessibility checks, and automatic cleanup.
since: 3.0
category: Tutorial
order: 6
---

# 6. Making it production-ready

> **Series: Building an application with Ashlar (Part 6 of 6)**
> Previous: [5. Building a complete interface](./05-complete-interface.md)

To ship our User Management screen in a real enterprise environment, we need four final pieces:

1. **Offline survival** so edits made on spotty connections are queued and retried safely.
2. **Bulk deletion confirmation** using a blocking `Modal` rather than a tiny single-row button.
3. **Server & network error feedback** — both global toasts and field-level `422` validation messages.
4. **Accessibility, dev-mode verification, and clean teardown**.

## 1. Survive offline gaps with `API Queue`

Add one `<li data-ashlar-api-queue>` element inside `#users` from Part 4, plus an accessible status pill in `.page-header`:

```html
<ul data-ashlar-data-coordinator="users" id="users" hidden>
	<li
		data-ashlar-data-store
		id="users-store"
		data-ashlar-data-store-indexes="role,status"
		data-ashlar-data-store-search-fields="name,email">
	</li>
	<li data-ashlar-api-connector data-ashlar-api-path="/api/users" id="users-api"></li>
	<li data-ashlar-api-queue id="users-queue"></li>
</ul>

<!-- Inside .page-header -->
<span id="sync-status" class="badge outline hidden" role="status" aria-live="polite"></span>
```

With [API Queue](../components/api-queue.md) present:

- Every create, edit, or delete is saved to an IndexedDB outbox (`ashlar_api_queue`) before hitting the network.
- If a user creates a new member while offline and then edits that same member before reconnecting, `API Queue` sends the `POST` first, swaps the temporary `_temp_*` ID for the server's real ID (`resolve-create`), and then sends the `PUT` to the real URL in strict FIFO order.
- Transient network failures (`5xx` or offline) retry with exponential backoff (`2s` → `5s` → `15s` → `60s` → `300s`). If a session expires (`401`/`419`), the queue pauses cleanly without losing queued edits.

## 2. Confirm bulk deletes with a `Modal` (never in-place `Confirm`)

In Part 2 we used two-click [Confirm](../components/confirm.md) on individual row **Delete** buttons. For **bulk deletion** affecting multiple selected users at once, in-place two-click buttons are too easy to trigger accidentally — always show a [Modal](../components/modal.md) summarizing the impact:

```html
<dialog id="bulk-delete-modal" class="ashlar-modal" data-ashlar-modal>
	<form id="bulk-delete-form">
		<header>
			<h3>Remove selected members?</h3>
			<button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
		</header>
		<main>
			<p>
				You are about to remove <strong id="bulk-delete-count">0</strong> workspace members.
				This action cannot be undone.
			</p>
		</main>
		<footer class="form-actions">
			<button type="button" class="btn btn-outline" data-ashlar-modal-close>Cancel</button>
			<button type="submit" class="btn">Remove members</button>
		</footer>
	</form>
</dialog>
```

## 3. Complete `users-coordinator.js` with bulk delete, sync status & error handling

Let's finish our lightweight project coordinator from Parts 3 and 4 so it handles:

- Revealing `#bulk-delete-btn` whenever rows are selected (`ashlar-table:select`) and dispatching `ashlar-data-coordinator:request-bulk-delete` on confirmation.
- Updating `#sync-status` when offline writes are queued (`ashlar-api-queue:pending-count`).
- Surfacing persistent error toasts on `ashlar-data-coordinator:error` (`timeout: 0` so critical errors stay visible until dismissed) and highlighting field-level server errors (such as `"email already taken"`) via `ashlar-validate:set-custom`.

Add a custom error slot under `#user-email` in `#user-form` first:

```html
<p class="error hidden" data-ashlar-validate-error="serverConflict">
	This email address is already registered.
</p>
```

Then wire the complete `users-coordinator.js` (~60 lines total for the entire page!):

```js
(function () {
	const coordinator = document.getElementById('users');
	const tableEl = document.getElementById('users-table');
	const userModal = document.getElementById('user-modal');
	const emailInput = document.getElementById('user-email');
	const bulkBtn = document.getElementById('bulk-delete-btn');
	const bulkModal = document.getElementById('bulk-delete-modal');
	const bulkForm = document.getElementById('bulk-delete-form');
	const bulkCount = document.getElementById('bulk-delete-count');
	const syncStatus = document.getElementById('sync-status');

	if (!coordinator || !tableEl) return;

	function notify(type, title, message, timeout) {
		window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
			detail: { type, title, message, timeout }
		}));
	}

	// Clear any server conflict flag when the user edits the email input
	if (emailInput) {
		emailInput.addEventListener('input', () => {
			emailInput.dispatchEvent(new CustomEvent('ashlar-validate:clear-custom', {
				bubbles: true,
				detail: { error: 'serverConflict' }
			}));
		});
	}

	// 1. Single-row confirmed delete
	document.addEventListener('ashlar-table:row-action', (e) => {
		if (!e.detail || e.detail.table !== 'users') return;
		if (e.detail.action === 'delete') {
			coordinator.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-delete', {
				detail: { id: e.detail.record.id }
			}));
		}
	});

	// 2. Toggle bulk-delete button & count as row checkboxes change
	document.addEventListener('ashlar-table:select', (e) => {
		if (!e.detail || e.detail.table !== 'users' || !bulkBtn) return;
		bulkBtn.classList.toggle('hidden', e.detail.count === 0);
		if (bulkCount) bulkCount.textContent = String(e.detail.count);
	});

	// 3. Confirmed bulk delete from modal
	if (bulkForm) {
		bulkForm.addEventListener('submit', (e) => {
			e.preventDefault();
			const ids = Array.from(tableEl.ashlarTable?.selectedIds || []);
			if (!ids.length) return;

			coordinator.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-bulk-delete', {
				detail: { ids }
			}));
			tableEl.dispatchEvent(new CustomEvent('ashlar-table:request-clear-selection'));
			if (bulkModal) bulkModal.setAttribute('data-ashlar-modal', 'close');
		});
	}

	// 4. Close modal & notify on local store commits
	document.addEventListener('ashlar-data-store:created', (e) => {
		if (e.detail?.store !== 'users-store') return;
		if (userModal) userModal.setAttribute('data-ashlar-modal', 'close');
		notify('success', 'User created', `Added ${e.detail.record.name}.`);
	});

	document.addEventListener('ashlar-data-store:updated', (e) => {
		if (e.detail?.store !== 'users-store') return;
		if (userModal) userModal.setAttribute('data-ashlar-modal', 'close');
		notify('success', 'User updated', `Saved changes for ${e.detail.record.name}.`);
	});

	document.addEventListener('ashlar-data-store:deleted', (e) => {
		if (e.detail?.store !== 'users-store') return;
		notify('info', 'Removed', 'Workspace directory updated.');
	});

	// 5. Offline queue indicator
	document.addEventListener('ashlar-api-queue:pending-count', (e) => {
		if (!syncStatus || !e.detail) return;
		syncStatus.classList.toggle('hidden', e.detail.count === 0);
		syncStatus.textContent = e.detail.count > 0 ? `${e.detail.count} pending sync` : '';
	});

	// 6. Server & sync error feedback
	coordinator.addEventListener('ashlar-data-coordinator:error', (e) => {
		const status = e.detail?.meta?.status;
		if (status === 422 && emailInput && userModal) {
			userModal.setAttribute('data-ashlar-modal', 'open');
			emailInput.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', {
				bubbles: true,
				detail: { error: 'serverConflict' }
			}));
			emailInput.focus();
			return;
		}
		notify('error', 'Sync error', e.detail?.error?.message || 'Could not sync changes with the server.', 0);
	});
})();
```

## 4. Production checklist: diagnostics, accessibility & cleanup

Before shipping any Ashlar screen to production, run through four quick checks:

1. **Verify attribute contracts in development ([Debug](../components/debug.md)):**
   Temporarily add `<body data-ashlar-debug>` during local testing. Ashlar's contract verifier scans every `data-ashlar-*-for` target ID, every `data-ashlar-*-source` store binding, and every `data-ashlar-*` attribute name (flagging typos with suggested fixes). Remove `data-ashlar-debug` in production builds.
2. **Keyboard & screen-reader check:**
   - Press <kbd>/</kbd> to jump straight to search; <kbd>Tab</kbd> through sort buttons, filter popovers, and row actions; press <kbd>Escape</kbd> to dismiss popovers and modals cleanly with focus restored to their triggers.
   - Keep `aria-live="polite"` on `[data-ashlar-toast]`, `[data-ashlar-stat-card]`, and `#sync-status` so asynchronous updates are announced without interrupting focus.
3. **Automatic DOM teardown:**
   If this screen runs inside a Single-Page Application ([Router](../components/router.md)) or gets replaced by an [AJAX](../components/ajax.md) partial, Ashlar's shared lifecycle observer automatically calls `.destroy()` on `#users`, `#users-table`, `#status-filter-pop`, and every unmounted component — aborting in-flight `fetch()` requests and clearing timers with no manual `unmount()` boilerplate.
4. **Clear cached user data on sign-out:**
   Because [Data Store](../components/data-store.md) persists records in the browser's IndexedDB, always clear local caches in your application's logout handler so a shared computer never retains another user's cached directory:

   ```js
   await window.Ashlar.ashlarDataStore.clearAll();
   ```

## What you have learned

Look back at how the application came together across all six steps:

- **HTML stayed the interface** from Part 1 to Part 6 — no JSX rewrite, no parallel Virtual DOM tree.
- **UI control state stayed visible** on `data-ashlar-*` attributes, while records lived in `Data Store` and transient execution mechanics stayed inside runtime utilities.
- **Simple components stayed isolated**, and thin coordinators connected them through standard DOM events.

From here, explore the **[Architecture & catalog](../architecture-map.md)** whenever you need another building block — every module in Ashlar follows the exact same rules you just practiced.
