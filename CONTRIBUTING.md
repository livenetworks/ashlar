# Contributing

## Documentation and releases

There are **two corpora**, each in one place and never copied:

| Folder | Audience | Becomes |
|---|---|---|
| `docs-guide/` | people (learn + contracts) | the site at `docs.ashlar.software` |
| `docs-mcp/` | AI agents via MCP | `corpus.json` per version |

Both contain the same *facts* (attributes, events); `docs-guide/` explains and teaches, `docs-mcp/` is terse and exact. Template for human pages: `docs-guide/_templates/component.md` (Quick start ? How it works ? Examples ? **Contract** ? Accessibility ? Common mistakes); for the MCP corpus: `docs-mcp/_templates/`. Optional frontmatter: `title`, `summary`, `since` (first minor with the feature), `order`.

Every version is a **git ref**; Every published version is a **git ref**; `npm run docs:build` reads each ref straight from Git and emits a static site (`dist-docs/`) served at `docs.ashlar.software`, plus `corpus.json` per version for the MCP server.

1. **Changing a component** — update `docs-mcp/…` in the **same PR**.
2. **Every minor release** � before tagging, review the pages of changed components, set `since:` on new features, and check `changes.json` of `/next/` (added/modified/removed). **Releasing** — `npm version minor|patch`, push the tag. CI (`.github/workflows/docs.yml`) rebuilds all versions and deploys the `ashlar-docs` Worker. The highest patch tag of each `major.minor` becomes `/<major.minor>/`; the highest minor is `latest`. No configuration changes for a normal release.
3. **Fixing docs of an older minor** — either cut a patch release, or create `release/3.0`, fix it there and add an override to `docs-versions.json`:
   ```json
   { "overrides": { "3.0": "release/3.0" }, "next": "main" }
   ```
4. **Local preview** — `npm run docs:dev` builds the working copy as `/next/` into `dist-docs/` (run `npm run build:dist` once for the JS asset).

`/next/` is built from `main` (noindex, "unreleased" banner). Documentation versions start at 3.0; pre-release tags (`v3.1.0-rc.1`) are ignored.
