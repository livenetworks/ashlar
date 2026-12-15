# editor

> Applied to a `<div data-ashlar-editor>` wrapper enclosing an authored `<div role="toolbar">` and a `<textarea name="...">`.
> On initialization, it hides the textarea and injects a `<div contenteditable="true" role="textbox">` populated with the initial content.
> Toolbar clicks execute text commands on the selection; on every `input` event, it sanitizes markup and writes
> `textarea.value = editable.innerHTML` so native form submissions send current HTML.

## Quick Start

```html
<div data-ashlar-editor>
    <div role="toolbar" aria-label="Text formatting">
        <ul>
            <li><button type="button" data-ashlar-editor-action="bold" aria-label="Bold">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-bold"></use></svg>
            </button></li>
            <li><button type="button" data-ashlar-editor-action="italic" aria-label="Italic">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-italic"></use></svg>
            </button></li>
        </ul>
    </div>
    <textarea name="content" placeholder="Write something..."></textarea>
</div>
```

## Attributes

| Attribute | On element | Owned by | Description |
|-----------|-----------|----------|-------------|
| `data-ashlar-editor` | Container `<div>` | `editor` | Marks the container as an editor instance |
| `data-ashlar-editor-action` | Toolbar `<button>` | `editor` | Identifies which formatting action the button triggers |
| `data-ashlar-editor-source` | `<textarea>` | `editor` (auto-set) | JS marks the textarea for CSS hiding. Removed on `destroy()` |

## Toolbar Actions

| `data-ashlar-editor-action` | Effect | Keyboard Shortcut |
|--------------------------|--------|-------------------|
| `bold` | Toggle bold | Ctrl+B |
| `italic` | Toggle italic | Ctrl+I |
| `underline` | Toggle underline | Ctrl+U |
| `strikethrough` | Toggle strikethrough | — |
| `heading-2` | Toggle H2 | — |
| `heading-3` | Toggle H3 | — |
| `heading-4` | Toggle H4 | — |
| `blockquote` | Toggle blockquote | — |
| `code` | Toggle code block | — |
| `ordered-list` | Toggle numbered list | — |
| `unordered-list` | Toggle bullet list | — |
| `link` | Insert/edit link (inline popover) | Ctrl+K |
| `unlink` | Remove link | — |
| `clear` | Remove all formatting | — |
| `paragraph` | Reset block to paragraph — applied internally by `clear`; no default toolbar exposes it as its own button | — |

## Toolbar Structure

The toolbar is **authored HTML** — the consumer controls which buttons appear, their order, icons, and labels.

```html
<div role="toolbar" aria-label="Text formatting">
    <!-- Group 1: Inline formatting -->
    <ul>
        <li><button type="button" data-ashlar-editor-action="bold" aria-label="Bold">
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-bold"></use></svg>
        </button></li>
        <li><button type="button" data-ashlar-editor-action="italic" aria-label="Italic">
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-italic"></use></svg>
        </button></li>
        <li><button type="button" data-ashlar-editor-action="underline" aria-label="Underline">
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-underline"></use></svg>
        </button></li>
    </ul>

    <!-- Group 2: Block formatting -->
    <ul>
        <li><button type="button" data-ashlar-editor-action="heading-2" aria-label="Heading 2">H2</button></li>
        <li><button type="button" data-ashlar-editor-action="heading-3" aria-label="Heading 3">H3</button></li>
    </ul>

    <!-- Group 3: Lists -->
    <ul>
        <li><button type="button" data-ashlar-editor-action="unordered-list" aria-label="Bullet list">
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-list"></use></svg>
        </button></li>
        <li><button type="button" data-ashlar-editor-action="ordered-list" aria-label="Numbered list">
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-list-numbers"></use></svg>
        </button></li>
    </ul>

    <!-- Group 4: Insert -->
    <ul>
        <li><button type="button" data-ashlar-editor-action="link" aria-label="Insert link">
            <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-link"></use></svg>
        </button></li>
    </ul>
</div>
```

Multiple `<ul>` elements create visual groups with separators between them.

### Accessibility

Mark the toolbar wrapper with `role="toolbar"` and an `aria-label`. The
component links it to the editing surface via `aria-controls`, and manages
`aria-pressed` on every toggle-format button (bold, italic, headings,
lists, link) so assistive technology announces the active state as the
cursor moves. One-shot actions (`unlink`, `clear`) receive no `aria-pressed`.
You author the buttons; the component owns the ARIA state. See the sync
mechanism in [🔧 Internals](#-internals).

## Link Popover Template

If you include the `link` action in the toolbar, you must define a `<template data-ashlar-template="ashlar-editor-link-popover">` on the page. The editor clones this template to render the inline link input popover.

This authored-markup design keeps the popover structure fully customizable and allows localization directly in the HTML:

```html
<template data-ashlar-template="ashlar-editor-link-popover">
	<div class="ashlar-editor__link-popover">
		<input type="url" placeholder="https://…" />
		<button type="button" data-ashlar-editor-action="confirm-link" aria-label="Confirm" title="Confirm">
			<svg class="icon ashlar-icon--sm" aria-hidden="true"><use href="#ashlar-icon-check"></use></svg>
		</button>
		<button type="button" data-ashlar-editor-action="cancel-link" aria-label="Cancel" title="Cancel">
			<svg class="icon ashlar-icon--sm" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
		</button>
	</div>
</template>
```

## Events

| Event | Type | Detail | When |
|-------|------|--------|------|
| `ashlar-editor:changed` | Notification | `{ html, target }` | Fires once per content mutation (typing, paste, drop, formatting, link apply, `set-content`/`setHTML`, or form reset). `html` is sanitized |
| `ashlar-editor:before-change` | Lifecycle (cancelable) | `{ action, target }` | Before a formatting command |
| `ashlar-editor:focus` | Notification | `{ target }` | Editing surface focused |
| `ashlar-editor:blur` | Notification | `{ target }` | Editing surface blurred |
| `ashlar-editor:set-content` | Request | `{ html }` | Set content programmatically — also emits `ashlar-editor:changed` |

## API

```javascript
const el = document.querySelector('[data-ashlar-editor]');

// Read current sanitized HTML
el.ashlarEditor.getHTML();

// Set content programmatically (sanitized before insertion and textarea sync)
el.ashlarEditor.setHTML('<p>New content</p>');

// Or via request event (coordinator pattern)
el.dispatchEvent(new CustomEvent('ashlar-editor:set-content', {
    detail: { html: '<p>New content</p>' }
}));

// Destroy instance — restores textarea visibility
el.ashlarEditor.destroy();
```

## Form Integration

The editor syncs content to the hidden `<textarea>` on every input, paste, drop, and formatting action. On form submit, the textarea contains the current HTML.

```html
<form data-ashlar-form>
    <div class="form-element">
        <label for="article-body">Content</label>
        <div data-ashlar-editor>
            <div role="toolbar" aria-label="Text formatting"><!-- toolbar --></div>
            <textarea id="article-body" name="body" required></textarea>
        </div>
    </div>
    <div class="form-actions">
        <button type="submit">Save</button>
    </div>
</form>
```

## Pre-filled Content

Server-rendered HTML in the textarea value is used as initial editor content:

```html
<div data-ashlar-editor>
    <div role="toolbar" aria-label="Text formatting"><!-- toolbar --></div>
    <textarea name="content"><p>This <strong>pre-filled</strong> content appears in the editor.</p></textarea>
</div>
```

## Content Sanitization (all entry points)

Editor content is treated as **untrusted user content**. The initial `<textarea>` value, `<textarea>` `input`, `ashlar-editor:set-content`, `setHTML()`, parent form `reset`, paste, and drop all pass through one inert `<template>` sanitizer before reaching the editing surface, the backing `<textarea>`, or `ashlar-editor:changed` (`detail.html`). Dropping HTML or plain text inserts a sanitized copy at the drop point.

- **Allowed tags:** `P`, `BR`, `STRONG`, `B`, `EM`, `I`, `U`, `S`, `A`, `UL`, `OL`, `LI`, `H2`, `H3`, `H4`, `BLOCKQUOTE`, `PRE`, `CODE`, `DIV`.
- **Dropped with content:** `SCRIPT`, `STYLE`, `TEMPLATE`, `NOSCRIPT`, `IFRAME`, `FRAME`, `FRAMESET`, `OBJECT`, `EMBED`, `TITLE`, `TEXTAREA`, `SELECT`, `XMP`, `NOEMBED`, `NOFRAMES`, and non-HTML namespaces (e.g., `SVG`, `MathML`) are removed entirely along with their descendants. Other disallowed tags are sanitized recursively and unwrapped.
- **Attributes & URL policy:** All attributes except `href` on `<a>` are stripped. `href` is checked case-insensitively after stripping ASCII whitespace and control characters: `https:`, `http:`, `mailto:`, `/`, `//host` (protocol-relative HTTP/HTTPS), and `#` are kept; `javascript:`, `data:`, `vbscript:`, `blob:`, and other schemes are removed. `rel="noopener noreferrer"` is enforced on every `<a>`. The inline link popover also rejects unsafe URLs before applying.
- **Dev-mode warning:** In dev mode (`isDevMode`), initial or programmatic sanitization that removes markup emits one `[ashlar-editor]` `console.warn` listing the removed tags/attributes.

For the sanitization algorithm see [🔧 Internals — Content sanitization](#content-sanitization).

## Minimal Toolbar

Include only the buttons you need:

```html
<div data-ashlar-editor>
    <div role="toolbar" aria-label="Text formatting">
        <ul>
            <li><button type="button" data-ashlar-editor-action="bold" aria-label="Bold">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-bold"></use></svg>
            </button></li>
            <li><button type="button" data-ashlar-editor-action="italic" aria-label="Italic">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-italic"></use></svg>
            </button></li>
            <li><button type="button" data-ashlar-editor-action="link" aria-label="Link">
                <svg class="icon" aria-hidden="true"><use href="#ashlar-icon-link"></use></svg>
            </button></li>
        </ul>
    </div>
    <textarea name="comment" placeholder="Write a comment..."></textarea>
</div>
```

## SCSS

Visual styling uses the two-layer architecture:

- **Mixin:** `theme/config/mixins/_editor.scss` — `@mixin editor`
- **Component:** `theme/components/_editor.scss` — applies to `[data-ashlar-editor]`
- **Co-located:** `components/editor/editor.scss` — link popover (runtime-cloned from the authored `<template data-ashlar-template="ashlar-editor-link-popover">`)

The editing surface uses `@include prose` — content looks identical to how it will render in a `.prose` container.

Override with your own selector:

```scss
#my-editor {
    @include editor;
    // Custom overrides...

    > .ashlar-editor__surface {
        min-height: 20rem;
    }
}
```

---

## 🔧 Internals

Source: `components/editor/editor.js`. No cached formatting state — every toolbar sync re-queries `document.queryCommandState` and DOM ancestry on `selectionchange`.

### Construction

Finds the `<textarea>`, reads its value as the initial HTML, builds a `contentEditable` `<div class="ashlar-editor__surface">` with a stable id, transfers any `<label for>` association via `aria-labelledby`, marks the textarea `data-ashlar-editor-source` (CSS-hidden), inserts the surface after the toolbar, wires `aria-controls` from toolbar to surface, and seeds `aria-pressed="false"` on toggle-format buttons.

### Content sync

Continuous and bidirectional: every surface `input` event copies `innerHTML` into the textarea's `value` and dispatches `ashlar-editor:changed`. Conversely, synthetic `input` events on the `<textarea>` (e.g. from form population via `form` or coordinators) update `surface.innerHTML` and notify listeners without losing caret position during normal editing.

### Formatting flow

`mousedown` on a toolbar button calls `preventDefault()` to preserve the current selection. On `click`, the editor dispatches the cancelable `ashlar-editor:before-change` event, focuses the surface, and runs the command. Native `input` syncs the textarea and emits `ashlar-editor:changed`. If the command changes the markup and the browser omits `input`, the editor performs that update itself. The toolbar then refreshes its active and `aria-pressed` states.

### Active state tracking

On every document `selectionchange`: bail if the selection isn't inside the surface, then per toggle button check `queryCommandState` (inline), a block-ancestor walk (headings/blockquote), `queryCommandState('insertOrderedList'/...)` (lists), or anchor ancestry (link). The handler also early-returns if the surface has been detached from the document without `destroy()` (e.g. an SPA subtree swap) — a later reattachment resumes working without re-init.

### Content sanitization

Whole-content updates (initial value, textarea `input`, `set-content`, `setHTML`, form `reset`) flow through `_setSurfaceHTML(html)`, which calls `_sanitizeHTML(html, removed)`. Paste and drop share the same transfer handling. It reads HTML or falls back to escaped plain text with line breaks, calls `_sanitizeHTML(html)`, and inserts the result via `execCommand('insertHTML', ...)`.

`_sanitizeHTML` parses into an inert `<template>` (`t.innerHTML = html`) so loadable resources (such as `<img onerror>`) cannot fire during sanitization. The walker drops foreign namespaces (`svg`/`math`) and `DROP_TAGS` with their descendants, recursively sanitizes descendants of disallowed tags *before* unwrapping so nested unsafe markup cannot bypass, strips disallowed attributes, validates `a[href]` against `/^(?:https?:|mailto:|\/|#)/i` after removing ASCII whitespace/control characters, and forces `rel="noopener noreferrer"` on `<a>`. Allowed tags: `P BR STRONG B EM I U S A UL OL LI H2 H3 H4 BLOCKQUOTE PRE CODE DIV`.

### Link insertion

Requires a page-authored `<template data-ashlar-template="ashlar-editor-link-popover">` — the editor never generates this markup. Flow: save the current selection range, detect if already inside an `<a>` (pre-fill), clone the template via `cloneTemplateScoped`, insert it after the toolbar; on confirm, restore the saved range and either update the existing link's `href` or run `execCommand('createLink')` (adding `rel="noopener noreferrer"` for new links) — either path dispatches `ashlar-editor:changed` exactly once. Dismissing via outside-click closes the popover without yanking focus; explicit Cancel/Escape restores selection to the editing surface.

### Destroy

Removes all surface, toolbar, textarea, document, and form listeners, removes the surface node, restores textarea visibility (removes `data-ashlar-editor-source`), and dismisses any active link popover.

### Permanent constraints

`execCommand` is deprecated but functional across current browsers; no custom undo/redo stack (relies on native); no table or media embedding support.
