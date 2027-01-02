# Ashlar — Component Router

> **Purpose:** pick the right component. Nothing else.
> This file contains **no markup**. Do not write HTML from it.

**Routing rule — always:**
1. Pick the component from the tables below.
2. `get_markup` → canonical HTML. Never invent it.
3. `get_events` / `who_handles` → wiring between components.
4. `get_attribute` → attribute contract, allowed values, who writes it (author vs runtime).
5. Not in this file? → `list_components` or `search_docs` before assuming it doesn't exist.

---

## Overlays

| Component | Use for | Don't use for |
|---|---|---|
| `modal` | Create/edit forms, confirmations, detail views — anything requiring attention before continuing | Inline confirmations → `confirm`; non-blocking notices → `toast` |
| `popover` | Rich overlays: column filters, tool panels, dropdowns needing more than a `<ul>` | Simple link menus → `dropdown`; blocking dialogs → `modal` |
| `tooltip` | Icon-only buttons, abbreviations, passive extra context | Rich content → `popover`; mobile primary interactions |
| `confirm` | Two-click destructive actions (delete) where a modal is overkill | Anything needing user input |

## Data Display

| Component | Use for | Don't use for |
|---|---|---|
| `table` (`data-ashlar-table`) | Any tabular data. Sorting, filtering, search, virtual scrolling. SSR **or** data-driven mode | Static tables with no interactivity → plain `<table>`; card grids → `list` |
| `table-select` (`data-ashlar-table-select`) | Opt-in row selection on a `table`: row checkboxes, select-all, selected count | Selection in card lists → `list`; two-list picking → `picklist` |
| `table-resize` (`data-ashlar-table-resize`) | Opt-in column resizing on a `table` by dragging header handles or using arrow keys | Showing or hiding columns → `table-columns` |
| `table-columns` (`data-ashlar-table-columns`) | Opt-in column visibility on a `table`, driven by checkboxes | Hiding rows → `filter` / `search` |
| `list` | Repeating cards, rows, or grids with virtual scrolling, search, filter, sort, and selection | Tabular column grids → `table`; dynamic editable form rows → `repeater` |
| `stat` | Metric count display resolved from a `data-coordinator` / `data-store` via events | Static KPI cards with server-rendered numbers → CSS `stat-card` |
| `chart` | Ordered numeric datasets shown as responsive line/area SVG, SSR shell or coordinator-backed | Multi-series analytical dashboards or highly interactive charting |
| `progress` / `circular-progress` | Known-percentage progress: uploads, wizards, form completion | Indeterminate loading → skeletons / `toast` |

## Forms & Input

| Component | Use for | Don't use for |
|---|---|---|
| `form` | Forms needing prefill (edit mode) or RESTful create/update routing | Static forms with no prefill → plain `<form>` |
| `fill` | Declarative click-triggered or `ashlar-fill` form/display population | Persistent store-backed edit forms → `form` + `data-coordinator` |
| `options` | Dynamically populating `<select>` options from a `data-store` while preserving selection | Static HTML `<option>` lists |
| `validate` | Field-level constraint validation with visual errors | Server-side validation feedback |
| `date` | Locale-aware `<time>` formatting, native date picker, and manual date parsing | Relative "2 hours ago" timestamps → `time` |
| `number` | Real-time locale number formatting on inputs/displays with clean hidden value sync | Animated KPI hero counters → `count` |
| `editor` | Rich text WYSIWYG editor progressively enhancing `<textarea>` | Plain multiline notes → `<textarea data-ashlar-autoresize>` |
| `slug` | Real-time URL slug generation from a source field until manually edited | Static URL inputs |
| `upload` | Drag-and-drop file intake | Single trivial file input; camera capture |
| `autosave` | Long forms, comment boxes — draft persistence to localStorage | Sensitive data (unencrypted) |
| `autoresize` | Textareas with unpredictable content length. **Not a JS component** — pure CSS (`field-sizing: content`) only | Fixed-height inputs |
| `picklist` | Choosing a subset from a long pool — available list on the left, chosen on the right | Few options -> inline pill group; filtering a view rather than moving items -> `filter` |
| `repeater` | Dynamic repeatable form rows cloned from `<template>` (single-field options, multi-field line items, translatable/sortable rows) with `min`/`max` bounds and `ashlar-fill` hydration | Fixed static form fields; rendering read-only data collections → `list` / `table` |

## Navigation

| Component | Use for | Don't use for |
|---|---|---|
| `nav` | Primary navigation: navbars, sidebars | Breadcrumbs; panel switching → `tabs`; single-page section tracking → `scrollspy` |
| `router` | Client-side SPA routing with `<template>` routes, multi-region outlets, and View Transitions | Server-rendered page fragments → `ajax`; hash tab panels → `tabs` |
| `scrollspy` | One-page / presentation navigation highlighting the active `#section` with `aria-current="location"` | Multi-page / SPA pathname highlighting → `nav`; smooth scrolling → `scroll` |
| `tabs` | Mutually exclusive panels. Hash deep-linking or localStorage persistence | Independent collapsibles → `accordion` / `toggle` |
| `breadcrumbs` | Location trail in deep hierarchies. **Not a JS component** — semantic HTML + SCSS only | Primary navigation → `nav` |
| `link` | Links needing special behaviour: external, download, route hints | Standard internal navigation → plain `<a>` |
| `external-links` | Content pages where authors won't add security attrs manually | Apps with only internal navigation |

## Feedback

| Component | Use for | Don't use for |
|---|---|---|
| `toast` | Non-blocking success/error/warning/info stack. Triggered by window event, not attributes | Blocking confirmation → `modal` / `confirm`; field errors → `validate` |

## State Primitives

| Component | Use for | Don't use for |
|---|---|---|
| `toggle` | **The base binary primitive.** Collapsible panels, show/hide | Exclusive selection → `tabs` / `accordion` |
| `accordion` | Coordinator enforcing single-open across `toggle` panels | Independent collapsibles → bare `toggle` instances |
| `dropdown` | Menu-grade coordinator: click-outside, top-layer, auto-positioning. Any `<ul>` of links/actions | Rich panels → `popover` |
| `sortable` | Drag-to-reorder lists, builder canvases | Paginated data; tree structures (unsupported) |

## Interaction Primitives

| Component | Use for | Don't use for |
|---|---|---|
| `key` | Application keyboard shortcuts or grouped retrofit maps that activate/focus existing semantic targets | Replacing native button/link keyboard behavior; arbitrary command execution |
| `scroll` | Smooth anchor scrolling to targets (`href` or `data-ashlar-scroll`) with optional form presets | Full SPA page navigation → `router` |

## Presentation & Motion

| Component | Use for | Don't use for |
|---|---|---|
| `count` | Scroll-triggered count-up for hero/KPI metrics (`<data value="...">`) that restores authored text | Static formatted numbers → `number`; years, phone numbers, or codes |
| `marquee` (`data-ashlar-marquee`) | Endless horizontal logo, skill, or partner ticker (`<ul>`) on the CSS compositor | Interactive carousels, paginated lists, or long readable paragraphs |
| `reveal` | One-time fade-and-rise viewport entrance for below-the-fold sections and staggered card grids | Above-the-fold hero content; permanent visibility toggling → `toggle` |
| `typewriter` | Rotating typed/erased short hero phrases in a `<ul>` with blinking caret | Multi-line paragraphs, links/markup inside items, or live announcements |

## Data Flow & AJAX

| Component | Use for | Don't use for |
|---|---|---|
| `ajax` | Progressive enhancement: form submit / link load without reload | File uploads; forms claimed by a coordinator |
| `include` | Loading a `<template>` element's content from an external file, deduplicated, gating boot until initial hosts resolve | Loading page content into the visible DOM → `ajax`; per-record fill → `form` |
| `data-store` | Local-first cache: offline survival, optimistic writes, encryption at rest | Always-fresh read-only data → fetch on demand |
| `data-coordinator` | Parent that wires store ↔ connector ↔ mappers ↔ form writes | Read-only views with no local state |
| `table-coordinator` | Wrapper coordinating child `search`, `filter` popovers, clear buttons, and `table` without target IDs | Multi-consumer store sync → `data-coordinator` |
| `ui-coordinator` | Global mediator for URL hash modals, `ajax`/`upload` toast feedback, and overlay closing | Component-local UI logic |
| `api-connector` / `couchdb-connector` | Network gateway from store to REST / CouchDB backend | Static sites without a backend |
| `websocket-connector` | Real-time WebSocket push/sync transport beside or instead of REST connector | Simple one-off HTTP fetches → `http` |
| `api-queue` | Persistent FIFO IndexedDB outbox queue for offline-first mutations | Direct online-only requests |
| `filter` | Checkbox filter groups feeding `table` or `list` | Text search → `search`; ranges |
| `search` | Real-time text filtering of a table, list, or popover | Global site search; autocomplete |
| `sort` | View-agnostic sort trigger dispatching cancelable sort intent with DOM-reorder fallback | Drag-and-drop manual ordering → `sortable` |

## Utilities

| Component | Use for | Don't use for |
|---|---|---|
| `time` | Auto-updating relative timestamps | Precise absolute dates → plain `<time>` |
| `obfuscator` | Anti-crawler text & email/phone/link obfuscation (`data-ashlar-obfuscator`) | Cryptographic encryption at rest/in transit → `core` / `crypto` |
| `translations` | Multi-language form field cloning (`data-ashlar-translatable`) with locale dropdown & active badges | Static UI label translation → dictionary (`<ul hidden>`) / `Intl`; RTL layout (CSS concern) |
| `persist` | Automatic `localStorage` attribute persistence for `toggle`, `tabs`, `filter`, `search`, `sort`, `table-resize`, `table-columns` | Record collections → `data-store`; pre-paint `<html>` theme/polarity attributes → `theme` |
| `theme` (`ashlar-theme.iife.js`) | Synchronous `<head>` pre-paint bootstrap restoring validated `mode`, `skin`, `theme`, and `density` from `localStorage` onto `<html>` to eliminate dark/light FOUC | Component-level state persistence in `<body>` → `persist`; CSS token definitions → `css/theming` |
| `icon` | Sprite-based icons, localStorage-cached | Inline one-off SVGs |

*Layer 3 background services (`core`, `helpers`, `http`, `reactive`, `positioning`, `window-cache`, `hash`, `crypto`, `debug`): query via `get_component` / `get_api` / `list_components`.*

## Styling & SCSS Architecture

| Styling Concern | Route to Document | Don't Do |
|---|---|---|
| Surfaces, colors, tokens, interaction tints | `css/tokens`, `doctrine/scss-architecture` | Inventing token names or reading scale tokens inside mixins |
| Dark mode, scoped theme islands, brand.css, presets | `css/theming` | Overriding colors per component instead of data-ashlar-theme / data-ashlar-mode / brand tokens; using data-ashlar-skin to change colours (a skin is structure only) |
| Mixin catalogue, recipe binding, override rules | `css/mixins`, `doctrine/scss-architecture` | Writing bespoke CSS utilities or inline style blocks |
| Spacing scales, density modes (`compact`, `spacious`) | `css/density`, `css/tokens` | Hardcoding pixel/rem spacings in component styles |
| Breakpoints, media queries, responsive containers | `css/breakpoints`, `css/layout` | Ad-hoc media queries outside defined breakpoint scale |
| Layout primitives (grid, stack, row, flex) | `css/layout`, `css/mixins` | Adding presentational layout wrapper classes to HTML |
| 3-column full-height split workspace, `enterprise-edge` skin | `patterns/workspace-shell`, `css/theming` | Expecting `data-ashlar-skin` alone to convert 2-column `app-shell` into 3 panes |

*Styling rule: Never invent a token or mixin name — call `search_docs` / `get_doctrine` first.*

---

## Capability signals

Only the flags that change a decision. Everything else → `get_attribute`.

- `ashlar-table` + `data-ashlar-table-window` → server-side sliding-window virtualization exists; don't hand-roll paging.
- `form` + `data-ashlar-data-coordinator-scope` → local-first write path; the coordinator claims submit, so **do not** also add `ajax`.
- `data-ashlar-persist` → available on `toggle`, `tabs`, `filter`, `search`, `sort`, `table-resize`, and `table-columns` for localStorage state.
- `theme` (`dist/ashlar-theme.iife.js` / `@livenetworks/ashlar/theme-init.js`) → load synchronously in `<head>` before stylesheets (never `defer`, `async`, or `type="module"`) to restore `localStorage` theme preferences onto `<html>` without FOUC.
- `accordion` → removing the wrapper attribute turns panels multi-open. No config needed.
- `toast` → server can render items directly for SSR flash messages; JS only hydrates timers.
- `modal`, `popover`, `dropdown`, `accordion` are all built **on top of** `toggle`.

---

## Golden Rules

1. HTML describes **what**, not how. No layout classes in markup.
2. Public control state lives in `data-ashlar-*` attributes, never mirrored in JS variables. (Application data lives in `data-store`/IndexedDB; operational mechanics and transient runtime status like `AbortController`, `queryGen`, timers, or loading/connecting flags stay private in JS.)
3. Zero initialization — `MutationObserver` handles everything. Never `new AshlarX()`.
4. Semantic elements only: `<dialog>`, `<nav>`, `<form>`, `<section>`, `<article>`.
5. SCSS mixins on IDs/selectors, not utility classes.
6. JS is transport-agnostic — `form` never submits; `ajax`, the coordinator, or native HTML does.
7. Icons come from `icon`.

**Known exception:** inactive `tabs` panels carry `class="hidden"`. This is the one sanctioned functional class — it does not license utility classes anywhere else.

---

*Ashlar Frontend Architecture — Live Networks. Selection only; markup lives in MCP.*
