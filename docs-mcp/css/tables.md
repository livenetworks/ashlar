---
name: tables
classification: css
status: active
domain: frontend
summary: Semantic data table styling, sunken thead headers, bounded horizontal/vertical scrollports, column fitting, and responsive mobile cards.
source: theme/config/mixins/_table.scss
tags: [tables, data, thead, tbody, striped, sticky, scroll, tabular-nums]
---

# 📊 tables

---

## 1. Core Behavior & Responsibility

The `tables` module (`theme/config/mixins/_table.scss` and `theme/components/_table.scss`) provides tabular data presentation:

- **Global Baseline:** Standard `<table>` elements automatically receive `@include table-base` (sunken header fill `--bg-sunken`, borders, row hover highlights, and tabular numerals for numbers).
- **Sunken Headers:** Header `<th>` cells use `--bg-sunken` with high-contrast text and subtle bottom borders.
- **Interactive Row Hover:** Hovering over `<tbody> <tr>` rows activates `--bg-hover` and accent row tints.
- **Sticky Headers by Default (Opt-Out via `.table--no-sticky` or `data-ashlar-table-sticky="false"`):** Table `<thead>` elements stay `position: sticky` by default and pin to the outer page scroller (`.app-main > section` or `window`) inside un-trapped `.table-container`, `panel-body`, and standard `[data-ashlar-table]` hosts (`overflow: clip; max-block-size: none`), or inside the bounded scrollport of virtual/windowed `[data-ashlar-table]` (`:is([data-ashlar-table-window], :has(.ashlar-table__spacer))`, `overflow: auto`, `max-block-size`). `<table>` itself never carries `overflow: clip` or `overflow: hidden`, so sticky headers always remain functional. `table-base($sticky: false)`, `@include table-no-sticky`, `.table--no-sticky`, or `data-ashlar-table-sticky="false"` (on the table or wrapper) opts out of sticky headers/footers, and on mobile card mode (`< 768px`) nested scrollports drop (`overflow: clip; max-block-size: none`). Under `data-ashlar-skin="enterprise-edge"`, `thead > tr > th` cells gain a `--border-subtle` bottom divider, vertical column header dividers, and smaller wide-tracked labels without redefining `position: sticky` or the header surface, and selected rows get a `3px` inset `--color-accent` bar on their first cell.
- **Toolbars & Footers:** When a `.ashlar-table__toolbar` precedes a table, its height is locked directly to `--table-toolbar-block-size` so `<thead>` pins flush underneath it across all densities and skins. Pure-table `.section-card > main` bodies (even with toolbars, footers, or templates) strip panel padding (`padding: 0`) and table bottom margin so `.ashlar-table__footer` / `<footer>` renders flush with horizontal alignment matching `--table-cell-padding-x`.
- **Page-Level vs. Bounded Scrollports:** Standard `<table>` / `.table-container` panels scroll cleanly with the page so headers never drift off-screen above rows, while `[data-ashlar-table]` virtual/windowed wrappers keep a bounded `overflow: auto` viewport with both `<thead>` pinned at the top and `.ashlar-table__footer` pinned at `inset-block-end: 0`.
- **Column Sizing & Fixed Layout:** `<th>` headers wrap cleanly (`white-space: normal; text-wrap: balance`) instead of forcing wide columns (`th.nowrap` / `td.nowrap` opt back into single-line ellipsis). `ashlar-table` data cells cap single-line width via `--table-cell-max-width` (`20rem`) with ellipsis. Opt into fixed-width equal/colgroup sizing via `@include table-fixed`, `.table-fixed`, or `--table-layout: fixed`.
- **Striped Table Variant (`table-striped`):** Alternates row fills using subtle neutral tints.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Data Table)

```html
<table class="table">
    <thead>
        <tr>
            <th>Name</th>
            <th>Role</th>
            <th class="numeric">Score</th>
            <th>Status</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Jane Doe</td>
            <td>Admin</td>
            <td class="numeric">98.5</td>
            <td><span class="badge success">Active</span></td>
        </tr>
    </tbody>
</table>
```

### Variant 1: Striped Table

```scss
#audit-table {
    @include table-base;
    @include table-striped;
}
```

---

## 3. SCSS API (Mixins, Classes & Tokens)

| Name | Kind | Parameters / Values | Description |
|---|---|---|---|
| `table-base` | mixin | `$sticky: true`, `$responsive: true` | Base table recipe (separated borders, header fill, row hover, sticky `<thead>`/`<tfoot>`, balanced `<th>` wrap) |
| `table-no-sticky` | mixin | — | Disables sticky positioning on `thead`, `tfoot`, and `> footer` while preserving separated table borders |
| `table-striped` | mixin | — | Alternating row background fills |
| `table-fixed` | mixin | — | Sets `--table-layout: fixed` with single-line ellipsis truncation on cells |
| `table-responsive` | mixin | — | Stacked record cards: label column from `td[data-ashlar-label]`; unlabeled cells span the card |
| `table-section-header` | mixin | — | Section divider row styling |
| `table-filter` | mixin | — | Circular column filter header button recipe; includes `filter-active-state { table-filter-active }`, so the funnel lights up from the filter state on its own |
| `table-filter-active` | mixin | — | Column funnel active look: full opacity, accent icon, `filter-active-dot` in the corner |
| `filter-active-state` | mixin (`@content`) | — | Condition: applies its content to the trigger while the popover authored immediately after it holds a filter root with `[data-ashlar-filter-values]` (source: `theme/config/mixins/_filter.scss`) |
| `filter-active-dot` | mixin | `$inset: 0` | Accent `::after` dot in the block-start / inline-end corner; the caller provides the positioned containing block |
| `filter-trigger-active` | mixin | — | Generic popover trigger active look (e.g. an "Advanced filters" `.btn-outline`): `position: relative` + corner dot at `--size-xs`; no tint, so it never looks like the open trigger. Meant for neutral, outline or ghost triggers; the accent dot is not visible on a solid accent button, so pick a different look there |
| `.table` | class | — | Prototyping class for `table-base` |
| `.table--no-sticky` | class | — | Opts a `<table>` or table wrapper out of sticky `<thead>`, toolbar, and footer positioning |
| `.table-fixed` | class | — | Applies `table-fixed` (`--table-layout: fixed` + ellipsis cells) to `<table>` |
| `.numeric` | class | — | Right-aligns numbers and enables tabular numerals (`tnum`) |
| `.nowrap` | class | — | Disables text wrapping with ellipsis truncation |
| `--density-row-h` | token | `2.25rem` – `3.25rem` | Minimum table row height across density tiers |
| `--table-max-block-size` | token | `min(calc(100dvh - var(--app-header-height, 3.5rem) - 5rem), 44rem)` | Max vertical height of bounded virtual/windowed table scrollports (`[data-ashlar-table]:is([data-ashlar-table-window], :has(.ashlar-table__spacer))`) |
| `--table-cell-max-width` | token | `20rem` | Max inline width for `ashlar-table` single-line cells before ellipsis truncation |
| `--table-layout` | token | `auto` \| `fixed` | Controls `table-layout` on `table-base` and `ashlar-table` |
| `--table-min-width` | token | `0` | Optional minimum width floor for tables inside scroll hosts |
| `--sticky-offset` | token | `0px` | Offset added to sticky `<thead>` and `.ashlar-table__toolbar` when scrolling beneath a sticky/fixed page header |

**Active-filter indicator (CSS only).** A filter root (`<ul data-ashlar-filter>` checkbox list or range `<fieldset>`) carries `data-ashlar-filter-values` only while it holds values. A trigger reflects it when the filter popover is authored **immediately after** the trigger. Defaults: `[data-ashlar-table-col-filter]` gets `table-filter-active` (through `table-filter`); every other `[data-ashlar-popover-for]` gets `filter-trigger-active` (`theme/components/_filter.scss`; its negation is wrapped in `:where()`, so a class-level override such as `.x { @include filter-active-state { @include table-filter-active; } }` loaded after the library wins). No JS writes an indicator class. The corner dot of `filter-trigger-active` is meant for neutral, outline or ghost triggers; on a solid accent button it is not visible, so a consumer picks a different look there.

```scss
// Funnel look on a toolbar icon trigger instead of the default corner dot
#documents-toolbar [data-ashlar-popover-for] {
	@include filter-active-state { @include table-filter-active; }
}
```

---

## 4. Accessibility & Common Pitfalls

> [!CAUTION]
> 1. **Numeric Column Alignment:** Always use `.numeric` or apply `font-variant-numeric: tabular-nums` and `text-align: right` on currency, scores, and timestamps to ensure decimal alignment.
> 2. **Header Semantics:** Always structure tables with explicit `<thead>`, `<tbody>`, and `<th>` elements for screen readers.
> 3. **Bounded Scrollports, Keyboard Scroll & Narrow Screens:** Virtual/windowed `[data-ashlar-table]` wrappers (`:is([data-ashlar-table-window], :has(.ashlar-table__spacer))`) scroll inside a bounded scrollport (`overflow: auto`, `max-block-size: var(--table-max-block-size, min(calc(100dvh - var(--app-header-height, 3.5rem) - 5rem), 44rem))`) while keeping `<thead>`, toolbars, and footers pinned; standard `.table-container` / non-virtual `[data-ashlar-table]` hosts remain un-trapped (`overflow: clip; max-block-size: none`) so `<thead>` pins to the page scroller. For keyboard-only users to scroll horizontally, give scrollable `.table-container` / `[data-ashlar-table]` regions `tabindex="0"`, `role="region"`, and `aria-labelledby` (or `aria-label`). Below the `md` viewport breakpoint (`768px`) every table switches to stacked record cards (`table-responsive`, drops nested scroll); put `data-ashlar-label` on each `<td>` (unlabeled cells span the card). `.table-container` also switches by its own width (`cq-down(md, table)`).
> 4. **Filter Popover Placement:** Author each filter popover immediately after its trigger (inside the `<th>` for a column funnel). Anywhere else, the trigger never shows the active-filter look.

---

## 5. Related Documents

- [`ashlar-table`](../components/table.md) — JavaScript data table with sorting, search, pagination, and virtual scrolling.
- [`density`](./density.md) — Table row height and spacing scaling.
- [`status-badge`](./status-badge.md) — Status badges for table cell indicators.
