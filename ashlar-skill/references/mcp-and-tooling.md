# MCP Server, Sync Scripts & Tooling Reference

> **Verified against:** `package.json`, `scripts/build.mjs`, `scripts/sync-schemas.mjs`, `scripts/sync-events.mjs`, `scripts/sync-css-tokens.mjs`, `scripts/generate-llms.mjs`, `scripts/check-doc-links.mjs`, and `docs-guide/_AUTHORING.md` (`v3.2.2`).

---

## 1. Using the `ln-ashlar` MCP Server

When the `ln-ashlar` MCP server is connected, treat it as the live contract oracle before writing any Ashlar markup, JS, or SCSS.

### Step 1: Version Pinning

Read `"version"` from `node_modules/@livenetworks/ashlar/package.json` (or `package.json` inside the library repo) and pass it as `version` on **every** Ashlar MCP call (available docs versions include `3.2` [latest], `3.1`, `3.0`, `next`). Use `list_versions` and `get_changes` during upgrades.

### Step 2: Mandatory Lookup Sequence

1. `get_component_router` — pick the right component ("Use for / Don't use for") before emitting HTML.
2. `get_markup({ name, version })` — fetch canonical semantic HTML. Never invent it.
3. `get_attribute({ attribute, version })` — verify owning element, type/values, default, author vs. runtime.
4. `get_events({ name, version })` / `who_handles` — verify emitted/listened events, cancelability, `detail` shape.
5. `get_api({ name, version })` — verify programmatic JS API methods and signatures (`core`, `router`, etc.).
6. `get_doctrine({ topic?, version })` / `search_docs` / `list_components` — check architecture, tokens, mixins, and CSS docs.
7. `get_component({ name, version })` — fetch full raw component doc when deep detail is needed.

### Step 3: Generators (Prefer Unprefixed Names)

The server exposes scaffolding generators (`generate_modal`, `generate_table`, `generate_list`, `generate_form`, `generate_dropdown`, `generate_accordion`, `generate_tabs`, `generate_search`, `generate_sort`, `generate_upload`, `generate_dictionary`, `generate_data_coordinator`, `generate_crud_module`, `generate_page`). Legacy `generate_ln_*` aliases exist for compatibility; prefer the unprefixed names and verify generated attributes against the active version.

### Step 4: Asynchronous Architecture & Code Reviews

> **Hard rule:** Always pass `async: true` to `review_plan` and `review_code`. Synchronous calls take >60–90 seconds and hit HTTP timeouts. Retrieve results by polling `get_review_result({ job_id })`.

---

## 2. Build & Sync Pipeline (`ln-ashlar` Repository)

| Script | Command | What It Does |
| --- | --- | --- |
| **Full build** | `npm run build` | Runs `build:dist` + `build:dev-css` + `build:demos`. |
| **Dist build** | `npm run build:dist` | Runs all 5 sync/generate scripts, builds `dist/ashlar.{js,iife.js}`, `dist/ashlar-dev.{js,iife.js}`, `dist/ashlar-theme.iife.js`, all CSS bundles (`core`, `theme`, `landing`, `ashlar`, `relaxed`, `dev`), 60 standalone component IIFEs, and `dist/ashlar-tailwind.css`. |
| **Watch mode** | `npm run dev` | Runs `scripts/build.mjs --watch`. Deliberately **skips** `sync:schemas` so half-typed attributes are never written. |
| **Tailwind v4** | `npm run build:tailwind` | Compiles `theme/tailwind/` into `dist/ashlar-tailwind.css` (+ demo copies). |
| **Attribute schemas** | `npm run sync:schemas` (`:check`) | Scans `components/*/src/**/*.{js,scss}` (skips compiled bundles). Non-destructively updates `$comment`, `component`, `generator`, and per-attribute `direction`, `sources`, `type`, `values`, `fallback`, `min`, `max`, `description` across `components/<name>/<name>.schema.json`, `docs-mcp/schemas/ashlar-attributes-schema.json`, `ashlar.html-data.json`, and `web-types.json`. Preserves hand-authored keys. |
| **Event catalogs** | `npm run sync:events` (`:check`, `:strict`) | Extracts static `ashlar-*:*` events, enforces `scanDynamicGuard` (`DYNAMIC_ALLOWLIST` / `COLONLESS_ALLOWLIST`), reconciles against `docs-mcp/components/*.md` `### Events API` tables, writes `ashlar-events-by-component.json` and `ashlar-events-index.json`. |
| **CSS token tables** | `npm run sync:css-tokens` (`:check`) | Extracts tokens from `theme/config/_tokens.scss`, `_palette.scss`, `_theme.scss` into `<!-- sync:css-tokens:start/end -->` fences inside `docs-mcp/css/tokens.md` and `theming.md`. |
| **`llms.txt` bundle** | `npm run generate:llms` (`:check`) | Regenerates `llms.txt` and `llms-full.txt` from `docs-mcp/`, `DOCTRINE.md`, and `CLAUDE.md`. |
| **Doc link check** | `npm run check:doc-links` | Verifies every relative markdown link across repo docs and **forbids `file://` URLs**. |
| **Human docs status** | `npm run docs:status` / `docs:dev` / `docs:build` | Tracks per-component git SHA stamps in `docs-guide/_state.json` and builds `docs.ashlar.software`. |

---

## 3. Repository Documentation Corpora (Do Not Mix)

Ashlar maintains **two separate documentation corpora** with distinct rules:

| Corpus | Audience | Structure & Rules |
| --- | --- | --- |
| **`docs-mcp/`** | AI agents & MCP server | 7 mandatory section headings (`## 1. Core Behavior & Responsibility` … `## 7. Related Components & Coordinators`), concise 2–3 sentence executive mental-model blockquote directly below `# Title`, relative links only, `### Events API` table parsed by `sync:events`. |
| **`docs-guide/`** | Human developers (`docs.ashlar.software`) | Flat `docs-guide/components/<name>.md` + `docs-guide/tutorial/01..06-*.md`. Follow `docs-guide/_AUTHORING.md`, `category`/`order` bands, plain-language-first framing, and stamp via `node scripts/docs/status.mjs --stamp <name>`. **Never edit `docs-mcp/` during a `docs-guide/` task.** |

### Schema Widening Note

Per-component `components/<name>/<name>.schema.json` keeps strict component-scoped types (e.g., `data-ashlar-value` is `float` on `number` and `string` on `date`), while global IDE catalogs (`ashlar.html-data.json`, `web-types.json`) intentionally widen shared attribute names (`string`). Do not "fix" that widening by hand.
