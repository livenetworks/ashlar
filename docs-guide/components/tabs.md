---
title: Tabs
summary: Switches between named content panels using either buttons (with optional localStorage persistence) or fragment anchors synced to window.location.hash.
since: 3.0
category: UI Components
order: 21
---

# Tabs

> Put `data-ashlar-tabs` around `[data-ashlar-tab]` triggers and matching `[data-ashlar-panel]` panels—clicking updates `data-ashlar-tabs-active` cleanly across `aria-selected`, `hidden`, `.hidden`, `aria-hidden`, optional `localStorage` persistence, or URL hash deep-linking.

## When to use it

- Multi-section views (settings, details/activity/files, billing tabs) where one panel shows at a time.
- Deep-linkable panels whose active tab should appear in shareable `#id:tab` URL fragments (`<a href="#ns:tab">` triggers).
- Use [`accordion`](./accordion.md) instead when multiple sections should collapse independently or stack vertically.
- Use [`nav`](./nav.md) instead for full-page route links rather than in-page hidden panels.

## Quick start

Use `<button type="button" data-ashlar-tab="key">` alongside matching `<section data-ashlar-panel="key">` panels (pre-mark inactive panels `.hidden` to avoid initial flash before JS loads):

```html
<section data-ashlar-tabs data-ashlar-tabs-default="overview">
	<nav>
		<button type="button" data-ashlar-tab="overview">Overview</button>
		<button type="button" data-ashlar-tab="members">Members</button>
	</nav>

	<section data-ashlar-panel="overview">
		<h3>Overview</h3>
		<p>General project summary.</p>
	</section>

	<section class="hidden" data-ashlar-panel="members">
		<h3>Members</h3>
		<p>Team roster.</p>
	</section>
</section>
```

## How it works

`tabs` enforces a strict single source of truth via `data-ashlar-tabs-active="<key>"`. It supports two mutually exclusive trigger modes resolved automatically at initialization:

1. **Button mode (`<button data-ashlar-tab="...">`):** Clicks write `data-ashlar-tabs-active` directly on the wrapper without changing the URL. Pair with `data-ashlar-persist` to remember the last selected tab in `localStorage`.
2. **Hash mode (`<a href="#<ns>:<key>" data-ashlar-tab>`):** Requires an `id` or `data-ashlar-tabs-key` namespace on `[data-ashlar-tabs]`. Clicks and `hashchange` sync the active tab key to `window.location.hash` via [`hash`](./hash.md) (so Back/Forward and bookmarks switch tabs cleanly), and bypass `localStorage` persistence automatically so URL state wins.

Whenever `data-ashlar-tabs-active` resolves to a new valid panel key (after boot):
- Emits cancelable `ashlar-tabs:before-change` (unless initializing the first panel); canceling restores the previous attribute and hash.
- Sets `data-ashlar-active` and `aria-selected="true"` on the active trigger (clearing them/`"false"` on siblings).
- Reveals only the active `[data-ashlar-panel]` via `panel.hidden = false`, toggling `.hidden`, and updating `aria-hidden="false"` vs `"true"`.
- Unless `data-ashlar-tabs-focus="false"`, focuses the first interactive child inside the new panel (`preventScroll: true`) and emits `ashlar-tabs:change`.

## Examples

### Shareable URL hash tabs

Name the namespace via `id` (or `data-ashlar-tabs-key`) and author `<a>` triggers pointing to `#<namespace>:<tabKey>`:

```html
<section id="account-tabs" data-ashlar-tabs data-ashlar-tabs-default="profile">
	<nav>
		<a href="#account-tabs:profile" data-ashlar-tab>Profile</a>
		<a href="#account-tabs:security" data-ashlar-tab>Security</a>
	</nav>

	<section data-ashlar-panel="profile">…</section>
	<section class="hidden" data-ashlar-panel="security">…</section>
</section>
```

### Programmatic selection via attribute or event

Update `data-ashlar-tabs-active`, call `select()`, or dispatch `ashlar-tabs:request-select`:

```html
<script>
	const tabsEl = document.querySelector('[data-ashlar-tabs]');
	tabsEl.dispatchEvent(new CustomEvent('ashlar-tabs:request-select', {
		bubbles: true,
		detail: { key: 'members' }
	}));
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-tabs` *(author)* | Outer container | Marker | — | Initializes tab switching across child triggers and panels. |
| `data-ashlar-tabs-active` *(author & runtime, observable)* | Outer container | Tab key string | Resolved default | Currently active tab key (lowercased and trimmed). |
| `data-ashlar-tabs-default` *(author)* | Outer container | Tab key string | First tab key | Fallback tab when active attribute or URL hash is missing/invalid. |
| `data-ashlar-tabs-focus` *(author)* | Outer container | Boolean (`"true"`/`"false"`) | `true` | Moves focus to the first interactive element inside newly activated panels. |
| `data-ashlar-tabs-key` *(author)* | Outer container | Namespace string | Host `id` | Hash namespace prefix when using `<a href="#ns:key">` triggers. |
| `data-ashlar-tab` *(author)* | Trigger (`<button>` or `<a>`) | Tab key string (optional on `<a>` with `#ns:key`) | Parsed from `href` on `<a>` | Registers a trigger button or hash link for a panel key. |
| `data-ashlar-panel` *(author)* | Panel element | Tab key string | — | Links a panel section to the matching trigger key. |
| `data-ashlar-active` *(runtime)* | Active `[data-ashlar-tab]` | Marker | — | Present on the currently active trigger element. |
| `data-ashlar-persist` / `data-ashlar-persist-scope` | Outer container | Key / `"page"` | — | Persists `data-ashlar-tabs-active` in `localStorage` for button-mode tabs via [`persist`](./persist.md). |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-tabs:request-select` | *(listens)* | `{ key }` (or `{ tab }`) | Switches active tab via coordinator event without direct method calls. |
| `ashlar-tabs:before-change` | Yes | `{ key, previousKey, tab, panel, target }` | Before changing from one active tab to another (not fired on initial mount). |
| `ashlar-tabs:change` | No | `{ key, previousKey, tab, panel, target }` | After triggers, panels, ARIA attributes, and focus updates apply. |

### JavaScript API

Instance attached at `el.ashlarTabs`.

| Member | Description |
|---|---|
| `activeKey` | Currently active lowercase key (`string`). |
| `tabs`, `panels` | Arrays of discovered `[data-ashlar-tab]` and `[data-ashlar-panel]` elements. |
| `nsKey`, `hashEnabled`, `defaultKey`, `autoFocus` | Resolved configuration values and live attribute getters/setters (`nsKey`, `autoFocus`). |
| `select(key)` | Updates `data-ashlar-tabs-active` (or hash when `hashEnabled` is true). |
| `destroy()` | Detaches trigger click, request-select, and `hashchange` listeners and deletes `el.ashlarTabs`. |

## Accessibility

- Automatically syncs `aria-selected="true"` / `"false"` on `[data-ashlar-tab]` triggers and `aria-hidden` + `hidden` on `[data-ashlar-panel]` panels.
- `tabs` intentionally handles clicks without adding custom arrow-key listeners (`role="tablist"` keyboard roving is not built in), keeping native button/link tab order intact.
- Always set `type="button"` on button triggers inside forms.

## Common mistakes

- Mixing `<a href="#...">` triggers and `<button>` triggers in the same `[data-ashlar-tabs]` group → logs a warning and disables hash sync mode → keep triggers uniformly `<button>` or uniformly `<a>` anchors within a group.
- Omitting `.hidden` on inactive panels in server HTML → inactive panels flash visibly until JS runs → add `class="hidden"` to all non-default `[data-ashlar-panel]` sections initially.
- Writing `data-ashlar-tab-panel="..."` instead of `data-ashlar-panel="..."` → panels fail to register → the exact attribute name is `data-ashlar-panel`.

## Related

- [Hash](./hash.md) — shared URL fragment state helpers powering hash tabs.
- [Persist](./persist.md) — `localStorage` state saving for button tabs.
- [Accordion](./accordion.md) — vertical multi-panel toggling.
