---
title: Architecture & catalog
summary: See how Ashlar separates UI components, coordinators, data & network infrastructure, and runtime utilities — and pick the right tool for your task.
since: 3.0
order: 3
---

# Architecture & catalog

> Not every module in Ashlar is a visual widget. Understanding which of the four layers a module belongs to helps you pick the right tool and avoid reaching for internal JavaScript utilities when an HTML attribute already does the job.

```text
┌────────────────────────────────────────────────────────────────────────┐
│  Coordinators                                                          │
│  Connect multiple independent components via events & attributes       │
│  (Accordion, Dropdown, Table Coordinator, Data Coordinator, Router…)   │
├───────────────────────────────────┬────────────────────────────────────┤
│  UI Components                    │  Data & Network Infrastructure     │
│  Attach behavior to HTML elements │  Local cache, sync, AJAX, partials │
│  (Toggle, Modal, Form, Table…)    │  (Data Store, API Connector, Fill…)│
├───────────────────────────────────┴────────────────────────────────────┤
│  Runtime Utilities                                                     │
│  Shared JS kernel, batchers, positioning math, codecs & dev tools      │
│  (Core, Helpers, Reactive, Positioning, Window Cache, Hash, Crypto…)   │
└────────────────────────────────────────────────────────────────────────┘
```

## Where to start by experience level

- **New to Ashlar (Beginner):** Read [Getting started](./getting-started.md) and [Core concepts](./concepts.md), then build the 6-part [User Management tutorial](./tutorial/01-html-foundation.md) from plain HTML to offline-capable CRUD.
- **Building screens with Ashlar (Intermediate):** Pick ready-made modules from **UI Components**, **Coordinators**, and **Data & Network** below. Use each page's *Quick start*, *Contract*, and *Common mistakes* sections as your day-to-day reference.
- **Extending Ashlar (Advanced):** When your application needs domain-specific workflows, custom components, payload mappers, or custom virtualized views, combine project coordinators ([Core concepts](./concepts.md#5-coordinators-making-independent-components-work-together)) with **Runtime Utilities** ([Core](./components/core.md), [Helpers](./components/helpers.md), [Reactive](./components/reactive.md), [Positioning](./components/positioning.md), [Window Cache](./components/window-cache.md)).

## The four categories at a glance

1. **UI Components** — Attach directly to visible HTML elements (`<dialog data-ashlar-modal>`, `<input data-ashlar-validate>`, `<div data-ashlar-table>`). Each component owns one focused piece of interface behavior and accessibility.
2. **Coordinators** — Wrap or oversee several components so they act together without importing one another (`data-ashlar-accordion`, `data-ashlar-table-coordinator`, `data-ashlar-data-coordinator`, `data-ashlar-ui-coordinator`, `data-ashlar-route`).
3. **Data & Network** — Headless elements, early bootstrappers, and declarative triggers that move data or preferences between your HTML, browser storage, and your backend (`data-ashlar-data-store`, `data-ashlar-api-connector`, `data-ashlar-api-queue`, `data-ashlar-ajax`, `data-ashlar-include`, `data-ashlar-fill-form`, `data-ashlar-persist`, `ashlar-theme.iife.js`).
4. **Runtime Utilities** — Internal JavaScript services, pure algorithms, and diagnostics (`Core`, `Reactive`, `Helpers`, `Positioning`, `Window Cache`, `HTTP`, `Hash`, `Crypto`, `Icon`, `Debug`). Most pages never call these directly from JavaScript — UI components and coordinators already use them under the hood. Reach for them only when authoring a custom component, custom coordinator, or specialized data pipeline.

---

## 1. UI Components

### Overlays, disclosure & feedback

| Module | Use it when you need… | Instead of this, use… |
|---|---|---|
| [Toggle](./components/toggle.md) | Basic expand/collapse panels, drawers, or banners (`data-ashlar-toggle`) | [Accordion](./components/accordion.md) when only one panel should open at once |
| [Modal](./components/modal.md) | Blocking `<dialog>` overlays for forms, details, or bulk confirmations | [Confirm](./components/confirm.md) for single-row actions; [Toast](./components/toast.md) for passive notices |
| [Popover](./components/popover.md) | Rich non-blocking floating panels (filter menus, mini-forms, inspector cards) | [Dropdown](./components/dropdown.md) for simple action menus |
| [Tooltip](./components/tooltip.md) | Short hover and keyboard-focus hints on buttons or icons | [Popover](./components/popover.md) when the overlay contains interactive controls |
| [Confirm](./components/confirm.md) | Two-click confirmation directly on a button for single-item actions | [Modal](./components/modal.md) for bulk deletes or high-impact changes |
| [Toast](./components/toast.md) | Stacked non-blocking success, warning, or error notifications | [Validate](./components/validate.md) for inline form field errors |

### Navigation & keyboard interaction

| Module | Use it when you need… |
|---|---|
| [Nav](./components/nav.md) | Automatic `aria-current="page"` highlighting on sidebars and top bars across loads and SPA navigation |
| [Tabs](./components/tabs.md) | Mutually exclusive tabbed content panels with optional URL hash or `localStorage` persistence |
| [Link](./components/link.md) | Clickable cards or table rows that delegate clicks cleanly to their primary `<a href>` |
| [External Links](./components/external-links.md) | Automatic `target="_blank"`, `rel="noopener noreferrer"`, and screen-reader hints on outbound links |
| [Scroll](./components/scroll.md) | Smooth in-page anchor scrolling with focus management and optional form field prefill |
| [Scrollspy](./components/scrollspy.md) | Highlighting the current `#section` link while reading a long page |
| [Key](./components/key.md) | Declarative keyboard shortcuts that focus or click existing buttons and inputs |

### Forms & inputs

| Module | Use it when you need… |
|---|---|
| [Form](./components/form.md) | Populating or resetting `<form>` controls from records and switching create/edit `action` + `_method` |
| [Validate](./components/validate.md) | Inline HTML5 constraint validation, custom server field errors, and submit blocking |
| [Autosave](./components/autosave.md) | Saving and restoring unsent form drafts in `localStorage` |
| [Autoresize](./components/autoresize.md) | Pure CSS auto-growing `<textarea>` fields (`field-sizing: content`) |
| [Upload](./components/upload.md) | Drag-and-drop file intake with size/extension checks, progress bars, and hidden form inputs |
| [Editor](./components/editor.md) | Progressive rich-text toolbar enhancing a standard `<textarea>` |
| [Picklist](./components/picklist.md) | Dual-list "available vs. selected" multi-choice transfer control |
| [Repeater](./components/repeater.md) | Dynamic add/remove repeatable form rows cloned from `<template>` |
| [Slug](./components/slug.md) | Live URL-friendly slug generation from a title input until manually edited |
| [Options](./components/options.md) | Populating `<select>` options dynamically from a [Data Store](./components/data-store.md) or coordinator |

### Tables, lists, charts & query controls

| Module | Use it when you need… |
|---|---|
| [Table](./components/table.md) | Sortable, filterable, selectable tables (server-rendered HTML or data-driven templates with virtual/windowed scrolling) |
| [Table Select](./components/table-select.md) | Opt-in row checkboxes, filter-aware select-all, and live selection counter on a [Table](./components/table.md) host |
| [Table Resize](./components/table-resize.md) | Opt-in pointer and keyboard column resizing with per-column limits on a [Table](./components/table.md) host |
| [Table Columns](./components/table-columns.md) | Opt-in column visibility toggles using native `hidden` on a [Table](./components/table.md) host |
| [List](./components/list.md) | Repeating cards, feeds, or grids with search, sort, filter, selection, and virtual/windowed scrolling |
| [Search](./components/search.md) | Real-time text search box driving a list, plain table, [Table](./components/table.md), or [Data Coordinator](./components/data-coordinator.md) |
| [Filter](./components/filter.md) | Checkbox filter groups with an "All" sentinel, numeric/date range filters on a data-store source, URL sync, and table/list filtering |
| [Sort](./components/sort.md) | Three-state (`none` → `asc` → `desc`) sort controls for table headers or custom lists |
| [Sortable](./components/sortable.md) | Pointer-based drag-and-drop item reordering |
| [Chart](./components/chart.md) | Zero-dependency responsive SVG line and area charts |
| [Progress](./components/progress.md) | Reactive linear progress bars with automatic ARIA synchronization |
| [Circular Progress](./components/circular-progress.md) | Dynamic SVG ring progress indicators |
| [Stat](./components/stat.md) | Live KPI record counters queried from a [Data Coordinator](./components/data-coordinator.md) |

### Formatting, content protection & presentation motion

| Module | Use it when you need… |
|---|---|
| [Date](./components/date.md) | Locale-formatted `<time>` display and parsed date input fields paired with native pickers |
| [Time](./components/time.md) | Localized timestamps and auto-refreshing relative times ("5 minutes ago") on `<time>` |
| [Number](./components/number.md) | Locale-formatted numbers and live-formatted numeric inputs synced to clean machine values |
| [Obfuscator](./components/obfuscator.md) | Protecting public `mailto:`, `tel:`, and contact text from raw HTML spam harvesters |
| [Count](./components/count.md) | Scroll-triggered count-up animation for hero KPI numbers |
| [Marquee](./components/marquee.md) | Continuous CSS-composited horizontal logo or badge tickers |
| [Reveal](./components/reveal.md) | One-time fade-and-rise entrance when below-the-fold sections enter the viewport |
| [Typewriter](./components/typewriter.md) | Rotating typed hero phrases backed by crawler-readable `<ul>` markup |

---

## 2. Coordinators

Coordinators listen to bubbling events from child components and orchestrate state across them without direct imports.

| Coordinator | What it coordinates |
|---|---|
| [Accordion](./components/accordion.md) | Multiple [Toggle](./components/toggle.md) panels so opening one closes its open siblings |
| [Dropdown](./components/dropdown.md) | A [Toggle](./components/toggle.md) trigger and menu list with top-layer positioning, ARIA menu keys, and outside-click close |
| [Table Coordinator](./components/table-coordinator.md) | A [Table](./components/table.md) (or plain table), [Search](./components/search.md), column [Filter](./components/filter.md) popovers, `/` shortcut, and reset buttons |
| [Data Coordinator](./components/data-coordinator.md) | A local [Data Store](./components/data-store.md), network connectors, offline [API Queue](./components/api-queue.md), scoped forms, and bound views |
| [UI Coordinator](./components/ui-coordinator.md) | `#modal-id` URL hash links, [AJAX](./components/ajax.md) / [Upload](./components/upload.md) server responses, modal dismissal, and [Toast](./components/toast.md) alerts |
| [Router](./components/router.md) | Declarative `<template data-ashlar-route>` SPA views, multi-region outlets, View Transitions, and component teardown |
| [Translations](./components/translations.md) | Multi-language form inputs (`data-ashlar-translatable`), locale picker dropdowns, and active language badges |

---

## 3. Data & Network

Headless persistence, network transports, HTML partial loaders, and declarative data binding.

| Module | Role |
|---|---|
| [Data Store](./components/data-store.md) | Local-first IndexedDB record cache with inline JSON seeding, queries, aggregations, and optional AES-GCM encryption |
| [API Connector](./components/api-connector.md) | Stateless REST `fetch()` driver for delta syncs, debounced queries, and CRUD mutations |
| [CouchDB Connector](./components/couchdb-connector.md) | CouchDB `_changes` feed and `_rev` document transport adapter |
| [WebSocket Connector](./components/websocket-connector.md) | Persistent WebSocket driver for live server pushes and full duplex CRUD |
| [API Queue](./components/api-queue.md) | Durable IndexedDB FIFO outbox that retries offline mutations with backoff and temporary-ID remapping |
| [AJAX](./components/ajax.md) | Progressive HTML-over-the-wire link and form enhancement without full page reloads |
| [Include](./components/include.md) | External HTML partial loader for `<template>` tags with startup boot gating |
| [Fill](./components/fill.md) | Declarative `data-ashlar-fill-form` buttons and `ashlar-fill` event population |
| [Persist](./components/persist.md) | Saves and restores component state attributes (`toggle`, `tabs`, `search`, `filter`, `sort`, `table-resize`, `table-columns`) in `localStorage` |
| [Theme](./components/theme.md) | Synchronous `<head>` pre-paint bootstrapper that restores saved mode, skin, brand palette, and density attributes from `localStorage` onto `<html>` without theme flicker |

---

## 4. Runtime Utilities

JavaScript primitives, services, and diagnostics. **You do not need to call these to use Ashlar's HTML components** — reach for them when writing custom components, custom coordinators, or enabling development checks.

| Module | Role |
|---|---|
| [Core](./components/core.md) | Shared `MutationObserver` kernel, `registerComponent`, `defineAttrs`, `renderList`, and `fill()` |
| [Helpers](./components/helpers.md) | Barrel exports for form serialization, DOM checks, event dispatch, locale detection, and value comparison |
| [Reactive](./components/reactive.md) | `createBatcher()` microtask render coalescing and development runaway-loop detection |
| [Positioning](./components/positioning.md) | `computePlacement()` and `measureHidden()` viewport collision math for floating panels |
| [Window Cache](./components/window-cache.md) | `createWindowCache()` sparse LRU page cache powering sliding-window scrolling in [Table](./components/table.md) and [List](./components/list.md) |
| [HTTP](./components/http.md) | Automatic duplicate in-flight `GET`/`HEAD` cancellation and keyed `ashlar-http:request` deduplication |
| [Hash](./components/hash.md) | Namespaced `#key:value&other:value` URL fragment codec so multiple components share `location.hash` safely |
| [Crypto](./components/crypto.md) | Web Crypto 256-bit AES-GCM encryption, PBKDF2 key derivation, Base64 helpers, and `uuid()` |
| [Icon](./components/icon.md) | Automatic on-demand SVG `<symbol>` sprite loader and `localStorage` cache for `#ashlar-icon-*` references |
| [Debug](./components/debug.md) | Opt-in `data-ashlar-debug` mode for console tracing, typed attribute checks, and broken-reference verification |
