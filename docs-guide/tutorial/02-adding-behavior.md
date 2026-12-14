---
title: "2. Adding behavior"
summary: Turn static HTML into working collapsible panels, dialogs, validated forms, formatted dates, icons, and two-click delete buttons using declarative attributes.
since: 3.0
category: Tutorial
order: 2
---

# 2. Adding behavior

> **Series: Building an application with Ashlar (Part 2 of 6)**
> Previous: [1. The HTML foundation](./01-html-foundation.md)

In Part 1 we wrote plain semantic HTML. Now we will activate five interactive behaviors (plus icons and email protection) on `users.html` — **without writing a single line of JavaScript** — by adding `data-ashlar-*` attributes to elements we already have.

## 1. Expand and collapse the guidelines (`Toggle`)

**Replace** the **Guidelines** button and `#team-guidelines` section from Part 1 so they connect via [Toggle](../components/toggle.md):

```html
<!-- In .page-header: add data-ashlar-toggle-for -->
<button type="button" class="btn btn-outline" data-ashlar-toggle-for="team-guidelines">
	Guidelines
</button>

<!-- Target section: add data-ashlar-toggle="close" -->
<section id="team-guidelines" data-ashlar-toggle="close" class="collapsible">
	<div class="collapsible-body">
		<article class="card">
			<h2>Role guidelines</h2>
			<p>Assign <strong>Admin</strong> only to members who manage billing or security settings.</p>
		</article>
	</div>
</section>
```

**Expected result:** The guidelines panel now starts collapsed (`data-ashlar-toggle="close"`). Clicking **Guidelines** flips the attribute between `"close"` and `"open"` and keeps `aria-expanded` updated for screen readers.

## 2. Open and close the user dialog (`Modal` and `Form`)

**Replace** the **Add user** button and the `<dialog id="user-modal">` shell from Part 1 to wire [Modal](../components/modal.md), [Icon](../components/icon.md), and [Form](../components/form.md):

```html
<!-- In .page-header: add icon + modal trigger attributes -->
<button
	type="button"
	class="btn"
	data-ashlar-modal-for="user-modal"
	data-ashlar-modal-mode="new">
	<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-user-plus"></use></svg>
	Add user
</button>

<!-- Dialog: add data-ashlar-modal, mode switching, close triggers, and data-ashlar-form -->
<dialog id="user-modal" class="ashlar-modal" data-ashlar-modal data-ashlar-modal-mode="new">
	<form
		id="user-form"
		data-ashlar-form
		action="/api/users"
		method="post"
		data-ashlar-form-action-edit="/api/users/:id">
		<header>
			<h3>
				<span data-ashlar-modal-when="new">Add user</span>
				<span data-ashlar-modal-when="edit">Edit user</span>
			</h3>
			<button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
		</header>
		<main>
			<!-- Keep <input type="hidden" name="id"> and role/status <select> fields from Part 1 -->
			<!-- Replace the name and email .form-element blocks in Step 3 below -->
		</main>
		<footer class="form-actions">
			<button type="button" class="btn btn-outline" data-ashlar-modal-close>Cancel</button>
			<button type="submit" class="btn">Save user</button>
		</footer>
	</form>
</dialog>
```

**Expected result:**

- `#ashlar-icon-user-plus` loads automatically into a `localStorage`-cached SVG sprite.
- Clicking **Add user** sets `data-ashlar-modal="open"`, opens native `<dialog>`, locks background scroll, and focuses the first input.
- Clicking **Cancel**, **&times;**, or pressing <kbd>Escape</kbd> closes the dialog and returns focus to **Add user**.
- `data-ashlar-form` and `data-ashlar-form-action-edit="/api/users/:id"` prepare the form so filling it with an existing record later will switch its URL and `_method="PUT"` automatically.

## 3. Add inline field validation (`Validate`)

**Replace** the `name` and `email` `.form-element` blocks inside `#user-form` with inline [Validate](../components/validate.md) containers mapped to standard HTML5 `ValidityState` keys (`valueMissing`, `tooShort`, `typeMismatch`):

```html
<div class="form-element">
	<label for="user-name">Full name</label>
	<input id="user-name" name="name" type="text" required minlength="2" data-ashlar-validate>
	<div data-ashlar-validate-errors>
		<p class="error hidden" data-ashlar-validate-error="valueMissing">Full name is required.</p>
		<p class="error hidden" data-ashlar-validate-error="tooShort">Enter at least 2 characters.</p>
	</div>
</div>

<div class="form-element">
	<label for="user-email">Work email</label>
	<input id="user-email" name="email" type="email" required data-ashlar-validate>
	<div data-ashlar-validate-errors>
		<p class="error hidden" data-ashlar-validate-error="valueMissing">Work email is required.</p>
		<p class="error hidden" data-ashlar-validate-error="typeMismatch">Enter a valid email address.</p>
	</div>
</div>
```

**Expected result:** Untouched fields stay clean on open. Submitting early or leaving an invalid input blocks submit, reveals the matching HTML error message, sets `aria-invalid="true"`, and focuses the first invalid field.

## 4. Format dates, guard row deletes, and protect contact emails (`Date`, `Confirm`, `Obfuscator`)

**Replace** the table rows and `.app-footer` from Part 1 to add locale date formatting ([Date](../components/date.md)), two-click row confirmation ([Confirm](../components/confirm.md)), and anti-scraper email decoding ([Obfuscator](../components/obfuscator.md)):

```html
<!-- Inside <tbody>: enhance <time> and Delete buttons on both rows -->
<tr>
	<td>Ada Lovelace</td>
	<td>Admin</td>
	<td><span class="badge">active</span></td>
	<td><time datetime="2026-02-14" data-ashlar-date="medium">2026-02-14</time></td>
	<td>
		<button type="button" class="btn btn-sm btn-ghost">Edit</button>
		<button type="button" class="btn btn-sm btn-ghost" data-ashlar-confirm>
			<span data-ashlar-confirm-idle>Delete</span>
			<span data-ashlar-confirm-active hidden>Confirm?</span>
		</button>
	</td>
</tr>

<!-- Replace .app-footer: ROT13-obfuscated mailto:support@example.com -->
<footer class="app-footer">
	<span>Workspace Admin</span>
	<a data-ashlar-obfuscator href="znvygb:fhccbeg@rknzcyr.pbz">fhccbeg@rknzcyr.pbz</a>
</footer>
```

**Expected result:** Dates format for the reader's locale while preserving `datetime="2026-02-14"`, the footer link decodes into a clickable `support@example.com` address at runtime, and clicking **Delete** once arms the button with **Confirm?** for 3 seconds before allowing a second click through. *(Reserve in-place `Confirm` strictly for single-row actions — in Part 6 we will use a `Modal` for multi-row bulk deletion.)*

## Where each component's boundary stops

Every component we added focuses on **one job** and ignores the rest of the page: `Modal` opens and closes, `Form` fills and resets, `Validate` checks inputs, and `Confirm` gates a single button click. None of them knows yet how clicking **Edit** should prefill `#user-form` and open `#user-modal`, or how finishing a save should notify the user.

## Next step

Continue to **[3. Connecting components](./03-connecting-components.md)** to wire triggers, `Fill`, `Toast`, `UI Coordinator`, and your first small project coordinator together using events.
