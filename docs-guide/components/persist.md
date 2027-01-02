---
title: Persist
summary: Automatically saves and restores a single state attribute to localStorage for components that opt in to state persistence.
since: 3.0
category: Data & Network
order: 18
---

# Persist

> Add `data-ashlar-persist` to a `toggle`, `tabs`, `sort`, `search`, `filter`, `table-resize`, or `table-columns` element so its state attribute saves automatically to `localStorage` and restores before the component initializes.

## When to use it

- Remembering UI state across reloads—collapsed sidebars ([`toggle`](./toggle.md)), active tab panels ([`tabs`](./tabs.md)), table search/filter/sort preferences ([`search`](./search.md), [`filter`](./filter.md), [`sort`](./sort.md)), or table column widths and visibility ([`table-resize`](./table-resize.md), [`table-columns`](./table-columns.md)).
- Use [`theme`](./theme.md) (`ashlar-theme.iife.js` in `<head>`) instead for root `<html>` appearance attributes (`data-ashlar-mode`, `data-ashlar-skin`, `data-ashlar-theme`, `data-ashlar-density`) that must apply before the first paint to prevent theme flicker.
- Use [`autosave`](./autosave.md) instead for multi-field `<form>` drafts.
- Use [`data-store`](./data-store.md) instead for structured data records or offline queues.
- Use [`hash`](./hash.md) (or URL hash support on `tabs`/`modal`/`toggle`) when state should be shareable via link rather than private per-browser storage.

## Quick start

Place `data-ashlar-persist` on any supported component element that has an `id` (or pass an explicit key string):

```html
<aside id="app-sidebar" data-ashlar-toggle="open" data-ashlar-persist>
	<nav>…</nav>
</aside>
```

## How it works

`persist` is a document-level persistence sink wired into `core` via `setPersistSink`—it creates no component instance of its own and has no imperative JavaScript API. It only activates on elements whose owning component declares persistence metadata in `registerComponent` (`toggle`, `tabs`, `sort`, `search`, `filter`, `table-resize`, `table-columns`). Placing `data-ashlar-persist` on any other element is a silent no-op.

When `core` discovers a supported element:
1. If the component reports that an active URL hash already governs that element (`persist.hashActive(el)`), `persist` skips both restore and save so the URL hash stays authoritative.
2. Otherwise, it resolves the storage key as `ashlar:{id}:{attr}` globally, or `ashlar:{id}:{pathname}:{attr}` when `data-ashlar-persist-scope="page"` is set (`{id}` comes from non-empty `data-ashlar-persist="..."`, falling back to `el.id`).
3. If a saved string exists in `localStorage`, `persist` writes `el.setAttribute(persist.attr, saved)` synchronously before the owning component constructor runs.
4. It observes future attribute mutations on `persist.attr` and syncs changes back to `localStorage` (removing the key if the attribute is removed, and silently catching quota or private-browsing storage errors).

## Examples

### Page-scoped table sort and search preferences

Add `data-ashlar-persist-scope="page"` so filters on `/orders` do not overwrite filters on `/customers` even if they share generic element IDs:

```html
<input
	id="table-search"
	type="search"
	data-ashlar-search="records-list"
	data-ashlar-persist="records-search"
	data-ashlar-persist-scope="page"
	placeholder="Filter records…">
```

### Global tab choice with explicit key

Remember the user's preferred tab globally without requiring an HTML `id`:

```html
<div data-ashlar-tabs data-ashlar-persist="billing-overview-tab">
	<nav>
		<button type="button" data-ashlar-tab="summary">Summary</button>
		<button type="button" data-ashlar-tab="history">History</button>
	</nav>
	<section data-ashlar-panel="summary">…</section>
	<section class="hidden" data-ashlar-panel="history">…</section>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-persist` *(author)* | Host of `toggle`, `tabs`, `sort`, `search`, `filter`, `table-resize`, or `table-columns` | Presence or key string | `""` (uses `el.id`) | Opts the component's primary state attribute into `localStorage` persistence; bare presence reads `el.id`. |
| `data-ashlar-persist-scope` *(author)* | Same element as `data-ashlar-persist` | `"global"` \| `"page"` | `"global"` | Namespaces storage keys per pathname (`page`) or across the origin (`global`). |

### Events

`persist` emits no events of its own. Restoring and saving go through standard DOM attribute writes, which trigger the owning component's normal lifecycle events.

### JavaScript API

`persist` exposes no per-element instance or public methods—attributes are the entire contract (`window.Ashlar._persistBound` guards single registration).

## Accessibility

Because restoration happens synchronously before component construction, restored panel states (`toggle`, `tabs`) open immediately with their expected ARIA attributes (`aria-expanded`, `aria-selected`) in place.

## Common mistakes

- Adding `data-ashlar-persist` without either an `id` attribute or a value (`data-ashlar-persist="my-key"`) → logs `[ashlar-persist] Element requires id or data-ashlar-persist="key"` and skips saving → provide an `id` or explicit key string.
- Adding `data-ashlar-persist` to unsupported elements (such as a plain `<div class="card">` or `<form>`) → silent no-op → use `autosave` for `<form>` drafts or attach `data-ashlar-persist` directly to a supported `toggle`/`tabs`/`sort`/`search`/`filter`/`table-resize`/`table-columns` host.

## Related

- [Autosave](./autosave.md) — form draft persistence across fields.
- [Theme](./theme.md) — synchronous `<head>` restoration for root `<html>` mode, skin, palette, and density attributes before first paint.
- [Core](./core.md) — attribute observation and persistence sink lifecycle.
- [Hash](./hash.md) — URL fragment state management (which overrides `persist` when active).
