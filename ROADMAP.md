# Ashlar Project Roadmap

> 📌 **Purpose:** Active planning document tracking confirmed upcoming engineering tasks and real-world showcase scenarios. Completed release history lives in [`CHANGELOG.md`](CHANGELOG.md) and [`releases/`](releases/README.md).
> ⚖️ **Core Constraint:** Performance optimizations must never overcomplicate CSS architecture or compromise visual design invariants.

---

## 🚀 Track 1: Performance & Runtime Optimization (Zero CSS Complexity)

*Focus: Clean DOM, event throttling, microtask batching, and elimination of forced layouts without convoluted CSS selector hacks.*

- [ ] **1.1. State Transition Event Gating in [`validate`](components/validate/README.md)**
  - **Context:** `ashlar-validate:valid` and `ashlar-validate:invalid` in [`components/validate/src/validate.js`](components/validate/src/validate.js) currently dispatch on every keystroke, even if the validity state and active error set have not changed since the last character.
  - **Action:** Dispatch `ashlar-validate:valid` or `ashlar-validate:invalid` only on actual state transitions (`valid` ↔ `invalid`, or changes in active error keys), or provide an opt-in flag to avoid flooding the event bus.
  - **Benefit:** Reduces downstream listener executions and CPU wakeups.

- [ ] **1.2. Real-world Core Web Vitals (CWV) & INP Benchmarking**
  - **Context:** Synthetic headless latency benchmarks in [`tests/headless/`](tests/headless/README.md) measure engine-level style recalculations under Puppeteer; real user interaction needs Interaction to Next Paint (INP) tracking.
  - **Action:** Run Chrome DevTools Performance traces on [`demo/admin/`](demo/README.md) to confirm INP remains strictly below the 50ms "Good" threshold.

---

## 🎨 Track 2: Showcase Applications (Real-world Scenarios)

*Focus: Proving the complete Ashlar stack (CSS framework + JS components + reactive data layer) in authentic, realistic business scenarios. Following v3.0.0, full-application reference demos live in separate repositories alongside [Meridian Operations](https://github.com/livenetworks/meridian-operations).*

- [ ] **2.1. E-Commerce Catalog & Checkout Flow**
  - **Components highlighted:** [`filter`](components/filter/README.md), [`search`](components/search/README.md), [`options`](components/options/README.md), [`data-store`](components/data-store/README.md), [`persist`](components/persist/README.md), [`validate`](components/validate/README.md), [`number`](components/number/README.md), [`confirm`](components/confirm/README.md).
  - **Scenario:** Product listing with multi-attribute filtering (facets, price range, categories), shopping cart persisted in IndexedDB, and multi-step checkout form with real-time validation and receipt generation.

- [ ] **2.2. SaaS Analytics & KPI Metrics Dashboard**
  - **Components highlighted:** [`chart`](components/chart/README.md), [`date`](components/date/README.md) (date range pickers), [`stat`](components/stat/README.md) (metric trends, counter animations), [`table`](components/table/README.md) (virtual windowing), [`tabs`](components/tabs/README.md).
  - **Scenario:** Live financial/analytics overview with date presets (Today, 7D, 30D, YTD), trend indicators, and scheduled data polling.

- [ ] **2.3. Kanban Project Management Board**
  - **Components highlighted:** [`sortable`](components/sortable/README.md), [`api-queue`](components/api-queue/README.md), [`modal`](components/modal/README.md), [`dropdown`](components/dropdown/README.md), [`tooltip`](components/tooltip/README.md).
  - **Scenario:** Interactive task board (Backlog, In Progress, Code Review, Done) with drag-and-drop between columns, optimistic UI updates, and offline sync via [`api-queue`](components/api-queue/README.md).
