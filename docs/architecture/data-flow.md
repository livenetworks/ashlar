# Data flow architecture

> Cross-component philosophy for how data moves through Ashlar.
> Component-specific attributes, events, payloads, and APIs live in each
> component's `components/{component}/README.md`. This document is
> the rules that span them.

---

## 1. The four concerns

Components separate by concern:

| # | Concern  | Component(s)                                                                        | Owns                                                                                                             |
|---|----------|--------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------|
| 1 | Data     | `data-store`, `data-coordinator`, `ashlar-*-connector`, `api-queue` (optional)   | Local cache, query engine, remote sync, and the write fan-out that dispatches to cache + transport in parallel   |
| 2 | Render   | `ashlar-table`, `list`, other renderers                                               | Visual presentation of records, bound to a store via the coordinator's view-binder attributes                    |
| 3 | Submit   | `form`, `confirm`, `http`                                                    | Form population, RESTful action rewriting, native serialization contract, HTTP transport service, two-click confirm |
| 4 | Validate | `validate`                                                                         | Field-level validity + error display + submit gate                                                                |

**The rule.** Each concern owns its scope. Other concerns ask via events,
never reach in.

Two flows cross the concerns:

- **Read.** A renderer binds to a coordinator by name (`data-ashlar-table-source`,
  `data-ashlar-list-source`, `data-ashlar-chart-source`, `data-ashlar-options`,
  `data-ashlar-stat`) and dispatches its
  own `request-data` intent. The coordinator that owns the matching name
  resolves it against its store's query engine, or against its connector when it has no store, and delivers
  `ashlar-{kind}:set-data`. The renderer draws.
- **Write.** A scoped form (`data-ashlar-data-coordinator-scope`) — or a coordinator-
  namespaced `request-create`/`-update`/`-delete`/`-bulk-delete` event for
  non-form writes — reaches `data-coordinator`, which claims it,
  serializes it, and fans out in parallel: an optimistic write to the store,
  and, independently, a transport call to the connector or the offline
  queue. The server's response reconciles the cache with an ordinary update
  event — there is no separate confirm/revert step.

What this rules out:

- A renderer talking to `fetch` directly (transport is the coordinator/
  connector's job).
- A form serializing itself or writing to the cache (claiming and
  dispatching the write is `data-coordinator`'s job — see §4.5).
- Application code running `Array.prototype.sort` over records fetched from
  a store (the query engine is the data concern — see §2.1).
- The store scanning the DOM at runtime to find its renderers (it only fans
  out on its own element — see §4.3 for what the coordinator's view-binder
  does instead).

---

## 2. Concern responsibilities

### 2.1 Data — `data-store` + `data-coordinator`

**Owns.** `data-store`: an IndexedDB-backed local cache per resource,
declared with the marker attribute `data-ashlar-data-store` and identified by its
`id`. Query engine — `getAll(options)`,
`getById`, `count`, `aggregate` — with sort / filter / search / limit applied
**client-side over the cache**. Optimistic writes on
`ashlar-data-store:request-create` / `-update` / `-delete` / `-bulk-delete` — the
record lands in IndexedDB immediately and the store fans out
`ashlar-data-store:created` / `-updated` / `-deleted` on its own element (no DOM scan
— see §4.3). A pending create carries only a `_temp_<uuid>` id; there is no
`_pending` flag.

`data-coordinator`: the mediator. Claims scoped form submits
(`data-ashlar-data-coordinator-scope`) or coordinator-namespaced request events, serializes
and maps the payload, and fans out from one synchronous handler to the store
(local write, when a store child exists) and, independently, to the transport layer (`ashlar-*-connector`
directly, or `api-queue`'s outbox when present). Reconciles server
responses with an ordinary `ashlar-data-store:request-update` (id-swap on create — no
separate confirm/revert method). Delivers live data to bound view components
— see §2.2.

**Does NOT own.** DOM presentation. Form serialization shape decisions
beyond the native `action`/`method` contract. The UI controls that produce
sort/filter/search input (intent).

**Intent vs execution.** UI components like `sort`, `filter`,
and `search` produce **intent** — which column to sort by, which filter
to apply, what to search for — via `ashlar-table:request-data` /
`ashlar-list:request-data`. The coordinator resolves the request against its
store's `getAll()`, or its connector when it has no store, and delivers the result; the store runs the actual
query against the cache. The split is general: intent is a UI concern,
execution is a data concern.

### 2.2 Render — `ashlar-table`, `list`, and other renderers

**Owns.** Cloning a `<template>` per record and filling it via
`data-ashlar-table-cell-attr` and `{{ field }}` text-node substitution — see §5.
Virtual scrolling for large sets. Empty, loading, and error templates.
Translation of UI events (column click → sort intent, search input → search
intent) into an `ashlar-table:request-data` / `ashlar-list:request-data` payload.

**Does NOT own.** The data itself — the renderer is stateless about records
and receives a fresh array on every `ashlar-{kind}:set-data`. The query engine.
Network calls.

> **Windowed views.** A windowed view (`data-ashlar-table-window`, `data-ashlar-list-window`)
> holds a bounded sparse row cache (`createWindowCache`) keyed by logical index and
> draws placeholders (empty items/rows) for indices not yet loaded. When scrolling
> reaches an unloaded page, the view dispatches `request-data` with
> `offset`/`limit`/`queryGen` and the coordinator resolves the page.

A renderer binds to a coordinator by attribute —
`data-ashlar-table-source="<name>"` on `[data-ashlar-table]`, or
`data-ashlar-list-source="<name>"` on `[data-ashlar-list]`. On mount, and on
every sort/filter/search change, the renderer dispatches
`ashlar-table:request-data` / `ashlar-list:request-data` at itself; the coordinator
whose name matches `<name>` (guarded by an ownership check, so
multiple coordinators on one page never cross-serve) resolves the query and
dispatches `ashlar-{kind}:set-data` — or `ashlar-{kind}:set-loading` while the store
hasn't finished loading yet. The same binder vocabulary covers
`data-ashlar-options="<name>"` on a `<select>` (served via
`ashlar-options:set-data`) and `data-ashlar-stat="<name>"` on any inline
element (served via `ashlar-stat:set-count`). **The renderer is reactive to a
stream, not a puller of state.**

### 2.3 Submit — `form`, `confirm`, `http`

**Owns.** Form population (`form.fill` / `.reset`, triggered by `ashlar-fill`
— see §5.7). RESTful action rewriting for edit mode
(`data-ashlar-form-action-edit`, `_method` spoofing). Native form attributes
(`action`, `method`) are the request contract — no JS configuration.
Two-click confirm UX for destructive actions (`confirm` arms on first
click, executes on second). HTTP transport as a standalone service
(`http` consumes `ashlar-http:request` events and dispatches
`ashlar-http:success` / `ashlar-http:error` — independent of the data-layer
connectors in §2.1).

**Does NOT own.** Local cache state. Serialization or dispatch of the write
— `form` never intercepts submit and never calls `serializeForm`; that is
`data-coordinator`'s job once a valid submit bubbles to it (`validate`
owns blocking the invalid case — see §2.4). Sort / filter / search input
interpretation.

### 2.4 Validate — `validate`

**Owns.** Field-level validity tracking via the native Constraint Validation
API (`required`, `pattern`, `minlength`, etc.) plus custom server-error
injection via `ashlar-validate:set-custom`. The submit gate: the first
`data-ashlar-validate` field on a form injects `novalidate` and attaches the
form's own `submit` listener — on every method, GET included — which
dispatches `ashlar-validate:request-validate` to collect invalid fields; if any
exist it blocks submission and focuses the first one. A valid submit is left
native for `data-coordinator` (or plain HTML) to claim next. Field-level
error message display (`data-ashlar-validate-errors` / `data-ashlar-validate-error`).

**Does NOT own.** Form submission claiming, serialization, transport.
Knowledge of records or stores.

---

## 3. The write pipeline

Every write reaches `data-coordinator`, which fans it out to the local
cache and the transport layer **in parallel from one synchronous handler** —
neither branch is gated on the other. This is the heart of the data layer:
it is what makes Ashlar local-first.

```mermaid
stateDiagram-v2
    [*] --> Submit: user submits (data-ashlar-data-coordinator-scope)
    Submit --> ValidateGate: validate's own submit listener
    ValidateGate --> [*]: invalid (block, focus first field)
    ValidateGate --> Claim: valid, submit left native

    Claim --> FanOut: data-coordinator preventDefault()<br/>+ serializeForm()
    FanOut --> StoreWrite: ashlar-data-store:request-create/-update/-delete/-bulk-delete
    StoreWrite --> ViewRefresh: store fans out ashlar-data-store:created/-updated/-deleted<br/>coordinator re-serves bound views

    FanOut --> QueueAbsent: no api-queue child
    FanOut --> QueueEnqueue: api-queue child present

    QueueAbsent --> Connector: ashlar-api-connector:request-create/-update/-delete
    Connector --> Success2xx: 2xx
    Connector --> ErrorAuth: 401 / 419
    Connector --> ErrorTransient: 0 (network) / 5xx
    Connector --> ErrorDeterministic: 409 (update) / other 4xx / 3xx

    Success2xx --> Reconcile: ashlar-data-store:request-update<br/>(id-swap on create: tempId → server id)
    Reconcile --> Toast: message present → ashlar-toast:enqueue
    Toast --> [*]

    ErrorAuth --> AuthKept: optimistic write stays<br/>dict 'auth' toast
    AuthKept --> [*]

    ErrorTransient --> TransientKept: optimistic write stays, never deleted<br/>dict 'network' toast (immediate, non-queued path)
    TransientKept --> [*]

    ErrorDeterministic --> DetCreate: create → ashlar-data-store:request-delete (tempId)
    ErrorDeterministic --> DetUpdate409: 409 update → ashlar-data-store:request-update<br/>(server's remote record wins)
    ErrorDeterministic --> DetOther: other update/delete/bulk → left as-is,<br/>next sync reconciles
    DetCreate --> DetToast: dict 'rejected' toast
    DetUpdate409 --> DetToast2: dict 'conflict' toast
    DetOther --> DetToast: dict 'rejected' toast
    DetToast --> [*]
    DetToast2 --> [*]

    QueueEnqueue --> Persisted: ashlar-api-queue:request-enqueue<br/>(entryId+seq, FIFO per chainKey)
    Persisted --> [*]: wait for drain

    [*] --> Drain: ashlar-api-queue:send (head of chain)
    Drain --> CoordExec: coordinator executes transport via connector
    CoordExec --> DrainAuth: 401/419 → nack(auth), pause scope, auth-required
    CoordExec --> DrainRetry: 0/5xx → nack(retry)
    CoordExec --> DrainDrop: 409/other 4xx/3xx → nack(drop)<br/>same store action as ErrorDeterministic
    CoordExec --> DrainOk: 2xx → reconcile

    DrainOk --> RemapAck: create → wait for store rekey, then resolve-create<br/>(atomic tempId remap + ack); update/delete → ack only
    RemapAck --> [*]

    DrainAuth --> Drain: consumer re-authenticates,<br/>dispatches request-resume
    DrainRetry --> Backoff: 2s, 5s, 15s, 60s, 5min
    Backoff --> Drain
    Backoff --> Exhausted: attempts >= 8
    Exhausted --> Failed: ashlar-api-queue:failed<br/>(entry retained, manual request-drain)
    Failed --> [*]

    DrainDrop --> [*]
```

**Happy path.** A scoped form submits (`data-ashlar-data-coordinator-scope`, method `POST` /
`PUT` / `PATCH`). `validate`'s own submit listener runs first and blocks
only if a field is invalid; a valid submit is left native and bubbles to
`document`, where `data-coordinator` claims it with `preventDefault()`,
resolves the effective method, and serializes the form itself. The
coordinator fans out from one synchronous handler: it dispatches
`ashlar-data-store:request-create` (or `-update` / `-delete` / `-bulk-delete`) to its
child store — the record is written to IndexedDB immediately and the store
fans out `ashlar-data-store:created` on its own element, refreshing every bound view
— and, independently, routes the payload to the transport layer: directly
to the connector (`ashlar-api-connector:request-create`) if no `api-queue`
child exists, or into the queue's outbox (`ashlar-api-queue:request-enqueue`) if
one does.

On a 2xx response the coordinator reconciles with an **ordinary**
`ashlar-data-store:request-update` — for a create, the target `id` is the `tempId`
and the incoming `data.id` is the real server id, which the store detects as
an id-swap and rekeys automatically. There is no separate confirm/reconcile
method. If the server's response envelope carries a `message`, the
coordinator enqueues it verbatim via `ashlar-toast:enqueue`; no `message` means
no toast.

**A store-only coordinator** (no connector, no queue child) is a first-class
configuration: the fan-out stops after the local dispatch, no network call
is made, and the record simply keeps its `_temp_`-prefixed id until a
connector is added.

A coordinator with a connector and no store is equally first-class: the fan-out dispatches the remote request only, and views refresh when the connector confirms.

**Error reconciliation.** Every non-2xx connector response is classified
into exactly one of three buckets by status — never a fourth "unknown"
bucket:

| Bucket | Status | Store action | Toast |
|---|---|---|---|
| Auth | 401 / 419 | none — optimistic write stays | dictionary `auth` key |
| Transient | 0 (network) / 5xx | none — optimistic write stays, never deleted | dictionary `network` key (queued: only after retries exhaust; non-queued: immediately) |
| Deterministic | 409 (update) / other 4xx / 3xx | 409 update: ordinary `ashlar-data-store:request-update` with the server's `remote` record (server wins). Create: `ashlar-data-store:request-delete` for the temp id. Other update/delete/bulk: left as-is, next sync reconciles. | dictionary `conflict` (409 update) or `rejected` (everything else) key |

An optimistic write is only ever removed by an explicit server rejection
(create 4xx) or a genuine `ashlar-data-store:request-delete` — never by a
retry-exhausted network error. There is no `ashlar-data-store:sync-conflict` event
and no `forceSync()` error backstop.

**Offline / queued path.** When a `[data-ashlar-api-queue]` child is present,
every fan-out write routes through it instead of calling the connector
directly. Entries drain FIFO per `(scope, chainKey)`, one leased inflight
entry per chain. The queue emits `ashlar-api-queue:send` for the transactionally
claimed head entry; the
coordinator executes the transport and reports the outcome back via
`ack` / `nack`. On a create success the coordinator dispatches
one `ashlar-api-queue:resolve-create` after the store confirms its correlated
id-swap. The queue removes the create and remaps every sibling in one
transaction before the chain advances. Every queued request carries its
stable `entryId` as an idempotency key. A `401` / `419` persists a scope
pause (`nack {reason:'auth'}`,
`auth-required`) without touching the optimistic write, resuming only on an
explicit `ashlar-api-queue:request-resume`. Transient errors retry with backoff
`2s, 5s, 15s, 60s, 5min`; after 8 attempts the entry is marked `failed` and
retained for a manual `ashlar-api-queue:request-drain`. Deterministic errors
always `nack {reason:'drop'}` — never retried.

The user-facing UI never blocks waiting for the network. Every error toast
is authored once per coordinator instance as a markup dictionary
(`data-ashlar-data-coordinator-dict`) — text is never hardcoded in JS; a missing
key is silent.

For exact event names, payload shapes, and timing, see the
[data-store README](../../components/data-store/README.md),
[data-coordinator README](../../components/data-coordinator/README.md), and
[api-queue README](../../components/api-queue/README.md).

---

## 4. What this architecture rejects

The decisions below are non-negotiable. They exist because we have
already lived with the alternative.

### 4.1 Sort / filter / search computed outside the store

```js
// REJECTED
const records  = await storeEl.ashlarDataStore.getAll();
const sorted   = records.data.sort((a, b) => a.created_at < b.created_at ? 1 : -1);
const filtered = sorted.filter(r => r.status === 'published');
tableEl.dispatchEvent(new CustomEvent('ashlar-table:set-data',
    { detail: { data: filtered } }));
```

The query engine in `data-store` runs sort / filter / search efficiently
over the cache. UI components produce **intent** (which column, what
filter); the store does the **execution**. Anyone running
`Array.prototype.sort` or `.filter` over records is reaching across
the boundary.

```html
<!-- ACCEPTED -->
<section data-ashlar-table="documents" data-ashlar-table-source="documents">
	<!-- data-ashlar-sort / data-ashlar-filter / data-ashlar-search on the
	     toolbar controls produce the intent; ashlar-table dispatches
	     ashlar-table:request-data with { sort, filters, search } and the
	     owning data-coordinator resolves it via store.getAll(options). -->
</section>
```

### 4.2 Stores accepting writes from anywhere

```js
// REJECTED — global capture-phase or document-level command bus
self.dom.addEventListener('ashlar-data-store:request-create', self._handlers.create);
document.addEventListener('submit', e => { /* match by attribute, capture phase */ }, true);
```

Two shapes of the same problem. The store accepting `request-*` events
from anywhere, or a capture-phase submit listener that runs before
`validate`'s own gate, both create unbounded coupling: any consumer
dispatching from anywhere, no validation context, no form to surface errors
back to. Debugging a missed event becomes "search the entire codebase for
global listeners on this event."

The scoped form is the canonical write trigger — `data-coordinator`
listens on `document` at the **bubble** phase only, so `validate`'s own
submit gate always runs first (see §2.4). `data-ashlar-data-coordinator-scope` matches a
form to its coordinator by name (or by DOM containment when the scope is
empty); an unmatched scope falls through as an ordinary native submit, no
console warning. For programmatic writes (imports, scripts), dispatch the
coordinator-namespaced events directly:
`ashlar-data-coordinator:request-create` / `-update` / `-delete` /
`-bulk-delete`.

### 4.3 Runtime `document.querySelectorAll` outside one-time init

```js
// REJECTED — the store itself scanning the DOM for its subscribers
// inside its own mutation handler
function _dispatchChange(storeName, records) {
    const renderers = document.querySelectorAll('[data-ashlar-store-target="' + storeName + '"]');
    renderers.forEach(el => el.dispatchEvent(new CustomEvent('change', { detail: { records } })));
}
```

`data-store` never does this — it fans out `ashlar-data-store:created` /
`-updated` / `-deleted` on its own element only, and knows nothing about
renderers. Re-serving bound views is `data-coordinator`'s job: on those
same store-level notifications (or, with no store child, the connector's confirmations) it queries
`[data-ashlar-table-source],[data-ashlar-list-source],[data-ashlar-chart-source],[data-ashlar-options],[data-ashlar-stat]`
once, filters to the elements whose name matches its own
(`_owns()`), and re-runs each one's last query. This still avoids the
O(n)-per-record cost the rejected pattern above has — the scan runs once
per store-level event (a handful of times per user action, never once per
record or per keystroke), and only within the coordinator that actually
owns the mutated store.

### 4.4 Renderers fetching their own initial data

```js
// REJECTED
storeEl.addEventListener('ashlar-data-store:ready', () => {
    storeEl.ashlarDataStore.getAll({ sort: 'created_at' }).then(records => {
        tableEl.dispatchEvent(new CustomEvent('ashlar-table:set-data',
            { detail: { data: records.data } }));
    });
});
```

Two problems stack:

1. **Race condition.** If the renderer mounts after `ashlar-data-store:ready`
   has already fired, the listener never runs and the renderer stays
   empty.
2. **Inverted ownership.** The renderer is now responsible for
   knowing the store's lifecycle, knowing about `getAll` options, and
   translating sync into a draw call. The data layer is reaching into
   the render layer through the consumer.

The renderer binds by attribute (`data-ashlar-table-source`, `data-ashlar-list-source`)
and dispatches its own `request-data` on mount; the owning coordinator
answers with `ashlar-{kind}:set-data` on subscription, on every mutation, and
on every sync. **Reactive to a stream, not a puller of state.**

### 4.5 Forms touching IndexedDB or knowing about the cache

```js
// REJECTED
form.addEventListener('submit', e => {
    const data = serializeForm(form);
    openDB().then(db => db.put('documents', data));
});
```

`form` never listens for `submit` and never calls `serializeForm`. A
scoped form (`data-ashlar-data-coordinator-scope`) leaves its own submit native;
`data-coordinator` claims it at the `document` bubble phase, serializes
it, and decides whether to write optimistically, queue, or retry. The form
has no concept of temp ids or IndexedDB — crossing this boundary would make
it impossible to swap the data layer (e.g. for a websocket-pushed stream)
without rewriting every form.

### 4.6 Validation done in JS at submit time

```js
// REJECTED
form.addEventListener('submit', e => {
    if (!form.querySelector('[name="title"]').value) {
        showToast('Title required');
        e.preventDefault();
    }
});
```

`validate` already owns this via the native Constraint Validation API
(`required`, `pattern`, `minlength`, etc.) plus the `data-ashlar-validate` flag
that registers a field into the submit gate. Hand-rolled JS checks produce
inconsistent UX (different error styling, different focus behaviour) and
bypass the gate `validate` installs automatically (`novalidate`
injection + `ashlar-validate:request-validate` collection) —
`data-coordinator` never runs its own validation; it only ever sees a
submit that already passed the gate.

---

## 5. Template syntax — `{{ }}` vs `data-ashlar-table-cell-attr` vs `data-ashlar-field`

Ashlar has three data-to-DOM mechanisms. They look similar in markup but
belong to **two different systems with different owners and lifecycles** —
mixing them up produces silent no-ops, not errors. The deciding question is
never *"text or element?"* — it is:

> **Who fills this element, and when?**

- **A renderer fills it, and keeps it filled** (`ashlar-table` rows, `list` rows,
  `renderList`'s clone pass) → `{{ field }}` for text and attribute values,
  `data-ashlar-table-cell-attr` for attributes. `ashlar-table` and `list` rows
  rewrite a binding when the record changes; `renderList` stamps it once.
- **Your component code fills it, on every update** (an explicit
  `fill(root, data)` call) → `data-ashlar-field` / `data-ashlar-attr` /
  `data-ashlar-show` / `data-ashlar-class`.

### 5.1 `{{ field }}` — text and attribute stamp

Two processors read the same syntax. `fillTemplate(clone, data)`
(`core/template.js`) walks text nodes and attribute values, replaces
`{{ field }}` with `record[field]` and **consumes the placeholder**; it runs once,
at clone time, in `renderList`'s clone pass (and in `chart` and `router`).
`ashlar-table` and `list` rows use `compileTokens` / `applyTokens` instead: the
placeholders are kept, and `applyTokens` rewrites a binding on every data change,
only when its value differs from the last one written (`null` and missing print
as an empty string).

Use for all text content inside cloned templates.

### 5.2 `data-ashlar-table-cell-attr="field:attr"` — attribute binding

Processed by the renderer (`ashlar-table` `_bindRow`) for every record a row shows.
Sets the attribute to `String(record[field])` when it changed; a `null` or
missing value puts back the attribute the template carried (or removes it). The
attribute-mapping twin of `{{ }}` — same owner, same lifecycle.

### 5.3 `data-ashlar-field` — re-runnable binding, requires an explicit `fill()` caller

**Not a standalone template syntax.** `data-ashlar-field` (with `data-ashlar-attr`,
`data-ashlar-show`, `data-ashlar-class`) is processed only by `fill(root, data)` —
and nothing calls `fill()` automatically unless the component or callback
invokes it (e.g. `list` templated items, `filter`, `options`, a
`renderList` `fillFn`, modal prefill).

`ashlar-table` **never calls `fill()`** on its rows: a `data-ashlar-field` inside an
`ashlar-table` row template is inert — present in the DOM, read by nobody,
silently ignored. `list`, by contrast, runs **both** `applyTokens()` and
`fill()` on templated items.

### 5.4 Decision matrix

| Context | `{{ field }}` | `data-ashlar-field` and sibling `fill()` bindings |
| --- | --- | --- |
| `renderList` | Once at clone time (`fillTemplate`) | On every render where your `fillFn` calls `fill()` |
| `list` with template | On creation and when the value changes (`applyTokens`) | Yes — full record on creation, changed keys on row reuse |
| `ashlar-table` with template | On creation and when the value changes (`applyTokens`) | No automatic `fill()` on row cells; use `data-ashlar-table-cell-attr="field:attr"` for attributes |

### 5.5 The trap — `data-ashlar-field` inside a row template

```html
<!-- ❌ WRONG — inert. ashlar-table runs fillTemplate() + cell-attr only;
     fill() never runs here, so data-ashlar-field is read by nobody. -->
<template data-ashlar-template="products-row">
	<tr data-ashlar-table-row>
		<td data-ashlar-field="title"></td>   <!-- stays empty, no error -->
	</tr>
</template>

<!-- ✅ RIGHT -->
<template data-ashlar-template="products-row">
	<tr data-ashlar-table-row>
		<td>{{ title }}</td>
		<td><a data-ashlar-table-cell-attr="url:href">{{ name }}</a></td>
	</tr>
</template>
```

Litmus test: *is this element born from a `<template>` clone filled by a
renderer?* → `{{ }}` / `data-ashlar-table-cell-attr`. *Does my own code call
`fill()` on it?* → `data-ashlar-field`.

### 5.6 The `name` attribute — bidirectional form-binding key

For form data the `name` attribute binds both directions: `serializeForm` reads **out**, `populateForm`/`ashlarForm.fill` write **in**. Matching is strictly flat — `el.name === top-level record key`, no nested paths. Extra record keys are ignored; missing keys are NOT cleared (hence reset-before-fill — see [coordinator doctrine](coordinator.md)).

Shape adaptation (nested server responses, renamed fields, ISO dates) happens **once at the store boundary** via `registerDataMapper(name, { ingress, egress })` on `data-coordinator` — never at the fill call-site.

Custom controls participate transparently: `number` and `date` move `name` to a hidden input and intercept its `.value`.

**Exceptions:**

- **`editor`** (contenteditable) — `ashlarForm.fill` sets the backing textarea, not the surface. Dispatch `ashlar-editor:set-content` after fill to sync the visual editor.
- **`options`** (async select) — value is lost if options arrive after fill. Restore on `ashlar-options:set-data`.

### 5.7 `ashlarFill` — event-driven region fill

**When to use.** A modal (or any reused surface) contains both a `[data-ashlar-form]`
and display-only elements with `[data-ashlar-fillable]` (e.g. a title heading). The
default is the **declarative trigger** (`data-ashlar-fill-form` + `data-ashlar-fill-*`)
for click-driven fills. Use `window.Ashlar.ashlarFill(container, record)` directly
only for programmatic / store-driven fills that are not click-triggered.

#### Helper

```js
window.Ashlar.ashlarFill(container, record)
// Dispatches `ashlar-fill` at the container itself when it matches
// [data-ashlar-form] or [data-ashlar-fillable], then at every such descendant.
// record = null → fillables reset/clear themselves.
```

Source: `components/core/template.js` (`ashlarFill`).

#### Event

`ashlar-fill` — `CustomEvent`, `detail = record | null`, `bubbles: true`. Fillables
self-handle; nothing else needs to listen.

#### Two fillable kinds (this release)

| Element | Attribute | On `ashlar-fill` | Guarded? |
|---|---|---|---|
| `<form>` | `data-ashlar-form` | `detail ? this.fill(detail) : this.reset()` | Yes — `if (e.target !== self.dom) return` |
| Any display element | `data-ashlar-fillable` | `detail ? fill(el, detail) : clear [data-ashlar-field] textContent` | Delegated document listener — matches by `e.target` |

#### Container-self inclusion

`ashlarFill(formEl, record)` also dispatches `ashlar-fill` at `formEl` itself when it
matches `[data-ashlar-form]` or `[data-ashlar-fillable]`. This means passing the form
element directly (as `ashlar-fill` declarative trigger does) works correctly — the
form's own `ashlar-fill` handler fires. Source: `components/core/template.js` (`ashlarFill`).

#### Guard rule (important for future fillable authors)

A fillable that listens for `ashlar-fill` on its **own** element AND can contain
nested fillables MUST guard `if (e.target !== self) return;` — otherwise a
bubbled `ashlar-fill` from a descendant fillable double-triggers it. This is why
`form` has the guard when `[data-ashlar-fillable]` lives inside `<form data-ashlar-form>`.

#### Field ownership

`fill(el, record)` in the `ashlar-fill` handler writes only the bindings that belong to `el`: those below it up to the next `[data-ashlar-fillable]`.
A nested fillable is filled by its own `ashlar-fill`, and a `null` record clears only the owned `[data-ashlar-field]` elements. Other components between the
fillable and the field do not matter. A row rendered by `renderList` belongs to its list, so a `fill()` on an ancestor leaves it alone.
How `null`, `undefined` and `''` are written: `components/core/README.md` (`fill`).

#### Declarative trigger layer (`ashlar-fill` module)

The `ashlar-fill` module (`components/fill/`) adds a document-level click listener. On
click of `[data-ashlar-fill-form="<id>"]`, it:

1. Reads all `data-ashlar-fill-<key>` attributes from the trigger's `dataset`.
   The browser camelCases them: `data-ashlar-fill-event-id` → key `eventId`.
2. Strips the reserved suffixes `form` and `store`.
3. Calls `window.Ashlar.ashlarFill(form, record)` — or `ashlarFill(form, null)` when
   no payload keys are present.
4. Does NOT call `e.preventDefault()` — coexists with `data-ashlar-modal-for` on
   the same button.

Source: `components/fill/src/fill.js`.

Declarative trigger is the **default** for click-triggered fills, including
ashlar-table row templates — `{{ key }}` in attribute values is interpolated
(`applyTokens`), so `data-ashlar-fill-event-id="{{ id }}"` is stamped when the row is
built and follows the record afterwards.

#### When to use which layer

| Situation | Use |
|---|---|
| Click-triggered fill (table row, inline button) | `data-ashlar-fill-form` + `data-ashlar-fill-*` |
| Programmatic / store-event-driven fill | `window.Ashlar.ashlarFill(container, record)` in coordinator |
| Fill a form + display regions in one call | `ashlarFill(container, record)` (either layer) |
| Fill only a form programmatically | `form.ashlarForm.fill(record)` / `form.ashlarForm.reset()` |
| Fill only a display region | `fill(el, record)` (§5.3) |
| Table row | `{{ field }}` (§5.1) |

#### Back-compat

`ashlar-form:fill` and `ashlar-form:reset` events still work (aliases). `ashlar-fill` is
the canonical convention for new code.

#### Canonical example — declarative trigger (ashlar-table row)

```html
<template data-ashlar-template="events-row">
    <tr data-ashlar-table-row>
        <td>{{ title }}</td>
        <td>
            <ul>
                <li>
                    <button
                        data-ashlar-modal-for="event-modal"
                        data-ashlar-fill-form="event-form"
                        data-ashlar-fill-event-id="{{ id }}"
                        data-ashlar-fill-title="{{ title }}"
                        aria-label="Edit"
                    >
                        <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-edit"></use></svg>
                    </button>
                </li>
            </ul>
        </td>
    </tr>
</template>

<dialog class="modal" data-ashlar-modal data-ashlar-modal-mode="new"
     id="event-modal" aria-labelledby="event-modal-title">
    <form id="event-form" data-ashlar-form>
        <header>
            <h3 id="event-modal-title" data-ashlar-fillable>
                <span data-ashlar-modal-when="new">New event</span>
                <span data-ashlar-modal-when="edit">Edit — <span data-ashlar-field="title"></span></span>
            </h3>
            <button type="button" data-ashlar-modal-close aria-label="Close">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
            </button>
        </header>
        <main>
            <input type="hidden" name="eventId">
            <div class="form-element">
                <label for="title">Title</label>
                <input id="title" name="title">
            </div>
        </main>
        <footer>
            <button type="button" data-ashlar-modal-close>Cancel</button>
            <button type="submit">Save</button>
        </footer>
    </form>
</dialog>
```

No coordinator JS needed. The button click is handled by two independent
document listeners: `modal` opens the modal and sets `data-ashlar-modal-mode`;
`ashlar-fill` fills the form.

#### Canonical example — coordinator (programmatic / store-driven)

```js
// Used when the fill is NOT click-triggered (e.g. store conflict resolution,
// import workflow, deep-link pre-fill). Source pattern: demo/admin/.../store-usecase.html
let pendingRecord = null;

document.addEventListener('ashlar-table:row-action', function (e) {
    if (e.detail.table !== 'events' || e.detail.action !== 'edit') return;
    pendingRecord = e.detail.record;
    modalEl.setAttribute('data-ashlar-modal', 'open');
});

modalEl.addEventListener('ashlar-modal:before-open', function () {
    const record = pendingRecord;
    pendingRecord = null; // consume-once

    // ashlarFill fans out: null → form resets + fillables clear; record → fill all.
    window.Ashlar.ashlarFill(modalEl, record);
    modalEl.dataset.ashlarModalMode = record ? 'edit' : 'new';
});
```

---

## 6. The MutationObserver discipline

Cross-component **wiring** attributes that a project coordinator owns
(control pointers like `data-ashlar-modal-for`, `data-ashlar-popover-for`) are
commonly mediated by **one** MutationObserver-maintained registry, so
components find each other without repeated runtime DOM scans.

The pattern:

1. **Init scan.** On script load (after `<body>` exists), walk the
   document once with `querySelectorAll('[data-ashlar-foo]')`. Add each
   match to an in-memory Set, Map, or WeakMap.
2. **Observer maintains the registry.** A single `MutationObserver`
   watches `documentElement` for `childList` changes and the relevant
   attribute. On add → scan added subtree, attach. On remove → look up
   element in registry, detach. On attribute change → detach + reattach
   with the new value.
3. **Runtime work iterates the registry.** No `querySelectorAll`
   after the init scan.

This is a project/coordinator-level pattern for wiring `core` doesn't
already cover. `registerComponent` itself does not use it: every
`data-ashlar-*` mutation under `<body>` goes through one always-on shared
attribute observer with no per-name filter, dispatched by a registry keyed
on attribute name (see the JS Component Model doctrine, §4). A component
reacting to its own host's attributes declares `effects` / `onAttrChange`
in `registerComponent` rather than building a registry like the one above.

```js
// Skeleton — actual implementations live per component
const _bindings = new WeakMap();   // element → metadata
const _byKey    = {};              // key (e.g. storeName) → Set<element>

function _scan(root) { /* querySelectorAll once, attach each match */ }
function _attach(el) { /* add to _bindings + _byKey */ }
function _detach(el) { /* remove from both */ }

new MutationObserver(mutations => {
    for (const m of mutations) {
        if (m.type === 'childList') {
            for (const node of m.addedNodes)   if (node.nodeType === 1) _scan(node);
            for (const node of m.removedNodes) if (node.nodeType === 1) _detach(node);
        } else if (m.type === 'attributes') {
            _detach(m.target);
            if (m.target.hasAttribute('data-ashlar-foo')) _attach(m.target);
        }
    }
}).observe(document.documentElement, {
    childList: true, subtree: true,
    attributes: true, attributeFilter: ['data-ashlar-foo']
});

_scan(document.body);  // init
```

---

## 7. Glossary

| Term | Definition |
|------|------------|
| **Coordinator** | A component or script that listens for events on one element and writes attributes (or dispatches events) on another, never calling instance methods directly. Two flavours — page-level (consumer-written shim that bridges data-flow components) and library-shipped (encapsulates a reusable cross-component rule, e.g. `accordion`, or the data layer's own `data-coordinator`). For details, see the [Coordinator Doctrine](coordinator.md). |
| **Store** | An `data-store` instance (marker attribute `data-ashlar-data-store`, identified by its `id`) bound to a single resource. One element, one cache. It is a pure cache — it holds no write queue of its own; the optional offline outbox lives in `api-queue`. |
| **Renderer** | Any element with `data-ashlar-table-source`, `data-ashlar-list-source`, `data-ashlar-chart-source`, `data-ashlar-options`, or `data-ashlar-stat`. Receives `ashlar-{kind}:set-data` / `:set-loading` (or `:set-count` for stats) from the coordinator that owns the matching name. |
| **Scoped form** | `data-ashlar-data-coordinator-scope="<name>"` on a `<form>` matches it to the `data-ashlar-data-coordinator` of the same name (or, when empty, to the nearest containing coordinator). The coordinator claims its native submit at the `document` bubble phase, after `validate`'s own gate has already run. |
| **Intent** | A UI component's output describing what the user wants — sort by column X descending, filter by status, search for "foo". Produced by `sort`, `filter`, `search`; delivered via `request-data`, consumed by the coordinator through the owning store's `getAll()` options. |
| **Optimistic write** | Writing to the local cache before the server confirms. There is no `_pending` flag — a create's only marker is its `_temp_<uuid>` id, held until the server response arrives. |
| **Reconcile** | Replacing a `_temp_<uuid>` with the server's authoritative id via an **ordinary** `ashlar-data-store:request-update` (the store detects the id mismatch and rekeys). There is no separate `confirmMutation` — reconciliation reuses the same update event a normal edit would dispatch. |
| **Error bucket** | The three-way classification of a non-2xx connector response: **auth** (401/419 — pauses the queue scope, optimistic write stays), **transient** (status `0` / 5xx — optimistic write stays, retried with backoff on the queued path), **deterministic** (409 on update, or any other 4xx/3xx — create is deleted, 409 update takes the server's `remote` record, everything else is left for the next sync). Drives both the store action and the queue's ack/nack identically on the queued and non-queued paths. |
| **Queue** | The standalone `api-queue` component — its own IndexedDB database (`ashlar_api_queue`), separate from the store's cache. Holds entries that couldn't reach the server (offline / 5xx), FIFO per `(scope, chainKey)`, one inflight per chain. The coordinator executes transport on its `ashlar-api-queue:send` command and drives ack/nack. |
| **Drain** | The queue replaying its head entry per chain (`ashlar-api-queue:send`) when idle and not paused; the coordinator executes the actual transport call. |
| **Auth pause** | A 401/419 response during queue drain pauses that scope (`ashlar-api-queue:paused` + `auth-required`) without touching the optimistic write. Resumes only on an explicit `ashlar-api-queue:request-resume` dispatch after the consumer re-authenticates. |
| **Conflict** | A 409 response on an update (initial submit or queue drain). The coordinator forces the server's `remote` record into the cache via an ordinary `ashlar-data-store:request-update` (server wins); on the queued path the entry is `nack`'d with reason `'drop'`. |
| **Primitive cell** | A record field whose value is a string, number, or date (rendered as-is). |
| **Labelled cell** | A record field with shape `{ value, label }`. Renderer displays `.label`; submit serializes `.value`. |
