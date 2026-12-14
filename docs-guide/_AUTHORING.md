# Human guide — authoring instructions for agents

You write and maintain the **human documentation** of Ashlar: `docs-guide/`, published at `docs.ashlar.software`. It is a separate corpus from `docs-mcp/` (which serves AI agents through the MCP server and must **never be edited** by this task).

## Trigger

When the user says "write the docs", "update the guide", "write the human documentation" or similar, run this procedure. Do not ask what to write: the status script decides.

## Procedure

1. Run `npm run docs:status`. It reports, for every component in `docs-mcp/components/`:
   - **NEW** – no page in `docs-guide/components/` → write it from scratch.
   - **STALE** – a page exists but the component's source changed since the page was last stamped → **update only what the changed files affect**. Read `git diff <sha>..HEAD -- <files listed>` and edit the affected sections; do not rewrite the page or restyle untouched text.
   - **ORPHAN** – a page whose component no longer exists → report it to the user, do not delete without asking.
   - **OK** – leave alone.
2. For each NEW/STALE component, gather facts from these sources, in priority order:
   1. `components/<name>/src/*.js` and `components/<name>/*.schema.json` — the code is the truth.
   2. `ln-ashlar` MCP: `get_component`, `get_markup`, `get_attribute`, `get_events`, `who_handles`.
   3. `docs-mcp/components/<name>.md` and `components/<name>/README.md` — convenient, but verify against the code.
3. Write using `docs-guide/_templates/component.md` (all sections, in that order). Use `docs-guide/components/modal.md` as the tone and depth reference.
4. After finishing a component, record it: `node scripts/docs/status.mjs --stamp <name>` (several names allowed). Never stamp a component you did not actually review.
5. Verify: `npm run docs:dev` and `npm run check:doc-links` must pass. Do not open a browser.
6. Report: pages created, pages updated (and why), anything unconfirmed, any mismatch found between `docs-mcp/` and the code (report it, do not fix it).

## Initial run (all components)

When most components are NEW, work through them in alphabetical order, one at a time, stamping each as you go so progress survives an interruption. Group related pages with `order` in frontmatter (e.g. foundation components first). Also create these once, if missing: `docs-guide/getting-started.md` (install, load CSS + JS, first component) and `docs-guide/concepts.md` (attribute-driven state, request events vs. lifecycle events, coordinators). Use `order: 1` and `order: 2`.

## Writing rules

- **Audience:** a developer who has never heard of the MCP server. Explain *why*, not only *what*. Plain, direct English; short sentences. Introduce ideas in plain language before technical terms.
- **Facts:** every attribute, event, method and class you write must exist in the source. If you cannot confirm something, leave it out and list it as "unconfirmed" in your report. Never invent components, attributes or `ln-*` names — the prefix is `data-ashlar-*` / `ashlar-*`.
- **Contract section is mandatory** and exact: attributes table (element, values, default, description), events table (direction, cancelable, `detail`, when), JS API table. Mark attributes written by the runtime vs. by the author.
- **Examples:** the Quick start must run when pasted into a page that loads Ashlar. Prefer semantic HTML (`<dialog>`, `<button type="button">`, `<time datetime>`, `<label>`). Contact addresses in examples are obfuscated (`data-ashlar-obfuscator`) per project doctrine. No raw hex colours; no CSS framework classes that Ashlar does not define.
- **Boundaries to state when relevant:** simple components stay isolated; cross-component wiring and commands go through coordinators and request events (`ashlar-x:request-…`); lifecycle events are `before-…` (cancelable) and post-fact. Keep the three state layers clear: UI control state on DOM attributes, application data in `data-store`/IndexedDB, and runtime implementation mechanics in private JS.
- **Frontmatter:** `title`, `summary` (one sentence), `category` (`UI Components`, `Coordinators`, `Data & Network`, or `Runtime Utilities`), `since` (first minor that has the feature; use `git log`/tags when known, otherwise the current version), `order`.
- **Links:** relative `.md` links only to pages that exist in `docs-guide/`. Otherwise plain text or a code span. Never absolute `file://` links.
- **Length:** as short as the component allows. A small component gets a short page; do not pad sections. Leave a section out only if it truly does not apply (not Contract).
- **Scope:** edit only `docs-guide/` (pages, `_state.json` through the stamp command) — nothing in `docs-mcp/`, `components/`, `theme/` or `scripts/`.

## Releases

Before a minor release the maintainer says "update the docs": run the same procedure. The STALE list is exactly what changed since the last stamp; for new features set `since:` to the upcoming minor. Pages untouched by the diff stay byte-identical.
