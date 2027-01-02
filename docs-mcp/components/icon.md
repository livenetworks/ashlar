---
name: icon
classification: service
status: stable
domain: frontend
summary: An on-demand SVG sprite loader and localStorage caching service.
source: components/icon/src/icon.js
tags: [icons, svg, sprite, cache]
---

# 🎨 icon

> **Classification:** ⚛️ Service (Layer 3 - SVG Sprite Loader Service)  
> Applied to standard SVG references (`<svg class="ashlar-icon"><use href="#ashlar-icon-home"></use></svg>`). It monitors the DOM via `MutationObserver` for `<use>` tags, dynamically fetches missing SVG paths from a CDN or custom asset endpoint, caches them in `localStorage` under the `ashlar_icon:` prefix, and injects them into a single hidden `#ashlar-icon-sprite` symbol sheet at the start of `<body>`. It executes zero JS rendering after hydration, leaving styling and color inheritance entirely to CSS `currentColor`.

---

## 1. Core Behavior & Responsibility

The `icon` utility is an on-demand SVG sprite manager. It loads SVG vector definitions dynamically as they are requested in the DOM, caching them locally in `localStorage` to eliminate subsequent network latency. It is defined in [icon.js](../../components/icon/src/icon.js).

*   **Declarative Detection:** Monitors the DOM for `<use href="#ashlar-icon-...">` and `<use href="#ashlar-icon-custom-...">` targets.
*   **On-Demand Fetching:** Fetches only the requested SVG assets from a CDN (or a custom company directory) dynamically.
*   **LocalStorage Caching:** Caches loaded SVG paths locally under the prefix `ashlar_icon:` to guarantee instant load times on subsequent views.
*   **Central Sprite Injection:** Automatically compiles and appends a hidden SVG sprite wrapper (`#ashlar-icon-sprite`) at the start of the `<body>`, transforming fetched SVGs into reusable `<symbol>` elements.
*   **Deduplication:** Prevents multiple parallel network requests for the same icon by tracking pending assets.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **No Event Trigger Handling:** Does not bind click events or handle UI interactions (interactivity is handled by target buttons, toggle anchors, etc.).
> - **No Hardcoded Color Styling:** Does not force icon colors; outlines use `stroke="currentColor"` to inherit text color from parent containers.
> - **No JS-Driven Element Creation:** Does not build SVG icons in JS; icons are declared natively in HTML using `<svg><use href="..."></use></svg>`.

---

## 2. Minimal HTML Markup & Usage Variants

### Variant 1: Base Tabler Icon (`#ashlar-icon-`)

Standard icon from the Tabler Icons library. Inherits its stroke color from the parent text element.

```html
<svg class="ashlar-icon" aria-hidden="true">
  <use href="#ashlar-icon-home"></use>
</svg>
```

### Variant 2: Custom / Branded Icon (`#ashlar-icon-custom-`)

Used for company logos or custom multi-colored SVGs loaded via a custom CDN configuration (`window.Ashlar.iconCustomCdn`).

```html
<script>
  // Set custom CDN before loading Ashlar
  window.Ashlar.iconCustomCdn = "https://cdn.mycompany.com/assets/icons";
</script>

<svg class="ashlar-icon" aria-hidden="true">
  <use href="#ashlar-icon-custom-company-logo"></use>
</svg>
```

### Variant 3: Controlled Icon Sizing

Icon scale is governed by modifier utility classes: `.ashlar-icon--sm` (1rem), `.ashlar-icon--lg` (1.5rem), `.ashlar-icon--xl` (4rem).

```html
<!-- Large icon -->
<svg class="ashlar-icon ashlar-icon--lg" aria-hidden="true">
  <use href="#ashlar-icon-settings"></use>
</svg>
```

---

## 3. Declarative API Contract (Attributes & Events)

### HTML & SVG Attributes

| Attribute | Element | Value Format | Description |
|---|---|---|---|
| `href` | `<use>` | `#ashlar-icon-{name}` \| `#ashlar-icon-custom-{name}` | Prefix determines source: `#ashlar-icon-` points to Tabler CDN, `#ashlar-icon-custom-` points to custom company directory. |
| `class` | `<svg>` | `ashlar-icon`, `ashlar-icon--sm`, `ashlar-icon--lg`, `ashlar-icon--xl`, `ashlar-chevron` | Utility sizing and rotation classes. `ashlar-icon` sets default size to `1.25rem`. |
| `aria-hidden` | `<svg>` | `"true"` | Hides decorative icons from screen readers. |

### Global Window Configuration

These properties must be declared in the global scope (`window`) *before* the script is executed:

| Config Parameter | Default Value | Description |
|---|---|---|
| `window.Ashlar.iconCdn` | `'https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline'` | Base URL for Tabler outline SVG icons. |
| `window.Ashlar.iconCustomCdn` | `""` | Base URL for custom `#ashlar-icon-custom-` brand assets. Custom CDN is disabled if left empty. |

---

## 4. CSS Styling & Behavioral Concept

Styles are managed through the SCSS layout file `theme/config/_icons.scss`.

### Core SCSS Layout

```scss
svg.ashlar-icon {
  display: inline-block;
  --icon-size: 1.25rem; // Default size
  width: var(--icon-size);
  height: var(--icon-size);
  flex-shrink: 0;
  vertical-align: middle;
}

svg.ashlar-icon.ashlar-icon--sm { --icon-size: 1rem; }
svg.ashlar-icon.ashlar-icon--lg { --icon-size: 1.5rem; }
svg.ashlar-icon.ashlar-icon--xl { --icon-size: 4rem; }

// Toggle chevron transition helper
svg.ashlar-icon.ashlar-chevron {
  transition: transform 0.2s ease;
  
  [aria-expanded="true"] & {
    transform: rotate(180deg);
  }
}
```

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Decorative Icons:** If an icon is placed next to self-descriptive text or within a descriptive button, always apply `aria-hidden="true"` to prevent screen readers from announcing redundant details.
- **Standalone Icons:** If a button or link has only an icon inside, you MUST set an `aria-label` on the parent interactive element:
  ```html
  <button type="button" aria-label="Delete item">
    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-trash"></use></svg>
  </button>
  ```

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Omiting the `ashlar-icon` class:** Browser SVG elements default to expanding to 100% width and height of their parent. Omiting the `ashlar-icon` class will cause the SVG to render in a giant, broken layout.
> 2. **Missing Custom CDN:** Attempting to render `#ashlar-icon-custom-` custom icons without configuring `window.Ashlar.iconCustomCdn` beforehand leaves an empty space in the UI: the loader skips the icon without a fetch, and logs a warning in dev mode.
> 3. **Lower-level innerHTML/createElement exception:** In order to build the hidden `#ashlar-icon-sprite` dynamically in the DOM, `icon` leverages `document.createElementNS` and parses fetched vector contents via `.innerHTML`. This is a conscious low-level framework design choice to support on-demand SVG caching, and does not warrant modification.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Dev as HTML DOM / Coordinator
    participant Obs as MutationObserver / DOM Scan
    participant JS as icon Engine
    participant Cache as localStorage (ashlar_icon:*)
    participant CDN as CDN Server
    participant Sprite as Hidden Sprite (#ashlar-icon-sprite)

    Dev->>Obs: Injected <svg><use href="#ashlar-icon-home"></use></svg>
    Obs->>JS: Detects <use> containing #ashlar-icon- or #ashlar-icon-custom- prefix
    JS->>JS: Check in loaded/pending lists
    alt Already loaded or in progress
        JS-->>Dev: No-op (Request Deduplication)
    else First-time load
        JS->>Cache: Read key "ashlar_icon:ashlar-icon-home"
        alt Exists in cache
            Cache-->>JS: Return SVG markup string
            JS->>Sprite: Inject <symbol id="ashlar-icon-home">
        else Cache miss
            JS->>CDN: fetch(BASE_CDN + '/home.svg')
            CDN-->>JS: Resolve SVG markup string
            JS->>Sprite: Inject <symbol id="ashlar-icon-home"> in <defs>
            JS->>Cache: Save raw SVG text in localStorage ("ashlar_icon:ashlar-icon-home")
        end
    end
    Sprite-->>Dev: SVG element immediately renders vector graphic
```

---

## 7. Related Components

- [`confirm`](./confirm.md) — Swaps the `href` attribute on the `<use>` node dynamically during user confirmation prompts.
- [`toggle`](./toggle.md) — Drives the rotation of the `.ashlar-chevron` class as toggle targets expand.
- [`toast`](./toast.md) — Embeds `#ashlar-icon-x` close icons dynamically inside notification templates.
- [`ashlar-table`](./table.md) — Leverages `#ashlar-icon-arrows-sort` sort icons inside dynamic table headers.
