# include

> Applied to a template element (`<template data-ashlar-include="/path.html">`). On initial page boot, it delays page-wide component sweeps, shares fetch promises across duplicate URLs, and injects the retrieved HTML into the template's `.content` fragment before dispatching `ashlar-include:loaded`. It acts solely as an asynchronous template loader without initializing child components or modifying router consumers.

External partial loader for `<template>` elements.

`include` lets the *content* of an existing `<template>` be loaded from an external file asynchronously, while the template keeps its own identity. Because only the content moves, no consuming component changes: `cloneTemplate` and router view cloning continue to function seamlessly.

---

## 🧭 Philosophy

- **Zero JS View Logic:** Pages that don't need a build step can share templates, empty states, or route views across files without copy-pasting.
- **Boot Gating (No race conditions):** Automatically delays page-wide component initialization (e.g., `ashlar-table` data fetches) until the initial hosts' fetches have completed.
- **Deduplication:** Multiple host elements pointing to the same external URL share a single fetch promise, avoiding duplicate network requests.
- **Orthogonality:** The component only populates its host `<template>`. It does not parse or initialize nested components; the central MutationObserver handles subtree additions as they enter the document.

---

## 📦 Minimal Blueprint

```html
<template data-ashlar-template="documents-row" data-ashlar-include="/tpl/documents-row.html"></template>
```

When compiled/loaded, the contents of `/tpl/documents-row.html` are fetched and injected into the template's `.content` fragment.

Route views can be loaded the same way, with zero changes to `router` — it still finds `<template data-ashlar-route>` and clones `.content` as usual:

```html
<template data-ashlar-route="/users" data-ashlar-route-target="main" data-ashlar-include="/views/users.html"></template>
```

---

## 🛠️ Declarative API Contract

### Attributes

| Attribute | Value | Description |
|---|---|---|
| `data-ashlar-include` | `URL` | The external URL to fetch HTML content from. Only valid on `<template>` elements. |

---

## ⚡ DOM Events

The component dispatches bubbling events from the host `<template>` element:

| Event | `detail` Object | Description |
|---|---|---|
| `ashlar-include:loaded` | `{ target, url }` | Dispatched when the HTML content is successfully fetched, parsed, and injected. |
| `ashlar-include:error` | `{ target, url, error }` | Dispatched when the fetch fails. |

---

## ⚠️ Common Pitfalls

- **Content vs. Registry:** The partial file must contain the *content* of the template itself (e.g. `<tr>...</tr>`), NOT a registry of named `<template>` wrappers. (Nested templates at any depth inside the partial are supported, but wrapping the partial itself in `<template data-ashlar-template="...">` inside the file creates a dead registry: that outer wrapper is never cloned by anything, so its content never reaches the document.)
- **Template Hosts Only:** Placing `data-ashlar-include` on non-`<template>` elements (e.g. `<div>`) is not supported. Such hosts are never matched by the component's selector, so they are silently ignored and no fetch is attempted.
- **Late-entering Hosts are Ungated:** Hosts created and inserted into the DOM *after* the initial page boot are processed by the MutationObserver, but they do not gate the page (they load asynchronously while other components run).
- **Standalone Bundle Script Order:** If you load individual component files (e.g. `components/table/table.js`) instead of using the master bundle (`components/index.js`), you **must** ensure that `include.js` executes before all other components. Use plain script tags or `defer` (never `async`), otherwise other components will run their DOMContentLoaded sweeps and bypass the gate.
- **Trust Boundary (Trusted Application Templates Only):** `data-ashlar-include` treats the fetched partial as a **trusted application template** (analogous to `<script src>`). It is **not** sanitized — sanitizing would strip `data-ashlar-*` bindings, forms, and table structures. While `<script>` elements parsed via `template.innerHTML` are marked "already started" and remain inert after cloning, inline event-handler attributes (such as `onclick` or `onerror`) **do** execute once cloned into the document. Never point `data-ashlar-include` at a user-controlled URL or at HTML containing unescaped user data; the server must escape all user-supplied values in included templates, and deployments should enforce a strict Content Security Policy (CSP) as defense in depth.

---

## 🔧 Internals

During page loading, `include` hooks into `holdInit()` and `releaseInit()`. When the page boots:
1. `include` discovers all initial `template[data-ashlar-include]` hosts.
2. It calls `holdInit()` for each valid host, raising the global pending boot counter.
3. Other components check the counter during their boot phase and queue their initialization functions if the counter is above zero.
4. Each fetch fetches and caches the request promise to deduplicate network requests. A rejected promise is evicted from the cache the moment it rejects, so a host created later (e.g. via the MutationObserver) retries the fetch rather than failing instantly against a stale rejection.
5. The HTML is parsed using a dummy `<template>` element (which preserves table-specific nodes like `<tr>`, `<td>`, `<option>`) and appended to `this.dom.content`.
6. Once a load succeeds or fails, the host calls `releaseInit()`.
7. Once the counter reaches zero, the boot queue is drained in push order.
