---
name: editor
classification: simple
status: stable
domain: frontend
summary: A visual rich text editor component that progressively enhances standard textareas.
source: components/editor/src/editor.js
tags: [forms, editors, inputs, rich-text]
---

# 📝 editor

> **Classification:** 🟢 Simple Component / Visual Rich Text Editor  
> Applied to a `<div data-ashlar-editor>` wrapper enclosing an authored `<div role="toolbar">` and a `<textarea name="...">`.
> On initialization, it hides the textarea and injects a `<div contenteditable="true" role="textbox">` populated with the initial content.
> Toolbar clicks execute text commands on the selection; on every `input` event, it sanitizes markup and writes
> `textarea.value = editable.innerHTML` so native form submissions send current HTML.

---

## 1. Core Behavior & Responsibility

- **Core Role:** Progressively enhances a standard `<textarea>` element, replacing it visually with a rich text editing workspace (`contenteditable` surface).
- **Zero-Dependency WYSIWYG:** Relies entirely on native browser selection APIs and commands (`execCommand`), keeping bundle sizes small.
- **Form Value Synchronization** serializes rich text modifications back to the original `<textarea>` for native form submissions. An editing command that changes markup without a native `input` event also updates the textarea and emits `ashlar-editor:changed`.
- Located in [`components/editor/src/editor.js`](../../components/editor/src/editor.js).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **Does NOT perform network queries** — Saving content or submitting form data is managed by [`form`](./form.md) or coordinators.
> - **Does NOT open external modal dialogs** — Text link attachments are handled via an absolute-positioned inline popover anchored to the editor.
> - **Does NOT perform complex CSS layout** — Styling is controlled using global SCSS mixins and classes.

---

## 2. Minimal HTML Markup & Usage Variants

### Base HTML Markup

Standard rich text editor template containing an authored action toolbar and hidden target `<textarea>`:

```html
<div data-ashlar-editor="post_editor" class="editor">
    <!-- Action Toolbar (Authored HTML) -->
    <div role="toolbar" aria-label="Text formatting">
        <ul>
            <li><button type="button" data-ashlar-editor-action="bold" aria-label="Bold">B</button></li>
            <li><button type="button" data-ashlar-editor-action="italic" aria-label="Italic">I</button></li>
            <li><button type="button" data-ashlar-editor-action="underline" aria-label="Underline">U</button></li>
            <li><button type="button" data-ashlar-editor-action="link" aria-label="Link">Link</button></li>
        </ul>
    </div>

    <!-- Native Textarea -->
    <label for="post-body">Content:</label>
    <textarea id="post-body" name="body" placeholder="Write content..."></textarea>
</div>
```

---

### Link Popover Template Markup

When the `link` action is included in the toolbar, author the `<template data-ashlar-template="ashlar-editor-link-popover">` on the page. The editor clones this template when inserting or editing links:

```html
<template data-ashlar-template="ashlar-editor-link-popover">
    <div class="ashlar-editor__link-popover">
        <input type="url" placeholder="https://…" />
        <button type="button" data-ashlar-editor-action="confirm-link" aria-label="Confirm" title="Confirm">✓</button>
        <button type="button" data-ashlar-editor-action="cancel-link" aria-label="Cancel" title="Cancel">✗</button>
    </div>
</template>
```

---

## 3. Declarative API Contract (Attributes & Events)

### Attributes Table

| Attribute | Element | Type / Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-editor` | Wrapper | `String` | — | Initializes the rich text editor instance. |
| `data-ashlar-editor-action` | Button | `String` | — | Defines the formatting command executed when the button is clicked. |
| `data-ashlar-editor-source` | Textarea | Flag (runtime) | — | Injected by JS onto the target `<textarea>` to mark it for CSS hiding. Removed on `destroy()`. |

### Supported Actions

Assign these values to `data-ashlar-editor-action` to bind toolbar behavior:
- **Inline Formatting:** `bold`, `italic`, `underline`, `strikethrough`.
- **Structural Blocks:** `heading-2`, `heading-3`, `heading-4`, `blockquote`, `code`, `paragraph`.
- **List Operations:** `ordered-list`, `unordered-list`.
- **Special Operations:** `link` (opens attachment popover), `unlink` (strips link references), `clear` (clears style overrides).

---

### Programmatic JS API

Instance interfaces accessed via `element.ashlarEditor`:

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `element.ashlarEditor.getHTML` | `()` | `String` | Returns the current sanitized HTML contents of the rich text workspace. |
| `element.ashlarEditor.setHTML` | `(html: String)` | `void` | Sanitizes and overwrites content in the rich text workspace and synchronizes the textarea value. |
| `element.ashlarEditor.destroy` | `()` | `void` | Tears down instances, cleans listeners, and restores the visibility of the hidden `<textarea>`. |

---

### Events API

All events bubble from the parent container (`this.dom`):

| Event | Direction | Cancelable | Description | `detail` Object |
|---|---|---|---|---|
| `ashlar-editor:set-content` | Listens | No | Triggered to set content programmatically. | `{ html: String }` |
| `ashlar-editor:before-change` | Emits | Yes | Dispatched before formatting changes. Canceling aborts format application. | `{ action: String, target: Node }` |
| `ashlar-editor:changed` | Emits | No | Dispatched upon user keypress or markup updates (`detail.html` is sanitized). | `{ html: String, target: Node }` |
| `ashlar-editor:focus` | Emits | No | Dispatched when the contenteditable workspace gains focus. | `{ target: Node }` |
| `ashlar-editor:blur` | Emits | No | Dispatched when focus leaves the contenteditable workspace. | `{ target: Node }` |

### Content Sanitization Contract

The initial `<textarea>` value, `<textarea>` `input`, `ashlar-editor:set-content`, `setHTML()`, parent form `reset`, paste, and drop all pass through one inert `<template>` sanitizer before reaching the editing surface or `<textarea>`. Dropping HTML or plain text inserts a sanitized copy at the drop point.

- **Allowed tags:** `P`, `BR`, `STRONG`, `B`, `EM`, `I`, `U`, `S`, `A`, `UL`, `OL`, `LI`, `H2`, `H3`, `H4`, `BLOCKQUOTE`, `PRE`, `CODE`, `DIV`.
- **Dropped with descendants:** `SCRIPT`, `STYLE`, `TEMPLATE`, `NOSCRIPT`, `IFRAME`, `FRAME`, `FRAMESET`, `OBJECT`, `EMBED`, `TITLE`, `TEXTAREA`, `SELECT`, `XMP`, `NOEMBED`, `NOFRAMES`, plus non-HTML namespaces (`svg`/`math`). Other disallowed tags are sanitized recursively before unwrapping.
- **Attributes & URLs:** All attributes except `href` on `<a>` are stripped. `href` is validated case-insensitively after stripping ASCII whitespace and control characters; `https:`, `http:`, `mailto:`, `/`, `//host`, and `#` are kept, while `javascript:`, `data:`, `vbscript:`, `blob:`, and other schemes are removed. `rel="noopener noreferrer"` is forced on every `<a>`. The inline link popover also rejects unsafe URLs before applying.
- **Dev-mode warning:** When `isDevMode(dom)` is active, initial or programmatic sanitization that removes markup logs one `[ashlar-editor]` warning listing the removed tags/attributes.

---

## 4. CSS Styling & Behavioral Concept

The component structures layout and interactions using these standard CSS hooks:

- **`.ashlar-editor`:** Root visual wrapping component.
- **`.ashlar-editor__toolbar`:** Enclosing container for buttons and formatting dropdowns.
- **`.ashlar-editor__surface`:** The `contenteditable="true"` container. Implements `.prose` classes to configure line-heights, lists, blockquotes, and header sizes.
- **`.ashlar-editor__link-popover`:** Anchor popover absolute-positioned below the toolbar layout.
- **`.ashlar-editor-active`:** Injected on active command buttons (e.g. when the cursor selection crosses bold formatting).

### Selection State Management

The component listens for the global `selectionchange` event. When the user selects text within `.ashlar-editor__surface`, `editor` uses `document.queryCommandState` for basic formatting checks (bold, italic) and traverses the DOM tree upwards to check block levels (such as `H2`, `A`, or `BLOCKQUOTE`), applying `.ashlar-editor-active` to active formatting tags.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard Shortcuts

- **ARIA Semantics:** The rich text surface carries `role="textbox"` and `aria-multiline="true"`. If a `<label>` points to the hidden `<textarea>`, its `id` is mapped to the contenteditable area using `aria-labelledby`.
- **Keyboard Shortcuts:** Native support for `Ctrl+B` (bold), `Ctrl+I` (italic), `Ctrl+U` (underline), and `Ctrl+K` (link dialog). Maps commands to `Cmd` keys on macOS.
- **Popover Focus:** Opening the link editor via `Ctrl+K` transfers visual focus to the popover input field. Pressing `Enter` applies the link, and `Escape` cancels; both return focus to the rich text surface.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Omitting `type="button"` on Toolbar Buttons:**
>    If buttons inside `<form>` wrappers lack an explicit `type="button"`, browsers process them as `type="submit"` buttons, causing page reloads when formatting actions are clicked.
> 2. **Executing Direct DOM Modifiers on the Workspace:**
>    Modifying `.ashlar-editor__surface` elements directly using third-party JS scripts corrupts browser undo/redo histories and causes desynchronization with the target `<textarea>`. Use `ashlar-editor:set-content` instead.
> 3. **Stored-XSS Trust Boundary & Server Validation:**
>    Editor HTML is treated as untrusted user content: anything outside the allowlist (tags, attributes, `javascript:`/`data:`/`vbscript:`/`blob:` URLs) is stripped on entry, including initial server-rendered `<textarea>` values. Client-side sanitization does not replace server-side validation — always validate and sanitize submitted HTML on the server before storing or rendering elsewhere.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Toolbar as Toolbar Buttons
    participant Surface as Visual Editor Workspace
    participant Editor as editor JS
    participant Popover as Link Popover Dialog
    participant Textarea as Original Textarea
    participant Form as Parent Form

    Textarea->>Editor: Component Mount
    Editor->>Editor: Read initial textarea content & wire toolbar
    Editor->>Editor: Build contenteditable workspace & sync text content
    Editor->>Textarea: Hide original element (display: none)
    Editor->>Form: Listen for reset events

    alt User inputs rich text
        User->>Surface: Type content / apply keyboard shortcuts
        Surface->>Editor: Trigger input event
        Editor->>Textarea: Sync raw value (surface.innerHTML)
        Editor->>Textarea: Emit 'ashlar-editor:changed'
    else User toggles link attachment
        User->>Toolbar: Click link button
        Toolbar->>Editor: Invoke execAction('link')
        Editor->>Editor: Instantiate link popover markup
        Editor->>Popover: Align coordinate positions & focus input
        User->>Popover: Type URL & click confirm (or press Enter)
        Popover->>Editor: Pass URL payload
        Editor->>Surface: Execute document.execCommand('createLink', URL)
        Editor->>Popover: Tear down popover DOM
        Editor->>Surface: Restore workspace cursor focus
        Editor->>Textarea: Sync raw value
        Editor->>Textarea: Emit 'ashlar-editor:changed'
    else Form reset triggers
        User->>Form: Trigger reset click
        Form->>Editor: Listen for reset event
        Editor->>Editor: Wait for native textarea restoration (setTimeout)
        Editor->>Surface: Restore content to textarea.defaultValue
    end
```

---

## 7. Related Components

- [`form.md`](./form.md) — Manages the wrapping form context and submission cycles.
- [`validate.md`](./validate.md) — Assesses input length constraints (`required`, `minlength`) on the underlying `<textarea>`.
