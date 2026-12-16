# 🚀 Ashlar — A Frontend Architecture for Long-Lived Enterprise Applications

🌐 **Website:** [ashlar.software](https://ashlar.software/) · **Live Demo:** [demo.ashlar.software](https://demo.ashlar.software/) · **Docs:** [docs.ashlar.software](https://docs.ashlar.software/) · **npm:** [@livenetworks/ashlar](https://www.npmjs.com/package/@livenetworks/ashlar)

📋 **Releases & Changelog:** [GitHub Releases](https://github.com/livenetworks/ln-ashlar/releases) · [Changelog](https://github.com/livenetworks/ln-ashlar/blob/main/CHANGELOG.md) · [Release Notes](https://github.com/livenetworks/ln-ashlar/blob/main/releases/README.md)

---

## 🧱 Overview & Philosophy

Ashlar is a zero-dependency frontend architecture — paired with a standards-based runtime and component system — engineered for building maintainable, scalable, and long-lived enterprise web applications.

Built directly on permanent W3C web standards rather than transient framework abstractions, Ashlar keeps semantic HTML at the foundation of the interface, CSS responsible for presentation, and JavaScript focused on behavior and application logic.

Instead of duplicating UI state in a virtual DOM or making JavaScript the author of the interface, Ashlar treats the native DOM as an authoritative, inspectable runtime surface — combining autonomous components, explicit attribute contracts, event-driven coordination, and local-first data infrastructure across both server-rendered (SSR) and single-page applications (SPAs).

The result is a predictable, standards-aligned frontend architecture decoupled from third-party framework upgrade cycles — designed to remain understandable, auditable, and maintainable by human teams and AI agents alike as enterprise systems evolve over years, not just through their initial build.

> **HTML defines the interface. CSS shapes its presentation. JavaScript brings it to life.**

This separation is intentional:

- **HTML** owns structure and declarative configuration.
- **CSS** owns presentation and visual composition.
- **JavaScript** owns behavior, interaction, and coordination.
- **The DOM** provides the observable runtime control surface.

---

## 🏛️ The Paradigm: DOM as the Runtime State Surface

Ashlar rejects the mainstream premise that the UI must be mirrored into a secondary tree in JavaScript memory (Virtual DOM diffing, or a component tree from which the real DOM is re-derived). Instead, it establishes **DOM-First Architecture**:

1. 🔍 **Three Explicit State Boundaries:** Ashlar separates state cleanly by responsibility instead of blending everything into one in-memory component tree:
   - **UI control state** — open/closed, active tab, sort direction, modal mode — lives openly on the element's `data-ashlar-*` attributes so the interface control surface is public and inspectable.
   - **Application data** — record collections, offline caches, and sync queues — is managed by `data-store`, `api-queue`, and IndexedDB so datasets stay fast and out of HTML attributes.
   - **Runtime implementation state** — internal execution mechanics such as `AbortController` instances, debounce timers, microtask batch flags (`createBatcher`), and sliding-window page caches — stays private in JavaScript where transient runtime mechanics belong.
2. 🎛️ **No Virtual DOM Hydration Step:** Because Ashlar reads and enhances the server-rendered DOM directly rather than reconstructing a parallel virtual tree in JavaScript memory, it avoids virtual-DOM hydration mismatches between server HTML output and client-side renders.
3. 🎛️ **DevTools Inspector as the Control Plane:** Modifying any attribute directly in browser DevTools immediately activates the component's behavior in real-time. Native `MutationObserver` instantly synchronizes the internal engine, updates the DOM, and dispatches lifecycle events.
4. 🤖 **AI-Native & Contract-Driven:** AI agents (via MCP, `.agents/`, and `docs-mcp/`) generate declarative, schema-validated HTML contracts rather than complex JavaScript program trees.
5. 🔌 **The DOM Is the Bus:** Components never import one another. They communicate through bubbling `CustomEvent`s (`ashlar-{component}:{action}`), so a trigger neither knows nor cares what handles it — and the DOM tree, rather than a global registry, defines the scope. Any backend, template engine, or third-party script can take part by dispatching an event, with no package to install.

### 🎛️ Beyond CRUD: The Project Coordinator Model (`data-ashlar-*` + `data-{project}-*`)

A frequent misconception is that DOM-First architecture is restricted to standard form-heavy business portals or admin CRUD. In reality, Ashlar functions as an **orchestration runtime for complex, highly interactive frontend applications** through its **Three-Layer Architecture**:

```
┌─────────────────────────────────────────────────────────────┐
│  Layer 2: Coordinator / Domain Logic (data-myapp-*)         │  ← Audio Decks, Playlists, Medical EHR, POS flows
├─────────────────────────────────────────────────────────────┤
│  Layer 1: Component / Ashlar Infrastructure (data-ashlar-*)     │  ← Modals, Accordions, Sortable, Forms, Toasts
├─────────────────────────────────────────────────────────────┤
│  Layer 3: Ashlar Core (core primitives)               │  ← Registry, fill(), buildDict(), storage & DOM bus
└─────────────────────────────────────────────────────────────┘
        ▲ Built directly on Native W3C DOM & Browser Standards (zero Virtual DOM)
```

- **Ashlar Primitives Are Domain-Agnostic:** Generic components (`data-ashlar-modal`, `data-ashlar-accordion`, `data-ashlar-sortable`, `data-ashlar-form`) manage DOM state, layout mechanics, and ARIA semantics. They neither know nor care what a "DJ deck", "audio track", or "patient chart" is.
- **Your Project Builds Its Own Language:** Your application implements its own **Project Coordinator** and declarative domain attributes (e.g., `data-mixer-*`, `data-crm-*`, `data-pos-*`). The coordinator mediates between external engines (Web Audio API, specialized libraries, WebSockets), IndexedDB caches, and the DOM.
- **Real-World Flagship Showcase — `ln-mixer`:**
  A production-grade, 2-deck DJ audio mixer application featuring real-time audio waveform visualization, drag-and-drop playlist reordering, loop cues, and offline PWA capability. It orchestrates the entire application with Ashlar and **only one single runtime dependency** ([wavesurfer.js](https://wavesurfer.xyz/)) — with **zero React/Vue, zero Virtual DOM, and zero state-synchronization bloat**.

---

## 📊 Architectural Positioning & Trade-offs

| Dimension | Component-Tree Frameworks (React / Vue / Angular) | DOM-First Architecture (Ashlar) |
| :--- | :--- | :--- |
| **Primary State Surface** | In-memory JS component tree & reactive state. | **Direct W3C DOM** (`data-ashlar-*` attribute surface). |
| **Primary Code Artifact** | JavaScript program (JSX, hooks, signals, state closures). | **Declarative Semantic HTML Contract**. |
| **AI Agent Suitability** | Must generate full program logic, state handlers & reactivity trees. | Resolves intent directly to **declarative markup contracts**. |
| **Runtime Dependencies** | Framework core + extensive npm package ecosystem. | **Zero runtime npm dependencies** (pure native Web APIs). |
| **Observability & Inspection** | Requires specialized DevTools extensions to inspect hidden memory state. | **Control plane fully inspectable**: every behavioral state is a visible `data-ashlar-*` attribute in the native DOM inspector. |
| **Long-Term Longevity** | Managed via framework LTS cycles and automated refactoring (`ng update`). | Built directly on **permanent W3C browser standards** (`<dialog>`, Popover API, CustomEvent). |
| **Server & Client Harmony** | Primarily JSON/SPA focused; SSR requires complex hydration pipelines. | **Dual-Core**: Native SSR progressive enhancement (Laravel, Go, Django) & SPA (`router`). |
| **Optimal Use Cases** | High-frequency continuous client state (collaborative editors, games, canvas). | Enterprise CRUD, Admin Panels, ERPs, long-lived apps with strong backend integration, and complex interactive tools via Project Coordinators (e.g. `ln-mixer`). |

*For the complete 17-category breakdown and CTO decision matrix, see our [Architecture Philosophy](docs/architecture/philosophy.md#4-comprehensive-architectural-comparison-matrix-ashlar-vs-mainstream).*

---

## 💡 Declarative HTML at a Glance

Combine autonomous components directly in semantic HTML — **zero initialization scripts**, full accessibility, and automatic `MutationObserver` binding:

```html
<!-- Trigger Button with Tooltip and Icon -->
<button type="button" data-ashlar-modal-for="user-modal" data-ashlar-tooltip="Add new user">
  <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-user-plus"></use></svg> Create User
</button>

<!-- Native Modal Dialog with Form Validation -->
<dialog class="ashlar-modal" data-ashlar-modal id="user-modal">
  <form method="dialog">
    <header>
      <h3>Create User</h3>
      <button type="button" data-ashlar-modal-close aria-label="Close">
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
      </button>
    </header>

    <main>
      <div class="form-element">
        <label for="email">Email Address</label>
        <input id="email" name="email" type="email" required minlength="5" data-ashlar-validate>
        <ul data-ashlar-validate-errors>
          <li class="hidden" data-ashlar-validate-error="valueMissing">Email is required</li>
          <li class="hidden" data-ashlar-validate-error="typeMismatch">Invalid email format</li>
        </ul>
      </div>
    </main>

    <footer>
      <button type="button" data-ashlar-modal-close>Cancel</button>
      <button type="submit">Submit</button>
    </footer>
  </form>
</dialog>
```

> **What happens automatically under the hood:**
> - `data-ashlar-modal-for="user-modal"` binds the trigger button to toggle the native `<dialog>` without writing JS listeners (`modal`).
> - `data-ashlar-tooltip` mounts an accessible top-layer tooltip on hover and focus (`tooltip`).
> - `<use href="#ashlar-icon-*">` fetches SVG icons on-demand from CDN and caches them in `localStorage` (`icon`).
> - `data-ashlar-validate` intercepts the form submit gate, validates native browser `ValidityState`, and toggles `.hidden` on corresponding error messages without external validation libraries (`validate`).
> - `data-ashlar-modal-close` safely dismisses the modal and restores focus (`modal`).

---

## 🛡️ The Three Core Pillars

### 1. 🏛️ Dual-Core Architecture (SSR + Client-Side SPA)
- **Backend-First Progressive HTML Enhancement (SSR):** Your backend (Laravel, Go, Django, Rails) delivers indexable, semantic HTML. Elements auto-activate via attributes (`data-ashlar-modal`, `data-ashlar-filter`, `data-ashlar-table`).
- **Client-Side Single-Page Applications (SPA / JSON Mode):** Built-in client router (`router`), compound hash-state codec (`hash.js`), 3-tier local storage (`data-store`), and microtask-batched state rendering (`createBatcher`, `renderList`) when client JSON APIs are required.

### 2. 🤖 AI-Native & MCP Surface
- **AI Entry Point (`llms.txt`):** Concise architectural index and authoritative source map at [llms.txt](llms.txt) (plus machine-readable schemas in [docs-mcp/schemas/](docs-mcp/schemas/) and per-component `components/*/*.schema.json`).
- **Machine-Readable Component Corpus (`docs-mcp/`):** Schema-validated documentation served directly to AI agent workflows via Model Context Protocol (MCP).
- **Inference-Time Contracts:** AI generation thrives because it does not need to hallucinate JS hook rules, framework version conflicts, or missing npm packages. It simply instantiates a known, declarative HTML contract served in real-time during inference.
- **MCP Component Router:** Decision matrix resolving user intent into declarative components before generating markup.
- **In-Repo Agent Protocols (`.agents/`, `CLAUDE.md`, `DOCTRINE.md`):** Strict architectural rules, component templates, and lifecycle constraints loaded automatically into AI coding sessions.

### 3. 🔒 Longevity & Zero Supply-Chain Risk
- **Zero Runtime npm Dependencies:** Avoids third-party runtime dependency chains in shipped client bundles, reducing exposure to transitive package breakage and supply-chain churn.
- **W3C Web Standards First:** Relies on native browser primitives (`<dialog>`, Popover API, `:has()`, `@container`, `CustomEvent`, Web Crypto API).

---

## ⚡ Quick Start

Ashlar ships **both** prebuilt distribution bundles (`dist/` exported from `package.json`) **and** raw source exports (`theme/*`, `components/*`) so you can either drop in the compiled assets or bundle directly from source.

### 1. Install via npm
```bash
npm install @livenetworks/ashlar
```

**Option A — Import prebuilt bundles:**
```js
import '@livenetworks/ashlar';                // JS components (auto-init)
import '@livenetworks/ashlar/full.css';       // Full CSS (or ./core.css, ./theme.css, ./tailwind.css)
```

**Option B — Import from source (for custom SCSS tokens/mixins or selective bundling):**
```js
// main.scss - Import SCSS tokens, mixins, and defaults
@use '@livenetworks/ashlar/theme/ashlar.scss';

// main.js - Import and auto-initialize JS components
import '@livenetworks/ashlar/components/index.js';
```

### 2. Install as a Git Submodule (Alternative)
```bash
git submodule add .../Ashlar.git resources/Ashlar
```

Then reference the submodule paths:
```scss
@use 'resources/Ashlar/theme/ashlar.scss';
```
```js
import 'resources/ashlar/components/index.js';
```

### 3. Build & Watch (Library Development)
If you are developing inside this repository, compile the `dist/` package bundles, standalone component IIFEs, and static demo assets:
```bash
npm run build   # Produces dist/* + demo/dist/* + syncs schemas/events/tokens + builds demos
npm run dev     # Watch mode (automatic compilation on SCSS or JS changes)
```
*Note: `dist/` holds the published package exports declared in `package.json`, while `demo/dist/` serves the local repository demo pages.*

---

## 🌐 Browser Support

Ashlar targets evergreen browsers with native support for the **Popover API**, since `modal`, `dropdown`, `tooltip`, `toast`, `popover`, and `router` rely on it (via `dialog.showModal()` and `popover`) for top-layer rendering.

| Browser | Minimum Version |
|---|---|
| Chrome / Edge | 114+ |
| Safari | 17.4+ |
| Firefox | 125+ |

The optional `tailwind.css` stylesheet requires Firefox 128 or later. [Tailwind CSS v4 browser support](https://tailwindcss.com/docs/compatibility#browser-support)

---

## 📐 Core Architecture Specifications

Deep architectural blueprints detailing the engine driving Ashlar.

| Specification | Contents |
|:---|:---|
| 📜 **[Ashlar Engineering Doctrines](DOCTRINE.md)** | Mandatory 3-Layer architecture, component authoring doctrines, CQS event conventions, and state observability rules. |
| 📖 **[Architecture Philosophy](docs/architecture/philosophy.md)** | The DOM-First engineering manifesto detailing computing cycles, framework EOL risks, performance, security, **and full 17-category comparison tables**. |
| 🔄 **[Data Flow Architecture](docs/architecture/data-flow.md)** | Rules governing how data moves. Splits responsibilities into **four isolated concerns**: Data (`data-store` + `data-coordinator`), Render (`ashlar-table`), Submit (`form`), and Validate (`validate`). Details the **parallel fan-out write pipeline** with Mermaid sequence diagrams. |
| 🧭 **[3-Tier Local-First Storage Specs](docs/architecture/data-store-architecture.md)** | Technical reference for decoupling storage caches (`data-store`), network gateways (`ln-*-connector`), and data transformations (`ln-mapper`). |
| ⚡ **[Reactive Architecture Reference](docs/reactive.md)** | Blueprint on how components manage state using DOM-first attributes, microtask batching (`createBatcher`), keyed DOM bindings (`fill`, `renderList`), shared store delivery (`store.settled`), and post-refactor benchmarks. |
| 🎛️ **[Building a Custom Coordinator](docs/custom-coordinator.md)** | Complete 11-step tutorial, architecture diagrams, and executable reference (`ln-task-coordinator`) connecting `data-store` and five independent consumers. |
| 🧪 **[Meridian Operations (reference demo)](https://github.com/livenetworks/meridian-operations)** | Full enterprise reference application in its own repository — persistent app shell with `router`, `data-store` + `data-coordinator` on IndexedDB, hash-driven modals/tabs, and lean IIFE project coordinators. Replaces the removed `demo/reactive-showcase/` and `demo/spa/`. |
| 📐 **[Design System Specifications](docs/architecture/reference.md)** | Complete styling specs covering CSS Custom Properties, layout grids, buttons, responsive breakpoints, typography hierarchies, dark mode theming, and icons. |
| 🛡️ **[Security & Threat Mitigation](docs/architecture/security.md)** | Deep architectural security analysis covering Web Crypto API encryption-at-rest, strict CSP compliance (no dynamic eval), sensitive DOM attribute protections, and the same-origin AJAX fragment trust boundary. |
| 🧠 **[Architect Overview Guide](docs/architecture/overview.md)** | Master developer guide introducing the DOM-First doctrine, component inventories, override architectures, and new project integration pipelines. |

---

## 📚 General Documentation Index

For detailed manual instructions, properties, attributes, and events of individual components:

* 📚 **[Complete Documentation Index](docs/README.md)** — Master roadmap containing direct links to each module's usage guide and architecture reference.

### CSS Layer Reference

| Guide | Scope |
|---|---|
| 🎨 **[Design Tokens](docs-mcp/css/tokens.md)** | All CSS custom properties: colors, spacing, borders, typography scale, z-index. |
| 🎛️ **[Mixins Reference](docs-mcp/css/mixins.md)** | Extensive list of all SCSS `@include` recipes available for semantic styling. |
| 📑 **[Forms](docs-mcp/css/forms.md)** | Declarative layout patterns, spacing, grids, and input validation states. |
| 📇 **[Cards](docs-mcp/css/cards.md)** | Custom properties and mixins for basic card structures and section headers. |
| 📊 **[Tables](docs-mcp/css/tables.md)** | Tabular layout patterns, striped themes, and responsive screen-overflow. |
| 🗺️ **[Navigation](docs-mcp/css/navigation.md)** | Semantic navigation bar mixins, sidebar layouts, and collapsible drawer states. |
| 📏 **[Layout](docs-mcp/css/layout.md)** | Flexbox, grid utilities, container query states, and collapsible selectors. |
| 📁 **[Sections](docs-mcp/css/sections.md)** | Visual separation blocks and responsive layout containers. |
| 🧭 **[Breadcrumbs](docs-mcp/css/breadcrumbs.md)** | Horizontal navigation trail styling mixins. |
| 📦 **[Container Queries](docs/ashlar-container-queries.md)** | Mobile-first component layouts reacting to the width of their parent container. |

### JS Components Reference

| Component | Usage Guide (HTML Attributes / Events) | Technical Architecture (State / Render Loops) |
|---|---|---|
| **Core Utilities** | — | 🛠️ **[Core helpers reference](components/core/README.md)** |
| **Component Pattern** | — | 🧠 **[JS Component Design Guide](docs/architecture/component-guide.md)** |
| **SVG Icons** | 🏷️ **[Icon SVG Sprite Reference](components/icon/README.md)** | 🌐 **[On-Demand CDN routing & injection](components/icon/README.md)** |
| **Toggle** | 🎚️ **[toggle docs](components/toggle/README.md)** | 📄 **[toggle architecture](components/toggle/README.md)** |
| **Accordion** | 📂 **[accordion docs](components/accordion/README.md)** | 📄 **[accordion architecture](components/accordion/README.md)** |
| **Modal** | 🪟 **[modal docs](components/modal/README.md)** | 📄 **[modal architecture](components/modal/README.md)** |
| **UI Coordinator** | 🎛️ **[ui-coordinator docs](components/ui-coordinator/README.md)** | 📄 **[ui-coordinator architecture](components/ui-coordinator/README.md)** |
| **Tabs** | 🔖 **[tabs docs](components/tabs/README.md)** | 📄 **[tabs architecture](components/tabs/README.md)** |
| **Toast** | 🔔 **[toast docs](components/toast/README.md)** | 📄 **[toast architecture](components/toast/README.md)** |
| **Dropdown** | 🔽 **[dropdown docs](components/dropdown/README.md)** | 📄 **[dropdown architecture](components/dropdown/README.md)** |
| **Popover** | 💬 **[popover docs](components/popover/README.md)** | 📄 **[popover architecture](components/popover/README.md)** |
| **Tooltip (JS)** | 💬 **[tooltip docs](components/tooltip/README.md)** | 📄 **[tooltip architecture](components/tooltip/README.md)** |
| **Keyboard Shortcuts** | ⌨️ **[key docs](components/key/README.md)** | 📄 **[key architecture](components/key/README.md)** |
| **Navigation** | 🗺️ **[nav docs](components/nav/README.md)** | 📄 **[nav architecture](components/nav/README.md)** |
| **Router** | 🧭 **[router docs](components/router/README.md)** | 📄 **[router architecture](components/router/README.md)** |
| **Filter** | 🔍 **[filter docs](components/filter/README.md)** | 📄 **[filter architecture](components/filter/README.md)** |
| **Search** | 🔎 **[search docs](components/search/README.md)** | 📄 **[search architecture](components/search/README.md)** |
| **Table** | 📊 **[ashlar-table docs](components/table/README.md)** | 📄 **[table architecture](components/table/README.md)** |
| **Table Coordinator** | 🎛️ **[ashlar-table-coordinator docs](components/table-coordinator/README.md)** | 📄 **[table-coordinator architecture](components/table-coordinator/README.md)** |
| **Sort** | ⇅ **[sort docs](components/sort/README.md)** | 📄 **[sort architecture](components/sort/README.md)** |
| **Sortable** | 🔃 **[sortable docs](components/sortable/README.md)** | 📄 **[sortable architecture](components/sortable/README.md)** |
| **List** | 📋 **[list docs](components/list/README.md)** | 📄 **[list architecture](components/list/README.md)** |
| **Progress** | 📈 **[progress docs](components/progress/README.md)** | 📄 **[progress architecture](components/progress/README.md)** |
| **Circular Progress** | 📈 **[circular-progress docs](components/circular-progress/README.md)** | 📄 **[circular-progress architecture](components/circular-progress/README.md)** |
| **Stat** | 📈 **[stat docs](components/stat/README.md)** | 📄 **[stat architecture](components/stat/README.md)** |
| **Chart** | 📊 **[chart docs](components/chart/README.md)** | 📄 **[chart architecture](components/chart/README.md)** |
| **Link** | 🔗 **[link docs](components/link/README.md)** | 📄 **[link architecture](components/link/README.md)** |
| **Confirm** | ⚠️ **[confirm docs](components/confirm/README.md)** | 📄 **[confirm architecture](components/confirm/README.md)** |
| **Upload** | 📤 **[upload docs](components/upload/README.md)** | 📄 **[upload architecture](components/upload/README.md)** |
| **AJAX** | 🔄 **[ajax docs](components/ajax/README.md)** | 📄 **[ajax architecture](components/ajax/README.md)** |
| **Include** | 📥 **[include docs](components/include/README.md)** | 📄 **[include architecture](components/include/README.md)** |
| **HTTP** | — | 📄 **[http service architecture](components/http/README.md)** |
| **API Queue** | 🚦 **[api-queue docs](components/api-queue/README.md)** | 📄 **[api-queue architecture](components/api-queue/README.md)** |
| **Store** | 🗄️ **[data-store docs](components/data-store/README.md)** | 📄 **[store cache architecture](components/data-store/README.md)** |
| **Data Coordinator** | 🎛️ **[data-coordinator docs](components/data-coordinator/README.md)** | 📄 **[data-coordinator architecture](components/data-coordinator/README.md)** |
| **API Connector** | 🔌 **[api-connector docs](components/api-connector/README.md)** | — |
| **CouchDB Connector** | 🔌 **[couchdb-connector docs](components/couchdb-connector/README.md)** | 📄 **[couchdb-connector architecture](components/couchdb-connector/README.md)** |
| **Form** | 📝 **[form docs](components/form/README.md)** | 📄 **[form lifecycle architecture](components/form/README.md)** |
| **Validate** | ⚠️ **[validate docs](components/validate/README.md)** | 📄 **[validate architecture](components/validate/README.md)** |
| **Fill** | 🧩 **[ashlar-fill docs](components/fill/README.md)** | 📄 **[fill architecture](components/fill/README.md)** |
| **Options** | ⚙️ **[options docs](components/options/README.md)** | 📄 **[options architecture](components/options/README.md)** |
| **Slug** | 🏷️ **[slug docs](components/slug/README.md)** | 📄 **[slug architecture](components/slug/README.md)** |
| **Date** | 📅 **[date docs](components/date/README.md)** | 📄 **[date architecture](components/date/README.md)** |
| **Time** | 🕒 **[time docs](components/time/README.md)** | 📄 **[time architecture](components/time/README.md)** |
| **Number** | 🔢 **[number docs](components/number/README.md)** | 📄 **[number architecture](components/number/README.md)** |
| **Editor** | ✍️ **[editor docs](components/editor/README.md)** | 📄 **[editor architecture](components/editor/README.md)** |
| **Autosave** | 💾 **[autosave docs](components/autosave/README.md)** | 📄 **[autosave architecture](components/autosave/README.md)** |
| **Autoresize** | ↕️ **[autoresize docs](docs-mcp/components/autoresize.md)** *(Pure CSS)* | — |
| **Translations** | 🗣️ **[translations docs](components/translations/README.md)** | 📄 **[translations architecture](components/translations/README.md)** |
| **Repeater** | 🔁 **[repeater docs](components/repeater/README.md)** | 📄 **[repeater architecture](components/repeater/README.md)** |
| **External Links** | 🌐 **[external-links docs](components/external-links/README.md)** | 📄 **[external-links architecture](components/external-links/README.md)** |
| **Count** | 🔢 **[count docs](components/count/README.md)** | 📄 **[count architecture](components/count/README.md)** |
| **Marquee** | 🎞️ **[ashlar-marquee docs](components/marquee/README.md)** | 📄 **[marquee architecture](components/marquee/README.md)** |
| **Reveal** | ✨ **[reveal docs](components/reveal/README.md)** | 📄 **[reveal architecture](components/reveal/README.md)** |
| **Scrollspy** | 🧭 **[scrollspy docs](components/scrollspy/README.md)** | 📄 **[scrollspy architecture](components/scrollspy/README.md)** |
| **Typewriter** | ⌨️ **[typewriter docs](components/typewriter/README.md)** | 📄 **[typewriter architecture](components/typewriter/README.md)** |
| **Debug** | 🐞 **[debug docs](components/debug/README.md)** | 📄 **[debug architecture](components/debug/README.md)** |
| **Persist** | 💾 **[persist docs](components/persist/README.md)** | 📄 **[persist architecture](components/persist/README.md)** |
| **Theme Bootstrap** | 🌓 **[ashlar-theme docs](components/theme/README.md)** | 📄 **[pre-paint FOUC prevention](components/theme/README.md)** |

---

---

## 🎨 Dual CSS Engine Architecture

Ashlar offers dual-engine visual styling with 100% design parity across all components and layouts:

1. **Native Ashlar SCSS:** Class-free semantic HTML styling and design tokens. Optimized for minimal CSSOM invalidation by eliminating mixin selector explosions and `:not(:has())` bottlenecks.
2. **Tailwind CSS v4 Engine:** Semantic component visual stylesheet compiled directly with Tailwind v4 `@theme` tokens (`npm run build:tailwind`) with 100% class-free HTML markup parity.

See [Theme Architecture & SCSS Guidelines](theme/README.md) for details.

---

## 🧪 Automated Testing & Performance Suite

Ashlar includes an automated headless verification and benchmarking harness comparing both CSS engines:

- **Visual & Design Suite (`npm run test:visual`):** Validates responsive layout, horizontal overflow, and reactive UI across all 67 demo admin pages.
- **JS Performance Suite (`npm run test:perf`):** Benchmarks execution latency, DOM node churn, and JS heap memory across 46 interactive JS components.
- **Historical Comparison (`npm run test:perf:compare`):** Tracks performance trends across git commits and alerts on performance regressions (`>20%`).

See [Headless Testing Documentation](tests/headless/README.md) for full usage and options.

## 🖥️ Interactive Demo Site

Ashlar ships with a complete local dashboard environment inside `demo/admin/`. The demo is itself a project consuming Ashlar, showing real-world layout structures, component setups, and customized semantic SCSS:

```
demo/admin/index.html       ← Dashboard Overview (cards, navigation, timelines)
demo/admin/mixins.html      ← Interactive visual catalog of all SCSS mixins
demo/admin/icons.html       ← Live SVG sprite icons browser (with live search/filter)
demo/admin/{component}.html ← Standalone interactive playground pages for JS components
```

Full-application reference demo: **[Meridian Operations](https://github.com/livenetworks/meridian-operations)** (separate repository).

---

## 📄 License

**Ashlar** is dual-licensed:

- **Open Source Projects:** Free to use under the **[GNU General Public License v3.0 (GPLv3)](LICENSE)**. Any project bundling or distributing Ashlar under this license must also make its source code available under GPLv3.
- **Commercial / Closed-Source Projects:** A commercial license is required to use Ashlar in proprietary applications, SaaS platforms, or client products without GPLv3 copyleft obligations.

For commercial licensing and enterprise support inquiries, please contact: [licensing@livenetworks.mk](mailto:licensing@livenetworks.mk) — see the [LICENSE](LICENSE) file for full details.
