# Ashlar Architectural Reference

This document contains the detailed architectural patterns, specifications, and design guidelines for the Ashlar library components, styles, themes, tokens, and reactive systems.

---

## Button Architecture

### Core Principle

Structure is **global**. Color is **semantic** (`type="submit"`) or **explicit** (`@include btn`).

```
theme/config/mixins/_btn.scss    →  @mixin btn { ... }           ← recipe
theme/components/_button.scss    →  .btn { @include btn; }       ← default applied
```

The `.btn` class is available for prototyping and inspector experimentation.
In production, projects use semantic selectors instead.

### Global `<button>` — Structure + Neutral (Out of the Box)

Every `<button>` gets full structure and neutral colors from `theme/base/_global.scss` — inline-flex layout, consistent padding, hover and focus states. Cancel, close, toggle, and icon buttons all look usable **without any class or mixin**. See `theme/base/_global.scss` for the implementation and `@mixin btn` in `theme/config/mixins/_btn.scss` for the reusable structure recipe.

### `<button type="submit">` — Color Only (Structure Inherited)

Submit buttons automatically get primary color on top of the global structure — color change only, no transform. No class needed.

```html
<!-- Cancel: neutral from global (no class needed) -->
<button type="button">Cancel</button>

<!-- Save: primary from type="submit" (no class needed) -->
<button type="submit">Save</button>
```

### `@mixin btn` — Explicit Action Button

For non-submit action buttons that need primary styling. Includes full structure + colors:

```scss
// Project SCSS — non-submit action buttons
#add-user            { @include btn; }
#export-data         { @include btn; }

// Color variant — override token on element or parent
#delete-user         { @include btn; --color-primary: var(--color-error); }
#confirm-delete      { --color-primary: var(--color-error); }  // affects submit too
```

### Size Variants

Size variants available via `btn-sm` and `btn-lg` mixins (see `theme/config/mixins/_btn.scss`).

### Icon / Close Buttons

Icon-only close/dismiss and toggle buttons inherit the global `<button>` base styles. Rebind `--btn-padding-y` and `--btn-padding-x` directly on the button selectors inside specific containers (like card/panel headers) to tighten the tap area:

```scss
.my-component-header {
	button.close {
		--btn-padding-y: var(--size-2xs);
		--btn-padding-x: var(--size-2xs);
	}
}
```

Redefining the customization hooks (`--btn-padding-x` and `--btn-padding-y`) locally ensures that the button's internal mapping resolves dynamically without needing parent-selector-driven layout overrides on generic `button` elements, preserving the standard cascade behavior.

### Rules

- **No `btn--*` variant classes** in Ashlar — use `--color-primary` override
- **No `translateY` or `box-shadow` on hover** — color change only
- **ZERO hardcoded colors** — every color reads `var(--token)`
- Production HTML uses semantic selectors, not `.btn` class
- `.btn` class exists for prototyping/inspector use only

---

## Modal Architecture

`<form>` is always the content root — no wrapper `<div>`, no BEM classes. Styled via `.ashlar-modal > form`.
`data-ashlar-modal` attribute is the single source of truth for open/closed state.

```html
<button data-ashlar-modal-for="my-modal">Open</button>

<dialog class="modal" data-ashlar-modal id="my-modal">
    <form>
        <header><h3>Title</h3><button type="button" aria-label="Close" data-ashlar-modal-close><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg></button></header>
        <main>...</main>
        <footer>
            <button type="button" data-ashlar-modal-close>Cancel</button>
            <button type="submit">Save</button>
        </footer>
    </form>
</dialog>
```

- **`data-ashlar-modal`** on modal element = creates instance, value = state ("open"/"close")
- **`data-ashlar-modal-for="id"`** on trigger button = references modal by ID
- **`<form>` is the root** — footer buttons (Cancel, Submit) are inside the form
- **Cancel** (`type="button"`) gets neutral style from global — no class needed
- **Save** (`type="submit"`) gets primary filled style from global — no class needed
- **Non-submit buttons** need `type="button"` (close, cancel) to prevent form submission
- **No `.ashlar-modal__content` class** — select semantically: `.ashlar-modal > form`
- **Sizes** via mixins: `#my-modal > form { @include modal-lg; }` — not CSS classes
- Size variants: `modal-sm`, `modal-md`, `modal-lg`, `modal-xl` — see `theme/config/mixins/_modal.scss` for values.
- **Entry animation** — modal panel slides in on open via the `ashlar-modal-slideIn` keyframe, gated through `motion-safe` so reduced-motion users see an instant state change. Keyframe and duration live in `theme/components/_modal.scss` and `theme/config/mixins/_modal.scss`.
- **Attribute is the contract** — write `data-ashlar-modal="open"` or `"close"` on the modal element. Observer applies state, dispatches events.
- **ESC listener** active only while modal is open (zero listeners when all closed)

---

## Button Groups vs Pill Groups

Two distinct grouping patterns:

- **`@include btn-group`** — action buttons with small gap (toolbars, table actions)
- **`@include pill-group`** — joined pills without gap, border-radius on first/last only (radio/checkbox)

```html
<!-- Action buttons -->
<ul>
  <li><button aria-label="Edit"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-edit"></use></svg></button></li>
  <li><button aria-label="Delete"><svg class="icon" aria-hidden="true"><use href="#ashlar-icon-trash"></use></svg></button></li>
</ul>

<!-- Pill radio -->
<ul>
  <li><label><input type="radio" name="role" value="admin"> Admin</label></li>
  <li><label><input type="radio" name="role" value="editor"> Editor</label></li>
</ul>
```

```scss
// Project SCSS — apply grouping via semantic selector
#users td:last-child ul { @include btn-group; }
#role-filter ul          { @include pill-group; }
```

- **Filled** (default) — gray bg, colored bg on checked, input hidden
- **Outline** — `@include pill-outline` on parent → bordered, visible input indicator
- **Color** — override `--color-primary` on parent for different colors
- **Prototype class** — `.btn-group` is shipped as a CSS class for prototyping and inspector experimentation (parallels `.btn`). Production HTML uses semantic selectors with `@include btn-group`, not the class.

---

## SCSS Architecture — Two Layers

Every visual style has **two layers**: a mixin (recipe) and a component (application).

```
theme/config/mixins/_table.scss      →  @mixin table-base { ... }         ← recipe
theme/components/_table.scss         →  table { @include table-base; }    ← applied
```

**Mixins** (`theme/config/mixins/`) — define HOW something looks. Never generate CSS by themselves.
**Components** (`theme/components/`) — apply mixins to default selectors. Generate CSS.

| Situation | Mixin | Component |
|---|---|---|
| Universal element (`label`, `table`, `input`) | yes | yes — applied to element selector |
| Page-level singleton | yes | yes — applied to `.class` (prototype-tier) |
| Structural class (`.form-element`, `.form-actions`, `.collapsible`) | yes | yes — applied to class |
| Data-attr JS component (`[data-ashlar-tabs]`) | not needed | yes — selector is the attribute |

Projects apply the mixin to their own semantic selector (`#my-breadcrumbs { @include breadcrumbs; }`).

**Projects override** by using the same mixin on their own selector:
```scss
// project — different table styling for a specific table
#audit-log { @include table-base; @include table-striped; }
#audit-log thead { display: none; } // no header for this one
```

### Co-located JS SCSS (`components/*/`)

Co-located SCSS in JS component folders is ONLY for JS-state-driven CSS that
cannot exist without the JS component:
- Hide/show attributes: `[data-ashlar-*-hide] { display: none !important; }`
- State transitions that JS controls directly

Visual styling (padding, border, colors, layout, typography, shadows, z-index)
ALWAYS belongs in the two-layer architecture:
- Mixin: `theme/config/mixins/_component.scss`
- Component: `theme/components/_component.scss`

If a JS component needs visual styling, extract it into a mixin + component.
The co-located SCSS should be minimal or empty.

### Styling `data-ashlar-*` Attributes

`data-ashlar-*` attributes — hooks and state alike — are ordinary styling targets.
Ashlar styles them through tokens:

```scss
[data-ashlar-sort] { @include sort; }
[data-ashlar-sort][data-ashlar-sort-state="asc"] { @include sort-active; }
```

State that can be set from outside lives only in `data-ashlar-*` attributes, never
in classes; runtime status stays private and is announced by events
(DOCTRINE.md §3). Project CSS may override any of it freely. App state must not
enter the `data-ashlar-*` namespace — it uses app-owned `data-*` attributes.

---

## Adding a New SCSS Mixin + Component

1. Create `theme/config/mixins/_new-component.scss` with `@mixin new-component { ... }`
2. Register in `theme/config/mixins/_index.scss` with `@forward 'new-component'`
3. Update `theme/config/_mixins.scss` header comment
4. Create `theme/components/_new-component.scss` that applies the mixin:
   ```scss
   @use '../config/mixins' as *;
   #new-component { @include new-component; }
   ```
5. Add `@use 'components/new-component'` to `theme/ashlar.scss`
6. Use `@include` mixins for properties, `var(--token)` for values — **NEVER** hardcoded colors

---

## Adding a New JS Component

1. Create `components/{name}/{name}.js`
2. Follow the IIFE pattern — import helpers from `core`:
   ```js
   import { dispatch, dispatchCancelable } from '../core';
   ```
3. Add `data-ashlar-{name}` data attribute
4. If CSS needed, create `components/{name}/{name}.scss`
5. Add `import './{name}/{name}.js'` to `components/index.js`
6. DOM structure → `<template>` elements in HTML
7. Create `components/{name}/README.md` — usage guide (attributes, events, API, HTML examples)
8. Create `demo/admin/{name}.html` — interactive demo page
9. Detailed architecture: [docs/architecture/component-guide.md](component-guide.md)

---

## Updating an Existing JS Component

When modifying component behavior (attributes, events, API, HTML structure):

1. Update `components/{name}/README.md` — reflect new/changed usage
2. Update `demo/admin/{name}.html` — add/update interactive examples

---

## Using Existing JS Components

Before using any `data-ashlar-*` attribute in HTML:
1. Read `components/{name}/README.md` — check the Attributes table for correct element placement
2. Check Examples section for correct HTML structure
3. Before creating a new data attribute → verify no existing component provides the functionality

---

## Explain Approach Before Implementing

For new or substantial work (new mixin, new component, new pattern, architectural change),
present the implementation approach **before writing any code**:

- **SCSS**: "Create `@mixin X` in `theme/config/mixins/`, apply in `theme/components/` on `[selector]`, project uses `@include X` on `#element`"
- **JS**: "Component uses `data-ashlar-X` on `<element>`, dispatches event Y, project wires via Z"
- **HTML**: "Structure is `<parent> > <child>`, component X on `<element>`, styled via mixin Y"

Cover all layers touched. Wait for confirmation before executing.
This does NOT apply to trivial fixes or established patterns — only new/substantial work.

---

## Override Architecture

Ashlar ships two layers: **mixins** (recipes) + **components** (defaults applied to selectors).
Projects can override at any level:

1. **Use the default** → do nothing, library CSS works out of the box
2. **Color change** → override CSS variable: `.my-section { --color-primary: var(--color-error); }`
3. **Structure tweak** → re-apply mixin with modifications on a project selector
4. **Full replace** → exclude the component, use only the mixin on a custom selector
5. **Project selectors never change** — they describe WHAT, not HOW

---

## Theme Architecture

Theming in Ashlar is divided into three orthogonal axes:
- **Modes** (e.g. `[data-ashlar-mode="dark"]`) provide the **polarity layer**
  (light vs dark canvas).
- **Themes** (e.g. `[data-ashlar-theme="glass"]`) provide the **palette layer**
  (brand colors and accents).
- **Skins** (e.g. `[data-ashlar-skin="glass"]`) provide the **structural layer**
  (geometry, shadows, radii).

Modes, themes, and skins rebind tokens at their respective `:root` scopes:
modes and themes rebind colour, skins rebind structure only. They do NOT
redeclare component structure (`background`, `color`, `border-color`,
hover/active blocks).

### Rule — a skin never changes the colour scheme (Skin Color Independence Invariant)

A structural skin preserves the active semantic colour vocabulary and the
component surface roles across all modes, themes, and scoped theme islands.
Changing `data-ashlar-skin` never changes the colour scheme.

| Axis | Attribute | Owns |
|---|---|---|
| Mode | `data-ashlar-mode` | Light/dark polarity: `--bg-*` / `--fg-*` base values and `color-scheme` |
| Theme | `data-ashlar-theme` | Brand palette, neutral ramp, semantic colours |
| Skin | `data-ashlar-skin` | Geometry and structure: radius, border width and style, shadows and elevation, layout geometry (full-bleed, flush panes, split layout, sticky), motion, backdrop filters, and structural marks (dividers, rings, inset accent bars) coloured with an unmodified existing token |
| Density | `data-ashlar-density` | Spacing, sizing, and typography rhythm. Set only through `data-ashlar-density` |

Rules for authoring a skin. A skin MUST NOT:

- declare `--bg-*`, `--fg-*`, `--border-subtle`, `--border-strong`, `--color-border`, `--tint-*`, `--panel-header-bg`, `--page-header-bg`, `--color-accent*`, or any brand, neutral, or status token;
- compute colours (`color-mix()`, `hsl()`);
- set `background`, `color`, or `border-color` on components;
- swap a component's border or surface role (for example `--border-subtle` to `--border-strong`, or `--bg-base` to `--bg-sunken`);
- carry density values.

```scss
// RIGHT — structure only, existing tokens left unmodified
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

// WRONG — each line moves colour, a surface role, or density
[data-ashlar-skin="x"] {
	--bg-sunken: color-mix(in srgb, hsl(var(--color-neutral-900)) 5%, var(--bg-base));
	--color-border: var(--border-strong);

	.card > header { background: var(--bg-sunken); }

	// a density block inside a skin selector
}
```

**Existing deviation.** `glass` and `outline` rebind `--btn-*` button chrome
(Glass: accent border with a translucent accent fill; Outline: transparent fill
with a strong or primary border). All other skin declarations in every skin
comply. The Glass button rebinds in the next section illustrate the rebind
mechanics; they are this deviation, not a pattern for new skins.

The same rule in the MCP corpus: [`docs-mcp/css/theming.md`](../../docs-mcp/css/theming.md#skin-color-independence-invariant).

### Rule — themes and skins rebind at their respective `:root`, never via descendant selectors

```scss
// RIGHT — vocabulary rebind at skin :root; values needing var(--color-primary)
// nest at the consuming element so it resolves on that element's cascade
[data-ashlar-skin="glass"] {
	--btn-bg: var(--bg-elevated);

	button[type="submit"],
	.btn {
		--btn-bg: hsl(var(--color-primary) / 0.2);
	}
}

// WRONG — descendant selector at higher specificity, structural override
[data-ashlar-skin="glass"] .btn {
	background: hsl(var(--color-primary-lighter));
	color: hsl(var(--color-primary));
	border-color: hsl(var(--color-primary));
	&:hover:not(:disabled) { ... }
	&:active:not(:disabled) { ... }
}
```

**Why:** the WRONG form wins via 0,2,0 specificity over the library's
`.btn` (0,1,0) — that is a specificity hack, not a token rebind. It
locks the theme into redeclaring everything the library already does,
and any library change to button structure needs a parallel theme
change. The RIGHT form lets the library own structure; the theme just
shifts the palette through tokens the library is already designed to
consume.

### Companion logical tokens for theme-shift-able properties

When a property must differ between themes but no logical token
currently exposes it, ADD the missing token with a fallback pattern
in the consumer mixin. Do not escalate specificity.

```scss
// @mixin btn — reads via fallback so default theme stays solid
--btn-bg:           var(--color-accent-bg,    var(--color-accent));
--btn-fg:           var(--color-accent-bg-fg, var(--color-accent-fg));
--btn-bg-hover:     var(--color-accent-bg-hover, var(--color-accent-hover));
--btn-fg-hover:     var(--color-accent-bg-fg, var(--color-accent-fg));

// Default theme — no companion override; mixin falls back to --color-accent / --color-accent-fg (= solid + white)

// Glass skin — vocabulary rebind at skin :root; values needing var(--color-primary)
// nest at the consuming element (not skin :root) so the nested var() resolves there
[data-ashlar-skin="glass"] {
	--btn-bg: var(--bg-elevated);
	--radius: 0;

	button[type="submit"],
	.btn {
		--btn-bg:       hsl(var(--color-primary) / 0.2);
		--btn-fg:       hsl(var(--color-primary));
		--btn-bg-hover: hsl(var(--color-primary) / 0.3);
		--btn-fg-hover: hsl(var(--color-primary));
	}
	// --color-accent-fg stays at :root default (white) — solid-accent
	// surfaces (toast-icon, pill-checked, stepper-active) keep white
	// text on solid primary fill.
}
```

**Solid vs translucent accent surface — separate fg tokens.** The
`--color-accent-*` family distinguishes two flavors of accent surface:

- **Solid** (`--color-accent` + `--color-accent-fg`) — used by
  `@mixin toast-icon`, `@mixin pill` (checked state), stepper active /
  complete, and `@mixin btn` under default theme. fg = white.
- **Translucent** (`--color-accent-bg` + `--color-accent-bg-fg`) — only
  used by `@mixin btn` under themes that opt in (Glass). fg flips to
  match accent (`--color-primary`) for legibility on the translucent
  fill.

Themes that introduce the translucent variant rebind the `-bg-*`
companions ONLY. They leave `--color-accent-fg` alone so solid-accent
surfaces are unaffected. Conflating them (e.g. Glass setting
`--color-accent-fg: hsl(var(--color-primary))` at :root) collapses
toast/pill/stepper text to invisible primary-on-primary.

The fallback pattern makes theme overrides transparent: default theme
has no companion → mixin reads `var(--color-accent)` (solid). Glass
rebinds → mixin reads the translucent value. The cascade through
`.success`/`.error`/`.warning`/`.info` still works because `var()`
resolves at the consumer element, and `--color-primary` re-resolves
there.

Companion tokens live in the cross-cutting `--color-accent-*` family
in the logical token surface. They are NOT `--btn-accent-*`
per-component-surface tokens (those would freeze at `:root` and break
the semantic-color cascade — see `theme/config/mixins/_btn.scss` header).

**Root-Resolvability Invariant.** A `var()` inside a custom-property value
declared at a `[data-ashlar-skin]` / `[data-ashlar-theme]` / `[data-ashlar-mode]` root may
reference only tokens declared by `_tokens.scss :root`,
`ashlar-values-light` / `ashlar-values-dark`, `ashlar-color-chain`, or the
base-defaults block — never a token that exists only inside a
component mixin or on a narrow element selector. If the value must
derive from a component-local token, the rebind belongs in a nested
consuming-element block.

**Declaration-Site Invariant.** A token whose value is a literal and
identical across both polarities carries no polarity opinion — declare
it in a `:where(:root)`-only block, never inside `ashlar-values-light` /
`ashlar-values-dark`. Declaring it in the mixins re-declares it on every
nested `[data-ashlar-mode]` island, and a declaration beats inheritance at
any specificity, so it clobbers whatever an ancestor `[data-ashlar-theme]` or
`[data-ashlar-skin]` set. Example: `--brand-primary: 221 83% 48%` sits in the
`:where(:root)` brand block in `_palette.scss`, so
`<section data-ashlar-theme="sunset">` can rebind it and a nested
`[data-ashlar-mode="light"]` card keeps the sunset hue. Conversely, a token
whose value is an indirection (`var(--other)`) must be declared in the
four-axis base-defaults block, never at `:root` alone — at `:root` it
substitutes once at `<html>` and inherits as a frozen literal, so no
island rebind of its target can reach it. Example:
`--radius: var(--radius-md)` sits in the base-defaults block, so
`[data-ashlar-skin="glass"]`'s `--radius-md: 0` reaches a scoped skin island;
at `:root` alone it did not.

### What NOT to do (themes)

- Do not write `[data-ashlar-theme="..."] .selector { ... }` or `[data-ashlar-skin="..."] .selector { ... }` to override colours or surfaces. Rebind tokens at skin/theme `:root` instead. A skin's structural marks that the token surface cannot express (dividers, rings, inset accent bars) live in its component binding file (for example `theme/components/_enterprise-edge.scss`) and use an unmodified existing token.
- Do not declare colour, surface-role, border-colour, tint, or density values in a skin (see the Skin Color Independence Invariant above).
- Do not duplicate `&:hover`/`&:active` blocks in theme overrides — the library's base mixin handles them via `*-hover` companion tokens.
- Do not introduce `--btn-accent-*` or any other per-component-surface companion at `:root`. Use cross-cutting `--color-accent-*` companions read via fallback inside the mixin.

---

## Designs

A design is an alternative binding layer compiled as its own bundle (`theme/ashlar-relaxed.scss` -> `ashlar-relaxed.css`): same markup, mixins, tokens and axes, different composition. A design adds no tokens. See the "Designs" section of `docs-mcp/doctrine/scss-architecture.md`.

## Size Tokens — Single Source of Truth

All spacing values (padding, margin, gap, inset, positional offsets used
for layout) reference `--size-*` CSS variables defined in
`theme/config/_tokens.scss`. No raw `rem` / `px` literals in spacing
contexts. No per-component token families (no `--btn-py`, `--card-gap`,
no private mixin-scoped `--_*`).

**Why.** Change one token, every consumer reacts. Raw literals are
silent divergence — updating `--size-md` does not cascade into `1rem`
written directly into a mixin. Per-component tokens (`--btn-py`,
`--modal-pad`) defeat the same purpose in reverse: touching one
component forces touching its private tokens, not the scale.

**Mixins read primitives, not scale tokens.** Mixin bodies use
`--padding-x`, `--padding-y`, `--gap`, `--radius`, `--color-bg`,
`--color-fg`, `--color-border`, `--color-accent`, `--shadow`,
etc. — the public contract. The `--size-*` scale is back-end
plumbing read only by `:root`, `.density-compact`, and region scopes
that re-bind the primitives.

**When you need a new spacing value — extend, don't silo.** Extend
`--size-*`. Never create a component-scoped token. Use the t-shirt
naming convention with `-up` suffixes for intermediate steps:

`0 < 2xs < xs < xs-up < sm < sm-up < md < md-up < lg < xl < 2xl < 3xl`

(12 canonical steps.)

**Monotonic ordering in compact mode.** Every addition to `--size-*`
MUST be mirrored in `theme/config/_density.scss` under `.density-compact`
with a value that preserves ascending order across the whole scale. A
compact value that inverts ordering (e.g. `md-up=20` while `lg=16`)
breaks any component that uses both.

**Exceptions (allowed literals).**

- `0` as unitless zero (or use `var(--size-0)` for clarity).
- `1px` / `2px` borders go through `--border-width` /
  `--border-width-strong`.
- Intrinsic values: `100%`, `100vh`, `auto`, fractions (`1fr`, `50%`),
  `9999px` for full radius.
- Genuinely component-intrinsic dimensions — icon sizes, avatar sizes,
  toggle-switch geometry, stepper-node, timeline-bullet, modal
  max-widths, toast widths, popover/dropdown/tooltip min-/max-widths,
  loader width/height. These are component design, not spacing rhythm.
- Font sizes / line heights / letter spacing use their own scales
  (`--text-*`, `--lh-*`, `--tracking-*`).
- **`--size-*` direct reads in geometric component math.** When
  `--size-*` is the length input to a positional / dimensional
  calculation (connector-line endpoints, bullet alignment to a
  text baseline, ::before label width inside a flex cell, shadow
  decoration offsets), it is component-intrinsic geometry, not
  spacing rhythm. Each occurrence needs a code comment explaining
  the intent (`// Geometric — <intent>, not spacing rhythm.`).
- **`--size-*` direct reads in `background-position` /
  `background-size`** for intrinsic icon decoration. Component
  design, not rhythm. Comment required.
- **Viewport-edge offsets** (toast container `right` / `bottom`,
  similar shell-positioning use cases). Single use site each;
  no shell-edge primitive warranted. Comment required.
- **`--size-*` direct reads inside `width` / `height` `calc()`** that
  compute intrinsic component dimensions (track thickness,
  label-width inside a stacked cell). Component design, not
  rhythm. Comment required.

For the complete list of color, shadow, typography, border, and spacing primitives, see the [Design Tokens](../../docs-mcp/css/tokens.md) documentation.

Every mixin read must go through the primitive layer, not a scale token directly. Components rebind primitives on their own scope; themes rebind vocabulary at theme `:root`.

---

## Token Surface — Primitives + Vocabulary

The styling system enforces a clean separation between scale values (the scale tokens), named design choices (the vocabulary), and what components actually read (the primitives).

For a complete, exhaustive catalog of all CSS spacing scales, background/foreground vocabularies, border custom properties, and full tables of Primitives and Vocabulary, see [Design Tokens](../../docs-mcp/css/tokens.md).

The following rules govern how these tokens are applied and overridden within the codebase:


### Rule — mixins read primitives, never scale tokens

```scss
// RIGHT — mixin body reads primitives
@mixin card {
	padding: var(--padding-y) var(--padding-x);
	background: var(--color-bg);
	color: var(--color-fg);
	border: var(--border-width) solid var(--color-border);
	border-radius: var(--radius);
	box-shadow: var(--shadow);
	transition: var(--transition);
}

// RIGHT — typography via @include typography(role) (rebinds --font-size/--line-height)
@mixin form-label {
	@include typography(label-sm);   // rebinds --font-size + --line-height at this scope
	@include font-semibold;
}

// WRONG — mixin body reaches through to scale or old logical tokens
@mixin card {
	padding: var(--size-xs-up) var(--size-md-up);                // scale
	background: hsl(var(--color-bg-primary));                     // scale
	border: 1px solid hsl(var(--color-neutral-200));              // scale + literal
	box-shadow: var(--shadow-sm);                                  // scale
}

// WRONG — mixin reads vocabulary role token directly (bypasses primitive rebind)
@mixin form-label {
	font-size: var(--text-label-sm);   // vocabulary direct-read — frozen under density
}
```

Typography follows the same primitive/vocabulary split as color. The `--text-{role}`/`--lh-{role}` scale is vocabulary (density + themes rebind it). Mixins read the `--font-size`/`--line-height` primitives, and the canonical rebind path is `@include typography(role)`, which rebinds the primitive per role on the consuming element's scope — mirroring how `@mixin card` rebinds `--color-bg` then reads it.

### Rule — context overrides rebind the primitive

A region that needs tighter rhythm rebinds the primitive on the region root:

```scss
.dense-region {
	--padding-y:  var(--size-xs);
	--gap:        var(--size-xs-up);
	--font-size:  var(--text-body-sm);
}
```

Same mechanism as `.density-compact`, theme overrides, and status rebinds.

### Rule — `:root` wires primitives → vocabulary

The `:root` block in `_tokens.scss` wires each primitive to its vocabulary default. That wiring is the only place outside density/theme scopes where primitives get their value:

```scss
:root {
	--color-bg:     var(--bg-base);
	--color-fg:     var(--fg-default);
	--color-border: var(--border-subtle);
	--shadow:       var(--shadow-resting);
	// typography primitives — mixins rebind these via @include typography(role)
	--font-size:    var(--text-body-md);
	--line-height:  var(--lh-body-md);
}
```

### Rule — variants rebind the surface, don't redeclare properties

When a base mixin reads from a `--component-*` token surface (e.g.
`@mixin button-base` reads `--btn-bg` / `--btn-fg` / `--btn-border`
plus `-hover` companions), a VARIANT of that base rebinds those
tokens — it does NOT declare `background:` / `color:` /
`border-color:` directly, and does NOT duplicate the
`&:hover` / `&:active` blocks the base already provides.

```scss
// RIGHT — variant rebinds the --btn-* surface
@mixin btn {
	--color-accent:       hsl(var(--color-primary));
	// Hover derived from accent at THIS scope via CSS relative
	// color syntax. Number form `calc(l - 8)`, NOT `calc(l - 8%)`
	// — channels evaluate to <number>, percentage is a type error
	// that falls back to `transparent`.
	--color-accent-hover: hsl(from var(--color-accent) h s calc(l - 8));

	--btn-bg:           var(--color-accent);
	--btn-fg:           var(--color-accent-fg);
	--btn-border:       var(--color-accent);
	--btn-bg-hover:     var(--color-accent-hover);
	--btn-fg-hover:     var(--color-accent-fg);
	--btn-border-hover: var(--color-accent-hover);
}

// WRONG — variant bypasses the surface, duplicates base behavior
@mixin btn {
	background: var(--color-accent);
	color: var(--color-accent-fg);
	border-color: var(--color-accent);

	&:hover:not(:disabled) {
		background: var(--color-accent-hover);
		color: var(--color-accent-fg);
		border-color: var(--color-accent-hover);
	}
	&:active:not(:disabled) { /* duplicate */ }
}
```

**Why.** Two reasons stack on top of each other:

1. **No duplication of base behavior.** The base mixin already
   declares `background` / `color` / `border-color` and
   `&:hover` / `&:active`. A variant that re-declares those
   properties duplicates the contract — every future change to the
   base (a new state, a transition tweak, a focus rule) has to be
   mirrored manually into the variant. Rebinding the surface tokens
   inherits all of that automatically.

2. **The semantic-color cascade still works.** A natural worry with
   token indirection is "won't the intermediate token freeze the
   value?" The answer: no, as long as the rebind happens INSIDE THE
   VARIANT MIXIN BODY (consumer scope), not at `:root`. `var()`
   resolves at the **declaration site**. When the variant rebind
   lands on the consumer element (the same element where the base
   reads), descendant overrides (`.success { --color-primary: ...; }`)
   re-resolve through the variant's rebind chain cleanly.

**Concrete cascade for `<button class="btn success">`:**

1. `.success { --color-primary: ...; }` rebinds at consumer.
2. `@mixin btn` body declares `--color-accent: hsl(var(--color-primary))`
   at consumer — resolves through `.success`.
3. `@mixin btn` body declares `--btn-bg: var(--color-accent)` at
   consumer — resolves through step 2.
4. `@mixin button-base` reads `background: var(--btn-bg)` at consumer
   — resolves through step 3.

See `theme/config/mixins/_btn.scss` header for the full cascade rationale.

### What NOT to do

- Do not read `--size-*` inside a mixin body. Read `--padding-*`,
  `--gap`, or `--radius` instead.
- Do not read `--color-neutral-*` inside a mixin body. Read
  `--color-bg`, `--color-fg`, or `--color-border` instead.
- Do not read `--color-primary*` inside a mixin body. Read
  `--color-accent`, `--color-accent-hover`, `--color-accent-fg`,
  or `--color-accent-tint*` instead.
- Do not read `--shadow-xs…2xl` inside a mixin body. Read `--shadow`.
  (Floating panels rebind `--shadow: var(--shadow-floating)` on
  their own scope.)
- Do not introduce a per-component logical token
  (`--card-padding-y`, `--btn-gap`). Rebind the shared primitive
  on the component's root selector instead.
- Do not introduce specific sub-tokens for different component size variations (e.g., `--btn-padding-x-sm`, `--btn-padding-y-lg`) at the root level. Instead, apply the **Redefinition Mindset**: redefine the base logical hooks/primitives (e.g. `--btn-padding-x`, `--btn-padding-y`) directly on the element/container scope to the desired standard primitive size token (e.g., `--btn-padding-x: var(--size-2xs)`).
- Do not declare `background:`, `color:`, or `border-color:`
  directly inside a variant mixin when the base mixin reads from a
  `--component-*` token surface. Rebind the surface tokens instead.
- Do not use the old `--color-bg-raised`, `--color-bg-sunken`,
  `--color-bg-recessed`, `--color-fg-muted`, `--color-fg-subtle`,
  `--color-border-subtle`, `--color-border-strong`, `--shadow-default`,
  `--shadow-raised` aliases — these were renamed. Use the current
  vocabulary: `--bg-base`, `--bg-sunken`, `--bg-recessed`, `--fg-muted`,
  `--fg-subtle`, `--border-subtle`, `--border-strong`,
  `--shadow-resting`, `--shadow-floating`.
- Do not introduce a per-component-surface margin token
  (`--card-margin`, `--toast-margin`). Use the cross-cutting
  `--margin-block` / `--margin-inline` primitives instead.

---

## Breakpoint Tokens — Use the Mixin, Not the Literal

All responsive breakpoints resolve through `@mixin mq-up / mq-down /
cq-up / cq-down` (defined in `theme/config/mixins/_breakpoints.scss`).
Never hardcode px values inside `@media` or `@container` in library
code.

```scss
// RIGHT — token-driven
@include mq-up(md)                        { ... }
@include cq-up(medium, page-header)       { ... }
@include cq-down(compact)                 { ... }   // anonymous container

// WRONG — orphan literal
@media (min-width: 768px)                 { ... }
@container page-header (min-width: 880px) { ... }
```

**Media vs container — when to use which:**

- **`mq-*` (viewport)** — app-shell patterns only: `.container`
  utility, sidebar-drawer, page columns, modal backdrop sizing.
  Anything directly coupled to viewport geometry.
- **`cq-*` (container)** — reusable components: grids,
  page-header, cards, any mixin a project might drop into a
  sidebar / main / card / modal.
- **Exception: `form-grid`** collapses on the viewport (`mq-down(md)`).
  The collapse has to change the grid element's own layout, an element
  cannot query its own container, and a container breakpoint at `md`
  would put every modal form in one column.

**Container registration is the mixin's job.** A mixin that uses
`cq-*` internally must declare `container-type: inline-size` (and
`container-name: <name>` if not anonymous) on the selector it styles
— the consumer should not have to register containers manually.

**Exceptions (allowed raw `@media`).**

- `prefers-color-scheme` in `_theme.scss` — OS-level, not a breakpoint.
- `prefers-reduced-motion` in `_motion.scss` / `_translations.scss`
  — OS-level, not a breakpoint.

**When you need a new breakpoint — extend the map, don't silo.**
Add to `$breakpoints` in `theme/config/_breakpoints.scss`. Never
hardcode a value in a component.

---

## Icons

Icons use SVG sprite injection — `icon.js` fetches icons on demand from Tabler CDN (pinned to `@3.31.0`),
builds a hidden `<svg>` sprite, and inserts it into `<body>` at init. Fetched SVGs are cached in `localStorage`
(prefix `lni:`) — subsequent page loads resolve from cache with zero network requests. Icons render via
`<use href="#ashlar-icon-{name}">` and inherit `currentColor`.

```html
<!-- Standalone icon -->
<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-plus"></use></svg>

<!-- Icon in button with text -->
<button>
    <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-plus"></use></svg>
    Add
</button>

<!-- Icon-only button — aria-label required -->
<button aria-label="Close">
    <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
</button>

<!-- Toggle chevron (CSS rotates it on open — works inside accordion or standalone) -->
<header data-ashlar-toggle-for="panel1">
    Title
    <svg class="icon ashlar-chevron" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg>
</header>
```

Any icon from [Tabler Icons](https://tabler.io/icons) works — use the Tabler name after `ashlar-icon-`:
`home` `x` `menu` `users` `settings` `logout` `books`
`plus` `edit` `trash` `eye` `device-floppy` `search` `check` `copy` `link` `filter` `calendar`
`upload` `download` `refresh` `printer` `lock` `star` `arrow-up` `arrow-down` `arrows-sort`
`chart-bar` `clock` `mail` `book` `world` `list` `box` `building` `alert-triangle`
`info-circle` `circle-x` `circle-check` `user` `phone` `square-compass`
`file`

Full name list: `scss/tabler-icons.txt`

Custom icons (not in Tabler) use `#ashlar-icon-custom-` prefix and are served from `window.Ashlar.iconCustomCdn`:
`ashlar-icon-custom-file-pdf` `ashlar-icon-custom-file-doc` `ashlar-icon-custom-file-epub`

Sizes: `ashlar-icon--sm` (1rem), default (1.25rem), `ashlar-icon--lg` (1.5rem), `ashlar-icon--xl` (4rem).

Color: icons follow the parent's `color` property automatically. Exception: `ashlar-icon-custom-file-pdf`, `ashlar-icon-custom-file-doc`,
`ashlar-icon-custom-file-epub` have embedded semantic stroke colors.

To host custom icons in production:
1. Save the custom SVG icon files in a directory on your production asset server or public CDN (e.g., `/public/assets/icons/` or `https://cdn.mycompany.com/assets/icons/`).
2. Before the library initializes, define the CDN URL globally using `window.Ashlar.iconCustomCdn = "https://cdn.mycompany.com/assets/icons";`.
3. In HTML, reference the icon as `#ashlar-icon-custom-{name}` (e.g., `<use href="#ashlar-icon-custom-corporate-logo"></use>`). The on-demand sprite generator will fetch, cache, and inject the SVG automatically from your custom CDN.

---

## Reactive Architecture

See [components/core/README.md](../../components/core/README.md) for the reactive rendering layer: core shared helpers, microtask batching (`createBatcher`), fill/renderList, attribute bridge pattern.

---

## Column Filter Architecture

### Canonical Markup Schema

```html
<!-- th: data-ashlar-table-filter-col maps the filter key to this column         -->
<!-- button: data-ashlar-popover-for opens the popover                           -->
<!--         data-ashlar-table-col-filter is the JS hook and the styling hook    -->
<!-- popover: authored IMMEDIATELY after its button — the active-filter look     -->
<!--          is pure CSS: button:has(+ [data-ashlar-popover] [data-ashlar-filter-values]) -->
<th data-ashlar-table-filter-col="department">
	Department
	<button type="button"
	        data-ashlar-table-col-filter
	        data-ashlar-popover-for="filter-my-table-dept"
	        aria-label="Filter department">
		<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
	</button>
	<!-- showPopover() renders it in the top layer: no teleport, no overflow clipping -->
	<div data-ashlar-popover id="filter-my-table-dept">
		<!-- Optional: search control points at the OPTIONS UL id, NOT the table id -->
		<!-- Pointing it at the table id would trigger whole-table search instead   -->
		<input type="search" placeholder="Search..."
		       data-ashlar-search-for="filter-my-table-dept-list">
		<!-- The state attribute and the item selector live on the target -->
		<ul id="filter-my-table-dept-list" data-ashlar-filter="my-table" data-ashlar-search="" data-ashlar-search-items="label">
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-reset checked> All</label></li>
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Engineering"> Engineering</label></li>
			<!-- Domain enum options — include zero-record options -->
			<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Legal"> Legal</label></li>
		</ul>
	</div>
</th>
```

### Event Flow

```
User checks a checkbox
  → filter handles mutual exclusion (all ↔ values)
  → filter dispatches ashlar-filter:change on the [data-ashlar-filter] container
  → Two-Host Bridge:
      also dispatches cancelable on getElementById(targetId)
  → ashlar-table in SSR mode / data-store receives the event with preventDefault()
  → SSR: _applyFilterAndSort() + _render() + _updateFooter()
  → data-driven: data-store query-changed → coordinator re-serves data
  → filter keeps data-ashlar-filter-values on its root while values are set → CSS lights the button (no JS indicator)
```

### Top-Layer Rendering (No Teleport)

`popover` never moves the element. On open it calls `showPopover()` on its `popover="manual"` container, which renders the panel in the browser's top layer. A popover authored inside `<th>` right after its button therefore escapes the table's overflow and stacking context while keeping the DOM position that the CSS indicator reads (`+` adjacency). `filter` binds `change` on its own root and dispatches on `getElementById(targetId)`, a document-global lookup, so DOM position never affects the event flow.

### The Two Distinct `search` Targets

These must never share the same target id:

- `data-ashlar-search-for="my-table-id"` on a global search input → triggers whole-table text search. `ashlar-table` receives `ashlar-search:change` on its own root and cancels it, so the filtering is its own, not `search`'s generic child-hiding. Intentional table-wide behavior.
- `data-ashlar-search-for="filter-options-ul-id"` on the search input inside a filter popover → filters which checkboxes are visible in the option list. Targets the `<ul>` of options, not the table.

The control always carries `data-ashlar-search-for`. The target carries `data-ashlar-search` (which holds the live term) plus an optional `data-ashlar-search-items` selector.

### Indicator Convention

The active look is CSS only — no JS writes an indicator. A filter root (`<ul>` checkbox list or range `<fieldset>`) carries `data-ashlar-filter-values` only while it holds values, and its popover is authored immediately after the trigger. `@mixin filter-active-state` (`theme/config/mixins/_filter.scss`) is the single source of that condition: `&:has(+ [data-ashlar-popover] [data-ashlar-filter-values])`. Defaults: `@mixin table-filter` applies `table-filter-active` (full opacity, accent icon, corner `filter-active-dot`) to `[data-ashlar-table-col-filter]`; `theme/components/_filter.scss` applies `filter-trigger-active` (corner dot, no tint) to every other `[data-ashlar-popover-for]`. A consumer applies either look to any trigger: `#x { @include filter-active-state { @include filter-trigger-active; } }`. The corner dot is meant for neutral, outline or ghost triggers; on a solid accent button it is not visible, so a consumer picks a different look there.

`[data-ashlar-table-col-filter]` is both the JS hook and a styling hook, like every `data-ashlar-*` attribute (see "Styling `data-ashlar-*` Attributes" above).

**Option rendering:** Filter options inside `[data-ashlar-popover]` render as filled accent pills via `@mixin pill` scoped to popover `> ul li label`. The checkbox input is visually hidden (clip-path pattern) but remains keyboard-focusable; `label:has(> input:checked)` delivers the accent fill; `label:has(> input:focus-visible)` delivers the focus ring.

**Sentinel auto-collapse:** When all available value checkboxes are checked, `filter` automatically collapses the selection to the reset sentinel (unchecks all values, checks All). This only fires when the list contains a reset sentinel; lists without one are unaffected.

### Deprecated (gls-era)

| Attribute / Pattern | Replacement |
|---|---|
| `data-ashlar-table-filter-active` on `<th>` | CSS state: `[data-ashlar-filter-values]` in the popover authored after the button |
| `.ashlar-filter-active` on the filter `<button>` (removed in 3.3.0) | CSS state via `@mixin filter-active-state` — no JS indicator |
| `data-ashlar-table-col-filter` as dropdown trigger | JS id hook only — pairs with `data-ashlar-popover-for` |
| `data-ashlar-table-filter-options` JSON attribute | Removed — options are authored static HTML |
| `<template data-ashlar-template="column-filter">` | Removed — markup is static |
| `.content:has([data-ashlar-table]) { overflow: visible }` in `ashlar-table.scss` | Kept with deprecation comment until gls migrates to popover pattern |
