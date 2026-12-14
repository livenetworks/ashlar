---
name: api-queue
classification: simple
status: stable
domain: frontend
summary: A FIFO transactional outbox queue in IndexedDB for reliable offline-first writes.
source: components/api-queue/src/api-queue.js
tags: [network, database, offline, queue]
---

# 📥 api-queue

> **Classification:** 🌐 Simple component / Offline Outbox Queue  
> Applied to an outbox element (`<li data-ashlar-api-queue>`) nested inside `data-ashlar-data-coordinator`. It listens for `ashlar-api-queue:request-enqueue` from the coordinator, persists mutations to an internal `IndexedDB` outbox (`ashlar_api_queue`) with monotonic per-scope sequence counters, and emits `ashlar-api-queue:send` CustomEvents for FIFO dispatch. It never initiates network requests directly, updating retry attempts with exponential backoff until acknowledged via `ack`/`nack`.

---

## 1. Core Behavior & Responsibility

- Provides a reliable transaction outbox mechanism (Offline Outbox Pattern) via `IndexedDB` database storage.
- Guarantees sequential write delivery (FIFO order) scoped per `chainKey` (typically the record ID) to preserve modification order.
- Implements dynamic **exponential backoff retry schedules** (`2s, 5s, 15s, 60s, 300s` intervals) for handling temporary network dropouts, up to 8 max attempts.
- Performs runtime **ID Remapping**: replaces offline temporary record IDs (`_temp_uuid`) with official server-issued database IDs across all queued pending requests once creations succeed.
- Retrying `failed` entries after retries are exhausted is manual — dispatch `ashlar-api-queue:request-drain` (e.g. from a "retry failed" UI action) to re-attempt them.
- Located in [`components/api-queue/src/api-queue.js`](../../components/api-queue/src/api-queue.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT perform network queries directly** — it dispatches `ashlar-api-queue:send` events requesting the coordinator to execute the transport request.
> - **Does NOT cache data view records** — delegated to [`data-store`](./data-store.md).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

```html
<!-- Logical transaction queue for the 'products' dataset -->
<div data-ashlar-api-queue="products"
     data-ashlar-api-queue-online="auto"
     id="products-queue"
     class="hidden">
</div>

<!-- UI Sync Indicator Badge -->
<div class="sync-badge hidden" id="sync-indicator" data-ashlar-fillable>
    Pending sync changes: <span data-ashlar-field="count">0</span>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-api-queue` | Wrapper | `String` | — | Initializes the queue and defines the dataset scope. |
| `data-ashlar-api-queue-online` | Wrapper | `"auto"` \| `"true"` \| `"false"` | `"auto"` | Online detection state. `"auto"` listens to navigator state. |

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarApiQueue.destroy` | `()` | `void` | Clears event bindings. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-api-queue:request-enqueue` | Listens | No | Enqueues a transaction. | `{ chainKey: String, op: String, targetId: ID, payload: Object, expectedVersion?: String, meta?: Object }` |
| `ashlar-api-queue:ack` | Listens | No | Acknowledges successful delivery; removes entry. | `{ entryId: ID }` |
| `ashlar-api-queue:nack` | Listens | No | Rejects transmission; triggers retry, drop, or pause. | `{ entryId: ID, reason: "retry" \| "drop" \| "auth" }` |
| `ashlar-api-queue:request-remap` | Listens | No | Triggers temporary ID remapping. | `{ oldKey: String, newId: ID }` |
| `ashlar-api-queue:request-resume` | Listens | No | Triggers queue drainage resumption. | `{}` |
| `ashlar-api-queue:request-pause` | Listens | No | Manually pauses queue drainage for this scope. | `{}` |
| `ashlar-api-queue:request-drain` | Listens | No | Manually triggers a drain attempt — the canonical way to retry `failed` entries (e.g. a UI "retry failed" action). | `{}` |
| `ashlar-api-queue:request-clear` | Listens | No | Empties the queue local store. | `{}` |
| `ashlar-api-queue:resolve-create` | Listens | No | A queued create was confirmed by the server: deletes the entry and remaps queued siblings from the temp key to the server ID. | `{ entryId: ID, oldKey: String, newId: ID }` |
| `ashlar-api-queue:send` | Emits | No | Dispatched to coordinator to execute request. | `{ entryId: ID, chainKey: String, op: String, payload: Object }` |
| `ashlar-api-queue:enqueued` | Emits | No | Dispatched when a task is written. | `{ entryId: ID, chainKey: String, count: Number }` |
| `ashlar-api-queue:pending-count` | Emits | No | Emits pending count updates for UI widgets. | `{ count: Number, scope: String }` |
| `ashlar-api-queue:drained` | Emits | No | Dispatched when the outbox becomes empty. | `{ scope: String }` |
| `ashlar-api-queue:failed` | Emits | No | Dispatched when 8 retry attempts are exhausted. | `{ entryId: ID, chainKey: String, attempts: Number }` |
| `ashlar-api-queue:auth-required` | Emits | No | Dispatched when auth pause occurs. | `{ entryId: ID, chainKey: String }` |
| `ashlar-api-queue:paused` | Emits | No | Dispatched when draining pauses for a scope (e.g. after an `auth` nack or manual request-pause). | `{ reason: "auth" \| "manual", restored?: Boolean }` |
| `ashlar-api-queue:resumed` | Emits | No | Dispatched when draining resumes for a scope. | `{}` |
| `ashlar-api-queue:error` | Emits | No | A queue storage operation failed. `operation` names it (`initialize`, `enqueue`, `ack`, `nack`, `remap`, `resolve-create`, `drain`, …). | `{ operation: String, entryId?: ID, error: Error }` |

---

## 4. State & Persistence

- **Storage:** `IndexedDB` (database: `ashlar_api_queue`, object store: `queue`).
- **Key format:** Auto-incrementing integer key.
- **Written when:** Enqueued on write mutations, or when request transmission fails with network dropouts.
- **Cleared when:** Acknowledged via `ack` events.
- **Invalidation / versioning:** ID mappings are resolved at runtime via `request-remap` events; database clearing is supported via `request-clear`.

---

## 5. CSS Styling & Behavioral Concept

- **Headless Component:** Logical module. No visual styles.
- **Sync Badge SCSS example:**
```scss
#sync-indicator {
    position: fixed;
    bottom: 1rem;
    right: 1rem;
    padding: 0.75rem 1rem;
    background-color: var(--color-warning-light, #fef3c7);
    border: 1px solid var(--color-warning, #f59e0b);
    color: var(--color-warning-dark, #78350f);
    border-radius: 8px;
    z-index: 1000;
    
    &.hidden {
        display: none;
    }
}
```

---

## 6. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard
- Ensure the sync badge has `role="status"` and `aria-live="polite"` so screen readers announce synchronization updates.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Failing to acknowledge (ACK/NACK) requests:** If the coordinator fails to return `ack` or `nack` after a `send` event, the queue blocks in `inflight` state, stalling the FIFO pipeline for that `chainKey`.
> 2. **Omiting ID Remapping:** Remapping must be triggered upon successful creations of temporary elements to ensure later modifications do not query non-existent temp IDs.

---

## 7. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Coord as data-coordinator
    participant Queue as api-queue JS
    participant IDB as IndexedDB (Outbox Store)

    Coord->>Queue: Event: request-enqueue { chainKey: 'users:temp_1', op: 'create', payload: {...} }
    Queue->>IDB: Write record (status: pending, attempts: 0)
    Queue->>Coord: Emit Event: ashlar-api-queue:enqueued { entryId: 1, count: 1 }
    
    Note over Queue, IDB: Queue Drainage Processing (FIFO)
    Queue->>IDB: Update status to 'inflight'
    Queue->>Coord: Emit Event: ashlar-api-queue:send { entryId: 1, op: 'create', payload: {...} }
    
    alt Transmission Success
        Coord->>Queue: Event: ashlar-api-queue:ack { entryId: 1 }
        Queue->>IDB: Delete record
        Queue->>Coord: Emit Event: ashlar-api-queue:drained
    else Transmission Failure (Transient Error)
        Coord->>Queue: Event: ashlar-api-queue:nack { entryId: 1, reason: 'retry' }
        Queue->>IDB: Update status to 'pending', increment attempts, start backoff timer
    end
```

---

## 8. Related Components

- [`data-coordinator.md`](./data-coordinator.md) — Consumes outbox items and coordinates database updates.
- [`data-store.md`](./data-store.md) — The local cache storage.
