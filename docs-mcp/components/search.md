---
name: search
classification: simple
status: stable
domain: frontend
summary: Two-host search primitive that drives target state attributes and coordinates list filtering and remote queries.
source: components/search/src/search.js
tags: [search, filter, dom-filtering, attribute-bridge]
---

# 🔍 search

> **Classification:** 🟢 Simple component / Search Primitive (Layer 1 - Two-Host Attribute Bridge)  
> Applied via a two-host bridge: an `<input type="search" data-ashlar-search-for="targetId">` controls an element
> (`data-ashlar-search id="targetId"`). Typing fires native `input` events that write `target.setAttribute('data-ashlar-search', input.value)`.
> A `MutationObserver` on the target observes attribute changes, matches items against search tokens, and adds `data-ashlar-search-hide`
> and `.hidden` to non-matching elements. Clicking `[data-ashlar-search-clear]` sets `data-ashlar-search=""` and clears the input.

---

## 1. Core Behavior & Responsibility

The `search` component is a decoupled search primitive implemented using the **Two-Host / Attribute Bridge Architecture**. It splits search functionality into two distinct roles:
1. **Control Role (`data-ashlar-search-for="targetId"`)**: Sits on the input or wrapper, capturing user keystrokes, managing the clear button, and writing the search term into the target's `data-ashlar-search` attribute.
2. **State Host Role (`data-ashlar-search="term"`)**: Sits on the target element (table, list, container). It observes its own attribute changes via `MutationObserver`, syncs matching controls, dispatches `ashlar-search:change`, and runs tokenized DOM filtering if not prevented.

*   **Dual Search Operations (Local vs Remote):**
    *   **Local DOM Filtering (Markup Search):** Instant per-keyup text matching. Matches stay visible, non-matching elements receive `data-ashlar-search-hide="true"`.
    *   **Remote API Search:** Dispatches `ashlar-search:change` on the target; a coordinator (e.g. `ashlar-table-coordinator`) intercepts it and issues the remote fetch.
*   **Tokenized AND Matching & Text Caching:** Matches whitespace-separated tokens order-independently using substring tests (`indexOf`). Searchable text per item is cached dynamically (`_ashlarSearchText`) to guarantee $O(1)$ per-item lookups on keystrokes, and automatically invalidated via `MutationObserver` on DOM/text mutations.
*   **Exempt & Subtree Exclusion (`data-ashlar-search-exclude`):**
    *   On an **item root**: The item is completely exempt from filtering (always visible, never hidden).
    *   On a **descendant**: That subtree is omitted from search text calculation.
*   **Cancelable Change Event:** Emits `ashlar-search:change` on the target. External components (`ashlar-table`, `data-store`, or `ashlar-table-coordinator`) call `event.preventDefault()` to handle custom filtering.
*   **Deep-link / Form Restore Support:** Pre-filled `data-ashlar-search` attributes on the target seed the initial state safely via `queueBoot`.

### Backend Search Contract: Whitespace & Wildcard Handling

When building backend APIs (e.g. `api.php`, REST endpoints, or SQL/NoSQL services) for remote search, the server **must mirror** the client-side tokenized contract:

1. **Whitespace Tokenization (`AND` Logic):** Split the query string on whitespace (`\s+`). Every token must match somewhere within the record (order-independent).
2. **Wildcard Conversion (`*` to `%` or `.*`):** Convert user-typed asterisks (`*`) into SQL `%` or Regex `.*`.
3. **Multi-Field Matching (`OR` per token):** A single token matches if it appears in *any* of the searchable fields (e.g., `title`, `department`, `tags`). All tokens must match (`AND` across tokens).

#### Reference PHP / SQL Implementation:
```php
$search = isset($_GET['search']) ? trim($_GET['search']) : (isset($_GET['q']) ? trim($_GET['q']) : '');
if ($search !== '') {
    // 1. Split by whitespace into independent tokens
    $tokens = preg_split('/\s+/', $search, -1, PREG_SPLIT_NO_EMPTY);
    $searchFields = ['title', 'department', 'owner', 'tags'];

    foreach ($tokens as $token) {
        // 2. Convert wildcard '*' to SQL '%' and normalize
        $tokenPattern = '%' . str_replace('*', '%', $token) . '%';
        $tokenPattern = preg_replace('/%+/', '%', $tokenPattern);

        // 3. Match across columns (OR per field, AND between tokens)
        $fieldClauses = [];
        foreach ($searchFields as $field) {
            $fieldClauses[] = "$field LIKE ?";
            $params[] = $tokenPattern;
        }
        $where[] = '(' . implode(' OR ', $fieldClauses) . ')';
    }
}
```

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT hold JS references between control and target:** Communication is strictly attribute-driven.
> - **Does NOT filter memory stores directly:** Consumers (`ashlar-table`, `list`, `data-store`) handle their own datasets via `ashlar-search:change`.
> - **Does NOT apply inline CSS display styles:** Toggles `data-ashlar-search-hide="true"`. CSS rules handle visibility.
> - **Does NOT perform HTTP requests:** Server communication is delegated to coordinators or consumer components.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Instant Local DOM Filter)

Recommended visual wrapper with ``:

```html
<search aria-label="Search items">
    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
    <input type="search" 
           placeholder="Search items..." 
           data-ashlar-search-for="items-list" 
            
           aria-label="Search items">
    <button type="button" data-ashlar-search-clear aria-label="Clear search">
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
    </button>
</search>

<ul id="items-list" data-ashlar-search="">
    <li>Item Alpha</li>
    <li>Item Beta</li>
    <li data-ashlar-search-exclude>Pinned Header (Always Visible)</li>
</ul>
```

### Variant 1: Deep Sub-Element Filtering (`data-ashlar-search-items`) & Exclusion

Targets specific descendant elements inside tables or complex trees:

```html
<search aria-label="Search users">
    <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
    <input type="search" 
           placeholder="Search users..." 
           data-ashlar-search-for="user-table" 
           
           aria-label="Search users">
    <button type="button" data-ashlar-search-clear aria-label="Clear search">
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
    </button>
</search>

<table id="user-table" data-ashlar-search="" data-ashlar-search-items="tbody tr" data-ashlar-search-fields="name,role">
    <thead>
        <tr><th>Name</th><th>Role</th><th>Actions</th></tr>
    </thead>
    <tbody>
        <tr>
            <td>Alice Smith</td>
            <td>Admin</td>
            <td data-ashlar-search-exclude><button type="button">Delete</button></td>
        </tr>
        <tr>
            <td>Bob Jones</td>
            <td>User</td>
            <td data-ashlar-search-exclude><button type="button">Delete</button></td>
        </tr>
    </tbody>
</table>
```

### Variant 2: SSR Table Search Without `ashlar-table` (REQUIRED shape)

When a table's rows are already printed in `<tbody>` by the server and the
only interaction is text search — no sort, no column filters, no
data-driven mode — `search` binds directly to the `<table>`. `data-ashlar-table`
is absent.

```html
<header class="ashlar-table__toolbar">
    <search aria-label="Product search">
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
        <input type="search" data-ashlar-search-for="demo-table" aria-label="Search products">
        <button type="button" data-ashlar-search-clear aria-label="Clear search">
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
        </button>
    </search>
</header>

<!-- data-ashlar-persist: the term survives a page reload. Drop it when the
     search should start empty every visit. -->
<table data-ashlar-search="" data-ashlar-search-items="tbody tr" data-ashlar-persist id="demo-table">
    ...
</table>
```

Three rules:
1. `data-ashlar-search` sits on the `<table>` itself, never a wrapper `<div>` — `data-ashlar-table` is absent.
2. `data-ashlar-search-items="tbody tr"` is required — without it, `_apply()` falls back to `dom.children` (thead/tbody, not rows); it must be `tbody tr`, not bare `tr`, or the header row itself gets `data-ashlar-search-hide`.
3. The toolbar is a `<header class="ashlar-table__toolbar">`, a sibling of the `<table>` — never a `<tr><th colspan="N">` row inside `<thead>`. Only that wrapper gets the compact toolbar layout.

See `demo/admin/src/pages/table.html` for the live reference. The moment the
table also needs column filters (`data-ashlar-table-filter-col`) or data-driven
rows (`data-ashlar-table-source`), `data-ashlar-table` goes on the wrapper and
[`ashlar-table`](./table.md) owns search instead — the two shapes never
combine on the same target, since `ashlar-table` calls `preventDefault()`
unconditionally on `ashlar-search:change`, which (via event bubbling) supersedes
`search`'s own DOM-filter path.

### Search Clear Variants (`data-ashlar-search-clear`)

Clear triggers work universally without external coordinators:

1. **Inside `<search>` Chrome (Sibling to Input):**
```html
<search aria-label="Search users">
    <input type="search" placeholder="Search..." data-ashlar-search-for="user-table">
    <button type="button" data-ashlar-search-clear aria-label="Clear search">
        <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
    </button>
</search>
```

2. **Inside Empty State (Target Container):**
```html
<ul id="items-list" data-ashlar-search="">
    <li class="empty-state">
        <p>No results found.</p>
        <button type="button" data-ashlar-search-clear>Clear search</button>
    </li>
</ul>
```

3. **Remote / Detached Clear Button:**
```html
<button type="button" data-ashlar-search-clear-for="user-table">Reset Search</button>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-search-for` | Control (Input / Label) | String | — | Target element ID to drive search state on. |
| `data-ashlar-search` | Target (State Host) | String | `""` | Search term state. Single source of truth. |
| `data-ashlar-search-items` | Target (State Host) | String | `null` | Optional CSS selector (e.g. `tbody tr`) targeting items instead of direct children. |
| `data-ashlar-search-fields` | Target (State Host) | String | `null` | Comma-separated list of fields forwarded in `event.detail.fields`. |
| `data-ashlar-search-exclude` | Item root or descendant | Flag | — | On item root: exempt from filtering (always visible). On descendant: subtree omitted from search text. |
| `data-ashlar-search-clear` | Button | Flag | — | Universal clear button (inside control wrapper or inside target empty state). Clears input and resets target state. |
| `data-ashlar-search-clear-for` | Button | String | — | Remote clear button referencing target element ID. Clears linked input and resets target state. |
| `data-ashlar-search-hide` | Target Children | Boolean | `false` | State attribute added to non-matching DOM elements (`"true"`). |
| `data-ashlar-hash` | Target / Control | String (Optional) | — | Opt-in. Synchronizes search query to URL hash fragment (e.g. `#users-search:john`). Value is custom namespace; if empty defaults to `[targetId]-search`. |
| `data-ashlar-query` | Target / Control | String (Optional) | — | Opt-in. Synchronizes search query to URL query string (`?q=term` or `?search=term`). Value specifies query parameter name (defaults to `'q'` or `'search'`). Interoperable with browser back/forward (`popstate`) and keeps hash free for modals/tabs. |
| `data-ashlar-persist` | Target (State Host) | String (Optional) | — | **Recommended.** Stores the term in `localStorage` and restores it before boot; omit it only when the search must start empty on every visit. Goes on `[data-ashlar-search]`, never on the input. The target needs an `id`, or give the attribute an explicit key (`data-ashlar-persist="key"`). An empty term removes the entry rather than storing `""`. Stored key format: `ashlar:{id}:data-ashlar-search` (global by default); add `data-ashlar-persist-scope="page"` to opt into page-scoping, which stores `ashlar:{id}:{pathname}:data-ashlar-search`. No effect while `data-ashlar-hash` is active — hash wins, never double-written. |
| `data-ashlar-persist-scope` | Target (State Host) | `"page"` | Absent (global) | Opt-in, independent attribute. Scopes the persisted key to the current URL pathname. |

Boot precedence when more than one source carries a term: `data-ashlar-hash` wins first (persist is skipped entirely while hash is active — never double-written), then `data-ashlar-query` (reads `queryGet`), then `data-ashlar-persist` (restored via `persist`'s sink before the target's own component instance is constructed), then the term authored on the target.

### Programmatic JS API

| Instance | Property / Method | Description |
|---|---|---|
| `element.ashlarSearchControl` (Control) | `targetId`, `input`, `destroy()` | Manages input and clear button. |
| `element.ashlarSearch` (State Host) | `term`, `nsKey`, `hashEnabled`, `_apply()`, `destroy()` | Owns true search state, URL hash sync, dispatches events, and performs DOM filtering. |


### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-search:change` | Emits | Yes | Dispatched when search term updates. `preventDefault()` skips default DOM show/hide. | `{ term: string, tokens: string[], targetId: string, fields: string[]\|null }` |

---

## 4. CSS Styling & Behavioral Concept

Visual styling relies on standard SCSS mixins and state attribute selectors:

```scss
// Visual wrapper styling
search:has(> input[type="search"]) {
    @include search;
}

// Hiding non-matching elements
[data-ashlar-search-hide="true"] {
    display: none !important;
}
```

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **Input Labeling:** Always provide `aria-label` or wrapping `<label>` for input fields.
- **Clear Action:** Clear trigger must be a `<button type="button">` with `aria-label="Clear search"`.
- **Decorative Icons:** Decorative SVG icons require `aria-hidden="true"`.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Using `data-ashlar-search="targetId"` on inputs:** `data-ashlar-search` is the state attribute on the target. Controls must use `data-ashlar-search-for="targetId"`.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Control as Control [data-ashlar-search-for]
    participant Target as Target [data-ashlar-search]
    participant Consumer as Consumer (ashlar-table)

    User->>Control: Type search string
    Control->>Target: setAttribute('data-ashlar-search', rawTerm)
    Target->>Target: MutationObserver catches change (_syncAttribute)
    Target->>Target: _syncControls(rawTerm)
    Target->>Consumer: dispatchCancelable 'ashlar-search:change' { term, tokens, fields }

    alt Cancelled via event.preventDefault() (Remote Search / ashlar-table)
        Consumer-->>Target: Prevent default DOM filtering
        Consumer->>Consumer: Filter own records
    else Default Local DOM Filtering
        Target->>Target: Tokenized AND match across child nodes (excluding exclude subtrees)
        Target->>Target: Set data-ashlar-search-hide="true" on non-matching items
    end
```

---

## 7. Related Components

- [`table.md`](./table.md) — Table component that intercepts search events directly in SSR mode; in data-driven mode `ashlar-table-coordinator` intercepts them on the table's behalf.
- [`table-coordinator.md`](./table-coordinator.md) — Coordinator connecting search controls with table data stores.
