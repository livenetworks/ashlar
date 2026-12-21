# Working Modes & Scope Boundaries

> **Purpose:** Prevent agents from applying internal library-maintenance rules to consumer applications, or treating internal library conventions as consumer-app restrictions.  
> **Version Baseline:** Concrete paths and contracts in this Skill target **`@livenetworks/ashlar` v3.3.0** (module and test counts are v3.2.2 audit observations). Verify the installed or repository version before applying version-specific details.

---

## 1. Classify the Task

| Mode | Typical Work | Primary Source of Truth |
| --- | --- | --- |
| **Consumer Application** | Pages, modals, forms, tables, themes, routing, data flows, and project coordinators consuming the installed `@livenetworks/ashlar` package | Installed package version, public exports, schemas, `ln-ashlar` MCP contracts |
| **Integration / Extension** | Project-specific components, adapters, connectors, or coordinators that integrate external tools/engines with Ashlar | Public Ashlar contracts plus the host project's own conventions |
| **Ashlar Library Development** | Changes under `components/`, `theme/`, `scripts/`, build config, schemas, tests, or official docs inside the `ln-ashlar` repository | Current repository source, tests, schemas, CI scripts, maintainer doctrine |

If a task spans modes, state which files belong to which mode. Do **not** edit installed package internals from a consumer application unless the user explicitly requests a fork or patch.

---

## 2. Rules by Mode

### Consumer Application Mode

- Use the installed package's documented public API and verify the installed version first.
- Do not assume internal repository source paths are exported package entry points.
- Do **not** impose library-only requirements (`scripts/sync-schemas.mjs` literal scanning, `scripts/sync-events.mjs` `scanDynamicGuard`, `components/<name>/src/<name>.js` layout, `components/index.js` import ordering, or repository CI gates) on application code.
- Use project-specific `data-{project}-*` attributes for application-owned behavior.
- Verify the active bundle route: **never** load both ES module core imports and `dist/ashlar.iife.js` on the same page; import named helpers from `@livenetworks/ashlar/components/core/index.js` (not side-effect-only `dist/ashlar.js`).
- **Consumer tooling & external engines:** TypeScript tooling or specialized runtime libraries (e.g., audio/canvas engines such as `wavesurfer.js`) are permissible inside a consumer application when isolated behind a Project Coordinator.
- **Hard Light-DOM Boundary:** Never place `data-ashlar-*` elements inside a Shadow DOM root. Ashlar's two shared `MutationObserver`s (`components/core/lifecycle.js`) observe `document.body`, and `ashlar.css` does not pierce Shadow roots — components mounted inside Shadow DOM will neither initialize nor receive styles.

### Integration / Extension Mode

- Rely exclusively on public attributes, bubbling `CustomEvent`s, documented helpers, and supported package exports.
- Treat private `_`-prefixed component fields and `window.Ashlar._*` internals as unavailable.
- Define clear ownership boundaries: what Ashlar manages, what the adapter/extension manages, and what the Project Coordinator mediates.
- Verify teardown cleanup, event scoping, duplicate-init guards, light-DOM placement, and version compatibility.
- If an integration appears to require an internal hook, pause and confirm whether a supported public contract exists before coupling to internals.

### Ashlar Library Development Mode

- Enforce component isolation (zero sibling imports), Two-Tier pragmatic `*-model.js` separation, `registerComponent` lifecycle ownership, and the 2-Consumer Lifting Rule into `components/core/`.
- Preserve the 5 load-bearing import-order invariants in `components/index.js` and the `components/<name>/src/<name>.js` build entry convention (`scripts/build.mjs`).
- Keep `data-ashlar-*` keys in `ATTRIBUTES` and `ashlar-*:*` event names as static string literals required by `sync:schemas` and `sync:events`.
- Do **not** add runtime npm dependencies or alter public API surface without explicit maintainer approval.
- Keep zero Shadow DOM, zero Custom Elements, zero `Proxy`/signals, and plain vanilla JS inside Ashlar's own runtime.
- Run narrow targeted tests during iteration and the full `npm test` CI gate before declaring completion.

---

## 3. Rule Classification

Interpret every instruction in this Skill at its assigned level:

- **Invariant:** Required by Ashlar's architecture, runtime mechanics, or public contract. Do not violate without an explicit, reviewed architectural change.
- **Library-only rule:** Required when modifying the `ln-ashlar` repository. Does not automatically constrain consumer apps.
- **Convention:** The established default across the codebase. Follow unless a documented, concrete reason requires differing.
- **Context-dependent guidance:** Applies when the relevant component, browser capability, security boundary, or deployment context calls for it.
- **Recommendation:** Preferred engineering practice, not a hard compatibility requirement.

When a guideline appears to conflict with live source, do not silently pick one — inspect the implementation and tests, follow live source, and record the discrepancy.

---

## 4. Version Compatibility Procedure

1. Read the actual installed version (`node_modules/@livenetworks/ashlar/package.json` or repository `package.json`).
2. Compare against this Skill's baseline (**v3.3.0**).
3. If versions match, use the references while still confirming task-specific APIs in live source or MCP.
4. If versions differ, treat concrete API names, attributes, events, file paths, module counts, and build commands as **unverified** until checked against that target version's exports, schemas, source, tests, and MCP catalog (`list_versions` / `get_changes`).
5. Report any unresolved mismatch before implementing against an assumed contract.
6. If the version cannot be determined, apply only version-independent principles and inspect the target project first.

---

## 5. Evidence Standard

For any implementation-critical claim, prefer evidence in strict descending order:

1. Current live source code or package export map.
2. Current generated schema / event catalog / contract manifest.
3. Automated test demonstrating the behavior.
4. Current official documentation (`DOCTRINE.md`, `docs-mcp/`, `docs/`).
5. Historical notes or prior conversation context.

Record uncertainty explicitly. A file path cited in a reference document is a lead to inspect, not proof that the source was re-read during the current task.
