# sort

> Applied to a `<ul data-ashlar-sort="targetId" data-ashlar-sort-state="none">` control containing directional buttons (`data-ashlar-sort-dir="asc|desc|none"`).
> Clicking a button updates `data-ashlar-sort-state` on the control and dispatches a cancelable `ashlar-sort:change` event to the target element.
> If unprevented, it reorders target child rows or items in the DOM using numeric or `localeCompare` string sorting.

---

## 🧭 Philosophy & Architecture

1. **No cycle logic in JS.** A click reads `data-ashlar-sort-dir` off the clicked button, writes it to
   `data-ashlar-sort-state` on the root, and dispatches. The circular order
   `none → asc → desc → none` is produced entirely by CSS — only one `<button data-ashlar-sort-dir>`
   is visible at a time, selected by `[data-ashlar-sort-state]` on the root. See
   `theme/config/mixins/_sort.scss`.
2. **Field is optional.** Author `data-ashlar-sort-field="name"` when the target is data-driven
   (server needs a name, not an index). Omit it inside a `<th>` to fall back to
   `th.cellIndex` — SSR/DOM-only, resolved once at construction, never bridged to `field`.
   The dispatched payload always carries both keys, exactly one non-null:
   `{ field: string|null, column: number|null, direction, targetId }`.
3. **Single sort, mutual exclusion & multi-control sync.** Every instance listens for
   `ashlar-sort:change` on its OWN target. When an incoming event's field/column doesn't match this
   instance's own, it resets its own `data-ashlar-sort-state` to `"none"`. When an incoming event matches
   the same field/column, duplicate controls (e.g. table header button and mobile toolbar)
   synchronize their `data-ashlar-sort-state` in real time.
4. **Deferred initialization via `queueBoot`.** Restoring saved sort (`data-ashlar-persist`) or booting
   pre-authored `data-ashlar-sort-state="asc"|"desc"` is deferred via `queueBoot` to ensure consumers
   (`ashlar-table`, `list`, `data-store`) have finished initializing before the initial sort fires.
5. **Type is inferred once per sort, not per pair.** `core.detectValueType` scans the current
   value set; if every non-empty value is a finite number, comparison is numeric, else
   `localeCompare` via `core.getLocale`. Per-pair type inference breaks comparator
   transitivity and produces wrong ordering — never do it.
6. **Schwartzian Transform (Pre-computed Keys).** In default DOM sorting, items are mapped once
   upfront into `{ el, val: _readItemValue(...) }`. Comparison operates strictly on in-memory keys,
   reducing DOM queries by up to 90% and eliminating querySelector calls inside the sort comparator.
   Sorted elements are moved in a single batch via `DocumentFragment`.

---

## ✅ Canonical Markup

```html
<th>
	<span>Name</span>
	<ul data-ashlar-sort="users-table" data-ashlar-sort-field="name" data-ashlar-sort-state="none">
		<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
		<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
		<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
	</ul>
</th>
```

**Icon convention — READ BEFORE COPYING THIS MARKUP.** Each button carries the icon of the sort
STATE it is visible in, never the icon of the direction it sets:

| Button | Visible when `data-ashlar-sort-state` = | Icon it carries |
|---|---|---|
| `data-ashlar-sort-dir="asc"` | `none` | `#ashlar-icon-arrows-sort` |
| `data-ashlar-sort-dir="desc"` | `asc` | `#ashlar-icon-arrow-up` |
| `data-ashlar-sort-dir="none"` | `desc` | `#ashlar-icon-arrow-down` |

**This is not a typo.** The `dir="desc"` button contains an UP arrow. The visible button always
performs the NEXT action (clicking `dir="desc"` sorts descending), but its icon always reports the
CURRENT state (the column is currently ascending — hence the up arrow). If the icon instead
matched the button's own `data-ashlar-sort-dir`, the header would visually lie about its own sort
order the instant the column reaches `state="asc"`: the user would see a down-arrow next to a
column that is actually sorted up. Do not "fix" the icons to match `data-ashlar-sort-dir` when
hand-authoring markup — that reintroduces the exact bug this convention exists to prevent. `content`
cannot substitute for this — these icons are an SVG sprite via `<use href>`, not a font glyph a
`::before { content }` rule could swap (see `docs/architecture/reference.md` §Icons).

- **SSR table column** — omit `data-ashlar-sort-field`; the `<ul>` must be a descendant of the `<th>`
  so the `th.cellIndex` fallback resolves. `data-ashlar-sort-field` and the SSR index path are never
  bridged — setting a field on an SSR-table column leaves `column` null and `ashlar-table`'s SSR sort
  has nothing to key off. Don't do both.
- **Data-driven table column** — set `data-ashlar-sort-field` to the same value as the `<th>`'s
  `data-ashlar-table-col`.
- **Plain list** — target a generic `<ul>`/`<li>` container by `id`; set
  `data-ashlar-sort-items="<selector>"` for deep targeting (mirrors `data-ashlar-search-items`).

---

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-sort` | `<ul>` (root) | Component root. Value is the `id` of the target being sorted. |
| `data-ashlar-sort-field` | Same as root | Opt-in. The record field name (data-driven). Omit for the `th.cellIndex` fallback (SSR/DOM only). |
| `data-ashlar-sort-state` | Same as root | *State*. `"none" \| "asc" \| "desc"`. Drives which trigger button is visible via CSS. Observed by `MutationObserver`. |
| `data-ashlar-sort-items` | Same as root | Opt-in. Deep CSS selector for default-DOM-behaviour reordering (mirrors `data-ashlar-search-items`). |
| `data-ashlar-sort-dir` | `<button>` (inside root) | `"asc" \| "desc" \| "none"`. Identifies which action this trigger performs. |
| `data-ashlar-persist` | Same as root | Opt-in. Persists `{ field, column, direction }` to `localStorage`. Give each `[data-ashlar-sort]` its own value (or `id`) — persistence is per-instance, not per-table. |
| `data-ashlar-hash` | Same as root | Opt-in. Synchronizes sort state to URL hash fragment (e.g. `#users-sort:price.asc`). Value is custom namespace; if empty defaults to `[targetId]-sort`. |
| `data-ashlar-query` | Same as root | Opt-in. Synchronizes sort column and direction to URL query parameter (e.g. `?sort=price.asc` or `?sort=amount.desc`). Value specifies query parameter name (defaults to `'sort'`). Interoperable with browser back/forward history (`popstate`). |
| `data-ashlar-table-empty` | Table rows | Rows carrying this attribute are excluded from sorting, alongside `hidden` rows and `data-ashlar-sort-exclude`. ashlar-table writes it on its empty and loading placeholder row; author it on a hand-written placeholder row in a plain table. |

### JavaScript API (`el.ashlarSort`)

| Member | Type | Description |
| :--- | :--- | :--- |
| `targetId` | `string` | The `id` of the target element. |
| `field` | `string \| null` | The authored field name, or `null`. |
| `column` | `number \| null` | The resolved `th.cellIndex` fallback, or `null`. |
| `nsKey` | `string \| null` | The resolved URL hash namespace, or `null`. |
| `hashEnabled` | `boolean` | True if URL hash synchronization is active on this instance. |
| `destroy()` | `() => void` | Removes listeners and tears down the instance. |


---

## ⚡ DOM Events

### `ashlar-sort:change`

Dispatched on the **target** element (never on the sort control itself) whenever a trigger button
is clicked, or on persisted-state restore.
- **Cancelable**: Yes. `e.preventDefault()` disables the default DOM-reorder and hands the intent
  fully to the consumer (e.g. `ashlar-table`, `list`).
- **Payload (`detail`)**: `{ field: string|null, column: number|null, direction: 'asc'|'desc'|'none', targetId: string }`.

---

## ⚠️ Common Pitfalls

- **Setting both `data-ashlar-sort-field` and expecting the index fallback to also work.** They are
  never bridged. Pick one per instance based on the mode (SSR → index fallback; data-driven →
  field).
- **Multi-column sort.** Not supported — single sort only. Multiple `[data-ashlar-sort]` instances
  targeting the same target enforce mutual exclusion automatically (see Philosophy §3).
- **Expecting JS to own the click cycle.** It doesn't — the circular order is CSS-driven via
  `[data-ashlar-sort-state]`. If the three trigger buttons aren't authored per the canonical markup,
  the cycle breaks visually even though the JS click handling still works.
- **Persisting without a stable key.** `data-ashlar-persist` with no value falls back to `el.id`; a
  bare `<ul data-ashlar-sort data-ashlar-persist>` with no `id` silently skips persistence
  (see `core.persistGet`/`persistSet` — `console.warn`s once).
- **Assuming every item carries the declared field.** When `data-ashlar-sort-field`
  is set and an item has no matching `[data-ashlar-field]`, that item's value is
  empty — it never contributes to type detection and sorts as `0` in a numeric
  column. Permanent non-data siblings (empty-state rows, totals rows) are the
  usual case.

---

## 🔧 Internals

Source: `components/sort/sort.js`. One instance per `[data-ashlar-sort]`, stored at `element.ashlarSort`.

### The three-step click (no cycle logic)

`_onClick` reads `data-ashlar-sort-dir` off the clicked button and sets `data-ashlar-sort-state` on the root,
which triggers `_syncAttribute` and `_apply(direction)`. `_apply()` updates `aria-sort` on parent `<th>`,
dispatches `ashlar-sort:change` on the target, and — only if not prevented — runs `_defaultSort`. There is no
`if (current === 'asc') then 'desc'` branch anywhere in this file; the SCSS cycle in
`theme/config/mixins/_sort.scss` decides which button is even clickable next.

### Mutual exclusion & Multi-Control Sync

Each instance adds its `ashlar-sort:change` listener to the resolved **target** element. When an incoming
event's field/column matches this instance's own, duplicate controls sync their `data-ashlar-sort-state`
and `aria-sort`. When an incoming event belongs to a different column, the losing instance resets to `"none"`
and drops its persist key.

### Default DOM behaviour

Only runs when the consumer does not call `preventDefault()`. Reorders `target.children` (or
`data-ashlar-sort-items` matches) by moving nodes into a `DocumentFragment` and re-appending — a single
reflow, not N individual moves. Value extraction: `readValue` on the `[data-ashlar-field="<field>"]`
descendant if `field` is set, else `readValue(item)` directly. The `column` index fallback is
**never** consulted here — it exists solely to populate the event payload for SSR/DOM table
consumers; see README "Field is optional" above.

### Persistence & Boot

`data-ashlar-persist` on the root, restored in the constructor via `persistGet('sort', dom)` and
applied via `_apply(saved.direction, true)` through `queueBoot`. Authoring `data-ashlar-sort-state="asc"|"desc"`
is also applied safely at boot via `queueBoot`.

### Destroy

Removes the click listener (root) and the `ashlar-sort:change` listener (target, if resolved). Does
not restore the DOM to its pre-sort order — that's a rendering side effect, not the component's
own teardown responsibility (same doctrine as `search.destroy()`).
