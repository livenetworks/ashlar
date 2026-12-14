---
title: Stat
summary: Displays a reactive KPI count by asking a data coordinator or listener for a store total (optionally filtered by a field:value pair) and clearing loading state on delivery.
since: 3.0
category: UI Components
order: 49
---

# Stat

> Put `data-ashlar-stat="<store>"` on an inline metric element inside a coordinator scope—Ashlar emits `ashlar-stat:request-count` at mount and writes incoming `ashlar-stat:set-count` values cleanly while removing `.is-loading`.

## When to use it

- Dashboard metric tiles (`[data-ashlar-stat-card]`, `.card`) showing live record counts from IndexedDB ([`data-store`](./data-store.md)) or API totals managed by [`data-coordinator`](./data-coordinator.md).
- Filtered counts (for example `"active orders"`) driven by `data-ashlar-stat-filter="field:value"`.
- Use [`count`](./count.md) alongside or instead when you want scroll-triggered numeric count-up animation rather than data-store count binding.

## Quick start

Wrap `[data-ashlar-stat]` inside a card or dashboard container managed by a [`data-coordinator`](./data-coordinator.md):

```html
<article class="card" aria-live="polite">
	<h3>Total orders</h3>
	<strong class="is-loading tabular-nums" data-ashlar-stat="orders">—</strong>
</article>
```

## How it works

On initialization, `stat` parses `data-ashlar-stat-filter` via `parseStatFilter` (extracting a single `"field:value"` pair into `{ [field]: [value] }`, or `null` if blank/invalid) and dispatches `ashlar-stat:request-count` with `{ stat, filters }`.

When a coordinator (or custom listener) replies with `ashlar-stat:set-count` (`{ count }`), `stat` converts `count` to a string (`""` if `null`/`undefined`) via `formatStatValue`, updates `dom.textContent`, and removes the `.is-loading` class. All counting, caching, and live re-querying after mutations belong to the coordinator—`stat` itself stores no record state.

> [!NOTE]
> While schema metadata describes `data-ashlar-stat-filter` as "JSON or key:value filter criteria", `stat-model.js` currently parses only single `"field:value"` strings (splitting on the first colon). Multi-key JSON strings return `null`.

## Examples

### Filtered metric using `[data-ashlar-stat-card]`

Show only records matching a specific status:

```html
<article data-ashlar-stat-card aria-live="polite">
	<h3>Active tenants</h3>
	<strong
		class="is-loading tabular-nums"
		data-ashlar-stat="tenants"
		data-ashlar-stat-filter="status:active">
		—
	</strong>
</article>
```

### Replying without a coordinator

Dispatch `ashlar-stat:set-count` manually on a specific `[data-ashlar-stat]` element when sourcing totals from a custom widget:

```html
<strong id="open-tickets" class="is-loading" data-ashlar-stat="tickets">—</strong>

<script>
	const statEl = document.getElementById('open-tickets');
	statEl.dispatchEvent(new CustomEvent('ashlar-stat:set-count', {
		detail: { count: 14 }
	}));
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-stat` *(author)* | Metric text element (`<strong>`, `<data>`, `<span>`) | Store or entity name string | `""` | Activates metric count requests and identifies the store name in `request-count`. |
| `data-ashlar-stat-filter` *(author)* | Same element | `"field:value"` string | `""` | Optional single-field equality filter parsed into `{ [field]: [value] }`. *(JSON objects are not supported in `stat-model.js`.)* |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-stat:request-count` | No | `{ stat, filters }` | Dispatched on initialization (`filters` is `{ [field]: [value] }` or `null`). |
| `ashlar-stat:set-count` | *(listens)* | `{ count }` | Writes formatted count into `textContent` and removes `.is-loading`. |

### JavaScript API

Instance attached at `el.ashlarStat`.

| Member | Description |
|---|---|
| `destroy()` | Removes the `ashlar-stat:set-count` listener and deletes `el.ashlarStat`. |

## Accessibility

- Wrap live metric tiles with `aria-live="polite"` so screen readers announce asynchronous count updates cleanly when `.is-loading` resolves.
- Use `.tabular-nums` on numbers so updates do not cause horizontal jitter.

## Common mistakes

- Writing `status=active` or JSON `{"status":"active"}` into `data-ashlar-stat-filter` → `parseStatFilter` looks strictly for a colon separator outside JSON parsing (`field:value`), returning `null` for `status=active` → format filters strictly as `"status:active"`.
- Placing `[data-ashlar-stat]` outside any [`data-coordinator`](./data-coordinator.md) listener without handling `ashlar-stat:request-count` → the element stays stuck with `.is-loading` and `"—"`.

## Related

- [Data Coordinator](./data-coordinator.md) — handles `ashlar-stat:request-count` and updates metrics automatically on store changes.
- [Data Store](./data-store.md) — stores underlying records counted by `stat`.
- [Count](./count.md) and [Number](./number.md) — numeric animation and locale formatting.
