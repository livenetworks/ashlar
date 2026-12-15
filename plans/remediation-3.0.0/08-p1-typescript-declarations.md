# Phase 8 — P1.5 TypeScript declarations

**Goal:** accurate `.d.ts` for the **documented, stable** public API. No TypeScript rewrite. Developer-experience only.

May be split into two chats: 8a (core + global + package wiring), 8b (events + component instances).

## 1. Verified context

- No `.d.ts` outside `node_modules`; no `types` field / `types` export condition in `package.json`.
- Exports: `"."` → `./dist/ashlar.js`, `"./components/*"` → raw source, plus CSS entries.
- `typescript ^7` is a devDependency (`lint:server` uses `tsc --noEmit` for the server). Check whether TS 7 (native compiler) supports `allowJs` + `declaration` + `emitDeclarationOnly` for JS input; if not, hand-write declarations.
- Sources of truth that already exist and must be reused, not duplicated:
  - `components/core/index.js` export list + JSDoc in `components/core/*.js`.
  - Component attribute contracts → `.schema.json` files (`npm run sync:schemas`).
  - Event catalog produced by `npm run sync:events` (find its output file; it lists event names and detail shapes).

## 2. Scope

| Area | Include | Exclude |
|---|---|---|
| Core | functions exported from `components/core/index.js` that are documented in `components/core/README.md` / docs-mcp | underscore-prefixed and undocumented helpers |
| Global | `window.Ashlar` members that are documented (`uuid`, `createBatcher`, …) | `_attrRegistry`, `_bootQueue`, other `_` internals |
| Events | `ashlar-*` event names → `CustomEvent<Detail>` via `HTMLElementEventMap` / `DocumentEventMap` augmentation | undocumented detail fields |
| Components | public instance properties/methods documented in each README (e.g. `el.ashlarEditor.getHTML()/setHTML()`) | private `_` members |

## 3. Steps

1. **API inventory**: table of every candidate symbol with "documented? stable?" → only yes/yes goes in.
2. **Generation strategy** (choose and justify in REPORT):
   - preferred: generate core declarations from JSDoc (`tsc --allowJs --declaration --emitDeclarationOnly`) into `types/`, then hand-curate an `index.d.ts` that re-exports only the public subset;
   - events: a small script (reuse the `sync:events` output) that emits `types/events.d.ts`; add `--check` mode like the other `sync:*` scripts so drift fails `npm test`.
3. **Package wiring**: `"types": "./types/index.d.ts"` and `"types"` condition in `exports["."]` (first key). Add `types/` to `files` if `package.json` uses a `files` whitelist.
4. **Type test**: `types/test/usage.ts` exercising the public API (imports, event listener typing, instance methods) checked with `tsc --noEmit -p types/tsconfig.json`; wire into `npm test` (e.g. `check:types`).
5. **Drift guard**: a node test that compares `components/core/index.js` export names with the declared names (allow-list for intentionally undeclared internals).

## 4. Done criteria

- [ ] Inventory table + strategy in REPORT.md "Phase 8".
- [ ] `types/` committed (by the user); `package.json` wired; `check:types` passes; drift guard passes.
- [ ] No runtime JS changed (except JSDoc fixes found while generating — list them).
- [ ] Short "TypeScript" section in the root `README.md` (how to consume types; what is not covered).
