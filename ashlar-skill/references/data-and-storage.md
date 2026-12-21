# Data Layer, Storage & Network Reference

> **Verified against:** `components/data-store/src/data-store.js`, `components/data-coordinator/src/data-coordinator.js`, `components/api-connector/src/api-connector.js`, `components/api-queue/src/api-queue.js`, `components/ajax/src/ajax.js`, `components/http/src/http.js`, `components/table-coordinator/src/table-coordinator.js`, and `docs/architecture/shared-query.md` (`v3.2.2`).

---

## 1. Decoupled 3-Tier Local-First Data Architecture

Storage, network transport, offline queuing, and transformation are isolated as sibling children inside a single hidden `<ul data-ashlar-data-coordinator>` wrapper:

```html
<!-- VERIFIED v3.2.2 CANONICAL MARKUP -->
<ul id="documents-module"
    data-ashlar-data-coordinator="documents"
    data-ashlar-data-coordinator-mapper="documents"
    hidden>
	<li id="documents"
	    data-ashlar-data-store
	    data-ashlar-data-store-indexes="status,updated_at"
	    data-ashlar-data-store-search-fields="title,author">
		<script type="application/json">[
			{ "id": "doc-1", "title": "Spec", "status": "active", "author": "Ana" }
		]</script>
	</li>
	<li data-ashlar-api-connector
	    data-ashlar-api-base-url="/api"
	    data-ashlar-api-path="/documents"
	    data-ashlar-api-connector-query-debounce="200"></li>
	<li data-ashlar-api-queue></li>
</ul>
```

> **Doc Drift Warning (`docs-mcp/doctrine/data-layer.md:82-85`):** An older example in `docs-mcp/doctrine/data-layer.md` shows `data-ashlar-data-mapper`, `data-ashlar-store-indexes`, `data-ashlar-rest-connector`, `data-ashlar-rest-base-url`, and `data-ashlar-rest-path`. **Those attributes do not exist in v3.2.2 source.** Always use the verified attributes above.

### Optional Sibling Topology ("Present Children Only")

- `data-store` alone (local-only seeded IndexedDB workspace).
- `data-store` + `api-connector` (or `couchdb-connector` / `websocket-connector`) — direct optimistic sync.
- `data-store` + `api-connector` + `api-queue` — offline-first persistent outbox.
- `api-connector` + `websocket-connector` — REST CRUD/queries + live WebSocket pushes.

---

## 2. `data-store` Internals & Invariants (`components/data-store/src/data-store.js`)

| Fact / Contract | Verified Behavior |
| --- | --- |
| **Store name** | Read from `dom.id` (`this._name = dom.id`). Missing `id` logs a dev warning. |
| **Single IndexedDB database** | All stores on a page share one DB (`DEFAULT_DB_NAME` or `data-ashlar-data-store-db`). A conflicting `-db` value on a second store warns and is ignored (`data-store.js:216-223`). |
| **Frozen schema attributes** | `data-ashlar-data-store`, `data-ashlar-data-store-db`, and `data-ashlar-data-store-indexes` are frozen after open (`_markFrozen` writes `data-ashlar-data-store-frozen="<attr>"` for CSS dev diagnostics). |
| **Seed data barrier** | `<script type="application/json">` inside `[data-ashlar-data-store]` resolves `store.ready` immediately while background IDB commit runs. All 4 read methods (`getAll`, `count`, `getById`, `aggregate`) serve the seed consistently, and all write paths queue behind the seed commit. |
| **`isLoaded` vs. `canServe`** | `isLoaded` = full sync landed (cache is authoritative for staleness). `canServe` = records exist to answer reads (a page fetch grants `canServe` without `isLoaded`). `data-ashlar-data-store-no-local-query` forces remote queries. |
| **Typed ID matching** | IndexedDB keys are typed (`7` !== `'7'`). `_getRecord` and `resolveIds` deletes check `_otherKey(id)` when an exact-type key is absent (`data-store.js:133-151,182-185`). |
| **Serialized `_mutationChain` & partial merges** | Concurrent `request-update` calls to different fields of the same record serialize in `_mutationChain` and merge onto the stored record so neither writer overwrites the other. |
| **Coalesced delivery (`store.settled`)** | Read-only Promise getter resolving when all currently queued writes finish (never rejects). `data-coordinator` awaits `store.settled` on the first write event and refreshes bound views **once** per batch. |
| **Encryption at rest (`setCryptoKey`)** | Enabled via `setCryptoKey(secret)` (ESM) or `window.Ashlar.setStorageKey(secret)` (`data-store.js:680`). Encrypts record payload via AES-GCM-256 while preserving `id` in plaintext. **Critical IDB invariant:** `encryptData` runs **before** `db.transaction(...)` opens (`data-store.js:160-170`), because `await`ing Web Crypto inside a live transaction auto-closes it! |
| **Quota & blocked events** | Emits `ashlar-data-store:quota-exceeded` on `QuotaExceededError` and `ashlar-data-store:blocked` when another tab holds an older DB version. |

---

## 3. CSP-Safe Data Mappers (`registerDataMapper`)

Inline `<script data-ashlar-mapper>` tags are deprecated and disabled (CSP / `eval` risk). Register mappers in compiled JS:

```javascript
import { registerDataMapper } from '@livenetworks/ashlar/components/core/index.js';

registerDataMapper('documents', {
	ingress(serverRaw) {
		return {
			id: serverRaw.id,
			title: serverRaw.title,
			updated_at: Date.parse(serverRaw.updated_at) / 1000
		};
	},
	egress(localDb) {
		return {
			title: localDb.title,
			updated_at: new Date(localDb.updated_at * 1000).toISOString()
		};
	}
});
```

`data-coordinator` resolves the mapper name from `data-ashlar-data-coordinator-mapper` or falls back to `this.dom.id` (`data-coordinator.js:105`). Missing mappers fall back to the identity mapper (`r => r`).

---

## 4. Shared Query Architecture (`docs/architecture/shared-query.md`)

**Rule:** *The data source owns the query. Views render what it emits.*

```html
<!-- Controls address the SOURCE ("documents"), NOT the table/list view -->
<input type="search" data-ashlar-search-for="documents" placeholder="Search...">
<ul data-ashlar-filter="documents">...</ul>
<nav data-ashlar-sort="documents">
	<button type="button" data-ashlar-sort-field="updated_at">Updated</button>
</nav>

<!-- Multiple views subscribe to the same source -->
<table id="docs-table" data-ashlar-table data-ashlar-table-source="documents">...</table>
<div data-ashlar-stat="documents"></div>
```

- **Target binding attributes:** `data-ashlar-table-source`, `data-ashlar-list-source`, `data-ashlar-chart-source`, `data-ashlar-stat`, and `data-ashlar-options` (note: `options` is exempt from query narrowing — dropdowns must not shrink when a table is filtered).
- **View-owned pagination:** `offset`, `limit`, and `queryGen` remain on the view (`table` / `list`), composed with the coordinator's active query (`search`, `filters`, `sort`).
- **Active query reads:** `data-coordinator` exposes no public `getQuery()` method or `query-changed` event; read `data-ashlar-data-coordinator-search` / `data-ashlar-data-coordinator-filters` (`URLSearchParams`) directly.
- **Query debounce owner:** `api-connector` owns remote debounce via `data-ashlar-api-connector-query-debounce` (default `200` ms). Paged queries (`offset != null`) are keyed per `(view, offset)` so a second page fetch never cancels the first page's timer or `AbortController` (`api-connector.js:50-60`).
- **What `table-coordinator` actually does (`table-coordinator.js`):** Handles `/` keyboard search focus, wires `[data-ashlar-table-clear]` / `[data-ashlar-table-clear-all]` (checks `[data-ashlar-filter-reset]` sentinels, removes `data-ashlar-filter-values` from range roots, and sends `ashlar-table:request-clear-filters` to SSR tables), and manages `<template data-ashlar-table-empty>` for **plain SSR tables**. It writes no filter indicator (v3.3.0: the active-filter look is CSS, see below) and explicitly does **not** forward data-driven queries (preventing double-fetches).
- **Filter semantics (v3.3.0, `data-store-model.js` `filterRecords`):** exact, case-insensitive match; OR within a key, AND across keys; an array record value matches when any element matches (`matchesFilterValues`). Keys `field[min]` / `field[max]` (`parseRangeFilterKey`) are inclusive numeric bounds on the first value: while a bound is active, a record without a finite number in that field fails, and a blank or non-numeric limit matches nothing. `count(filters)` uses the same function.
- **Range filter roots (v3.3.0):** `<fieldset data-ashlar-filter="<storeId>" data-ashlar-filter-range="number|date">` holding two inputs named `field[min]` / `field[max]`; optional `data-ashlar-filter-unit="s|ms"` (date, default `s`) and `data-ashlar-filter-scale` (number, default `1`; `1048576` = MB → bytes). State `data-ashlar-filter-values="min..max"` is in typed units and drives URL, hash and `persist`. Each change emits two `ashlar-filter:change` events (`field[min]`, `field[max]`, record units; `[]` removes the bound), which `data-coordinator` stores as ordinary keys in `data-ashlar-data-coordinator-filters`. Data-store path only: SSR `ashlar-table`, SSR `list` and the filter's own DOM path ignore range keys and warn once in dev mode.
- **Remote filter contract (`connector-core.js`):** each filter key becomes one query parameter with comma-joined values (`tags=3,7`); range bounds (v3.3.0) arrive as `field[min]=…&field[max]=…` in record units. The server must apply the same semantics: inclusive range bounds where a missing bound is open (v3.3.0), and "any of" matching on array columns (v3.3.0).
- **Active-filter indicator (v3.3.0, CSS only):** a filter root carries `data-ashlar-filter-values` only while active, never empty. CSS lights the trigger whose popover is authored **immediately after it** (`@mixin filter-active-state`; the column funnel gets `table-filter-active`, any other `[data-ashlar-popover-for]` gets `filter-trigger-active`). Author column filter popovers inside the `<th>`: label, sort, funnel button, popover.
- **`ashlar-table` event guard (v3.3.0):** it handles `ashlar-search:change` and (SSR) `ashlar-filter:change` only when they are dispatched on its own root or its own `<table>`, so the bubbled copy from a host nested inside the table (an option search in a column popover) is ignored; a column filter still works because it also dispatches on its target. Give an option-search clear button inside a `<th>` `data-ashlar-search-clear-for="<option list id>"`; a bare `data-ashlar-search-clear` there resolves to the table's own search.

*(Note: SSR tables/lists without `data-ashlar-*-source` still filter/sort/search locally in memory.)*

---

## 5. Optimistic & Offline Write Pipeline

Forms opt into the coordinator write pipeline via `data-ashlar-data-coordinator-scope="<storeId>"`:

- **Never add `data-ashlar-ajax`** to a form carrying `data-ashlar-data-coordinator-scope`. `ajax.js:72-78` warns and skips interception when both appear.
- **`data-coordinator` intercepts native `submit`** at `document` (bubble phase, strictly after `validate`'s form submit gate), calls `preventDefault()`, serializes via `serializeForm`, applies `mapper.egress`, and fans out in parallel:
  1. **Local store write:** Dispatches `ashlar-data-store:request-create` (using `_temp_<uuid>`), `request-update`, `request-delete`, or `request-bulk-delete`.
  2. **Remote write:** If `data-ashlar-api-queue` is present, enqueues in IndexedDB outbox (`ashlar-api-queue:request-enqueue`); otherwise dispatches directly to the connector (`{namespace}:request-{op}`).

### `api-queue` Guarantees (`components/api-queue/src/api-queue.js`)

- **FIFO per `chainKey`:** Uses IndexedDB lease (`LEASE_MS = 60000`) and idempotency key (`X-Idempotency-Key: entryId`).
- **Create ID Remapping:** On `2xx` create response, `resolve-create` / `request-remap` replaces `_temp_<uuid>` with the real server ID on all subsequent queued entries *before* `ack` completes.
- **Retry Backoff:** `[2000, 5000, 15000, 60000, 300000]` ms up to `MAX_ATTEMPTS = 8`, then emits `ashlar-api-queue:failed`.
- **Auth Pause:** `401` / `419` pauses the queue (`ashlar-api-queue:paused` + `auth-required`) while preserving optimistic local writes. Resume via `ashlar-api-queue:request-resume`.
- **Online Override:** `data-ashlar-api-queue-online="true|false"` overrides `navigator.onLine`.

### Honest 3-Stage Write-Lifecycle UX

| Stage | Event Source | Recommended UI Action |
| --- | --- | --- |
| **1. Local commit** | `ashlar-data-store:created` / `updated` / `deleted` | Close modal, update list/table immediately. |
| **2. Server confirmation** | `ashlar-api-connector:created` / `updated` / `deleted` | Show verified success toast. |
| **3. Sync failure / conflict** | `ashlar-api-connector:error` / `ashlar-data-coordinator:error` | `409` → server record wins; deterministic `4xx` on create → discard temp record; `422` → dispatch `ashlar-validate:set-custom` on matching field; network/`5xx` → show persistent/warning toast (queue retains work). |

---

## 6. HTML-Over-The-Wire (`ajax`) & `http` Service

### `ajax` (`components/ajax/src/ajax.js`)

- Intercepts same-origin `<a>` clicks (skipping `#` links, external hosts, modifier clicks, and nested `button`/`input`/`select`/`textarea`/`label`/`summary`/`[role="button"]`/`[data-ashlar-sortable-handle]`) and `<form>` submits (skipping `data-ashlar-data-coordinator-scope` and `e.defaultPrevented`).
- Sends `X-Requested-With: XMLHttpRequest`, `Accept: application/json`, and forwards `<meta name="csrf-token">` as `X-CSRF-TOKEN` (plus `_token` in `FormData`).
- Superseding **GET** requests abort the previous in-flight GET and emit `ashlar-ajax:aborted`. Non-GET mutations are never aborted by a newer GET.
- Expected JSON response: `{ title?: string, content?: { [elementId]: htmlString }, message?: string | { type, title, body } }`.
- Inserts `data.content[id]` via `innerHTML` **verbatim** (server owns escaping/sanitization — see [`./security-and-accessibility.md`](./security-and-accessibility.md)).
- `ui-coordinator` automatically enqueues a toast from `data.message` and closes an enclosing `[data-ashlar-modal]` on `ashlar-ajax:success`.

### `http` (`components/http/src/http.js`)

- Transparently wraps `window.fetch` for request deduplication and abort control. Must load before `include` in `components/index.js`.
- Programmatic API: `window.Ashlar.http.cancel(url)`, `cancelByKey(key)`, `cancelAll()`, `inflight` getter, and `destroy()`.
