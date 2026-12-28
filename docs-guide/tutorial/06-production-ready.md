---
title: "6. Making it production-ready"
summary: Finish the User Management app with offline write queuing, modal bulk-delete confirmation, verified server error handling, accessibility checks, and cleanup.
since: 3.0
category: Tutorial
order: 6
---

# 6. Making it production-ready

> **Series: Building an application with Ashlar (Part 6 of 6)**
> Previous: [5. Building a complete interface](./05-complete-interface.md)

To ship our User Management screen in a real enterprise environment, we will add four finishing touches to `users.html` and `users-coordinator.js`:

1. **Offline survival** (`API Queue`) so edits made on unstable connections are queued and retried safely.
2. **Bulk deletion confirmation** using a blocking `Modal` rather than a single-row button.
3. **Server & network error handling** — both inline `422` field errors and persistent error toasts.
4. **Development contract checks, accessibility, and logout cleanup**.

## 1. Survive offline gaps with `API Queue`

- **Add this** `<li data-ashlar-api-queue>` inside `#users-coordinator` from Part 4 (keep `#users` and `#users-api`):

```html
<ul data-ashlar-data-coordinator="users" id="users-coordinator" hidden>
	<!-- Keep #users (data-store) and #users-api (api-connector) from Part 4 -->
	<li data-ashlar-api-queue id="users-queue"></li>
</ul>
```

- **Add this** sync badge inside `.page-header` (right next to the **Guidelines** button):

```html
<span id="sync-status" class="badge outline hidden" role="status" aria-live="polite"></span>
```

**What this enables:** [API Queue](../components/api-queue.md) records every create, edit, and delete in an IndexedDB outbox before sending it over HTTP. If a user creates a member offline and immediately edits that member, the queue sends the `POST` first when connectivity returns, swaps the temporary `_temp_*` ID for the server's real ID, and then sends the `PUT` in FIFO order. Transient `5xx`/network errors retry with exponential backoff; `401`/`419` session expirations pause the queue without losing edits.

## 2. Add a bulk-delete `Modal` and a server field-error slot

In Part 2 we used in-place [Confirm](../components/confirm.md) for deleting a *single* row. Deleting *multiple* selected rows at once has much higher impact, so always require an explicit [Modal](../components/modal.md) summarizing what will be removed.

- **Add this** second `<dialog>` right below `#user-modal` in `users.html`:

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

- **Add this** custom validation message inside `#user-email`'s `[data-ashlar-validate-errors]` container in `#user-form` (keep `valueMissing` and `typeMismatch` from Part 2):

```html
<p class="error hidden" data-ashlar-validate-error="serverConflict">
	This email address is already registered.
</p>
```

## 3. Complete `users-coordinator.js`

Compared with Parts 3–5, we are adding four small event blocks to `users-coordinator.js`:

- **Keep from Parts 3–5:** Modal close on local commit (`ashlar-data-store:created` / `:updated`), verified success toasts on server confirmation (`ashlar-api-connector:created` / `:updated` / `:deleted`), and single-row `edit` / `delete` handling.
- **Add in Part 6:**
  1. Show/hide `#bulk-delete-btn` as checkboxes change (`ashlar-table-select:change`) and submit `ashlar-data-coordinator:request-bulk-delete` from `#bulk-delete-form` (plus toast on `ashlar-api-connector:bulk-deleted`).
  2. Update `#sync-status` whenever queued offline writes change (`ashlar-api-queue:pending-count`).
  3. Catch HTTP `422` conflicts on `ashlar-api-connector:error` (`e.detail.status === 422`), re-open `#user-modal`, and highlight `#user-email` via `ashlar-validate:set-custom`.
  4. Catch remaining connector, store, or exhausted-queue failures (`ashlar-data-coordinator:error`) and show a persistent error toast (`timeout: 0`).

**Replace** the entire contents of `users-coordinator.js` with this complete final file:

```js
(function () {
	const coordinator = document.getElementById('users-coordinator');
	const tableEl = document.getElementById('users-table');
	const userModal = document.getElementById('user-modal');
	const userForm = document.getElementById('user-form');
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

	// Clear any server conflict error as soon as the user edits the email field
	if (emailInput) {
		emailInput.addEventListener('input', () => {
			emailInput.dispatchEvent(new CustomEvent('ashlar-validate:clear-custom', {
				bubbles: true,
				detail: { error: 'serverConflict' }
			}));
		});
	}

	// 1. Single-row edit & confirmed delete (from Parts 4–5)
	document.addEventListener('ashlar-table:row-action', (e) => {
		if (!e.detail || e.detail.table !== 'users') return;

		if (e.detail.action === 'edit' && userForm && userModal) {
			window.Ashlar.ashlarFill(userForm, e.detail.record);
			userModal.setAttribute('data-ashlar-modal-mode', 'edit');
			userModal.setAttribute('data-ashlar-modal', 'open');
		}

		if (e.detail.action === 'delete') {
			coordinator.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-delete', {
				detail: { id: e.detail.record.id }
			}));
		}
	});

	// 2. Bulk selection & modal-confirmed bulk delete (new in Part 6)
	document.addEventListener('ashlar-table-select:change', (e) => {
		if (!e.detail || e.detail.table !== 'users' || !bulkBtn) return;
		bulkBtn.classList.toggle('hidden', e.detail.count === 0);
		if (bulkCount) bulkCount.textContent = String(e.detail.count);
	});

	if (bulkForm) {
		bulkForm.addEventListener('submit', (e) => {
			e.preventDefault();
			const ids = Array.from(tableEl.ashlarTableSelect?.selectedIds || []);
			if (!ids.length) return;

			coordinator.dispatchEvent(new CustomEvent('ashlar-data-coordinator:request-bulk-delete', {
				detail: { ids }
			}));
			tableEl.dispatchEvent(new CustomEvent('ashlar-table-select:request-clear'));
			if (bulkModal) bulkModal.setAttribute('data-ashlar-modal', 'close');
		});
	}

	// 3. Local commit -> close dialog right away (from Part 3)
	function closeOnLocalCommit(e) {
		if (e.detail?.store !== 'users') return;
		if (userModal) userModal.setAttribute('data-ashlar-modal', 'close');
	}
	document.addEventListener('ashlar-data-store:created', closeOnLocalCommit);
	document.addEventListener('ashlar-data-store:updated', closeOnLocalCommit);

	// 4. Server confirmation -> show verified success toasts (from Part 3 + bulk-deleted)
	coordinator.addEventListener('ashlar-api-connector:created', (e) => {
		if (!e.detail?.record) return;
		notify('success', 'User created', `Added ${e.detail.record.name}.`);
	});
	coordinator.addEventListener('ashlar-api-connector:updated', (e) => {
		if (!e.detail?.record) return;
		notify('success', 'User updated', `Saved changes for ${e.detail.record.name}.`);
	});
	coordinator.addEventListener('ashlar-api-connector:deleted', () => {
		notify('info', 'User removed', 'The member has been removed from the workspace.');
	});
	coordinator.addEventListener('ashlar-api-connector:bulk-deleted', (e) => {
		const count = e.detail?.ids?.length || 0;
		notify('info', 'Members removed', `Removed ${count} selected members.`);
	});

	// 5. Offline queue pending badge (new in Part 6)
	coordinator.addEventListener('ashlar-api-queue:pending-count', (e) => {
		if (!syncStatus || !e.detail) return;
		syncStatus.classList.toggle('hidden', e.detail.count === 0);
		syncStatus.textContent = e.detail.count > 0 ? `${e.detail.count} pending sync` : '';
	});

	// 6. Server validation (422) & sync error feedback (new in Part 6)
	coordinator.addEventListener('ashlar-api-connector:error', (e) => {
		if (e.detail?.status === 422 && emailInput && userModal) {
			userModal.setAttribute('data-ashlar-modal', 'open');
			emailInput.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', {
				bubbles: true,
				detail: { error: 'serverConflict' }
			}));
			emailInput.focus();
			return;
		}
		notify('error', 'Request failed', e.detail?.error || 'The server could not process the request.', 0);
	});

	coordinator.addEventListener('ashlar-data-coordinator:error', (e) => {
		if (e.detail?.operation === 'connector-error') return; // already handled above
		const msg = e.detail?.error?.message || String(e.detail?.error || 'Local sync failed.');
		notify('error', 'Sync error', msg, 0);
	});
})();
```

**Expected result:**

- Checking two users reveals **Delete selected**, opens `#bulk-delete-modal` showing `"2 workspace members"`, and clears selection once submitted.
- Going offline in DevTools Network tab turns on `"1 pending sync"` in `.page-header` when you add a user; switching back online drains the queue and triggers the `"User created"` toast once the server confirms.
- A `422` response re-opens `#user-modal` and focuses `#user-email` with `"This email address is already registered."` inline.

## 4. Production checklist: diagnostics, accessibility & logout cleanup

1. **Run the DOM contract verifier during development ([Debug](../components/debug.md)):**
   Temporarily add `<body data-ashlar-debug>` while testing locally. Ashlar verifies every `data-ashlar-*-for` target ID, every `data-ashlar-*-source` store reference (`"users"`), and every `data-ashlar-*` attribute name for typos — reporting `0` issues on the markup we built. Remove `data-ashlar-debug` before deploying to production.
2. **Keyboard & assistive-technology check:**
   - Press <kbd>/</kbd> to focus search, <kbd>Tab</kbd> through sort buttons, filter popovers, and row actions, and <kbd>Escape</kbd> to close popovers and modals with focus restored to their triggers.
   - Keep `aria-live="polite"` on `[data-ashlar-toast]`, `[data-ashlar-stat-card]`, and `#sync-status`.
3. **Automatic teardown on navigation:**
   When a view is unmounted by [Router](../components/router.md) or replaced by an [AJAX](../components/ajax.md) swap, Ashlar's shared lifecycle observer calls `.destroy()` automatically on every removed component — aborting in-flight `fetch()` calls and clearing timers.
4. **Clear IndexedDB caches on sign-out:**
   Because [Data Store](../components/data-store.md) persists records in the browser's IndexedDB, call `clearAll()` in your logout flow so shared workstations never retain another user's cached directory:

   ```js
   await window.Ashlar.ashlarDataStore.clearAll();
   ```

## What you have built

Across six short steps, you started with plain HTML and arrived at an offline-capable enterprise User Management interface — without a Virtual DOM, without component imports, and with ~110 lines of clean project coordinator JavaScript. Whenever you need another building block, head to the **[Architecture & catalog](../architecture-map.md)**.
