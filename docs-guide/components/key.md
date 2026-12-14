---
title: Key
summary: Binds global and scoped keyboard shortcuts to click buttons, follow links, or focus inputs declaratively.
since: 3.0
category: UI Components
order: 26
---

# Key

> Declare keyboard shortcuts with `data-ashlar-key` on interactive elements (or inside `data-ashlar-key-modifier` groups) so users can trigger buttons, links, or form focus without custom `keydown` listeners.

## When to use it

- Adding single-key or chord shortcuts (`Ctrl+S`, `/`, `Escape`, `Alt+1`) to buttons, links, search fields, or navigation items.
- Showing visual shortcut hints (`<kbd data-ashlar-key-for="...">`) whose key label automatically builds part of the shortcut from an ancestor modifier group.
- Use native button/link semantics (`Enter` / `Space`) when an element is already focused — no shortcut attribute is needed there.

## Quick start

Press `/` anywhere outside form inputs to focus the search box, or `Ctrl+S` (and `Cmd+S` on macOS) to trigger Save:

```html
<input id="site-search" type="search" data-ashlar-key="/" placeholder="Search…">

<button type="button" class="btn" data-ashlar-key="ctrl+s, meta+s">Save changes</button>
```

## How it works

`key` registers two attribute behaviors:

1. `data-ashlar-key` attaches a global shortcut listener to an element. When the matching key combo is pressed, it checks visibility (`getClientRects().length > 0`, not `[hidden]`, not `[disabled]`, and not inside `[inert]` or `aria-hidden="true"`).
2. `data-ashlar-key-for="<target>"` attaches to a visual badge such as `<kbd>` pointing to a control by CSS selector or element ID. Its trimmed text content defines the key token (`S`, `K`), optionally combined with a parent `data-ashlar-key-modifier` or `data-ashlar-key-map` prefix (`ctrl+alt`).

Before executing, `key` dispatches a cancelable `ashlar-key:before-trigger` event. Unless canceled, it focuses text inputs/textareas/selects/`contenteditable` elements, or clicks buttons and links (`<a href>`), followed by `ashlar-key:trigger`.

Shortcuts ignore keystrokes while typing inside `<input>`, `<textarea>`, `<select>`, or `contenteditable` elements unless `data-ashlar-key-allow-input` is present (or on an ancestor group for `data-ashlar-key-for`), or when the browser would natively handle `Enter` or `Space` on that already-focused control. If two active bindings share the same chord, `key` logs a warning and triggers only the first active match in document order.

## Examples

### Chord hints with `data-ashlar-key-modifier`

Group multiple `<kbd>` hints under one modifier container so each badge only writes its own key letter:

```html
<div data-ashlar-key-modifier="alt">
	<button id="tab-overview" type="button" class="btn btn-ghost">
		Overview <kbd data-ashlar-key-for="#tab-overview">1</kbd>
	</button>
	<button id="tab-settings" type="button" class="btn btn-ghost">
		Settings <kbd data-ashlar-key-for="#tab-settings">2</kbd>
	</button>
</div>
```

### Targeting another element and allowing input focus

Use `data-ashlar-key-target` to trigger another control from a wrapper, or `data-ashlar-key-allow-input` for shortcuts like `Escape` or `Ctrl+Enter` that should fire while typing:

```html
<form id="quick-note">
	<textarea name="note" rows="3"></textarea>
	<button
		type="submit"
		class="btn"
		data-ashlar-key="ctrl+enter, meta+enter"
		data-ashlar-key-allow-input>
		Post note
	</button>
</form>

<div data-ashlar-key="g d" data-ashlar-key-target="#go-dashboard"></div>
<a id="go-dashboard" href="/dashboard">Dashboard</a>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-key` *(author)* | Host control | Comma- or space-separated key combos (aliases: `ctrl`/`control`, `meta`/`command`/`cmd`, `alt`/`option`, `shift`, `esc`/`escape`, `space`/`spacebar`, `enter`/`return`, arrows, `f1`–`f12`) | `""` | Keyboard shortcut(s) that activate the element or target. |
| `data-ashlar-key-target` *(author)* | `[data-ashlar-key]` | CSS selector or element `id` | Host element | Override element clicked or focused when the shortcut fires. |
| `data-ashlar-key-allow-input` *(author)* | `[data-ashlar-key]`, `[data-ashlar-key-for]`, or modifier ancestor | Boolean presence | Absent (`false`) | Allows firing while an input, textarea, select, or `contenteditable` has focus. |
| `data-ashlar-key-for` *(author)* | Hint element (`<kbd>`) | CSS selector or element `id` | `""` | Target element triggered by the single-key shortcut token in this element's text content. |
| `data-ashlar-key-modifier` *(author)* | Ancestor container of `[data-ashlar-key-for]` | Modifier list (e.g. `ctrl`, `alt+shift`) | — | Modifier prefix prepended to child `data-ashlar-key-for` text tokens. |
| `data-ashlar-key-map` *(author)* | Ancestor container of `[data-ashlar-key-for]` | Modifier list | — | Alias for `data-ashlar-key-modifier`. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-key:before-trigger` | Yes | `{ source, target, action, key, event }` | Before clicking (`action: 'click'`) or focusing (`action: 'focus'`) `target`. |
| `ashlar-key:trigger` | No | `{ source, target, action, key, event }` | Immediately after the target action completes. |

### JavaScript API

Instances are stored at `el.ashlarKey` (`[data-ashlar-key]`) and `el.ashlarKeyFor` (`[data-ashlar-key-for]`).

| Member | Description |
|---|---|
| `shortcuts` *(on `ashlarKey`)* | Parsed array of normalized shortcut objects for this host. |
| `sync()` *(on `ashlarKey`)* | Re-reads `data-ashlar-key` and rebuilds normalized bindings. |
| `shortcut()` *(on `ashlarKeyFor`)* | Computes the active normalized shortcut object from the element text and ancestor modifier. |
| `matches(keyboardEvent)` | Returns `true` if `keyboardEvent` matches the element's shortcut. |
| `allowsInput()` | Returns `true` if `data-ashlar-key-allow-input` applies. |
| `resolveTarget()` | Returns the target DOM element to click or focus. |
| `destroy()` | Unregisters the binding and clears internal state. |

## Accessibility

- Never shadow single-letter printable shortcuts (`a`, `s`, `/`) without respecting input focus — `key` blocks firing inside editable fields by default unless `data-ashlar-key-allow-input` is set, and does not override browser screen-reader keys inside forms unless you explicitly map them.
- Avoid intercepting standard browser shortcuts (`Ctrl+T`, `Ctrl+W`, `Tab`) that users rely on for navigation.
- Expose visible shortcut hints (for example with `<kbd>`) so keyboard users can discover available shortcuts.

## Common mistakes

- Writing multiple chords inside `<kbd data-ashlar-key-for="...">ctrl+s, meta+s</kbd>` → `key-model` rejects commas and spaces inside `data-ashlar-key-for` text and expects a single key token combined with `data-ashlar-key-modifier` → use `data-ashlar-key="ctrl+s, meta+s"` on the button itself for multi-chord bindings.
- Using `data-ashlar-key="escape"` without `data-ashlar-key-allow-input` on a form reset/close control → pressing `Escape` while typing inside an `<input>` is ignored → add `data-ashlar-key-allow-input` for shortcuts intended to work inside inputs.
- Putting two visible buttons on screen with the same `data-ashlar-key` → only the first matching active element fires and a dev warning is logged → keep active shortcuts unique per view, or rely on `hidden`/`disabled`/`[inert]` on inactive panels.

## Related

- [Modal](./modal.md) — built-in `Escape` dismissal for open dialogs.
- [Tabs](./tabs.md) — tab switching via triggers, events, and URL hash or storage persistence.
- [Accordion](./accordion.md) — built-in collapsible section keyboard controls.
