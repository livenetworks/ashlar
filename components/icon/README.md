# icon

> Applied to standard SVG references (`<svg class="ashlar-icon"><use href="#ashlar-icon-home"></use></svg>`). It monitors the DOM via `MutationObserver` for `<use>` tags, dynamically fetches missing SVG paths from a CDN or custom asset endpoint, caches them in `localStorage` under the `ashlar_icon:` prefix, and injects them into a single hidden `#ashlar-icon-sprite` symbol sheet at the start of `<body>`. It executes zero JS rendering after hydration, leaving styling and color inheritance entirely to CSS `currentColor`.

A zero-dependency, local-first **On-Demand SVG Sprite Generator** that dynamically monitors, fetches, and compiles SVG icons at runtime.

Instead of bundling thousands of heavy vector paths or requiring complex manual build steps, it intercepts standard DOM `<use>` tags, fetches vector definitions from a remote CDN, caches them in `localStorage`, and injects them into a single unified hidden SVG sprite sheet.

---

## 🧭 Philosophy & Architecture

1. **Declarative On-Demand Rendering:** Icons are declared directly in HTML. The component monitors the DOM via `MutationObserver` for `<use>` references with `#ashlar-icon-` and `#ashlar-icon-custom-` prefixes. It only fetches and compiles icons that are actively present on the page.
2. **Dual-Prefix Routing:**
   - **`#ashlar-icon-{name}`**: Automatically routes to the [Tabler Icons](https://tabler.io/icons) library fetched from a public CDN. No configuration required.
   - **`#ashlar-icon-custom-{name}`**: Routes to a custom corporate CDN defined via global window settings.
3. **Local Caching Layer:** Fetched SVG path structures are instantly cached in `localStorage` under `ashlar_icon:{id}`. Subsequent visits render icons instantly with zero network roundtrips.

---

## 📦 Minimal Blueprint

### Native Tabler Icon
```html
<svg class="ashlar-icon" aria-hidden="true">
  <use href="#ashlar-icon-home"></use>
</svg>
```

### Custom Asset Icon
Define your custom CDN endpoint before importing the library:
```html
<script>
  window.Ashlar.iconCustomCdn = "https://cdn.mycompany.com/assets/icons";
</script>
<script src="dist/ashlar.iife.js" defer></script>

<!-- Renders icon from your custom CDN -->
<svg class="ashlar-icon" aria-hidden="true">
  <use href="#ashlar-icon-custom-corporate-logo"></use>
</svg>
```

---

## 🛠️ Declarative API Contract

### CSS Utility Classes

Configure icon sizes and alignments using standard CSS classes:

| Class | Size | Description |
| :--- | :--- | :--- |
| `ashlar-icon` | `1.25rem` | Base styles, sets `fill: none`, `stroke: currentColor`, inherits color. |
| `ashlar-icon--sm` | `1rem` | Small icon, designed for inline text badges or buttons. |
| `ashlar-icon--lg` | `1.5rem` | Large icon, designed for toolbar buttons. |
| `ashlar-icon--xl` | `4rem` | Extra-large icon, designed for empty state illustrations. |
| `ashlar-chevron` | — | Automatically rotates `90deg` when an ancestor `.is-active` class is toggled. |

### Global Configuration (`window`)

Configure these properties before script initialization:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `window.Ashlar.iconCdn` | `https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline` | Base CDN URL for Tabler Icons. |
| `window.Ashlar.iconCustomCdn` | `null` | Base CDN URL for custom `#ashlar-icon-custom-` prefixed SVG resources. |

---

## ⚡ Dynamic Interaction Flow

### Automated Mutation Observability
The loader observes the DOM continuously. When new content is injected (e.g. by `ajax` or `ashlar-data-store`), any new icon `<use>` tag is intercepted, resolved, and rendered.

### Dynamic Attribute Swaps
Modifying the `href` attribute of a `<use>` element dynamically via JavaScript triggers automatic resolution of the new target icon:
```javascript
const useElement = document.querySelector('use');
// Dynamically fetches and switches the icon to a checkmark
useElement.setAttribute('href', '#ashlar-icon-check');
```

---

## ⚠️ Common Pitfalls

- **Forgetting `ashlar-icon` Class:** Standard SVGs default to `100%` width/height. Failing to include the `ashlar-icon` class will cause the icon to blow up to full viewport size.
- **Incorrect Prefix Configuration:** Forgetting to define `window.Ashlar.iconCustomCdn` when using `#ashlar-icon-custom-` makes the loader skip the icon, which stays blank. In dev mode it logs a warning.
- **Omitting `aria-hidden="true"`:** Screen readers attempt to read SVG nodes. Always decorate decorative icons with `aria-hidden="true"`, or include an `aria-label` on their parent button.

---

## 🔧 Internals

Source: `components/icon/src/icon.js`. Routing is purely prefix-based — no config lists, no runtime mapping. Symbol IDs in the generated sprite mirror the full `href` value minus `#` (e.g. `#ashlar-icon-custom-file-pdf` → `<symbol id="ashlar-icon-custom-file-pdf">`).

### Scan

`_scan(root)` runs once on init against `document`, and again from the `onInit` hook that icon registers with the shared core lifecycle observer (`observeLifecycle`, query `use[href^="#ashlar-icon-"]`) for every matching `<use>` that enters the DOM, whether it is the added node itself or a descendant of an added subtree. `_scan` matches `use[href^="#ashlar-icon-"], use[href^="#ashlar-icon-custom-"]`; the root node itself is also checked via `matches()` to cover a single added `<use>`. Each match calls `_load(href)`.

### Dedup + caching

Two in-memory `Set`s (`loaded`, `pending`), keyed by full `href`, prevent duplicate fetches within a page load — `_load` bails immediately if either contains the href. Beyond that, fetched SVG content persists in `localStorage` under `ashlar_icon:{id}` (plus an `ashlar_icon:v` version key); `_load` checks the cache before `fetch()`, and a cache hit injects the symbol synchronously with zero network round-trip. Bumping the internal `CACHE_VERSION` clears all `ashlar_icon:*` keys on next load, forcing a re-fetch. All `localStorage` access is wrapped in `try/catch` for private-browsing/storage-full environments.

### Fetch + symbol injection

On a cache miss: resolve the CDN URL (`#ashlar-icon-custom-` → `window.Ashlar.iconCustomCdn`, `#ashlar-icon-` → `window.Ashlar.iconCdn`; without a custom CDN, `_load` skips a `#ashlar-icon-custom-` icon and logs a warning in dev mode), `fetch()`, then parse the raw SVG string — extract `viewBox` (fallback `'0 0 24 24'`), the inner content between the `<svg>` tags, and root presentation attributes (`fill`, `stroke`, `stroke-width`, `stroke-linecap`, `stroke-linejoin`). A `<symbol>` is built from these and appended to the sprite's `<defs>`; the raw SVG is also written back to `localStorage`. Errors delete the `pending` entry silently — the icon stays blank, no retry.

### Sprite element

Created lazily on first icon load, inserted as `document.body`'s first child: `<svg id="ashlar-icon-sprite" hidden aria-hidden="true"><defs>...</defs></svg>`.

### Lifecycle observer

Registered through core `observeLifecycle` with `query: 'use[href^="#ashlar-icon-"]'` (the prefix also covers `#ashlar-icon-custom-`); `onInit` calls `_scan(node)`. Covers modals, dynamic lists, `innerHTML` renders, ajax swaps, and components that inject icons such as `date`'s calendar button. A second hook, `observeAttributes(['href'])`, loads the icon when a live `<use>`'s `href` is swapped.

### Color inheritance

Tabler SVGs use `stroke="currentColor"`, so rendered icons inherit the nearest ancestor's CSS `color`. The custom multi-color icons (`ashlar-icon-custom-file-pdf`, `ashlar-icon-custom-file-doc`, `ashlar-icon-custom-file-epub`) embed explicit stroke colors in their source and intentionally do not follow `currentColor`.

### Checkbox exception

`<input type="checkbox">` is a replaced element and cannot contain children, so its checkmark cannot use the sprite — it's a `background-image` data URI in `_form.scss`, the only remaining data URI in the codebase.

### Cross-component icon injection

Several components inject `<use>` elements dynamically rather than authoring them in HTML: `toast` (`#ashlar-icon-x` dismiss button), `upload` (`#ashlar-icon-custom-file[-pdf|-doc|-epub]` per item, `#ashlar-icon-x` remove button), `confirm` (swaps an existing `<use href>` to `#ashlar-icon-check` during confirm, restores on reset). All route through the same scan/fetch pipeline — no special-casing needed since detection is attribute-based, not author-time. `sort` is the opposite case: its three trigger icons are statically authored in HTML (see `components/sort/README.md`), never injected.

### Offline behavior

Uncached icons fail silently (`.catch()`) if the page loads offline — the icon stays blank. For offline-first deployments, self-host the SVG set and point `window.Ashlar.iconCdn` at a local server before the library initializes; `vite.config.js` copies `components/icon/icons/*.svg` → `dist/icons/` at build for this purpose.

### Security & Trust Boundary

`icon` dynamically fetches SVG markup from CDNs and injects it via `innerHTML` into `<symbol>` definitions without client-side sanitization. For threat modeling, `localStorage` persistence implications, strict CSP directives (`connect-src`), and self-hosting / offline SVG sprite guidance, see the [Dynamic SVG Icon Trust Boundary](../../docs/architecture/security.md#7-dynamic-svg-icon-trust-boundary-ashlar-icon) documentation in `docs/architecture/security.md`.

