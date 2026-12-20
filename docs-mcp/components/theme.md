---
name: theme
classification: service
status: stable
domain: frontend
summary: Synchronous pre-paint theme bootstrapper that restores validated mode, skin, brand palette, and density attributes from localStorage onto document.documentElement to prevent FOUC.
source: components/theme/src/theme.js
tags: [theme, dark-mode, color-scheme, localstorage, fouc, bootstrap, service]
---

# 🟢 theme

> Loaded via a classic synchronous `<script>` in `<head>` (or configured on `<html>`) to restore theme attributes onto `document.documentElement`.
> On evaluation before first paint, it reads `localStorage` keys, validates values against an explicit allowlist, and writes safe `data-*` attributes synchronously to prevent Flash of Unstyled Content (FOUC).
> `document.documentElement` attributes are the Single Source of Truth driving CSS directly — zero state mirrors, zero observers, and zero runtime theme manager.

---

## 1. Core Behavior & Responsibility

`theme` is a standalone, zero-core-dependency pre-paint bootstrapper implemented in [theme.js](../../components/theme/src/theme.js) and [theme-model.js](../../components/theme/src/theme-model.js). Its canonical distribution file is `dist/ashlar-theme.iife.js` (package export `@livenetworks/ashlar/theme-init.js`; `components/theme/theme.js` is the standalone per-component build mirror). Evaluated synchronously in `<head>`, it restores persisted user appearance preferences onto `document.documentElement` before the browser renders its first frame.

Key responsibilities:
- **Zero-Config Default Axes:** Maps `ashlar-mode`, `ashlar-skin`, `ashlar-theme`, and `ashlar-density` from `localStorage` onto `data-ashlar-mode`, `data-ashlar-skin`, `data-ashlar-theme`, and `data-ashlar-density`.
- **Custom Prefix & JSON Override:** Reads `data-ashlar-theme-prefix` or `data-ashlar-theme-config` from `document.currentScript` first, falling back to `document.documentElement`.
- **Allowlist & Attribute Safety:** Restricts attribute targets to `/^data-[a-z0-9-]+$/i` and values to non-empty allowlisted strings, isolating per-key `localStorage` exceptions.

---

## 2. Minimal HTML Markup & Usage Variants

### Zero-Config Default

```html
<head>
	<script src="/dist/ashlar-theme.iife.js"></script>
	<link rel="stylesheet" href="/dist/ashlar.css">
</head>
```

### Custom Prefix

```html
<head>
	<script src="/dist/ashlar-theme.iife.js" data-ashlar-theme-prefix="my-app"></script>
	<link rel="stylesheet" href="/dist/ashlar.css">
</head>
```

### Custom JSON Config

```html
<head>
	<script src="/dist/ashlar-theme.iife.js" data-ashlar-theme-config='[{"key":"ashlar-demo-mode","attr":"data-ashlar-mode","valid":["light","dark"]},{"key":"ashlar-demo-skin","attr":"data-ashlar-skin","valid":["glass","outline","hairline","enterprise-edge"]},{"key":"ashlar-demo-theme","attr":"data-ashlar-theme","valid":["ocean","sunset","midnight","glass"]},{"key":"ashlar-demo-density","attr":"data-ashlar-density","valid":["compact","comfortable","spacious"]}]'></script>
	<link rel="stylesheet" href="/dist/ashlar.css">
</head>
```

### Pairing with a Light / Dark / System Switcher

```html
<ul aria-label="Color mode">
	<li><button type="button" data-mode-pick="light">Light</button></li>
	<li><button type="button" data-mode-pick="dark">Dark</button></li>
	<li><button type="button" data-mode-pick="system">System</button></li>
</ul>

<script>
(function () {
	const KEY = 'ashlar-mode';
	const root = document.documentElement;

	document.addEventListener('click', function (e) {
		const btn = e.target.closest && e.target.closest('[data-mode-pick]');
		if (!btn) return;
		const mode = btn.getAttribute('data-mode-pick');
		if (mode === 'light' || mode === 'dark') {
			root.setAttribute('data-ashlar-mode', mode);
			try { localStorage.setItem(KEY, mode); } catch (err) { /* ignore */ }
		} else if (mode === 'system') {
			root.removeAttribute('data-ashlar-mode');
			try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
		}
	});
})();
</script>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-theme-config` | `<script>` or `<html>` | `JSON` array of `{ key, attr, valid }` | Default 4 axes | Custom storage-to-attribute bootstrap rules. Invalid JSON or non-arrays fall back to defaults. Duplicate `key` or `attr` entries resolve deterministically via first-valid-wins without overwriting earlier entries (invalid entries do not claim a key or attribute). |
| `data-ashlar-theme-prefix` | `<script>` or `<html>` | `String` | `"ashlar"` | Storage key prefix for default axes (`{prefix}-mode`, `{prefix}-skin`, `{prefix}-theme`, `{prefix}-density`). |
| `data-ashlar-mode` | `<html>` / scoped island | `"light"` \| `"dark"` | Absent (system) | Color scheme polarity on root or scoped island. |
| `data-ashlar-skin` | `<html>` / scoped island | `"glass"` \| `"outline"` \| `"hairline"` \| `"enterprise-edge"` | Absent (base) | Structural skin preset on root or scoped island. |
| `data-ashlar-theme` | `<html>` / scoped island | `"ocean"` \| `"sunset"` \| `"midnight"` \| `"glass"` \| `"aurora"` \| `"violet"` \| `"cyber"` \| `"navy"` | Absent (default) | Brand palette preset on root or scoped island. |
| `data-ashlar-density` | `<html>` / scoped element | `"compact"` \| `"comfortable"` \| `"spacious"` | Absent (default) | Spatial and typographic density tier on root or scoped element. |

### Default Storage Key Mapping (`DEFAULT_THEME_AXES`)

| `localStorage` Key (with default `"ashlar"` prefix) | Target Attribute on `<html>` | Allowed Values (`valid`) | When Key Is Absent |
|---|---|---|---|
| `ashlar-mode` | `data-ashlar-mode` | `light`, `dark` | Attribute omitted; CSS follows OS `prefers-color-scheme` |
| `ashlar-skin` | `data-ashlar-skin` | `glass`, `outline`, `hairline`, `enterprise-edge` | Attribute omitted; base structural skin applies |
| `ashlar-theme` | `data-ashlar-theme` | `ocean`, `sunset`, `midnight`, `glass`, `aurora`, `violet`, `cyber`, `navy` | Attribute omitted; default brand tokens apply |
| `ashlar-density` | `data-ashlar-density` | `compact`, `comfortable`, `spacious` | Attribute omitted; `comfortable` density applies |

**Programmatic API:** `window.Ashlar.ashlarTheme.apply(customConfig, customPrefix)` re-reads storage and applies matching attributes to `document.documentElement`. Calling `apply()`, `apply(undefined)`, or `apply('')` re-reads DOM config from the captured `<script>` element (or `<html>`), while passing a non-empty config array, JSON string, or prefix overrides DOM config on demand. `apply()` is additive (it writes matched attributes without stripping server-rendered attributes when storage is empty), and a valid JSON array with zero accepted entries (`[]`) performs a deliberate no-op (unlike malformed JSON, which falls back to defaults).

### Events API

theme emits and listens to no custom ashlar-* events.

---

## 4. CSS Styling & Behavioral Concept

Setting `data-ashlar-mode`, `data-ashlar-skin`, `data-ashlar-theme`, and `data-ashlar-density` on `<html>` activates Ashlar's CSS vocabulary token rebinds (`--bg-*`, `--fg-*`, `--color-accent`, `--radius-*`, `--space-*`) synchronously before first paint. Colour comes from `data-ashlar-mode` and `data-ashlar-theme`; `data-ashlar-skin` rebinds structure only (radius, shadows, geometry, motion) and never changes the colour scheme — see the [Skin Color Independence Invariant](../css/theming.md#skin-color-independence-invariant).

When a storage key is absent, the corresponding attribute is left off `document.documentElement`, so `@media (prefers-color-scheme: dark)` represents "auto / system `prefers-color-scheme`" without needing a stored value.

---

## 5. Accessibility (ARIA) & Common Pitfalls

- **Load Synchronously in `<head>`:** Place `<script src="...">` before `<link rel="stylesheet">` with **no** `defer`, `async`, or `type="module"` attributes; deferred or module scripts run too late and cause FOUC.
- **CSP-Friendly Trade-off:** Using an external synchronous script trades one tiny ~2.3 KB cacheable request for strict CSP compliance (`script-src 'self'` without `'unsafe-inline'` or per-shell hashes) and zero duplicated inline snippets. Teams with strict zero-request `<head>` budgets can inline `dist/ashlar-theme.iife.js` directly in `<head>`.
- **Multi-App Origins:** Default keys (`ashlar-*`) are origin-wide; pass `data-ashlar-theme-prefix="<app>"` when serving multiple apps on the same origin.
- **Keep Switchers Aligned:** Any UI control writing theme preferences to `localStorage` must match the configured storage keys and allowed values (`valid` array).
- **Development Rebuild Mirroring:** Both `npm run build` and `npm run dev` (`--watch`) mirror `components/theme/theme.js` to `dist/ashlar-theme.iife.js` and `demo/dist/ashlar-theme.iife.js` on bundle close.

---

## 6. Sequence & Lifecycle Flow

```mermaid
sequenceDiagram
	participant Parser as HTML Parser (&lt;head&gt;)
	participant Script as theme.js
	participant Storage as localStorage
	participant Root as document.documentElement

	Parser->>Script: Execute classic script synchronously
	Script->>Script: Read config/prefix from currentScript or html
	Script->>Storage: getItem(entry.key) for each axis
	Storage-->>Script: Stored value (or null / error)
	Script->>Root: setAttribute(entry.attr, value) if allowlisted
	Parser->>Root: Paint first frame with active tokens
```

---

## 7. Related Components & Coordinators

- [persist](./persist.md) — Declarative `localStorage` persistence for component state attributes after DOM initialization.
- [theming](../css/theming.md) — CSS polarity, palettes, skins, and scoped theme islands.
- [density](../css/density.md) — Spatial and typographic density tiers.
