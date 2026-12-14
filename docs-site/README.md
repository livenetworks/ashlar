# docs-site: Versioned documentation (docs.ashlar.software)

> The documentation is never copied per version. A version is a **git tag**. The build reads each version's `docs-guide/` and `docs-mcp/` straight from git, renders them with the shell in this folder (always taken from the current checkout), and deploys static files to Cloudflare.

## What gets built

| Source | Output | Consumer |
|---|---|---|
| `docs-guide/` (human handbook) | `/{v}/…/index.html`, raw `.md`, `llms.txt`, `llms-full.txt`, `search-index.json` | people, LLM crawlers |
| `docs-mcp/` (agent corpus) | `/{v}/corpus.json`, `/{v}/changes.json` | third-party tooling |
| `docs-site/layout.html`, `docs.scss` + Ashlar theme | `/assets/*` (shared by every version) | all pages |
| version list | `/versions.json`, `_redirects` (`/latest/*` points to the latest release), `_headers` (`noindex` for every version except latest) | site, tooling |

`{v}` is a minor version (`3.0`, `3.1`, …) or `next`.

## How versions are resolved (the contract)

1. Tags matching `vX.Y.Z` with X ≥ 3. Pre-release tags (`v3.1.0-rc.1`) are ignored.
2. Tags are grouped by `X.Y`; the **highest patch wins**. A bugfix release (`v3.0.5`) therefore updates `/3.0/` and adds nothing to the version menu.
3. `docs-versions.json` → `overrides` can point a minor at a branch: `{ "3.0": "release/3.0" }`.
4. The newest minor is `latest`.
5. `next` = the ref in `docs-versions.json` → `next` (normally `main`): an unreleased preview with `noindex` and a banner.

> [!IMPORTANT]
> The **ln-ashlar-mcp** server applies the same rules (in `tools/ashlar/versions.js`) to its own clone, so `/3.1/` on the site and `version: "3.1"` in the MCP serve the same commit. If you change these rules, change both repos in the same release. See the "Versioned Corpus" section in the MCP `README.md`.

Implementation: [`scripts/docs/resolve-versions.mjs`](../scripts/docs/resolve-versions.mjs).

## Release workflow

1. **Code and docs travel together.** A component change updates `docs-mcp/` (and `docs-guide/` when the human page is affected) **in the same PR**. `npm run docs:status` lists the guide pages that are new or stale relative to their sources.
2. **Release:** bump the version, then tag `vX.Y.Z` and push the tag. The `docs` workflow builds every version and deploys.
3. **Never move or delete a published tag.** The site would silently change for that version, and MCP clients that already read it would disagree with it.
4. **Doc-only fix for an old minor** (no code release):
   - `git switch -c release/3.0 v3.0.4`, fix it, commit, push;
   - add `"3.0": "release/3.0"` to `overrides` on `main`;
   - push to `main`, which triggers the deploy.

   Remove the override when the next `v3.0.x` tag is cut, or keep the branch as the source of truth for that minor.
5. **MCP server:** after a release, the server clone needs `git fetch --tags --prune --prune-tags origin && git pull --ff-only` (no restart needed).

## Local preview

```bash
npm run build:dist   # once: dist/ashlar.iife.js for the shell
npm run docs:dev     # only the working copy, published as /next/
npm run docs:build   # every version from git tags + next
npx wrangler dev -c wrangler.docs.jsonc   # serve dist-docs/ with _redirects and _headers
```

## Deploy

- Worker `ashlar-docs` (assets only, no script), custom domain `docs.ashlar.software`: [`wrangler.docs.jsonc`](../wrangler.docs.jsonc). It is separate from the `ashlar-demo` Worker.
- CI: [`.github/workflows/docs.yml`](../.github/workflows/docs.yml). It runs on a `v3.*` tag push, on `main` pushes that touch docs, theme or tooling, and on manual dispatch. It checks out with `fetch-depth: 0` (all tags are required).
- Required GitHub secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Manual deploy: `npm run docs:build && npm run docs:deploy`.

## Notes

- Mermaid diagrams are rendered by a CDN script (`mermaid@11`), loaded only on pages that contain a diagram. This is a docs-site dependency only, not an Ashlar runtime dependency.
- Paths with a segment starting with `_` (`_templates/`, `_AUTHORING.md`, `_state.json`) and `*-todo.md` files are never published.
