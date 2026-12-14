---
title: "2. Adding behavior"
summary: Turn static HTML into working collapsible panels, dialogs, validated forms, formatted dates, and two-click delete buttons using declarative attributes.
since: 3.0
category: Tutorial
order: 2
---

# 2. Adding behavior

> **Series: Building an application with Ashlar (Part 2 of 6)**
> Previous: [1. The HTML foundation](./01-html-foundation.md)

In Part 1 we wrote clean semantic HTML. Now we will make five parts of that page interactive — **without writing a single line of JavaScript** — by adding `data-ashlar-*` attributes directly to our existing elements.

## 1. Expand and collapse the guidelines (`Toggle`)

Connect the **Guidelines** button in `.page-header` to `#team-guidelines` using [Toggle](../components/toggle.md):

```html
<!-- Trigger button in .page-header -->
<button type="button" class="btn btn-outline" data-ashlar-toggle-for="team-guidelines">
	Guidelines
</button>

<!-- Target section -->
<section id="team-guidelines" data-ashlar-toggle="close" class="collapsible">
	<div class="collapsible-body">
		<article class="card">
			<h2>Role guidelines</h2>
			<p>Assign <strong>Admin</strong> only to members who manage billing or security settings.</p>
		</article>
	</div>
</section>
```

**What changed:** `data-ashlar-toggle="close"` starts the panel collapsed (note that padding lives inside `.collapsible-body` on `.card`, so CSS Grid collapses cleanly to zero height). Clicking the button flips `data-ashlar-toggle` between `"close"` and `"open"` and updates `aria-expanded` automatically.

## 2. Open and close the user dialog (`Modal`)

Wire the **Add user** button and `#user-modal` with [Modal](../components/modal.md). Because this one dialog will soon handle both creating and editing users, we also add `data-ashlar-modal-mode` and `data-ashlar-modal-when` so its title adapts automatically:

```html
<!-- Trigger in .page-header -->
<button
	type="button"
	class="btn"
	data-ashlar-modal-for="user-modal"
	data-ashlar-modal-mode="new">
	<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-user-plus"></use></svg>
	Add user
</button>

<!-- Dialog -->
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
		<!-- ... form fields ... -->
		<footer class="form-actions">
			<button type="button" class="btn btn-outline" data-ashlar-modal-close>Cancel</button>
			<button type="submit" class="btn">Save user</button>
		</footer>
	</form>
</dialog>
```

**What changed:**

- `data-ashlar-modal-for="user-modal"` opens `#user-modal` via native `showModal()`, locks page scroll, and moves focus to the first input.
- `data-ashlar-modal-close` (and pressing <kbd>Escape</kbd>) sets `data-ashlar-modal="close"` and restores focus to the trigger button.
- `data-ashlar-form` and `data-ashlar-form-action-edit="/api/users/:id"` ([Form](../components/form.md)) prepare the form so filling it with an existing user later will automatically switch its `action` to `/api/users/42` with `_method="PUT"`.

## 3. Add inline field validation (`Validate`)

Native browser validation bubbles look different across browsers and disappear after a second. Adding `data-ashlar-validate` ([Validate](../components/validate.md)) to our required fields gives users persistent, accessible inline error messages mapped directly from standard HTML5 `ValidityState` keys (`valueMissing`, `tooShort`, `typeMismatch`):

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

**What changed:** Empty fields stay quiet on first open. If someone leaves an invalid input or clicks **Save user** early, `Validate` blocks submission, reveals the matching error text, sets `aria-invalid="true"`, and focuses the first invalid control. Note that all display strings live in your HTML — zero hardcoded English text sits inside Ashlar's JavaScript.

## 4. Format dates and protect single-row deletion (`Date` and `Confirm`)

In our table rows from Part 1, let's enhance `<time>` with locale formatting ([Date](../components/date.md)) and protect the single-row **Delete** button with two-click confirmation ([Confirm](../components/confirm.md)):

```html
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
```

- `data-ashlar-date="medium"` formats the visible text for the visitor's locale (e.g. `Feb 14, 2026`) while keeping `datetime="2026-02-14"` intact for assistive technology.
- `data-ashlar-confirm` in two-element mode intercepts the first click, reveals **Confirm?** for 3 seconds, and only lets the second click run. *(Reserve in-place `Confirm` strictly for single-row actions — in Part 6 we will use a `Modal` for multi-row bulk deletion.)*

## Where each component's boundary stops

Notice how isolated each component remained:

- `Modal` opens and closes the `<dialog>`, nothing more.
- `Form` knows how to fill and reset inputs, nothing more.
- `Validate` gates invalid submissions, nothing more.

None of them knows yet how clicking **Edit** on Ada's row should fill the form and open the modal, or how a finished save should close the modal and display a toast notification.

## Next step

Continue to **[3. Connecting components](./03-connecting-components.md)** to wire triggers, `Fill`, `Toast`, `UI Coordinator`, and your first small project coordinator together using events.
