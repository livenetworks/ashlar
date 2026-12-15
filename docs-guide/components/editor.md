---
title: Editor
summary: Progressive rich-text editor wrapping a standard textarea with toolbar commands, paste sanitization, and inline link editing.
since: 3.0
category: UI Components
order: 35
---

# Editor

> Put `data-ashlar-editor` on a container around an authored `[role="toolbar"]` and a `<textarea>` to present a `contenteditable` editing surface that keeps the `<textarea>` synced for normal form submission.

## When to use it

- Form fields requiring clean HTML formatting (headings, bold/italic/underline/strikethrough, lists, blockquotes, code blocks, links).
- For plain multi-line text without HTML markup, use a `<textarea>` with [Autoresize](./autoresize.md).

## Quick start

```html
<div data-ashlar-editor>
	<div role="toolbar" aria-label="Text formatting">
		<ul>
			<li><button type="button" data-ashlar-editor-action="bold" aria-label="Bold">B</button></li>
			<li><button type="button" data-ashlar-editor-action="italic" aria-label="Italic">I</button></li>
			<li><button type="button" data-ashlar-editor-action="unordered-list" aria-label="List">List</button></li>
			<li><button type="button" data-ashlar-editor-action="link" aria-label="Insert link">Link</button></li>
			<li><button type="button" data-ashlar-editor-action="unlink" aria-label="Remove link">Unlink</button></li>
		</ul>
	</div>

	<label for="post-body">Body</label>
	<textarea id="post-body" name="body" placeholder="Write content..."></textarea>
</div>

<template data-ashlar-template="ashlar-editor-link-popover">
	<div class="ashlar-editor__link-popover">
		<input type="url" placeholder="https://example.com" aria-label="Link URL">
		<button type="button" data-ashlar-editor-action="confirm-link" aria-label="Apply link">&#10003;</button>
		<button type="button" data-ashlar-editor-action="cancel-link" aria-label="Cancel">&#10005;</button>
	</div>
</template>
```

## How it works

On mount, `editor` finds the `<textarea>` inside `[data-ashlar-editor]`, adds `data-ashlar-editor-source=""` so CSS hides it, creates a `<div class="ashlar-editor__surface" contenteditable="true" role="textbox" aria-multiline="true">`, copies any initial textarea HTML into it, and mirrors `placeholder` to `data-ashlar-placeholder`.

Every edit in the surface updates `textarea.value` and emits `ashlar-editor:changed` (also syncing in reverse on textarea `input` and form `reset`, and synthesizing `ashlar-editor:changed` if a formatting command changes markup without firing native `input`). All HTML entry points — initial `<textarea>` hydration, `setHTML()`, `ashlar-editor:set-content`, textarea `input`, form `reset`, paste, and drag-and-drop — pass through an inert `<template>` HTML sanitizer that drops embedded/executable elements (`<script>`, `<style>`, `<template>`, `<iframe>`, foreign SVG/MathML, etc.), unwraps disallowed tags while preserving `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `s`, `a`, `ul`, `ol`, `li`, `h2`, `h3`, `h4`, `blockquote`, `pre`, `code`, and `div`, strips attributes except safe `http:`, `https:`, `mailto:`, `/`, and `#` `href` values on `<a>`, and forces `rel="noopener noreferrer"` on links. The inline link popover also rejects unsafe URL schemes (`javascript:`, `vbscript:`, `data:`).

Clicking a toolbar button dispatches cancelable `ashlar-editor:before-change` before running the command. Selection changes update `aria-pressed` and `.ashlar-editor-active` on toggleable toolbar buttons.

## Examples

### Setting content programmatically

Dispatch `ashlar-editor:set-content` or call `el.ashlarEditor.setHTML(...)`:

```js
const editorEl = document.querySelector('[data-ashlar-editor]');
editorEl.dispatchEvent(new CustomEvent('ashlar-editor:set-content', {
	bubbles: true,
	detail: { html: '<p>Updated content.</p>' }
}));
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-editor` | wrapper (`<div>`) | presence (author) | — | Initializes the rich-text editor around a child `<textarea>`. |
| `data-ashlar-editor-action` | toolbar / popover button | `bold` \| `italic` \| `underline` \| `strikethrough` \| `heading-2` \| `heading-3` \| `heading-4` \| `blockquote` \| `code` \| `paragraph` \| `ordered-list` \| `unordered-list` \| `link` \| `unlink` \| `clear` \| `confirm-link` \| `cancel-link` (author) | — | Formatting or link-popover command invoked on click. |
| `data-ashlar-editor-source` | `<textarea>` | presence (runtime) | — | Written by runtime to hide the backing `<textarea>`; removed on `destroy()`. |
| `data-ashlar-placeholder` | `.ashlar-editor__surface` | string (runtime) | textarea `placeholder` | Copied from the `<textarea>`'s `placeholder` for CSS empty-state display. |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-editor:set-content` | listens | no | `{ html }` | Replaces surface HTML, syncs `<textarea>`, and emits `changed`. |
| `ashlar-editor:before-change` | emits | **yes** | `{ action, target }` | Before a toolbar or keyboard formatting action runs; `preventDefault()` cancels it. |
| `ashlar-editor:changed` | emits | no | `{ html, target }` | After content updates via typing, paste, drop, toolbar command, `setHTML()`, `set-content`, link edit, textarea input, or form reset. |
| `ashlar-editor:focus` | emits | no | `{ target }` | When the editable surface gains focus. |
| `ashlar-editor:blur` | emits | no | `{ target }` | When the editable surface loses focus (after syncing `<textarea>`). |

### JavaScript API

Available on the wrapper element as `el.ashlarEditor`.

| Member | Description |
|---|---|
| `getHTML()` | Returns the current `innerHTML` of `.ashlar-editor__surface`. |
| `setHTML(html)` | Sanitizes and sets surface HTML, syncs `<textarea>`, and emits `ashlar-editor:changed`. |
| `destroy()` | Removes listeners, destroys the injected surface and link popover, and restores the visible `<textarea>`. |

## Accessibility

The editable surface receives `role="textbox"`, `aria-multiline="true"`, and `aria-labelledby` linked to the `<textarea>`'s `<label for="...">`. The `[role="toolbar"]` gets `aria-controls` pointing to the surface's `id`, and toggleable formatting buttons track `aria-pressed="true"` / `"false"`. Keyboard shortcuts <kbd>Ctrl/Cmd+B</kbd> (bold), <kbd>Ctrl/Cmd+I</kbd> (italic), <kbd>Ctrl/Cmd+U</kbd> (underline), and <kbd>Ctrl/Cmd+K</kbd> (link popover, with <kbd>Enter</kbd> to apply and <kbd>Escape</kbd> to cancel) work inside the surface.

## Common mistakes

- Omitting `type="button"` on toolbar buttons inside a `<form>` → clicking a button submits the form → always add `type="button"`.
- Using a `link` button without `<template data-ashlar-template="ashlar-editor-link-popover">` → clicking Link cannot render the URL popover → include the template on the page.
- Mutating `.ashlar-editor__surface.innerHTML` directly → breaks undo history and skips textarea sync → use `ashlar-editor:set-content` or `setHTML()`.

## Related

- [Form](./form.md) — submits the synced `<textarea>` value.
- [Validate](./validate.md) — validates the backing `<textarea>` on submit.
- [Translations](./translations.md) — clones translatable rich-text editors per language.
