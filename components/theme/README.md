# ashlar-theme

> Loaded via a classic synchronous `<script>` in `<head>` (or configured on `<html>`) to restore theme attributes onto `document.documentElement`.
> On evaluation before first paint, it reads `localStorage` keys, validates values against an explicit allowlist, and writes safe `data-*` attributes synchronously to prevent Flash of Unstyled Content (FOUC).
> `document.documentElement` attributes are the Single Source of Truth driving CSS directly — zero state mirrors, zero observers, zero runtime theme manager, and zero `../../core` imports.

---

## 1. Core Behavior & Responsibility

`theme` is a tiny, standalone synchronous pre-paint bootstrapper built from [theme.js](./src/theme.js) and its pure model [theme-model.js](./src/theme-model.js). Its canonical distribution artifact is `dist/ashlar-theme.iife.js` (exported as `@livenetworks/ashlar/theme-init.js`; `components/theme/theme.js` is the standalone per-component build mirror). It runs in `<head>` before stylesheets are painted so saved user preferences take effect on the very first frame.

Key responsibilities:
- **Zero-Config Default Axes:** Reads `ashlar-mode`, `ashlar-skin`, `ashlar-theme`, and `ashlar-density` from `localStorage` and writes `data-ashlar-mode`, `data-ashlar-skin`, `data-ashlar-theme`, and `data-ashlar-density` onto `document.documentElement`.
- **Custom Prefix & Declarative JSON Config:** Supports renaming storage keys via `data-ashlar-theme-prefix` or overriding the entire mapping via `data-ashlar-theme-config` on either the `<script>` tag or `<html>`.
- **Strict Allowlist & Attribute Safety:** Rejects unsafe attribute names (enforcing `/^data-[a-z0-9-]+$/i`) and unapproved stored values, silently falling back on malformed JSON or disabled `localStorage`.

---

## 2. Minimal HTML Markup & Usage Variants

### Zero-Config Default

```html
<head>
	<script src="/dist/ashlar-theme.iife.js"></script>
	<link rel="stylesheet" href="/dist/ashlar.css">
</head>
```

### Custom Prefix (`{prefix}-{axis}`)

```html
<head>
	<script src="/dist/ashlar-theme.iife.js" data-ashlar-theme-prefix="my-app"></script>
	<link rel="stylesheet" href="/dist/ashlar.css">
</head>
```

### Custom JSON Mapping

```html
<head>
	<script src="/dist/ashlar-theme.iife.js" data-ashlar-theme-config='[{"key":"ashlar-demo-mode","attr":"data-ashlar-mode","valid":["light","dark"]},{"key":"ashlar-demo-skin","attr":"data-ashlar-skin","valid":["glass","outline","hairline","enterprise-edge"]},{"key":"ashlar-demo-theme","attr":"data-ashlar-theme","valid":["ocean","sunset","midnight","glass"]},{"key":"ashlar-demo-density","attr":"data-ashlar-density","valid":["compact","comfortable","spacious"]}]'></script>
	<link rel="stylesheet" href="/dist/ashlar.css">
</head>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-theme-config` | `<script>` or `<html>` | JSON array of `{ key, attr, valid }` | Default 4 axes | Custom storage-to-attribute bootstrap rules. Falls back to defaults if malformed or non-array. Duplicate `key` or `attr` entries resolve deterministically via first-valid-wins without overwriting earlier entries (invalid entries do not claim a key or attribute). |
| `data-ashlar-theme-prefix` | `<script>` or `<html>` | `String` | `"ashlar"` | Storage key prefix for default axes (`{prefix}-mode`, `{prefix}-skin`, `{prefix}-theme`, `{prefix}-density`). |
| `data-ashlar-mode` | `<html>` (or scoped island) | `"light"` \| `"dark"` | Absent (system) | Color scheme polarity restored onto `document.documentElement`. |
| `data-ashlar-skin` | `<html>` (or scoped island) | `"glass"` \| `"outline"` \| `"hairline"` \| `"enterprise-edge"` | Absent (base) | Structural skin preset restored onto `document.documentElement`. |
| `data-ashlar-theme` | `<html>` (or scoped island) | `"ocean"` \| `"sunset"` \| `"midnight"` \| `"glass"` \| `"aurora"` \| `"violet"` \| `"cyber"` \| `"navy"` | Absent (default) | Brand palette preset restored onto `document.documentElement`. |
| `data-ashlar-density` | `<html>` (or scoped element) | `"compact"` \| `"comfortable"` \| `"spacious"` | Absent (default) | Spatial and typographic density tier restored onto `document.documentElement`. |

### Default Storage Key Mapping (`DEFAULT_THEME_AXES`)

| `localStorage` Key (default `"ashlar"` prefix) | Target Attribute on `<html>` | Allowed Values (`valid`) | When Key Is Absent |
|---|---|---|---|
| `ashlar-mode` | `data-ashlar-mode` | `light`, `dark` | Attribute omitted; CSS follows OS `prefers-color-scheme` |
| `ashlar-skin` | `data-ashlar-skin` | `glass`, `outline`, `hairline`, `enterprise-edge` | Attribute omitted; base structural skin applies |
| `ashlar-theme` | `data-ashlar-theme` | `ocean`, `sunset`, `midnight`, `glass`, `aurora`, `violet`, `cyber`, `navy` | Attribute omitted; default brand tokens apply |
| `ashlar-density` | `data-ashlar-density` | `compact`, `comfortable`, `spacious` | Attribute omitted; `comfortable` density applies |

**Programmatic API:** `window.Ashlar.ashlarTheme.apply(customConfig, customPrefix)` re-applies stored values on demand. Passing non-empty custom arguments overrides DOM config; calling `apply()`, `apply(undefined)`, or `apply('')` re-reads DOM config from the `<script>` captured at load time (or `<html>` as fallback). Note that `apply()` is additive: it sets matched attributes on `document.documentElement` and never removes server-rendered attributes when storage keys are cleared. A syntactically valid JSON array whose entries are all empty or rejected (`[]`) performs a deliberate no-op, whereas malformed JSON falls back to the default axes.

### Events API

theme emits and listens to no custom ashlar-* events.

---

## 4. CSS Styling & Behavioral Concept

Writing `data-ashlar-mode`, `data-ashlar-skin`, `data-ashlar-theme`, and `data-ashlar-density` onto `<html>` before stylesheets are parsed activates Ashlar's CSS vocabulary token rebinds (`--bg-*`, `--fg-*`, `--color-accent`, `--radius-*`, `--space-*`) immediately before first paint. Colour comes from `data-ashlar-mode` and `data-ashlar-theme`; `data-ashlar-skin` rebinds structure only (radius, shadows, geometry, motion) and never changes the colour scheme — see the [Skin Color Independence Invariant](../../docs-mcp/css/theming.md#skin-color-independence-invariant).

When a storage key is absent (for example, `ashlar-mode` is unset), no `data-ashlar-mode` attribute is written, allowing CSS `@media (prefers-color-scheme: dark)` to represent "auto / system `prefers-color-scheme`" without JavaScript intervention.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- **Classic Synchronous `<script>` Only:** Load in `<head>` **before** `<link rel="stylesheet">`. Never add `defer`, `async`, or `type="module"`, as those execute after first paint and reintroduce FOUC.
- **CSP & Single Request Trade-off:** Serving an external synchronous script trades one tiny ~2.3 KB cacheable request for strict Content Security Policy compatibility (`script-src 'self'` with no `'unsafe-inline'` or per-page script hashes) and zero inline-script duplication across pages. Applications with strict zero-blocking-request budgets may alternatively inline `dist/ashlar-theme.iife.js` directly inside `<head>`.
- **Multi-App Origins:** Default keys (`ashlar-mode`, `ashlar-skin`, `ashlar-theme`, `ashlar-density`) are shared across the origin; set `data-ashlar-theme-prefix="<app>"` when hosting multiple Ashlar applications on the same domain.
- **Switcher Key/Allowlist Alignment:** UI theme switchers that write to `localStorage` must use the exact same key names and allowed values configured in `data-ashlar-theme-prefix` or `data-ashlar-theme-config`.
- **Local Development Build:** Both `npm run build` and `npm run dev` (`--watch`) automatically mirror `components/theme/theme.js` to `dist/ashlar-theme.iife.js` and `demo/dist/ashlar-theme.iife.js` via a Rollup `closeBundle` hook.

---

## 6. Sequence & Lifecycle Flow

```mermaid
sequenceDiagram
	participant Browser as Browser Parser (&lt;head&gt;)
	participant Theme as theme.js (IIFE)
	participant Storage as localStorage
	participant Root as document.documentElement

	Browser->>Theme: Execute synchronously before stylesheet paint
	Theme->>Theme: Capture currentScript & normalize config/prefix
	Theme->>Storage: getItem(entry.key) per configured axis
	Storage-->>Theme: Stored string (or null / throws)
	Theme->>Root: setAttribute(entry.attr, value) for valid matches
	Browser->>Root: First paint with resolved CSS tokens
```

---

## 7. Related Components & Coordinators

- [persist](../../docs-mcp/components/persist.md) — Declarative runtime persistence for component state attributes (`toggle`, `tabs`, `sort`, `search`, `filter`).
- [theming](../../docs-mcp/css/theming.md) — CSS variable derivation, polarity rules, skins, and scoped theme islands.
- [density](../../docs-mcp/css/density.md) — Density tiers and spatial scale tokens.
