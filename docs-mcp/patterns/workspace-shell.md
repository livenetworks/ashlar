---
name: workspace-shell
classification: pattern
status: draft
domain: frontend
summary: Three-column full-height split workspace (navigation sidebar, flush grouped issue list/board, collapsible detail inspector) using the enterprise-edge skin and Ashlar primitives.
source:
  - theme/components/_enterprise-edge.scss
  - demo/themes/enterprise-edge.css
  - demo/spa/src/shell/shell.html
tags: [patterns, workspace, three-column, inspector, enterprise-edge, compact, layout]
---

# 🗂️ workspace-shell

---

## 1. Problem & Context

The default [`app-shell`](../css/app-shell.md) uses a fixed full-width global top header above a two-column sidebar and centered content wrapper. Issue trackers, project workspaces, and triage consoles often need a different macro topology:

- **Three Full-Height Panes (`100dvh`):** Left navigation sidebar, center edge-to-edge work canvas, and a collapsible right detail inspector — all reaching the top edge of the viewport with independent per-pane headers and 1px hairline dividers.
- **Skin vs. Layout Separation:** A structural skin (`data-ashlar-skin="enterprise-edge"`) provides the visual craft (flat resting panels with tactile `--shadow-xs` controls, preserved floating overlay shadows, sharp `2–6px` radii, boosted `--bg-sunken` and `--border-subtle` contrast, `--btn-border: var(--border-strong)`, snappy transitions, full-width container geometry, and built-in compact rhythm defaults). The three-column grid itself is authored at the workspace layout/design layer.
- **Zero-Framework Interactivity:** Collapsible sidebar/inspector/tree panels (`toggle`), filter & appearance menus (`popover`), issue creation (`modal` + `validate`), and status feedback (`toast`) run directly on native Ashlar components with a thin Layer 2 coordinator.

---

## 2. Complete HTML Markup

### Base HTML Markup

```html
<html lang="en" data-ashlar-mode="light" data-ashlar-skin="enterprise-edge" data-ashlar-density="compact">
<body>
	<!-- Toast Stack -->
	<ul data-ashlar-toast>
		<template data-ashlar-template="ashlar-toast-item">
			<li data-ashlar-toast-item data-ashlar-attr="class:type">
				<section class="content">
					<header>
						<strong class="title" data-ashlar-field="title"></strong>
						<button type="button" data-ashlar-toast-close aria-label="Close notification">&times;</button>
					</header>
					<main class="body" data-ashlar-field="message"></main>
				</section>
			</li>
		</template>
	</ul>

	<div id="workspace-shell">
		<!-- Column 1: Left Navigation Sidebar -->
		<aside id="workspace-sidebar" data-ashlar-toggle="open" aria-label="Workspace navigation">
			<header>
				<a href="/" class="workspace-brand"><span>Ashlar</span></a>
				<button type="button" data-ashlar-toggle-for="workspace-sidebar" aria-label="Collapse sidebar">&lsaquo;</button>
			</header>

			<div class="sidebar-quick-actions">
				<button type="button" data-ashlar-modal-for="new-issue-modal">New issue</button>
				<button type="button" data-ashlar-toggle-for="issue-search-bar" aria-label="Search issues">Search</button>
			</div>

			<nav aria-label="Primary sections">
				<ul>
					<li><a href="#inbox">Inbox</a></li>
					<li><a href="#my-issues">My issues</a></li>
				</ul>
				<span class="nav-group-label">Your Teams</span>
				<ul>
					<li>
						<button type="button" class="nav-tree-trigger" data-ashlar-toggle-for="team-engineering-tree" aria-expanded="true">
							<span>Engineering</span>
						</button>
						<div id="team-engineering-tree" class="nav-sub-tree" data-ashlar-toggle="open">
							<ul>
								<li><a href="#triage"><span>Triage</span><data value="2">2</data></a></li>
								<li><a href="#projects" aria-current="page"><span>Projects</span></a></li>
							</ul>
						</div>
					</li>
				</ul>
			</nav>
		</aside>

		<!-- Column 2: Center Main Pane -->
		<main id="workspace-main">
			<header>
				<div class="project-heading">
					<button type="button" id="project-overview-btn">Project Hotek Chain</button>
				</div>
				<div class="main-header-controls">
					<button type="button" data-ashlar-popover-for="views-popover">Views</button>
					<button type="button" data-ashlar-toggle-for="workspace-inspector" aria-label="Toggle inspector">Inspector</button>
				</div>
			</header>

			<div class="workspace-popover" data-ashlar-popover id="views-popover">
				<section>
					<h4>Mode</h4>
					<ul class="popover-option-list">
						<li><button type="button" data-ws-mode="light" aria-current="true">Light</button></li>
						<li><button type="button" data-ws-mode="dark">Dark</button></li>
					</ul>
				</section>
			</div>

			<section id="workspace-toolbar" aria-label="Issue filters">
				<button type="button" data-ashlar-popover-for="filter-popover">+ Filter</button>
				<div id="issue-search-bar" data-ashlar-toggle="close">
					<search aria-label="Filter issues">
						<input type="search" id="issue-search-input" placeholder="Search issues…" aria-label="Search issues">
					</search>
				</div>
			</section>

			<div class="workspace-popover" data-ashlar-popover id="filter-popover">
				<ul class="filter-checkbox-list">
					<li><label><input type="checkbox" name="filter-status" value="in-progress"> In Progress</label></li>
					<li><label><input type="checkbox" name="filter-status" value="backlog"> Backlog</label></li>
					<li><label><input type="checkbox" name="filter-status" value="done"> Done</label></li>
				</ul>
			</div>

			<div id="issue-canvas">
				<div id="issue-groups" data-view="list">
					<section class="issue-group" data-group="in-progress">
						<header>
							<span class="issue-group-title">
								<span>In Progress</span>
								<data data-group-count="in-progress" value="1">1</data>
							</span>
							<button type="button" data-ashlar-modal-for="new-issue-modal" aria-label="Add issue">+</button>
						</header>
						<ul class="issue-rows" data-group-list="in-progress">
							<li class="issue-row" data-id="ENG-345" data-status="in-progress">
								<span class="issue-id">ENG-345</span>
								<button type="button" class="status-cycle-btn" aria-label="Cycle status for ENG-345"></button>
								<button type="button" class="issue-title-btn">Push new update</button>
							</li>
						</ul>
					</section>
				</div>
			</div>
		</main>

		<!-- Column 3: Collapsible Right Inspector -->
		<aside id="workspace-inspector" data-ashlar-toggle="open" aria-label="Project details">
			<header>
				<button type="button" data-ashlar-toggle-for="workspace-inspector" aria-label="Close inspector">&times;</button>
			</header>
			<section class="inspector-section">
				<h2>Project Hotek Chain</h2>
				<dl class="properties-list">
					<dt>Status</dt><dd>In Progress</dd>
					<dt>Lead</dt><dd>Prince Ojakorotu</dd>
					<dt>Team</dt><dd>ENG</dd>
				</dl>
			</section>
		</aside>
	</div>

	<!-- Create Issue Modal -->
	<dialog class="ashlar-modal" data-ashlar-modal id="new-issue-modal">
		<form id="new-issue-form" novalidate>
			<header>
				<h3>New Issue</h3>
				<button type="button" data-ashlar-modal-close aria-label="Close">&times;</button>
			</header>
			<main>
				<div class="form-element">
					<label for="issue-title-input">Title</label>
					<input id="issue-title-input" name="title" type="text" required minlength="3" data-ashlar-validate>
					<ul data-ashlar-validate-errors>
						<li class="hidden" data-ashlar-validate-error="required">Issue title is required</li>
						<li class="hidden" data-ashlar-validate-error="tooShort">Title must be at least 3 characters</li>
					</ul>
				</div>
			</main>
			<footer>
				<button type="button" data-ashlar-modal-close>Cancel</button>
				<button type="submit">Create Issue</button>
			</footer>
		</form>
	</dialog>
</body>
</html>
```

### Variant 1: Enterprise Edge Skin Token Contract

```css
[data-ashlar-skin="enterprise-edge"] {
	--max-w-container: 100%;
	--max-w-container-expanded: 100%;

	--radius-xs: 0.125rem;
	--radius-sm: 0.1875rem;
	--radius-md: 0.25rem;
	--radius-lg: 0.375rem;
	--radius-xl: 0.5rem;
	--radius-2xl: 0.625rem;
	--radius-full: 9999px;
	--radius: var(--radius-md);
	--panel-radius: var(--radius-lg);

	--bg-sunken: color-mix(in srgb, hsl(var(--color-neutral-900)) 5%, var(--bg-base));
	--border-subtle: color-mix(in srgb, hsl(var(--color-neutral-300)) 70%, hsl(var(--color-neutral-200)));
	--color-border: var(--border-subtle);

	--shadow-sm: none;
	--shadow-resting: none;
	--shadow-floating: var(--shadow-md);
	--shadow-overlay: var(--shadow-xl);
	--shadow: var(--shadow-resting);
	--surface-highlight: inset 0 0 0 0 transparent;

	--btn-bg: var(--bg-base);
	--btn-border: var(--border-strong);
	--btn-bg-hover: var(--bg-hover);
	--btn-border-hover: var(--border-strong-hover);
	--panel-header-bg: var(--bg-sunken);

	--transition-fast: 0.08s cubic-bezier(0.2, 0, 0, 1);
	--transition-base: 0.14s cubic-bezier(0.2, 0, 0, 1);
	--transition-slow: 0.2s cubic-bezier(0.2, 0, 0, 1);
	--transition: var(--transition-base);
	--easing-spring: var(--easing-standard);

	--tint-hover: 6%;
	--tint-selected: 10%;
	--tint-active: 14%;
}
```

---

## 3. Included Components

| Component | Role in the Pattern |
|---|---|
| [`toggle`](../components/toggle.md) | Collapses/expands the left sidebar, right inspector pane, nested team tree, inline search bar, and inspector resource sections via `data-ashlar-toggle="open|close"` and CSS `:has()`. |
| [`popover`](../components/popover.md) | Top-layer floating panels for `+ Filter` checkboxes and the `Views` switcher (mode, skin, density) with preserved `--shadow-floating`. |
| [`modal`](../components/modal.md) | Native `<dialog>` creation modal triggered from both the sidebar CTA and each status group's `+` button. |
| [`validate`](../components/validate.md) | Native constraint validation and inline error visibility inside the New Issue form. |
| [`toast`](../components/toast.md) | Non-blocking feedback notifications dispatched via `ashlar-toast:enqueue` on issue creation and status transitions. |
| [`theming`](../css/theming.md) | Polarity-agnostic `[data-ashlar-skin="enterprise-edge"]` token overrides cascading cleanly across `data-ashlar-mode="light"` and `data-ashlar-mode="dark"`. |
| [`density`](../css/density.md) | `data-ashlar-density="compact"` supplies the tight typography, row height, and control rhythm beneath the skin. |

---

## 4. Data Flow

```text
User Action                     Component / DOM State               Coordinator Reaction
─────────────────────────────   ──────────────────────────────────  ──────────────────────────────────────
Toggle pane / tree button   ──► toggle writes data-ashlar-toggle  ──► CSS :has() collapses grid column
Filter / search input       ──► checkboxes / search value        ──► toggles .hidden on .issue-row & updates <data> counts
Click status ring button    ──► updates row data-status          ──► moves <li> to target group, recalculates Progress & SVG curve, dispatches ashlar-toast:enqueue
Click issue title           ──► sets row data-selected="true"    ──► syncs right inspector Properties & opens pane if closed
Submit New Issue modal      ──► validate gates submit         ──► prepends new <li>, dispatches ashlar-modal:request-close & ashlar-toast:enqueue
```

---

## 5. Common Pitfalls

> [!CAUTION]
> 1. **Do Not Expect a Skin Alone to Produce a 3-Column Shell:** `data-ashlar-skin` governs visual tokens (radii, shadows, borders, tints, motion, `--panel-header-bg`) and surface/edge rules (for example, `demo/themes/enterprise-edge.css` layers an edge-to-edge canvas, sunken block headers, and flush sticky-header tables onto the 2-column [`app-shell`](../css/app-shell.md)). Moving from a fixed full-width header + 2-column shell to 3 full-height panes still requires workspace grid CSS and markup.
> 2. **Compact Rhythm Defaults Are Overridable by `data-ashlar-density`:** `[data-ashlar-skin="enterprise-edge"]:not([data-ashlar-density="comfortable"]):not([data-ashlar-density="spacious"])` activates compact typography and control rhythm by default, while explicit `data-ashlar-density="comfortable"` or `"spacious"` cleanly overrides those geometric tokens.
> 3. **Zero `--shadow-sm` Alongside `--shadow-resting`:** Nested `[data-ashlar-theme]` islands re-derive `--shadow-resting: var(--shadow-sm)`. Zeroing both keeps panels flat while retaining `--shadow-xs` for tactile controls and `--shadow-md` / `--shadow-xl` for popovers and modals.
> 4. **Always Rebind `--transition: var(--transition-base)`:** Without rebinding `--transition` on the `[data-ashlar-skin]` rule, elements reading `var(--transition)` stay frozen on `:root`'s default timing.
> 5. **Sanitize Dynamic DOM Updates:** Never interpolate user-entered form values (issue titles, dates, descriptions) into `innerHTML`; assign them via `.textContent`.

---

## 6. Related Patterns & Components

- [`modal-crud`](./modal-crud.md) — Shared declarative create/edit modal pattern with `data-ashlar-fill-*`.
- [`app-shell`](../css/app-shell.md) — Standard two-column fixed-header application shell.
- [`theming`](../css/theming.md) — Modes, themes, structural skins, and contrast budgets.
- [`density`](../css/density.md) — Compact, comfortable, and spacious geometric tiers.
- [`scss-architecture`](../doctrine/scss-architecture.md) — Token layers, skins vs. designs, and CSSOM invariants.
