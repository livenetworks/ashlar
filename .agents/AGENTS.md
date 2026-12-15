# Ashlar Project Rules

> 📜 **Standalone Document:** Full human- and AI-readable engineering doctrines are maintained in [DOCTRINE.md](../DOCTRINE.md).

## 1. Ashlar Architecture & Component Authoring Doctrines

### A. Three-Layer Architecture
- **Layer 1: Component (Reusable Data & DOM Layer)**: Manages state, CRUD, internal child DOM. Does NOT open modals, show toasts, or read external forms.
- **Layer 2: Coordinator (Project UI Wiring & Mediator)**: Catches UI triggers (clicks, form submits), dispatches request events, bridges attributes across components, reacts to notification events (toasts/modals).
- **Layer 3: Ashlar Core**: Low-level primitives (`core`), utilities (`fill`, `buildDict`, `interceptValueProperty`), and base components.

### B. Simple Components vs. Coordinators (Command & Query Separation)
- **Simple Components** (e.g., `toggle`, `modal`, `toast`, `validate`): Must remain isolated, managing only their own DOM state and ARIA properties, completely unaware of other components.
- **Coordinators** (e.g., `accordion`, custom project JS controllers): Listen to events bubbling from simple components and orchestrate state across components strictly via `setAttribute` or request events.
- **Commands (Mutations)**: Coordinators MUST NOT call prototype mutation methods directly (`el.ashlarProfile.create()`). They ALWAYS dispatch request events (`ashlar-profile:request-create`).
- **Queries (Reading State)**: Coordinators MAY read component state properties directly (`el.ashlarProfile.currentId`).
- **Component Isolation & Zero Sibling Imports**: Components NEVER import or reference sibling components. Communication is 100% event-driven via CustomEvents (`{ bubbles: true }`) or attribute bridging by coordinators.
- **The 2-Consumer Lifting Rule**: If a pure helper/math algorithm is needed by 2+ components (e.g. `calculateProgress`, `parseDateInput`, `formatNumber`), it MUST be lifted into `core` (`progress.js`, `date.js`, `number.js`, `matching.js`, `compare.js`) rather than cross-imported.
- **No Speculative Code (DoD)**: Functions enter a model ONLY if the DOM shell or system already actively calls them. Uncalled or dead functions are strictly forbidden.
- **Component Constructor Naming**: Every component constructor function MUST use PascalCase matching `DOM_ATTRIBUTE` 1:1 (e.g. `ashlarModal` → `function AshlarModal(dom)`, `ashlarDate` → `function AshlarDate(dom)`, `taskActivity` → `function TaskActivity(dom)`). Never use generic `_component`/`_constructor` or bare JS built-ins (`Date`, `Number`).
- **Lightweight Route & Feature Coordinators (Zero-Class UI Wiring)**: Application-level page and route coordinators MUST NOT be authored as heavy pseudo-classes (`function MyCoordinator`, `prototype`, `mount()`, `unmount()`). They must be written as lean, declarative IIFE event mediators (~20–60 lines) that query state (URL params, store), dispatch `ashlar-fill` or request events, and react to store/table lifecycle events.

### C. Attribute Bridge Pattern & Observable Single Source of Truth
- **Core Axiom**: The DOM is the public/observable state surface (Control Plane), while JS maintains implementation mechanics and application data.
- **All `data-ashlar-*` Control Attributes Are Observable**: Every state attribute is observed via `MutationObserver` registered at the core/component level. For all component control state, the attribute in the DOM is the **Single Source of Truth** — a component never keeps a private mirror of a value it also writes to an attribute. Row caches, record sets, and sync queues live in `data-store`, never on attributes. Operational mechanics (promises, `AbortController`, `queryGen`, batching queues) live in JS memory.
- **Instant DOM Attribute Writes**: Prototype methods and input controls MUST write state directly to target DOM attributes via `setAttribute` (e.g. `this.dom.setAttribute('data-ashlar-toggle', 'open')`, `target.setAttribute('data-ashlar-search', input.value)`).
- **Attribute Observer Debouncing**: Debounce timers (e.g., for search throttling) MUST reside in the component's attribute observer (`_syncAttribute`), NOT in the input control event handlers. This ensures input events update the DOM attribute immediately, while `_syncAttribute` handles debouncing the heavy work (events / fetches). Programmatic resets (`setAttribute('data-ashlar-search', '')`) or `0ms` debounces execute instantly without delay.
- `MutationObserver` detects attribute changes and triggers internal state synchronization (`_syncAttribute()`).
- **Typed Attribute Contracts & Closed Taxonomy**: Every component MUST explicitly declare its attribute contract via an `ATTRIBUTES` map passed to `registerComponent` and `attrSpec()`. Each entry defines `type` (from closed taxonomy: `'enum'`, `'integer'`, `'float'`, `'boolean'`, `'string'`, `'list'`, `'json'`, `'trigger'`, `'marker'`), `values` (for enums), `fallback`, `min`/`max` (for numbers), and `description`.
- **Auto-Inferred Readers**: When `read` is omitted in an attribute spec, `attrSpec()` automatically infers the reader parser from `type` (`attrInt`, `attrFloat`, `attrBool`, `attrEnum(entry.values, entry.fallback)`, `attrJson`, `attrStr`).
- **Dev-Time Type Validation**: In development mode (`window.Ashlar.debug` active or `[data-ashlar-debug]` present), `validateAttrValue` checks all attribute mutations and initial DOM values against the declared `type` and `values` contract, emitting descriptive console warnings with component tags and expected constraints (bypassed in production).
- **Automated Schema Synchronization**: Whenever component attributes are added or modified, run `npm run sync:schemas` to update `.schema.json` files and the centralized attribute catalog.
- **Forbidden ("Checkbox Hack")**: Using `<input type="checkbox">` for toggle state is strictly forbidden (breaks `MutationObserver`, teleportation, ARIA semantics, and encapsulation).

### D. HTML Template System & Zero JS Display Text
- **HTML-First DOM Structure**: Component DOM structures belong in `<template data-ashlar-template="...">` in HTML, cloned via `cloneTemplate()` and populated via `fill()`. Never build DOM trees via `createElement` chains in JS.
  - **Micro-Component Exception**: Behavioral button decorators (e.g. `confirm`) are exempt from `<template>` cloning to avoid over-engineering. They use Two-Element Mode (`data-ashlar-confirm-idle`/`data-ashlar-confirm-active`) or declarative attribute strings (`data-ashlar-confirm="..."`). Hardcoded JS strings are strictly developer failsafes.
- **Server-Rendered Fragment Integrity (`ajax`)**: AJAX preserves server-rendered HTML as-is. It must never sanitize, normalize, filter, or modify the markup before insertion. The server-rendered fragment is the source of truth — escaping untrusted values and sanitizing user-authored rich HTML is the server endpoint's responsibility prior to rendering.
- **Zero Display Text in JS**: Hardcoded UI text/labels in JS are strictly forbidden. Translatable text lives in `<ul hidden><li data-ashlar-{component}-dict="key">...</li></ul>` (read via `buildDict`) or relies on browser `Intl` APIs (`Intl.DateTimeFormat`, `Intl.NumberFormat`).
  - **Measurement Units Fallback Exception**: Standardized, universal technical/measurement unit symbols (e.g. byte units `'B'`, `'KB'`, `'MB'`, `'GB'`, time units `'ms'`, `'s'`) are permissible as built-in runtime fallback defaults when a custom translation dictionary entry is absent, provided that dictionary lookup (`dict['unit-kb']`) is always attempted first.
- **Semantic HTML5 & Accessibility First**:
  - Always use semantic HTML5 elements for data presentation instead of generic `<div>` or `<span>` containers:
    - **Dates & Times**: MUST use `<time datetime="...">` with `data-ashlar-date` or `data-ashlar-time` (e.g. `<time datetime="2026-07-25" data-ashlar-date="long">2026-07-25</time>`).
    - **Numbers & Totals**: MUST use semantic inline tags (`<strong>`, `<b>`, `<data value="...">`, `<td>`) with `data-ashlar-number`.
    - **Controls & Actions**: MUST use `<button type="button">` / `<button type="submit">`, `<label>`, `<fieldset>`, `<legend>`.
    - **Structural Lists vs. Editorial Prose**: `<ul>` and `<ol>` are clean UI primitives by default (`list-style: none`, `margin: 0`, `padding: 0`) for repeating components (menus, tabs, chips, accordions, button groups). Editorial text lists with bullet discs, decimal numbers, and vertical rhythm are opt-in and live strictly within `.prose` (`@include prose`).
  - **Email & Contact Protection (Anti-Harvesting Doctrine)**: Publicly authored contact email addresses (`mailto:`) and telephone numbers (`tel:`) in HTML shells, templates, footers, and cards MUST be protected using `obfuscator` (`data-ashlar-obfuscator`) by default to prevent crawler spam harvesting (e.g. `<a data-ashlar-obfuscator href="znvygb:pbagnpg@rknzcyr.pbz">pbagnpg@rknzcyr.pbz</a>`), unless the user explicitly specifies leaving raw/unobfuscated text.
  - Machine-readable attributes (`datetime`, `data-ashlar-value`) MUST be preserved for screen readers and ARIA accessibility while the visible text content is formatted dynamically according to locale.

### E. Lifecycle Events, Detail Guards & Async Cancellation Invariants
- **Paired Events**: Components emit `ashlar-{name}:before-{action}` (cancelable) before state changes, and `ashlar-{name}:{action}` (post-fact, bubbling) after state changes.
- **Detail Guard Pattern**: Always check `e.detail && e.detail.prop` when listening to external events.
- **Async Cancellation & Destroyed Invariant**: Components running asynchronous operations (`fetch`, timers, IndexedDB) MUST maintain an `AbortController`. On `destroy()`, in-flight requests MUST be aborted (`abort()`) and timers cleared. A destroyed component MUST NOT mutate DOM, commit async state, or dispatch events. Data consumers MUST use generation counters (`queryGen`) to discard stale responses.

### F. Local Encapsulation vs. Window-Level Coordinators (Multi-Instance Isolation)
- **Local Multi-Instance Isolation**: Components that can be instantiated multiple times on a page (`form`, `validate`, `autosave`, `accordion`, `tabs`) are strictly self-contained. The validator (`validate`) operates as an encapsulated child of its parent `<form>`. Multiple instances or forms on the same page operate completely independently.
- **Window-Level Scope Boundary (`ui-coordinator`)**: Window-level coordinators manage only shared, window-wide UI services (hash routing for modals `#modal-id`, toast dispatching, global AJAX success/error toast mediation, upload notifications). They MUST NEVER couple with, inspect, or manage the internal validation/submission state of local forms or components.

## 2. Codebase Integrity and Realistic Modeling
- **No Hallucinated Attributes/Components**: Never invent attributes or components that do not exist (e.g., `data-ashlar-action` or `ln-action`). Only reference actual components found in the `components/` directory (e.g., `toggle`, `modal`, `ashlar-table`, `form`, `validate`, `data-store`, `data-coordinator`).

## 3. Architecture Documentation Structure & Component Standards
- All component documentation in `docs-mcp/components/` MUST strictly follow the unified English structure.
- **Mandatory Section Headings**:
  1. `## 1. Core Behavior & Responsibility`
  2. `## 2. Minimal HTML Markup & Usage Variants`
  3. `## 3. Declarative API Contract (Attributes & Events)`
  4. `## 4. CSS Styling & Behavioral Concept`
  5. `## 5. Accessibility (ARIA) & Common Pitfalls`
  6. `## 6. Sequence & Lifecycle Flow` (Mermaid sequence diagram)
  7. `## 7. Related Components & Coordinators`
- **Relative Links Requirement**: Always use relative paths for file links in component documentation (e.g. `../../components/tooltip/src/tooltip.js`, `./confirm.md`), NEVER absolute `file:///` URLs.
- Lead documentation with user/developer usage examples; keep internal JS engine code dumps out of consumer docs.
- **Mandatory Executive Summary / Mental Model Blockquote**:
  Every component documentation file (`components/<name>/README.md` and `docs-mcp/components/<name>.md`) MUST begin directly beneath the `# ln-{name}` heading with a concise 2–3 sentence blockquote (`> ...`).
  This blockquote defines the component's strict architectural boundary and mental model:
  1. **DOM root & attachment**: What element carries the component and what child elements/lists it wraps.
  2. **Trigger & event mechanism**: How changes are detected (native events, user interactions, or attribute mutations).
  3. **Single Source of Truth & Zero-Bloat Invariant**: What state drives it (e.g., native control state, DOM attribute), and what is strictly forbidden (zero hidden inputs, zero state mirrors, no speculative JS coordinators).
  *Purpose*: Instantly establishes the architectural boundary so AI agents and developers never over-engineer, hallucinate synthetic state, or add unnecessary glue code.
- **Conciseness & Compactness**: Keep documentation lean, focused, and direct. Consolidate related HTML markup variants into compact code blocks, use clean concise API tables, and keep Mermaid sequence diagrams focused on high-level lifecycle flows (3-4 key participants max). Avoid multi-paragraph over-explanations.

## 4. Visual Layer vs. Functional Layer Separation & Search Rules
- **Separation of Concerns:** Clearly separate visual styling (HTML chrome/wrappers and CSS classes, e.g. `.pills`, `.collapsible`) from functional JS triggers (`data-ashlar-*` attributes). Visual markup classes are recommended globally as design standards even if JS logic is absent.
- **CSSOM Performance & Selector Matching:** Follow the four SCSS performance authoring invariants: (1) compound `:has()` consolidation via `:is(...)`, (2) natural cascade over negative `:not(:has())`, (3) CSS Logical Properties (`padding-inline`, `margin-inline`), and (4) direct-child scoping (`> a`) for container indicator states.
- **Search Debounce:** Debounce is owned by `api-connector` via `data-ashlar-api-connector-query-debounce` — see `components/api-connector/README.md` for the full contract.

## 5. UI/UX Confirmation & Gating Guidelines
- **Single-Element Actions (`confirm`):** The `confirm` component (in-place two-click confirmation) is strictly reserved for **single-element, low-impact actions** (e.g., deleting a single table row, archiving a single document). It must never be used for complex or high-risk actions. Prefers Two-Element Mode (`data-ashlar-confirm-idle`/`data-ashlar-confirm-active`) for HTML-first clarity.
- **Bulk Actions & High-Impact Operations (`modal`):** For actions that affect multiple items simultaneously (e.g., bulk deleting selected tenants, batch status updates) or actions with major side effects, using in-place `confirm` is strictly forbidden. Instead, a confirmation modal (`modal`) MUST be shown. The modal must clearly list the affected resources, show the impact summary, and offer explicit, separate "Confirm" and "Cancel" buttons.

## 6. Global Restrictions
- **No Browser Checking**: Do not use the browser tool or spawn browser subagents to verify layouts, pages, or functional behaviors. Rely on manual verification instructions, code inspection, and project build verification instead.

## 7. MCP Review Workflow Rules
- **Always Asynchronous (`async: true`):** When invoking `review_plan` or `review_code` via MCP, **ALWAYS** pass `async: true`. Never invoke reviews synchronously, as deep evaluations take >60–90 seconds and will cause HTTP connection timeouts. Retrieve the critique and verdict via `get_review_result` using the returned `job_id`.



## 8. Human Documentation (`docs-guide/`)
- **Primary Handbook & Structure:** Always read and follow `docs-guide/_AUTHORING.md` (plus `docs-guide/_templates/component.md` and `docs-guide/_templates/tutorial.md`) when writing, reviewing, or updating `docs-guide/` (published at `docs.ashlar.software`). Never edit `docs-mcp/` during a human-docs task; use `npm run docs:status` for routine release updates.
- **Corpus Structure & Sidebar Order (`GROUP_ORDER`):**
  1. `Start` (`docs-guide/getting-started.md` `order: 1`, `concepts.md` `order: 2`, `architecture-map.md` `order: 3`)
  2. `Tutorial` (`docs-guide/tutorial/01..06-*.md`, `category: Tutorial`, `order: 1..6` — progressive application series)
  3. `UI Components` (`docs-guide/components/<name>.md`, `category: UI Components`, `order` bands: `10–19` overlays/feedback, `20–29` nav/keyboard, `30–39` forms/inputs, `40–59` tables/lists/charts/query, `60–69` formatting/motion)
  4. `Coordinators` (`docs-guide/components/<name>.md`, `category: Coordinators`, `order: 10–19`)
  5. `Data & Network` (`docs-guide/components/<name>.md`, `category: Data & Network`, `order: 10–19`)
  6. `Runtime Utilities` (`docs-guide/components/<name>.md`, `category: Runtime Utilities`, `order: 10–19`)
  *(Keep all 67 module files flat under `docs-guide/components/<name>.md` for 1:1 `docs:status` parity and stable URLs; update `architecture-map.md` whenever adding a module.)*
- **Core Quality & Pedagogical Standards (enforced across `docs-guide/` and `README.md`):**
  - **HTML-First Onboarding & Plain Language First:** Lead with *"You build your interface with HTML, and Ashlar adds behavior to it."* Explain ideas in plain language *before* introducing technical terms, without sacrificing technical accuracy or resorting to absolute marketing claims (*"immune to framework churn"*, *"never in a closure"*).
  - **Five Questions & Four Categories:** Every page answers *What is it? Why does it exist? How does it work? How do I use it? What should I know?* and declares `category` (`UI Components`, `Coordinators`, `Data & Network`, or `Runtime Utilities`). Serve **Beginner**, **Intermediate**, and **Advanced** readers cleanly, keeping tutorials focused on step-by-step learning (**Add this** / **Replace** / **Keep** / **Expected result**) and component pages as the exhaustive API reference.
  - **Three State Layers & Strict CQS Queries:** Distinguish (1) **UI control state** (`data-ashlar-*` DOM attributes), (2) **Application data** (`Data Store`, `API Queue`, IndexedDB), and (3) **Runtime mechanics** (private JS state). Coordinator explanations go **story → pseudo-code → real JS**, state that built-in coordinators *complement* (never replace) project coordinators, and restrict CQS state reads strictly to DOM attributes and **documented public read-only properties**.
  - **Honest Write-Lifecycle UX & Zero-Warning Markup:** Separate **Local commit** (`ashlar-data-store:*` → immediate UI/modal response), **Server confirmation** (`ashlar-api-connector:*` → verified success toast), and **Sync failure** (`ashlar-api-connector:error` / `ashlar-data-coordinator:error` → `422` field error or persistent toast). Qualify dataset scaling numbers with their architectural conditions, and verify all HTML snippets against live source and `VALID_ATTRIBUTES` (`verifyDOM` zero-warning compliance).

