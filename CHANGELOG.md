# Changelog

All notable changes to `@livenetworks/ashlar` are documented here.
Generated from [`releases/`](https://github.com/livenetworks/ln-ashlar/tree/main/releases) via `npm run sync:changelog` — do not edit directly.

For GitHub releases and individual release pages, see [GitHub Releases](https://github.com/livenetworks/ln-ashlar/releases) and [`releases/README.md`](https://github.com/livenetworks/ln-ashlar/blob/main/releases/README.md).

---

## [v3.6.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.6.0.md) — January 2, 2027

> **Summary:** Select-all in `table-select` and `list` covers every row that passes the filter, including rows outside the DOM (see Upgrading). Column resize handles work with the keyboard and announce their width, and virtual tables measure their row height again when a column is hidden, shown or resized.

### Overview

**1. Select-all Covers the Whole Filtered Set (`table-select`, `list`).**
- In a virtual table (more than 200 rows) the header checkbox selects every row that passes the current search and filter, also the rows outside the DOM. Before, it selected only the few dozen rows near the visible area. Its checked and indeterminate state follows the same set.
- Unchecking it removes only those rows; selected rows that the filter hides stay selected.
- The pull event `ashlar-table:collect-rows` has a new optional field, `detail.filteredIds`: the row ids that pass the filter, set while virtual scrolling is active. `detail.rows` is unchanged.
- Windowed tables still hide the header checkbox.
- `list` follows the same rule for `data-ashlar-list-select-all`.

**2. Keyboard Column Resizing (`table-resize`, `core`).**
- Resize handles are focusable separators. The left and right arrow keys move the column edge 10px per keydown, mirrored in RTL and within the same limits as a drag. Releasing the key or leaving the handle saves the width once; `Escape` while a key is down cancels.
- Handles carry `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, and a name made of `data-ashlar-table-resize-label` (new, default `Resize column`) and the column name. A focused handle has a visible outline, also in the Tailwind theme.
- `createResize` handles the arrow keys for any focusable handle, and refuses a second resize while one is live.

**3. Row Height After a Column Change (`table`).**
- A virtual or windowed table measures its rows again after `ashlar-table:request-relock`. Hiding, showing or resizing a column that changes how text wraps no longer leaves wrong spacer heights, and the record at the top stays in place.
- `createVirtualScroll` returns `schedule()`, which asks for a frame without a scroll or resize.

**4. Column Cleanup (`table-columns`).**
- Removing `data-ashlar-table-columns`, or calling `destroy()`, shows the cells of every server-written row, also of rows that virtual scrolling or a filter keeps out of the DOM.

**5. Fixes (`dropdown`, `api-connector`, `date`, theme).**
- `dropdown`: the up and down arrow keys on the trigger open a closed menu and focus its last or first item.
- `api-connector`: an absolute request `url`, such as an absolute form action, is used as it is. Before, it was appended to `data-ashlar-api-base-url`.
- `api-connector`: a `url` given to `delete` or `bulkDelete` is the complete URL, as it already was for `update` (see Upgrading).
- `date`: a pattern in `data-ashlar-date` (`dd.MM.yyyy`) formats `<time>`, `<td>` and other text elements. Before, only keywords worked there.
- Tailwind theme: a `<button>` with `data-ashlar-confirm` and no `type` or `.btn` class looks like a button, except in a table row action or with a `.btn-soft`, `.btn-ghost`, `.btn-outline` or `.btn-link` class. Before, it had no padding, border or background.
- Tooltips enhanced with JavaScript wrap long text at 20rem. Before, the text ran out of the bubble.
- Labels of complete and current `stepper` steps use the full text color. Before, they were muted like upcoming ones.
- A card with `data-ashlar-mode="light"` inside a dark section has a light background, and the reverse.

**6. Performance (`table`, `list`, `repeater`, `date`, `time`, theme).**
- Scrolling the virtual table of the demo page `table-seed.html` (10,000 records, measured without `data-ashlar-debug`) takes 39% less time per frame: 62 ms instead of 102 ms on the same machine, style and layout included.
- `date` keeps one formatter per locale and format. Before, it built new ones for every cell.
- `time` keeps the language with its shared formatter. One render takes about half the time: 28 instead of 59 microseconds in `short`, 17 instead of 30 in `full`.
- The theme has no rule left that selects every child or descendant after a `:has()`. One scroll step restyles 592 elements of that page instead of 1,250. The computed styles of the demo pages compared are the same.
- `{{ key }}` text in a `table` or `list` row is written into the existing text node when its element has no `data-ashlar-*` attribute (see Upgrading). On `table-seed.html` the script part of a scroll frame takes half the time: 3.9 ms instead of 7.7 ms.
- `table` and `list` look up the row template once per render pass. Before, it was once or twice per new row.
- `repeater` syncs its add and remove buttons once per `ashlar-fill`. Filling an empty repeater with 200 rows takes 50 ms instead of 98 ms, and with 1,000 rows 0.5 s instead of 2 s. `add()` still syncs at once.

### Upgrading

- **Bulk actions act on more rows.** After select-all in a virtual table or list (more than 200 rows), `selectedIds` holds every row that passes the filter, not only the rows near the visible area. Check what your bulk actions do with a large selection, and show the number of affected rows (`selectedCount`) in the confirmation before a destructive action.
- **Resize handles are tab stops.** Each resizable column adds one. Set `data-ashlar-table-resize-label` on the table host when the page is not in English.
- **`api-connector` no longer adds a suffix to a given `url`.** `delete(id, url)` and `bulkDelete(ids, url)`, and the events `ashlar-api-connector:request-delete` and `ashlar-api-connector:request-bulk-delete` with `detail.url`, appended the id or `bulk-delete` to it. If your code relied on that, pass the complete URL. Calls without a `url` are unchanged.
- **Page code that watches rows with a `MutationObserver`.** When the text of a plain element inside a `table` or `list` row changes, the observer now gets a `characterData` record, not a `childList` record. Add `characterData: true` to the options of `observe()`. Elements with a `data-ashlar-*` attribute are unchanged.
- **Listeners for `ashlar-repeater:before-add` and `ashlar-repeater:added`.** During an `ashlar-fill`, the `disabled` state of the add and remove buttons is updated after the last row, not before each event.

---

## [v3.5.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.5.0.md) — December 28, 2026

> **Summary:** **Breaking for tables with row selection or column resizing** (see Upgrading): splits table column resizing, column visibility, and row selection into modular opt-in sub-components (`table-resize`, `table-columns`, `table-select`) sharing the `data-ashlar-table` host, lifts shared `columnLock` / `shownColumns` / `columnHeaderCells` / `setNumberValue` helpers into `core`, extends `scripts/build.mjs` for nested sub-component bundles, fixes `data-coordinator` stale-check, initialization-error, and optimistic-payload bugs, and adds the `table-columns.html` admin demo and full test coverage.

### Overview

**1. Modular Table Sub-Components (`table-resize`, `table-columns`, `table-select`).**
- Extracted three opt-in sub-components that attach directly to a `data-ashlar-table` host and communicate via DOM attributes and table host events:
  - **`table-resize`** (`components/table/resize/src/table-resize.js`): opt in with `data-ashlar-table-resize="independent|adjacent"`. Injects drag handles (`role="separator"`, `aria-orientation="vertical"`), paints live inline `<col>` widths while dragging, and commits comma-separated widths to `data-ashlar-table-resize-widths` on pointerup. Integrates via `ashlar-table:lock-columns` and `ashlar-table:request-relock`.
  - **`table-columns`** (`components/table/columns/src/table-columns.js`): opt in with `data-ashlar-table-columns`. Drives native `hidden` on `<th>` and matching `<td>` cells from `data-ashlar-table-columns-hidden`, re-applies idempotently on `ashlar-table:rows-rendered`, and requests a relock only when `table > colgroup` exists.
  - **`table-select`** (`components/table/select/src/table-select.js`): opt in with `data-ashlar-table-select`. Tracks selected `data-ashlar-table-row-id` keys in `selectedIds`, marks rows with `data-ashlar-table-select-checked`, manages header select-all (hiding it automatically when both `data-ashlar-table-window` and `data-ashlar-table-source` are present), owns `[data-ashlar-table-select-count]`, clears silently on source change, and handles `ashlar-table-select:request-clear`.
- Slimmed `components/table/src/table.js` and `components/table/src/table-model.js` by delegating these concerns out of the core table module.
- Extended `scripts/build.mjs` and schema/event/manifest sync scripts to discover and compile nested sub-component bundles under `components/<parent>/<sub>/src/<parent>-<sub>.js`.

**2. Core Helpers Lifted (`core`).**
- Added `components/core/column-lock.js` exporting `columnLock(widths, hostWidth)` and `shownColumns(widths)`.
- Added `columnHeaderCells(host)` and `setNumberValue(el, val)` to `components/core/dom.js` and re-exported them from `components/core/index.js`.

**3. Data Coordinator Fixes (`data-coordinator`).**
- `stale="0"` now explicitly skips the age check (avoiding false freshness when whole-second server clocks are ahead of the client clock).
- Skips initial auto-sync when `store.initializationError` is set so failed stores do not trigger a redundant force sync.
- Dispatches raw `data` (rather than the egress-mapped remote `payload`) to optimistic `ashlar-data-store:request-create` and `ashlar-data-store:request-update` events so local records stay in the store's domain shape.

**4. Demos, Docs & Tests.**
- Added `demo/admin/src/pages/table-columns.html` (and built `demo/admin/table-columns.html`), wired into `demo/admin/src/shell.html`.
- Added MCP docs for `table-columns`, `table-resize`, and `table-select`, updated `docs-guide/`, `components/COMPONENTS.md`, schemas, `web-types.json`, `ashlar.html-data.json`, `llms.txt`, and `docs/manifest.txt`.
- Added unit tests (`tests/table-columns.test.js`, `tests/table-resize.test.js`, `tests/table-select.test.js`) and headless tests (`tests/headless/table-columns.mjs`, `tests/headless/table-select.mjs`), and expanded `tests/core-helpers.test.js`, `tests/data-coordinator.test.js`, and existing table headless specs.

### Upgrading

**Breaking:** row selection and column resizing moved out of `ashlar-table`, and their public names changed. There are no aliases: an old name is ignored without an error. Tables that use neither feature need no change. Rename everything below in your markup, scripts and styles.

### Row selection (names from 3.3.0 and earlier, and 3.4.0)

| Up to 3.4.0 | 3.5.0 |
|---|---|
| `data-ashlar-table-selectable` | `data-ashlar-table-select` |
| `data-ashlar-table-row-select` | `data-ashlar-table-select-row` |
| `data-ashlar-table-col-select` | `data-ashlar-table-select-all` |
| `data-ashlar-table-selected` (footer count) | `data-ashlar-table-select-count` |
| `data-ashlar-table-dict="select-all"` | `data-ashlar-table-select-all-label` on the table host |
| `.ashlar-row-selected` (class on a selected row) | `[data-ashlar-table-select-checked]` (attribute) |
| `ashlar-table:select` | `ashlar-table-select:change` |
| `ashlar-table:select-all` | `ashlar-table-select:all` |
| `ashlar-table:request-clear-selection` | `ashlar-table-select:request-clear` |
| `el.ashlarTable.selectedIds` | `el.ashlarTableSelect.selectedIds` |
| `el.ashlarTable.selectedCount` | `el.ashlarTableSelect.selectedCount` |

Event payloads are the same. `ashlar-table-select:request-clear` must be dispatched on the `data-ashlar-table` host itself; one that bubbles up from a descendant is ignored.

### Column resizing (names from 3.4.0)

| 3.4.0 | 3.5.0 |
|---|---|
| `data-ashlar-table-widths` | `data-ashlar-table-resize-widths` |
| `data-ashlar-table-col-min` | `data-ashlar-table-resize-min` |
| `data-ashlar-table-col-max` | `data-ashlar-table-resize-max` |
| `data-ashlar-table-col-resize` (generated handle) | `data-ashlar-table-resize-handle` |
| `@mixin ashlar-table-col-resize` | `@mixin ashlar-table-resize-handle` |

- `data-ashlar-table-resize` and its values `independent` / `adjacent` are unchanged.
- **Saved widths start over.** The `localStorage` key contains the attribute name, so widths saved by 3.4.0 under `ashlar:{id}:data-ashlar-table-widths` are not read. Users set their widths once more.
- Removing `data-ashlar-table-resize` at runtime removes the handles but leaves the current widths until the table next locks its columns. In 3.4.0 the natural widths came back at once.

### Other changes

- **Deep imports from `components/table/src/table-model.js`:** the selection helpers moved to `components/table/select/src/table-select-model.js`, the width helpers to `components/table/resize/src/table-resize-model.js`, and `columnLock` to `components/core/column-lock.js`.
- **Per-component imports:** if importing individual component bundles directly, import the corresponding sub-component bundle (`components/table/resize/table-resize.js`, `components/table/columns/table-columns.js`, `components/table/select/table-select.js`) alongside `components/table/table.js`.
- **Optimistic `data-coordinator` writes:** listeners inspecting `ashlar-data-store:request-create` / `request-update` now receive the original unmapped `data` object locally while remote requests continue to send the `mapper.egress(data)` payload.

---

## [v3.4.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.4.0.md) — December 22, 2026

> **Summary:** Adds opt-in, persistable column resizing to `ashlar-table`, a shared `createResize` drag helper in `core`, and live reordering with a slide animation in `ashlar-sortable`.

### Overview

**1. Column Resizing (`table`).**
- Opt in with `data-ashlar-table-resize="independent|adjacent"`. In `independent` mode the table width follows the dragged column and the host scrolls horizontally; in `adjacent` mode the next column gives or takes the difference.
- `data-ashlar-table-widths` holds the column widths as comma-separated pixels, written once when a drag ends. An invalid value is ignored and never rewritten. Widths persist with `data-ashlar-persist`.
- `data-ashlar-table-col-min` / `data-ashlar-table-col-max` on a `<th>` set its limits. The default minimum is the larger of 40px and the cell's CSS `min-width`.
- A data-driven table keeps the user's widths when it leaves virtual scrolling. An authored `<colgroup>` needs one `<col>` per column-header cell.
- New mixin `ashlar-table-col-resize` for the generated drag handle, with matching Tailwind rules. `table-responsive` now also resets `width`.

**2. Shared Resize Helper (`core`).**
- New `createResize(handle, { axis, edge, onStart, onResize, onEnd })` in `components/core/resize.js`: pointer capture, clamped size, writing-direction support and one update per animation frame.

**3. Live Reordering (`sortable`).**
- Items change places while dragging, with a 180 ms slide that respects reduced-motion settings.
- `ashlar-sortable:reordered` fires once on release, and only if the position changed. `oldIndex` is the position at the start of the drag.
- A canceled pointer, or `destroy()` during a drag, restores the original order and sends no event.

**4. Demos, Docs & Tests.**
- New `table-resize.html` admin demo, a reworked `sortable.html`, and updated READMEs, `docs-mcp`, `docs-guide` and schemas.
- New `tests/core-resize.test.js` and `tests/headless/table-resize.mjs`; expanded sortable and table tests.

### Upgrading

- **`.ashlar-sortable--drop-before` and `.ashlar-sortable--drop-after` are removed.** Items now move live, so there is no drop indicator. Delete project CSS that targets these classes.
- **Canceled drags:** `pointercancel` used to end a sortable drag like a normal release. It now restores the original order without `ashlar-sortable:reordered`.
- **Going straight to 3.5.0 or later:** the column-resize attributes introduced here were renamed in [v3.5.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.5.0.md). Use the 3.5.0 names.

---

## [v3.3.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.3.0.md) — December 21, 2026

> **Summary:** Adds numeric and date range filters on the data-store path, "any of" matching for multiselect record values, a pure-CSS active-filter indicator that replaces `.ashlar-filter-active`, column-width re-locking for owned table colgroups, a viewport-safe popover block-size cap, and an event guard on `ashlar-table`.

### Overview

**1. Numeric and Date Range Filters (`filter`, `data-store`, `core`).**
- A `<fieldset data-ashlar-filter data-ashlar-filter-range="number|date">` holds inputs named `field[min]` / `field[max]`. New attributes `data-ashlar-filter-unit` (`s|ms`) and `data-ashlar-filter-scale` (for example MB to bytes).
- Bounds travel as the filter keys `field[min]` / `field[max]` and are inclusive and numeric in the data-store; missing or non-numeric values do not match. Dates use local start/end of day (DST-safe); `min > max` is swapped on typed values; number ranges also filter on `input`.
- State `data-ashlar-filter-values="min..max"` is in typed units and drives URL, hash and persist. Remote servers receive `field[min]=...&field[max]=...`.
- Ranges are supported on the data-store path only; SSR tables, SSR lists and the filter's own DOM path (plain lists and tables) ignore them and warn once in dev mode. New core export `parseRangeFilterKey`; new read-only getters `rangeType`, `rangeUnit` and `rangeScale` on `el.ashlarFilter`.

**2. Multiselect "Any Of" Matching (`core/matching`).**
- On the data-store path, an array record value matches if any element matches; this covers column filters on multiselect fields of data-driven tables and lists.

**3. Active-Filter Indicator Is Pure CSS (`filter`, `table-coordinator`, `theme`).**
- `data-ashlar-filter-values` is present only while a filter root is active (the checkbox consistency fixes are included). The rule is `[data-ashlar-popover-for]:has(+ [data-ashlar-popover] [data-ashlar-filter-values])`.
- New mixins: `filter-active-state`, `filter-active-dot`, and `filter-trigger-active` (a corner dot for neutral, outline or ghost triggers). The funnel keeps `table-filter-active`. `th > [data-ashlar-popover]` resets the inherited header text styling.
- `ashlar-table-coordinator` no longer writes a class.

**4. Table Column Widths Re-Lock (`table`).**
- An owned colgroup is re-measured inside the virtual-scroll frame when the host width or the set of visible columns changes. A data-driven virtual table locks on its first rendered frame. A data-driven table drops its lock when it leaves virtual mode (200 rows or fewer, or no results); a server-rendered table keeps its lock.
- Hidden columns get no `<col>`. The consumer `<colgroup>` opt-out is now documented. `destroy()` no longer clears a consumer's inline `table-layout`.

**5. Popover Block-Size Cap (`popover`, `theme`).**
- `max-block-size: min(var(--popover-max-height, 100dvh), calc(100dvh - 2 * var(--size-md)))`, scrolling inside. Structured popovers keep `min(80dvh, 36rem)` under the same viewport guard. Tailwind uses a 2rem margin. Placement measures the capped size.

**6. Table Event Guard (`table`).**
- `ashlar-table` reacts only to `ashlar-search:change` / `ashlar-filter:change` dispatched on its own root or its own `<table>`.

**7. Demos & Docs.**
- Popovers now follow their triggers in the admin demos; a range demo is on `filter.html`; `table-seed.html` has a side panel; `popover.html` has a long-content section; READMEs, `docs-mcp` and `docs-guide` are updated.

### Upgrading

- **`.ashlar-filter-active` is removed.** `ashlar-table-coordinator` no longer toggles it, and no other component writes it. The active-filter look comes from the filter's own state: CSS reads `data-ashlar-filter-values` through the trigger, `[data-ashlar-popover-for]:has(+ [data-ashlar-popover] [data-ashlar-filter-values])`. Delete project CSS that targets `.ashlar-filter-active` and move each filter popover directly after its trigger (inside the `<th>`, in the order label, sort, funnel button, popover; in a toolbar right after the button). A popover that does not follow its trigger still filters, but its trigger never shows the active look. `@include table-filter-active` still works as a look mixin.
- **Option-search clear buttons in a `<th>`:** after moving a column filter popover into its `<th>`, give its option-search clear button `data-ashlar-search-clear-for="<option list id>"`. A bare `data-ashlar-search-clear` inside the table resolves to the table's own search.
- **`/` shortcut:** author the toolbar search before the table. An option search inside a `<th>` would otherwise be the first `[data-ashlar-search-for]` the shortcut finds.
- **Table events:** `ashlar-table` now ignores `ashlar-search:change` / `ashlar-filter:change` that are not dispatched on its own root or its own `<table>`.
- **Popovers scroll internally:** panels are capped to the viewport; tune with `--popover-max-height`, which can only make a panel shorter. Structured popovers (`<header>` / `<main>` / `<footer>`) keep `min(80dvh, 36rem)`, scroll `<main>` and ignore `--popover-max-height`.
- **Table layout:** a data-driven table showing 200 rows or fewer (or no results) uses automatic layout: leaving virtual scrolling drops its owned `<colgroup>`, and it locks again on its next virtual render. Server-rendered rows still lock when they are parsed: an SSR table always, and a hydrated data-driven table until it first leaves virtual scrolling. An authored `<colgroup>` or CSS `table-layout: fixed` opts out.
- **New attributes are additive:** `data-ashlar-filter-range`, `data-ashlar-filter-unit` and `data-ashlar-filter-scale` change nothing for existing markup.

---

## [v3.2.2](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.2.2.md) — December 20, 2026

> **Summary:** Stabilizes floating overlays and nested popovers/dropdowns (single-scrim `::backdrop` suppression, modal-aware LIFO `Escape`, cascading close, non-yanking focus handling, and native `hidePopover()` sync), hardens `ashlar-theme` bootstrapper configuration and global guards, unifies remaining build/test tooling onto pure-JS `sass`, fixes quote-aware schema extraction for `web-types.json`, and aligns `ROADMAP.md` and release metadata.

### Overview

**1. Floating Overlays, Nested Coordination & Backdrop Suppression (`popover`, `dropdown`, `core/floating-stack.js`, `theme/`, `theme/tailwind/components.css`).**
- Added internal shared module `components/core/floating-stack.js` (not re-exported from `components/core/index.js`) coordinating LIFO `Escape` handling, modal-above-overlay awareness via `dialog:modal`, inner `preventDefault()` respect, transitive descendant containment (both DOM-nested and sibling/trigger-nested), and innermost-first cascading close.
- Replaced inline backdrop styling with the runtime `data-ashlar-floating-stacked` attribute and `:root:has(dialog:modal)` CSS rules in `theme/config/mixins/_card.scss` and `theme/tailwind/components.css` so stacked overlays and overlays open alongside a modal `<dialog>` suppress duplicate scrims while preserving non-blocking `pointer-events: none` and non-modal `dialog.show()` scrims.
- Fixed focus restoration across `popover` and `dropdown` (preventing outside-click focus yanking and stale `_dismissReason` leakage on canceled `before-close`), added native `toggle` (`hidePopover()`) sync to `dropdown`, removed duplicate Escape handling from `popover` and `dropdown`, and scoped keyboard/ARIA queries away from nested overlays.
- Updated floating panel styling with opaque elevated surfaces (`--shadow-floating: var(--shadow-lg)`), `--color-scrim-subtle`, structured `<header>`/`<main>`/`<footer>` popovers, `:focus-visible` outlines, `.ashlar-chevron` rotation, and `.app-header` ghost trigger border safety.

**2. Theme Bootstrapper Hardening (`components/theme/`).**
- Enforced deterministic first-valid-wins deduplication in `normalizeArray()` and `resolveStoredAttributes()` for duplicate `key` / `attr` entries (with lowercase attribute canonicalization, plain-object checks, and deduplicated `valid` arrays), preventing silent overwrites while ensuring invalid entries never claim a key or attribute.
- Added an isolated `Symbol.for('ashlar.theme.bound')` guard alongside own-property checks on `window.Ashlar` so prototype pollution, non-boolean `_themeBound` collisions, frozen namespaces, and primitive globals cannot break or throw during synchronous pre-paint initialization.

**3. Router, Link, Editor & Data-Store Hardening (`router`, `core`, `editor`, `data-store`).**
- Added `resolveNavigationTarget()` in `components/router/src/router-model.js` and hardened `shouldInterceptLink()` in `components/core/dom.js` with full origin, scheme, and `target` validation.
- Updated `editor` sanitization to track non-removal DOM mutations (`meta.mutated`) and strip control characters before URL checks.
- Wrapped `data-store` IndexedDB `probe.onsuccess` upgrade handling with cleanup on failure and deduplicated `observeLifecycle()` disposers via `WeakMap`.

**4. Build, Schema & Documentation Synchronization (`sass`, `scripts/sync-schemas.mjs`, `scripts/check-doc-links.mjs`, `web-types.json`, `ROADMAP.md`).**
- Replaced the remaining 7 `sass-embedded` imports (`scripts/docs/build.mjs`, `spa-starter/build.mjs`, and 5 test files) with pure-JS `sass` and removed `sass-embedded` from `devDependencies`.
- Fixed quote-pair matching in `scripts/sync-schemas.mjs` so descriptions containing embedded quotes (such as `data-ashlar-scroll-focus` and `data-ashlar-table-sticky`) are no longer truncated, propagated preserved component schema metadata before generating `web-types.json` / `ashlar.html-data.json`, and regenerated `web-types.json` at version `3.2.2`.
- Expanded `scripts/check-doc-links.mjs` to cover `PRESENTATION-DOCTRINE.md`, `.agents/AGENTS.md`, `docs-guide/`, and `ROADMAP.md`; cleaned `ROADMAP.md` to remove legacy `ln-*` identifiers, completed v2.x items, and obsolete session history; consolidated documentation across `popover`/`dropdown` shared floating-stack internals and backdrop docs, completed the `docs/README.md` index, regenerated `docs/manifest.txt`, stamped `docs-guide/_state.json`, and removed obsolete handoff/todo files.

### Upgrading

- **No breaking public JS API changes.** Existing component attributes, events, and `dist/ashlar-theme.iife.js` exports remain backward-compatible.
- **Popovers & dropdowns:** Pressing `Escape` now respects inner `preventDefault()` handlers, `dialog:modal` stacking order, and shared LIFO order across `popover` and `dropdown`; outside clicks never yank focus back to the trigger.
- **Build tooling:** Pure-JS `sass` is now used consistently across library, docs, starter, and test builds; run `npm ci` / `npm install` when updating environments to drop the removed `sass-embedded` dev dependency.

---

## [v3.2.1](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.2.1.md) — December 17, 2026

> **Summary:** Enforces the Skin Color Independence Invariant across `data-ashlar-skin` presets (`enterprise-edge` and `outline` now declare structure only—zero colour, surface, border-colour, tint, or density tokens), replaces custom JS theme switcher snippets with declarative `data-ashlar-persist` examples in documentation, and uses pure-JS `sass` to prevent `sass-embedded` protobuf crashes on CI.

### Overview

**1. Skin Color Independence Invariant (`theme/config/_theme.scss`, `theme/components/_enterprise-edge.scss`, `demo/themes/enterprise-edge.css`).**
- Enforced strict orthogonality between `data-ashlar-skin` (structure: radii, border widths, shadows, geometry, motion), `data-ashlar-mode` / `data-ashlar-theme` (polarity and brand palette), and `data-ashlar-density` (spacing and typography rhythm).
- Removed `--border-subtle` rebinding from `[data-ashlar-skin="outline"]` and stripped `--bg-sunken`, `--border-subtle`, `--btn-*`, `--panel-header-bg`, `--tint-*`, surface/foreground overrides, and compact density overrides from `[data-ashlar-skin="enterprise-edge"]` in both SCSS and `demo/themes/enterprise-edge.css`.
- Updated `tests/enterprise-edge.test.js` to assert structure-only root tokens and zero skin-level density overrides across all bundles.

**2. Documentation & Declarative Theme Switcher Examples (`docs-mcp/`, `docs-guide/`, `components/theme/`).**
- Documented the Skin Color Independence Invariant across `docs-mcp/css/theming.md`, `docs-mcp/patterns/workspace-shell.md`, `docs-mcp/doctrine/scss-architecture.md`, `docs-mcp/doctrine/presentation.md`, `docs-mcp/component-router.md`, `docs/architecture/reference.md`, `PRESENTATION-DOCTRINE.md`, and `scripts/sync-css-tokens.mjs`.
- Replaced custom JS theme switcher snippets with declarative `data-ashlar-persist` examples in `components/theme/README.md`, `docs-mcp/components/theme.md`, and `docs-guide/components/theme.md`.

**3. CI Build Reliability (`package.json`, `scripts/build.mjs`).**
- Switched SCSS compilation to pure-JS `sass` instead of `sass-embedded` to avoid native protobuf crashes in CI environments.

### Upgrading

- **No breaking public JS API changes.**
- **Using `enterprise-edge` with compact density:** Because `data-ashlar-skin="enterprise-edge"` no longer overrides density tokens, author `data-ashlar-density="compact"` explicitly on `<html>` when compact rhythm is desired.

---

## [v3.2.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.2.0.md) — December 16, 2026

> **Summary:** Introduces the standalone pre-paint `ashlar-theme` bootstrapper (`dist/ashlar-theme.iife.js` / `@livenetworks/ashlar/theme-init.js`) to prevent Flash of Unstyled Content (FOUC) and dark-to-light theme flicker across page loads and navigations, migrates `demo/admin` to the reusable component, enriches IDE and MCP attribute schemas with typed enum values for all four theming axes (`mode`, `skin`, `theme`, `density`), and expands both MCP and human guide documentation.

### Overview

**1. Pre-Paint Theme Bootstrapper (`ashlar-theme` / `components/theme/`).**
- Extracted the early `<head>` theme initialization logic from `demo/admin/src/shell.html` into a reusable, zero-core-dependency, ~2.3 KB classic synchronous IIFE (`dist/ashlar-theme.iife.js`, exported via `@livenetworks/ashlar/theme-init.js` and mirrored at `components/theme/theme.js`).
- Reads configured keys from `localStorage`, validates stored strings against an explicit `valid` allowlist, restricts target attribute names to safe `data-*` attributes (`/^data-[a-z0-9-]+$/i`), isolates per-key `localStorage` errors, and sets matched attributes on `document.documentElement` synchronously before stylesheet paint.
- Supports zero-config defaults independent of the Admin demo (`ashlar-mode`, `ashlar-skin`, `ashlar-theme`, `ashlar-density`), origin/app key isolation via `data-ashlar-theme-prefix`, full declarative mapping overrides via `data-ashlar-theme-config` on `<script>` or `<html>`, single-registration protection (`window.Ashlar._themeBound`), and on-demand re-application via `window.Ashlar.ashlarTheme.apply()`.

**2. Dual CSS + JS Schema Integration, Watch Mirroring & SCSS Preset Parity.**
- Updated `scripts/sync-schemas.mjs` to combine SCSS and JS provenance for `data-ashlar-mode`, `data-ashlar-skin`, `data-ashlar-theme`, and `data-ashlar-density` (`consumed_by: "both"`, `read_by: "theme"`), publishing complete enum values across `components/theme/theme.schema.json`, `ashlar.html-data.json` (VS Code), `web-types.json` (JetBrains), and `docs-mcp/schemas/ashlar-attributes-schema.json`.
- Added a Rollup `closeBundle` mirror hook in `scripts/build.mjs` so both `npm run build` and `npm run dev` (`--watch`) keep `dist/ashlar-theme.iife.js` and `demo/dist/ashlar-theme.iife.js` synchronized.
- Added unit tests in `tests/theme.test.js` asserting 1:1 preset parity between `DEFAULT_THEME_AXES`, `ATTRIBUTES`, and comment-stripped SCSS selectors in `theme/config/_theme.scss`, `theme/config/_density.scss`, and `theme/components/_enterprise-edge.scss`.

**3. Admin Demo Migration, MCP Corpus & Human Documentation (`docs-guide/`).**
- Migrated `demo/admin/src/shell.html` from its inline bootstrap script to `dist/ashlar-theme.iife.js` configured via `data-ashlar-theme-config`, expanded `#demo-theme-picker` to expose all 7 root brand palettes (`ocean`, `sunset`, `midnight`, `glass`, `aurora`, `violet`, `cyber`), and added the interactive showcase page `demo/admin/theme.html` under **JS Components**.
- Added MCP documentation and routing rules in `docs-mcp/components/theme.md`, `docs-mcp/component-router.md`, `docs-mcp/css/theming.md`, and `docs-mcp/guides/getting-started.md`.
- Added the human documentation reference page `docs-guide/components/theme.md` and updated `docs-guide/architecture-map.md`, `docs-guide/getting-started.md`, and `docs-guide/components/persist.md`.

### Upgrading

- **No breaking public API changes.** Existing HTML markup, CSS tokens, events, and components remain 100% backward-compatible.
- **Preventing theme flicker on navigation:** Place `<script src="/dist/ashlar-theme.iife.js"></script>` inside `<head>` **before** `<link rel="stylesheet">` (with no `defer`, `async`, or `type="module"` attributes), and ensure any UI theme switcher writes matching `localStorage` keys and allowlisted values.

---

## [v3.1.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.1.0.md) — December 15, 2026

> **Summary:** Comprehensive security, stability, cross-browser, and AI-discoverability release — adding deduplicated IndexedDB connection caching, per-page database isolation (`data-ashlar-data-store-db`), fail-closed `uuid()` Web Crypto fallback, lifecycle observer `dispose()` handles, inert `<template>` sanitization across all `editor` inputs, shared URL/attribute binding guards (`isUnsafeAttrName`, `isUrlAttr`, `isSafeUrl`), production `attributeFilter` optimization, non-intercepting `warn()` logging, cross-browser compatibility fixes, and unified AI/human contract documentation.

### Overview

**1. Security & Trust Boundaries (`editor`, `fill`, `table`, `link`, `router`, `crypto`, `include`).**
- `editor` now sanitizes HTML via an inert `<template>` across all seven entry points (initial `<textarea>`, `setHTML()`, `ashlar-editor:set-content`, textarea `input`, form `reset`, paste, and drag-and-drop), drops embedded/executable elements (`<script>`, `<style>`, `<iframe>`, SVG/MathML), rejects unsafe link-popover URLs, and enforces `rel="noopener noreferrer"`.
- Added shared DOM security helpers `isUnsafeAttrName`, `isUrlAttr`, and `isSafeUrl` in `components/core/dom.js`, enforced across `fill()`, `fillTemplate()`, `compileTokens()`/`applyTokens()`, `data-ashlar-table-cell-attr`, `shouldInterceptLink()`, `ashlar-link`, and `ashlar-router`.
- `uuid()` in `components/core/crypto.js` falls back from `crypto.randomUUID()` to `crypto.getRandomValues()` in non-secure contexts and fails closed if Web Crypto is unavailable (removing the `Math.random()` fallback).
- Documented server fragment trust boundaries (`include`, `ajax`, `record.html`), `crypto` KDF trade-offs, and CSP compatibility in [Security Architecture](https://github.com/livenetworks/ln-ashlar/blob/main/docs/architecture/security.md).

**2. IndexedDB Connection Resilience & Origin Isolation (`data-store`).**
- Extracted `components/data-store/src/db-connection.js` with pending-promise deduplication across concurrent opens, cache clearing on all failure paths (`probe.onerror`, `upgrade.onerror`, `blocked`, unavailable `indexedDB`), `onversionchange` + `onclose` recovery, and connection identity checks.
- Added `data-ashlar-data-store-db` (defaulting to `'ashlar_data_store'`) for page-wide IndexedDB database isolation across apps sharing an origin.

**3. Core Lifecycle Disposers, Observer Filtering & Clean Diagnostics (`core`).**
- `observeAttributes()` and `observeLifecycle()` now return an idempotent `dispose()` function and iterate snapshots during mutation batches.
- The shared `document.body` attribute observer narrows `attributeFilter` to registered/declared attributes in production (expanding to unfiltered automatically when active debug or wildcard `onAttrChange` is present), cutting host DOM churn scripting time by 70.6% in headless benchmarks.
- Removed global `console.warn` monkey-patching in favor of explicit dev-gated `warn()` exported from `core`.

**4. Cross-Browser Compatibility & AI/Human Discoverability.**
- Guarded `data-ashlar-autoresize` behind `@supports (field-sizing: content)` so browsers without `field-sizing` keep standard manual vertical resizing; synthesized `ashlar-editor:changed` when native editing commands omit `input`; escaped literal hyphens in demo email `pattern`s; documented the `tailwind.css` Firefox 128 minimum in [README](https://github.com/livenetworks/ln-ashlar/blob/main/README.md#-browser-support).
- Unified `docs-mcp/schemas/ashlar-attributes-schema.json` generation into `scripts/sync-schemas.mjs` (covering all 60 component folders plus `autoresize` and `theme`), automated `llms.txt` / `llms-full.txt` checks in `npm test`, included `llms.txt` in the npm package, documented all 121 `core` exports, and updated affected `docs-guide/` reference pages.

### Upgrading

- **No breaking public API changes.** Existing component attributes, events, and defaults (`setCryptoKey` `'sha256'`, `data-store` `'ashlar_data_store'`) remain backward-compatible.
- **Security enforcement:** Unsafe `javascript:`/`vbscript:`/non-raster `data:` URLs and `on*`/`srcdoc` attribute names supplied via `fill()`, `fillTemplate()`, `data-ashlar-table-cell-attr`, `editor`, `link`, or `router` are stripped or rejected; `uuid()` throws in non-standard environments lacking `crypto.getRandomValues()`.
- **Warnings:** `console.warn` is no longer intercepted globally; library warnings emit via `core`'s `warn()` helper when `window.Ashlar.debug === true` or `[data-ashlar-debug]` is active.

---

## [v3.0.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v3.0.0.md) — December 15, 2026

> **Summary:** Major release completing the move from the legacy `ln-` namespace to `ashlar` across the whole DOM contract — attributes (`data-ln-*` → `data-ashlar-*`), events (`ln-*:*` → `ashlar-*:*`), instance and window APIs, CSS classes, and component folders — plus cross-skin shell, layout, and overlay dismissal lifted into Ashlar, the new human documentation site (`docs.ashlar.software`), and the move of the full-application demos to the separate [Meridian Operations](https://github.com/livenetworks/meridian-operations) repository.

### ⚠️ Breaking Changes

**1. DOM namespace `ln-` → `ashlar`.** v2.7.0 renamed the brand but kept the `data-ln-*` / `ln-*` markup for compatibility. v3.0.0 renames the markup itself; there is no compatibility alias.

| Surface | v2.x | v3.0.0 |
|---------|------|--------|
| Attributes | `data-ln-toggle`, `data-ln-toggle-for` | `data-ashlar-toggle`, `data-ashlar-toggle-for` |
| Events | `ln-toggle:open`, `ln-toggle:before-open` | `ashlar-toggle:open`, `ashlar-toggle:before-open` |
| Element instance | `el.lnToggle` | `el.ashlarToggle` |
| Window constructor | `window.lnToggle` | `window.Ashlar.ashlarToggle` |
| CSS classes | `.ln-chip`, `.ln-upload__item` | `.ashlar-chip`, `.ashlar-upload__item` |
| Component folders | `components/ln-toggle/`, `components/ln-core/` | `components/toggle/`, `components/core/` |

**2. Tooling scripts renamed.** `npm run sync:ln-schemas` / `sync:ln-events` became `sync:schemas` / `sync:events` (the `:check` and `:strict` variants follow the same rename).

**3. Demos moved out of the repository.** `demo/reactive-showcase/` and `demo/spa/` were removed (along with the `build:demo-reactive` / `build:demo-spa` scripts). The full-application reference demo now lives in [Meridian Operations](https://github.com/livenetworks/meridian-operations). `demo/admin/`, `demo/landing/`, and `demo/scoped-theme.html` remain.

### Overview

**1. Cross-Skin Shell, Layout & Overlay Dismissal in Ashlar.**
- App-shell, layout, navigation, and page-header mixins that every skin needs moved from project/demo code into `theme/` and the Tailwind component layer.
- `router` and `ui-coordinator` took over shell-level overlay dismissal that projects previously wired by hand, covered by `tests/cross-skin-shell.test.js`.

**2. Human Documentation Site.**
- New `docs-guide/` corpus published at [docs.ashlar.software](https://docs.ashlar.software/): getting started, concepts, architecture map, a six-part tutorial, and a reference page for every module, built with `npm run docs:build`.

### Migration

1. Replace `data-ln-` with `data-ashlar-` in markup and templates, and `[data-ln-` with `[data-ashlar-` in selectors.
2. Rename event listeners `ln-{name}:` → `ashlar-{name}:`, instance reads `el.ln{Name}` → `el.ashlar{Name}`, and constructors `window.ln{Name}` → `window.Ashlar.ashlar{Name}`.
3. Rename CSS hooks `.ln-*` → `.ashlar-*` in project SCSS.
4. Update scripts that call `sync:ln-schemas` / `sync:ln-events`.
5. Enable `data-ashlar-debug` during migration — `verifyDOM` reports every unknown `data-ashlar-*` attribute with a spelling suggestion.

---

## [v2.9.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.9.0.md) — December 13, 2026

> **Summary:** Comprehensive DOM-first reactive runtime upgrades across `ln-core`, `ln-data-store`, `ln-data-coordinator`, `ln-list`, and `ln-table` — introducing keyed in-place DOM reconciliation (`renderList`, `reorderChildren` with `Element.moveBefore`), consistent seeded store reads and batched `store.settled` deliveries, shared virtual scrolling, keyed DOM preservation across SSR and `data[i].html` modes, development loop/duplicate-key diagnostics, and the **Ashlar Reactive Workspace** showcase (`demo/reactive-showcase/`) with updated architecture guides.

### Overview

**1. Keyed In-Place DOM Reconciliation (`renderList`, `reorderChildren`, `fill`).**
- `renderList()` now matches existing `[data-ln-render-key]` rows via `Map` (safe for keys like `"constructor"`, `"__proto__"`, `""`, and numbers), preserves DOM identity, focus, caret position, typed input state, event listeners, and nested component instances, and reorders with minimal DOM moves using a longest-increasing-subsequence pass (`reorderChildren`) and `Element.moveBefore` where supported.
- Duplicate keys render all items in order and emit a single development warning when debug mode is active (`hasActiveDebug()`). Container child membership is left untouched if `keyFn` or `fillFn` throws.
- `fill()` diff-checks DOM values before writing, skips `undefined`/missing keys, clears on `null` (`textContent = ''`, `removeAttribute`, `.value = ''`), synchronizes `.value` for `data-ln-attr="value:..."`, and respects `[data-ln-fillable]` and `[data-ln-render-key]` ownership boundaries. `fillTemplate()` prints `''` for `null` and `undefined`.
- `cloneTemplate()` validates cached `<template>` elements via `Map` + `WeakRef` and re-queries automatically if replaced or disconnected.

**2. Keyed DOM Preservation in `ln-list` & `ln-table` + Shared Virtual Scroll.**
- Extracted shared `virtual-scroll.js` (`createVirtualScroll`, `calculateVirtualWindow`, `keepScrollPosition`, `VIRTUAL_THRESHOLD = 200`, `BUFFER_ROWS = 15`), resolving scroll-anchoring runaway in `ln-list`, hidden-panel measurement, and overflow container detection.
- Data-driven template rows (including column-mapped `<th data-ln-table-col>` and `data-ln-table-cell-attr`-only `ln-table` templates, and `ln-list` generated-span rows) reuse existing DOM rows in place by record `id` across plain, virtual (`> 200`), and windowed (`data-ln-*-window`) modes via `compileTokens` / `applyTokens` and `reorderChildren`.
- SSR mode (`!isDataDriven`) and pre-delivery hybrid seeds retain each authored DOM element (`entry.el`) across boot, search, filter, sort, virtual scroll, and `destroy()` without HTML re-parsing, preserving scroll position via `keepScrollPosition`.
- Data-driven `data[i].html` mode (no `<template>`) keys rows via `htmlRecordKey` (`record.id` or root `data-ln-*-id` / `id`) and preserves unaffected DOM elements across updates, reorders, inserts, deletes, and virtual/windowed scrolling.
- Fixed `destroy()` guards in windowed `ln-list` and `ln-table` start-up timers so destroyed instances never mutate DOM or dispatch trailing events.

**3. Consistent `ln-data-store` Seeding & Batched `ln-data-coordinator` Delivery.**
- `ln-data-store` answers all four read methods (`getAll`, `count`, `getById`, `aggregate`) consistently from inline `<script type="application/json">` seeds until IndexedDB storage completes, and queues all write paths behind seed persistence.
- Added read-only `el.lnDataStore.settled` promise getter (never rejects) so `ln-data-coordinator` coalesces synchronous bursts of store writes into a single refresh per view instead of delivering once per IndexedDB transaction.

**4. Public `window.lnCore` Helpers, Project `data-*` Effects & Loop Diagnostics.**
- Exposed `createBatcher` and `dispatch` on `window.lnCore` for script-tag / IIFE pages without loading a second copy of `ln-core`.
- Declared `attributes` / `effects` in `registerComponent` now fire for their exact `data-*` name under any project prefix (e.g. `data-app-*`, `data-acme-*`), while unscoped `onAttrChange` remains `data-ln-*`-only.
- Added development-only loop diagnostics (`loop-watch.js`): 100 consecutive self-scheduling renders or self-writing effects without a macrotask emit one `console.warn` without halting execution.

**5. Reactive Workspace Showcase, Benchmarks & Documentation.**
- Added `demo/reactive-showcase/` ("Ashlar Reactive Workspace" and `checks.html` audit suite) demonstrating multi-writer `ln-task-coordinator`, `ln-task-details`, `ln-task-statistics`, `ln-task-activity`, and scenarios A–K.
- Added `benchmarks/reactivity/` comparing Ashlar, `ashlar-core`, Vue 3.5.47, and Svelte 5.60.2 (`RESULTS.md`, `PARITY.md`).
- Updated `docs/reactive.md`, `docs/custom-coordinator.md`, `docs/reactive-showcase.md`, `docs-mcp/`, `DOCTRINE.md`, `.claude/`, `llms.txt`, and `llms-full.txt` to reflect the actual DOM-first architecture.

### Upgrading

- **No breaking public API changes.** Existing component markup, attributes, events, and helper signatures remain backwards-compatible.
- **`fill()` `null` vs. `undefined`:** Passing `null` now clears text/attributes (`''` / `removeAttribute`), whereas `undefined` or an omitted key leaves existing DOM values untouched.
- **IIFE / script-tag pages:** Use `window.lnCore.createBatcher` and `window.lnCore.dispatch` instead of importing a second copy of `components/ln-core/index.js` alongside `dist/ashlar.iife.js`.
- **Single-row `data[i].html` updates:** When a keyed `data[i].html` record's own `html` string changes, that row is re-parsed as a unit while all unaffected rows keep their DOM identity; use `<template>` bindings when intra-row in-place updates are needed on changing rows.

---

## [v2.8.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.8.0.md) — December 10, 2026

> **Summary:** `ln-external-links` and `ln-ajax` react to markup added after page load again, which had been broken since `v2.1.12`. Both are now ordinary `registerComponent` components, `ln-external-links` removes only what it added and never touches editable content, and `observeLifecycle` refuses an entry that could never be called. Also: compact header buttons scale through `--btn-*` tokens, `ln-reveal` is safe to print, and the hint of `ln-external-links` can be translated.

### Overview

**1. Markup Added After Load Works Again.**
- Since `v2.1.12` the shared `childList` observer skips entries without a `query`, and `ln-external-links` and `ln-ajax` registered without one. Nothing reported it.
- `ln-ajax`: an inserted `[data-ln-ajax]` root, and every link or form inserted into a live root, are intercepted again. Until now the first ajax swap left its new links and forms doing full page loads.
- `ln-external-links`: external links added after load get `target`, `rel` and the screen-reader hint again.

**2. `ln-external-links` Keeps To Its Own Traces.**
- An `href` that changes from external to internal removes exactly what the component added. An authored `target` or `rel` comes back.
- Links in editable content are never decorated. Changing the URL of a link in `ln-editor` used to save the hint, `target` and marker with the text.
- Only `http:` and `https:` links are decorated.
- The hints are refreshed when `lang` changes on `<html>`.

**3. Load Order No Longer Matters.**
- `ln-obfuscator` no longer deletes what `ln-external-links` wrote. With the two loaded as separate files in the other order, an obfuscated internal link lost the `target` and `rel` its author wrote, and `ln-external-links:processed` carried the encoded URL.
- New rule in `DOCTRINE.md` §2: a component cleans up only after itself.

**4. `observeLifecycle` Requires a `query`.**
- A missing `query` throws instead of registering a callback that never runs. The function is now documented in `components/ln-core/README.md`.

**5. Token-Scoped Compact Header Buttons (`panel-header` & `btn-header`).**
- Removed the descendant `:is(button, a):where(:not(...)) { @include btn-header; }` rule (and the stale `label { --padding-y: var(--size-xs); }` override and unused `@use 'btn' as *;`) from `@mixin panel-header` in `theme/config/mixins/_card.scss`, restoring *One Component, One Definition* and *Delta-Only Inheritance*.
- Added `--btn-icon-size` support to `@mixin button-base` (`theme/config/mixins/_btn.scss`, defaulting to `1.25rem`) and scoped only the proportional scale delta on `@mixin panel-header` (`--btn-font-size: var(--text-xs)`, `--btn-line-height: 1.25`, `--btn-gap: var(--size-xs)`, `--btn-icon-size: 0.875rem`).
- Header buttons now shrink proportionally while preserving their density-reactive `--btn-padding-y` and `--btn-padding-x` breathing room across `compact`, `comfortable`, and `spacious` modes — with zero selector specificity clashes and zero leakage to plain header links.
- Updated `@mixin btn-header` (`theme/config/mixins/_btn.scss`) to match the same proportional token delta (preserving `--btn-padding-y/x` for labeled buttons and square `--size-2xs` padding for icon-only buttons).
- Aligned `--table-toolbar-block-size` in `theme/config/mixins/_ln-table.scss` and `theme/components/_enterprise-edge.scss` with `var(--btn-padding-y)` so sticky `<thead>` pins cleanly beneath `.ln-table__toolbar` across all density tiers.
- Updated `docs-mcp/css/cards.md` to document the scoped `--btn-*` token contract.

**6. Print-Safe `ln-reveal`.**
- Scoped the armed state (`[data-ln-reveal="idle"] { opacity: 0; }`) in `components/ln-reveal/ln-reveal.scss` to `@media screen`. Printing does not scroll, so every section the reader had not reached yet printed as a blank page.
- Updated `components/ln-reveal/README.md` and `docs-mcp/components/ln-reveal.md` to match.

**7. Translatable Hint in `ln-external-links`.**
- Added `data-ln-external-links-label`: the text of the screen-reader hint appended to external links. It was hard-coded English, so a screen reader read "(opens in new tab)" on pages in any language.
- Set it once on `<html>` (`<html lang="mk" data-ln-external-links-label="(се отвора во нов таб)">`), or on any part of the page in another language. The nearest one wins; a missing or blank value keeps `(opens in new tab)`, so existing projects are unchanged.
- Documented in `components/ln-external-links/README.md` and `docs-mcp/components/ln-external-links.md`, with a live example and headless coverage in `demo/admin/external-links.html`.
- Repaired two truncated closing tags in the source of that demo page.

### Upgrading

- **Check content saved by `ln-editor`.** It may already contain `<span data-ln-external-links-hint>`, `data-ln-external-link="processed"` and `target="_blank"` on links whose URL was edited. Remove them from the stored HTML.
- Calls to `window.lnAjax(...)` or `window.lnExternalLinks.process()` after inserting markup are no longer needed. They are harmless.
- `window.lnExternalLinks` is now a function; `.process()` works as before. `el.lnAjax` is an instance instead of `true`.
- Removing the `data-ln-external-link` marker no longer forces a second decoration. `ln-external-links:processed` fires when a link becomes external, and again when a removed link is inserted again.
- Projects that load the standalone files should upgrade `ln-obfuscator` and `ln-external-links` together.

---

## [v2.7.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.7.0.md) — December 10, 2026

> **Summary:** Full brand alignment from `ln-ashlar` to **Ashlar** across package exports, compiled JS/CSS bundles, SCSS theme entry points, brand assets, demos, IDE metadata, and AI/MCP documentation — while preserving the `data-ln-*` and `ln-*` DOM namespace for full markup compatibility.

### Overview

**1. Brand & Output Artifact Alignment (`ashlar.*`).**
- Renamed theme SCSS entry points from `theme/ln-ashlar*.scss` to `theme/ashlar.scss`, `theme/ashlar-core.scss`, `theme/ashlar-theme.scss`, `theme/ashlar-landing.scss`, `theme/ashlar-relaxed.scss`, and `theme/ashlar-dev.scss`.
- Updated `package.json`, `vite.config.js`, `scripts/build.mjs`, and `scripts/build-tailwind.mjs` to emit `ashlar.js`, `ashlar.iife.js`, `ashlar.css`, `ashlar-core.css`, `ashlar-theme.css`, `ashlar-landing.css`, `ashlar-relaxed.css`, `ashlar-tailwind.css`, `ashlar-dev.css`, and `ashlar-dev.js` (with IIFE globals `Ashlar`, `AshlarDev`, `AshlarComponent`).
- Renamed brand logos/emblems (`ashlar-logo*`, `ashlar-emblem*`, `ashlar-icon*`) and IDE metadata files (`ashlar.html-data.json`, `ashlar.code-workspace`).

**2. Documentation, Demos & AI Corpus Rebrand.**
- Rebranded `README.md`, `DOCTRINE.md`, `PRESENTATION-DOCTRINE.md`, `CLAUDE.md`, `.agents/AGENTS.md`, `docs/`, `docs-mcp/`, `components/*/README.md`, `llms.txt`, and `llms-full.txt` to **Ashlar**.
- Rebuilt all 71 admin demo pages, Landing, Corporate, DocuFlow, Workspace, and `spa-starter/` against the renamed `ashlar.*` bundles.
- Preserved `data-ln-*` attributes, `ln-*` component names, CustomEvents (`ln-{component}:{action}`), and existing repository/schema identifiers for zero-breakage markup compatibility.

---

## [v2.6.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.6.0.md) — December 10, 2026

> **Summary:** Five new presentation & navigation components (`ln-count`, `ln-marquee`, `ln-reveal`, `ln-scrollspy`, `ln-typewriter`), shared `prefersReducedMotion()` helper and CSS scroll-driven motion mixins, `ln-table` virtual row-pool rotation optimization, and recycled-row mirror fixes in `ln-date` and `ln-number`.

### Overview

**1. New Presentation & Navigation Components (`ln-count`, `ln-marquee`, `ln-reveal`, `ln-scrollspy`, `ln-typewriter`).**
- Added **`ln-count`** (`components/ln-count/`): viewport-triggered count-up decorator for `<data value="...">` / locale-formatted numbers that restores authored text verbatim, listens to `ln-core:locale-change`, and coordinates with `ln-number` via `ln-count:start` / `ln-count:done`.
- Added **`ln-marquee`** (`components/ln-marquee/`): endless horizontal ticker for `<ul>` lists that clones decorative `inert` / `aria-hidden="true"` items to cover the container twice and animates purely on the CSS compositor (`transform`), pausing on hover and focus.
- Added **`ln-reveal`** (`components/ln-reveal/`): SEO-safe, one-time fade-and-rise viewport entrance using a shared `IntersectionObserver` and Web Animations on `opacity` and `translate` with 90 ms batch staggering (capped at 450 ms) while leaving above-the-fold content visible.
- Added **`ln-scrollspy`** (`components/ln-scrollspy/`): tracks `#fragment` section links inside a navigation list via `IntersectionObserver`, setting `aria-current="location"` on active links and syncing `data-ln-scrollspy` with the active section id.
- Added **`ln-typewriter`** (`components/ln-typewriter/`): code-point-safe rotating typed/erased headline list with blinking caret, automatic pause on hover/focus/hidden tab, and full authored text preservation on `destroy()`.
- Added shared `prefersReducedMotion()` helper in `components/ln-core/motion.js` (re-exported from `components/ln-core/index.js`).

**2. CSS Scroll-Driven Motion & Presentation Demo (`theme/presentation/_scroll.scss`, `demo/landing/motion.html`).**
- Added `theme/presentation/_scroll.scss` providing `@mixin scroll-progress`, `@mixin timeline-progress`, `@mixin scroll-lit`, and `@property --ln-lit`, progressively enhanced behind `@supports` and `@include motion-safe`.
- Updated `theme/presentation/_navbar.scss` to highlight `[aria-current]:not([aria-current="false"])` links, registered new components in `theme/ln-ashlar-core.scss` and `components/index.js`, and added the interactive `demo/landing/motion.html` showcase (`build:demo-landing`).

**3. Virtual Table Row-Pool Rotation & Recycled-Row Mirror Fixes (`ln-table`, `ln-date`, `ln-number`).**
- Optimized `ln-table` virtual scrolling (`_shiftRowPool`) to rotate existing pool `<tr>` nodes across window shifts and skip re-rendering rows whose `_lnRecord` is still in the active window.
- Fixed `ln-date` and `ln-number` text elements when recycled `ln-table` rows overwrite `datetime`, `data-ln-date`, `data-ln-number`, or text content so self-written `data-ln-value` mirrors (`_mirrorValue`) follow the updated source instead of keeping stale values.
- Added unit tests (`tests/ln-count.test.js`, `tests/ln-marquee.test.js`, `tests/ln-reveal.test.js`, `tests/ln-scrollspy.test.js`, `tests/ln-typewriter.test.js`), headless localization regression tests (`tests/headless/localization.mjs`), and updated MCP docs, schemas, `web-types.json`, `ln-ashlar.html-data.json`, and `llms-full.txt`.

---

## [v2.5.7](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.5.7.md) — December 6, 2026

> **Summary:** Fix missing `dist/` bundles in npm/CDN packages by adding `build:dist` + `prepack` and guarding against symlinked `dist/`, plus prevent redundant DOM filtering in delegated `ln-search`/`ln-filter` mode.

### Overview

**1. npm & CDN Packaging Fix (`dist/` Bundles).**
- Added `build:dist` and `prepack` scripts to `package.json` so `npm pack` and `npm publish` always build fresh `dist/` bundles (`ln-ashlar.js`, `ln-ashlar.iife.js`, `ln-ashlar.css`, `ln-ashlar-landing.css`, `ln-ashlar-core.css`, `ln-ashlar-theme.css`, `ln-ashlar-relaxed.css`, `ln-ashlar-dev.*`, `ln-ashlar-tailwind.css`).
- Added a symlink guard in `scripts/build.mjs` so `dist/` is always created as a real directory (avoiding silent exclusion by `npm-packlist`).

**2. Delegated Search & Filter Isolation + Docs.**
- Updated `ln-search`, `ln-filter`, `ln-list`, and `ln-table` to track delegated mode (`_delegated`) and skip local DOM filtering when a coordinator claims the event.
- Added headless search delegation tests in `tests/headless/search.mjs` and expanded the DOM-First philosophy section in `README.md`.

---

## [v2.5.6](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.5.6.md) — December 2, 2026

> **Summary:** Refine layout and split-layout mixins, polish `.page-header` and `[data-skin="enterprise-edge"]` styling, update theme/reset tokens, and sync CSS/layout documentation and demo pages.

### Overview

**1. Layout & Split-Layout Refinements.**
- Updated `theme/config/mixins/_layout.scss`, `theme/components/_layout.scss`, and `theme/components/_enterprise-edge.scss` (along with `demo/themes/enterprise-edge.css` and `theme/tailwind/components.css`) for cleaner layout structure and split-layout behavior.
- Updated `theme/config/mixins/_page-header.scss` and `theme/config/mixins/_tabs.scss`.
- Added theme configuration updates in `theme/config/_theme.scss` and `theme/base/_reset.scss`.

**2. Documentation & Demo Updates.**
- Updated `docs-mcp/css/layout.md`, `docs-mcp/css/page-header.md`, `docs-mcp/css/theming.md`, `docs-mcp/css/mixins.md`, `docs-mcp/css/breadcrumbs.md`, `docs-mcp/components/ln-tabs.md`, and `docs-mcp/doctrine/html-markup-rules.md`.
- Updated `spa-starter/src/home/home.html`, `demo/spa/`, `demo/admin/`, and regenerated `llms.txt`, `llms-full.txt`, and `web-types.json`.

---

## [v2.5.4](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.5.4.md) — December 1, 2026

> **Summary:** Fix `[data-skin="enterprise-edge"]` two-panel split-layout container-query scope, tighten `.page-header` and `.section-card > header` paddings, eliminate page-level horizontal overflow, and fill full-page `[data-ln-table]` views to the bottom of the viewport.

### Overview

**1. Fix Two-Panel Split Layout Scope in `theme/components/_enterprise-edge.scss`.**
- Moved `.app-main > section` (`overflow: hidden`) and `> .app-content-wrapper` (`flex: 1; min-height: 0;`) out of `@include cq-up(medium, content)` into `@include mq-up(lg)` — because `.app-content-wrapper` is the `content` container host, `@container content` can only match its descendants (`> #{$split-layout}`), not its ancestors.

**2. Full-Page Data Table Fill-Height & Zero Horizontal Overflow.**
- Added `overflow-x: hidden` on `.app-main > section` under `[data-skin="enterprise-edge"]` to prevent 3–4px page-level horizontal scrollbars on full-screen viewports.
- Added full-page table rules for `.app-main > section:has(> .app-content-wrapper > :is([data-ln-table], [data-ln-table-coordinator]):last-child)`: lifts the `min(75dvh, 48rem)` `max-block-size` cap, sets `flex: 1; min-height: 0; grid-template-rows: 1fr auto`, and aligns `footer` / `.ln-table__footer` to the bottom (`align-self: end; margin-block-start: auto`).

**3. Tighter Header Paddings.**
- Reduced `.page-header` vertical padding to `var(--size-xs-up)`, `--gap` to `var(--size-2xs)`, and subtitle top margin to `var(--size-2xs)`.
- Tightened `.section-card > header` with `padding-block: var(--size-xs); min-height: 0;`.

---

## [v2.5.3](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.5.3.md) — December 1, 2026

> **Summary:** Add flush two-panel split-layout panes and a compact enterprise heading scale to `[data-skin="enterprise-edge"]`, plus a new `split-layout.html` admin demo and selector documentation.

### Overview

**1. Two-Panel Split Layout in `theme/components/_enterprise-edge.scss`.**
- At `@include cq-up(medium, content)` (`>= 880px`), any two-panel container inside `.app-content-wrapper` matched by `:is(section, div):not(.section-card):has(> :nth-child(2):last-child):has(.section-card)` automatically renders as flush, independently scrollable panes (`min-height: 0; overflow-y: auto; overscroll-behavior: contain`) separated by a `1px` `var(--border-subtle)` vertical divider (`border-inline-end` on `:first-child`), with zero markup changes and without affecting other skins.

**2. Compact Heading Scale in `theme/components/_enterprise-edge.scss`.**
- Tightened heading roles inside `.app-content-wrapper` (`h1` -> `heading-md`, `h2` -> `heading-sm`, `h3` -> `title-md`) and `.page-header` (`h1` -> `heading-sm`, `p` -> `body-sm`) via `@include typography(...)` so `data-density` remains an independent axis.

**3. Demo & Documentation.**
- Added `demo/admin/src/pages/split-layout.html` (and built `demo/admin/split-layout.html`) replicating the two-panel editor + register pattern.
- Documented the `enterprise-edge` two-panel split-layout selector contract and consumer grid CSS in `docs-mcp/css/theming.md`.

---

## [v2.5.2](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.5.2.md) — December 1, 2026

> **Summary:** Promote `[data-skin="enterprise-edge"]` from demo-only CSS into the published `theme/` SCSS system and `dist/` bundles so consumers can activate `data-skin="enterprise-edge"` directly from `@livenetworks/ashlar`.

### Overview

**1. `enterprise-edge` Skin Tokens in `theme/config/_theme.scss`.**
- Added `[data-skin="enterprise-edge"]` token overrides (`--max-w-container: 100%`, `--radius-*`, `--shadow-*`, `--btn-*`, `--panel-header-bg: var(--bg-sunken)`, `--transition-*`, `--tint-*`) alongside `glass`, `outline`, and `hairline`.

**2. Edge-to-Edge App Shell & Flush Tables in `theme/components/_enterprise-edge.scss`.**
- Extracted the generic `[data-skin="enterprise-edge"]` structural rules for `.app-wrapper`, `.app-main > section`, `.app-content-wrapper`, `.page-header`, `.section-card`, and flush sticky-header tables (`table`, `.table-container`, `[data-ln-table]`, `.ln-table__toolbar`, `.ln-table__footer`).
- Imported `components/enterprise-edge` in `theme/ln-ashlar-theme.scss` and `theme/ln-ashlar-relaxed.scss` so it is included in both direct SCSS imports (`@livenetworks/ashlar/theme/ln-ashlar`) and prebuilt `dist/` CSS bundles.

---

## [v2.5.1](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.5.1.md) — December 1, 2026

> **Summary:** Restore `@livenetworks/ashlar` npm package manifest (`package.json`) for public registry publishing, add `enterprise-edge` skin rows to `scripts/sync-css-tokens.mjs`, and preserve zero runtime dependencies.

### Overview

**1. npm Package Manifest Restoration (`package.json`).**
- Restored `@livenetworks/ashlar` package metadata, `publishConfig` (`access: public`), `main`/`style`/`web-types`/`files`/`exports` entry points, and framework build/sync/test scripts (replacing the private `ln-ashlar-demos` manifest accidentally committed in `43472062`).
- Moved local dev server and Cloudflare Worker tooling (`express`, `tsx`, `typescript`, `@types/express`, `@types/node`) into `devDependencies` (`serve`, `lint:server`, `test:server`, `dev:cf`, `deploy:cf`) so `@livenetworks/ashlar` remains strictly zero-runtime-dependencies on npm.

**2. Token Sync Script Alignment (`scripts/sync-css-tokens.mjs`).**
- Added `outline`, `hairline`, and `enterprise-edge` rows to `generateThemingTable()` so `npm run sync:css-tokens:check` passes without drift against `docs-mcp/css/theming.md`.

---

## [v2.5.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.5.0.md) — December 1, 2026

> **Summary:** Edge-to-edge `enterprise-edge` layout & page-level sticky table headers for `demo/admin/`, multi-page SPA Workspace routing & IndexedDB store seeding (`demo/workspace/` + Express/Worker routes), and updated MCP CSS/pattern documentation.

### Overview

**1. Edge-to-Edge Admin Layout & Sticky Table Headers (`demo/themes/enterprise-edge.css`).**
- Upgraded `[data-skin="enterprise-edge"]` for the two-column `app-shell` in `demo/admin/`: flattened `.app-wrapper` to `--bg-base`, stripped outer `.app-main > section` and `.app-content-wrapper` gutters (`max-width: 100%`, `gap: 0`), and joined `.section-card` panels edge-to-edge with `0` radius and 1px horizontal hairline dividers.
- Added `--panel-header-bg: var(--bg-sunken)` and full-bleed sunken title bands for `.section-card > header`, `.page-header`, and `#dashboard-welcome`, plus crisp 1px-gap hairline grids for `#dashboard-stats` and `#dashboard-main`.
- Flushed tables, `.table-container`, `[data-ln-table]`, `.ln-table__toolbar`, and `.ln-table__footer` edge-to-edge with zero outer margins/padding (both pure-table sections and mixed-content sections).
- Un-trapped `<thead>` and `.ln-table__toolbar` sticky positioning across Ashlar SCSS, Tailwind v4, and Relaxed bundles via `overflow: clip; max-block-size: none` on `.section-card`, `.table-container`, and `main:has(> table)` (while preserving `[data-ln-table]`'s bounded virtual-scroll viewport).

**2. Multi-Page Workspace SPA & Deep-Link Routing (`demo/workspace/`, `server.ts`, `worker.ts`).**
- Expanded `demo/workspace/` into a multi-view SPA powered by `ln-router`, inline JSON seeding into `ln-data-store` (`ws_issues`, `ws_inbox`, `ws_teams`), `ln-fill` inspector hydration, sortable queues, roadmaps accordion, and modal CRUD (`ln-modal` + `ln-form` + `ln-validate` + `ln-toast`).
- Added Apache rewrite rules (`demo/workspace/.htaccess`) and `/workspace/*` + `/demo/workspace/*` SPA deep-link fallbacks in `server.ts` and `worker.ts`.

**3. MCP Documentation Corpus Updates (`docs-mcp/`).**
- Updated `docs-mcp/css/theming.md`, `docs-mcp/css/tables.md`, and `docs-mcp/patterns/workspace-shell.md` to document the edge-to-edge `app-shell` skin layer, `--panel-header-bg`, flush tables, and `overflow: clip` page-level sticky `<thead>` pattern.

---

## [v2.4.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.4.0.md) — November 30, 2026

> **Summary:** New `enterprise-edge` structural skin, interactive three-column Linear-inspired Workspace demo (`demo/workspace/`), and expanded MCP documentation (`patterns/workspace-shell.md`, `css/theming.md`, `css/app-shell.md`, `doctrine/presentation.md`, and `component-router.md`).

### Overview

**1. `enterprise-edge` Structural Skin (`demo/themes/enterprise-edge.css` & `demo/workspace/workspace.css`).**
- Introduces the polarity-agnostic `[data-skin="enterprise-edge"]` skin with full-bleed container geometry (`--max-w-container: 100%`), crisp 3–16px radii, flat resting and input surfaces (`--shadow-xs: none`, `--shadow-sm: none`, `--shadow-resting: none`, cleared `--surface-highlight`) while preserving floating/overlay shadows (`--shadow-md`, `--shadow-xl`) for popovers and modals.
- Rebinds subtle neutral secondary button borders (`--btn-border: var(--border-subtle)`) and fast cubic-bezier motion (`--transition-fast/base/slow` plus `--transition: var(--transition-base)` to prevent `:root` freeze).
- Registered **Enterprise Edge** in the `demo/admin/` Appearance → Skin picker (across Light/Dark modes, all color palettes, and all 3 CSS engines), and designed to pair seamlessly with `data-density="compact"`.

**2. Three-Column Workspace Demo (`demo/workspace/` & Demo Hub).**
- Added a full-height (`100dvh`) three-pane workspace demo (collapsible navigation sidebar with nested team tree, flush grouped issue list/board canvas, and collapsible right detail inspector with live progress metrics and SVG curve) built on native `ln-ashlar` primitives (`ln-toggle`, `ln-popover`, `ln-modal`, `ln-validate`, `ln-toast`).
- Includes a live **Views** popover for switching Mode (`Light`/`Dark`), Skin (`Enterprise Edge`, `Hairline`, `Outline`, `Default`), and Density (`Compact`/`Comfortable`), plus status cycling, multi-criteria filtering, keyboard search (`/`), and modal issue creation.
- Linked the new demo from `demo/index.html` and added `workspace/index.html` to `demo/sitemap.xml` via `demo/admin/src/build-pages.mjs`.

**3. MCP Documentation Corpus Updates (`docs-mcp/`).**
- Added `docs-mcp/patterns/workspace-shell.md` following the `_templates/pattern.md` parsing contract.
- Updated `docs-mcp/css/theming.md` to document `outline`, `hairline`, and `enterprise-edge` structural skins alongside cascade invariants for flat-resting skins (`--shadow-xs`/`--shadow-sm` and `--transition` rebinds).
- Cross-linked `workspace-shell` from `docs-mcp/css/app-shell.md`, updated the skin axis in `docs-mcp/doctrine/presentation.md`, and added a routing row in `docs-mcp/component-router.md`.

---

## [v2.3.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.3.0.md) — November 29, 2026

> **Summary:** Out-of-the-box horizontal table scrolling with bounded scrollports and pinned chrome, natural column fitting and fixed-layout support (`table-fixed`), interactive control isolation in `ln-ajax` and `ln-sortable`, header/button polish, and official `ashlar.software` domain links.

### Overview

**1. Out-of-the-Box Horizontal Table Scrolling & Bounded Scrollports.**
- `[data-ln-table]` (`@mixin ln-table`), `.table-container`, and bare `<table>` elements directly inside `panel-body` now establish a bounded desktop scroll viewport (`overflow: auto`, `overscroll-behavior-x: contain`, `max-block-size: var(--table-max-block-size, min(75dvh, 48rem))`) instead of clipping wide tables with `overflow-x: clip`.
- `[data-ln-table]` and `panel-body:has(> table)` use container-query grid tracks (`display: grid; grid-template-columns: minmax(100%, max-content);` + `container-type: inline-size`) so toolbars, quick filters, filter chips, footers, and in-thead toolbars stay pinned to `100cqi` at `inset-inline-start: 0` during horizontal scrolling.
- Below the `md` breakpoint (`< 768px`), mobile card mode drops the nested scrollport (`display: block; overflow: clip; max-block-size: none;`), and `ln-table.js` dynamically rebinds its scroll listener when resizing across `768px`.
- Lowered the default `--table-min-width` fallback from `768px`/`600px` to `0` so narrow tables never get spurious horizontal scrollbars.

**2. Natural Column Fitting & First-Class Fixed Layout (`theme/` + `ln-table`).**
- Multi-word `<th>` headers now wrap cleanly (`white-space: normal; text-wrap: balance; line-height: 1.3; overflow-wrap: break-word;`) instead of inflating column widths, while `.nowrap` retains single-line ellipsis truncation and `th[data-ln-table-col-select]` reserves `inline-size: 3rem`.
- `ln-table` data cells cap single-line width via `--table-cell-max-width` (`20rem`) with `text-overflow: ellipsis` (reset to `max-inline-size: none` in `@mixin table-responsive`).
- Added `@mixin table-fixed` and `table.table-fixed` (`--table-layout: fixed`) alongside `--table-layout` support in `table-base`.
- Upgraded `ln-table._lockColumnWidths()` to respect consumer-authored `<colgroup>` and CSS `table-layout: fixed`, lock columns with fluid `%` when fitting the host and `px` when naturally overflowing, and preserve consumer-authored `<colgroup>` elements on `destroy()`.

**3. Interactive Control Isolation (`ln-ajax` & `ln-sortable`).**
- `ln-ajax` now skips clicks originating inside nested interactive controls (`button`, `input`, `select`, `textarea`, `label`, `summary`, `[role="button"]`, `[data-ln-sortable-handle]`) inside AJAX-intercepted links so nested actions execute without hijacking navigation.
- `ln-sortable` intercepts drag-handle clicks in capture phase and stops propagation on drag pointer events so sortable handles inside clickable cards/links never trigger navigation.

**4. App Header & Button Polish, Domains & Documentation.**
- Aligned header `<a>` and `<button>` actions in `@mixin app-header` (`min-height: 0`, `--btn-line-height: 1.25`) and added square `--size-2xs` padding for icon-only buttons in `@mixin btn-header`.
- Linked `ashlar.software`, `demo.ashlar.software`, and `docs.ashlar.software` across package metadata, `README.md`, and `llms.txt`, and updated `docs-mcp/css/tables.md`, `docs-mcp/css/mixins.md`, and `docs-mcp/components/ln-table.md`.

---

## [v2.2.10](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.10.md) — November 28, 2026

> **Summary:** Lifecycle & DOM ownership fixes in `ln-translations` and `ln-repeater`, shared `coerceBool()` helper in `ln-core`, automated doc link validation, and MCP/doctrine alignment.

### Overview

**1. Lifecycle & DOM Ownership (`ln-translations` & `ln-repeater`).**
- `ln-translations.destroy()` now tracks and removes only dynamically cloned fields (`_clonedFields`), strips `data-ln-translatable-lang` only from originals it tagged (`_flaggedOriginals`), preserves server-rendered (SSR) translation inputs, and restores the initial `hidden` state of `[data-ln-translations-add]` (`_triggerHiddenSnapshots`).
- `ln-repeater.destroy()` now snapshots and restores initial `disabled` and `aria-disabled` state across all mutated triggers via a `Map` (`_triggerSnapshots`), preserving authored state even on moved or retargeted external `[data-ln-repeater-add-for]` triggers.

**2. Shared Boolean Coercion (`ln-core` + `ln-repeater`).**
- Lifted `_coerceBool` from `components/ln-core/form.js` as exported `coerceBool()` (also re-exported from `components/ln-core` and `window.lnCore.coerceBool`).
- Updated `ln-repeater._populateRow()` to use `coerceBool()` instead of `!!val`, ensuring boolean strings such as `"false"`, `"0"`, `"off"`, and `"no"` coerce to `false`.

**3. Documentation Integrity, Router & Automated Verification.**
- Added `scripts/check-doc-links.mjs` (`npm run check:doc-links`) and wired it into `npm test`, verifying all markdown files with zero broken relative links and zero `file:///` paths.
- Unified 3-layer architecture numbering across `README.md`, `DOCTRINE.md`, and `.agents/AGENTS.md`; updated `README.md` to document both prebuilt `dist/` exports and raw source imports.
- Updated `docs-mcp/component-router.md` (removed stale `ln-dictionary` TODO, corrected `ln-translations` summary, refined Golden Rule #2) and aligned `ln-sortable`/`ln-http` and MCP component docs (`status: stable`).
- Explicitly documented intentional design boundaries: Tailwind v4 semantic component stylesheet (`theme/tailwind/`) parity with class-free HTML, non-transactional `ln-fill` clearing in `ln-translations`, component-owned `active`/`menu` mount containers, `_populateRow()` vs. `populateForm()` rationale in `ln-repeater`, and `data-ln-value` type widening in global IDE metadata.

**4. Schema Classification & Test Coverage.**
- Partitioned intentional `KNOWN_CSS_ONLY_ATTRS` from unplaced CSS attributes in `scripts/sync-ln-schemas.mjs`.
- Added `coerceBool()` unit tests in `tests/ln-repeater.test.js`, SSR `destroy()` checks in `tests/headless/translations.mjs`, and `tests/headless/repeater.mjs` (including nested repeaters and retargeted external trigger teardown).

---

## [v2.2.9](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.9.md) — November 24, 2026

> **Summary:** npm registry release for `ln-repeater` and `ln-translations` dynamic-row sync (superseding previously used npm version `2.2.8`), plus draft-release handling fix in `scripts/publish-github-releases.mjs`.

### Overview

**1. npm Version Bump (Supersedes `2.2.8`).**
- Publishes the full `v2.2.8` feature set (`ln-repeater` dynamic form-row component, `ln-translations` `onSubtreeChange` dynamic-row sync & `resolveTranslationValue`, interactive `demo/admin/repeater.html`, schemas, and documentation) as `@livenetworks/ashlar@2.2.9` on npm.

**2. GitHub Releases Automation Fix.**
- Updated `scripts/publish-github-releases.mjs` to pass `--draft=false` (and `--prerelease=false` when setting `--latest`) during `gh release edit`, preventing `HTTP 422: Latest release cannot be draft or prerelease` when re-publishing a tag that had a leftover draft release.

---

## [v2.2.8](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.8.md) — November 24, 2026

> **Summary:** New `ln-repeater` generic dynamic form-row component (`min`/`max` bounds, `{index}`/`{index1}` token substitution, optional reindexing, external `data-ln-repeater-add-for` triggers, `ln-fill` hydration, and `ln-sortable` composition) plus automatic dynamic-row synchronization (`onSubtreeChange`, `sync()`, and nested prefix value resolution) in `ln-translations`.

### Overview

**1. New `ln-repeater` Component (`components/ln-repeater/`).**
- Implemented the Two-Tier `ln-repeater` primitive ([repeater-model.js](https://github.com/livenetworks/ln-ashlar/blob/main/components/ln-repeater/src/repeater-model.js) + [ln-repeater.js](https://github.com/livenetworks/ln-ashlar/blob/main/components/ln-repeater/src/ln-repeater.js)) for dynamic repeatable form rows cloned from an authored HTML `<template>`.
- Supports `data-ln-repeater-min` / `data-ln-repeater-max` bounds (auto-seeding rows on init when empty and syncing native `disabled` / `aria-disabled` on internal and external `[data-ln-repeater-add-for]` / `[data-ln-repeater-remove]` triggers), `{index}` (0-based) and `{index1}` (1-based) placeholder substitution, SSR max-index detection, monotonic default indices, opt-in sequential renumbering via `data-ln-repeater-reindex` (including on `ln-sortable:reordered`), accessible focus management on add/remove, and `ln-fill` create/edit hydration.
- Added functional CSS (`components/ln-repeater/ln-repeater.scss`), theme mixin and bindings (`theme/config/mixins/_repeater.scss`, `theme/components/_repeater.scss`) with horizontal flex side-by-side layout for `[data-ln-translatable]` fields inside repeater rows, and dev diagnostics (`components/ln-repeater/ln-repeater-dev.scss`).

**2. Dynamic Row Synchronization & Nested Prefix Resolution in `ln-translations`.**
- Wired `onSubtreeChange` via `ln-core`'s shared lifecycle observer and added `dom.lnTranslations.sync()` (`components/ln-translations/src/ln-translations.js`) so dynamically inserted `[data-ln-translatable]` wrappers (such as rows appended by `ln-repeater`) automatically receive default-language flags and clones for every currently active language with zero coupling between components.
- Added `resolveTranslationValue(values, field, prefix)` in `components/ln-translations/src/translations-model.js` to resolve nested bracketed prefix paths (e.g. `options[0]` → `values.options[0].label`) cleanly during `ln-fill` hydration without leaking top-level field values.

**3. Demo Page, Documentation, Schemas & Tests.**
- Added the interactive admin demo page (`demo/admin/src/pages/repeater.html` → `demo/admin/repeater.html`) showcasing basic options, translatable + sortable rows, multi-field indexed rows with external add trigger, and modal create/edit `ln-fill` hydration.
- Added component documentation (`components/ln-repeater/README.md`, `docs-mcp/components/ln-repeater.md`), updated `docs-mcp/component-router.md`, `README.md`, `docs/README.md`, `llms.txt` / `llms-full.txt`, attribute/event catalogs, and unit tests (`tests/ln-repeater.test.js`, `tests/ln-translations.test.js`).

---

## [v2.2.7](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.7.md) — November 23, 2026

> **Summary:** `ln-fill` reactivity and modal/dropdown styling fixes for `ln-translations`, keyboard-accessible wrapping pills and `fieldset`/`legend` defaults, new `@mixin icon-tile` / `card-add` / `btn-header` / `grid-fill` mixins with container-query grid support, plus root `CHANGELOG.md`, npm release-note packaging, and automated GitHub Releases workflow.

### Overview

**1. `ln-translations` `ln-fill` Integration & Dropdown/Modal Styling Fixes.**
- Added host-level `ln-fill` handling (`components/ln-translations/src/ln-translations.js`) to clear stale language fields cleanly and repopulate translations from `e.detail.trans`, registered in `scripts/sync-ln-events.mjs`, and demonstrated with a create/edit modal flow (`demo/admin/src/pages/translations.html`) and expanded headless tests (`tests/headless/translations.mjs`).
- Enforced `&:not(.open) { display: none; }` on `[data-ln-dropdown-menu]` (`components/ln-dropdown/ln-dropdown.scss`), added `display: block` to `li` in `theme/config/mixins/_dropdown.scss`, scoped `panel-header` list/button selectors in `theme/config/mixins/_card.scss` away from nested menus/popovers and translation controls, and fixed Tailwind's `[data-ln-dropdown-menu]` panel selector (`theme/tailwind/components.css`).
- Added vertical gap across stacked `[data-ln-translatable-lang]` fields, `@mixin translations-header`, asymmetrical `padding-inline` on badges, `--btn-*` hover/sizing fixes on translation add/remove buttons (`theme/config/mixins/_translations.scss`, `theme/components/_translations.scss`), and updated `.form-element`'s trailing slot selector to exclude sibling `select`/`textarea` clones (`theme/config/mixins/_form.scss`).

**2. Button Mixin Self-Inclusion & `@mixin btn-header`.**
- Included `@include button-base` directly inside `@mixin btn`, `btn-soft`, `btn-ghost`, `btn-outline`, `btn-link`, `btn-sm`, and `btn-lg` (`theme/config/mixins/_btn.scss`) so `.btn*` prototype classes (`theme/components/_button.scss`) and semantic selectors no longer require explicit `@include button-base` boilerplate, parameterized via `--btn-gap`, `--btn-font-size`, and `--btn-line-height`.
- Added `@mixin btn-header` (and `.btn-header`) shared across `<button>` and `<a>` header actions in `@mixin panel-header`.

**3. Cards, `@mixin icon-tile`, `@mixin card-add`, Container-Query Grids & Accessible Pills.**
- Extracted `@mixin icon-tile` into `theme/config/mixins/_icon-tile.scss` (adopted by `stat-card` in `_stat-card.scss`), added dashed empty-action tile `@mixin card-add`, folded `--surface-highlight` into `--shadow` on `card`/`floating-panel`, and added flush tablist and `[data-ln-table-coordinator]` handling inside `panel-header`/`panel-body` (`theme/config/mixins/_card.scss`).
- Added `@mixin grid-fill` and optional `$container` parameter on `grid`, `grid-2`, and `grid-4` for `@container`-driven column breakpoints (`theme/config/mixins/_layout.scss`), plus `--max-w-container-expanded` and table legend resets (`theme/config/mixins/_ln-table.scss`).
- Updated `@mixin pill` to use visual-only hiding (`position: absolute; clip-path: inset(50%)`) with `:focus-visible` focus rings so checkboxes/radios remain keyboard-focusable (`_form.scss`, `_popover.scss`, `_picklist.scss`), updated `pills`/`pills-outline` to wrap cleanly, and added border-less `fieldset`/`legend` defaults (`@mixin form-label-base` in `_form.scss`, `theme/components/_form.scss`).

**4. Changelog Generation, npm Release Visibility & Automated GitHub Releases.**
- Added `scripts/sync-changelog.mjs` (integrated into `npm run build` and `npm test` via `sync:changelog` / `sync:changelog:check`) generating root `CHANGELOG.md` from `releases/` with absolute GitHub URLs.
- Added `scripts/publish-github-releases.mjs` and `.github/workflows/release.yml` to publish GitHub Releases automatically on `v*` tag pushes and via manual backfill (`workflow_dispatch`).
- Added `CHANGELOG.md` and `releases/` to `package.json` `files` and added direct Releases/Changelog links at the top of `README.md`.

---

## [v2.2.6](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.6.md) — November 21, 2026

> **Summary:** Data layer query SSOT consolidation (`ln-data-coordinator`, `ln-data-store`, `ln-core/window-cache`), SSR table filtering/sorting restoration (`ln-table`), autonomous text-element subtree re-formatting (`ln-date`, `ln-number`, `ln-time`), hairline skin & layout token refinements, and 17 MB asset footprint reduction.

### Overview

**1. Data Layer Consolidation & Coordinator Query SSOT (`ln-data-coordinator`, `ln-data-store`, `ln-core/window-cache`).**
- Lifted sliding-window page caching into `ln-core` (`createWindowCache`), providing unified stale-while-revalidate windowing, `queryGen` generation guards, and LRU page eviction across `ln-table` and `ln-list`.
- Consolidated query state ownership exclusively on `ln-data-coordinator`: removed duplicate `ln-data-store:query-changed` event emission and store-side query listeners (`ln-search:change`, `ln-filter:change`, `ln-sort:change`), eliminating split-brain double renders.
- Updated `composeQuery(viewQuery, coordQuery)` in `components/ln-data-coordinator/src/data-read-policy.js` so empty coordinator query attributes never clobber view-originated sort, search, or filter state.
- Enabled transport-only coordinator topology (`ln-data-coordinator` paired directly with a connector without `ln-data-store`), synchronized `data-ln-search` with `data-ln-data-coordinator-search`, and wired declarative `ATTRIBUTES` effects.

**2. SSR Table Filtering, Sorting & Lifecycle Hardening (`ln-table`, `ln-list`, `ln-api-connector`, `ln-table-coordinator`).**
- Restored full in-memory SSR filtering (search tokenization, column filters, and row `data-*` attribute matching) and type-detected sorting (`detectValueType`, `compareValues`, `e.detail.field` column resolution) in `components/ln-table/src/ln-table.js`.
- Hardened `ln-table.destroy()` and `_disableVirtualScroll()` to tear down `ln-search:change` in both SSR and data-driven modes and clean up `overflowAnchor`, `.ln-table--loading`, and `aria-busy`.
- Fixed `attrEffects` host-element signatures (`_applyWindow`, `_applyWindowPage`, `_applyWindowThreshold`, `_applyCount`) and `prop` bindings in `components/ln-list/src/ln-list.js`.
- Unified `data-ln-api-param-sort-field` default fallback (`'sort_field'`) and `queryDebounce` fallback (`200ms`) in `components/ln-api-connector/src/ln-api-connector.js`.

**3. Autonomous Text-Element Subtree Re-Formatting (`ln-date`, `ln-number`, `ln-time`).**
- Registered `onSubtreeChange` hooks in `ln-date`, `ln-number`, and `ln-time` via `registerComponent`.
- Text elements (`<time data-ln-date>`, `<span data-ln-number>`, `<time data-ln-time>`) now autonomously detect external `textContent` mutations (e.g., virtual row pool recycling or template fills where `datetime` / `data-ln-value` remains unchanged) and re-format themselves without cross-component coupling.

**4. Layout Tokens, Hairline Skin & Repository Footprint Optimization.**
- Refined workspace layout tokens in `theme/config/_tokens.scss` (`--max-w-container: 88rem`, `--max-w-container-expanded: 100rem`, `--sidebar-width: 16.75rem`) and `.app-content-wrapper` spacing in `theme/config/mixins/_app-shell.scss`.
- Pruned unused SVG flag assets to the 58 supported language flags, deduplicated build target directories (`assets/flags` and `demo/assets/flags`), and resized oversized corporate/brand images, reducing repository size by ~17 MB.

---

## [v2.2.5](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.5.md) — November 9, 2026

> **Summary:** Dynamic `<use>` lifecycle detection in `ln-icon`, responsive breakpoint collapse and sibling margin reset in `@mixin form-grid`, modal form grid demo, and regression test suites.

### Overview

**1. Dynamic SVG Icon Lifecycle Observer (`ln-icon`).**
- Registered explicit query `use[href^="#ln-icon-"]` with ln-core's shared `observeLifecycle` observer in `components/ln-icon/src/ln-icon.js`.
- Automatically scans, downloads, and injects SVG symbols into `#ln-icon-sprite` whenever `<use>` elements enter the DOM after initial page load (via `insertAdjacentHTML`, `innerHTML`, `createElementNS`, or dynamic subtrees).
- Ensures seamless support for late-mounted components that construct icons dynamically at runtime, such as `ln-date`'s calendar toggle button.

**2. Responsive Form Grid Layout & Sibling Margin Reset (`@mixin form-grid`).**
- Updated `@mixin form-grid` in `theme/config/mixins/_form.scss` to collapse onto a single column using viewport media queries (`@include mq-down(md) { @include flex-col; }`).
- Replaced the previous container query collapse, allowing modal dialogs and narrow viewports to stack form elements vertically without breaking column spans.
- Enforced `> * { margin: 0; }` reset inside the grid container to prevent child `.form-element` wrappers from introducing additive sibling top margins across grid rows.

**3. Modal Form Grid Demonstration & Guidelines.**
- Added a dedicated multi-column modal form grid showcase in `demo/admin/src/pages/forms.html` (and generated `demo/admin/forms.html`) demonstrating 6-column spanning, hidden input placement, and responsive single-column collapse.
- Updated documentation in `docs-mcp/css/forms.md`, `docs-mcp/css/mixins.md`, and `docs/architecture/reference.md` clarifying container vs. viewport query architectural boundaries and form grid margin mechanics.

**4. Regression Test Suites.**
- Expanded headless testing suite (`tests/headless/icons.mjs`, `tests/headless/forms.mjs`, `tests/headless/date-icon.mjs`) covering late icon injection, href swaps, modal grid row alignment, and narrow viewport stacking.

---

## [v2.2.4](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.4.md) — November 7, 2026

> **Summary:** Dynamic expanded workspace container on sidebar collapse, smooth layout transitions, fluid workspace modifier, and `--max-w-container-expanded` design token.

### Overview

**1. Dynamic Workspace Container on Sidebar Collapse.**
- Updated `@mixin app-main` and `@mixin app-content-wrapper` in `theme/config/mixins/_app-shell.scss` to automatically expand the workspace when the main navigation sidebar is hidden.
- Introduced `--app-content-max-w` CSS custom property dynamically driven by `:has(> aside[data-ln-toggle="open"])`.
- When the sidebar is collapsed, the workspace expands to `--max-w-container-expanded` (96rem / 1536px) rather than remaining locked at 80rem (1280px), giving data tables, dashboards, and split views increased usable surface area.

**2. Synchronized App Shell Motion Transitions.**
- Added `@include motion-safe { transition: padding-left var(--transition); }` to `@mixin app-main`.
- Added `@include motion-safe { transition: max-width var(--transition); }` to `@mixin app-content-wrapper`.
- Eliminates layout jumps when toggling the sidebar, ensuring the content area resizes in lockstep with the drawer transform animation.

**3. Fluid / Full-Width Workspace Modifier.**
- Added `.fluid` and `[data-ln-fluid]` support to `@mixin app-content-wrapper` (`max-width: 100%`).
- Enables data-heavy screens (such as `ln-table` data grids, spreadsheet views, and kanban boards) to opt into full edge-to-edge canvas width while preserving the shell's clamped inline gutters.

**4. New Design Token.**
- Added `--max-w-container-expanded: 96rem` to `theme/config/_tokens.scss`.
- Fully documented across CSS token manifests and theme documentation.

---

## [v2.2.3](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.3.md) — November 7, 2026

> **Summary:** Decoupled `.dropdown` presentation class, geometry and typography normalization across interactive dropdown/popover menu items, embedded action form detection, semantic action statuses, and refreshed documentation manifests.

### Overview

**1. Decoupled `.dropdown` Presentation Class.**
- Mapped `.dropdown` class directly to `@mixin dropdown-menu` in `theme/components/_dropdown.scss` alongside `[data-ln-dropdown-menu]`.
- Enforces the global guideline of generic reusable components over specific one-offs, allowing floating menus and dropdown panels to be styled declaratively via `.dropdown` in markup even without runtime coordinator intervention.
- Included `.dropdown` in `theme/config/_theme.scss` for divider border-block resets.
- Updated [docs-mcp/components/ln-dropdown.md](https://github.com/livenetworks/ln-ashlar/blob/main/docs-mcp/components/ln-dropdown.md) with canonical `.dropdown` HTML usage and streamlined SCSS mixin documentation.

**2. Uniform Dropdown & Menu Items Geometry Inheritance.**
- Refined `theme/config/mixins/_dropdown.scss` item styling:
  - Items (`li > a`, `li > button`, `li > form > button`) inherit `--padding-y`, `--padding-x`, `--gap`, and `--color-fg` from the parent list.
  - Shields menu items from ancestor styling leaks (e.g. `@mixin app-header` zeroing button padding or muting text colors), ensuring `<form>` submit buttons have identical spacing, alignment, and ink as standard navigation anchors (`<a>`).
  - Added `white-space: normal` and `@include font-normal` to override button base defaults (`nowrap`, `font-medium`) for multiline dropdown descriptions and titles.

**3. Semantic Action States for Menu Items.**
- Introduced status color mappings for `.success`, `.error`, `.warning`, and `.info` within dropdown items.
- Destructive actions (e.g. `<button class="error">Delete</button>`) and success items automatically adopt status primary ink and matching hover tints (`--tint-hover`).

**4. Popover Embedded Action Forms Integration.**
- Updated `theme/config/mixins/_popover.scss` to detect and style action forms (`> ul > li > form > button` and `> nav > ul > li > form > button`).
- Ensures profile popovers containing POST/DELETE form buttons render captioned headers (`p + hr + nav > ul`) with accurate inline alignment and list item geometry.

**5. Documentation & Metadata Refresh.**
- Synchronized `docs/manifest.txt` and LLM index files (`llms.txt`, `llms-full.txt`).
- Updated `.claude` submodule and refreshed demo admin distribution assets.

---

## [v2.2.2](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.2.md) — November 1, 2026

> **Summary:** Presentation Layer architecture doctrine, responsive presentation navbar with collapsible mobile drawer, photo backdrop mixin with dynamic scrims, scoped card interaction gating, and refined popover/dropdown metrics.

### Overview

**1. Presentation Layer Architecture Doctrine.**
- Formalized [PRESENTATION-DOCTRINE.md](https://github.com/livenetworks/ln-ashlar/blob/main/PRESENTATION-DOCTRINE.md) and [docs-mcp/doctrine/presentation.md](https://github.com/livenetworks/ln-ashlar/blob/main/docs-mcp/doctrine/presentation.md).
- Established strict standards for marketing, landing, corporate, and presentation UI: semantic HTML5 landmarks, CSS-only composable mixins, and zero inline styles.
- Established typography link rules: inline links in running text (`p`, `li`) inherit primary underline, while title links inside headings (`h1`–`h6 a`) keep heading color and tint on hover without underlining.

**2. Responsive Presentation Navbar & Collapsible Mobile Drawer.**
- Introduced `$bp-nav: 820px;` and `--bp-nav` token in [theme/config/_breakpoints.scss](https://github.com/livenetworks/ln-ashlar/blob/main/theme/config/_breakpoints.scss) and documented in [docs-mcp/css/breakpoints.md](https://github.com/livenetworks/ln-ashlar/blob/main/docs-mcp/css/breakpoints.md).
- Updated `theme/presentation/_navbar.scss` to automatically hide `.nav-menu` and surface `.menu-toggle` below the `nav` breakpoint.
- Added direct-child collapsible navigation drawer (`ln-toggle` + `.collapsible`) with clean vertical list item styling and active route indicator.

**3. Photo Backdrop Mixin & Dynamic Scrim System.**
- Added `@mixin photo-backdrop` and `@function photo-scrim($angle, $from, $to)` in `theme/presentation/_effects.scss` (prototype class: `.photo-backdrop`).
- Automatically stretches full-bleed photography behind section content using `<figure><img ...></figure>` with an overlaid scrim gradient mixed dynamically from the section's active `--bg-base`.

**4. Scoped Card Interaction & Gating.**
- Refined `theme/config/mixins/_card.scss` to strictly scope whole-card link styling to `> a:only-child`.
- Prevents standalone links inside multi-element cards (e.g. "Read more" links inside paragraphs) from erroneously triggering whole-card border tinting and focus rings.

**5. Dropdown & Popover Metric Polish.**
- Preserved dropdown panel inset padding in `theme/config/mixins/_dropdown.scss` after `menu-items` reset, preventing item highlights from sitting flush against the panel border.
- Polish for profile menu popovers in `theme/config/mixins/_popover.scss`: captioned headers (`p + hr + nav > ul`) and normalized `nav > ul` structure.
- Updated landing and corporate demo pages to demonstrate new presentation capabilities.

---

## [v2.2.1](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.1.md) — October 31, 2026

> **Summary:** Architectural modernization of `ln-translations` following the Two-Tier model, zero hardcoded display text in JS, resilient primary field preservation, event delegation for dynamic menu/badges, data-driven CSS SVG flag pipeline, and server-rendered hydration fixes.

### Overview

**1. Two-Tier Model Architecture for `ln-translations`.**
- Extracted domain algorithms and deterministic functions into [translations-model.js](https://github.com/livenetworks/ln-ashlar/blob/main/components/ln-translations/src/translations-model.js) with zero DOM dependencies.
- Retained the lean, reactive DOM coordinator shell in [ln-translations.js](https://github.com/livenetworks/ln-ashlar/blob/main/components/ln-translations/src/ln-translations.js).
- Added comprehensive unit tests covering pure model methods (`tests/ln-translations.test.js`).

**2. Zero Hardcoded Display Text in JS Model.**
- Completely removed `DEFAULT_LOCALES` from JavaScript domain logic, strictly honoring DOCTRINE.md Section 1.D (Zero Display Text in JS).
- Locales are declared declaratively in HTML via `data-ln-translations-locales` JSON or extracted via `buildDict`.
- Fallback language names leverage browser native `Intl.DisplayNames`.

**3. Resilient Primary Field Preservation.**
- Prevented base form input destruction by strictly guarding `removeLanguage` against `defaultLang`.
- Automatically excludes `defaultLang` from the add-language dropdown (`filterAvailableLocales`).
- Simplified input cloning and removal to rely directly on natural DOM queries without synthetic markers or state mirrors.

**4. Robust Event Delegation on Menu and Badges.**
- Replaced per-element listener attachment churn with delegated click listeners on `menuEl` and `badgesEl`.
- Prevents listener loss when templates re-render dynamic items upon locale additions/removals.

**5. Server-Rendered Hydration & Demo Fix.**
- Corrected Example 2 in `translations.html` to demonstrate authentic pre-rendered server translations (Serbian `sr`) alongside base English (`en`), eliminating confusing duplicate default fields.
- `_detectExisting()` seamlessly hydrates active badges and updates dropdown options on load.

**6. Data-Driven SVG Flag Pipeline.**
- SVG country flags are bundled into `assets/flags/` and copied to `dist/flags/` and demo targets upon build.
- SCSS uses configurable `$flag-base-path` and `--ln-flag-*` custom property fallbacks with CSS Logical Properties (`padding-inline-start`, `margin-inline-start`, `padding-block`).

---

## [v2.2.0](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.2.0.md) — October 30, 2026

> **Summary:** A new default look, ported from Stefan Nikolic's UI refresh onto the token, theme and density architecture. Also new: a derived `relaxed` design bundle, page-sticky table headers by default, and tables that stack into record cards on narrow viewports.

### Overview

**1. New default look.**
- Applies to every page, with no opt-in attributes.
- Plus Jakarta Sans.
- A sky-blue accent (`--brand-primary: 201 96% 32%`) with a lifted accent in dark mode.
- A slate neutral ramp.
- Radii of 6/10/16/22px and soft single-layer shadows.
- White form fields with a visible focus ring.

**2. Density owns typography.**
- `comfortable` is the default: 16px text and 44px controls.
- `compact` uses 14px text and 36px controls.
- `spacious` uses 54px controls.
- A new `--control-line-height` token drives control heights.
- `--card-padding-*` and `--table-cell-padding-*` are density-reactive again.

**3. Components.**
- `stat-card`: a tone strip (via `.success`/`.warning`/`.error`/`.info`) and an icon tile.
- `tabs-nav-segmented`: a new mixin.
- `grid-auto`: a new mixin.
- `hgroup` panel headers.
- Cards are passive: only `a`/`button` cards respond to hover.
- Nav: icons, uppercase section headings, and counts as `a > data`.
- A navy sidebar region: `data-mode="dark" data-theme="navy"`.

**4. `relaxed` design bundle (`ln-ashlar-relaxed.css`).**
- Same markup, palette and tokens, with a different composition:
  - section cards render as transparent titled groups;
  - cards inside a section sit in an auto grid;
  - stat-card lists form a flat flex row.
- The demo switches engines (`ashlar` / `relaxed` / `tailwind`) through `ln-demo-engine`, with no FOUC.

**5. Sticky table headers.**
- Every `<thead>` pins to the top of the page scroller (`table-base($sticky: true)` is the default).
- Table wrappers (`.card`, panel bodies, `.table-container`, `[data-ln-table]`) use `overflow: clip`.
- A search toolbar placed directly before a table pins together with the header as one unit (`--table-toolbar-block-size`).

**6. Mobile record cards.**
- Below the `md` breakpoint, every table renders one record per card (`table-base($responsive: true)` → `table-responsive`).
- The label column comes from `td[data-label]`; cells without one span the full card.
- `.table-container` also switches based on its own width (`cq-down(md)`).

**7. ln-table.**
- Re-measures the virtual-scroll row height on window resize and keeps the same record at the top of the viewport.
- Defers the column-width lock while the header row is hidden.

**8. Demo.**
- A Dashboard is the home page, and the previous home page is now "Getting started".
- `data-label` is added to the demo tables and `ln-table` row templates.

---

### Upgrade notes

- **Font:** `--font-sans` now starts with `'Plus Jakarta Sans'`, and the font is not bundled. Load it on the page (for example via Google Fonts), or the stack falls back to Inter and the system fonts.
- **Removed `data-skin="soft"`:** its look is now the default. The `glass` and `outline` skins remain.
- **Removed `@mixin ln-table-card-mode`:** card mode is built into `table-base`. Use `table-base($responsive: false)` to opt a table out.
- **Wide tables:**
  - Table wrappers no longer scroll horizontally. They clip, so the header can pin to the page.
  - Wrap wide tables in `.table-container` so they stack into cards in narrow containers.
- **Mobile labels:** add `data-label` to each `<td>`, including the cells in `ln-table` row templates, so the record cards get their labels.
- **Contrast:**
  - Several design values, including the accent, the status tones and `--fg-subtle`, sit below the AAA 7:1 target.
  - Each one carries its measured ratio as a comment in `theme/config/_palette.scss`.

---

## [v2.1.13](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.13.md) — October 25, 2026

> **Summary:** SCSS selector performance optimization and CSS Logical Properties modernization: eliminates negative `:not(:has(...))` traversals, consolidates compound `:has()` tree queries using `:is(...)`, adopts direct-child combinators for navigation indicators, and migrates spacing mixins to CSS Logical Properties (`padding-inline`, `margin-inline`), resulting in measurable latency reductions across modals, forms, validation, and lists without visual regressions.

### Overview

Version `2.1.13` focuses on SCSS stylesheet performance and style recalculation optimizations across modern Chromium/Blink engines:
1. **CSS Logical Properties (`_spacing.scss`)**: Converted `px`, `py`, `mx`, `my` spacing mixins to standard CSS Logical Properties (`padding-inline`, `padding-block`, `margin-inline`, `margin-block`), reducing generated CSS declaration count by ~50% across consumer rulesets.
2. **Elimination of Negative Traversal (`:not(:has(...))` Pruning)**:
   - Replaced negative `:not(:has(.table-filter))` and `:not(:has([data-ln-sort]))` in table headers (`_table.scss`) with an additive, cascading single-action vs double-action layout model.
   - Replaced `:hover:not(:has(> input:checked))` in `pill`, `pill-outline`, and `check-list-nav` (`_form.scss`) with natural CSS source-order cascade (`:hover` followed by `&:has(> input:checked)`), eliminating unnecessary reverse tree traversals during hover and keyboard navigation.
3. **Selector Consolidation via `:is(...)`**:
   - Card table flush rules (`_card.scss` `panel-body`): Chained `:has(> table)` and `:has(> .table-container)` queries were collapsed into unified `:has(> :is(table, .table-container))` and `:has(> :is(table, .table-container, [data-ln-table]):only-child)`.
   - Form pill groups: Collapsed separate checkbox and radio selectors into `:has(> input:is([type="checkbox"], [type="radio"]))` across `pills`, `pills-outline`, and `pills-segmented`.
   - Disabled states: Unified into `&:has(> :is(input, select, button):disabled)`.
   - Tabular numerals: Consolidated into `td:has(:is(time, [data-ln-number]))`.
4. **Direct Child Navigation Scoping (`_nav.scss`)**:
   - Navigation indicator bars (`nav-links-border-grow` and `nav-links-border-top`) now scope hover and active checks strictly to immediate child anchors (`&:has(> a:hover)::before`, `&:has(> a.active)::before`), preventing recursive subtree inspection during menu navigation.

---

### Benchmark Highlights

- **`modal` interaction latency**: Dropped from 524.35ms to **397.43ms** (-24%).
- **`validate` interaction latency**: Dropped from 988.40ms to **896.25ms** (-9.3%).
- **`slug` generation latency**: Dropped from 352.92ms to **262.44ms** (-25.6%).
- **`toggle` latency**: Dropped from 276.54ms to **214.35ms** (-22.5%).
- **`list` virtual rendering latency**: Dropped from 186.24ms to **136.30ms** (-26.8%).
- **Historical Regressions**: Dropped from 15 to **2**.

---

## [v2.1.12](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.12.md) — October 20, 2026

> **Summary:** Eliminates severe 3+ second main-thread freeze during high-frequency DOM mutations and virtual row recycling by restricting `onInit` lifecycle dispatching to matching queries, guarding `ln-debug` verification behind `hasActiveDebug()`, optimizing Levenshtein string distance calculations with length difference cutoffs, and refactoring lifecycle mutation loops with lean guard clauses.

### Overview

Version `2.1.12` addresses a critical performance bottleneck identified during high-frequency DOM operations (such as table search, filtering, and virtual row recycling in `ln-table` with 1,000–10,000+ seed records):
1. **Scoped Lifecycle Initialization (`ln-core/lifecycle.js`)**: In `_handleChildListMutation`, `entry.onInit` previously fired unconditionally on every added DOM node across all registered components in `_lifecycleRegistry`. It is now strictly scoped so that `onInit` only executes when a node or its descendants match `entry.query`.
2. **Active Debug Guards (`ln-debug`)**: Verification scheduling is guarded by `hasActiveDebug()`. Pages that do not declare `data-ln-debug` completely bypass DOM contract audits and Levenshtein verifications, running in 0ms overhead.
3. **Optimized Levenshtein Verification (`debug-verifier.js`)**: Attribute spelling verification now performs fast bailouts for known attributes and skips quadratic Levenshtein matrix calculations when the string length difference exceeds 3 characters (`Math.abs(attrName.length - valid.length) > 3`) or exceeds the current minimum distance.
4. **Refactored Mutation Loops with Guard Clauses**: Redundant `if (!hasDescendants) ... else ...` branching in lifecycle mutation handlers has been replaced with negative-if guard clauses, resulting in a cleaner and more maintainable codebase (-33 lines net).

---

### Key Changes

1. **Lifecycle Engine (`components/ln-core/lifecycle.js`):**
   - Refactored `_handleChildListMutation` to check `node.nodeType !== 1` early and execute `_initElement` and `entry.onInit` only on elements matching `entry.query`.
   - Unified `addedNodes` and `removedNodes` traversal using flat guard clauses (`if (!q) continue;`), eliminating nested duplicate branches.

2. **Debug Verifier & Scheduler (`components/ln-debug/src/debug-verifier.js`):**
   - Added fast bailout (`validSet.has(attr.name)`) in `verifyAttributeSpelling`.
   - Added length-difference cutoff and pruning in `findClosestAttribute` to avoid quadratic Levenshtein matrix calculations.
   - Streamlined `scheduleVerification` to check `hasActiveDebug()` at entry and verify only the supplied subtree root.
   - Added `checkAttributeSpelling` alias for backward compatibility.

3. **Debug Component Wiring (`components/ln-debug/src/ln-debug.js`):**
   - Simplified `onInit` and `onSubtreeChange` handlers to lean one-liners delegating directly to `scheduleVerification`.

4. **Environment & Debug Gates (`components/ln-core/events.js`):**
   - Extended `hasActiveDebug()` to support `data-ln-debug` presence on `document.documentElement`.

5. **Performance Test Suite (`tests/performance_deductions.js`):**
   - Added headless benchmark measuring Filter and Sort latency on a table with 10,000 seed records, asserting execution under 150ms.

---

### Benchmark Verification

- **Filter Execution (10,000 records):** Dropped from **~3,800 ms down to ~117–126 ms**.
- **Sort Execution (10,000 records):** Dropped from **~3,800 ms down to ~92–105 ms**.
- **Full Test Suite (`npm test`):** 239/239 tests pass (0 regressions).

---

## [v2.1.11](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.11.md) — October 18, 2026

> **Summary:** Introduces injected JSON seed mode (`data-ln-table-seed`) with virtual DOM row recycling pool for instant rendering of 10,000+ records, eliminates runaway scroll feedback loops via systematic scroll-anchoring suppression, and resolves table header text collision with sort/filter controls via ellipsis truncation and action-aware minimum column widths.

### Overview

Version `2.1.11` delivers high-performance in-memory dataset handling and critical CSS improvements for data tables:
1. **Injected Seed Mode & Row Recycling**: Tables can now hydrate 10,000+ records instantly from an inlined `<script type="application/json">` without network roundtrips. A DOM row recycling pool maintains a constant footprint of 30–45 rows with virtual spacers, delivering 60fps scrolling and instantaneous 0ms search/filtering.
2. **Scroll Anchoring Loop Prevention**: Explicit suppression of browser scroll anchoring (`overflow-anchor: none`) across table roots, tbodies, spacers, and scroll containers prevents jitter and runaway feedback loops during dynamic spacer height calculations.
3. **Table Header Collision Protection**: Table headers (`th`) now enforce `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` alongside adaptive `min-width` rules, preventing column labels in compact or fixed-width grids from overflowing underneath absolutely-positioned sort and filter buttons.

---

### Key Changes

1. **Injected JSON Dataset & Row Recycling (`components/ln-table/src/ln-table.js` & `components/ln-data-store/src/ln-data-store.js`):**
   - Added `data-ln-table-seed` attribute to declare and bind inline dataset scripts.
   - Implemented virtual row recycling pool reusing existing `<tr>` elements instead of allocating thousands of DOM nodes.
   - Added top and bottom emulated spacer rows (`tr.ln-table__spacer`) to maintain accurate scrollbar thumb proportions.
   - Fixed scroll container resolution when table is placed inside a scrollable section or self-scrolling viewport.

2. **Scroll Stability (`components/ln-table/src/ln-table.js`, `theme/config/mixins/_ln-table.scss`):**
   - Disabled browser scroll anchoring on `table`, `tbody`, `_scrollContainer`, spacer rows, and placeholder rows (`overflow-anchor: none`).

3. **Table Header Layout & Styling (`theme/config/mixins/_table.scss`):**
   - Added `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` to `th` elements.
   - Added `--th-double-action-min-width: 8.5rem` for headers with both `[data-ln-sort]` and `.table-filter`.
   - Added `--th-single-action-min-width: 6rem` for headers with a single action control.
   - Scoped button dimensions with `--table-header-btn-size` and `--table-header-icon-size: 1.125rem`.

4. **Demos & Headless Test Suite:**
   - Created `demo/admin/table-seed.html` demonstrating 10,000 injected records with instant client-side search, sort, and popover filtering.
   - Added automated headless test suite `tests/headless/table-seed.mjs` verifying initial ingestion, zero network requests, row pool recycling, search, sort, and selection.

---

### Verification

- Run test suite: `npm test` (all 239 tests pass, 0 regressions).
- Headless verification: `node tests/headless/table-seed.mjs` (all functional checks passed).
- Schema integrity: `npm run sync:ln-schemas:check` (100% compliant).
- Event catalog synchronization: `npm run sync:ln-events:check` (100% compliant).

---

## [v2.1.10](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.10.md) — October 16, 2026

> **Summary:** Eliminates initial empty-state flashing in data-driven tables (`ln-table`) with declarative initial loading templates and `aria-busy` state, maintains existing rows during background queries with a dedicated footer loading indicator (`data-ln-table-loading`), and standardizes `data-ln-empty-state="loading"`.

### Overview

Version `2.1.10` addresses the UX gap in asynchronous Single Page Applications (SPAs) and dynamic tables where navigating to a view previously caused a momentary flash of the "No items found" empty state while the initial remote API fetch was in-flight. 

With this release:
1. **Initial Load (First Paint)**: When a data-driven table mounts with zero initial rows, it displays an initial loading state template (`{table}-loading` or `template[data-ln-table-loading]`) and sets `aria-busy="true"` until the authoritative dataset arrives.
2. **Subsequent Queries (Re-fetch / Filter / Sort)**: Once the table has completed its initial load (`_initialLoaded = true`), subsequent searches, column filter changes, or remote re-fetches keep the existing rows visible to preserve user context while activating a discreet loading indicator (`data-ln-table-loading`) on the far right of the table footer.
3. **Empty State Standard (`data-ln-empty-state="loading"`)**: Standardizes the `loading` semantic state within `data-ln-empty-state` alongside `no-data` and `no-results`, rendering an icon spinner and status message without BEM class pollution.

---

### Key Changes

1. **`ln-table` Initial Load & Background Query Mechanics (`components/ln-table/src/ln-table.js`):**
   - Added `data-ln-table-loading` attribute to component taxonomy (`type: 'marker'`).
   - Introduced `_showLoadingState()` method on prototype: clones scoped template `{table}-loading` or generic `template[data-ln-table-loading]` inside a full-width `<tr><td colspan="...">`, rendering with semantic classes (`table-empty ln-table__empty`).
   - Automatically renders `_showLoadingState()` and sets `aria-busy="true"` on mount for data-driven tables awaiting remote data.
   - Guarded `_render()`: calls `_showLoadingState()` instead of falling through to `_showEmptyState()` when `!this.isLoaded`.
   - Updated `_onSetLoading` handler: toggles `aria-busy` and displays `[data-ln-table-loading]` in the footer during background queries without wiping active rows once initially loaded.
   - Cleaned up indicators and references on `destroy()`.

2. **Semantic Styling (`theme/components/_ln-table.scss`):**
   - Added layout styling for `[data-ln-table-loading], .table-loading`: `margin-left: auto; display: inline-flex; align-items: center; color: var(--fg-muted);`.

3. **Empty State Component (`docs-mcp/css/empty-state.md`):**
   - Formally documented `data-ln-empty-state="loading"` alongside `no-data` and `no-results`.

4. **SPA Demo Updates (`demo/spa/`):**
   - Added `<template data-ln-template="tenants-loading">` and `<template data-ln-template="packages-loading">` with `<article data-ln-empty-state="loading">`.
   - Added `<div data-ln-table-loading class="table-loading hidden" aria-hidden="true">` to table footers on `/tenants` and `/packages`.

---

### Verification

- Run test suite: `npm test` (all 236 tests pass, 0 regressions).
- Schema integrity: `npm run sync:ln-schemas:check` (100% compliant).
- Event catalog synchronization: `npm run sync:ln-events:check` (241 canonical events).

---

## [v2.1.9](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.9.md) — October 16, 2026

> **Summary:** First-class URL query string (`?key=value`) state synchronization (`data-ln-query`) across data-layer components (`ln-search`, `ln-filter`, `ln-sort`), cleanly decoupled from hash-based UI overlays (`#modal`, `#tab`). Features zero-coordinator SPA and REST bookmarking, history replaceState without history pollution, and reactive popstate browser navigation.

### Overview

Version `2.1.9` introduces declarative, first-class URL query string parameter synchronization across Ashlar's data-layer primitives. In many modern SPAs and data-driven web applications, URL hash fragments (`#`) are dedicated to modal dialogs, tab panels, and sidebar toggles. Version `2.1.9` cleanly separates concerns by introducing `data-ln-query`, allowing searches (`?q=term` or `?search=term`), filters (`?category=design,qa`), and column sorts (`?sort=price.asc` or `?sort=amount.desc`) to live natively in `window.location.search`.

All query string mutations use `window.history.replaceState` to prevent intermediate keystrokes or filter toggles from polluting the browser history stack, while preserving full Back/Forward browser navigation via `popstate` event listeners.

---

### Key Changes

1. **Core Query Codecs (`components/ln-core/query.js`):**
   - Implemented high-performance, zero-dependency URL search parameter codecs:
     - `queryParse`: Parses `window.location.search` into a key-value dictionary.
     - `queryGet`: Retrieves string values safely from query strings.
     - `querySet`: Atomically updates, inserts, or removes parameters using `window.history.replaceState`.
     - `resolveQueryParam`: Inters and resolves parameter names from `data-ln-query`, input names, IDs, or component fallbacks.
     - `querySortEncode` / `querySortDecode`: Encodes and decodes dot-notation sort strings (e.g. `field.direction`) and legacy `sort_field`/`sort_dir` pairs.
     - `queryFilterEncode` / `queryFilterDecode`: Encodes and decodes comma-separated filter value lists.

2. **`ln-search` Query Synchronization:**
   - Added declarative `data-ln-query` attribute to search controls and targets.
   - Restores search query from URL during boot (`queueBoot`).
   - Syncs user typing immediately to the declared query parameter (e.g. `?q=term` or `?search=term`).
   - Listens to `window.addEventListener('popstate')` for seamless browser history navigation.

3. **`ln-filter` Query Synchronization:**
   - Added `data-ln-query` attribute to filter containers (`<ul>`, `<nav>`).
   - Automatically resolves parameter name from `data-ln-query="param"`, `data-ln-filter-col`, or `data-ln-filter-key`.
   - Restores checked filter states upon initial load and serializes active values into comma-delimited query strings.
   - Listens to `popstate` for history traversal.

4. **`ln-sort` Query Synchronization:**
   - Added `data-ln-query` attribute to sort controls (`<ul data-ln-sort>`).
   - Automatically synchronizes active column and direction into `?sort=field.direction` (e.g. `?sort=amount.desc`).
   - Deleting or clearing sort cleanly removes the parameter from the URL.
   - Decodes initial sort state during boot.

5. **Doctrine and Architecture Updates:**
   - Added **Section 8: URL Search Query Synchronization Doctrine (`data-ln-query`)** to `docs-mcp/doctrine/js-component-model.md`.
   - Defines strict precedence matrix: `data-ln-hash` > `data-ln-query` > `data-ln-persist` > authored DOM markup.
   - Updated component documentation and schemas across `ln-search`, `ln-filter`, `ln-sort`, `ln-table`, `ln-data-coordinator`, and `ln-core`.

6. **Interactive Demo Alignments:**
   - Updated `demo/admin/src/pages/search.html` with live `data-ln-query="q"` demo.
   - Updated `demo/admin/src/pages/filter.html` with live `data-ln-query="category"` demo.
   - Updated `demo/admin/src/pages/table.html` (SSR Table) with synchronized search, filter, and sort queries.
   - Updated `demo/admin/src/pages/table-api.html` (Client-Side Sliding Window Table) with `data-ln-query` on search, sort, and popover filters.

---

### Verification

- **Automated Test Suite:** 236/236 unit and integration tests passing (`npm test`), including dedicated `tests/query-codecs.test.js`.
- **Schema Freshness:** 100% synchronized against `ln-ashlar.html-data.json` and `web-types.json` (`npm run sync:ln-schemas:check`).
- **Production Demos:** Successfully built all 66 pages (`npm run build:demo-admin`).

---

## [v2.1.8](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.8.md) — October 16, 2026

> **Summary:** Component rendering & compositing performance optimizations: adds dedicated functional SCSS for `ln-sortable` with `touch-action: none` and GPU dragging hints, refactors `ln-toast` transitions to pure compositor properties (`transform`, `opacity`) with transient `will-change`, eliminates scroll chaining across all overlay and scroll containers via `overscroll-behavior: contain`, adds CSS containment (`contain: layout style;`) to stat cards and charts, and enables offscreen render skipping via `content-visibility: auto` on timelines.

### Overview

Version `2.1.8` introduces a targeted set of browser compositing and layout performance optimizations across multiple Ashlar UI components. It enforces clear GPU hardware acceleration boundaries—avoiding permanent composite layers that degrade ClearType font antialiasing or break `position: fixed` containing blocks—while utilizing hardware acceleration strictly during active drag or entrance/exit states. Additionally, it eliminates unwanted background page scroll chaining on modals, dropdowns, and picklists, and isolates layout reflows across complex dashboard grids.

---

### Key Changes

1. **`ln-sortable` Functional CSS & Touch/GPU Optimizations:**
   - **Dedicated Core Stylesheet:** Created `components/ln-sortable/ln-sortable.scss` aggregated into `ln-ashlar-core.css`.
   - **Touch Drag Priority:** Applied `touch-action: none; cursor: grab;` on `[data-ln-sortable-handle]` to eliminate competition between mobile touch scroll and pointer capture.
   - **Transient GPU Dragging Layer:** Added `will-change: transform, opacity;` to `.ln-sortable--dragging` for smooth 60/120 FPS drag-and-drop repositioning without layout recalculations.
   - **Visual Theme Styling:** Added `theme/components/_sortable.scss` defining drop indicators (`.ln-sortable--drop-before` / `.ln-sortable--drop-after`).

2. **`ln-toast` Compositor Transitions:**
   - **Replaced `transition: all`:** Replaced heavy `transition: all` in `_toast.scss` with explicit compositor-friendly properties: `transition: transform var(--transition-base) var(--easing-standard), opacity var(--transition-base) var(--easing-standard)`.
   - **Transient `will-change`:** Added `will-change: transform, opacity;` strictly to `.ln-enter` and `.ln-out` states, automatically releasing the composite layer upon resting state to preserve crisp font antialiasing.

3. **Scroll Chaining Elimination (`overscroll-behavior: contain`):**
   - Eliminated background page bounce and scroll hijacking across all nested scrollable surfaces upon reaching boundaries:
     - `_modal.scss` (`> main` body)
     - `_dropdown.scss` (`ul[data-ln-search]`)
     - `_popover.scss` (`> ul` filter options)
     - `_picklist.scss` (`[data-ln-picklist-list]`)
     - `_sidebar.scss` (`> main` navigation body)
     - `_table.scss` (`.table-container`) & `_position.scss` (`@mixin overflow-x-auto`)

4. **Reflow Isolation with CSS Containment:**
   - **Stat Cards (`_stat-card.scss`):** Added `contain: layout style;` to `@mixin stat-card`, ensuring dynamic metric changes or trend flips do not trigger reflow across dashboard grid parents.
   - **Data Charts (`_chart.scss`):** Added `contain: layout style;` on `.chart` container, isolating dataset updates and resizing.

5. **Offscreen Rendering Optimization for Timelines:**
   - **`_timeline.scss`:** Applied `content-visibility: auto; contain-intrinsic-size: auto 5rem;` to timeline `> li` elements, allowing browser engines to skip paint and layout work for offscreen timeline and audit trail items.

---

### Verification

- **Automated Test Suite:** 231/231 unit and integration tests passing (`npm test`).
- **Headless Chrome E2E Suite:** 100% pass rate in `tests/headless/sortable.mjs` verifying handle-only dragging, cancelable events, DOM reordering, and enable/disable cycles.
- **Production Build:** All modular SCSS and JS bundles compiled cleanly (`npm run build`).

---

## [v2.1.7](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.7.md) — October 16, 2026

> **Summary:** Eliminates SSR/API table hydration anti-pattern, establishes clean 3-Tier API table architecture with 10k virtual dataset demo (`table-api`), resolves stale-while-revalidate empty table flash on optimistic search/filter, stabilizes live query viewport position, and adds GPU composite acceleration for table sticky headers.

### Overview

Version `2.1.7` delivers significant architectural refinement and runtime stability for tabular data presentation in `ln-ashlar`. It decouples server-rendered DOM tables from remote API sliding-window virtualization, removing artificial row-scraping anti-patterns. Additionally, it addresses optimistic cache query resolution in `ln-data-store` to prevent temporary empty-state flashes during live searches, prevents viewport jump during toolbar interactions, and adds GPU layer compositing for butter-smooth scrolling across large datasets.

---

### Key Changes

1. **Clean Separation of SSR DOM and Remote API Table Architectures:**
   - **Removed Anti-Pattern:** Completely removed `data-ln-record` scraping and artificial badge/JSON text parsing from `ln-table._scanRows()`. Server-rendered HTML tables now operate purely on native DOM elements with zero synthetic model overhead.
   - **Pure 3-Tier Virtual API Table:** Converted the synchronization demo to a dedicated `table-api.html` showcasing the declarative contract: `ln-table` (view presenter with row template) $\leftrightarrow$ `ln-data-coordinator` (mediator) $\leftrightarrow$ `ln-data-store` + `ln-api-connector` (cache & transport).
   - **Catalog & Schema Cleanup:** Removed obsolete `data-ln-record` attribute declaration from `ln-table.schema.json` and synchronized schema catalog (`npm run sync:ln-schemas`).

2. **Optimistic Search & Stale-While-Revalidate Empty Table Flash Fix:**
   - **Provisional Marker Preservation:** In `ln-data-store.js`, provisional local IndexedDB results now reliably return `{ provisional: true }` even when local cache yields 0 matches for a new search term.
   - **Cache Reset Guard:** Prevents `window-cache.js` from mistaking an empty local provisional scan for an authoritative server response, preserving existing rendered rows with `.ln-table--loading` active rather than flashing "No results found" while awaiting remote fetch.
   - **Seamless Data Settlement:** Incoming authoritative slices from backend `api.php` seamlessly replace and append rows along the natural `id ASC` sorting order without jarring row jumps.

3. **Live Query Viewport Stability:**
   - **Preserved Scroll Position:** Removed redundant `scrollTop = 0` invocation in `ln-table._onRequestInvalidate()` which previously caused the entire admin page container to reset to the top whenever typing into search inputs or selecting filter options.

4. **Rendering & Virtual Scrolling Performance:**
   - **GPU Compositing Hint:** Added `will-change: transform; transform: translateZ(0);` on sticky `thead` and `tfoot` in `_ln-table.scss` to prevent repaint cycles during high-speed wheel scrolling.
   - **CSS Table Layout Token:** Changed `table-layout: auto !important;` to `table-layout: var(--table-layout, auto);` enabling fixed column layouts where needed.
   - **Viewport Boundary Guard:** Added early bailout in `ln-table._renderWindowed()` when start/end row indexes remain identical across frame ticks.

---

### Verification

- **Automated Test Suite:** 231/231 unit and integration tests passing (`npm test`).
- **Headless Chrome E2E Suite:** 100% pass rate in `tests/headless-table-api.mjs` across 10 sequential phases:
  - Initial 200-row page ingestion from backend `api.php`.
  - Virtual window scrolling downward to 1,000+ items and upward recovery.
  - Live search filtering (10,000 $\rightarrow$ 625 $\rightarrow$ 83 records) without empty table flashing.
  - Multi-criteria department and status filter popovers.
  - Multi-column sort toggle and row selection tracking.
  - Viewport scroll stability check confirming zero jump on typing/filtering.

---

## [v2.1.6](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.6.md) — October 14, 2026

> **Summary:** Resolves attribute collision in `ln-api-connector` where `data-ln-api-endpoint` shadowed `data-ln-api-path`, aligns remote sort parameter naming in backend API handlers, and introduces zero-dependency Python dev server for instant demo testing.

### Overview

Version `2.1.6` is a stability and bugfix release focused on remote data integration in `ln-api-connector`. An attribute specification collision previously caused elements specifying only `data-ln-api-path` to evaluate `this.path` as an empty string, breaking remote search, filter, and sort queries across tables and lists. This release also resolves sort parameter mismatches and adds a standalone local development server with built-in API emulation.

---

### Key Changes

1. **`ln-api-connector` Path Specification Collision Fix:**
   - **Unified Path Reader (`_readPath`):** Introduced a composite reader function `_readPath(el)` that inspects both `data-ln-api-path` and its alias `data-ln-api-endpoint`.
   - **Eliminated Property Shadowing:** Removed duplicate `prop: 'path'` assignment from `data-ln-api-endpoint` in `ATTRIBUTES`. In `attrSpec()`, mapping two attributes to the same property key caused the second attribute to overwrite the first, causing `this.path` to evaluate as `""` when only `data-ln-api-path` was declared on the DOM element.
   - **Distribution Sync:** Recompiled and synchronized `demo/dist/ln-ashlar.iife.js`, `demo/dist/ln-ashlar.js`, and standalone component bundle `components/ln-api-connector/ln-api-connector.js`.

2. **Backend Remote Query Sort Alignment (`api.php`):**
   - **Parameter Dual-Support:** Updated `demo/admin/data/api.php` sorting handler to accept both `sort_by` (the standard query parameter emitted by `ln-api-connector`) and `sort_field`.

3. **Zero-Dependency Local Dev Server (`scripts/serve.py`):**
   - **Instant Demo Server:** Added `scripts/serve.py` using Python 3 standard library (`http.server`) to serve static assets and emulate `api.php` CRUD and search endpoints directly against `documents.json` without requiring Apache or PHP.

4. **Documentation Updates:**
   - Documented `data-ln-api-endpoint` and query parameter attributes (`data-ln-api-param-offset`, `data-ln-api-param-limit`, `data-ln-api-param-search`, `data-ln-api-param-sort-field`, `data-ln-api-param-sort-dir`, `data-ln-api-connector-query-debounce`) in `components/ln-api-connector/README.md` and `docs-mcp/components/ln-api-connector.md`.

---

### Verification

- **Automated Query & Filter Test:** Verified remote queries with search, department filtering, and column sorting against simulated `api.php` endpoints.
- **Headless Runtime Validation:** Confirmed that `table-sync.html` successfully performs search narrowing (10,000 -> 625 -> 83 items) and table DOM re-rendering.

---

## [v2.1.5](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.5.md) — October 13, 2026

> **Summary:** Core `withoutLifecycle(fn)` observer suspension and moved-node fast bailouts eliminating 100% of redundant DOM queries during table sorting and DOM reordering.

### Overview

Version `2.1.5` eliminates major main-thread bottlenecks during DOM reordering and table sorting. Moving rows within the DOM previously triggered massive cascading `childList` MutationObserver sweeps across all registered Ashlar components. This release introduces `withoutLifecycle(fn)` in `ln-core` and moved-node bypass guards in `_handleChildListMutation`.

---

### Key Changes

1. **`withoutLifecycle(fn)` in `ln-core`:**
   - **Temporary Observer Suspension:** Adds `withoutLifecycle(fn)` to `components/ln-core/lifecycle.js`, safely disconnecting the core `childList` MutationObserver during synchronous DOM tree modifications.
   - **Queue Preservation (`takeRecords()`):** Drains any pending mutation records prior to disconnection so preceding asynchronous mutations are never dropped.
   - **Automatic Reconnection:** Automatically reconnects `obs.observe(document.body, { childList: true, subtree: true })` inside a `finally` block.
   - **Global & Module Access:** Re-exported through `helpers.js`, `index.js`, and globally available as `window.lnCore.withoutLifecycle`.

2. **Moved-Node Fast Bailout in `removedNodes`:**
   - **DOM Presence Check (`document.contains(node)`):** When nodes are moved or re-appended into the DOM (e.g., via `DocumentFragment`), they trigger `removedNodes` records. In `_handleChildListMutation`, `if (document.contains(node)) continue;` immediately exits before running any queries.
   - **Zero Pointless Traversal:** Completely eliminates thousands of redundant `node.querySelectorAll(entry.query)` sweeps across all 45+ registered components for elements that were never detached.

3. **`ln-sort` Integration:**
   - **Zero Mutation Records During Re-Append:** `_defaultSort` in `ln-sort` now wraps `parent.appendChild(frag)` inside `withoutLifecycle()`.
   - **Benchmark Impact:**
     - Drops `querySelectorAll` invocations during two consecutive sort clicks from **>7,200** to **0**.
     - Reduces table sorting phase execution time from **~930ms** to **<15ms** on tables with rich cell components.

---

### Verification

- **Node Unit & Integration Suite:** 231/231 passing (`npm test`).
- **Build Verification:** All 53 standalone component bundles and distribution packages compiled with zero errors (`npm run build`).

---

## [v2.1.4](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.4.md) — October 13, 2026

> **Summary:** Schwartzian Transform for `ln-sort`, inverted `readValue` priority (native `value` first), and consolidation of `ln-autoresize` into `ln-form`.

### Overview

Version `2.1.4` delivers key performance and architectural enhancements for table sorting and DOM value extraction, resolving long-standing DOM-query bottlenecks during table column sorting and prioritizing native HTML5 machine values.

---

### Key Changes

1. **`ln-sort` Performance Optimization (Schwartzian Transform):**
   - **Pre-computed Sort Keys:** In default DOM sorting (`_defaultSort`), table rows and list items are now mapped once upfront into `{ el, val }` pairs via `_readItemValue(el, field, column)`.
   - **Zero DOM Queries inside Comparator:** Eliminated $O(N \log N)$ repeated DOM traversals (`querySelector`, cell traversal, attribute checks) from inside `Array.prototype.sort()`.
   - **Benchmark Impact:**
     - **40 rows:** Reduced DOM reads from 94 to 40 (**-58%**).
     - **100 rows:** Reduced DOM reads from 991 to 100 (**-90%**), accelerating sort time by **~2×**.
     - **300 rows:** Reduced DOM reads from 2,883 to 300 (**-90%**), cutting CPU time from 5.1ms to 2.7ms.
     - On complex Blade/SSR tables with live interactive components (`ln-confirm`, `ln-date`, popovers), eliminates layout thrashing and prevents multi-second main-thread lockups.

2. **Inverted Priority in `ln-core.readValue`:**
   - **Native `value` takes First Priority:** Updated `readValue(el)` in `components/ln-core/dom.js` to evaluate `el.hasAttribute('value')` first, followed by `data-ln-value`, then `datetime` on `<time>`, and finally `textContent.trim()`.
   - **Numeric Timestamp Sorting:** Allows semantic elements like `<time value="1740000000">` and `<data value="1740000000">` to provide pure numeric seconds, locking comparison automatically to `type: "number"` (pure CPU arithmetic) regardless of localized display text.

3. **Consolidation of `ln-autoresize` into `ln-form`:**
   - Textarea auto-sizing is now natively supported via modern CSS `field-sizing: content` with fallback styling in `ln-form`, eliminating the standalone component overhead.

---

### Verification

- **Node Unit & Integration Suite:** 231/231 passing (`npm test`).
- **Chrome Headless Benchmarks:** Full 6-column benchmark verifying string, date, and number sorting across 40, 100, and 300 rows (`tests/headless/perf-sort.mjs`).
- **Demo & Schema Sync:** All 66 demo admin pages and `web-types.json` rebuilt and synchronized with v2.1.4.

---

## [v2.1.3](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.3.md) — October 13, 2026

> **Summary:** Hotfix for `ln-date` and `ln-number` constructors restoring component `self` reference.

### Overview

Version `2.1.3` is an immediate patch release resolving a runtime `TypeError` (`e._setHiddenRaw is not a function` / `self._handleInput is not a function`) introduced in `v2.1.2` during date and numeric input interactions.

---

### Root Cause & Resolution

1. **Restored `const self = this` in `ln-date` and `ln-number`**:
   - In `v2.1.2` (commit `7310ef72`), during the optimization that introduced shared module-level listener pooling (`_instances.add(this)` and `_ensureLocaleListener()`), `const self = this;` was inadvertently removed from the `_component(dom)` constructors of both `components/ln-date/src/ln-date.js` and `components/ln-number/src/ln-number.js`.
   - While `this._onLocaleChange` was replaced by the shared listener, multiple downstream event handlers and value property interceptors (`hidden.value` setter, `interceptValueProperty`, `_onInput`, `_onBlur`, `_onPaste`, etc.) still relied on `self` for lexical scoping.
   - In browser environments, undeclared `self` fell back to `window.self` (`window`), which does not implement component private methods (`_setHiddenRaw`, `_setDisplayRaw`, `_handleInput`), causing `TypeError` on user keystrokes or programmatic value assignments.
   - Restored `const self = this;` immediately following `this.dom = dom;` in both constructors.

2. **Full Framework Audit**:
   - Performed an AST scope analysis across all component source files in `components/*/src/*.js`.
   - Verified that `ln-time` (which also migrated to listener pooling) does not reference `self` anywhere in its implementation.
   - Confirmed that no other components in the library suffer from missing `self` declarations or broken lexical scopes.

---

### Verification

- **Node Test Suite:** 231/231 passing (`npm test`).
- **Headless Localization Suite:** Verified date and numeric input typing, programmatic value setters, blur reverts, and locale transitions execute cleanly without uncaught runtime errors.

---

## [v2.1.2](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.2.md) — October 12, 2026

> **Summary:** Component-wide DOM Write Guards, High-Frequency RAF Batching, Shared Listener Pooling, and Core Subtree Watcher Segregation.  
> **Detailed Benchmark Report:** [`perf-baseline.md`](https://github.com/livenetworks/ln-ashlar/blob/main/releases/perf-baseline.md)

### Overview

Version `2.1.2` delivers systemic performance optimizations across Ashlar components, cutting redundant DOM mutations by up to 100% and boosting execution speed by up to 46%. It builds upon the core lifecycle optimizations of `v2.1.0` and `v2.1.1` to ensure jank-free 60fps interactions across large tables, search lists, dropdowns, and forms.

---

### Key Changes

1. **DOM Write Guards (State Transition Checking):**
   - **`ln-search`**: Added `shouldHide !== isHidden` equality guards, cutting DOM mutations during queries from 3,910 down to 1,474 (**-62.3%**) and execution time by **-46.0%**.
   - **`ln-filter`**: Guarded list and table row visibility toggles with state checks, reducing DOM mutations from 1,584 down to 1,000 (**-36.9%**) and speeding up filtering by **-44.6%**.
   - **`ln-validate`**: Added internal valid/invalid state tracking, eliminating 100% of redundant `aria-invalid` mutations during keystrokes and cutting validation time by **-33.2%**.
   - **`ln-tabs`**: Guarded inactive tab mutations in `_applyActive()`, mutating only the newly active and previously active tab pair (**-100% redundant tab mutations**, **-34.8% faster**).

2. **High-Frequency RAF Batching & Layout Protection:**
   - **`ln-dropdown` & `ln-popover`**: Batched scroll and resize reposition passes via `requestAnimationFrame` with cancellation on close/destroy, and added write guards to placement attributes.
   - **`ln-sortable`**: Batched pointermove drag indicators via RAF, eliminating jitter during rapid dragging.
   - **`ln-list`**: Batched window resize re-measurements through RAF to prevent layout thrashing.
   - **`ln-autoresize`**: Added style height equality guards in `_resize()`, preventing redundant inline style churn.

3. **Global Listener Pooling for Micro-Components:**
   - **`ln-date`, `ln-number`, `ln-time`**: Replaced per-instance `document.addEventListener('ln-core:locale-change')` with a single module-scoped shared listener per component type (**-99.0% fewer document listeners**, **-39.1% faster dispatch**).

4. **Lifecycle Subtree Watcher Segregation (`ln-core/lifecycle.js`):**
   - Segregated `onSubtreeChange` handlers into a dedicated `_subtreeRegistry`. ChildList mutations now evaluate only the 1 component requesting subtree notifications instead of checking all 54 registered components (**-98.1% fewer registry checks**).

5. **Form Integration Fix:**
   - **`ln-form`**: Added prototype `reset()` method to restore base action mode and dispatch synthetic `input`/`change` events across form elements, aligning with the architectural specification.

---

### Benchmark Highlights

- **`ln-search` mutations:** Reduced from **3,910** to **1,474** (**-62.3%**).
- **`ln-search` execution time:** Reduced from **1,249.5 ms** to **675.1 ms** (**-46.0%**).
- **`ln-filter` mutations:** Reduced from **1,584** to **1,000** (**-36.9%**).
- **`ln-validate` redundant writes:** Reduced from **29** to **0** (**-100%**).
- **`ln-tabs` redundant mutations:** Reduced from **40** to **0** (**-100%**).
- **Global locale listeners (300 items):** Reduced from **300** to **3** (**-99.0%**).
- **Zero test regressions:** 231/231 passing (`npm test`).

---

## [v2.1.1](https://github.com/livenetworks/ln-ashlar/blob/main/releases/v2.1.1.md) — October 12, 2026

> **Summary:** Rich Text (`ln-editor`) and Core Lifecycle (`ln-core`) Performance Optimization.

### Overview

Version `2.1.1` resolves high-frequency DOM mutations and layout reflows during continuous typing in rich text editing surfaces (`ln-editor`).

### Key Changes

1. **`ln-core` Lifecycle Fast Bailout (`lifecycle.js`):**
   - Added an immediate early-return guard in `_handleChildListMutation()` for all mutations originating inside `contenteditable` or `[contenteditable="true"]` surfaces.
   - Prevents scanning all 50+ registered Ashlar components on every keystroke, line break, or text input.

2. **Focus-Scoped `selectionchange` Listener (`ln-editor.js`):**
   - The document-level `selectionchange` listener is now attached only when an editor receives `focus`, and removed immediately on `blur` and `destroy()`.
   - Eliminates redundant multi-editor event processing when multiple editors are present on the same page.

3. **Active State Batching & Attribute Write Guards (`ln-editor.js`):**
   - Formatting toolbar state calculations are batched via `requestAnimationFrame` (60fps).
   - Added guards to only execute `setAttribute('aria-pressed')` and `classList.toggle('ln-editor-active')` when the active state actually changes.

### Benchmark Highlights

- **Typing Mutations:** Reduced from **1,288** down to **4** (**-99.7%**).
- **Typing JS CPU:** Reduced from **380.2 ms** down to **127.3 ms** (**-66.5%**).
- **Total Form Lifecycle JS CPU:** Reduced by **-37.5%** (-408 ms saved).
- **Long Tasks (>50ms):** Reduced by **-50%** (from 6 down to 3).

---

## [v2.1.0](https://github.com/livenetworks/ln-ashlar/releases/tag/v2.1.0) — October 11, 2026

Core engine consolidation uniting disparate MutationObservers into a unified lifecycle observer, introducing leaf-node fast paths, and echo guards. Significantly reduced observer overhead and idle memory footprint across all components.

---

## [v2.0.10](https://github.com/livenetworks/ln-ashlar/releases/tag/v2.0.10) — October 11, 2026

Enhanced dynamic childList DOM reactivity, synchronized IDE schema definitions (web-types and HTML data), and updated documentation footers.

---

## [v2.0.8](https://github.com/livenetworks/ln-ashlar/releases/tag/v2.0.8) — October 10, 2026

Major architectural refactoring of `ln-data-coordinator`, resolving query composition issues, window-cache `queryGen` synchronization, and introducing headless table integration tests.

---

## [v2.0.7](https://github.com/livenetworks/ln-ashlar/releases/tag/v2.0.7) — October 9, 2026

Systemic stability release fixing event listener teardown leaks, enforcing custom event detail guards, and synchronizing native HTML popover states.

---

## [v2.0.0](https://github.com/livenetworks/ln-ashlar/releases/tag/v2.0.0) — October 2026

The Ashlar 2.0 architecture milestone: zero-dependency vanilla JS, Three-Layer architecture, strict Command & Query Separation, typed attribute contracts, and DOM-as-SSOT.
