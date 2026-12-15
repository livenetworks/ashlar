---
name: ajax
classification: simple
status: stable
domain: frontend
summary: An HTML-over-the-wire network orchestration component that converts navigation links and form submissions into AJAX calls.
source: components/ajax/src/ajax.js
tags: [ajax, navigation, form, network]
---

# 🌐 ajax

> **Classification:** 🟢 Simple component (Layer 1 - Dynamic Content & Network Engine)  
> Applied to a container, link, or form via `data-ashlar-ajax`. It intercepts native `<a>` clicks and `<form>` submits,
> calling `e.preventDefault()` and issuing an AJAX request with `X-Requested-With: XMLHttpRequest`. On receiving a JSON
> response containing HTML fragments (`{ content: { "#id": "<html>" } }`), it replaces the target elements in the DOM in-place
> and updates browser history via `history.pushState()`.

---

## 1. Core Behavior & Responsibility

The `ajax` component implements **HTML-over-the-wire** interactions. It intercepts standard link navigations and form submissions inside an observed container and converts them into AJAX requests, updating designated DOM regions dynamically. It is defined in [ajax.js](../../components/ajax/src/ajax.js).

*   **Navigation Hijacking:** Intercepts click events on all child `<a>` links and submit events on all child `<form>` elements (unless exempted with `data-ashlar-ajax="false"`).
*   **Write Pipeline Precedence:** Form structures that carry the `data-ashlar-data-coordinator-scope` write routing attribute are ignored by `ajax` (the coordinator's write workflow handles them). `ajax` prints a single `console.warn` notifying the developer of the override.
*   **HTML-over-the-wire Updates:** Upon receiving a successful JSON response, `ajax` performs the following updates:
    *   `title`: Updates `document.title`.
    *   `content`: Iterates through a key-value map `{ "target-id": "HTML content" }`, finding each DOM node by ID and overwriting its `innerHTML`.
    *   `message`: Server-provided feedback is passed via `ashlar-ajax:success` / `ashlar-ajax:error` event details to Layer 2 coordinators (e.g. `ui-coordinator`) to trigger toast notifications.
*   **History Synchronization:** Updates the browser's URL address via `window.history.pushState` on successful GET actions or link navigations to preserve Back/Forward capability.
*   **Visual Loading States:** Disables form submission triggers during in-flight network requests, applies the `.ashlar-ajax--loading` class to the triggering element, and appends a temporary loader spinner (`.ashlar-ajax-spinner`).
*   **Security Integration:** Automatically appends CSRF tokens in headers (`X-CSRF-TOKEN`) and form parameters (`_token`) on non-idempotent actions.

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **No Client-side State Persistence:** Does not store data parameters offline (use [`data-store`](./data-store.md)).
> - **No Local Validation Gating:** Does not validate input criteria before submission (use [`validate`](./validate.md)).

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup: Container Navigation

LInks inside the container are loaded via fetch, and targets are updated based on the server response structure.

```html
<!-- Container where all child link navigations are handled via AJAX -->
<div data-ashlar-ajax id="main-content">
    <nav>
        <a href="/dashboard/analytics">Analytics</a>
        <!-- This link navigates normally (no AJAX) -->
        <a href="/logout" data-ashlar-ajax="false">Logout</a>
    </nav>
    
    <div id="dynamic-panel">
        <!-- Content will be replaced dynamically here -->
    </div>
</div>
```

### Variant 1: AJAX Form Submit

Submits form data asynchronously and receives updating DOM fragments.

#### HTML Markup
```html
<form action="/api/posts/save" method="POST" data-ashlar-ajax>
    <input type="text" name="title" required />
    <button type="submit">Save Post</button>
</form>
```

### Variant 2: AJAX Container with Excluded Elements

Excludes specific nested elements (links/forms) from being intercepted inside an AJAX-enabled container by using `data-ashlar-ajax="false"`.

#### HTML Markup
```html
<!-- Container triggers AJAX routing for all descendants -->
<div data-ashlar-ajax id="app-container">
    <!-- These will use AJAX -->
    <a href="/dashboard">Dashboard</a>
    <form action="/update-settings" method="POST"> ... </form>

    <!-- Excluded: These will perform native browser navigation / submission -->
    <a href="/download-pdf" data-ashlar-ajax="false">Download PDF</a>
    <form action="/legacy-logout" method="POST" data-ashlar-ajax="false"> ... </form>
</div>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-ajax` | Container/Form/Link | *none* (empty attribute) | — | Enables AJAX routing for the container and its descendants (or the specific form/link). Acts as a boolean flag. |
| `data-ashlar-ajax="false"` | Link/Form | `"false"` | — | **The only supported value.** Exempts/excludes the specific link or form from AJAX interception. |

> [!IMPORTANT]
> **Attribute Value Restriction:** The `data-ashlar-ajax` attribute operates as a presence-based trigger (like a boolean flag). 
> * **The only valid and supported value is `"false"`**, which is used to exclude/opt-out specific elements inside an AJAX-enabled container.
> * **Do not use custom values** (e.g., `data-ashlar-ajax="loginform"` or `data-ashlar-ajax="my-widget"`). The component does **not** accept, process, or assign behavior based on other string values. Using custom values will simply activate normal AJAX routing (acting the same as an empty attribute) but is a major anti-pattern that confuses both developers and AI agents.

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-ajax:before-start` | Emits | Yes | Fires before sending the request. Calling `e.preventDefault()` cancels the fetch. | `{ method: String, url: String }` |
| `ashlar-ajax:start` | Emits | No | Fires when the request is sent and loading spinners are attached. | `{ method: String, url: String }` |
| `ashlar-ajax:success` | Emits | No | Fires upon receiving a successful response (HTTP 2xx). | `{ method: String, url: String, data: Object }` |
| `ashlar-ajax:error` | Emits | No | Fires when the request fails (network error or HTTP error codes). | `{ method: String, url: String, status: Number, data: Object\|null, error: Error\|null }` |
| `ashlar-ajax:complete` | Emits | No | Fires after clean-up actions have completed. | `{ method: String, url: String }` |
| `ashlar-ajax:aborted` | Emits | No | Fires when a newer GET supersedes this in-flight GET (its response writes document-wide: title, ids, history). Ends the lifecycle in place of `success`/`error`/`complete`. Non-GET requests are never aborted. | `{ method: String, url: String }` |

Every `ashlar-ajax:start` is followed by exactly one of `ashlar-ajax:complete` or `ashlar-ajax:aborted`.

*Notification Integration:* Toast notifications upon AJAX success or failure are handled by Layer 2 coordinators (e.g., [`ui-coordinator`](./ui-coordinator.md)), which listen for `ashlar-ajax:success` and `ashlar-ajax:error` and dispatch `ashlar-toast:enqueue`.

---

## 4. CSS Styling & Behavioral Concept

Visual styling governs the disabled loading states and the injection spinner element.

```scss
.ashlar-ajax--loading {
    position: relative;
    pointer-events: none; // Prevent duplicate clicks
    opacity: 0.8;
}

.ashlar-ajax-spinner {
    display: inline-block;
    width: 1em;
    height: 1em;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: ashlar-ajax-spin 0.75s linear infinite;
    margin-left: 0.5rem;
    vertical-align: text-bottom;
}

@keyframes ashlar-ajax-spin {
    to { transform: rotate(360deg); }
}
```

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **aria-live:** Since content is swapped dynamically inside target nodes without full-page reloads, target containers should carry `aria-live="polite"` so screen readers declare changes to visually impaired users.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Mismatched Server Response format:** The server must return a structured JSON response specifying target elements. If the server yields raw HTML directly instead of structured JSON, parsing fails.
>    *Expected JSON format:*
>    ```json
>    {
>      "title": "New Title",
>      "content": {
>        "dynamic-panel": "<p>Updated content</p>"
>      }
>    }
>    ```
> 2. **Neglecting Hash Anchors:** anchors navigating internally to page fragments (e.g., `<a href="#settings">`) should carry `data-ashlar-ajax="false"` to prevent unneeded routing scans.
> 3. **Form Scope Collision:** Do not combine `data-ashlar-ajax` and `data-ashlar-data-coordinator-scope` on the same form. Form-scope targets are reserved for local-first coordinator routing and will bypass `ajax`.
> 4. **Trust Boundary — Server-Rendered HTML Preserved As-Is:** AJAX preserves server-rendered HTML as-is. It must never sanitize, normalize, filter, or modify the markup before insertion. The server-rendered fragment is the source of truth, so the endpoint must render each `content[id]` fragment from an application-controlled template, escape untrusted values for their output context, and sanitize user-authored rich HTML before rendering (including for same-origin responses).

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant User
    participant Link as a[data-ashlar-ajax]
    participant AjaxJS as ajax JS
    participant Browser as Browser History
    participant Server as Backend API
    participant Target as DOM Target Container

    User->>Link: Click
    Link->>AjaxJS: Intercept click event
    AjaxJS->>Link: dispatch ashlar-ajax:before-start
    AjaxJS->>Link: dispatch ashlar-ajax:start
    AjaxJS->>Link: Add class .ashlar-ajax--loading & append spinner
    
    AjaxJS->>Server: Send fetch request (headers: XMLHttpRequest, Accept: json)
    Server-->>AjaxJS: Return JSON { title, content: { 'target-id': '...' } }
    
    alt HTTP Success (200)
        AjaxJS->>Target: innerHTML = new content
        AjaxJS->>Browser: history.pushState(url)
        AjaxJS->>Link: dispatch ashlar-ajax:success
    else HTTP Error (500/404)
        AjaxJS->>Link: dispatch ashlar-ajax:error
    end

    AjaxJS->>Link: Remove class .ashlar-ajax--loading & remove spinner
    AjaxJS->>Link: dispatch ashlar-ajax:complete
```

---

## 7. Related Components

- [`toast`](./toast.md) — Receives global `ashlar-toast:enqueue` notifications triggered by response messages.
- [`router`](./router.md) — Listens for history state shifts to keep UI routing synchronized.
- [`form`](./form.md) — Normal forms can be enriched with `ajax` for async submissions. Forms utilizing `data-ashlar-data-coordinator-scope` are managed by the [`data-coordinator`](./data-coordinator.md).
