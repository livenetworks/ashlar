---
name: sortable
classification: simple
status: stable
domain: frontend
summary: A touch-friendly drag-and-drop reordering primitive using Pointer Events.
source: components/sortable/src/sortable.js
tags: [interactions, drag-and-drop, sorting, list]
---

# 🔀 sortable

> **Classification:** 🟢 Simple Component / Drag & Drop Reordering Primitive  
> Applied to a `<ul data-ashlar-sortable>` or `<ol data-ashlar-sortable>` list (or `<div>` container). It listens for `pointerdown`,
> `pointermove`, and `pointerup` events on direct children (or `[data-ashlar-sortable-handle]`), applies `.ashlar-sortable--dragging`
> to the dragged item, reorders siblings in the DOM as the pointer crosses their midpoints, and slides them with the Web Animations API
> on `translate`. On release, it cleans up classes/ARIA and emits `ashlar-sortable:reordered` (`{ item, oldIndex, newIndex }`) once when
> the index changed. State is governed strictly by the `data-ashlar-sortable` attribute; it makes zero network requests (persist order
> via a thin coordinator using [`http`](./http.md) `ashlar-http:request` with a deduplication `key`).

---

## 1. Core Behavior & Responsibility

- **Core Role:** Provides drag-and-drop reordering of direct child DOM elements within a parent container (`[data-ashlar-sortable]`).
- **Touch-Friendly Interaction:** Operates exclusively using the modern browser Pointer Events API (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`), supporting mouse, touch, and stylus input without reliance on heavy HTML5 drag-and-drop APIs.
- Located in [`components/sortable/src/sortable.js`](../../components/sortable/src/sortable.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT persist order to the backend** — `sortable` only updates the visual/DOM hierarchy (`insertBefore`). Saving the new order is delegated to a thin project coordinator listening for `ashlar-sortable:reordered` and dispatching [`http`](./http.md) Path B (`ashlar-http:request` with an explicit `key` to abort superseded in-flight reorder POSTs).
> - **Does NOT write inline `style` attributes** — State is applied via CSS classes (`.ashlar-sortable--dragging`, `.ashlar-sortable--active`) and ARIA attributes. Sibling movement runs through Web Animations API `translate` animations, leaving inline `style` untouched.
> - **Does NOT implement domain business logic** — It maintains strict component isolation, managing only coordinates and child DOM reordering.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup (Drag-anywhere list)

Annotating the container (`<ul>`, `<ol>`, or `<div>`) with `data-ashlar-sortable` makes all direct children interactive and draggable:

```html
<ul data-ashlar-sortable>
    <li>First Item</li>
    <li>Second Item</li>
    <li>Third Item</li>
</ul>
```

### Variant 1: Dedicated Handles (`data-ashlar-sortable-handle`)

To prevent accidental drags on mobile when clicking text/buttons inside list items, drag handles can be specified. If present, dragging is initiated ONLY from the handle:

```html
<ol data-ashlar-sortable>
    <li>
        <span data-ashlar-sortable-handle class="sortable-handle" aria-label="Move item">
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-grip-vertical"></use></svg>
        </span>
        <span>Board Configuration</span>
    </li>
    <li>
        <span data-ashlar-sortable-handle class="sortable-handle" aria-label="Move item">
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-grip-vertical"></use></svg>
        </span>
        <span>User Management</span>
    </li>
</ol>
```

### Variant 2: Disabled List (`data-ashlar-sortable="disabled"`)

Drag interactions can be blocked dynamically or statically:

```html
<ul data-ashlar-sortable="disabled">
    <li>Locked Item 1</li>
    <li>Locked Item 2</li>
</ul>
```

### Variant 3: Persisting Order with Automatic Cancellation (`http` Path B + Rollback)

Wire `ashlar-sortable:reordered` to [`http`](./http.md) Path B (`ashlar-http:request` with a per-list `key`). If the user drags again before the previous save completes, `http` automatically aborts the superseded in-flight POST silently (no `ashlar-http:error` is fired), so only the latest order commits. Track `lastConfirmedOrder` so rapid consecutive drags roll back cleanly to the last server-confirmed DOM state on failure:

```html
<ul id="task-list" data-ashlar-sortable>
    <li data-task-id="101">
        <span data-ashlar-sortable-handle class="sortable-handle">
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-grip-vertical"></use></svg>
        </span>
        <span>Task 1: Database Config</span>
    </li>
    <li data-task-id="102">
        <span data-ashlar-sortable-handle class="sortable-handle">
            <svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-grip-vertical"></use></svg>
        </span>
        <span>Task 2: Implement REST APIs</span>
    </li>
</ul>

<script>
(function () {
    const list = document.getElementById('task-list');
    if (!list) return;

    let lastConfirmedOrder = Array.from(list.children);

    function rollback(message) {
        lastConfirmedOrder.forEach(function (node) {
            list.appendChild(node);
        });
        window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
            detail: { type: 'error', title: 'Error', message: message }
        }));
    }

    list.addEventListener('ashlar-sortable:reordered', function () {
        const body = new FormData();
        Array.from(list.children).forEach(function (child) {
            const id = child.getAttribute('data-task-id');
            if (id) body.append('ids[]', id);
        });

        // Same `key` tells http Path B to abort any earlier in-flight POST for this list
        list.dispatchEvent(new CustomEvent('ashlar-http:request', {
            bubbles: true,
            detail: {
                url: '/api/tasks/reorder',
                method: 'POST',
                body: body,
                key: 'reorder-' + list.id
            }
        }));
    });

    list.addEventListener('ashlar-http:response', function (e) {
        if (!e.detail) return;
        if (!e.detail.ok) {
            rollback('Failed to sync order (' + e.detail.status + '). Rolled back changes.');
            return;
        }
        lastConfirmedOrder = Array.from(list.children);
        window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
            detail: { type: 'success', title: 'Saved', message: 'Order successfully saved.' }
        }));
    });

    // Aborted requests are silent and never dispatch ashlar-http:error
    list.addEventListener('ashlar-http:error', function () {
        rollback('Network error while saving order. Rolled back changes.');
    });
})();
</script>
```

> [!NOTE]
> `ashlar-http:request` intentionally forwards only `{ method, body, signal }` to `fetch()` (no custom `headers` field in `detail`). Use `FormData` with `ashlar-http:request` as shown above, or use Variant 4 when your backend requires custom headers such as `Content-Type: application/json`, `X-CSRF-TOKEN`, or `Authorization`.

### Variant 4: JSON POST with Custom Headers & Manual `AbortController`

When an endpoint requires JSON (`Content-Type: application/json`) or custom auth/CSRF headers, maintain a local `AbortController` per list in a lean IIFE coordinator:

```html
<script>
(function () {
    const list = document.getElementById('task-list');
    if (!list) return;

    let lastConfirmedOrder = Array.from(list.children);
    let controller = null;

    list.addEventListener('ashlar-sortable:reordered', async function () {
        if (controller) controller.abort();
        controller = new AbortController();
        const signal = controller.signal;

        const ids = Array.from(list.children)
            .map(function (child) { return child.getAttribute('data-task-id'); })
            .filter(Boolean);

        try {
            const response = await fetch('/api/tasks/reorder', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
                },
                body: JSON.stringify({ ids: ids }),
                signal: signal
            });
            if (!response.ok) throw new Error('Server error: ' + response.status);

            lastConfirmedOrder = Array.from(list.children);
            window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
                detail: { type: 'success', title: 'Saved', message: 'Order successfully saved.' }
            }));
        } catch (err) {
            if (err && err.name === 'AbortError') return; // Superseded by newer drag
            lastConfirmedOrder.forEach(function (node) { list.appendChild(node); });
            window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
                detail: { type: 'error', title: 'Error', message: 'Failed to sync order. Rolled back changes.' }
            }));
        }
    });
})();
</script>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-sortable` | Wrapper | `"disabled"` \| `""` | `""` | Main component indicator. If `"disabled"`, drag reordering is deactivated. |
| `data-ashlar-sortable-handle` | Descendant of list item | Marker | — | If present, dragging can only start on this handle element. |
| `aria-roledescription` | Wrapper | `String` | `"sortable list"` | Automatically applied on initialization to assist screen readers. |
| `aria-grabbed` | Dragged item | `Boolean` string | `"true"` | Placed on the active item during drag; removed once dropped. |

### Programmatic JS API

Direct instance operations via `element.ashlarSortable`:

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarSortable.isEnabled` | `(property)` | `Boolean` | Read-only query reflecting whether `data-ashlar-sortable` is active (not `"disabled"`). |
| `element.ashlarSortable.destroy` | `()` | `void` | Removes event bindings and cleans up the instance property. |

To enable or disable sorting programmatically, write the DOM attribute directly (`el.setAttribute('data-ashlar-sortable', '')` or `el.setAttribute('data-ashlar-sortable', 'disabled')`).

### Events API

All events bubble from the parent container (`this.dom`):

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-sortable:before-drag` | Emits | Yes | Dispatched on `pointerdown` before starting a drag. If canceled, dragging is aborted. | `{ item: HTMLElement, index: number }` |
| `ashlar-sortable:drag-start` | Emits | No | Dispatched when dragging commences and pointer capture is acquired. | `{ item: HTMLElement, index: number }` |
| `ashlar-sortable:reordered` | Emits | No | Dispatched on pointer release, only when the item's DOM index changed (`oldIndex` is the index at drag start). | `{ item: HTMLElement, oldIndex: number, newIndex: number }` |
| `ashlar-sortable:enabled` | Emits | No | Dispatched when transitioning from `"disabled"` to active. | `{ target: HTMLElement }` |
| `ashlar-sortable:disabled` | Emits | No | Dispatched when `data-ashlar-sortable` changes to `"disabled"`. | `{ target: HTMLElement }` |

---

## 4. CSS Styling & Behavioral Concept

### CSS State Hooks

| CSS Class | Target Element | Description |
|---|---|---|
| `.ashlar-sortable--active` | Container | Active while a drag session is in progress. Used to suppress text selection. |
| `.ashlar-sortable--dragging` | Dragged Item | Active on the item being dragged; it keeps its slot while the others move around it. Usually lowers opacity (e.g., `opacity: 0.4`). |

### Recommended SCSS Styles

```scss
[data-ashlar-sortable] {
    list-style: none;
    padding: 0;
    margin: 0;

    &.ashlar-sortable--active {
        user-select: none;
    }

    > li, > div {
        user-select: none;

        &.ashlar-sortable--dragging {
            opacity: 0.4;
            outline: var(--border-width-strong) dashed var(--color-accent);
            outline-offset: calc(-1 * var(--border-width-strong));
        }
    }
}

[data-ashlar-sortable-handle],
.sortable-handle {
    touch-action: none;
    cursor: grab;

    &:active {
        cursor: grabbing;
    }
}
```

### Behavioral Concept (Pointer Capture & Midpoint Collision)

- **Pointer Capture:** On `pointerdown`, the handle obtains pointer capture (`setPointerCapture`). This prevents drag interruption if the mouse/finger moves outside the viewport or off the list items during rapid movement.
- **Live Midpoint Collision & FLIP Slides:** During movement, `clientY` is hit-tested against a cached snapshot of sibling layout rects shifted by the list's scroll delta (never read from animated rects). Crossing a sibling's midpoint moves the siblings between the dragged item and the target slot via `insertBefore` (leaving the dragged node in place so capture holds) and runs a WAAPI `translate` FLIP slide (skipped under `prefers-reduced-motion` or without `Element.animate`).
- **Cancel & Destroy Restore:** `pointercancel` restores the original order with a slide and emits nothing; `destroy()` restores without animation, cancels running slides, and cleans up listeners and capture.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- **`aria-roledescription="sortable list"`:** Placed on the root container so screen readers describe the drag capability.
- **`aria-grabbed="true"`:** Dynamically toggled on the active element to indicate selection state.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Omitting `touch-action: none;` on Drag Triggers:**
>    On touch devices, if drag handles or target elements lack `touch-action: none`, the browser will intercept touch gestures as page scrolling (pan-scroll). This terminates pointer capture immediately and triggers `pointercancel`.
> 2. **Assuming Auto-Syncing:**
>    `sortable` is solely a DOM sorting primitive. It **never performs network requests**. Wire `ashlar-sortable:reordered` to [`http`](./http.md) (`ashlar-http:request` with a per-list `key`) — or a local `AbortController` when custom headers are needed — so rapid drags abort superseded POSTs.
> 3. **Improper Handle Nesting:**
>    `data-ashlar-sortable-handle` elements must reside within a direct child element of the `data-ashlar-sortable` container. If placed outside, the sorting engine cannot associate the target gesture with a list item.
> 4. **Drags Triggered on Form Elements:**
>    If no handle is defined, clicking links, buttons, or input text inside items starts a drag action. For lists with interactive controls, **always define a `data-ashlar-sortable-handle`**.
> 5. **Author `translate` on Items:**
>    Author `translate` on items is replaced during the slide. Keep item offsets in margin, padding, or an inner wrapper.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Pointer)
    participant DOM as DOM ([data-ashlar-sortable])
    participant JS as sortable.js
    participant Coord as Coordinator / http

    User->>DOM: PointerDown on handle or item
    DOM->>JS: event: pointerdown
    JS->>DOM: Emit cancelable 'ashlar-sortable:before-drag'
    alt if before-drag is canceled (preventDefault)
        DOM-->>User: Aborts interaction
    else is allowed
        JS->>DOM: e.preventDefault() & handle.setPointerCapture()
        JS->>DOM: Add .ashlar-sortable--dragging & aria-grabbed="true"
        JS->>DOM: Add .ashlar-sortable--active to container
        JS->>DOM: Emit 'ashlar-sortable:drag-start'
        
        loop Dragging Session
            User->>DOM: PointerMove
            DOM->>JS: event: pointermove
            JS->>DOM: Hit-test cached layout, move siblings, FLIP slide
        end

        alt PointerUp
            User->>DOM: PointerUp
            DOM->>JS: event: pointerup
            JS->>DOM: Commit live order, clean classes, emit reordered only if index changed
            DOM->>Coord: Dispatch ashlar-http:request (keyed POST, aborts prior in-flight reorder)
        else PointerCancel / destroy
            User->>DOM: PointerCancel / destroy()
            DOM->>JS: cancel or teardown
            JS->>DOM: Restore original order, no event
        end
    end
```

---

## 7. Related Components

- [`http.md`](./http.md) — Explicit-key (`Path B`) request deduplication that aborts superseded in-flight reorder POSTs during rapid drags.
- [`repeater.md`](./repeater.md) — Composes `data-ashlar-sortable` on `[data-ashlar-repeater-list]` with optional sequential reindexing on `ashlar-sortable:reordered`.
- [`table.md`](./table.md) — Table displays that utilize sortable row primitives.
- [`data-coordinator.md`](./data-coordinator.md) — Mediates backend syncing for model order modifications.
- [`toast.md`](./toast.md) — Outputs success/error status toasts for reordering transactions.
