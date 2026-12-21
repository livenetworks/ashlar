# Official Ashlar AI Engineering Skill

A portable, model-independent AI Agent Skill for building, extending, styling, debugging, and maintaining applications and library components using **Ashlar** (`@livenetworks/ashlar`, baseline **v3.3.0**).

Designed for coding agents supporting the [Agent Skills](https://agentskills.io/) format. Other environments can use it by referencing `SKILL.md` from their project instructions. It has **no dependency on prior conversations** or any specific model provider.

---

## Compatibility and Scope

This package targets **`@livenetworks/ashlar` v3.3.0** (Skill **v1.3.0**). It is a versioned engineering guide — always check the installed version and follow [`./references/working-modes.md`](./references/working-modes.md) to separate **Consumer Application**, **Integration / Extension**, and **Ashlar Library Development** rules before applying version-specific guidance.

---

## Quick Installation

Copy the `ashlar-skill/` directory into your tool's skill root (renaming it to `ashlar` matches the `name: ashlar` frontmatter):

| Environment | Install Path |
| --- | --- |
| **Agent Skills / Antigravity / Codex (workspace)** | `<project>/.agents/skills/ashlar/` |
| **Claude Code (workspace)** | `<project>/.claude/skills/ashlar/` |
| **Claude Code (global)** | `~/.claude/skills/ashlar/` |
| **Cursor / Windsurf / Continue / Copilot** | Copy `ashlar-skill/` into the repo and reference `ashlar-skill/SKILL.md` from `.cursorrules`, `.windsurfrules`, or `.github/copilot-instructions.md`. |

### How Progressive Disclosure Works

1. The agent reads only `SKILL.md`'s YAML frontmatter (`name`, `description`) at startup.
2. When a task involves Ashlar, the agent activates `SKILL.md` (10 core rules + 2 library-repo rules + task routing table).
3. The agent loads only the specific `references/*.md` files needed for that task — keeping context lean and focused.

### Pairing with `ln-ashlar` MCP & `llms.txt`

This skill teaches **architecture, contracts, invariants, workflows, and pitfalls**. Pair it with live lookup sources for individual component markup/attributes:

- **`ln-ashlar` MCP Server** (preferred when available): always pass the installed `@livenetworks/ashlar` `version` and use `async: true` for `review_plan` / `review_code`.
- **`llms.txt` & `docs-mcp/schemas/`** (inside the Ashlar repo or npm package): offline machine-readable attribute/event catalogs.

---

## Complete File Inventory (23 Files)

| File | Role | When to Load |
| --- | --- | --- |
| [`./SKILL.md`](./SKILL.md) | Main entry point, version/mode guard, 10 core + 2 library-repo rules, reference map | Always on activation |
| [`./README.md`](./README.md) | Compatibility, installation, pairing guide, file inventory | Setup & distribution |
| [`./CHANGELOG.md`](./CHANGELOG.md) | Skill package version history (`1.0.0` → `1.3.0`) | Upgrade review |
| [`./VERIFICATION-REPORT.md`](./VERIFICATION-REPORT.md) | Reported v3.2.2 audit findings, v3.3.0 delta, provenance limits, 8 discrepancies, open questions | Auditing trust & migration |
| [`./MISSING-DOCUMENTATION.md`](./MISSING-DOCUMENTATION.md) | Upstream documentation gaps and stale files to fix in the main Ashlar repo | Contributing docs upstream |
| [`./references/working-modes.md`](./references/working-modes.md) | 3 work modes, rule levels, version compatibility guard, evidence standard | Classify task before enforcing rules |
| [`./references/architecture.md`](./references/architecture.md) | Dual-core modes, 3 layers, 27 `core/` modules, all 67 modules, package exports, 5 import-order invariants | Orientation & component choice |
| [`./references/core-principles.md`](./references/core-principles.md) | DOM-first doctrine, CQS, isolation, 2-Consumer Lifting Rule, verified legitimate exceptions | Architectural decisions |
| [`./references/component-development.md`](./references/component-development.md) | Folder anatomy, Two-Tier `*-model.js`, canonical v3.2.2 template, Two-Host pattern, coordinators | Authoring components/coordinators |
| [`./references/component-lifecycle.md`](./references/component-lifecycle.md) | `registerComponent` boot, `include` boot gate, `childList` observer, `withoutLifecycle`, `destroy()` | Mount, move, async teardown |
| [`./references/state-and-reactivity.md`](./references/state-and-reactivity.md) | 4 reactive mechanisms, 3 state tiers, 9-type `ATTRIBUTES` taxonomy, `defineAttrs`, `createBatcher`, loop watch | State & reactivity work |
| [`./references/events-and-observers.md`](./references/events-and-observers.md) | Event bus, `dispatch`/`dispatchCancelable`, Detail Guard, shared `_attrObserver`, `extraAttributes`, CI scanners | CustomEvents & observation |
| [`./references/templates-and-rendering.md`](./references/templates-and-rendering.md) | `<template>`, `fill()`, root exclusion, `ashlarFill`, `{{ }}` vs table trap, `renderList`, `buildDict` | Dynamic DOM & i18n |
| [`./references/data-and-storage.md`](./references/data-and-storage.md) | `data-coordinator`, `data-store` (IDB, seeds, encryption, `store.settled`), Shared Query, `api-queue`, `ajax`, `http` | Data, sync, offline & AJAX |
| [`./references/routing.md`](./references/routing.md) | SPA `router`, 3-zone layout, `#hash` codec, `?query` codec, `persist`, 4-tier boot precedence | Navigation & URL state |
| [`./references/styling-and-theming.md`](./references/styling-and-theming.md) | 3-tier CSS, Tailwind v4, 4-layer tokens & 9 invariants, theme axes, 4 CSSOM rules, presentation doctrine | SCSS, CSS, tokens & themes |
| [`./references/forms-and-validation.md`](./references/forms-and-validation.md) | `form`, `validate`, `serializeForm`, `repeater`, `translations`, `confirm` vs `modal`, `obfuscator` | Forms, inputs & UX safety |
| [`./references/security-and-accessibility.md`](./references/security-and-accessibility.md) | CSP, XSS guards, HTML trust boundaries, Web Crypto, WCAG 2.2 AA & semantic HTML checklist | Security & a11y audits |
| [`./references/testing-and-debugging.md`](./references/testing-and-debugging.md) | Scoped debug mode, `verifyDOM`, `ashlar-dev.css`, test suites, symptom-to-cause playbook | Testing & debugging |
| [`./references/performance.md`](./references/performance.md) | Published benchmarks, `VIRTUAL_THRESHOLD = 200`, window cache, observer & CSSOM cost | Scaling & optimization |
| [`./references/anti-patterns.md`](./references/anti-patterns.md) | 14 categories of concrete ❌ vs. ✅ architectural and coding mistakes | Code review & pre-flight |
| [`./references/mcp-and-tooling.md`](./references/mcp-and-tooling.md) | `ln-ashlar` MCP protocol, `sync:*` scripts, `generate:llms`, `docs-mcp` vs `docs-guide` | Tooling & library CI |
| [`./references/implementation-workflow.md`](./references/implementation-workflow.md) | Controlled 6-phase workflow with Consumer App & Library Maintenance runbooks | End-to-end execution |

---

## Distribution & License Note

All references contain only public architectural and implementation knowledge verified directly against the Ashlar v3.2.2 codebase, with the v3.3.0 additions verified against v3.3.0 source — zero credentials, private conversations, local machine paths, or unrelated business data. Distributed alongside Ashlar (`@livenetworks/ashlar`, dual-licensed GPL-3.0-or-later / commercial).
