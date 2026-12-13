---
name: key
classification: simple
status: stable
domain: frontend
summary: Declaratively binds keyboard shortcuts to native click or focus behavior on an existing DOM target.
source: components/key/src/key.js
tags: [keyboard, shortcut, focus, activation, simple-component]
---

# key

> **Classification:** Simple Component  
> Applied directly to an interactive control (`<button data-ashlar-key="Ctrl+S">`, `<input data-ashlar-key="Ctrl+K">`) or via an external key map (`<ul data-ashlar-key-modifier="Ctrl">`). It listens for global `keydown` events, normalizes modifier combinations, and activates target elements by calling `.click()` on buttons/links or `.focus()` on inputs and editable surfaces. It remains completely decoupled from other components, relying strictly on native browser event dispatch without storing synthetic shortcut state.

## 1. Core Behavior & Responsibility

`key` maps a normalized keyboard combination to the natural interaction of a DOM target. Buttons and links receive `click()`; editing controls receive `focus()`. The component has no knowledge of other Ashlar components, so the target's existing click/focus event chain remains the integration point.

Source: [key.js](../../components/key/src/key.js).

## 2. Minimal HTML Markup & Usage Variants

Shortcut on the target itself:

```html
<button type="button" data-ashlar-key="Ctrl+S Meta+S">Save</button>
<input type="search" data-ashlar-key="Ctrl+K Meta+K">
```

Separate declaration and target:

```html
<span hidden data-ashlar-key="Ctrl+K, Meta+K" data-ashlar-key-target="#search"></span>
<input id="search" type="search">
```

Grouped external shortcut map for retrofitting existing controls:

```html
<ul data-ashlar-key-modifier="Ctrl">
    <li data-ashlar-key-for="#save">S</li>
    <li data-ashlar-key-for="#search">K</li>
    <li data-ashlar-key-for="#print">P</li>
</ul>
```

The item text must contain exactly one key token. The nearest modifier container and the item key are normalized into one shortcut and passed through the same resolver as host mode.

Opt in while the user is editing:

```html
<button type="button" data-ashlar-key="Ctrl+S" data-ashlar-key-allow-input>Save</button>
```

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-key` | `button` / `input` | Shortcut list | Required | Comma- or whitespace-separated combinations using `Ctrl`, `Alt`, `Shift`, and `Meta`. |
| `data-ashlar-key-target` | `span` / Element | CSS selector | Host element | Resolves the action target at trigger time. |
| `data-ashlar-key-modifier` | `ul` / Container | Modifier combination | None | Nearest external-map context, for example `Ctrl` or `Ctrl+Shift`. |
| `data-ashlar-key-for` | `li` | CSS selector | Required on map item | Points an external-map item to an existing target; trimmed item text supplies the key. |
| `data-ashlar-key-allow-input` | Control | Flag | Off | Allows the shortcut when the event originates in an editing control. |

### Events API

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-key:before-trigger` | Emits | Yes | Dispatched before trigger action executes; cancelable to abort. | `{ source, target, action, key, event }` |
| `ashlar-key:trigger` | Emits | No | Dispatched when shortcut trigger successfully executes. | `{ source, target, action, key, event }` |

## 4. CSS Styling & Behavioral Concept

`key` has no visual layer and ships no SCSS. It only calls an existing element's native `click()` or `focus()` method. Host declarations, direct external targets, and grouped map items normalize into the same runtime contract and share one document `keydown` listener.

## 5. Accessibility (ARIA) & Common Pitfalls

- Prefer native `<button>`, `<a href>`, and form controls; do not use `key` to make a generic `<div>` interactive.
- Keep visible controls and accessible names in the markup. A shortcut is an enhancement, not the only way to reach an action.
- Shortcuts do not run inside editing controls by default. Add `data-ashlar-key-allow-input` only when overriding normal editing behavior is intentional.
- `Ctrl` and `Meta` are distinct. Declare both for cross-platform application shortcuts.
- Keep an external map's item text to one recognizable key such as `S`, `Escape`, or `ArrowDown`; place descriptions outside that text node.
- Native unmodified `Enter`/`Space` behavior on a focused button or link is not duplicated.

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant Document
    participant Key as key
    participant Target

    User->>Document: keydown
    Document->>Key: host or external-map declaration
    Key->>Key: normalize modifier + key
    Key->>Key: resolve first usable DOM match
    Key-->>Target: ashlar-key:before-trigger
    alt not canceled
        Key->>Document: preventDefault()
        Key->>Target: click() / focus()
        Key-->>Target: ashlar-key:trigger
    end
```

## 7. Related Components

- [`link`](./link.md) - row/card click delegation to an existing link.
- [`router`](./router.md) - consumes normal link activation without direct coupling to `key`.
- [`modal`](./modal.md) - can be opened by a button that `key` activates.
