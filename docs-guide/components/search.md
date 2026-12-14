---
title: Search
summary: Separates search input controls from target lists using an attribute bridge, syncing URL state and running tokenized client filtering unless handled by a consumer.
since: 3.0
category: UI Components
order: 42
---

# Search

> Connect `<input type="search" data-ashlar-search-for="target-id">` to a target element `[data-ashlar-search]`—typing updates `data-ashlar-search="<term>"` on the target, which dispatches cancelable `ashlar-search:change` and otherwise hides non-matching items via `data-ashlar-search-hide="true"`.

## When to use it

- Instant client-side text search on `<ul>`, card grids, or server-rendered `<table data-ashlar-search data-ashlar-search-items="tbody tr">`.
- Remote search wired into [`table`](./table.md), [`list`](./list.md), or [`data-store`](./data-store.md), where those consumers call `preventDefault()` on `ashlar-search:change` and own fetching/rendering.
- Optional URL synchronization (`data-ashlar-hash`, `data-ashlar-query`) or `localStorage` persistence (`data-ashlar-persist`).

## Quick start

Wrap your search input inside a `<search>` landmark targeting a list or container by `id`:

```html
<search aria-label="Filter team">
	<input type="search" data-ashlar-search-for="team-list" placeholder="Search team…">
	<button type="button" class="btn btn-sm btn-ghost" data-ashlar-search-clear>Clear</button>
</search>

<ul id="team-list" data-ashlar-search="">
	<li>Elena — Engineering</li>
	<li>Mark — Design</li>
	<li data-ashlar-search-exclude>Company Directory (always visible)</li>
</ul>
```

## How it works

`search` splits into two cooperating elements (or one wrapper):

1. **Control (`[data-ashlar-search-for="<id>"]`):** Placed on an `<input>`/`<textarea>` or wrapper containing one. On `input`, it writes the input value immediately to `target.setAttribute('data-ashlar-search', value)`. If the input starts pre-filled on boot and the target attribute is blank, `queueBoot` seeds the target after consumers finish mounting.
2. **State host (`[data-ashlar-search]`):** Syncs matching controls whenever `data-ashlar-search` changes, persists to `data-ashlar-hash` or `data-ashlar-query` if enabled, and dispatches cancelable `ashlar-search:change` (`{ term, tokens, targetId, fields }`).
   - If a consumer calls `event.preventDefault()` (such as [`table`](./table.md) or [`list`](./list.md)), local DOM hiding is skipped and subtree mutations re-filter nothing.
   - Otherwise, `search` tokenizes whitespace-separated terms (`AND` match across cached searchable text per element—built via `core/matching.js` while ignoring child subtrees carrying `data-ashlar-search-exclude`), toggling `data-ashlar-search-hide="true"` on non-matching elements (and automatically re-filtering when child nodes change via a microtask batcher).

Clear buttons (`data-ashlar-search-clear` inside the `<search>` block, inside `[data-ashlar-search]`, inside a `[data-ashlar-table-source]` / `[data-ashlar-list-source]` view, or anywhere via `data-ashlar-search-clear-for="<id>"`) reset both the input and `data-ashlar-search=""` and focus the input.

> [!NOTE]
> `data-ashlar-search-fields` is parsed into `event.detail.fields` for downstream consumers, while local DOM filtering scans all text nodes under each item (excluding descendants with `data-ashlar-search-exclude`). Also note that `data-ashlar-search-hide` sets `"true"` (even though schema metadata declares `"collapse"` / `"none"`).

## Examples

### Searching an existing server-rendered `<table>` directly

When a plain table needs only local text filtering (without sorting or pagination from [`table`](./table.md)), place `data-ashlar-search` directly on `<table>` with `data-ashlar-search-items="tbody tr"`:

```html
<header>
	<search aria-label="Search invoices">
		<input type="search" data-ashlar-search-for="invoices-tbl" placeholder="Search invoices…">
		<button type="button" class="btn btn-sm btn-ghost" data-ashlar-search-clear>Clear</button>
	</search>
</header>

<table id="invoices-tbl" data-ashlar-search="" data-ashlar-search-items="tbody tr" data-ashlar-persist>
	<thead>
		<tr><th>Number</th><th>Client</th><th>Actions</th></tr>
	</thead>
	<tbody>
		<tr>
			<td>INV-101</td>
			<td>Northwind</td>
			<td data-ashlar-search-exclude><button type="button" class="btn btn-sm">Open</button></td>
		</tr>
	</tbody>
</table>
```

### URL query sync and remote reset button

Sync the search term with `?q=` (supporting browser back/forward via `popstate`) and place a detached clear button inside an empty state:

```html
<search aria-label="Search products">
	<input type="search" data-ashlar-search-for="products-tbl" placeholder="Search catalog…">
</search>

<div id="products-tbl" data-ashlar-search="" data-ashlar-query="q">
	<!-- products -->
</div>

<button type="button" class="btn btn-sm btn-outline" data-ashlar-search-clear-for="products-tbl">
	Reset search
</button>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-search` *(author & runtime, observable)* | Target container | Search term string | `""` | Single source of truth for the active query term. |
| `data-ashlar-search-for` *(author)* | `<input>`, `<textarea>`, or wrapper | Target container `id` | `null` | Bridges user typing into `data-ashlar-search` on the target ID. |
| `data-ashlar-search-items` *(author)* | Target container | CSS selector (e.g. `"tbody tr"`) | Direct `children` | Overrides which child elements are evaluated and hidden during local DOM filtering. |
| `data-ashlar-search-fields` *(author)* | Target container | Comma-separated field list | `null` | Parsed field array passed in `ashlar-search:change` `detail.fields` for consumers. |
| `data-ashlar-search-exclude` *(author)* | Item or descendant | Presence | — | Exempts an item from being hidden, or excludes a child subtree (e.g. an actions column) from indexed search text. |
| `data-ashlar-search-hide` *(runtime)* | Filtered item | `"true"` (schema notes `"collapse"` \| `"none"`) | Absent | Applied to non-matching items when local filtering runs (`search.scss` sets `display: none !important`). |
| `data-ashlar-search-clear` *(author)* | `<button type="button">` | Presence | — | Clears nearest related search target and input and focuses the input. |
| `data-ashlar-search-clear-for` *(author)* | `<button type="button">` | Target container `id` | — | Clears the referenced search target ID and its paired input from anywhere on the page. |
| `data-ashlar-hash` *(author, observable)* | Target or control | Namespace string (optional) | `[targetId]-search` (when bare) | Synchronizes search term to the URL fragment via [`hash`](./hash.md). Takes priority over `persist` and `query`. |
| `data-ashlar-query` *(author, observable)* | Target or control | Query param name (optional) | Default param | Synchronizes search term to URL query string across `popstate`. |
| `data-ashlar-persist` / `data-ashlar-persist-scope` | Target container | Key / `"page"` | — | Persists search term in `localStorage` via [`persist`](./persist.md) when hash/query sync are inactive. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-search:change` | Yes | `{ term, tokens, targetId, fields }` | Whenever the target search state changes; calling `preventDefault()` delegates filtering to the consumer and skips DOM hiding. |

### JavaScript API

State targets expose `el.ashlarSearch`; input controls expose `controlEl.ashlarSearchControl`.

| Member | Description |
|---|---|
| `term`, `nsKey`, `hashEnabled`, `queryParam`, `queryEnabled` *(on `ashlarSearch`)* | Active query string and hash/query sync metadata. |
| `targetId`, `input` *(on `ashlarSearchControl`)* | Linked target ID and resolved `<input>`/`<textarea>` node. |
| `destroy()` *(both)* | Removes input, hash, and `popstate` listeners and cleans up instance references. |

## Accessibility

- Wrap search inputs in a native `<search aria-label="...">` landmark and give the `<input>` a visible `<label>` or clear `aria-label` / placeholder.
- Put `type="button"` and `aria-label="Clear search"` on icon-only clear buttons (`aria-hidden="true"` on inner SVG icons).
- When `data-ashlar-search-clear` is clicked, focus automatically returns to the paired search input.

## Common mistakes

- Putting `data-ashlar-search="my-list"` on the `<input>` instead of `data-ashlar-search-for="my-list"` → makes the `<input>` itself the search container instead of controlling `#my-list` → put `data-ashlar-search-for` on the input and `data-ashlar-search` on the target container.
- Using `data-ashlar-search` on `<table id="t">` without `data-ashlar-search-items="tbody tr"` → filters `<thead>` and `<tbody>` elements directly instead of individual `<tr>` rows → always add `data-ashlar-search-items="tbody tr"` on plain tables.
- Placing `data-ashlar-persist` on the `<input>` instead of `[data-ashlar-search]` → `persist` only hooks into the registered `[data-ashlar-search]` state host.

## Related

- [Table](./table.md) and [List](./list.md) — Data-Driven and SSR containers that consume `ashlar-search:change`.
- [Filter](./filter.md) and [Sort](./sort.md) — companion query primitives with the same URL/persistence contracts.
- [Persist](./persist.md) and [Hash](./hash.md) — state storage backends.
