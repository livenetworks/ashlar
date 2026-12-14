---
title: Sort
summary: Dispatches cancelable single-column sort intents to a target table or list, syncs sibling controls, supports URL/storage state, and reorders DOM items by default.
since: 3.0
category: UI Components
order: 44
---

# Sort

> Put `data-ashlar-sort="<targetId>"` on a `<ul>` containing `asc`/`desc`/`none` buttons—clicking updates `data-ashlar-sort-state` (letting CSS show the next button), notifies any matching [`table`](./table.md) or [`list`](./list.md) via `ashlar-sort:change`, or sorts target DOM items directly if unhandled.

## When to use it

- Column header sort buttons inside `<th>` on tables ([`table`](./table.md)) or standalone sort bars targeting a [`list`](./list.md) or plain `<ul>`/`<table>` by `id`.
- Single active sort per target—controls targeting the same ID automatically clear competing columns (`data-ashlar-sort-state="none"`) and keep duplicate triggers (e.g. desktop + mobile bars) in sync.

## Quick start

Inside a `<th>` (index fallback, omitting `data-ashlar-sort-field`) or alongside `data-ashlar-sort-field` for data-driven views, include all three state buttons (`asc`, `desc`, `none`):

```html
<table id="members-table">
	<thead>
		<tr>
			<th>
				<span>Name</span>
				<ul data-ashlar-sort="members-table" data-ashlar-sort-state="none">
					<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending">Sort</button></li>
					<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending">Ascending</button></li>
					<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort">Descending</button></li>
				</ul>
			</th>
		</tr>
	</thead>
	<tbody>
		<tr><td>Zara</td></tr>
		<tr><td>Adam</td></tr>
	</tbody>
</table>
```

## How it works

`sort` intentionally splits state, visibility, and sorting responsibility:

1. **CSS-driven button cycle:** All three `<li><button data-ashlar-sort-dir="asc|desc|none">` triggers sit in the DOM while `[data-ashlar-sort-state]` reveals only the next button (`none` shows `asc`, `asc` shows `desc`, `desc` shows `none`). Note that when using icons, each button shows the icon for the **current** state while its `data-ashlar-sort-dir` attribute sets the **next** state (`dir="asc"` renders the unsorted icon, `dir="desc"` renders the ascending up arrow, `dir="none"` renders the descending down arrow).
2. **Cancelable dispatch to target:** Clicking updates `data-ashlar-sort-state`, sets `aria-sort` on the enclosing `<th>` (`ascending` / `descending` / `none`), syncs hash/query persistence if configured, and dispatches `ashlar-sort:change` (`{ field, column, direction, targetId }`) on `#<targetId>`.
3. **Default DOM fallback vs consumer override:** If a consumer (`table` or `list`) calls `e.preventDefault()`, it owns sorting (local or server fetch). Otherwise `_defaultSort()` runs: caches original DOM order in a `WeakMap` so `"none"` restores the true initial sequence, inspects values once with `detectValueType` (`number` vs `string` using locale-aware `Intl.Collator` with `{ sensitivity: 'base', numeric: true }`), excludes `TEMPLATE`, `[hidden]`, `.hidden`, `[data-ashlar-sort-exclude]`, and `[data-ashlar-table-empty]` items, and re-attaches sorted nodes inside a single `DocumentFragment`.

Whenever `ashlar-sort:change` fires on `#<targetId>`, every `sort` control targeting that same ID synchronizes automatically—clearing non-matching fields/columns to `"none"` and aligning matching duplicates (such as responsive mobile sort menus).

## Examples

### Named field sorting for Data-Driven tables and lists

When sorting data-driven records, match `data-ashlar-sort-field` to your column key (`data-ashlar-table-col`) or record field name, and omit index fallback:

```html
<th data-ashlar-table-col="price">
	<span>Price</span>
	<ul data-ashlar-sort="catalog-table" data-ashlar-sort-field="price" data-ashlar-sort-state="none">
		<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending">
			<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg>
		</button></li>
		<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending">
			<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg>
		</button></li>
		<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort">
			<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg>
		</button></li>
	</ul>
</th>
```

### Sorting custom card grids with `data-ashlar-sort-items` and URL sync

Use `data-ashlar-sort-items` to select nested cards or items and `data-ashlar-query` to sync `?sort=score.desc` with browser history:

```html
<ul data-ashlar-sort="team-list" data-ashlar-sort-field="score" data-ashlar-sort-items=".card" data-ashlar-query="sort" data-ashlar-sort-state="none">
	<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort by score ascending">Sort score</button></li>
	<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort by score descending">Score ↑</button></li>
	<li><button type="button" data-ashlar-sort-dir="none" aria-label="Clear score sort">Score ↓</button></li>
</ul>

<div id="team-list">
	<article class="card"><span>Ana</span> <strong data-ashlar-field="score">84</strong></article>
	<article class="card"><span>Mark</span> <strong data-ashlar-field="score">97</strong></article>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-sort` *(author)* | Sort `<ul>` control | Target container `id` | `null` | Element ID of the table or list to sort. |
| `data-ashlar-sort-state` *(author & runtime, observable)* | Sort `<ul>` control | `"none"` \| `"asc"` \| `"desc"` | `"none"` | Active sort direction (written as `"none"` at init if absent). |
| `data-ashlar-sort-dir` *(author)* | `<button>` inside sort `<ul>` | `"asc"` \| `"desc"` \| `"none"` | — | Direction applied when this trigger button is clicked. |
| `data-ashlar-sort-field` *(author, observable)* | Sort `<ul>` control | Field name string | `null` (falls back to `th.cellIndex`) | Record key sorted in Data-Driven mode or read via `[data-ashlar-field="<key>"]` in default DOM fallback. |
| `data-ashlar-sort-items` *(author)* | Sort `<ul>` or target container | CSS selector | `tbody tr` / `target.children` | Selector targeting sortable items inside the target element. |
| `data-ashlar-sort-exclude` / `data-ashlar-table-empty` *(author)* | Item/row inside target | Presence | — | Keeps empty states or pinned rows fixed during default DOM sorting. |
| `data-ashlar-hash` *(author, observable)* | Sort `<ul>` control | Namespace string (optional) | `[targetId]-sort` | Syncs sort state in URL hash (`#target-sort:field.dir`). |
| `data-ashlar-query` *(author, observable)* | Sort `<ul>` control | Query param name | — | Syncs sort state in URL query parameters across `popstate`. |
| `data-ashlar-persist` / `data-ashlar-persist-scope` | Sort `<ul>` control | Storage key / `"page"` | — | Persists `data-ashlar-sort-state` string per instance via [`persist`](./persist.md) when URL sync is inactive. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-sort:change` | Yes *(emits on target & listens on `document`)* | `{ field, column, direction, targetId }` | Dispatched on `#<targetId>` whenever direction changes; `preventDefault()` lets consumers handle sorting instead of DOM reordering. Also observed globally to keep sibling triggers synchronized. |

### JavaScript API

Instance attached at `el.ashlarSort`.

| Member | Description |
|---|---|
| `targetId`, `field`, `itemsSelector` | Live string getters/setters for target ID, field key, and item selector. |
| `column` | Resolved `th.cellIndex` (`Number` or `null` when `field` is set or outside a `<th>`). |
| `nsKey`, `hashEnabled`, `queryParam`, `queryEnabled` | Active URL hash/query synchronization metadata. |
| `destroy()` | Removes click, `document` sync, `hashchange`, and `popstate` listeners and clears `el.ashlarSort`. |

## Accessibility

- Inside `<th>`, `sort` automatically updates `aria-sort` (`"ascending"`, `"descending"`, `"none"`).
- Always give icon-only `<button data-ashlar-sort-dir>` triggers clear `aria-label` descriptions (`"Sort ascending"`, `"Sort descending"`, `"Remove sort"`) and `type="button"`, with `aria-hidden="true"` on inner SVG icons.

## Common mistakes

- Swapping button icons to match the *next* direction instead of the *current* state → makes ascending columns display a down arrow → `dir="desc"` carries the ascending arrow because it is visible *while* state is `"asc"`.
- Setting `data-ashlar-sort-field` on an SSR table expecting `th.cellIndex` fallback to run as well → setting `field` explicitly sets `column = null` → omit `data-ashlar-sort-field` on plain HTML SSR columns unless cells carry `[data-ashlar-field]`.
- Adding `data-ashlar-persist` without a unique `id` or explicit key (`data-ashlar-persist="users-name-sort"`) on each header → triggers a missing-key warning from `persist`.

## Related

- [Table](./table.md) and [List](./list.md) — intercept `ashlar-sort:change` for local or remote sorting.
- [Filter](./filter.md) and [Search](./search.md) — sibling query primitives.
- [Persist](./persist.md) and [Hash](./hash.md) — state storage mechanisms.
