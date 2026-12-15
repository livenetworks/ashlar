# Phase 8 — P1.5 AI Discoverability & Contract Consistency

**Goal:** Ensure AI coding agents find the right Ashlar documentation, attribute schemas, core exports, and styling contracts without full-repo scans, guesswork, or drifted files. Zero runtime JS behavior changes; zero TypeScript declarations.

## 1. Verified context

- `npm run generate:llms:check` already fails (`llms-full.txt` out of date) and is not wired into `npm test` or `npm run build:dist`.
- `scripts/generate-llms.mjs` uses hardcoded lists, omitting 8 component docs (`autoresize`, `count`, `fill`, `marquee`, `repeater`, `reveal`, `scrollspy`, `typewriter`), 23/30 CSS docs, `getting-started`, `workspace-shell`, and `presentation` from `llms.txt`, and hardcodes non-existent SCSS mixins (`@include button`, `@include grid($cols, $gap)`, `@include row($gap, $align)`, `@include bp`, `typography(title-lg)`).
- Two attribute schema stores exist: `scripts/sync-schemas.mjs` generates 60 `components/*/*.schema.json` + IDE metadata (`ashlar.html-data.json`, `web-types.json`) + `VALID_ATTRIBUTES`, while `docs-mcp/schemas/ashlar-attributes-schema.json` (served by MCP `get_ln_schema`) is a stale manual file covering 48 components (missing 13 components, missing Phase 5 `data-ashlar-data-store-db`, wrong `toggle` enum `"closed"`, and 7 phantom/reserved attributes).
- `components/core/index.js` exports 121 named symbols; 42 are absent from `docs-mcp/components/core.md`, which also retains stale pre-Phase-4 wording (`"watches everything"`).
- `docs-mcp/component-router.md` omits 14 components from `docs-mcp/components/` and uses a stale `New LnX()` reference.
- Entry docs: `.cursorrules` links to broken `js/core/README.md`; `CLAUDE.md` still cites `components/ln-*/ln-*.schema.json` and `.claude/skills/`; neither `README.md`, `CLAUDE.md`, `DOCTRINE.md`, nor `package.json` `files` links/exposes `llms.txt`; `scripts/check-doc-links.mjs` skips `llms.txt` and `.cursorrules`.

## 2. Authoritative source hierarchy

| Domain | Authoritative source |
|---|---|
| Runtime behavior | `components/<name>/src/*.js`, `components/core/*.js` |
| Attribute contracts (`data-ashlar-*`) | `ATTRIBUTES` / JS source → `components/<name>/<name>.schema.json` + `docs-mcp/schemas/ashlar-attributes-schema.json` |
| Custom events (`ashlar-*`) | JS source → `docs-mcp/schemas/ashlar-events-index.json` + `ashlar-events-by-component.json` |
| Core JS public exports | `components/core/index.js` + `docs-mcp/components/core.md` |
| Component usage & canonical HTML | `docs-mcp/component-router.md` + `docs-mcp/components/<name>.md` |
| Styling tokens & mixins | `theme/config/_tokens.scss`, `theme/config/mixins/_*.scss`, `docs-mcp/css/*.md` |
| AI discovery entry & package surface | `llms.txt`, `CLAUDE.md`, `package.json` |

## 3. Steps

1. **Single attribute schema pipeline (`scripts/sync-schemas.mjs`)**: Generate/sync `docs-mcp/schemas/ashlar-attributes-schema.json` from scanned component schemas (preserving curated `element`/`read_by`/`consumed_by`/`role` metadata and `autoresize`, pruning phantom attributes, syncing types/enums/descriptions, adding missing components + `theme` CSS attributes) and enforce parity in `tests/schemas.test.js` + `sync:schemas:check`.
2. **Dynamic `llms.txt` & accurate `llms-full.txt` (`scripts/generate-llms.mjs`)**: Auto-discover all `docs-mcp/` files (0 omitted components/CSS/guides/patterns/doctrine), embed the authoritative-source hierarchy in `llms.txt`, replace invented SCSS mixin signatures in `llms-full.txt` with verified `theme/config/mixins/` contracts, add `"llms.txt"` to `package.json` `"files"`, and wire `generate:llms` into `build:dist` and `generate:llms:check` into `npm test`.
3. **Sync `docs-mcp/` contracts**: Document all 121 `components/core/index.js` exports in `docs-mcp/components/core.md`, remove stale pre-Phase-4 `"watches everything"` wording in `core.md` and `helpers.md`, and align `docs-mcp/component-router.md` with the live component catalog (`New AshlarX()`, missing router rows).
4. **Clean AI entry points & link check**: Fix broken/stale links in `.cursorrules`, `CLAUDE.md`, `DOCTRINE.md`, and `README.md` (linking `llms.txt`), and include `llms.txt` and `.cursorrules` in `scripts/check-doc-links.mjs`.
5. **Validate & report**: Run `npm test` (with `sync:schemas:check`, `generate:llms:check`, `check:doc-links`, `tests/schemas.test.js`), verify targeted retrieval queries against `llms.txt`, `ashlar-attributes-schema.json`, `ashlar-events-index.json`, and `core.md`, and document results + out-of-repo MCP server recommendations in [REPORT.md](./REPORT.md#phase-8).

## 4. Out of scope

- TypeScript `.d.ts` declarations (dropped as unnecessary for this JS/AI-oriented repository).
- Modifying external MCP server code (out of repo per `docs-mcp/_handoff-contract-pass.md` — record verified server UX recommendations in `REPORT.md`).
- Creating a parallel documentation format or synthetic token-benchmarking harness.

## 5. Done criteria

- [x] `scripts/sync-schemas.mjs` keeps `docs-mcp/schemas/ashlar-attributes-schema.json` synchronized with `components/*/*.schema.json` and `VALID_ATTRIBUTES` (`tests/schemas.test.js` verifies 0 missing components/attributes).
- [x] `npm run generate:llms:check` passes and is wired into `npm test` (`llms.txt` covers 100% of `docs-mcp/`).
- [x] `docs-mcp/components/core.md` covers all `components/core/index.js` exports; `docs-mcp/component-router.md` and AI entry docs (`CLAUDE.md`, `.cursorrules`, `README.md`) have 0 broken links or stale `ln-` path claims.
- [x] `npm test` passes after final edits; `REPORT.md` "Phase 8" and `00-index.md` updated.
