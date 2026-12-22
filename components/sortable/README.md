# sortable

> Applied to a `<ul data-ashlar-sortable>` or `<ol data-ashlar-sortable>` list (or `<div>` container). It listens for `pointerdown`, `pointermove`, and `pointerup` events
> on list items (or `[data-ashlar-sortable-handle]`). On drag, it adds `.ashlar-sortable--dragging`, reorders siblings in the DOM as the pointer crosses their midpoints, and slides them with the Web Animations API. On release, it removes drag classes and emits `ashlar-sortable:reordered` (`{ item, oldIndex, newIndex }`) once when the index changed — zero network requests.

---

## 🧭 Philosophy & Architecture

1. **Pointer Concurrency:** Built natively on Pointer Events APIs (`pointerdown`, `pointermove`, `pointerup`). It replaces heavy HTML5 Drag & Drop frameworks, offering high-performance dragging and layout shifts across desktop, mobile, and hybrid touch displays.
2. **Visual Isolation:** The primitive writes no inline `style` attribute and exposes CSS state hooks (e.g. `.ashlar-sortable--dragging`) on active elements. Sibling movement runs through `Element.animate()` on `translate`, so an author-set `translate` on items is replaced for the duration of the slide.
3. **HTML Attribute as Single Source of Truth:** Component states are governed entirely by the `data-ashlar-sortable` attribute. Writing the attribute is the only way to enable or disable the component; the write is observed via `MutationObserver` to coordinate internals.

---

## 📦 Minimal Blueprint

### Drag Anywhere List
Mark the container list directly with `data-ashlar-sortable`. All direct children become instantly sortable.
```html
<ul data-ashlar-sortable>
  <li>First Item</li>
  <li>Second Item</li>
  <li>Third Item</li>
</ul>
```

### Handles-Only List (Premium Touch-Safe)
For touch screens, limit drag triggers to a specific nested grab handle via `data-ashlar-sortable-handle`.
```html
<ol data-ashlar-sortable>
  <li>
    <span data-ashlar-sortable-handle>
      <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-menu"></use></svg>
    </span>
    <span>Dashboard</span>
  </li>
  <li>
    <span data-ashlar-sortable-handle>
      <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-menu"></use></svg>
    </span>
    <span>Users</span>
  </li>
</ol>
```

---

## 🛠️ Declarative API Contract

### HTML Attributes

| Attribute | Elements | Description |
| :--- | :--- | :--- |
| `data-ashlar-sortable` | Container (`<ul>`, `<ol>`, etc.) | Component root. Can be empty (enabled) or `"disabled"`. |
| `data-ashlar-sortable-handle` | Descendant of list item | Identifies drag trigger. When present, pointer clicks outside fail to drag. |

### CSS Class Hooks

The component toggles these visual state classes at runtime:

| Class | Element | Description |
| :--- | :--- | :--- |
| `.ashlar-sortable--active` | Container | Drag session in progress. Pointer events on text selection are locked. |
| `.ashlar-sortable--dragging` | Dragged item | The item being dragged. It keeps its slot while the other items move around it. |

---

## ⚡ DOM Events

All events bubble from the container element.

### `ashlar-sortable:before-drag`
Fired when pointer down triggers drag.
- **Cancelable**: Yes. Call `e.preventDefault()` to cancel the drag action (e.g. list is locked).
- **Payload (`detail`)**: `{ item: HTMLElement, index: number }`

### `ashlar-sortable:drag-start`
Fired right after a drag is committed (after `before-drag` passes, capture is set, and drag classes are applied).
- **Payload (`detail`)**: `{ item: HTMLElement, index: number }`

### `ashlar-sortable:reordered`
Fired once on release when the item's index changed; `oldIndex` is the index at drag start.
- **Payload (`detail`)**: `{ item: HTMLElement, oldIndex: number, newIndex: number }`

**Cancel:** `pointercancel` and `destroy()` during a drag restore the original order and do not fire `ashlar-sortable:reordered`.

### `ashlar-sortable:enabled` / `ashlar-sortable:disabled`
Fired when `data-ashlar-sortable` toggles between enabled and `"disabled"` — written directly on the host and picked up by the shared `MutationObserver`.
- **Payload (`detail`)**: `{ target: HTMLElement }`

---

## ⚠️ Common Pitfalls

- **Missing `touch-action: none`:** Drag handles must carry `touch-action: none` in CSS. Failing to add this prevents mobile browsers from scrolling, causing the browser to capture pointer tracks and breaking touch drags.
- **Auto-Sync Assumptions:** The primitive does not call servers automatically. Wire `ashlar-sortable:reordered` to `ashlar-http:request` with a per-list `key` so rapid drags automatically abort any superseded in-flight POST request:
  ```javascript
  list.addEventListener('ashlar-sortable:reordered', function () {
    const body = new FormData();
    Array.from(list.children).forEach(li => body.append('ids[]', li.dataset.id));

    list.dispatchEvent(new CustomEvent('ashlar-http:request', {
      bubbles: true,
      detail: { url: '/api/items/reorder', method: 'POST', body, key: 'reorder-' + list.id }
    }));
  });
  ```
  *(Note: `ashlar-http:request` forwards `{ method, body, signal }` only and does not accept custom `headers`; if your endpoint requires `Content-Type: application/json` or `X-CSRF-TOKEN`, use native `fetch()` with a local `AbortController`.)*

---

## 🔧 Internals

Source: `components/sortable/src/sortable.js`. Each `[data-ashlar-sortable]` container gets an `AshlarSortable` instance at `element.ashlarSortable` (`dom`, `isEnabled`, `_dragging`, `_handle`, `_startIndex`, `_rects`, `_animations`).

### Handle resolution

On `pointerdown`: if the target (or an ancestor) carries `data-ashlar-sortable-handle`, walk up from the handle to the direct container child — that's the drag item. If no handle is under the pointer but handles exist elsewhere in the container, abort (click was outside a handle). If no handles exist anywhere in the container, the clicked child itself is the handle. Either way the resolved item is validated as a direct child of the container before drag starts.

### Pointer lifecycle

`pointerdown` → resolve item → dispatch cancelable `ashlar-sortable:before-drag` (abort on `preventDefault()`, before any class or capture is applied) → `setPointerCapture` on the handle → set `_dragging`, apply `.ashlar-sortable--active`/`--dragging`, `aria-grabbed` → attach `pointermove`/`pointerup`/`pointercancel` on the handle.

`pointermove` (throttled per animation frame): hit-test `clientY` against the cached layout-rect midpoints shifted by the list's scroll delta (layout rects are refreshed after every reorder and never read from animated siblings). When the pointer crosses into a different slot, `_placeAt` moves the siblings between the dragged item's slot and the target slot via `insertBefore` (the dragged node is never moved, so pointer capture holds) and slides displaced elements via FLIP using `Element.animate()` on `translate` (skipped under `prefers-reduced-motion` or without `Element.animate`).

`pointerup`/`pointercancel`: `pointerup` applies its own `clientY`, cleans up classes, `aria-grabbed`, listeners, and capture, and dispatches `ashlar-sortable:reordered` once when the index changed from drag start. `pointercancel` restores the original order with a FLIP slide and dispatches nothing. `destroy()` restores the original order without animation, cancels running animations, removes listeners, releases capture, and removes `aria-roledescription`. This is pure DOM manipulation — no data model is touched; the event is the only signal for consumers to persist order.

### Attribute-driven enable/disable

`data-ashlar-sortable` (absent value) = enabled, `data-ashlar-sortable="disabled"` = disabled. The shared `MutationObserver` picks up the attribute write, updates `isEnabled` inline, and dispatches `ashlar-sortable:enabled`/`ashlar-sortable:disabled`. No cancelable before-event — the state change is immediate.

### MutationObserver

One global observer on `document.body`: `childList` (subtree) auto-initializes `[data-ashlar-sortable]` containers; `attributes` on `data-ashlar-sortable` re-syncs `isEnabled` on existing instances. Moving siblings during a drag produces the same one-removal-one-addition mutation as any `insertBefore`; the lifecycle observer skips `destroy()` for nodes that are back in the document and `_initElement` is idempotent.
