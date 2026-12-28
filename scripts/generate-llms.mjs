#!/usr/bin/env node

/**
 * scripts/generate-llms.mjs
 *
 * Generates `llms.txt` and `llms-full.txt` from authoritative sources in `docs-mcp/`, `DOCTRINE.md`, and `CLAUDE.md`.
 * Adheres to the /llms.txt specification (https://llmstxt.org/) to make Ashlar fully understandable to AI agents.
 *
 * Usage:
 *   node scripts/generate-llms.mjs         # Generate both files
 *   node scripts/generate-llms.mjs --check # Check for drift (exit 1 if out of date)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const isCheck = process.argv.includes('--check');

// Helper to normalize line endings to \n
function normalize(str) {
  return str.replace(/\r\n/g, '\n');
}

function parseFrontmatter(text) {
  const fmM = text.match(/^---\n([\s\S]*?)\n---/);
  const fm = {};
  if (fmM) {
    fmM[1].split('\n').forEach(line => {
      const idx = line.indexOf(':');
      if (idx !== -1) {
        const key = line.slice(0, idx).trim();
        let val = line.slice(idx + 1).trim();
        if (val.startsWith('[') && val.endsWith(']')) {
          val = val.slice(1, -1).split(',').map(s => s.trim());
        }
        fm[key] = val;
      }
    });
  }
  return fm;
}

function extractMentalModel(text) {
  const match = text.match(/#\s+[^\n]+\n\n(>[\s\S]*?)(?=\n\n---|\n\n##)/);
  return match ? match[1].trim() : '';
}

function extractSection(text, sectionNumber) {
  const escapedNum = sectionNumber.replace('.', '\\.');
  const regex = new RegExp(`## ${escapedNum}\\s+[^\\n]*\\n([\\s\\S]*?)(?=\\n## \\d+\\.|$)`);
  const match = text.match(regex);
  return match ? match[1].trim() : '';
}

// Helper to collect docs-mcp markdown entries with frontmatter
function collectDocs(subDir) {
  const dirPath = path.join(REPO_ROOT, 'docs-mcp', subDir);
  if (!fs.existsSync(dirPath)) return [];
  return fs.readdirSync(dirPath)
    .filter(f => f.endsWith('.md') && !f.startsWith('_') && f !== 'README.md')
    .sort()
    .map(file => {
      const fullPath = path.join(dirPath, file);
      const text = normalize(fs.readFileSync(fullPath, 'utf8'));
      const fm = parseFrontmatter(text);
      return {
        file,
        name: fm.name || file.replace('.md', ''),
        classification: fm.classification || 'simple',
        status: fm.status || 'stable',
        summary: fm.summary || '',
        text,
        mentalModel: extractMentalModel(text),
        markup: extractSection(text, '2.'),
        contract: extractSection(text, '3.'),
        responsibility: extractSection(text, '1.')
      };
    });
}

// 1. Gather all docs-mcp documents dynamically
const components = collectDocs('components');
const doctrineDocs = collectDocs('doctrine');
const cssDocs = collectDocs('css');
const guideDocs = collectDocs('guides');
const patternDocs = collectDocs('patterns');

// Group components by domain/layer (any unlisted file is appended automatically)
const componentGroups = [
  ['Overlays & Dialogs', ['modal', 'popover', 'tooltip', 'confirm']],
  ['Data Display & Tables', ['table', 'table-resize', 'table-columns', 'table-select', 'list', 'chart', 'progress', 'circular-progress', 'stat']],
  ['Forms, Inputs & Validation', ['form', 'fill', 'validate', 'upload', 'autosave', 'autoresize', 'picklist', 'repeater', 'options', 'date', 'number', 'editor', 'slug']],
  ['Navigation & State', ['nav', 'tabs', 'router', 'scroll', 'scrollspy', 'link', 'external-links']],
  ['Presentation & Motion', ['count', 'marquee', 'reveal', 'typewriter']],
  ['Feedback & Notifications', ['toast']],
  ['State & UI Primitives', ['toggle', 'accordion', 'dropdown', 'sortable', 'key']],
  ['Data Flow, Storage & Connectors', ['data-coordinator', 'data-store', 'table-coordinator', 'ui-coordinator', 'ajax', 'include', 'api-connector', 'api-queue', 'couchdb-connector', 'websocket-connector', 'filter', 'search', 'sort']],
  ['Utilities & Core Services', ['core', 'helpers', 'http', 'icon', 'time', 'obfuscator', 'crypto', 'hash', 'reactive', 'translations', 'persist', 'theme', 'debug', 'positioning', 'window-cache']]
];

function getCompDoc(name) {
  return components.find(c => c.name === name);
}

// -------------------------------------------------------------
// BUILD llms.txt
// -------------------------------------------------------------
function buildLlmsTxt() {
  const lines = [];

  lines.push('# Ashlar — A DOM-First Frontend Library for Long-Lived Enterprise Applications');
  lines.push('');
  lines.push('> Ashlar is a zero-dependency, DOM-first frontend library engineered for building maintainable, scalable, and long-lived enterprise web applications. Built directly on permanent W3C web standards rather than transient framework abstractions, Ashlar keeps semantic HTML at the foundation of the interface, CSS responsible for presentation, and JavaScript focused on behavior and application logic.');
  lines.push('');
  lines.push('Instead of duplicating UI state in a virtual DOM or making JavaScript the author of the interface, Ashlar treats the native DOM as an authoritative, inspectable runtime surface — combining autonomous components, explicit `data-ashlar-*` attribute contracts, event-driven coordination, and local-first data infrastructure across both server-rendered (SSR: Laravel, Go, Rails, Django) and single-page applications (SPAs consuming REST/JSON APIs).');
  lines.push('');
  lines.push('The result is a predictable, standards-aligned frontend architecture immune to framework churn — designed to remain understandable, auditable, and maintainable by human teams and AI agents alike as enterprise systems evolve over years. **HTML defines the interface. CSS shapes its presentation. JavaScript brings it to life.**');
  lines.push('');
  lines.push('- Official Website: https://ashlar.software/');
  lines.push('- Live Demo: https://demo.ashlar.software/');
  lines.push('- Documentation: https://docs.ashlar.software/');
  lines.push('- GitHub Repository: https://github.com/livenetworks/ln-ashlar');
  lines.push('- npm Package: https://www.npmjs.com/package/@livenetworks/ashlar');
  lines.push('');
  lines.push('### Core Architectural Invariants:');
  lines.push('- **Rule Zero**: Read the source before you write. Never invent component names, attributes, mixins, or tokens. Query the live documentation first.');
  lines.push('- **Three-Layer Architecture**: Layer 1 (Autonomous Components managing own DOM), Layer 2 (Coordinators orchestrating cross-component state and UI triggers), Layer 3 (core primitives, storage, and helpers).');
  lines.push('- **Command & Query Separation (CQS)**: Coordinators NEVER call prototype mutation methods directly. They ALWAYS dispatch request events (`ashlar-{name}:request-{action}`) or write `setAttribute()`. State properties are read directly.');
  lines.push('- **DOM as Public Control Plane**: State lives strictly in observable `data-ashlar-*` attributes. Private runtime status is communicated through CustomEvents. Zero state mirrors in JS memory.');
  lines.push('- **Zero Virtual DOM & Zero Initialization**: The platform handles lifecycles. Components self-mount via a single shared `MutationObserver` on `document.body`. Never instantiate via `new AshlarComponent()`.');
  lines.push('- **HTML-First Templates & Zero JS Display Text**: Template DOM lives in `<template data-ashlar-template="...">` in HTML. Display text belongs in HTML `<ul hidden><li data-ashlar-{component}-dict="key">...</li></ul>` or browser `Intl`. Zero hardcoded UI strings in JS.');
  lines.push('- **Semantic HTML5 & Accessibility**: Lists/groups MUST use `<ul>/<li>`. Semantic elements (`<dialog>`, `<nav>`, `<form>`, `<section>`, `<article>`, `<time>`) are mandatory.');
  lines.push('- **Confirmation Gating**: Two-click in-place `confirm` is strictly for single-element, low-impact actions. Multi-item, bulk, or destructive actions MUST use a `modal`.');
  lines.push('- **Anti-Harvesting Protection**: Contact emails (`mailto:`) and phones (`tel:`) in HTML shells MUST be protected via `obfuscator` (`data-ashlar-obfuscator`).');
  lines.push('- **Async Invariants & Destroyed Protocol**: Async components maintain an `AbortController`. Teardown via `destroy()` aborts in-flight network requests, clears timers, drops stale responses (`queryGen`), and cleans all DOM traces.');
  lines.push('');
  lines.push('## Authoritative Sources');
  lines.push('');
  lines.push('Read the targeted authoritative file for your task instead of scanning the full repository:');
  lines.push('');
  lines.push('| Information | Authoritative source |');
  lines.push('|---|---|');
  lines.push('| Runtime behavior & internals | `components/<name>/src/*.js`, `components/core/*.js` |');
  lines.push('| Attribute contracts (`data-ashlar-*`) | `components/<name>/<name>.schema.json`, [ashlar-attributes-schema.json](docs-mcp/schemas/ashlar-attributes-schema.json) |');
  lines.push('| Custom events & payloads (`ashlar-*`) | [ashlar-events-index.json](docs-mcp/schemas/ashlar-events-index.json), [ashlar-events-by-component.json](docs-mcp/schemas/ashlar-events-by-component.json) |');
  lines.push('| Core JS public exports | [components/core/index.js](components/core/index.js), [core.md](docs-mcp/components/core.md) |');
  lines.push('| Component selection & canonical HTML | [component-router.md](docs-mcp/component-router.md), `docs-mcp/components/<name>.md` |');
  lines.push('| Package entry points & scripts | [package.json](package.json) |');
  lines.push('');
  lines.push('## Complete Reference');
  lines.push('');
  lines.push('- [llms-full.txt](llms-full.txt): Consolidated single-file bundle (~420 KB) for web/RAG ingestion. Agents with file or MCP tools should query the targeted `docs-mcp/` files and `docs-mcp/schemas/` above instead.');
  lines.push('');
  lines.push('## Core Architecture & Doctrines');
  lines.push('');
  lines.push('- [DOCTRINE.md](DOCTRINE.md): Mandatory engineering doctrines, 3-layer architecture, CQS, observable attribute state, and lifecycle rules.');
  lines.push('- [PRESENTATION-DOCTRINE.md](PRESENTATION-DOCTRINE.md): Guidelines for public presentation and marketing websites (fluid typography, bento grids, semantic rules).');
  lines.push('- [Component Router](docs-mcp/component-router.md): Authoritative component selection matrix ("Use for / Don\'t use for").');
  for (const d of doctrineDocs) {
    lines.push(`- [${d.name}](docs-mcp/doctrine/${d.file}): ${d.summary}`);
  }
  lines.push('');

  function renderGroup(title, names) {
    lines.push(`## ${title}`);
    lines.push('');
    for (const name of names) {
      const c = getCompDoc(name);
      if (c) {
        lines.push(`- [${c.name}](docs-mcp/components/${c.file}): ${c.summary}`);
      }
    }
    lines.push('');
  }

  const groupedNames = new Set();
  for (const [title, names] of componentGroups) {
    for (const name of names) groupedNames.add(name);
    renderGroup(title, names);
  }
  const ungrouped = components.filter(c => !groupedNames.has(c.name)).map(c => c.name);
  if (ungrouped.length) {
    renderGroup('Additional Components', ungrouped);
  }

  lines.push('## CSS Architecture & Design Tokens');
  lines.push('');
  for (const doc of cssDocs) {
    lines.push(`- [${doc.name}](docs-mcp/css/${doc.file}): ${doc.summary}`);
  }
  lines.push('');
  lines.push('## Application Patterns & Workflows');
  lines.push('');
  for (const p of patternDocs) {
    lines.push(`- [${p.name}](docs-mcp/patterns/${p.file}): ${p.summary}`);
  }
  for (const g of guideDocs) {
    lines.push(`- [${g.name}](docs-mcp/guides/${g.file}): ${g.summary}`);
  }
  lines.push('');
  lines.push('## Optional');
  lines.push('');
  lines.push('- [SPA Starter Kit](spa-starter/README.md): Production-ready single page application starter with Vite and Ashlar.');
  lines.push('- [Per-Component Attribute Schemas](components/): Auto-synced `components/<name>/<name>.schema.json` definitions (shipped in npm package).');
  lines.push('- [HTML Custom Data](ashlar.html-data.json): VS Code custom data provider for autocomplete and attribute hints.');
  lines.push('- [JetBrains Web-Types](web-types.json): Web-Types schema for JetBrains IDE integration.');

  return lines.join('\n') + '\n';
}

// -------------------------------------------------------------
// BUILD llms-full.txt
// -------------------------------------------------------------
function buildLlmsFullTxt() {
  const lines = [];

  lines.push('# Ashlar — Full Library Context & Architecture Reference');
  lines.push('');
  lines.push('> **A DOM-First Frontend Library for Long-Lived Enterprise Applications**  ');
  lines.push('> Consolidated Single-File Reference for AI Agents & Developers — Zero-dependency, standards-aligned frontend architecture built on permanent W3C web standards (`data-ashlar-*` DOM attribute contracts, SCSS design system, event-driven coordination, and local-first data infrastructure across SSR and SPA).  ');
  lines.push('> **HTML defines the interface. CSS shapes its presentation. JavaScript brings it to life.**');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 🏛️ PART 1: PHILOSOPHY & ENGINEERING DOCTRINES');
  lines.push('');
  lines.push('### 1.1 The Ashlar Mindset');
  lines.push('- **DOM as the Single Source of Truth**: The DOM is the public control plane. Component state lives in DOM attributes (`data-ashlar-*`), readable and mutable via standard DOM APIs (`getAttribute`, `setAttribute`). No private JavaScript mirrors of attribute state.');
  lines.push('- **Zero Virtual DOM & Zero Synthetic State Trees**: No React/Vue state diffing. The browser is the runtime. State updates are localized and transparent in DevTools.');
  lines.push('- **Zero Initialization**: Components self-mount automatically via a single root `MutationObserver` on `document.body`. Developers never call `new Component()` or register event listeners by hand in markup.');
  lines.push('- **Rule Zero**: **Read the source before you write. Never invent attributes, mixins, or tokens.** If an attribute or method is not in the source/documentation, it does not exist.');
  lines.push('');
  lines.push('### 1.2 Three-Layer Architecture');
  lines.push('```');
  lines.push('┌─────────────────────────────────────────────────────────┐');
  lines.push('│ Layer 2: Coordinator (Project UI Wiring & Mediator)     │');
  lines.push('│ (Catches UI triggers, dispatches request events, bridges)│');
  lines.push('└───────────────────────────┬─────────────────────────────┘');
  lines.push('                            │ CustomEvents / setAttribute');
  lines.push('┌───────────────────────────▼─────────────────────────────┐');
  lines.push('│ Layer 1: Component (Reusable Data & DOM Layer)          │');
  lines.push('│ (Manages internal DOM, state observer, emits events)    │');
  lines.push('└───────────────────────────┬─────────────────────────────┘');
  lines.push('                            │ Native APIs / Core Helpers');
  lines.push('┌───────────────────────────▼─────────────────────────────┐');
  lines.push('│ Layer 3: Ashlar Core                                    │');
  lines.push('│ (core primitives, fill(), buildDict, interceptors)      │');
  lines.push('└─────────────────────────────────────────────────────────┘');
  lines.push('```');
  lines.push('- **Layer 1 (Simple Components)**: Self-contained, manage only their own DOM state and ARIA properties. Completely blind to sibling components. Zero imports of siblings. Communication is 100% via CustomEvents (`{ bubbles: true }`) or DOM attributes.');
  lines.push('- **Layer 2 (Coordinators)**: Project-level mediators that listen to bubbling events from simple components and orchestrate state across components strictly via `setAttribute` or request events.');
  lines.push('- **Layer 3 (Core & Primitives)**: Low-level utilities (`fill()`, `buildDict()`, `cloneTemplate()`, `date.js`, `number.js`, `matching.js`, `crypto.js`). Pure algorithms needed by 2+ components are lifted to core (The 2-Consumer Lifting Rule).');
  lines.push('');
  lines.push('### 1.3 Command & Query Separation (CQS)');
  lines.push('- **Commands (Mutations)**: Coordinators MUST NOT call prototype mutation methods directly (`el.ashlarProfile.create()`). They ALWAYS dispatch request events (`ashlar-profile:request-create`) or write `setAttribute()`.');
  lines.push('- **Queries (Reading State)**: Coordinators MAY read component state properties directly (`el.ashlarProfile.currentId`).');
  lines.push('');
  lines.push('### 1.4 Attribute Bridge Pattern & Observable State');
  lines.push('- **Control State in Attributes**: Observable state that can be set from outside (open/closed, sort direction, active tab, page offset) lives in `data-ashlar-*` attributes.');
  lines.push('- **Runtime Status Stays Private**: Status that an internal process observes while working (`connecting`, `loading`, `uploading`, `dragover`) is private JS state, never an attribute. It is announced via CustomEvents.');
  lines.push('- **Never Store State in CSS Classes**: Classes belong to the visual theme layer. State never lives in CSS classes (with the sole exception of 1-frame animation classes like `ashlar-enter`/`ashlar-out`).');
  lines.push('- **Debouncing Belongs in the Observer**: Debounce timers for expensive reactions live in `_syncAttribute` / `effects`, not in input handlers.');
  lines.push('');
  lines.push('### 1.5 HTML Templates & Zero Display Text in JS');
  lines.push('- **HTML-First DOM**: Structures belong in `<template data-ashlar-template="...">` in HTML, cloned via `Ashlar.cloneTemplate()` and populated via `Ashlar.fill()`. Never build trees with `createElement` chains in JS.');
  lines.push('- **Zero Display Text in JS**: UI text belongs in translatable dictionaries `<ul hidden><li data-ashlar-{component}-dict="key">...</li></ul>` (read via `buildDict()`) or browser `Intl` APIs. No hardcoded human strings in JS.');
  lines.push('');
  lines.push('### 1.6 Lifecycle Events & Async Invariants');
  lines.push('- **Paired Events**: Components emit `ashlar-{name}:before-{action}` (cancelable) before state changes, and `ashlar-{name}:{action}` (bubbling) after state changes.');
  lines.push('- **Detail Guard Pattern**: Always check `e.detail && e.detail.prop` when listening to external events.');
  lines.push('- **Async Invariants & AbortController**: Async operations maintain an `AbortController`. Teardown via `destroy()` aborts network calls, clears timers, drops stale responses via `queryGen`, and removes all added ARIA, listeners, and nodes.');
  lines.push('');
  lines.push('### 1.7 UI Confirmation & Anti-Harvesting Doctrines');
  lines.push('- **In-Place Confirmation (`confirm`)**: Strictly reserved for single-element, low-impact actions (deleting one row, archiving one item).');
  lines.push('- **Modal Confirmation (`modal`)**: Mandatory for bulk actions, batch operations, or destructive actions with major side effects.');
  lines.push('- **Anti-Harvesting (`obfuscator`)**: Public email addresses (`mailto:`) and phone numbers (`tel:`) in HTML shells MUST be protected via `data-ashlar-obfuscator` by default.');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 🚦 PART 2: AI PRE-CODE VERIFICATION CHECKLIST');
  lines.push('');
  lines.push('Before writing or editing HTML, SCSS, or JS code, verify:');
  lines.push('1. **HTML Architecture**:');
  lines.push('   - Zero bare `<div>`: Does every `<div>` have a structural class? Can `<section>`, `<article>`, `<header>`, `<footer>`, `<aside>`, or `<main>` be used instead?');
  lines.push('   - The `ul/li` Grouping Rule: Are repeating items, tags, chips, buttons, or options wrapped in `<ul>/<li>` or `<ol>/<li>`? (Mandatory!).');
  lines.push('   - Interactive Elements: Are clickable elements `<button type="button">` or `<a>`? Never bind click triggers to `<div>` or `<span>`.');
  lines.push('   - Semantic Tags: Dates in `<time datetime="...">`, numbers in `<strong>`/`<b>`/`<data value="...">`.');
  lines.push('2. **CSS & Styling Separation**:');
  lines.push('   - Zero inline styles (`style="..."` forbidden).');
  lines.push('   - Zero presentational utility classes in HTML (`flex`, `grid`, `text-red` forbidden).');
  lines.push('   - Semantic SCSS binding: Mixins applied to semantic selectors/IDs (e.g. `#my-panel { @include card; }`).');
  lines.push('3. **JS & Component Behavior**:');
  lines.push('   - Bindings strictly on `data-ashlar-*` or `data-*` attributes, NEVER on CSS classes.');
  lines.push('   - JS does NOT set styling properties (`el.style.display = ...` forbidden).');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 🧭 PART 3: COMPONENT SELECTION ROUTER');
  lines.push('');

  // Read component-router.md tables
  const routerPath = path.join(REPO_ROOT, 'docs-mcp', 'component-router.md');
  if (fs.existsSync(routerPath)) {
    const routerText = normalize(fs.readFileSync(routerPath, 'utf8'));
    // Strip header and include the tables
    const bodyMatch = routerText.replace(/^#\s+[^\n]+\n+/, '');
    lines.push(bodyMatch.trim());
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 📦 PART 4: COMPONENT CATALOG & API CONTRACTS');
  lines.push('');

  for (const c of components) {
    lines.push(`### ${c.name}`);
    lines.push(`- **Classification:** \`${c.classification}\` | **Status:** \`${c.status}\``);
    lines.push(`- **Summary:** ${c.summary}`);
    lines.push('');
    if (c.mentalModel) {
      lines.push(c.mentalModel);
      lines.push('');
    }
    if (c.markup) {
      lines.push('#### Minimal HTML Markup & Usage:');
      lines.push(c.markup);
      lines.push('');
    }
    if (c.contract) {
      lines.push('#### Declarative API Contract (Attributes & Events):');
      lines.push(c.contract);
      lines.push('');
    }
    lines.push('---');
    lines.push('');
  }

  lines.push('## 🎨 PART 5: SCSS DESIGN SYSTEM & TOKENS');
  lines.push('');
  lines.push('Ashlar styles are organized in a two-layer structure:');
  lines.push('1. **Core Functional Layer (`ashlar-core.css`)**: Zero tokens, zero colors, zero fonts. Contains only structural transitions, display toggles, and base functional requirements.');
  lines.push('2. **Theme Visual Layer (`ashlar-theme.css`)**: Contains design tokens, mixin recipes, surfaces, layout primitives, and typography.');
  lines.push('');
  lines.push('### Token Architecture (4 Layers):');
  lines.push('```');
  lines.push('1. Brand Tokens      -> --brand-primary: 221 83% 48%; (Bare HSL)');
  lines.push('        ↓');
  lines.push('2. Scale Tokens      -> --size-md: 1rem; --color-neutral-100: ... (Scale plumbing; never read inside mixins)');
  lines.push('        ↓');
  lines.push('3. Vocabulary Tokens -> --bg-base, --bg-elevated, --bg-sunken, --fg-default, --border-subtle, --shadow-resting');
  lines.push('        ↓');
  lines.push('4. Primitive Tokens  -> --color-bg, --color-fg, --color-border, --shadow, --radius, --padding-x, --gap');
  lines.push('                        (The ONLY tokens mixin bodies read and consume!)');
  lines.push('```');
  lines.push('');
  lines.push('### Core SCSS Mixins (`theme/config/mixins/`):');
  lines.push('- `@include card`: Base card surface with border, shadow, and `--color-bg`.');
  lines.push('- `@include btn`, `@include btn-soft`, `@include btn-ghost`, `@include btn-outline`, `@include btn-link` (plus `btn-sm`, `btn-lg`, `btn-group`): Button recipes.');
  lines.push('- `@include pill`, `@include pills`, `@include pills-outline`, `@include pills-segmented`: Pill inputs and pill groups.');
  lines.push('- `@include grid($container: null)`, `@include grid-2($container: null)`, `@include grid-4($container: null)`, `@include grid-auto($min)`, `@include grid-fill($min)`: Responsive grids (pass container name or `true` for `@container`).');
  lines.push('- `@include stack($gap: var(--gap))`, `@include row($gap: var(--gap))`, `@include row-between($gap)`, `@include row-center($gap)`: Flex stack/row primitives.');
  lines.push('- `@include mq-up($name)`, `@include mq-down($name)`, `@include cq-up($name, $container: null)`, `@include cq-down($name, $container: null)`: Media and container breakpoints (`sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `nav`, `narrow`, `compact`, `medium`, `wide`).');
  lines.push('- `@include typography($role)`: Semantic type roles (`display-lg|md|sm`, `heading-lg|md|sm`, `title-md|sm`, `body-lg|md|sm`, `label-md|sm`, `caption`).');
  lines.push('');
  lines.push('### Theming & Scopes:');
  lines.push('- Mode switching: `data-ashlar-mode="dark"` or `data-ashlar-mode="light"` on `<html>` or scoped containers.');
  lines.push('- Density modes: `data-ashlar-density="compact"`, `comfortable`, or `spacious`.');
  lines.push('- Skins: `data-ashlar-skin="glass"`, `outline`, `hairline`, or `enterprise-edge`.');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 🧩 PART 6: COMPOSITE APPLICATION PATTERNS');
  lines.push('');

  for (let i = 0; i < patternDocs.length; i++) {
    const p = patternDocs[i];
    lines.push(`### 6.${i + 1} ${p.name}`);
    lines.push('');
    lines.push(p.text.replace(/^---\n[\s\S]*?\n---\n/, '').trim());
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  lines.push('## 🛠️ PART 7: BUILD COMMANDS & VERIFICATION');
  lines.push('');
  lines.push('```bash');
  lines.push('npm run build:dist         # Sync schemas/events/tokens/changelog and compile dist/ + standalone bundles + tailwind');
  lines.push('npm run build              # Full build: dist + dev-css + demo pages');
  lines.push('npm run dev                # Watch mode (library only)');
  lines.push('npm test                   # Doc links, schema/event/token/changelog/llms checks, and Node unit tests');
  lines.push('npm run sync:schemas       # Regenerate components/*/*.schema.json, IDE metadata, and ashlar-attributes-schema.json');
  lines.push('npm run sync:schemas:check # Report schema drift without writing (exit 1 on drift)');
  lines.push('npm run sync:events        # Regenerate ashlar-events-by-component.json and ashlar-events-index.json');
  lines.push('npm run sync:css-tokens    # Synchronize design token documentation tables');
  lines.push('npm run generate:llms      # Regenerate llms.txt and llms-full.txt');
  lines.push('npm run generate:llms:check # Report llms.txt / llms-full.txt drift without writing');
  lines.push('```');

  return lines.join('\n') + '\n';
}

// -------------------------------------------------------------
// EXECUTION
// -------------------------------------------------------------
const llmsTxtContent = buildLlmsTxt();
const llmsFullTxtContent = buildLlmsFullTxt();

const targetLlmsTxt = path.join(REPO_ROOT, 'llms.txt');
const targetLlmsFullTxt = path.join(REPO_ROOT, 'llms-full.txt');

if (isCheck) {
  let drift = false;
  if (!fs.existsSync(targetLlmsTxt) || normalize(fs.readFileSync(targetLlmsTxt, 'utf8')) !== llmsTxtContent) {
    console.error('❌ Drift detected: llms.txt is out of date. Run `npm run generate:llms` to update.');
    drift = true;
  }
  if (!fs.existsSync(targetLlmsFullTxt) || normalize(fs.readFileSync(targetLlmsFullTxt, 'utf8')) !== llmsFullTxtContent) {
    console.error('❌ Drift detected: llms-full.txt is out of date. Run `npm run generate:llms` to update.');
    drift = true;
  }
  if (drift) {
    process.exit(1);
  }
  console.log('✅ llms.txt and llms-full.txt are up to date.');
  process.exit(0);
}

fs.writeFileSync(targetLlmsTxt, llmsTxtContent, 'utf8');
console.log(`✅ Generated llms.txt (${llmsTxtContent.length} bytes, ${llmsTxtContent.split('\n').length} lines)`);

fs.writeFileSync(targetLlmsFullTxt, llmsFullTxtContent, 'utf8');
console.log(`✅ Generated llms-full.txt (${llmsFullTxtContent.length} bytes, ${llmsFullTxtContent.split('\n').length} lines)`);
