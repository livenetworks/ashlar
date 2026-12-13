# stat

> Applied to an inline or block element (`<strong data-ashlar-stat="storeName" data-ashlar-stat-filter="active:true">`). On initialization, it bubbles an `ashlar-stat:request-count` CustomEvent to `data-coordinator` and listens for `ashlar-stat:set-count`, updating its `textContent` with the resolved number and removing the `.is-loading` class. It stores zero count state internally, relying entirely on the coordinator to re-deliver counts on store mutations.

Displays a live count from an `data-store` via the `data-coordinator` binder. Updates automatically on every store mutation. Opt-in: add `data-ashlar-stat="<storeName>"` to any inline element.

---

## Attributes

| Attribute | Element | Description |
|---|---|---|
| `data-ashlar-stat="<storeName>"` | Any inline element | Store name to bind. |
| `data-ashlar-stat-filter="<field>:<value>"` | Same element | Optional single-field filter. Format: `field:value`. The value is String-matched against the store's `_filter` (treated as an array `[value]`). Multi-field filters are out of scope for v1. |

---

## Events

### Dispatched
- `ashlar-stat:request-count` `{ stat: storeName, filters }` — fired on init (bubbles to coordinator).

### Received
- `ashlar-stat:set-count` `{ count }` — coordinator delivers this; component sets `textContent` and removes `is-loading` class.

---

## Example

```html
<div data-ashlar-data-coordinator>
  <div data-ashlar-data-store="tenants"></div>
  <div data-ashlar-api-connector data-ashlar-api-endpoint="/api/tenants"></div>

  <!-- Total count -->
  <strong data-ashlar-stat="tenants"></strong> tenants

  <!-- Filtered count -->
  <strong data-ashlar-stat="tenants" data-ashlar-stat-filter="active:true" class="is-loading"></strong> active
</div>
```

The `is-loading` class is removed on first delivery — add it to show a loading placeholder.

---

## Notes

- stat never imports or reads `data-store` directly — it is a pure event client.
- The coordinator re-serves `ashlar-stat:set-count` on every store mutation.
- `data-ashlar-stat-filter` supports one `field:value` pair. The value is passed as `[value]` (array) to `store.count(filters)`.

---

## 🔧 Internals

Source: `components/stat/stat.js`. The coordinator's `_serveStat` method handles `ashlar-stat:request-count`: reads `data-ashlar-stat` from the dispatching element, guards with `_ownsStore(name)`, calls `store.count(filters)` (`filters` from `e.detail.filters`), and dispatches `ashlar-stat:set-count { count }` back on the element. On every store mutation, the coordinator's `_refreshAll()` re-parses `data-ashlar-stat-filter` from each stat element and re-calls `store.count()` — the component itself holds no count state between deliveries.
