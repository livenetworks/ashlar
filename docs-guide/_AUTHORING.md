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
   1. `components/<name>/src/*.js`, `theme/components/*.scss`, and `components/<name>/*.schema.json` — the code is the truth.
   2. `ln-ashlar` MCP: `get_component`, `get_markup`, `get_attribute`, `get_events`, `who_handles`.
   3. `docs-mcp/components/<name>.md` and `components/<name>/README.md` — convenient, but verify against the code.
3. Write using `docs-guide/_templates/component.md` (all sections, in that order). Use `docs-guide/components/modal.md` (simple component), `docs-guide/components/data-coordinator.md` (coordinator), `docs-guide/components/table.md` (multi-mode component), and `docs-guide/components/reactive.md` (runtime utility) as tone and depth references.
4. After finishing a component, record it: `node scripts/docs/status.mjs --stamp <name>` (several names allowed). Never stamp a component you did not actually review.
5. Verify: `npm run docs:dev` and `npm run check:doc-links` must pass, every relative link and `#anchor` inside `docs-guide/` must resolve, and HTML examples must use attributes present in `components/debug/src/generated-attributes.js` (`VALID_ATTRIBUTES`). Do not open a browser.
6. Report: pages created, pages updated (and why), anything unconfirmed, any mismatch found between `docs-mcp/` and the code (report it, do not fix it).

## Initial run (all components)

When most components are NEW, work through them in alphabetical order, one at a time, stamping each as you go so progress survives an interruption. Group related pages with `category` and `order` in frontmatter. Core entry pages live at `docs-guide/getting-started.md` (`order: 1`), `docs-guide/concepts.md` (`order: 2`), `docs-guide/architecture-map.md` (`order: 3`), and the progressive application series in `docs-guide/tutorial/`.

## Documentation structure

### 1. Directory & file layout

```text
docs-guide/
├── _AUTHORING.md                    # Rules, structure & release workflow (unpublished)
├── _state.json                      # Per-component git SHA stamps for docs:status (unpublished)
├── _templates/                      # Authoring templates (unpublished)
│   ├── component.md                 # Reference page template (all 4 module categories)
│   └── tutorial.md                  # Multi-part progressive tutorial page template
├── getting-started.md               # Start (order: 1) — HTML-first mindset, 3 install options, plain HTML + Modal
├── concepts.md                      # Start (order: 2) — Attribute state, 3 state layers, two-host, events, coordinators
├── architecture-map.md              # Start (order: 3) — Beginner/Intermediate/Advanced paths + 4-category catalog
├── tutorial/                        # Tutorial (category: Tutorial, order: 1..6) — User Management series
│   ├── 01-html-foundation.md        #   1. Pure semantic HTML5 & CSS (zero Ashlar attributes or JS)
│   ├── 02-adding-behavior.md        #   2. Declarative attributes (Toggle, Modal, Form, Validate, Date, Confirm, Icon, Obfuscator)
│   ├── 03-connecting-components.md  #   3. Fill, Toast, UI Coordinator & project coordinator (story → pseudo-code → JS)
│   ├── 04-working-with-data.md      #   4. Data Store, API Connector & Data Coordinator (Local commit / Server confirmation / Sync failure)
│   ├── 05-complete-interface.md     #   5. Stat, Data-Driven Table, Table Coordinator, Search, Filter, Sort & dataset scaling
│   └── 06-production-ready.md       #   6. Offline API Queue, Modal bulk delete, 422 & sync errors, Debug, a11y & logout cleanup
└── components/                      # All 70 module reference pages (1:1 with docs-mcp/components/<name>.md)
    └── <name>.md                    # Keep flat in components/ for stable URLs & docs:status; group via frontmatter `category`
```

### 2. Navigation groups & `order` bands

`scripts/docs/render.mjs` renders the sidebar and version homepage in this exact group order (`GROUP_ORDER`), sorting pages inside each group by numeric `order` then `title`:

| Sidebar group (`category`) | Location | `order` bands & contents |
|---|---|---|
| **`Start`** *(default for root files)* | `docs-guide/*.md` | `1` Getting started · `2` Core concepts · `3` Architecture & catalog |
| **`Tutorial`** | `docs-guide/tutorial/*.md` | `1..6` Sequential chapters of *Building an application with Ashlar* |
| **`UI Components`** | `docs-guide/components/*.md` | `10–19` State, overlays & feedback (`toggle`, `modal`, `popover`, `tooltip`, `confirm`, `toast`)<br>`20–29` Navigation & keyboard (`nav`, `tabs`, `link`, `external-links`, `scroll`, `scrollspy`, `key`)<br>`30–39` Forms & inputs (`form`, `validate`, `autosave`, `autoresize`, `upload`, `editor`, `picklist`, `repeater`, `slug`, `options`)<br>`40–59` Tables, lists, charts & query controls (`table`, `table-select`, `table-resize`, `table-columns`, `list`, `search`, `filter`, `sort`, `sortable`, `chart`, `progress`, `circular-progress`, `stat`)<br>`60–69` Formatting, content protection & motion (`date`, `time`, `number`, `obfuscator`, `count`, `marquee`, `reveal`, `typewriter`) |
| **`Coordinators`** | `docs-guide/components/*.md` | `10–19` `accordion`, `dropdown`, `table-coordinator`, `data-coordinator`, `ui-coordinator`, `router`, `translations` |
| **`Data & Network`** | `docs-guide/components/*.md` | `10–19` `data-store`, `api-connector`, `couchdb-connector`, `websocket-connector`, `api-queue`, `ajax`, `include`, `fill`, `persist` |
| **`Runtime Utilities`** | `docs-guide/components/*.md` | `10–19` `core`, `helpers`, `reactive`, `positioning`, `window-cache`, `http`, `hash`, `crypto`, `icon`, `debug` |

When adding a new module, place its file at `docs-guide/components/<name>.md`, pick its `category` and `order` band from the table above, and add it to the matching catalog table in `docs-guide/architecture-map.md`.

### 3. Internal page structures

#### A. Module reference page (`docs-guide/_templates/component.md`)

Keep sections in this exact order so readers build a predictable mental map across all 70 modules:

1. **Frontmatter** — `title`, `summary` (1 sentence), `since`, `category`, `order`.
2. **`# Title` + `> Summary blockquote`** (*What is it?*) — 1–2 plain-language sentences. Prefix non-UI modules explicitly (`> **Coordinator** — ...`, `> **Data infrastructure** — ...`, `> **Runtime utility (JavaScript API, not an HTML UI component)** — ...`).
3. **`## When to use it`** (*Why does it exist?*) — right use cases + what to use instead (or `## Choose the right mode` for multi-mode components like `Table`, or `## Do you need to call this directly?` for `Runtime Utilities`).
4. **`## Quick start`** (*How do I use it?*) — smallest copy-paste runnable example.
5. **`## How it works`** (*How does it work?*) — progressive explanation (plain language before technical terms), distinct operating modes, and what the module deliberately does **not** do.
6. **`## Examples`** — real scenarios under `###` subheadings (omit only if a tiny utility has no secondary scenario beyond Quick start).
7. **`## Contract`** (*What can I rely on?*) — mandatory exact subsections:
   - `### Attributes` (`Attribute | Element | Values | Default | Description`, marking author vs. runtime)
   - `### Events` (`Event | Direction | Cancelable | detail | When`)
   - `### JavaScript API` (`Member | Description`)
8. **`## Accessibility`** — automatic keyboard/focus/ARIA behavior vs. what the HTML author must supply.
9. **`## Common mistakes`** (*What should I know?*) — bullets in `Mistake → what happens → the fix` form.
10. **`## Related`** — relative `.md` links to connected pages in `docs-guide/`.

#### B. Tutorial chapter (`docs-guide/_templates/tutorial.md`)

1. **Frontmatter** — `title: "N. Step title"`, `summary`, `since`, `category: Tutorial`, `order: N`.
2. **`# N. Step title` + series banner blockquote** — `Part N of M` and `Previous` link.
3. **Step goal** — short intro naming only the 2–4 capabilities added in this chapter.
4. **Numbered implementation sections (`## 1. ...`, `## 2. ...`)** — each code block labeled with **Add this**, **Replace**, or **Keep from Part X**, followed by **Expected result** (and `story → pseudo-code → real JS` whenever introducing coordinator code).
5. **`## Next step`** — link to Part `N + 1` (or production checklist + link to `Architecture & catalog` in the final chapter).

## Editorial & pedagogical rules

1. **HTML-first framing & lean onboarding:**
   - Core message for newcomers: *You do not build your interface around Ashlar components. You build your interface with HTML, and Ashlar adds behavior to it.*
   - Keep `getting-started.md` focused on reaching a first working result (plain HTML attributes first, then a dialog). Do not overload it with architectural theory.
2. **Three reader levels:**
   - **Beginner** — evaluating Ashlar for the first time (`getting-started.md`, `concepts.md`, `tutorial/`).
   - **Intermediate** — building screens with built-in modules (`Quick start`, scenario-driven `Examples`, `Contract`, `Common mistakes`).
   - **Advanced** — authoring custom components, project coordinators, mappers, or virtualized views (`Runtime Utilities` and CQS rules).
3. **Five questions every page must answer** (adapted to tutorial vs. reference):
   1. *What is it?* (clear opening blockquote, including whether it is a UI component, coordinator, data infrastructure, or runtime utility)
   2. *Why does it exist?* (*When to use it* — and what to use instead)
   3. *How does it work?* (progressive explanation, separating modes such as SSR vs. Data-Driven clearly)
   4. *How do I use it?* (copy-paste runnable `Quick start` and real-scenario `Examples`)
   5. *What should I know?* (exact `Contract`, `Accessibility`, scaling conditions, and `Common mistakes`)
4. **Plain language first, technical term second — never marketing slogans:**
   - Explain the everyday mechanism in plain English *before* naming the technical concept (*optimistic update*, *reconciliation*, *rollback*, *delta sync*, *control plane*, *microtask batching*).
   - Never sacrifice technical accuracy for simplification. Avoid absolute or exaggerated claims (*"immune to framework churn"*, *"never inside a private closure"*, *"entire class of bugs eliminated"*); explain the specific mechanism Ashlar avoids and the trade-offs involved.
   - Distinguish fixed runtime thresholds (e.g. `> 200` rows activating virtual scrolling) from orientation sizing guidelines (e.g. local `Data Store` vs. `data-ashlar-table-window`), always stating the real conditions (record payload size, network transfer, device memory/IndexedDB quota, row template complexity).
5. **Four explicit categories (`category` frontmatter):**
   - Every page in `docs-guide/components/` must declare `category` as one of: `UI Components`, `Coordinators`, `Data & Network`, or `Runtime Utilities` (while staying in `docs-guide/components/<name>.md` so URLs and `docs:status` remain stable).
   - `Runtime Utilities` pages (`Core`, `Helpers`, `Reactive`, `Positioning`, `Window Cache`, `HTTP`, `Hash`, `Crypto`, `Icon`, `Debug`) must state upfront that they are JavaScript utilities/services — and clarify whether everyday HTML authors ever need to call them directly.

## Architectural accuracy rules

1. **Three explicit state boundaries:**
   - **UI control state** — public `data-ashlar-*` attributes on the DOM.
   - **Application data** — `Data Store`, `API Queue`, and IndexedDB.
   - **Runtime mechanics** — private JavaScript memory (`AbortController`, timers, `createBatcher` pending flags, `queryGen`, sliding-window caches).
2. **Coordinators (explanation, CQS, and Built-in vs. Project split):**
   - Explain coordinators simply as mediators that *coordinate multiple independent components* via bubbling `CustomEvent`s and attributes. When teaching a coordinator flow, present **descriptive story → plain pseudo-code → real JavaScript**.
   - **Commands:** mutate neighbor components strictly via `setAttribute('data-ashlar-*', ...)` or request events (`ashlar-*:request-*`).
   - **Queries:** read `data-ashlar-*` attributes or **documented public read-only properties** from the component's Contract table (`isOpen`, `selectedIds`, `settled`) — never `_`-prefixed or undocumented internal fields.
   - **Built-in vs. Project Coordinators:** always make clear that built-in coordinators (`Accordion`, `Dropdown`, `Table Coordinator`, `Data Coordinator`, `UI Coordinator`, `Router`, `Translations`) handle generic reusable mechanics and **complement, rather than replace**, thin project coordinators (20–60 line scripts owning application-specific business workflows).
3. **Honest write-lifecycle UX (Local commit vs. Server confirmation vs. Sync failure):**
   - Never show a `"Saved"` / `"Created"` server-confirmation toast on optimistic local store events (`ashlar-data-store:created` / `:updated`), unless the UI explicitly labels it provisional (`"Queued for sync"`).
   - Separate the three stages in examples and prose:
     1. **Local commit** (`ashlar-data-store:created` / `:updated`) — immediate local cache update / dialog close.
     2. **Server confirmation** (`ashlar-api-connector:created` / `:updated` / `:deleted` / `:bulk-deleted`) — verified success toast after `2xx` reconciliation.
     3. **Sync failure** (`ashlar-api-connector:error` for HTTP status such as `e.detail.status === 422`, and `ashlar-data-coordinator:error` for store/queue errors) — rollback/retry + inline `ashlar-validate:set-custom` or persistent error toast (`timeout: 0`).
4. **Tutorial vs. Reference & multi-step tutorial hygiene:**
   - Tutorials (`docs-guide/tutorial/`) teach only the concepts required for the current step of a single growing application and link out to component pages for exhaustive API contracts.
   - Keep pedagogical promises exact (e.g. a *"zero Ashlar attributes"* step must contain zero `data-ashlar-*` attributes or `#ashlar-icon-*` hooks; introduce `Icon` and `Obfuscator` in the behavior step).
   - Label multi-step tutorial code edits clearly with **Add this**, **Replace**, **Keep from Part X**, and **Expected result**.
5. **Contract & `data-ashlar-debug` compliance:**
   - **Facts:** every attribute, event (`detail` keys included!), method, and CSS class (`.ashlar-modal`, `.ashlar-icon`) must exist in the live source. Never invent components, attributes, or `ln-*` names, and never leak internal private variable names (`_totalSpan`) into prose.
   - **Contract section is mandatory** on component pages: attributes table (element, values, default, description, author vs. runtime), events table (direction, cancelable, `detail`, when), JS API table.
   - **Zero `verifyDOM` warnings:** when `data-ashlar-*-source="<name>"` is used in examples, give `[data-ashlar-data-store]` the matching `id="<name>"` (inside `<ul data-ashlar-data-coordinator="<name>" id="<name>-coordinator">`) so `[data-ashlar-debug]` store verification passes with `0` warnings.
   - **Examples:** semantic HTML (`<dialog>`, `<button type="button">`, `<time datetime>`, `<label>`), obfuscated contact links (`data-ashlar-obfuscator`) whenever a `mailto:`/`tel:` link appears, single-item `Confirm` vs. multi-item `Modal` for bulk actions, no raw hex colors, relative `.md` links only to existing `docs-guide/` pages (never `file://`).
   - **Scope during routine `docs:status` runs:** edit only `docs-guide/` (pages and `_state.json` via `--stamp`) unless explicitly asked by the maintainer to adjust docs tooling or `README.md`.

## Releases

Before a minor release the maintainer says "update the docs": run the Procedure above. The STALE list is exactly what changed since the last stamp; for new features set `since:` to the upcoming minor. Pages untouched by the diff stay byte-identical.
