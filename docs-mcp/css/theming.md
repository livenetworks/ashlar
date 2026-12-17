---
name: theming
classification: css
status: active
domain: frontend
summary: Dark mode, scoped theme islands, preset themes, and brand token overrides via vocabulary rebinding and load-order-independent derivations.
source: theme/config/_theme.scss
tags: [theming, dark-mode, colors, tokens, brand, scoped-theme]
---

# 🌓 theming

---

## 1. Core Behavior & Responsibility

The Ashlar theming system enables Dark Mode, custom client branding (`brand.css`), named theme presets (`ocean`, `sunset`, `midnight`, `glass`), a dark `navy` brand region, and arbitrary **Scoped Mode/Theme Islands** by decoupling raw theme **values** (`_palette.scss`) from the unified **derivation chain** (`_theme.scss`):

- **Scoped Mode/Theme Islands:** Any element at any DOM depth can declare `data-ashlar-mode="dark"` (polarity) or `data-ashlar-theme="glass"` (palette). Descendant elements render fully in that axis — including background, text, borders, shadows, buttons, and hover/active states — without requiring component-specific overrides.
- **Surface Elevation Inversion:** In dark mode, elevated surfaces become *lighter* (`--bg-elevated: hsl(var(--color-neutral-150))`, 10%) than the root canvas (`--bg-base: hsl(var(--color-neutral-100))`, 7%), while recessed areas (`--bg-recessed: hsl(var(--color-neutral-50))`, 5%) become darker. In light mode, surfaces are flat by design and separated by shadow. Both polarities bind to the neutral ramp, so rebinding `--color-neutral-*` moves them together. The dark surfaces sit this low deliberately: the three `--fg-*` tiers need the luminance headroom to clear 7:1, and raising the surfaces collapses the ladder.
- **Zero-Specificity Values (`:where()`):** Ashlar's default values are declared with `:where(:root)` and `:where([data-ashlar-mode="..."])` (specificity 0,0,0). A consumer's `brand.css` at `:root` (0,1,0) always wins, regardless of stylesheet loading order.
- **Default Dark Lift:** On dark surfaces outside any `[data-ashlar-theme]` subtree, the accent lifts to `199 89% 64%` with an ink label (`--color-accent-fg: hsl(var(--color-ink))`) and the dark checkmark. The block is zero-specificity and excludes `[data-ashlar-theme]` subtrees so an ancestor theme is never clobbered.
- **Navy Region:** `<aside data-ashlar-mode="dark" data-ashlar-theme="navy">` re-seats the dark neutral ramp on navy and lifts the accent. The theme is region-only: always pair it with `data-ashlar-mode="dark"`; the dark vocabulary derives from the ramp.
- **Hover Direction:** `--accent-hover-shift` (`-8` light, `8` dark) is the lightness step buttons, links, and pills take on hover, so hover always moves away from the surface.
- **Computed Accent Tints:** `--color-accent-tint` and `--color-accent-tint-strong` are computed dynamically via `color-mix()` against the local `--bg-base`.
- **Activation Paths:**
  1. Root level override: `<html data-ashlar-mode="dark">`, `<html data-ashlar-theme="glass">`, or `<html data-ashlar-skin="glass">`.
  2. Scoped island: `<header data-ashlar-mode="dark">` or `<section data-ashlar-theme="sunset">`.
  3. Automatic system preference: `@media (prefers-color-scheme: dark)` when no explicit root polarity attribute is set.
  4. Structural activation: `<html data-ashlar-skin="glass">`, `<html data-ashlar-skin="outline">`, `<html data-ashlar-skin="hairline">`, or `<html data-ashlar-skin="enterprise-edge">` globally applies structural overrides like flatter radii, shadows, motion, and container width; a skin never changes the colour scheme (see the Skin Color Independence Invariant below). A skin can also be scoped to an island (`<section data-ashlar-skin="glass">`): `[data-ashlar-skin]` is one of the four axes in the base-defaults block, so `--radius` and the colour primitives re-derive there. Root-level scales the skin rebinds directly (`--radius-*`, `--shadow-*`) still resolve on the skin element itself — see R6 for what does and does not follow an island.
- **Brand.css Integration:** Custom brand tokens are injected by declaring bare HSL triplets on `:root` in a client stylesheet, without editing library sources. Brand is polarity-free — one declaration serves both modes.
- **Dual CSS Engine (Tailwind v4 Integration):** All design tokens, theme palettes, and dark mode surfaces map directly into Tailwind CSS v4 via `@theme` bindings in `theme/tailwind/theme.css` (output bundle: `dist/ashlar-tailwind.css`).

### Skin Color Independence Invariant

A structural skin preserves the active semantic colour vocabulary and the component surface roles across all modes, themes, and scoped theme islands. Changing `data-ashlar-skin` never changes the colour scheme. This is the canonical statement of the rule; other documents link here.

**Axis ownership**

| Axis | Attribute | Owns |
|---|---|---|
| Mode | `data-ashlar-mode` | Light/dark polarity: `--bg-*` / `--fg-*` base values and `color-scheme` |
| Theme | `data-ashlar-theme` | Brand palette, neutral ramp, semantic colours |
| Skin | `data-ashlar-skin` | Geometry and structure: radius, border width and style, shadows and elevation, layout geometry (full-bleed, flush panes, split layout, sticky), motion, backdrop filters, and structural marks (dividers, rings, inset accent bars) coloured with an unmodified existing token |
| Density | `data-ashlar-density` | Spacing, sizing, and typography rhythm. Set only through `data-ashlar-density` |

**A skin MUST NOT:**

- declare `--bg-*`, `--fg-*`, `--border-subtle`, `--border-strong`, `--color-border`, `--tint-*`, `--panel-header-bg`, `--page-header-bg`, `--color-accent*`, or any brand, neutral, or status token;
- compute colours (`color-mix()`, `hsl()`);
- set `background`, `color`, or `border-color` on components;
- swap a component's border or surface role (for example `--border-subtle` to `--border-strong`, or `--bg-base` to `--bg-sunken`);
- carry density values.

```scss
// Correct — structure only, existing tokens left unmodified
[data-ashlar-skin="x"] {
	--radius-md: 0.25rem;
	--shadow-resting: none;

	.card {
		border-block-end: var(--border-width) solid var(--color-border);
	}

	.app-sidebar :is(.nav, [data-ashlar-nav]) a:is(.active, [aria-current="page"]) {
		box-shadow: inset 3px 0 0 var(--color-accent);
	}
}

// Wrong — each line moves colour, a surface role, or density
[data-ashlar-skin="x"] {
	--bg-sunken: color-mix(in srgb, hsl(var(--color-neutral-900)) 5%, var(--bg-base));
	--color-border: var(--border-strong);

	.card > header { background: var(--bg-sunken); }

	// a density block inside a skin selector
}
```

**Existing deviation.** `glass` and `outline` rebind `--btn-*` button chrome: Glass uses an accent border with a translucent accent fill; Outline uses a transparent fill with a strong or primary border. All other skin declarations in every skin comply.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Root Dark Mode)

```html
<html lang="en" data-ashlar-mode="dark">
    <body>
        <div class="card">
            <h3>Dark Mode Card</h3>
            <p>Surface and all primitives cascade automatically.</p>
        </div>
    </body>
</html>
```

### Variant 1: Scoped Dark Island in Light Page

```html
<header data-ashlar-mode="dark" class="app-header">
    <nav class="nav">
        <ul class="nav-list">
            <li><a href="#" class="nav-link active">Dashboard</a></li>
        </ul>
    </nav>
    <button type="submit" class="btn">Dark Button</button>
</header>
```

### Variant 2: Nested Inverse Island (Light inside Dark)

```html
<section data-ashlar-mode="dark" class="card">
    <h3>Dark Container</h3>
    <!-- Nested Light Island -->
    <div data-ashlar-mode="light" class="card">
        <h3>Clean White Island</h3>
    </div>
</section>
```

### Variant 3: Client Brand Customization (`brand.css`)

```css
/* brand.css - overrides brand tokens with zero specificity conflict */
:root {
    --brand-primary:   215 85% 45%;
    --brand-secondary: 195 35% 35%;
}
```

### Variant 4: Enterprise Edge Structural Skin

Redefines the standard Ashlar interface as a sharp, technical enterprise UI using existing tokens and markup. It is structure only, per the Skin Color Independence Invariant above: full-bleed workspace, sharp radii, flat resting panels (overlays keep their floating shadows), flush section cards and tables, a split layout with independently scrolling panes, sticky table headers, structural dividers that use each component's own border role, inset accent bars on active nav items and selected rows, technical typography, and snappy motion. It does not paint sunken header, `thead`, or footer bands, does not swap the canvas and sidebar surfaces, does not raise border colours, does not set its own tint strengths, and does not set a density. For compact proportions, set `data-ashlar-density="compact"` explicitly. Defined in [`theme/config/_theme.scss`](../../theme/config/_theme.scss) and [`theme/components/_enterprise-edge.scss`](../../theme/components/_enterprise-edge.scss):

- **Token Contract (`theme/config/_theme.scss`):** Sets `--max-w-container` and `--max-w-container-expanded` to `100%`; the radius scale from `2px` (`--radius-xs`) through `10px` (`--radius-2xl`), with `4px` `--radius-md` for controls and `6px` `--radius-lg` / `--panel-radius` for cards and modals; flat resting panels (`--shadow-sm: none; --shadow-resting: none; --surface-highlight: inset 0 0 0 0 transparent`) while `--shadow-floating: var(--shadow-md)` and `--shadow-overlay: var(--shadow-xl)` keep overlays elevated; flush split layout (`--split-layout-gap: 0px; --split-layout-inset: 0px`); and snappy `0.08s` / `0.14s` / `0.2s` transitions with `--transition` rebound. It declares no colour, surface, border-colour, tint, button-chrome, or density values.
- **App Shell, Tables & Component Structure (`theme/components/_enterprise-edge.scss`):** Layers the structure directly onto standard [`app-shell`](./app-shell.md) markup without HTML changes — `.app-header` without a backdrop filter and with a `--color-border` bottom edge, `.app-sidebar` with tight `--radius-xs` nav items and a `3px` inset `--color-accent` bar on the active item, edge-to-edge joined `.section-card`s whose headers carry a `--color-border` divider (nested `.section-card`s inside `main` keep a bordered `--radius-md` frame), `thead > tr > th` cells with `--border-subtle` column dividers and small wide-tracked labels, rectangular `.badge` and `.ashlar-chip` tags, uppercase `[data-ashlar-stat-card]` KPI labels, `--shadow-xs` on bordered buttons, flush sticky-header tables and `.alert.banner` strips, a `3px` inset `--color-accent` bar on the first cell of selected table rows, and `overflow: clip; max-block-size: none` on `.table-container`, `[data-ashlar-table]`, and `.section-card > main:has(> table)` so `<thead>` sticks to `.app-main > section` (while virtual/windowed `[data-ashlar-table]` keeps its bounded scrollport).

```html
<html lang="en" data-ashlar-mode="light" data-ashlar-skin="enterprise-edge" data-ashlar-density="compact">
    <body>
        <main id="workspace-main">
            <!-- Full-bleed hairline workspace with subtle floating overlays -->
        </main>
    </body>
</html>
```

### Two-Panel Split Layout (`theme/components/_enterprise-edge.scss`)

Inside a standard `app-shell`, `enterprise-edge` upgrades the canonical `split-layout` primitive (`.split-layout` class / `@include split-layout`) at `@container content (min-width: 880px)` (`@include cq-up(medium, content)`):

- **Default skins stay auto-height:** Other skins render `.split-layout` as an auto-height two-column grid (no viewport lock or inner pane scrollbars).
- **Bounded scrollable panes (`enterprise-edge` only):** `theme/components/_enterprise-edge.scss` applies `@include split-layout-panes` to `.split-layout`, plus the wrapper height and sticky-header lock rules, making both panes viewport-bound and independently scrollable.
- **Flush geometry & skin-only edges:** `[data-ashlar-skin="enterprise-edge"]` in `theme/config/_theme.scss` sets `--split-layout-gap: 0px` and `--split-layout-inset: 0px` so the panes sit flush, while `theme/components/_enterprise-edge.scss` adds a `1px` vertical divider (`border-inline-end: var(--border-width) solid var(--color-border)`) on `.split-layout > :first-child` and removes `border-block-end` on direct or wrapped `.section-card` panes.

**Consumer markup & SCSS:**

```html
<section id="my-split" class="split-layout">
	<div id="my-split-editor">
		<form class="section-card">...</form>
	</div>
	<section id="my-split-list" class="section-card">...</section>
</section>
```

```scss
#my-split {
	--split-columns: minmax(0, 1fr) minmax(0, 1.4fr);
}
```

> [!CAUTION]
> Never hardcode `gap` directly on a `.split-layout` container (e.g. `gap: 0`); override `--split-layout-gap` instead so skin defaults remain intact.

See [split-layout.html](../../demo/admin/src/pages/split-layout.html) for a live example.

### Variant 5: Pre-Paint Persistence Without FOUC (`theme`)

When an application lets users override light/dark polarity, skin, palette, or density and saves that preference in `localStorage`, load [`theme`](../components/theme.md) (`dist/ashlar-theme.iife.js` / `@livenetworks/ashlar/theme-init.js`) synchronously in `<head>` **before** `<link rel="stylesheet">` (without `defer`, `async`, or `type="module"`) so attributes land on `<html>` before the first frame paints:

```html
<head>
	<script src="/dist/ashlar-theme.iife.js"></script>
	<link rel="stylesheet" href="/dist/ashlar.css">
</head>
```

---

## 3. SCSS API (Mixins, Classes & Tokens)

<!-- sync:css-tokens:start -->
| Name | Kind | Parameters / Values | Description |
|---|---|---|---|
| `ashlar-values-light` | mixin | — | Injects default light mode neutral scale, status tints, and vocabulary |
| `ashlar-values-dark` | mixin | — | Injects dark mode inverted neutral scale, status tints, and vocabulary |
| `ashlar-color-chain` | mixin | — | Evaluates semantic colors, shadows, and computed accent tints at `:root`, `[data-ashlar-theme]`, `[data-ashlar-mode]` |
| `data-ashlar-mode="dark"` | attribute | — | Activates dark polarity (bg/fg base values + native color-scheme) |
| `data-ashlar-mode="light"` | attribute | — | Forces light polarity vocabulary and color-scheme |
| `data-ashlar-theme="ocean"` | attribute | — | Oceanic teal brand palette preset (`--brand-primary: 190 80% 24%`; lifts to `46%` with `data-ashlar-mode="dark"`, pairing ink text) |
| `data-ashlar-theme="sunset"` | attribute | — | Sunset warm coral brand palette preset (`--brand-primary: 10 80% 36%`; lifts to `69%` with `data-ashlar-mode="dark"`, pairing ink text) |
| `data-ashlar-theme="midnight"` | attribute | — | Midnight deep purple brand palette preset (`--brand-primary: 265 70% 50%`; lifts to `75%` with `data-ashlar-mode="dark"`, pairing ink text) |
| `data-ashlar-theme="glass"` | attribute | — | Glass luminous blue brand palette preset (`--brand-primary: 218 95% 71%`, ink text in both polarities) |
| `data-ashlar-theme="navy"` | attribute | — | Dark navy brand region; always paired with `data-ashlar-mode="dark"` (`<aside data-ashlar-mode="dark" data-ashlar-theme="navy">`). Re-seats the dark neutral ramp on navy and lifts the accent (`--brand-primary: 199 89% 64%`, ink text) |
| `data-ashlar-skin="glass"` | attribute | — | Glass structural preset — flat radius/shadow, accent nav ring and menu dividers; rebinds `--btn-*` button chrome (accent border, translucent accent fill). Polarity-agnostic |
| `data-ashlar-skin="outline"` | attribute | — | Outline structural preset — zero shadows, structural borders; rebinds `--btn-*` button chrome (transparent fill, strong/primary border). Polarity-agnostic |
| `data-ashlar-skin="hairline"` | attribute | — | Hairline structural preset — zero shadows across all layers, fast cubic-bezier transitions with `--transition` rebound. Polarity-agnostic |
| `data-ashlar-skin="enterprise-edge"` | attribute | — | Technical enterprise structural preset (`theme/config/_theme.scss` and `theme/components/_enterprise-edge.scss`) — full-bleed `--max-w-container: 100%`, sharp 2–10px radii (`--radius-md: 4px`, `--radius-lg: 6px`), flat resting panels (`--shadow-sm/resting: none`) with `--shadow-xs` on bordered controls and preserved floating/overlay shadows (`--shadow-md/xl`), flush section cards and tables, split layout with independently scrolling panes, sticky table headers, structural dividers in each component's own border role, inset accent bars on active nav items and selected rows, technical typography, and snappy transitions. Declares no colour, surface, border-colour, tint, or density values. Polarity-agnostic |
| `--brand-primary` | token | `201 96% 32%` | Primary brand color bare HSL triplet (sky blue; lifts to `199 89% 64%` with an ink label on dark surfaces outside a `[data-ashlar-theme]`) |
| `--brand-secondary` | token | `160 84% 36%` | Secondary brand color bare HSL triplet |
| `--bg-base` | token | `hsl(var(--color-white)) (light) / hsl(var(--color-neutral-100)) (dark)` | Base canvas background |
| `--bg-elevated` | token | `var(--bg-base) (light) / hsl(var(--color-neutral-150)) (dark)` | Elevated card surface (flat in light, +3% in dark) |
| `--bg-sunken` | token | `hsl(var(--color-neutral-50)) (light) / hsl(var(--color-neutral-175)) (dark)` | Quiet chrome surface (thead, tracks) |
| `--bg-recessed` | token | `hsl(var(--color-neutral-100)) (light) / hsl(var(--color-neutral-50)) (dark)` | Page canvas and recessed fill |
| `--fg-default` | token | `hsl(var(--color-neutral-800)) (light) / hsl(var(--color-neutral-900)) (dark)` | Primary text color |
| `--fg-muted` | token | `hsl(213 20% 40%) (light) / hsl(var(--color-neutral-700)) (dark)` | Muted text color |
<!-- sync:css-tokens:end -->

---

## 4. Accessibility & Common Pitfalls

> [!CAUTION]
> 1. **Do Not Invert Neutral Tokens Manually:** Never rely on raw `--color-neutral-100` for backgrounds, as it inverts to dark grey in dark mode. Always use `--bg-base` or `--bg-elevated`.
> 2. **R6 — What Follows a Scoped Island, and What Does Not:** The colour primitives
>    (`--color-bg`, `--color-fg`, `--color-border`, `--shadow`) and `--radius` are
>    declared in the four-axis base-defaults block in `_palette.scss`, so they
>    re-derive at `:root`, `[data-ashlar-mode]`, `[data-ashlar-theme]`, and `[data-ashlar-skin]` — a
>    scoped `<section data-ashlar-skin="glass">` genuinely flattens its descendants.
>    `--padding-x`, `--padding-y`, `--gap`, `--font-size` and `--line-height` are
>    declared at `_tokens.scss :root` (rebound only by `:root` media queries and by
>    `[data-ashlar-density]` scopes), so they substitute once and inherit frozen: a
>    `[data-ashlar-mode]` / `[data-ashlar-theme]` / `[data-ashlar-skin]` island does **not** move them.
>    The `--size-*`, `--text-*` and `--lh-*` scales are likewise root-level.
> 3. **R7 — Presets Are Palette-Only; Never Include a Value Mixin:** A
>    `[data-ashlar-theme]` preset declares brand tokens and nothing else. It must NOT
>    `@include ashlar-values-light` / `ashlar-values-dark`: that would force a polarity onto
>    a palette-only axis (a `<section data-ashlar-theme="ocean">` inside a dark page would
>    snap to light surfaces), and it would re-declare every literal in the mixin on
>    that element, clobbering whatever an ancestor axis had set. A nested island
>    inheriting its ancestor's surfaces is the intended behaviour, not a leak — see
>    the Declaration-Site Invariant in `scss-architecture`. (Supersedes the earlier
>    R7, which was authored but never implemented.)
> 4. **Bare Triplets Requirement in Brand.css:** When customizing brand colors in `brand.css`, always provide bare HSL triplets (e.g. `215 85% 45%`), never `hsl(...)`, so that alpha transparency composition continues to work.
> 5. **A Custom Brand Carries Its Own Contrast:** The shipped presets solve their lightness to 7:1 against the nearer foreground pole and declare the matching `--color-accent-fg`. That solve runs at build time, so it never sees a `--brand-primary` you set at runtime in `brand.css`. Rebinding the brand transfers the pairing to you — see the budget table below.
> 6. **Authoring Flat-Resting Skins Without Cascade Leaks:**
>    - Setting only `--shadow-resting: none` leaves form controls shadowed because `input`, `textarea`, `select`, and `[data-ashlar-date-field]` read `--shadow-xs` directly; and nested `[data-ashlar-theme]` islands re-evaluate `--shadow-resting: var(--shadow-sm)`. Zero `--shadow-sm: none; --shadow-resting: none;` (plus `--surface-highlight: inset 0 0 0 0 transparent`) to flatten resting panels while preserving `--shadow-md` / `--shadow-xl` for popovers and modals; zero `--shadow-xs: none` as well when controls should be completely flat (`glass`, `outline`, `hairline`), or retain `--shadow-xs` for tactile controls (`enterprise-edge`).
>    - Whenever a skin rebinds `--transition-base`, it must also rebind `--transition: var(--transition-base);` on the same `[data-ashlar-skin]` rule. Otherwise `:root`-frozen consumers (`.app-main`, `.app-sidebar`, `.app-content-wrapper`, `.ashlar-chevron`, `.ashlar-modal::backdrop`) retain the default duration.
>    - Never set `--gap: 0` on layout wrappers (such as `.app-main > section` or `.app-content-wrapper`) to collapse outer stack spacing — `--gap` is an inherited custom property and will zero out flex/grid gaps inside descendant button groups (`.section-actions`), `.alert` rows, and panel footers. Set `gap: 0` directly on the wrapper instead.
>    - Skins govern structure — radii, border width, shadows, motion, and edge-to-edge flush geometry as in `theme/components/_enterprise-edge.scss` — and never colour, surface roles, border colours, tints, `--panel-header-bg`, or density (see the Skin Color Independence Invariant in section 1). Changing macro shell topology (such as a 3-column full-height workspace without a global top header) still requires dedicated layout markup (see [`workspace-shell`](../patterns/workspace-shell.md)).

### Contrast Budget for a Custom Brand

`--color-accent-fg` defaults to white. White holds at 7:1 only while the fill stays at or below the lightness ceiling for its hue; past that the fill needs dark text instead, and the pair must be declared:

```css
:root {
    --brand-primary: 190 80% 46%;               /* too light for white at 7:1 */
    --color-accent-fg: hsl(var(--color-ink));   /* so pair it with ink */
}
```

Ceilings at saturation 80%, by hue — below the ceiling white works, above the ink floor `--color-ink` works, and the span between reaches 7:1 with neither:

| Hue | White holds up to | Ink works from |
|---|---|---|
| 10 (red / orange) | L 36% | L 69% |
| 190 (teal / cyan) | L 24% | L 46% |
| 221 (blue) | L 43% | L 72% |
| 265 (violet) | L 50% | L 76% |

A brand landing between the two columns has no foreground that reaches 7:1. Move its lightness to one side or accept 4.5:1 for that fill.

The library's own test suite asserts these ratios for the shipped presets only. It cannot reach a runtime `brand.css`, so a custom brand is a documented obligation rather than an enforced one — verify it with a contrast checker.

---

## 5. Related Documents

- [`tokens`](./tokens.md) — 4-layer design tokens and brand architecture.
- [`theme`](../components/theme.md) — Synchronous `<head>` pre-paint bootstrapper restoring saved mode, skin, palette, and density from `localStorage` without FOUC.
- [`density`](./density.md) — Density tiers and runtime scaling.
- [`cards`](./cards.md) — Surface elevation and card styling.
- [`workspace-shell`](../patterns/workspace-shell.md) — Three-column full-height workspace pattern using `data-ashlar-skin="enterprise-edge"`.
- [`scss-architecture`](../doctrine/scss-architecture.md) — SCSS design system architecture and theming doctrine.
