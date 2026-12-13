---
name: data-flow
classification: doctrine
status: stable
domain: frontend
summary: Unidirectional data flow in Ashlar - concern boundaries, template binding matrix, and dynamic form synchronization.
source: docs/architecture/data-flow.md
tags: [doctrine, data-flow, events, templates, forms]
---

# 🔄 Data Flow Architecture

## Summary

This document explains how data flows unidirectionally through Ashlar across the boundaries of its core components. It maps the responsibilities of the four major concerns (Data, Render, Submit, Validate), details the decision matrix for data-to-DOM rendering (`{{ }}` vs. `data-ashlar-field`), and details form binding and region filling strategies.

---

## 1. The Four Concerns

Ashlar divides data operations into four isolated concerns. Concerns must only interact via events and never directly manipulate or query another concern's private states:

| # | Concern | Component(s) | Primary Responsibility |
|---|---|---|---|
| **1** | **Data** | `data-store` | Manages local IndexedDB caches, local query execution, offline synchronization, and state updates. |
| **2** | **Render** | [`ashlar-table`](../components/table.md), [`list`](../components/list.md), [`chart`](../components/chart.md) | Visual rendering of datasets and translating visual actions or declarative mappings into query intent. |
| **3** | **Submit** | [`form`](../components/form.md), [`confirm`](../components/confirm.md), [`http`](../components/http.md) | Form serialization, submit gating, UX confirmation, and transport payloads. |
| **4** | **Validate** | [`validate`](../components/validate.md) | Field-level validation constraints, custom rules, and UI error displays. |

---

## 2. Unidirectional Read and Write Flows

Data moves strictly in predictable, asynchronous loops:

### A. The Read Loop
1. The **Data Store** (`data-store`) loads records from its local IndexedDB cache or syncs them from the server.
2. The store dispatches an `ashlar-data-store:ready` or `ashlar-data-store:loaded` event.
3. The **Coordinator** (`data-coordinator`) queries the store (e.g. `store.getAll()`) and dispatches `ashlar-table:set-data`, `ashlar-list:set-data`, or `ashlar-chart:set-data` to the bound view components.
4. Bound **Renderers** (`ashlar-table`, `list`, or `chart`) listen to these `set-data` events and redraw themselves dynamically.

### B. The Write Loop
1. The user submits a form.
2. `form` intercepts the submission to validate fields via `validate`. If all fields are valid, the native submit bubbles up.
3. The **Coordinator** catches the native submit at the document level (bubble phase), prevents the default browser reload, serializes inputs, and triggers a **parallel fan-out**:
   - **Local Cache:** Dispatches `ashlar-data-store:request-create` (or `request-update`/`request-delete`) to the store, which immediately updates IndexedDB and emits a state-changed event (`ashlar-data-store:created` / `updated` / `deleted`) to refresh the view.
   - **Outbox/Transport:** Enqueues the payload in `api-queue` (if present) or dispatches it directly via `api-connector`.
4. Upon server confirmation (`2xx` success):
   - **Create:** The coordinator dispatches `ashlar-data-store:request-update` to the store to execute an **id-swap (rekey)**, replacing the temporary ID (`_temp_<uuid>`) with the server ID.
   - **Update:** The coordinator dispatches `ashlar-data-store:request-update` with the confirmed server record to sync the cache.
5. Upon server rejection (`4xx`/`5xx` error):
   - **Create Rejection (4xx):** The coordinator dispatches `ashlar-data-store:request-delete` to discard the temporary record.
   - **Conflict (409 on Update):** Server wins; the coordinator dispatches `ashlar-data-store:request-update` carrying the server's remote record.
   - **Transient Error (Network/5xx):** The optimistic write remains in the local cache, and the queue retries transport draining when connectivity is restored.

---

## 3. Template Syntax Decision Matrix

Ashlar maps data fields onto DOM nodes differently depending on the rendering context:

| Context | `{{ field }}` | `data-ashlar-field` and sibling `fill()` bindings |
|---|---|---|
| **`renderList`** | Once, at clone time (`fillTemplate()`). | Re-run on every render where the caller's `fillFn` invokes `fill()`. |
| **`list` with template** | On item creation and whenever the raw value changes (`applyTokens()`). | Yes — full record on creation, changed keys on in-place row reuse. |
| **`ashlar-table` with template** | On row creation and whenever the raw value changes (`applyTokens()`). | No automatic `fill()` on row cells; use `data-ashlar-table-cell-attr="field:attr"` for attributes. |

> [!WARNING]
> **The Table Row Template Trap:** Putting `data-ashlar-field` inside a cloned `ashlar-table` row template is a silent no-op. `ashlar-table`'s row pipeline executes `compileTokens`/`applyTokens` and `data-ashlar-table-cell-attr` — it never calls `fill()`. (`list` does call `fill()` alongside `applyTokens` on templated items.)

---

## 4. Form Binding via `name` and `data-ashlar-fill-as`

Forms exchange data in two directions:
- **Serialization (Out):** `serializeForm()` parses inputs, mapping element `name` attributes to flat JSON record keys.
- **Population (In):** `populateForm()` maps JSON record keys to input elements.

### Keys and Attribute Decoupling:
- **`data-ashlar-fill-as`:** To decouple the backend data structure from form submission keys, set `data-ashlar-fill-as="key"` on an input. `populateForm()` will fill the input from `record[key]`, while the form submission payload will still use the standard `name` attribute.
- **Type Coercion:** If `opts.typed = true` is passed to `serializeForm()`, inputs are cast:
  - Single checkboxes return `true`/`false`.
  - Checkbox groups return a string array.
  - Number and range inputs return parsed floats (or `null` if empty).
  - Hidden inputs are **never** coerced, preserving their raw wire format.

---

## 5. Region Filling via `ashlarFill`

To fill both form inputs and display elements inside a container simultaneously (such as filling an edit modal), use the `ashlarFill` helper:

```js
window.Ashlar.ashlarFill(container, record);
```

### Flow and Behaviors:
- **Declarative triggers:** In HTML, click triggers can configure region fills via attributes:
  - `data-ashlar-fill-form="form-id"`: targets a form.
  - `data-ashlar-fill-{key}="value"`: configures data fields.
- **Null resets:** Calling `ashlarFill(container, null)` resets forms via `form.reset()` and clears all display elements matching `data-ashlar-field`.
- **Target Guards:** Components listening for `ashlar-fill` events that can contain nested fillable regions must guard themselves using `if (e.target !== this.dom) return;` to prevent bubbled descendant events from double-triggering.
