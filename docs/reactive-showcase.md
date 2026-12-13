# Ashlar Reactive Workspace Showcase

> Interactive reference application (`demo/reactive-showcase/`) demonstrating Ashlar's DOM-first reactive architecture, `ln-data-store`, `ln-data-coordinator`, a custom project coordinator (`ln-task-coordinator`), five decoupled consumers, and eleven live verification scenarios (A–K) running against the real compiled bundle.

- **Workspace Application:** [demo/reactive-showcase/index.html](../demo/reactive-showcase/index.html)
- **52-Check Reactive Audit Suite:** [demo/reactive-showcase/checks.html](../demo/reactive-showcase/checks.html)
- **Step-by-Step Coordinator Tutorial:** [Building a Custom Coordinator](./custom-coordinator.md)
- **Reactive Architecture Reference:** [Reactive Architecture](./reactive.md)

---

## 1. Building and Running the Showcase

The showcase uses the real compiled Ashlar library (`demo/dist/ashlar.css` and `demo/dist/ashlar.iife.js`) with zero bundler required for the workspace application modules (`demo/reactive-showcase/src/app/*.js`).

```bash
# 1. Build the Ashlar library and demo bundles (if demo/dist/ is not yet built)
npm run build

# 2. Rebuild the reactive showcase stylesheets and checks bundle
#    Outputs: demo/reactive-showcase/dist/workspace.css, showcase.css, showcase.js
node demo/reactive-showcase/build.mjs

# 3. Start the local demo server (http://localhost:3000/reactive-showcase/)
#    or open http://localhost/ln-ashlar/demo/reactive-showcase/index.html via Laragon
npm start
```

Run the automated headless verification suites (requires Chrome or Edge and the local server on `http://localhost/ln-ashlar/demo/`):

```bash
node tests/headless/reactive-workspace.mjs   # End-to-end workspace UI + scenarios A–K
node tests/headless/task-coordinator.mjs     # Coordinator lifecycle & destroy() suite
node tests/headless/reactive-showcase.mjs    # 52-check audit matrix (checks.html)
```

---

## 2. Application Architecture

`<section id="workspace-app" data-ln-task-coordinator>` encloses one data module and five independent UI consumers:

```mermaid
flowchart TD
    subgraph Workspace["section#workspace-app [data-ln-task-coordinator]"]
        Search["input [data-ln-search-for='tasks-module']"]
        Filters["ul#filter-status & ul#filter-priority [data-ln-filter='tasks-module']"]

        subgraph DataModule["ul#tasks-module [data-ln-data-coordinator='tasks'] (hidden)"]
            Store["li#tasks-store [data-ln-data-store] (24 inline JSON seed tasks)"]
        end

        List["section#task-list [data-ln-list='tasks'][data-ln-task-list]"]
        Details["article#task-details [data-ln-task-details]"]
        Form["form#task-form [data-ln-form][data-ln-task-form]"]
        Stats["section#task-statistics [data-ln-task-statistics]"]
        Activity["section#task-activity [data-ln-task-activity]"]
        Extras["section#task-extras (dynamic consumer mount)"]
    end

    Search -- "id target" --> DataModule
    Filters -- "id target" --> DataModule
    DataModule -- "store.settled -> ln-list:set-data" --> List
    List -- "request-select / request-update / ln-list:rendered" --> Workspace
    Details -- "request-update / request-delete" --> Workspace
    Form -- "request-create / request-update / request-new" --> Workspace
    Workspace -- "ln-data-coordinator:request-*" --> DataModule
    Workspace -- "set-task / data-ln-task-*-task" --> Details & Form
    Workspace -- "data-ln-task-list-task" --> List
    Workspace -- "set-tasks" --> Stats
    Workspace -- "set-entries" --> Activity & Extras
```

### Component Roles & Multi-Writer Field Ownership

| Component | File | Responsibility | Fields Written |
|---|---|---|---|
| `ln-task-coordinator` | [ln-task-coordinator.js](../demo/reactive-showcase/src/app/ln-task-coordinator.js) | Owns `data-ln-task-coordinator-selected` & `data-ln-task-coordinator-error`, mirrors `data-ln-task-*-task`, routes writes to `ln-data-coordinator`, serves snapshots from `ln-data-store`, records bounded 50-entry activity log | Supplies defaults `{ status: 'todo', note: '' }` on create |
| `ln-task-list` | [ln-task-list.js](../demo/reactive-showcase/src/app/ln-task-list.js) | Co-mounted with `ln-list`; converts row clicks into `request-select`, inline note changes into `request-update`, and marks selected row `aria-current="true"` | `note` |
| `ln-task-details` | [ln-task-details.js](../demo/reactive-showcase/src/app/ln-task-details.js) | Displays selected task via `fill()`, toggles `aria-pressed` on status buttons, gates single-task delete with `ln-confirm` | `status` (plus delete) |
| `ln-task-form` | [ln-task-form.js](../demo/reactive-showcase/src/app/ln-task-form.js) | New/edit task form gated by `ln-validate` and hydrated via `lnFill` on selection change (never overwritten by background refreshes) | `title`, `description`, `priority`, `assignee`, `due` |
| `ln-task-statistics` | [ln-task-statistics.js](../demo/reactive-showcase/src/app/ln-task-statistics.js) | Pure derived functions (`summarize`, `workloadOf`) batched with `createBatcher`, counting every recomputation on `data-ln-task-statistics-computed` | Read-only |
| `ln-task-activity` | [ln-task-activity.js](../demo/reactive-showcase/src/app/ln-task-activity.js) | Keyed activity timeline rendered via `createBatcher` + `renderList` | Read-only |

---

## 3. Interactive Verification Scenarios (A–K)

Every scenario panel on `demo/reactive-showcase/index.html` runs live operations against the real DOM and IndexedDB stores, measures actual events and DOM mutations, displays observed counters, and restores any modified task state when finished:

| Scenario | What It Exercises & Proves |
|---|---|
| **A. Shared data across components** | Submitting a new task through `ln-task-form` persists once in `ln-data-store` and updates `ln-list`, `ln-task-statistics`, and `ln-task-activity` through real store/coordinator events. |
| **B. Multiple writers on one task** | `ln-task-details` updates `status` while `ln-task-form` updates `title` on the same task in one block; `ln-data-store` merges both fields so both survive across store, list row, and details. |
| **C. Derived presentation** | Demonstrates ordinary pure JS derived functions in `ln-task-statistics`, proving recomputation count (`+1` on a note write, `+1` on changing `data-ln-task-statistics-today`, and `+1` total for a synchronous block of multiple writes). |
| **D. Filtering and search** | Applies four combinations of `ln-search` (`"api"`) and `ln-filter` (`status`, `priority`), verifying identical filtered counts across `ln-data-store`, `ln-list`, and `ln-task-statistics`. |
| **E. Seeded initialization** | Performs create, update, and delete on a store initialized from inline `<script type="application/json">` seed data (`compare-seeded`), confirming zero stale-seed reads. |
| **F. Unseeded initialization** | Runs the identical CRUD sequence on an initially empty store (`compare-empty`), proving identical state transitions and counts between seeded and unseeded stores. |
| **G. DOM-first interaction** | Includes an interactive Attribute Inspector form that reads and mutates `data-ln-task-coordinator-selected` and `data-ln-task-statistics-today` via `setAttribute` / `removeAttribute`, driving selection and overdue counts directly through the DOM control plane. |
| **H. Dynamic lifecycle** | Clones and appends extra `ln-task-activity` consumers into `#task-extras` at runtime and removes them, confirming automatic initialization, live updates while mounted, and `0` events received after removal. |
| **I. Batching and DOM mutation telemetry** | Executes blocks of 10 and 100 writes while separately counting **data writes**, **store notifications**, **consumer deliveries** (coalesced via `store.settled`), **DOM row creations**, **DOM row removals**, and **DOM row updates** without under-reporting. |
| **J. Focus preservation** | Focuses the inline note `<input>` inside one task row, updates a different task record, and verifies `document.activeElement`, row element identity, and typed input text survive intact. |
| **K. Large datasets (100 / 1,000 / 10,000 records)** | Loads 100, 1,000, and 10,000 records side by side into a **normal** `ln-list` and a **windowed** `ln-list` (`data-ln-list-window`), keeping their timings and resident DOM row counts strictly separate and scrolling both cleanly to record 10,000. |
