---
name: sort
classification: simple
status: stable
domain: frontend
summary: A view-agnostic sort control primitive that dispatches a cancelable sort intent on a target element, letting tables, lists, or custom integrations intercept it or fall back to a built-in DOM-reorder default.
source: components/sort/src/sort.js
tags: [sort, table, list, ordering, dom-filtering]
---

# ⇅ sort

> **Classification:** 🟢 Simple component / Sort Control Primitive (Layer 1 - Sort Intent & Default DOM Reorder)  
> Applied to a `<ul data-ashlar-sort="targetId" data-ashlar-sort-state="none">` control containing directional buttons (`data-ashlar-sort-dir="asc|desc|none"`).
> Clicking a button updates `data-ashlar-sort-state` on the control and dispatches a cancelable `ashlar-sort:change` event to the target element.
> If unprevented, it reorders target child rows or items in the DOM using numeric or `localeCompare` string sorting.

---

## 1. Core Behavior & Responsibility

`sort` announces a sort intent on a target element via a cancelable event, letting tables, lists, or custom integrations intercept it or fall back to a built-in DOM-reorder default. It is located at [`../../components/sort/src/sort.js`](../../components/sort/src/sort.js).

It follows the same contract shape as [`search`](./search.md): dispatch-only-to-target, cancelable, default-DOM-behaviour fallback. Unlike [`filter`](./filter.md), it never dual-dispatches to itself.

* **No cycle logic in JS:** A click reads `data-ashlar-sort-dir` off the clicked button, writes it to `data-ashlar-sort-state` on the root, and dispatches. The circular order `none → asc → desc → none` is produced entirely by CSS — only one `<button data-ashlar-sort-dir>` is visible at a time, selected by `[data-ashlar-sort-state]` on the root.
* **Field is optional:** Author `data-ashlar-sort-field="name"` when the target is data-driven (server needs a name, not an index). Omit it inside a `<th>` to fall back to `th.cellIndex` — SSR/DOM-only, resolved once at construction, never bridged to `field`. The dispatched payload always carries both keys, exactly one non-null: `{ field: string|null, column: number|null, direction, targetId }`.
* **Single sort, mutual exclusion & multi-control sync:** Every instance listens for `ashlar-sort:change` on its target (via delegated document listening). When an incoming event's field/column doesn't match this instance's own, it resets its own `data-ashlar-sort-state` to `"none"`. If an event matches the same field/column (e.g. desktop header button and mobile sort drawer targeting the same target), all matching controls synchronize their `data-ashlar-sort-state` in real time.
* **Target-scoped initial order (`WeakMap`):** The un-mutated DOM sequence is cached in a target-keyed `WeakMap` on first sort. When switching between multiple columns and returning to direction `"none"`, the target always returns to its true original DOM order rather than retaining the order left by a previous column.
* **Safe boot & storage authority via `queueBoot`:** Restoring persisted sort state (`data-ashlar-persist`) or pre-authored initial sort state (`data-ashlar-sort-state="asc"|"desc"`) is deferred through `queueBoot` to guarantee that consumer components (`ashlar-table`, `list`, `data-store`) have finished initializing before the first sort event fires. When `data-ashlar-persist` is active on an element, storage is authoritative — an explicit reset to `"none"` clears storage and prevents pre-authored HTML defaults from resurrecting upon reload.
* **Type is inferred once per sort, not per pair:** `core.detectValueType` scans the current value set; if every non-empty value is a finite number, comparison is numeric, else `localeCompare` via `core.getLocale`. Per-pair type inference breaks comparator transitivity and produces wrong ordering — never done here.
* **Schwartzian Transform (Pre-computed Keys):** In the default DOM sort (`_defaultSort`), items are mapped once upfront into `{ el, val }` pairs via `_readItemValue`. The sort comparator operates strictly on pre-extracted in-memory keys, cutting DOM queries by up to 90% (from $O(N \log N)$ repeated `querySelector` calls to exactly $N$ reads) before reattaching rows in a single `DocumentFragment`.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT support multi-column sort:** Single sort only. Multiple `[data-ashlar-sort]` instances targeting the same target enforce mutual exclusion automatically — they never combine into a compound sort.
> - **Does NOT decide table/list rendering:** Its own default fallback only reorders `target.children` (or `data-ashlar-sort-items` matches). A consumer calling `preventDefault()` (e.g. [`ashlar-table`](./table.md), [`list`](./list.md)) owns rendering entirely — local re-sort or a fresh server request.
> - **Does NOT scrape column cells in default DOM fallback:** The `column` index fallback (`th.cellIndex`) is only provided inside the `ashlar-sort:change` event detail for consumers (`ashlar-table` in SSR mode). The default DOM fallback (`_defaultSort`) evaluates `[data-ashlar-field]` on items or `item` itself directly.
> - **Does NOT declare a sort type attribute:** There is no `data-ashlar-sort-type` or similar. The comparison type (string vs number) is inferred once per sort via `core.detectValueType`, never author-declared.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

*(SSR / DOM Table Column — index fallback)*

Omit `data-ashlar-sort-field` and nest the `<ul>` inside the `<th>` so the `th.cellIndex` fallback resolves:

```html
<th>
	<span>Name</span>
	<ul data-ashlar-sort="users-table" data-ashlar-sort-state="none">
		<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
		<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
		<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
	</ul>
</th>
```

> [!WARNING]
> **Icon convention — READ BEFORE COPYING THIS MARKUP.** Each button carries the icon of the sort
> STATE it is visible in, never the icon of the direction it sets:
>
> | Button | Visible when `data-ashlar-sort-state` = | Icon it carries |
> |---|---|---|
> | `data-ashlar-sort-dir="asc"` | `none` | `#ashlar-icon-arrows-sort` |
> | `data-ashlar-sort-dir="desc"` | `asc` | `#ashlar-icon-arrow-up` |
> | `data-ashlar-sort-dir="none"` | `desc` | `#ashlar-icon-arrow-down` |
>
> **This is not a typo.** The `dir="desc"` button contains an UP arrow. The visible button always
> performs the NEXT action (clicking `dir="desc"` sorts descending), but its icon always reports the
> CURRENT state (the column is currently ascending — hence the up arrow). If the icon instead matched
> the button's own `data-ashlar-sort-dir`, the header would visually lie about its own sort order the
> instant the column reaches `state="asc"`. Do not "fix" the icons to match `data-ashlar-sort-dir` when
> hand-authoring markup — that reintroduces the exact bug this convention exists to prevent.

### Variant 1: Data-Driven Table Column (`data-ashlar-sort-field`)

Set `data-ashlar-sort-field` to the same value as the `<th>`'s `data-ashlar-table-col`. Never combine this with the SSR index fallback on the same instance — `column` stays `null` and the SSR sort path has nothing to key off:

```html
<th data-ashlar-table-col="price">
	<span>Price</span>
	<ul data-ashlar-sort="products-table" data-ashlar-sort-field="price" data-ashlar-sort-state="none">
		<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
		<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
		<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
	</ul>
</th>
```

### Variant 2: Plain List (`data-ashlar-sort-items`)

Target a generic `<ul>`/`<li>` container by `id`. Set `data-ashlar-sort-items` for deep targeting when the sortable items are not direct children (mirrors `data-ashlar-search-items`):

```html
<ul data-ashlar-sort="team-list" data-ashlar-sort-field="name" data-ashlar-sort-state="none">
	<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
	<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
	<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
</ul>

<ul id="team-list">
	<li><span data-ashlar-field="name">Ana Petrova</span></li>
	<li><span data-ashlar-field="name">Marko Nikolov</span></li>
</ul>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-sort` | `<ul>` (root) | `String` | - | Component root. Value is the `id` of the target element being sorted. |
| `data-ashlar-sort-field` | Same as root | `String` | `null` | Opt-in. The record field name (data-driven). Omit for the `th.cellIndex` fallback (SSR/DOM only) — never author both on the same instance. |
| `data-ashlar-sort-state` | Same as root | `"none"`\|`"asc"`\|`"desc"` | `"none"` | *State*. Single Source of Truth. Drives which trigger button is visible via CSS. Observed by `MutationObserver`. |
| `data-ashlar-sort-items` | Same as root | `String` | `null` | Opt-in. Deep CSS selector for default-DOM-behaviour reordering (mirrors `data-ashlar-search-items`). |
| `data-ashlar-sort-dir` | `<button>` (inside root) | `"asc"`\|`"desc"`\|`"none"` | - | Identifies which sort action this trigger performs. |
| `data-ashlar-persist` | Same as root | `String` (Optional) | - | Opt-in. Persists the `data-ashlar-sort-state` string (`"asc"\|"desc"\|"none"`) to `localStorage`. Give each `[data-ashlar-sort]` its own value (or `id`) — persistence is per-instance, not per-table. |
| `data-ashlar-persist-scope` | Same as root | `"page"` | Absent (global) | Opt-in, independent attribute. Scopes the persisted key to the current URL pathname. |
| `data-ashlar-hash` | Same as root | `String` (Optional) | - | Opt-in. Synchronizes sort state to URL hash fragment (e.g. `#users-sort:price.asc`). Value is the custom namespace; if empty defaults to `[targetId]-sort`. |
| `data-ashlar-query` | Same as root | `String` (Optional) | - | Opt-in. Synchronizes sort column and direction to URL query parameter (e.g. `?sort=price.asc` or `?sort=amount.desc`). Value specifies parameter name (defaults to `'sort'`). Interoperable with browser back/forward history (`popstate`). |
| `data-ashlar-table-empty` | Table rows | `Marker` | - | Rows carrying this attribute are excluded from sorting, alongside `hidden` rows and `data-ashlar-sort-exclude`. ashlar-table writes it on its empty and loading placeholder row; author it on a hand-written placeholder row in a plain table. |

### Programmatic JS API (`element.ashlarSort`)

| Property / Method | Type | Description |
|---|---|---|
| `element.ashlarSort.targetId` | `String` | The `id` of the target element. |
| `element.ashlarSort.field` | `String \| null` | The authored field name, or `null`. |
| `element.ashlarSort.column` | `Number \| null` | The resolved `th.cellIndex` fallback, or `null`. |
| `element.ashlarSort.nsKey` | `String \| null` | The resolved hash namespace, or `null` if hash sync is not enabled. |
| `element.ashlarSort.hashEnabled` | `Boolean` | True if URL hash synchronization is active on this instance. |
| `element.ashlarSort.destroy()` | `Function` | Removes listeners and tears down the instance. |


### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-sort:change` | Emits | Yes | Dispatched on the **target** (never on the sort control itself) on trigger click or persisted-state restore. `preventDefault()` hands the sort intent fully to the consumer and skips the default DOM reorder. | `{ field: String\|null, column: Number\|null, direction: 'asc'\|'desc'\|'none', targetId: String }` |
| `ashlar-sort:change` | Listens | No | Listens on target container to enforce mutual exclusion across sibling `sort` controls and synchronize duplicate controls. | `{ field: String\|null, column: Number\|null, direction: 'asc'\|'desc'\|'none', targetId: String }` |

---

## 4. CSS Styling & Behavioral Concept

The circular order lives entirely in CSS via `[data-ashlar-sort-state]` — only one `<button data-ashlar-sort-dir>` is ever visible:

```scss
@mixin sort {
	@include inline-flex;
	list-style: none;
	margin: 0;
	padding: 0;
	vertical-align: middle;

	li { list-style: none; }

	button {
		@include table-header-btn-base;
		display: none;
	}

	&[data-ashlar-sort-state="none"] [data-ashlar-sort-dir="asc"],
	&[data-ashlar-sort-state="asc"]  [data-ashlar-sort-dir="desc"],
	&[data-ashlar-sort-state="desc"] [data-ashlar-sort-dir="none"] {
		display: inline-flex;
	}
}

@mixin sort-active {
	[data-ashlar-sort-dir] {
		opacity: 1;
		color: var(--color-accent);
	}
}
```

Applied globally in [`../../theme/components/_sort.scss`](../../theme/components/_sort.scss):

```scss
[data-ashlar-sort] { @include sort; }

th:hover [data-ashlar-sort] { opacity: 0.7; }

[data-ashlar-sort][data-ashlar-sort-state="asc"],
[data-ashlar-sort][data-ashlar-sort-state="desc"] {
	@include sort-active;
}
```

`sort-active` applies the accent color only while the state is `asc`/`desc` (an active sort), not
`none` — the visual cue for "this column currently drives ordering."

`<th>` header-button positioning is shared with the column-filter button — a `<th>` containing both a
`[data-ashlar-sort]` and a `[data-ashlar-table-col-filter]` button repositions each absolutely (sort to the left of
filter) via `table-base`'s `&:has([data-ashlar-sort]):has([data-ashlar-table-col-filter])` selector.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Icon-only buttons:** Each `<button data-ashlar-sort-dir>` carries no visible text — `aria-label` is required (`"Sort ascending"`, `"Sort descending"`, `"Remove sort"`).
- **Progressive enhancement on `<th>`:** The parent `<th>` automatically receives `aria-sort="ascending"`, `aria-sort="descending"`, or `aria-sort="none"` in sync with `data-ashlar-sort-state`.
- **Decorative icons:** Every `<svg>` inside a trigger button requires `aria-hidden="true"`.
- **Native grouping:** The three triggers are `<li>` siblings inside a `<ul>` (the html skill's Button Group Rule) — no `role="group"` override needed, native list semantics already communicate the grouping.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Setting both `data-ashlar-sort-field` and expecting the index fallback to also work.** They are never bridged. Pick one per instance based on the mode (SSR → index fallback; data-driven → field).
> 2. **Multi-column sort.** Not supported — single sort only. Multiple `[data-ashlar-sort]` instances targeting the same target enforce mutual exclusion automatically (see §1 "Single sort, mutual exclusion & multi-control sync").
> 3. **Expecting JS to own the click cycle.** It doesn't — the circular order is CSS-driven via `[data-ashlar-sort-state]`. If the three trigger buttons aren't authored per the canonical markup, the cycle breaks visually even though the JS click handling still works.
> 4. **Persisting without a stable key.** `data-ashlar-persist` with no value falls back to `el.id`; a bare `<ul data-ashlar-sort data-ashlar-persist>` with no `id` silently skips persistence (`persist` `console.warn`s once). The persisted value is the plain `data-ashlar-sort-state` string, not a composite object.

---

## 6. Sequence & Lifecycle Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Btn as Button [data-ashlar-sort-dir]
    participant Component as sort Instance
    participant Target as Target Container
    participant Consumer as Consumer (ashlar-table / list)

    User->>Btn: Click trigger button
    Btn->>Component: Native 'click' event
    Component->>Component: Write data-ashlar-sort-state on root (CSS swaps the visible button)
    Component->>Target: dispatchCancelable ashlar-sort:change { field, column, direction, targetId }

    alt Cancelled via event.preventDefault() (ashlar-table / list / custom)
        Target->>Consumer: Consumer intercepts event
        Consumer-->>Component: defaultPrevented = true
        Consumer->>Consumer: Owns re-render (local sort or fresh server data request)
    else Default DOM Reorder
        Component->>Component: detectValueType() once over current value set
        Component->>Target: Re-append sorted children via DocumentFragment in single reflow
    end
```

---

## 7. Related Components & Coordinators

- [`table.md`](./table.md) — intercepts `ashlar-sort:change` on its own root to reorder local rows (SSR) or request fresh data (Data-Driven).
- [`list.md`](./list.md) — same contract as `ashlar-table`, including windowed mode (re-requests current page on sort change).
- [`search.md`](./search.md) — search primitive sharing the Two-Host and cancelable dispatch pattern.
- [`filter.md`](./filter.md) — filter control primitive for multi-criteria filtering.
- [`persist.md`](./persist.md) — opt-in per-instance persistence of the active sort via `data-ashlar-persist`.
- Source Code: [`../../components/sort/src/sort.js`](../../components/sort/src/sort.js)

