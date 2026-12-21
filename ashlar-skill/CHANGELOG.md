# Ashlar AI Engineering Skill — Changelog

## 1.3.0 — Ashlar v3.3.0 baseline

- Retargeted the version lines in `SKILL.md`, `README.md` and `references/working-modes.md` to `@livenetworks/ashlar` **v3.3.0**. Per-file *Verified against* headers keep the version each file was last checked against; module and test counts remain v3.2.2 audit observations.
- Removed `.ashlar-filter-active` as a live runtime class (`references/core-principles.md`, `references/data-and-storage.md`, `MISSING-DOCUMENTATION.md`, `VERIFICATION-REPORT.md`): v3.3.0 lights filter triggers with CSS on `data-ashlar-filter-values`.
- Added verified v3.3.0 facts: data-store filter semantics, range filter roots, the remote filter contract, the CSS active-filter indicator and the `ashlar-table` event guard (`references/data-and-storage.md`); `parseRangeFilterKey` (`references/architecture.md`); the popover height cap and indicator mixins (`references/styling-and-theming.md`); the table column width re-lock (`references/performance.md`); and a v3.3.0 delta section in `VERIFICATION-REPORT.md`.
- File inventory unchanged (23 files).

## 1.2.0 — Best-of-both hybrid release

### Kept & integrated from 1.1.0 review refinement
- Added `references/working-modes.md` defining **Consumer Application**, **Integration / Extension**, and **Ashlar Library Development** modes.
- Added **Version Compatibility Guard** targeting `@livenetworks/ashlar` **v3.2.2**, rule-level taxonomy (`Invariant`, `Library-only`, `Convention`, `Context-dependent`, `Recommendation`), and 5-tier **Evidence Standard**.
- Added **Audit Provenance & Confidence** and explicit module-count terminology in `VERIFICATION-REPORT.md` (separating 67 `docs-mcp` entries, 60 compiled component bundles, 27 `core` modules, and 64 unit test files as baseline observations).
- Refined HTML guidance so neutral structural `<div class="...">` wrappers (e.g., `.form-element`, `.collapsible-body`) are explicitly distinguished from unclassed bare `<div>` soup.
- Clarified Consumer Application flexibility (TypeScript tooling and external domain engines behind a Project Coordinator) and non-native Agent Skills installation instructions in `README.md`.

### Corrected & restored strict Ashlar protections
- Restored critical anti-hallucination guards directly inside `SKILL.md`: side-effect-only `dist/ashlar.js` vs `@livenetworks/ashlar/components/core/index.js`, no mixing ESM + `dist/ashlar.iife.js`, non-existent `window.ashlarCore`, `ashlar-table` `{{ field }}` trap, Zero JS Display Text (`buildDict()` / `Intl`), `_queryGen` / `staleDelivery`, foreign trigger ARIA cleanup, no `:destroyed` event, lean IIFE coordinators (~20–60 lines), `data-ashlar-obfuscator` on public `mailto:`/`tel:`, and `confirm` (single item) vs `modal` (bulk/high-impact).
- Restored strict `<ul>/<li>` (`<ol>/<li>`) grouping mandate for repeating sibling UI groups (cards, pills, chips, buttons, tabs, options, accordions), matching Ashlar's unstyled list reset and `> li` SCSS/JS selectors.
- Restored strict styling rules: zero raw hex colors, zero decorative inline `style="..."` (runtime JS geometry exceptions only), and zero feature/page-prefixed one-off classes.
- Added explicit **Light-DOM Boundary** warning: never place `data-ashlar-*` elements inside Shadow DOM because `document.body` `MutationObserver`s and `ashlar.css` do not pierce Shadow roots.
- Aligned `README.md` inventory count (23 files), `SKILL.md` rule count (10 core + 2 library-repo rules), and `references/implementation-workflow.md` Phase 1 across all 3 working modes.

## 1.1.0 — External review refinement

- Proposed working modes, rule levels, version guard, provenance section, and neutral `<div>` clarification.

## 1.0.0 — Initial package

- Initial model-independent Ashlar AI Engineering Skill package (21 files) verified against `@livenetworks/ashlar` v3.2.2.
