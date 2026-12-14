---
title: Confirm
summary: Two-click confirmation gate for single-element destructive actions without opening a modal.
since: 3.0
category: UI Components
order: 14
---

# Confirm

> Put `data-ashlar-confirm` on a `<button>` or `<a>` to require two clicks before the action runs. The first click arms the button for a few seconds; the second click lets the native click or submit go through.

## When to use it

- Single-item, low-impact actions such as deleting one table row or discarding a single item.
- For bulk deletes or high-impact changes affecting multiple records, always use a [Modal](./modal.md) that summarizes what will change.

## Quick start

Two-element mode keeps both labels in your HTML so JavaScript never replaces rich markup:

```html
<button type="button" class="btn error" data-ashlar-confirm data-ashlar-confirm-timeout="4">
	<span data-ashlar-confirm-idle>Delete row</span>
	<span data-ashlar-confirm-active hidden>Click again to delete</span>
</button>
```

## How it works

On the first click, `confirm` calls `e.preventDefault()` and `e.stopImmediatePropagation()`, sets `data-ashlar-confirm-state="confirming"`, switches the button into its armed presentation, emits `ashlar-confirm:waiting`, and starts a timer (`3` seconds by default).

On the second click before the timer expires, `confirm` resets back to idle and lets the native `click` (and `submit` or link navigation, plus any ancestor listeners) proceed untouched. If the timeout expires first, the button reverts cleanly to its idle state.

It supports three presentation modes automatically:
1. **Two-element mode:** toggles `hidden` between `[data-ashlar-confirm-idle]` and `[data-ashlar-confirm-active]`.
2. **Text mode:** replaces the button text with `data-ashlar-confirm`'s value (falling back to `"Confirm?"`) and restores the original text on reset.
3. **Icon-only mode:** when the button has `<svg class="ashlar-icon"><use href="...">` and no text, swaps the icon href to `#ashlar-icon-check`, updates `aria-label`, and appends a visually hidden `<span data-ashlar-confirm-announcer role="alert">`.

It does **not** disable the button while your own click or submit handler runs an async request — your handler should manage loading/disabled state after the second click.

## Examples

### Shorthand text prompt on a submit button

```html
<form action="/items/42/archive" method="post">
	<button type="submit" class="btn error" data-ashlar-confirm="Confirm archive?">
		Archive item
	</button>
</form>
```

### Icon-only table row button

Pair with [Tooltip](./tooltip.md) if the icon button also needs a hover label.

```html
<button type="button" class="btn btn-ghost btn-sm" aria-label="Delete item" data-ashlar-confirm="Delete item?">
	<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-trash"></use></svg>
</button>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-confirm` | `<button>`, `<a>` | string \| presence (author) | `"Confirm?"` | Enables two-click confirmation; value is used as prompt text when not in two-element mode. |
| `data-ashlar-confirm-timeout` | trigger | float `>= 0.1` seconds (author) | `3` | Seconds before an unconfirmed click reverts to idle. |
| `data-ashlar-confirm-idle` | child element | presence (author) | — | Shown while idle; hidden while armed. |
| `data-ashlar-confirm-active` | child element | presence (author) | — | Hidden while idle; shown while armed (start with `hidden`). |
| `data-ashlar-confirm-state` | trigger | `"confirming"` \| absent (runtime) | — | Set to `"confirming"` by runtime while armed, removed on reset. |
| `data-ashlar-confirm-announcer` | injected `<span>` | presence (runtime) | — | Visually hidden `role="alert"` node inserted in icon-only mode while armed. |

### Events

Events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-confirm:waiting` | emits | no | `{ target }` | Immediately after the first click arms the button. |

### JavaScript API

Available on the trigger element as `el.ashlarConfirm`.

| Member | Description |
|---|---|
| `confirming` | Read-only boolean getter (`true` when `data-ashlar-confirm-state === 'confirming'`). |
| `confirmText` | Live getter for the resolved prompt string. |
| `timeout` | Live getter for the timeout in seconds. |
| `destroy()` | Resets state if armed, removes the click listener, and detaches the instance. |

## Accessibility

Focus stays on the button after the first click so keyboard users can press <kbd>Enter</kbd> or <kbd>Space</kbd> a second time to confirm. In two-element mode, `aria-label` and `aria-live="polite"` update to the active text while armed and restore on reset. In icon-only mode, a separate `<span role="alert">` announces the confirmation prompt without nesting live regions.

## Common mistakes

- Using `data-ashlar-confirm` for bulk actions → hard to review what will be affected → use a [Modal](./modal.md) listing affected items.
- Forgetting `hidden` on `[data-ashlar-confirm-active]` → both spans appear at first paint → always put `hidden` on the active child.
- Having an ancestor row click handler that forgets to ignore button clicks → the second click bubbles to the row → guard ancestor handlers with `e.target.closest('a, button, input, select, textarea')`.

## Related

- [Modal](./modal.md) — confirmation dialogs for bulk or high-risk actions.
- [Table](./table.md) — row actions that commonly pair with `confirm`.
- [Tooltip](./tooltip.md) — hover/focus hints for icon-only confirm buttons.
