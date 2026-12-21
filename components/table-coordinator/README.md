# ashlar-table-coordinator

> Applied to a wrapper element (`<div data-ashlar-table-coordinator>`) enclosing a table, search controls, and filter popovers. It listens for `ashlar-filter:change` within its host to resync the plain-table empty state, intercepts `click` on `[data-ashlar-table-clear]` to reset search inputs and uncheck filter checkboxes, and captures page `'/'` `keydown` to focus the search input. It acts strictly as a Layer 2 mediator, never rendering table rows or holding query caches.

A zero-dependency, per-instance, host-scoped coordinator component that wires external search hosts (`search`), column filter popovers (`filter`), and clear button triggers to a single `ashlar-table`.

`ashlar-table` itself is a Layer 1 primitive: it manages internal data state, virtual scroll rendering, pagination/windowing cache, row template cloning, cell formatting, and selection DOM state. `ashlar-table-coordinator` is the Layer 2 policy and mediator that wires external UI controls to `ashlar-table`.

---

## 🧭 Philosophy & Architecture

1. **Layer Separation.** `ashlar-table` manages its own internal table state and DOM subtree only — no external DOM querying, no external input mirroring, and no visual indicator class toggles on header buttons. `ashlar-table-coordinator` handles all project UI wiring on top.
2. **Host-Scoped, Per-Instance.** The coordinator is a real component: `[data-ashlar-table-coordinator]` is a **required wrapper**. Its handlers are bound to its own host element (`self.dom`), not `document`. The table, its `[data-ashlar-filter]` popovers, and its clear button(s) must all be descendants of the same coordinator host — outside its own subtree, the coordinator does not exist and does not look.
3. **Event-Driven Communication.** Communication with `ashlar-table` occurs strictly via CustomEvents (`ashlar-table:set-search`, `ashlar-table:set-filter`, `ashlar-table:request-clear-filters`).

**Breaking change:** a data-driven table's search/filter/clear-all only works when wrapped in `[data-ashlar-table-coordinator]`. There is no page-wide fallback — the coordinator does not resolve a table by scanning the whole document.

---

## 🛠️ Declarative API & Wire Contract

| Target / Trigger | Event / Trigger | Behavior |
| :--- | :--- | :--- |
| `[data-ashlar-filter="tableId"]` (delivered by `filter`) | `ashlar-filter:change` | Resolves the target table in the host and resyncs the plain-table empty state; the funnel's look is CSS (see below). |
| `[data-ashlar-table-clear]`, `[data-ashlar-table-clear-all]` | `click` | Resolves the table structurally within this host, symmetrically clears the linked search input and `data-ashlar-search` source attribute, checks filter reset checkboxes, removes `data-ashlar-filter-values` from range roots (which resets their inputs), and dispatches `ashlar-table:request-clear-filters` to SSR tables. |
| Document | `keydown` (`'/'`) | Focuses the search input inside the active coordinator wrapper on the page (or the first `[data-ashlar-search-for]` if none). Safely ignored when focus is in an input, textarea, or `isContentEditable` surface. |

---

## ⚡ Consumed & Dispatched Events

### Consumed Events
- `ashlar-filter:change` (on `self.dom`)
- `click` (on `self.dom` — targets `[data-ashlar-table-clear]` and `[data-ashlar-table-clear-all]`)
- `keydown` (`document` — key `'/'`, the sole document-level exception, see below)

### Dispatched Events
- `ashlar-table:request-clear-filters` (Target: the SSR table inside this host, Payload: `{ table }`)

---

## 🔧 Internals

Source: `components/table-coordinator/src/table-coordinator.js`. This is a real per-instance component: `AshlarTableCoordinator(dom)` calls `_bindEvents(self)`, which attaches listeners to `self.dom` and cleans them up symmetrically on `destroy()`.

### Column-filter indicator

The funnel's active look is pure CSS: `[data-ashlar-table-col-filter]:has(+ [data-ashlar-popover] [data-ashlar-filter-values])`, applied by `@mixin table-filter` → `table-filter-active`. Author the filter popover immediately after the funnel button, inside the `<th>`. The coordinator writes nothing on the button.

### Clear

A `click` on `[data-ashlar-table-clear]` / `[data-ashlar-table-clear-all]` resolves the table structurally: `clearBtn.closest('[data-ashlar-table]')`, falling back to `dom.querySelector('[data-ashlar-table]')` — always scoped to this host. It then runs: (1) blank the linked search input and set `data-ashlar-search=""` on the source host, (2) check each linked filter popover's `[data-ashlar-filter-reset]` and fire a bubbling `change` (range roots lose `data-ashlar-filter-values` instead, which resets their inputs and emits the empty bounds), (3) dispatch `ashlar-table:request-clear-filters` if the table is an SSR table.

### `/` focus shortcut

The sole deliberate exception to host-scoping. It remains a single `document`-level `keydown` listener registered once at module scope (outside `AshlarTableCoordinator`/`_bindEvents`) — a page-level keyboard affordance, not coordination between a host and its children. Registering it per-instance would fire it once per coordinator on the page. It focuses the search input inside the active `[data-ashlar-table-coordinator]` wrapper, or the first `[data-ashlar-search]` on the page if none. Author the toolbar search before the table: a column filter popover's option search sits inside the `<th>`, so it would otherwise be the first match. Ignored when focus is already in an `INPUT`/`TEXTAREA`, `isContentEditable` surface (e.g. `editor`), or when the event was already `defaultPrevented`.

### Multi-coordinator isolation

Each `AshlarTableCoordinator(dom)` instance closures its handlers over its own `dom`; `addEventListener` on a specific host node only fires for events whose bubble path passes through that node. Two coordinator hosts on the same page cannot see each other's descendants' events — no shared/global state exists to leak. The `/` shortcut is the sole intentional exception to this isolation — it is document-scoped by design.
