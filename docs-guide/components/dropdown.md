---
title: Dropdown
summary: Coordinator managing top-layer positioning, roving keyboard navigation, and click-outside dismissal for toggle menus.
since: 3.0
category: Coordinators
order: 11
---

# Dropdown

> Put `data-ashlar-dropdown` around a trigger (`data-ashlar-toggle-for`) and a menu (`data-ashlar-toggle`) to promote the open menu into the browser top layer, position it beside the trigger, wire menu keyboard navigation, and close on outside clicks or Escape.

## When to use it

- Action menus, account menus, and language or theme pickers made of links, buttons, or single-click form actions.
- For panels containing inputs, filter checkboxes, or rich content, use [Popover](./popover.md).
- For blocking tasks or confirmations, use [Modal](./modal.md).

## Quick start

```html
<div data-ashlar-dropdown>
	<button type="button" class="btn" data-ashlar-toggle-for="actions-menu">
		Actions
		<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-chevron-down"></use></svg>
	</button>

	<ul id="actions-menu" data-ashlar-toggle class="dropdown">
		<li><a href="/profile">Profile</a></li>
		<li><a href="/settings">Settings</a></li>
		<li><hr></li>
		<li>
			<form action="/logout" method="post">
				<button type="submit">Log out</button>
			</form>
		</li>
	</ul>
</div>
```

## How it works

`dropdown` coordinates a child [Toggle](./toggle.md) menu (`[data-ashlar-toggle]`) and trigger (`[data-ashlar-toggle-for]`):

- On init, it marks the menu with `data-ashlar-dropdown-menu`, `role="menu"`, and `popover="manual"`, assigns `role="none"` to `<li>` items and `role="menuitem"` with roving `tabindex` to interactive items (items inside a nested popover in the menu are left alone), and sets `aria-haspopup="menu"` / `aria-expanded="false"` on the trigger.
- When the inner toggle opens (`ashlar-toggle:open`), `dropdown` calls `showPopover()`, measures the menu via [Positioning](./positioning.md), writes inline `top`/`left` and `data-ashlar-dropdown-placement`, binds outside-click, scroll reposition, and resize-close listeners, joins the shared floating overlay stack (for LIFO `Escape`, child-overlay cascade close, and `data-ashlar-floating-stacked` single-scrim backdrop suppression), and emits `ashlar-dropdown:open`.
- On outside click, window resize, <kbd>Escape</kbd>, or <kbd>Tab</kbd>, it sets `data-ashlar-toggle="close"` on the menu, which closes the popover, cascades close to open child overlays, and cleans up listeners. Native `hidePopover()` calls also sync `data-ashlar-toggle="close"` via the `toggle` event. Focus returns to the trigger on <kbd>Escape</kbd> / <kbd>Tab</kbd> (or closing from inside), without yanking focus on outside clicks, window resize, a parent overlay closing it, or `destroy()`.

It exposes no `.open()` / `.close()` JS methods — state always flows through `data-ashlar-toggle` or the request events.

## Examples

### Preferred placement and selected option marker

Use `data-ashlar-dropdown-position` to request an anchor side (default `bottom-end`) and `aria-current="true"` to highlight the active item.

```html
<div data-ashlar-dropdown data-ashlar-dropdown-position="bottom-start">
	<button type="button" class="btn btn-outline btn-sm" data-ashlar-toggle-for="lang-menu">
		English
	</button>
	<ul id="lang-menu" data-ashlar-toggle class="dropdown">
		<li><button type="button" aria-current="true">English</button></li>
		<li><button type="button">Deutsch</button></li>
		<li><button type="button">Македонски</button></li>
	</ul>
</div>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-dropdown` | wrapper (`<div>`) | presence (author) | — | Initializes the dropdown coordinator. |
| `data-ashlar-dropdown-position` | wrapper | `top` \| `top-start` \| `top-end` \| `bottom` \| `bottom-start` \| `bottom-end` \| `left` \| `left-start` \| `left-end` \| `right` \| `right-start` \| `right-end` (author) | `bottom-end` | Preferred anchor position relative to the trigger. |
| `data-ashlar-dropdown-menu` | menu (`<ul>`) | presence (runtime) | — | Added to the inner `[data-ashlar-toggle]` at init to attach panel styling. |
| `data-ashlar-dropdown-placement` | menu (`<ul>`) | placement enum (runtime) | — | Active computed placement after viewport collision checks; removed on close. |
| `data-ashlar-floating-stacked` | menu (`<ul>`) | presence (runtime) | — | Applied at runtime to overlays stacked above the first open overlay so CSS suppresses duplicate top-layer `::backdrop` scrims. |

Trigger (`data-ashlar-toggle-for`) and menu state (`data-ashlar-toggle`) follow the [Toggle](./toggle.md) contract.

### Events

All coordinator events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-dropdown:request-open` | listens | no | `{}` | Sets `data-ashlar-toggle="open"` on the child menu. |
| `ashlar-dropdown:request-close` | listens | no | `{}` | Sets `data-ashlar-toggle="close"` on the child menu. |
| `ashlar-dropdown:request-toggle` | listens | no | `{}` | Flips the child menu between `"open"` and `"close"`. |
| `ashlar-toggle:open` | listens | no | `{ target }` | Promotes menu to top layer, positions it, and attaches dismissal listeners. |
| `ashlar-toggle:close` | listens | no | `{ target }` | Hides popover, clears placement styles, and cleans up listeners. |
| `ashlar-dropdown:open` | emits | no | `{ target }` | After the menu opens and is positioned. |
| `ashlar-dropdown:close` | emits | no | `{ target }` | After the menu closes and listeners are removed. |

### JavaScript API

Available on the wrapper element as `el.ashlarDropdown`.

| Member | Description |
|---|---|
| `position` | Live getter reading `data-ashlar-dropdown-position`. |
| `toggleEl` / `triggerBtn` | References to the child menu and trigger elements. |
| `destroy()` | Closes any open popover, clears placement attribute, and removes all listeners. |

## Accessibility

Implements the ARIA menu pattern: `aria-haspopup="menu"` and `aria-expanded` on the trigger; `role="menu"` on the list; `role="none"` on `<li>`; `role="menuitem"` and roving `tabindex` on links/buttons. While focused on the trigger, <kbd>ArrowDown</kbd> and <kbd>ArrowUp</kbd> open the menu and move focus to the first or last item. Inside the menu, <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd>, <kbd>Home</kbd>, <kbd>End</kbd>, <kbd>Escape</kbd>, and <kbd>Tab</kbd> navigate or dismiss and return focus to the trigger.

## Common mistakes

- Omitting `data-ashlar-dropdown` around a toggle menu → the menu toggles inline instead of promoting to the top layer and lacks outside-click or menu-key handling → wrap both trigger and menu in `[data-ashlar-dropdown]`.
- Putting search inputs or multi-select checkboxes inside a dropdown → `Tab` closes the menu and `role="menuitem"` treats items as menu commands → use [Popover](./popover.md) for interactive panels.

## Related

- [Toggle](./toggle.md) — underlying open/close state primitive.
- [Popover](./popover.md) — rich top-layer panels for filters, forms, and interactive controls.
- [Positioning](./positioning.md) — placement calculation used to position the menu.
