# Styling, Design Tokens & Theming Reference

> **Verified against:** `theme/ashlar.scss`, `theme/README.md`, `docs-mcp/doctrine/scss-architecture.md`, `components/theme/src/theme.js`, and `PRESENTATION-DOCTRINE.md` (`v3.2.2`).

---

## 1. Three-Tier Stylesheet Distribution & Dual CSS Engines

| Stylesheet | Package Export | Contents & Purpose |
| --- | --- | --- |
| `dist/ashlar-core.css` | `@livenetworks/ashlar/core.css` | Functional state-only CSS aggregated from `components/*/src/*.scss`. **Zero tokens, zero colors, zero typography.** Ideal for headless use with custom/external CSS. |
| `dist/ashlar-theme.css` | `@livenetworks/ashlar/theme.css` | Full visual design system (`theme/config/`, `theme/base/`, `theme/components/`). |
| `dist/ashlar.css` | `@livenetworks/ashlar/full.css` | Turnkey bundle: `@use 'ashlar-core'; @use 'ashlar-theme';`. |
| `dist/ashlar-landing.css` | `@livenetworks/ashlar/landing.css` *(or `./presentation.css`)* | Public marketing / presentation bundle (fluid `clamp()` type, bento grids, photo backdrops). |
| `dist/ashlar-relaxed.css` | *(build output)* | Alternative build-time **Design** binding layer swapping `components/card` for `designs/relaxed/*` (same tokens & markup, no new tokens). |
| `dist/ashlar-tailwind.css` | `@livenetworks/ashlar/tailwind.css` | Tailwind CSS v4 semantic-parity bundle mapping Ashlar tokens to `@theme` (Firefox 128+). **Still class-free semantic HTML — utility classes stay inside `theme/tailwind/components.css`.** |
| `dist/ashlar-dev.css` | `@livenetworks/ashlar/dev.css` | CSS-only visual DOM linter (`components/<name>/<name>-dev.scss` under `[data-ashlar-debug]`). Exclude from production. |

### Two-Layer SCSS Architecture Inside `theme/`

1. **Mixin Layer (`theme/config/mixins/`):** Pure style recipes; emit zero CSS when compiled alone. Follow **Delta-Only Inheritance** (derived mixins add only what differs from base).
2. **Component Layer (`theme/components/`):** Applies mixins to semantic tags and minimal helper classes (**One Component, One Definition**).
3. **Co-located Component SCSS (`components/<name>/src/<name>.scss`):** Behavioral/state rules only (compiled into `ashlar-core.css`). Never put decorative borders, colors, or spacing here.

---

## 2. Four-Layer Token Architecture & All 9 Invariants

```text
1. Brand Tokens      --brand-primary: 221 83% 48%; (bare HSL in :where(:root))
         ↓
2. Scale Tokens      --size-md, --color-neutral-100 (plumbing; NEVER read in mixins)
         ↓ wired inside ashlar-values-light / ashlar-values-dark
3. Vocabulary Tokens --bg-base, --bg-elevated, --bg-sunken, --bg-recessed,
                     --fg-default, --fg-muted, --border-subtle, --shadow-resting
         ↓ derived in base-defaults block (:root, [data-ashlar-mode], [data-ashlar-theme], [data-ashlar-skin])
4. Primitive Tokens  --color-bg, --color-fg, --color-border, --shadow, --radius,
                     --padding-x, --padding-y, --gap, --font-size, --line-height
                     (ONLY tokens mixins read & local #id overrides rebind)
```

### The 9 Token Invariants *(Mandatory)*

1. **Primitives Invariant:** Mixin bodies read **primitives only** — never vocabulary (`--bg-*`, `--fg-*`) and never raw scale tokens (`--size-*`, `--color-neutral-*`).
2. **Rebind Scoping Invariant:** Vocabulary is rebound at theme roots (`:root`, `[data-ashlar-mode]`, `[data-ashlar-theme]`, `[data-ashlar-skin]`); primitives are rebound on component-local scopes (e.g., `#audit-drawer { --color-bg: var(--bg-recessed); }`).
3. **Semantic Role Invariant:** Themes preserve semantic relationships across roles (do not swap surface meanings).
4. **Density Invariant:** Density (`compact` / `comfortable` / `spacious`) changes spatial and typographic geometry only — never color.
5. **Visibility Invariant:** Native `hidden` (and sanctioned `.hidden` in `tabs`/`validate`/`fill`) is the sole hiding mechanism. No ad-hoc `.ashlar-hidden`.
6. **Freeze Rule Invariant:** Interaction state tints are ratio percentages (`--tint-hover: 7%`, `--tint-selected: 12%`, `--tint-active: 14%`). `color-mix()` runs at the declaration site so local `--color-accent` and `--color-bg` resolve dynamically.
7. **Root-Resolvability Invariant:** A `var()` declared at a `[data-ashlar-skin]` / `[data-ashlar-theme]` / `[data-ashlar-mode]` root may reference only tokens from `_tokens.scss :root`, `ashlar-values-*`, `ashlar-color-chain`, or base-defaults — never component-local tokens.
8. **Declaration-Site Invariant:** Polarity-neutral literal tokens live in `:where(:root)` (never inside `ashlar-values-light` / `dark`, which would clobber ancestor theme islands on nested mode islands!). Indirection tokens (`--radius: var(--radius-md)`) live in the 4-axis base-defaults block so island rebinds reach them.
9. **Skin Color Independence Invariant:** `data-ashlar-skin` controls **structure only** (radii, shadows, borders, motion). A skin must never declare `--bg-*`, `--fg-*`, border colors, `--tint-*`, `--color-accent*`, brand, neutral, status, or density tokens, nor set `background`/`color`/`border-color` on components.

### Critical Dark-Mode & Own-the-Pair Rules

- **Never use `--color-neutral-*` directly** in mixins or components — the neutral ramp inverts in dark mode.
- **Never assume tonal direction from names:** `--bg-sunken` is darker than `--bg-base` in light mode (96% vs 100%) but **lighter** than `--bg-base` in dark mode (12% vs 7%).
- **Own-the-Pair:** Any rule that rebinds `--color-bg` and paints `background-color` must also paint `color: var(--color-fg)`. Rebinding `--brand-primary` obliges rebinding `--color-accent-fg`. Remember `[data-ashlar-theme="..."]` presets have `(0,1,0)` specificity on the island element, so overriding a preset's pair requires matching `[data-ashlar-theme="ocean"] { ... }`, not `:root { ... }`.
- **Never use raw hex colors** (`#fff`, `#215da0`) or surface aliases (`surface-1`, `surface-2`).

---

## 3. Runtime Theme Axes, Scoped Islands & Anti-FOUC Bootstrap

From `components/theme/src/theme.js:27-34`:

| Attribute | Verified `ATTRIBUTES` Enum Values | Purpose |
| --- | --- | --- |
| `data-ashlar-mode` | `'light'`, `'dark'` | Color polarity (`prefers-color-scheme: dark` applies when omitted). |
| `data-ashlar-theme` | `'ocean'`, `'sunset'`, `'midnight'`, `'glass'`, `'aurora'`, `'violet'`, `'cyber'`, `'navy'` | Brand color palette ramp. |
| `data-ashlar-skin` | `'glass'`, `'outline'`, `'hairline'`, `'enterprise-edge'` | Structural shape/elevation skin (structure only!). *(Note: `PRESENTATION-DOCTRINE.md` also mentions `default`/`soft` — see `../VERIFICATION-REPORT.md` §4.)* |
| `data-ashlar-density` | `'compact'`, `'comfortable'`, `'spacious'` | Spatial & typographic density tier. |

Any container (`<section data-ashlar-mode="dark" data-ashlar-theme="violet">`) acts as an independent **scoped theme island**.

### Synchronous `<head>` Bootstrap (Zero FOUC)

Load `dist/ashlar-theme.iife.js` (`@livenetworks/ashlar/theme-init.js`) **synchronously in `<head>` before stylesheets** — never `defer`, `async`, or `type="module"`. Configure via `data-ashlar-theme-prefix` (default `'ashlar'`) or `data-ashlar-theme-config` JSON array on the `<script>` tag or `<html>`. Programmatic helper: `window.Ashlar.ashlarTheme.apply(customConfig?, customPrefix?)`.

---

## 4. CSS/JS Hook Boundary & The 4 CSSOM Performance Invariants

- **Never style bare functional init hooks:** `[data-ashlar-modal] { padding: 16px; }` is forbidden. Style explicit state values (`[data-ashlar-modal="open"]`, `[data-ashlar-sort-state="asc"]`, `[aria-expanded="true"]`, `[hidden]`) or generic visual classes (`.card`, `.pills`, `.btn`).
- **4 Mandatory CSSOM Performance Invariants:**
  1. **Consolidate compound `:has()` via `:is(...)`:** `:has(> :is(input, select, textarea))` instead of chained `:has()` rules.
  2. **Natural cascade over `:not(:has(...))`:** Declare base `:hover` first, then override with `&:has(> input:checked)` (never `:hover:not(:has(...))`).
  3. **CSS Logical Properties:** Always use `padding-inline`, `padding-block`, `margin-inline`, `margin-block`, `inset-inline-start`, `border-block-end` instead of physical left/right/top/bottom.
  4. **Direct-child scoping (`>`):** Write `li:has(> a:hover)::before` instead of deep descendant `:has(a:hover)`.

---

## 5. Responsive Strategy, Top-Layer Stacking & Visual Defaults

- **Responsive:** `@container` queries (`cq-up` / `cq-down`) style components — the **parent** declares `container-type`, the **child** queries it (never the same element). `@media` (`mq-up` / `mq-down`) is reserved for the layout shell only.
- **Stacking:** Modals (`<dialog>.showModal()`), popovers, dropdowns, and JS tooltips use the browser **top layer** (most-recently-shown wins, immune to ancestor `overflow`/`z-index`/`transform`). Non-top-layer tokens follow `toast (50) > modal (40) > overlay (30) > dropdown (20) > sticky (10)`. `toast` re-promotes itself when `ashlar-modal:open` fires (`toast.js:220-227`).
- **Popover height cap (v3.3.0):** `@mixin popover` caps the block size at `min(var(--popover-max-height, 100dvh), calc(100dvh - 2 * var(--size-md)))` and scrolls inside; placement measures the capped size. `--popover-max-height` (a length) can only tighten the cap. Structured popovers (`> header` / `> main` / `> footer`) keep `min(80dvh, 36rem)` under the same viewport guard and scroll only `<main>`. Never set `max-block-size: none` on a popover.
- **Active-filter indicator (v3.3.0):** pure CSS. `@mixin filter-active-state` wraps `&:has(+ [data-ashlar-popover] [data-ashlar-filter-values]) { @content; }`; the looks are `table-filter-active` (column funnel) and `filter-trigger-active` (an accent corner dot via `filter-active-dot`) for any other trigger. Never toggle an indicator class from JS.
- **Fixed Library Visual Defaults:**
  - Every `<button>` is styled globally; `type="submit"` gets primary fill automatically. Recolor via local primitive overrides (`#delete-btn { --color-primary: var(--color-error); }`), never bespoke variant classes.
  - Collapse animation uses `grid-template-rows: 0fr` / `1fr`, never `max-height`.
  - Required-field asterisks are CSS-driven from `[required]` via `:has()`, never manually typed `*` in HTML.
  - Structural `<ul>` / `<ol>` are unstyled by default (`list-style: none`, `margin: 0`, `padding: 0`); editorial bullet/numbered lists live strictly inside `.prose` (`@include prose`).
  - Generic reusable classes only (`.card`, `.dropdown`, `.modal`, `.badge`, `.tabs`, `.cards-grid`); single-instance layout positioning lives under `#id`.

### Presentation & Marketing Pages (`PRESENTATION-DOCTRINE.md`)

- Anti-BEM rule: never invent `.feature-grid`, `.feature-card`, `.stat-grid`, or `.testimonial-quote` one-off classes. Use semantic section `#id`s (`#hero`, `#features`, `#stats`, `#pricing`, `#faq`, `#cta`), `<ul>/<li>` for repeating items, `<blockquote>`/`<cite>`, `<data value>` / `<strong data-ashlar-number>`, and mixins (`bento-grid`, `feature-grid`, `stat-grid`, `pricing-grid`, `cta-box`, `glass-panel`, `glow-hover`, `photo-backdrop`).
- Compositor-only animations: animate `transform`, `opacity`, and `filter` only — never `height`, `width`, `margin`, `padding`, `top`, or `left`.
