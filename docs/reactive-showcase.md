# Ashlar Reactive Workspace Showcase

> Interactive reference application (`demo/reactive-showcase/`) demonstrating Ashlar's DOM-first reactive architecture, `data-store`, `data-coordinator`, a custom project coordinator (`ashlar-task-coordinator`), five decoupled consumers, and eleven live verification scenarios (A–K) running against the real compiled bundle.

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

`<section id="workspace-app" data-ashlar-task-coordinator>` encloses one data module and five independent UI consumers:

```mermaid
flowchart TD
    subgraph Workspace["section#workspace-app [data-ashlar-task-coordinator]"]
        Search["input [data-ashlar-search-for='tasks-module']"]
        Filters["ul#filter-status & ul#filter-priority [data-ashlar-filter='tasks-module']"]

        subgraph DataModule["ul#tasks-module [data-ashlar-data-coordinator='tasks'] (hidden)"]
            Store["li#tasks-store [data-ashlar-data-store] (24 inline JSON seed tasks)"]
        end

        List["section#task-list [data-ashlar-list='tasks'][data-ashlar-task-list]"]
        Details["article#task-details [data-ashlar-task-details]"]
        Form["form#task-form [data-ashlar-form][data-ashlar-task-form]"]
        Stats["section#task-statistics [data-ashlar-task-statistics]"]
        Activity["section#task-activity [data-ashlar-task-activity]"]
        Extras["section#task-extras (dynamic consumer mount)"]
    end

    Search -- "id target" --> DataModule
    Filters -- "id target" --> DataModule
    DataModule -- "store.settled -> ashlar-list:set-data" --> List
    List -- "request-select / request-update / ashlar-list:rendered" --> Workspace
    Details -- "request-update / request-delete" --> Workspace
    Form -- "request-create / request-update / request-new" --> Workspace
    Workspace -- "ashlar-data-coordinator:request-*" --> DataModule
    Workspace -- "set-task / data-ashlar-task-*-task" --> Details & Form
    Workspace -- "data-ashlar-task-list-task" --> List
    Workspace -- "set-tasks" --> Stats
    Workspace -- "set-entries" --> Activity & Extras
```

### Component Roles & Multi-Writer Field Ownership

| Component | File | Responsibility | Fields Written |
|---|---|---|---|
| `ashlar-task-coordinator` | [task-coordinator.js](../demo/reactive-showcase/src/app/task-coordinator.js) | Owns `data-ashlar-task-coordinator-selected` & `data-ashlar-task-coordinator-error`, mirrors `data-ashlar-task-*-task`, routes writes to `data-coordinator`, serves snapshots from `data-store`, records bounded 50-entry activity log | Supplies defaults `{ status: 'todo', note: '' }` on create |
| `ashlar-task-list` | [task-list.js](../demo/reactive-showcase/src/app/task-list.js) | Co-mounted with `list`; converts row clicks into `request-select`, inline note changes into `request-update`, and marks selected row `aria-current="true"` | `note` |
| `ashlar-task-details` | [task-details.js](../demo/reactive-showcase/src/app/task-details.js) | Displays selected task via `fill()`, toggles `aria-pressed` on status buttons, gates single-task delete with `confirm` | `status` (plus delete) |
| `ashlar-task-form` | [task-form.js](../demo/reactive-showcase/src/app/task-form.js) | New/edit task form gated by `validate` and hydrated via `ashlarFill` on selection change (never overwritten by background refreshes) | `title`, `description`, `priority`, `assignee`, `due` |
| `ashlar-task-statistics` | [task-statistics.js](../demo/reactive-showcase/src/app/task-statistics.js) | Pure derived functions (`summarize`, `workloadOf`) batched with `createBatcher`, counting every recomputation on `data-ashlar-task-statistics-computed` | Read-only |
| `ashlar-task-activity` | [task-activity.js](../demo/reactive-showcase/src/app/task-activity.js) | Keyed activity timeline rendered via `createBatcher` + `renderList` | Read-only |

---

## 3. Interactive Verification Scenarios (A–K)

Every scenario panel on `demo/reactive-showcase/index.html` runs live operations against the real DOM and IndexedDB stores, measures actual events and DOM mutations, displays observed counters, and restores any modified task state when finished:

| Scenario | What It Exercises & Proves |
|---|---|
| **A. Shared data across components** | Submitting a new task through `ashlar-task-form` persists once in `data-store` and updates `list`, `ashlar-task-statistics`, and `ashlar-task-activity` through real store/coordinator events. |
| **B. Multiple writers on one task** | `ashlar-task-details` updates `status` while `ashlar-task-form` updates `title` on the same task in one block; `data-store` merges both fields so both survive across store, list row, and details. |
| **C. Derived presentation** | Demonstrates ordinary pure JS derived functions in `ashlar-task-statistics`, proving recomputation count (`+1` on a note write, `+1` on changing `data-ashlar-task-statistics-today`, and `+1` total for a synchronous block of multiple writes). |
| **D. Filtering and search** | Applies four combinations of `search` (`"api"`) and `filter` (`status`, `priority`), verifying identical filtered counts across `data-store`, `list`, and `ashlar-task-statistics`. |
| **E. Seeded initialization** | Performs create, update, and delete on a store initialized from inline `<script type="application/json">` seed data (`compare-seeded`), confirming zero stale-seed reads. |
| **F. Unseeded initialization** | Runs the identical CRUD sequence on an initially empty store (`compare-empty`), proving identical state transitions and counts between seeded and unseeded stores. |
| **G. DOM-first interaction** | Includes an interactive Attribute Inspector form that reads and mutates `data-ashlar-task-coordinator-selected` and `data-ashlar-task-statistics-today` via `setAttribute` / `removeAttribute`, driving selection and overdue counts directly through the DOM control plane. |
| **H. Dynamic lifecycle** | Clones and appends extra `ashlar-task-activity` consumers into `#task-extras` at runtime and removes them, confirming automatic initialization, live updates while mounted, and `0` events received after removal. |
| **I. Batching and DOM mutation telemetry** | Executes blocks of 10 and 100 writes while separately counting **data writes**, **store notifications**, **consumer deliveries** (coalesced via `store.settled`), **DOM row creations**, **DOM row removals**, and **DOM row updates** without under-reporting. |
| **J. Focus preservation** | Focuses the inline note `<input>` inside one task row, updates a different task record, and verifies `document.activeElement`, row element identity, and typed input text survive intact. |
| **K. Large datasets (100 / 1,000 / 10,000 records)** | Loads 100, 1,000, and 10,000 records side by side into a **normal** `list` and a **windowed** `list` (`data-ashlar-list-window`), keeping their timings and resident DOM row counts strictly separate and scrolling both cleanly to record 10,000. |
