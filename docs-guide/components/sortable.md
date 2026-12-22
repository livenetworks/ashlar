---
title: Sortable
summary: Reorders vertical list or container items via touch-friendly Pointer Events drag-and-drop, optionally scoped to drag handles.
since: 3.0
category: UI Components
order: 45
---

# Sortable

> Put `data-ashlar-sortable` on a `<ul>`, `<ol>`, or `<div>` container so users can drag direct children (or `[data-ashlar-sortable-handle]` grips) with mouse, touch, or pen to reorder items in the DOM and emit `ashlar-sortable:reordered`.

## When to use it

- Drag-and-drop task prioritization, menu builders, pinned items, or [`repeater`](./repeater.md) row reordering.
- Use [`sort`](./sort.md) instead for column/field alphabetical or numeric sorting.
- Always follow up `ashlar-sortable:reordered` with your own request (for example via [`http`](./http.md)) when ordering needs to persist on the server—`sortable` only moves DOM nodes.

## Quick start

Add `data-ashlar-sortable` to any list (include `[data-ashlar-sortable-handle]` inside items whenever rows also contain buttons, checkboxes, inputs, or links):

```html
<ol data-ashlar-sortable>
	<li>
		<span data-ashlar-sortable-handle aria-label="Drag to reorder">⋮⋮</span>
		<span>Database configuration</span>
	</li>
	<li>
		<span data-ashlar-sortable-handle aria-label="Drag to reorder">⋮⋮</span>
		<span>API deployment</span>
	</li>
</ol>
```

## How it works

`sortable` operates exclusively via Pointer Events (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) so mouse, touch, and stylus work without HTML5 Drag-and-Drop quirks. On initialization, it sets `aria-roledescription="sortable list"` on the host.

When `pointerdown` starts on a `[data-ashlar-sortable-handle]` (or anywhere inside a direct child when no handle exists inside the list):
1. It emits cancelable `ashlar-sortable:before-drag` (`{ item, index }`).
2. Acquires `setPointerCapture` on the handle, adds `.ashlar-sortable--active` to the container and `.ashlar-sortable--dragging` + `aria-grabbed="true"` to the dragged item, and emits `ashlar-sortable:drag-start`.
3. During `pointermove` (throttled per animation frame), it compares `clientY` against cached sibling layout midpoints shifted by the list's scroll delta (refreshed after each reorder, without reading animated positions). Crossing into another slot moves the siblings between the dragged item and the target slot via `insertBefore` (keeping the dragged node in place so pointer capture holds) and slides displaced items with the Web Animations API on `translate` (skipped under `prefers-reduced-motion` or without `Element.animate`).
4. On `pointerup`, it applies the release pointer position, cleans up drag classes and `aria-grabbed`, and emits `ashlar-sortable:reordered` (`{ item, oldIndex, newIndex }`) once when the item's index changed from drag start. On `pointercancel`, it restores the original order with a slide and emits nothing. Capture-phase `click` suppression prevents dragging a handle nested inside an `<a>` from triggering link navigation.

Writing `data-ashlar-sortable="disabled"` blocks future drags and emits `ashlar-sortable:disabled`. Note that vertical midpoint detection targets stacked vertical lists/rows rather than multi-column horizontal grids.

## Examples

### Persisting order and cancelling stale drags with `http`

Give `ashlar-http:request` a stable deduplication `key` so consecutive rapid drags abort superseded in-flight saves cleanly, rolling back DOM order on failure:

```html
<ul id="task-order" data-ashlar-sortable>
	<li data-id="11"><span data-ashlar-sortable-handle aria-label="Reorder">⋮⋮</span> Draft specs</li>
	<li data-id="12"><span data-ashlar-sortable-handle aria-label="Reorder">⋮⋮</span> Review PR</li>
</ul>

<script>
	const list = document.getElementById('task-order');
	let confirmed = Array.from(list.children);

	list.addEventListener('ashlar-sortable:reordered', () => {
		const body = new FormData();
		for (const el of list.children) {
			if (el.dataset.id) body.append('ids[]', el.dataset.id);
		}
		list.dispatchEvent(new CustomEvent('ashlar-http:request', {
			bubbles: true,
			detail: { url: '/api/tasks/reorder', method: 'POST', body, key: 'reorder-tasks' }
		}));
	});

	list.addEventListener('ashlar-http:response', (e) => {
		if (e.detail?.ok) {
			confirmed = Array.from(list.children);
		} else {
			for (const el of confirmed) list.appendChild(el);
		}
	});
</script>
```

### Disabling and re-enabling drag reordering

Toggle `data-ashlar-sortable` between `"disabled"` and `"enabled"` (or `""`):

```html
<ul id="locked-list" data-ashlar-sortable="disabled">
	<li>Read-only item 1</li>
	<li>Read-only item 2</li>
</ul>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-sortable` *(author, observable)* | Container (`<ul>`, `<ol>`, `<div>`) | `"enabled"` \| `"disabled"` \| `""` | `"enabled"` (`""`) | Activates pointer drag reordering; `"disabled"` blocks drag initiation. |
| `data-ashlar-sortable-handle` *(author)* | Element inside each direct child item | Marker | — | Restricts drag initiation strictly to handle grips (`sortable.scss` sets `touch-action: none` and grab cursors). |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-sortable:before-drag` | Yes | `{ item, index }` | On `pointerdown` before acquiring capture; `preventDefault()` aborts drag. |
| `ashlar-sortable:drag-start` | No | `{ item, index }` | After drag starts and `.ashlar-sortable--dragging` is applied. |
| `ashlar-sortable:reordered` | No | `{ item, oldIndex, newIndex }` | On release when the item's index changed. |
| `ashlar-sortable:enabled` | No | `{ target }` | When `data-ashlar-sortable` transitions away from `"disabled"`. |
| `ashlar-sortable:disabled` | No | `{ target }` | When `data-ashlar-sortable` changes to `"disabled"`. |

### JavaScript API

Instance attached at `el.ashlarSortable`.

| Member | Description |
|---|---|
| `isEnabled` | Read-only boolean reflecting active vs `"disabled"` state. |
| `destroy()` | Restores an in-progress drag without animation, cancels running slides, removes pointer and capture-click listeners, removes `aria-roledescription`, and cleans up `el.ashlarSortable`. |

## Accessibility

- Sets `aria-roledescription="sortable list"` on the host container and toggles `aria-grabbed="true"` while dragging.
- Because Pointer Events do not support keyboard-only reordering automatically, add accessible up/down buttons or keyboard move controls in lists where keyboard users also reorder items.
- Give `[data-ashlar-sortable-handle]` an `aria-label` (for example `"Drag to reorder"`) and mark decorative grip icons `aria-hidden="true"`.

## Common mistakes

- Omitting `[data-ashlar-sortable-handle]` inside items that contain inputs, `<select>`, links, or buttons → `pointerdown` intercepts clicks on controls and begins dragging instead → always add `[data-ashlar-sortable-handle]` when items have interactive children.
- Removing `touch-action: none` from `[data-ashlar-sortable-handle]` on touch screens → mobile browsers hijack vertical touches to pan the page and immediately trigger `pointercancel` → keep Ashlar's `sortable.scss` loaded.
- Placing `[data-ashlar-sortable]` on a multi-column card grid expecting 2D horizontal+vertical reordering → midpoint collision uses `rect.top` and `clientY` only → use vertical lists/rows or handle 2D grids with custom controls.
- Setting `translate` on the items → the slide replaces it while it runs → keep the item's own offset in margin/padding or a wrapper.

## Related

- [Repeater](./repeater.md) — composes `sortable` on `[data-ashlar-repeater-list]` with optional reindexing on reorder.
- [HTTP](./http.md) — keyed request deduplication for saving reordered IDs cleanly.
- [Toast](./toast.md) — confirmation feedback on reorder save.
