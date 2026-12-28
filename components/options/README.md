# options

> Applied to a `<select data-ashlar-options="storeName" data-ashlar-options-value="id" data-ashlar-options-label="name">` element inside a coordinator subtree. It emits `ashlar-options:request-data` on initialization and listens for `ashlar-options:set-data` to populate `<option>` elements while preserving the placeholder and restoring previous selection. It never accesses IndexedDB or network endpoints directly, leaving data resolution entirely to `data-coordinator`.

Populates a `<select>` element with records from an `data-store` via the `data-coordinator` binder. Opt-in: add `data-ashlar-options="<storeName>"` to any `<select>` inside (or reachable by) a coordinator subtree.

No `<template>` needed — options writes `<option>` elements directly (value + label only).

---

## Attributes

| Attribute | Element | Description |
|---|---|---|
| `data-ashlar-options="<storeName>"` | `<select>` | Store name to bind. Must match the coordinator's child store name. |
| `data-ashlar-options-value="<field>"` | `<select>` | Record field used as `<option value>`. Default: `id`. |
| `data-ashlar-options-label="<field>"` | `<select>` | Record field used as `<option>` text. Default: `name`. May be a presenter-computed field. |

---

## Events

### Dispatched
- `ashlar-options:request-data` `{ options: storeName }` — fired on init (bubbles to coordinator).

### Received
- `ashlar-options:set-data` `{ data }` — coordinator delivers this; component rebuilds options and restores previous selection.

---

## Example

```html
<div data-ashlar-data-coordinator>
  <div data-ashlar-data-store="tenants"></div>
  <div data-ashlar-api-connector data-ashlar-api-endpoint="/api/tenants"></div>

  <select data-ashlar-options="tenants"
          data-ashlar-options-value="id"
          data-ashlar-options-label="name">
    <option value="">All tenants</option>
  </select>
</div>
```

The placeholder `<option value="">` is preserved across refreshes. The previous selection is restored if it still exists in the refreshed data.

---

## Notes

- options never imports or reads `data-store` directly — it is a pure event client.
- The coordinator re-serves `ashlar-options:set-data` on every store mutation (`ashlar-data-store:ready`, `created`, `updated`, `deleted`, `synced`).
- `data-ashlar-options-label` may reference a presenter-computed field (e.g. `full_name`) because the coordinator delivers already-decorated records from `store.getAll({})`.

---

## 🔧 Internals

Source: `components/options/src/options.js`. Pure event client — never imports or reads `data-store` directly.

### Coordinator wiring

The coordinator's `_serveOptions` handles `ashlar-options:request-data`: reads `data-ashlar-options` off the dispatching element, guards with `_ownsStore(name)`, calls `store.getAll({})` (no sort/filter/pagination — options always show the full set), and dispatches `ashlar-options:set-data { data }` back on the element. On every store mutation (`ready`, `created`, `updated`, `deleted`, `synced`), the coordinator's `_refreshAll()` re-serves every bound `<select>`.

### `<option>` creation

The one sanctioned `document.createElement` case in the library (mirrors the select-all checkbox of `ashlar-table-select`) — a native `<option>` carries only `value` + text, so a `<template>` would add ceremony for two string assignments.
