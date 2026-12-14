---
title: API Queue
summary: Durable IndexedDB outbox queue that delivers offline mutations in FIFO order with exponential backoff and temporary ID remapping.
since: 3.0
category: Data & Network
order: 14
---

# API Queue

> `data-ashlar-api-queue` persists write operations in an IndexedDB outbox (`ashlar_api_queue`) and emits them one at a time per record chain so mutations survive offline periods and page reloads.

## When to use it

- Local-first applications paired with [Data Coordinator](./data-coordinator.md) and [Data Store](./data-store.md) where creates, edits, or deletes must survive offline gaps or transient server failures.
- For one-shot requests that do not need offline persistence or retry queues, use [AJAX](./ajax.md) or [HTTP](./http.md).

## Quick start

```html
<section data-ashlar-data-coordinator id="orders-coordinator">
	<div data-ashlar-data-store id="orders-store"></div>
	<div data-ashlar-api-connector data-ashlar-api-path="/api/orders" id="orders-api"></div>
	<div data-ashlar-api-queue id="orders-queue"></div>
</section>
```

## How it works

Each queue instance derives its storage scope from `dom.id`, or falls back to the nearest `[data-ashlar-data-coordinator]` ancestor's `id`, or `'default'`. Entries are persisted in IndexedDB (`ashlar_api_queue`, `outbox` store) with a monotonic sequence number (`seq`) per scope.

Only the oldest pending entry per `chainKey` (typically the record's ID) is leased (`60` seconds) and emitted via `ashlar-api-queue:send`, guaranteeing sequential FIFO order for edits to the same record while letting independent records sync concurrently.

The queue **never calls `fetch()` itself**. Your coordinator handles `ashlar-api-queue:send` and replies with one of:
- `ashlar-api-queue:ack` — removes the entry and drains the next one in that chain.
- `ashlar-api-queue:resolve-create` — deletes the confirmed create entry and rewrites `chainKey`, `targetId`, and `meta` from the temporary offline ID to the server's real ID across all queued follow-up edits.
- `ashlar-api-queue:nack` — handles failure using `reason`:
  - `'retry'` — increments `attempts` and schedules exponential backoff (`2s`, `5s`, `15s`, `60s`, `300s`). After `8` attempts, marks the entry `failed` and emits `ashlar-api-queue:failed`.
  - `'auth'` — pauses draining across reloads until `ashlar-api-queue:request-resume` and emits `ashlar-api-queue:paused` and `ashlar-api-queue:auth-required`.
  - `'drop'` — deletes a deterministic/unrecoverable entry and moves on.

Draining resumes automatically on browser `online` events or when `data-ashlar-api-queue-online` changes.

## Examples

### Forcing offline mode and retrying failed entries

Toggle `data-ashlar-api-queue-online="false"` to pause delivery in tests or an offline toggle, and dispatch `request-drain` to retry entries that exhausted 8 attempts.

```html
<div data-ashlar-api-queue data-ashlar-api-queue-online="auto" id="tasks-queue"></div>
<button type="button" class="btn" id="retry-sync">Retry failed sync</button>

<script>
document.getElementById('retry-sync').addEventListener('click', () => {
	document.getElementById('tasks-queue').dispatchEvent(
		new CustomEvent('ashlar-api-queue:request-drain', { bubbles: true })
	);
});
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-api-queue` | queue element | presence (author) | — | Initializes the IndexedDB outbox queue. |
| `data-ashlar-api-queue-online` | queue element | `auto` \| `true` \| `false` (author) | `auto` | Connectivity override; `auto` reads `navigator.onLine`. Changing it triggers a drain check. |

### Events

All emitted events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-api-queue:request-enqueue` | listens | no | `{ chainKey, op, targetId?, payload, expectedVersion?, meta? }` | Persist a mutation to the outbox and attempt drain. |
| `ashlar-api-queue:ack` | listens | no | `{ entryId }` | Confirm delivery and delete the entry. |
| `ashlar-api-queue:nack` | listens | no | `{ entryId, reason }` | Reject delivery (`reason`: `'retry'`, `'drop'`, or `'auth'`). |
| `ashlar-api-queue:request-remap` | listens | no | `{ oldKey, newId }` | Replace temporary ID with server ID in pending entries. |
| `ashlar-api-queue:resolve-create` | listens | no | `{ entryId, oldKey, newId }` | Acknowledge a create and atomically remap pending siblings. |
| `ashlar-api-queue:request-pause` | listens | no | `{}` | Manually pause draining for this scope. |
| `ashlar-api-queue:request-resume` | listens | no | `{}` | Unpause draining and resume. |
| `ashlar-api-queue:request-drain` | listens | no | `{}` | Reset `failed` entries to `pending` and trigger a drain. |
| `ashlar-api-queue:request-clear` | listens | no | `{}` | Delete all entries and pause state for this scope. |
| `ashlar-api-queue:send` | emits | no | `{ entryId, chainKey, op, targetId, payload, expectedVersion, idempotencyKey, meta }` | Sent when a head entry is claimed for delivery (`idempotencyKey === entryId`). |
| `ashlar-api-queue:enqueued` | emits | no | `{ entryId, chainKey, count }` | After an entry is persisted. |
| `ashlar-api-queue:pending-count` | emits | no | `{ count, scope }` | After init, enqueue, ack, nack, resolve-create, or clear. |
| `ashlar-api-queue:drained` | emits | no | `{ scope }` | When pending count reaches `0`. |
| `ashlar-api-queue:paused` | emits | no | `{ reason, restored? }` | When paused manually or on `'auth'` nack (`reason`: `'auth'` \| `'manual'`). |
| `ashlar-api-queue:resumed` | emits | no | `{}` | After `request-resume`. |
| `ashlar-api-queue:auth-required` | emits | no | `{ entryId, chainKey }` | After an `'auth'` nack pauses the queue. |
| `ashlar-api-queue:failed` | emits | no | `{ entryId, chainKey, attempts }` | After an entry reaches 8 failed attempts. |
| `ashlar-api-queue:error` | emits | no | `{ operation, entryId?, error }` | When an IndexedDB transaction fails. |

### JavaScript API

Available on the element as `el.ashlarApiQueue`.

| Member | Description |
|---|---|
| `scope` | Resolved scope identifier (`dom.id`, coordinator `id`, or `'default'`). |
| `destroy()` | Clears retry timers, removes event listeners, and detaches the instance. |

## Accessibility

This is a headless queue. If you display pending counts or sync errors from `ashlar-api-queue:pending-count` or `ashlar-api-queue:failed`, put `role="status"` and `aria-live="polite"` on the indicator element.

## Common mistakes

- Omitting `id` on multiple queues and coordinators → both fall back to scope `'default'` and share one outbox → give each queue or coordinator a unique `id`.
- Forgetting to emit `ack` or `nack` after `ashlar-api-queue:send` → the head entry stays leased for 60 seconds and blocks all later operations on the same `chainKey` → always settle every `send`.
- Manually writing retries instead of `request-drain` → `failed` entries stay parked until reset → dispatch `ashlar-api-queue:request-drain` to retry them.

## Related

- [Data Coordinator](./data-coordinator.md) — orchestrates enqueueing, sending, ack/nack, and ID remapping.
- [Data Store](./data-store.md) — local IndexedDB record store.
- [API Connector](./api-connector.md) — REST transport used to deliver queued writes.
