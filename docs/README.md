# Ashlar Documentation

Zero-dependency frontend architecture — standards-based SCSS design system + vanilla JS component runtime.

## How docs are organized

| Location | What | For whom |
|----------|------|----------|
| `CLAUDE.md` (root) | Project AI Core Rules & Pre-Code Checklist | AI — loaded every session |
| `docs/README.md` | This file — documentation index | Humans |
| `docs-mcp/css/*.md` | CSS architecture per topic (tokens, mixins, cards, forms, etc.) | Humans + AI on-demand |
| `components/*/README.md` | Per-component usage guide (attributes, API, HTML, events) plus architecture reference (internal state, render flow, design decisions) | Humans |

---

## CSS

**Foundation** (tokens, config, mixins — consumed by every component)

| Topic | Source | Docs |
|-------|--------|------|
| Design Tokens | `theme/config/_tokens.scss` | [tokens.md](../docs-mcp/css/tokens.md) |
| Breakpoints | `theme/config/_breakpoints.scss` | [breakpoints.md](../docs-mcp/css/breakpoints.md) |
| Typography | `theme/config/mixins/_typography.scss` | [typography.md](../docs-mcp/css/typography.md) |
| Theming (Dark Mode) | `theme/config/_theme.scss` | [theming.md](../docs-mcp/css/theming.md) |
| Density | `theme/config/_density.scss` | [density.md](../docs-mcp/css/density.md) |
| Motion | `theme/config/mixins/_motion.scss` | [motion.md](../docs-mcp/css/motion.md) |
| Layout | `theme/config/mixins/_layout.scss` | [layout.md](../docs-mcp/css/layout.md) |
| Mixins Reference | `theme/config/mixins/` | [mixins.md](../docs-mcp/css/mixins.md) |
| Icons (CSS) | `theme/config/_icons.scss` | [../components/icon/README.md](../components/icon/README.md) |
| Container Queries | — | [ashlar-container-queries.md](ashlar-container-queries.md) |

**Components** (alphabetical)

| Topic | Source | Docs |
|-------|--------|------|
| Alert | `theme/components/_alert.scss` | [alert.md](../docs-mcp/css/alert.md) |
| Avatar | `theme/components/_avatar.scss` | [avatar.md](../docs-mcp/css/avatar.md) |
| Breadcrumbs | `theme/components/_breadcrumbs.scss` | [breadcrumbs.md](../docs-mcp/css/breadcrumbs.md) |
| Cards | `theme/components/_card.scss` | [cards.md](../docs-mcp/css/cards.md) |
| Chip | `theme/components/_chip.scss` | [chip.md](../docs-mcp/css/chip.md) |
| Empty State | `theme/components/_empty-state.scss` | [empty-state.md](../docs-mcp/css/empty-state.md) |
| Forms | `theme/components/_form.scss` | [forms.md](../docs-mcp/css/forms.md) |
| Kbd | `theme/config/mixins/_kbd.scss` | [kbd.md](../docs-mcp/css/kbd.md) |
| Loader | `theme/components/_loader.scss` | [loader.md](../docs-mcp/css/loader.md) |
| Navigation | `theme/components/_nav.scss` | [navigation.md](../docs-mcp/css/navigation.md) |
| Page Header | `theme/components/_page-header.scss` | [page-header.md](../docs-mcp/css/page-header.md) |
| Prose | `theme/components/_prose.scss` | [prose.md](../docs-mcp/css/prose.md) |
| Sections | `theme/components/_sections.scss` | [sections.md](../docs-mcp/css/sections.md) |
| Stat Card | `theme/components/_stat-card.scss` | [stat-card.md](../docs-mcp/css/stat-card.md) |
| Status Badge | `theme/components/_status-badge.scss` | [status-badge.md](../docs-mcp/css/status-badge.md) |
| Stepper | `theme/components/_stepper.scss` | [stepper.md](../docs-mcp/css/stepper.md) |
| Tables | `theme/components/_table.scss` | [tables.md](../docs-mcp/css/tables.md) |
| Timeline | `theme/components/_timeline.scss` | [timeline.md](../docs-mcp/css/timeline.md) |
| Tooltip | `theme/components/_tooltip.scss` | [tooltip.md](../docs-mcp/css/tooltip.md) |
| Pills & Switches | `theme/components/_form.scss` | [toggles-and-pills.md](../docs-mcp/css/toggles-and-pills.md) |

---

## JS Components

Each component ships one file — usage guide plus architecture reference
(internal state, render flow, design decisions) in the same document:

| Component | Attribute | README |
|-----------|-----------|--------|
| Core helpers | — | [components/core/README.md](../components/core/README.md) |
| Icons | (auto-init) | [components/icon/README.md](../components/icon/README.md) |
| Toggle | `data-ashlar-toggle` | [components/toggle/README.md](../components/toggle/README.md) |
| Accordion | `data-ashlar-accordion` | [components/accordion/README.md](../components/accordion/README.md) |
| Modal | `data-ashlar-modal` | [components/modal/README.md](../components/modal/README.md) |
| Tabs | `data-ashlar-tabs` | [components/tabs/README.md](../components/tabs/README.md) |
| Toast | `data-ashlar-toast` | [components/toast/README.md](../components/toast/README.md) |
| Dropdown | `data-ashlar-dropdown` | [components/dropdown/README.md](../components/dropdown/README.md) |
| Popover | `data-ashlar-popover` | [components/popover/README.md](../components/popover/README.md) |
| Tooltip (JS) | `data-ashlar-tooltip-enhance` | [components/tooltip/README.md](../components/tooltip/README.md) |
| Nav | `data-ashlar-nav` | [components/nav/README.md](../components/nav/README.md) |
| Filter | `data-ashlar-filter` | [components/filter/README.md](../components/filter/README.md) |
| Search | `data-ashlar-search` | [components/search/README.md](../components/search/README.md) |
| Table | `data-ashlar-table` | [components/table/README.md](../components/table/README.md) |
| List | `data-ashlar-list` | [components/list/README.md](../components/list/README.md) |
| Sort | `data-ashlar-sort` | [components/sort/README.md](../components/sort/README.md) |
| Sortable | `data-ashlar-sortable` | [components/sortable/README.md](../components/sortable/README.md) |
| Progress | `data-ashlar-progress` | [components/progress/README.md](../components/progress/README.md) |
| Circular Progress | `data-ashlar-circular-progress` | [components/circular-progress/README.md](../components/circular-progress/README.md) |
| Link | `data-ashlar-link` | [components/link/README.md](../components/link/README.md) |
| Confirm | `data-ashlar-confirm` | [components/confirm/README.md](../components/confirm/README.md) |
| Debug | `data-ashlar-debug` | [components/debug/README.md](../components/debug/README.md) |
| Upload | `data-ashlar-upload` | [components/upload/README.md](../components/upload/README.md) |
| AJAX | `data-ashlar-ajax` | [components/ajax/README.md](../components/ajax/README.md) |
| Router | `data-ashlar-route` | [components/router/README.md](../components/router/README.md) |
| HTTP | — | [components/http/README.md](../components/http/README.md) |
| Store | `data-ashlar-data-store` | [components/data-store/README.md](../components/data-store/README.md) |
| Data Coordinator | `data-ashlar-data-coordinator` | [components/data-coordinator/README.md](../components/data-coordinator/README.md) |
| Form | `data-ashlar-form` | [components/form/README.md](../components/form/README.md) |
| Validate | `data-ashlar-validate` | [components/validate/README.md](../components/validate/README.md) |
| Time | `data-ashlar-time` | [components/time/README.md](../components/time/README.md) |
| Autosave | `data-ashlar-autosave` | [components/autosave/README.md](../components/autosave/README.md) |
| Autoresize (CSS-only) | `data-ashlar-autoresize` | [docs-mcp/components/autoresize.md](../docs-mcp/components/autoresize.md) |
| Translations | `data-ashlar-translations` | [components/translations/README.md](../components/translations/README.md) |
| Repeater | `data-ashlar-repeater` | [components/repeater/README.md](../components/repeater/README.md) |
| External Links | (automatic) | [components/external-links/README.md](../components/external-links/README.md) |
| Count | `data-ashlar-count` | [components/count/README.md](../components/count/README.md) |
| Marquee | `data-ashlar-marquee` | [components/marquee/README.md](../components/marquee/README.md) |
| Reveal | `data-ashlar-reveal` | [components/reveal/README.md](../components/reveal/README.md) |
| Scrollspy | `data-ashlar-scrollspy` | [components/scrollspy/README.md](../components/scrollspy/README.md) |
| Typewriter | `data-ashlar-typewriter` | [components/typewriter/README.md](../components/typewriter/README.md) |

---

## Architecture References

| Topic | File |
|-------|------|
| Master Architect Overview | [architecture/overview.md](architecture/overview.md) |
| Component Coding Standards (Two-Tier Model) | [architecture/component-coding-standards.md](architecture/component-coding-standards.md) |
| JS Component Patterns | [architecture/component-guide.md](architecture/component-guide.md) |
| The Coordinator Doctrine | [architecture/coordinator.md](architecture/coordinator.md) |
| Data Flow Architecture | [architecture/data-flow.md](architecture/data-flow.md) |
| Reactive Architecture | [reactive.md](reactive.md) |
| Building a Custom Coordinator (Tutorial) | [custom-coordinator.md](custom-coordinator.md) |
| Reference Demo Application (Meridian Operations) | [github.com/livenetworks/meridian-operations](https://github.com/livenetworks/meridian-operations) |
| Container Queries | [ashlar-container-queries.md](ashlar-container-queries.md) |
| Core Component & Styling Specs | [architecture/reference.md](architecture/reference.md) |
| Security Architecture & Best Practices | [architecture/security.md](architecture/security.md) |
| Dev Diagnostics & DOM Linter | [architecture/diagnostics.md](architecture/diagnostics.md) |


