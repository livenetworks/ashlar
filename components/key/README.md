# key

> Applied directly to an interactive control (`<button data-ashlar-key="Ctrl+S">`, `<input data-ashlar-key="Ctrl+K">`) or via an external key map (`<ul data-ashlar-key-modifier="Ctrl">`). It listens for global `keydown` events, normalizes modifier combinations, and activates target elements by calling `.click()` on buttons/links or `.focus()` on inputs and editable surfaces. It remains completely decoupled from other components, relying strictly on native browser event dispatch without storing synthetic shortcut state.

`key` binds one or more keyboard shortcuts to the natural DOM interaction of an existing target. It is a behavior primitive: it does not know about `modal`, `router`, `toggle`, or any other Ashlar component.

## Basic usage

```html
<button type="button" data-ashlar-key="Ctrl+S">
	Save
</button>

<input
	type="search"
	name="search"
	data-ashlar-key="Ctrl+K Meta+K"
>
```

- A `<button>` or `<a href>` is activated with `click()`.
- An `<input>`, `<textarea>`, `<select>`, or editable element is activated with `focus()`.
- Other elements have no inferred action.

The target can be separate from the shortcut declaration:

```html
<span
	hidden
	data-ashlar-key="Ctrl+K, Meta+K"
	data-ashlar-key-target="#global-search"
></span>

<input id="global-search" type="search" name="search">
```

`data-ashlar-key-target` accepts a document-level CSS selector. The first matching element is used each time the shortcut is pressed, so a dynamically replaced target is resolved correctly.

## Grouped external shortcut map

An external map can add shortcuts to an existing application without modifying its controls:

```html
<ul data-ashlar-key-modifier="Ctrl">
	<li data-ashlar-key-for="#save">S</li>
	<li data-ashlar-key-for="#search">K</li>
	<li data-ashlar-key-for="#print">P</li>
</ul>

<ul data-ashlar-key-modifier="Alt">
	<li data-ashlar-key-for="#home">H</li>
	<li data-ashlar-key-for="#users">U</li>
</ul>
```

The nearest `data-ashlar-key-modifier` ancestor supplies the modifier context. Each `data-ashlar-key-for` item supplies exactly one key through its trimmed text content and points to the target with a document-level CSS selector.

For example, `Ctrl` + `S` becomes `Ctrl+S`, resolves `#save`, and then uses the same `click()`/`focus()` inference as host mode. A modifier-less map is also valid for keys such as `Escape` or `Enter`.

## Shortcut syntax

Shortcut names are case-insensitive and modifier order is normalized:

```html
<button type="button" data-ashlar-key="ctrl+s">Save</button>
<button type="button" data-ashlar-key="Shift+Ctrl+P">Commands</button>
<button type="button" data-ashlar-key="Escape Enter Space">Action</button>
```

Multiple shortcuts may be separated by whitespace or commas. Supported modifiers are `Ctrl`, `Alt`, `Shift`, and `Meta`. `Ctrl` is not automatically mapped to `Meta`; cross-platform shortcuts must declare both explicitly.

Common aliases such as `Esc`, `Return`, `Command`, `Cmd`, `Option`, and `Spacebar` are normalized.

## Editing protection

Shortcuts are ignored when the keyboard event starts inside an `input`, `textarea`, `select`, or editable element. This protects normal text editing and browser behavior.

Use the presence attribute only when a shortcut must remain active while editing:

```html
<button
	type="button"
	data-ashlar-key="Ctrl+S Meta+S"
	data-ashlar-key-allow-input
>
	Save
</button>
```

For an external map, the override can be placed on one item or inherited from the modifier container:

```html
<ul data-ashlar-key-modifier="Ctrl" data-ashlar-key-allow-input>
	<li data-ashlar-key-for="#save">S</li>
</ul>
```

## Attributes

| Attribute | Type | Description |
|---|---|---|
| `data-ashlar-key` | Shortcut list | Required. One or more keyboard combinations. |
| `data-ashlar-key-target` | CSS selector | Optional target; defaults to the declaration host. |
| `data-ashlar-key-modifier` | Modifier combination | Optional external-map context such as `Ctrl` or `Ctrl+Shift`. |
| `data-ashlar-key-for` | CSS selector | External-map item target; the item's text content supplies the key. |
| `data-ashlar-key-allow-input` | Presence | Allows the shortcut while the event originates in an editing control. |

## Events

| Event | Cancelable | Timing | Detail |
|---|---:|---|---|
| `ashlar-key:before-trigger` | Yes | After a usable target is resolved, before browser behavior is prevented | `{ source, target, action, key, event }` |
| `ashlar-key:trigger` | No | After `click()` or `focus()` | `{ source, target, action, key, event }` |

Canceling `ashlar-key:before-trigger` leaves the original keyboard event untouched.

## Runtime rules

- `preventDefault()` runs only after a usable shortcut wins and the before-event is not canceled.
- Already-prevented, composing, and repeated keyboard events are ignored.
- Hidden, disabled, `aria-disabled="true"`, inert, missing, and non-interactive targets are skipped.
- Host declarations and external-map items share one DOM-order collision queue and one event contract.
- External-map modifier attributes and item text are resolved live, so markup updates do not require reinitialization.
- If multiple usable declarations match, the first one in DOM order wins. Debug mode emits a duplicate warning.
- Native `Enter`/`Space` activation is left to the browser when the matching button or link is already the keyboard event target.
- One shared document listener serves all instances and is removed when the final instance is destroyed.

## Build

The source is `src/key.js`. The standard Ashlar build produces the standalone `key.js` bundle automatically and includes the component in the master bundle through `js/index.js`.
