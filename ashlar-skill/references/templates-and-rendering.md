# Templates, DOM Binding & Rendering Reference

> **Verified against:** `components/core/template.js`, `components/core/reorder.js`, `components/core/dom.js`, `components/include/src/include.js`, `components/toast/src/toast.js`, `components/fill/src/fill.js`, and `docs-mcp/doctrine/data-flow.md` (`v3.2.2`).

---

## 1. HTML-First `<template>` System

Build dynamic DOM structures from authored `<template data-ashlar-template="...">` elements — never via chains of `document.createElement` calls or HTML string concatenation in JS.

```html
<template data-ashlar-template="user-row">
	<li class="card">
		<strong data-ashlar-field="name"></strong>
		<a data-ashlar-attr="href:profileUrl" data-ashlar-field="email"></a>
		<span data-ashlar-show="isAdmin">Admin</span>
	</li>
</template>
```

| Helper (`components/core/template.js`) | Behavior |
| --- | --- |
| `cloneTemplate(name, componentTag)` | Looks up `[data-ashlar-template="name"]`, caches via `Map<string, WeakRef<Element>>`, auto-re-queries if disconnected or renamed, returns `tmpl.content.cloneNode(true)` (or `null` + dev `warn()`). |
| `cloneTemplateScoped(root, name, componentTag)` | Searches inside `root` first for a component-local override template before falling back to global `cloneTemplate()`. |
| `<template data-ashlar-include="/partials/row.html">` | External partial loader (`include.js`). Deduplicates fetches, parses via throwaway `<template>` (preserving `<tr>`/`<td>`/`<option>`), and gates boot with `holdInit()`. |

*(Note: `cloneTemplate` and `cloneTemplateScoped` are ES module exports from `components/core/index.js`, not attached to `window.Ashlar`. On script-tag IIFE pages, call `tmpl.content.cloneNode(true)` directly.)*

---

## 2. `fill(root, data)` — Diff-Checked Declarative Binding

`fill(root, data)` scans descendants of `root` and mutates the DOM **only when the resolved value differs from the current DOM value**:

| Binding Attribute | DOM Target | `undefined` / Missing Key | `null` | `''` (Empty String) |
| --- | --- | --- | --- | --- |
| `data-ashlar-field="prop"` | `el.textContent` | Skipped (preserves text) | Clears (`''`) | Clears (`''`) |
| `data-ashlar-attr="attr:prop, ..."` | `setAttribute` / `removeAttribute` | Skipped (preserves attr) | Removes attr (and sets `.value = ''` for `value`) | Writes `""` (and `.value = ''` for `value`) |
| `data-ashlar-show="prop"` | `classList.toggle('hidden', !val)` | Skipped when `!(prop in data)`; key present with `undefined` hides | Adds `.hidden` | Adds `.hidden` |
| `data-ashlar-class="cls:prop, ..."` | `classList.toggle(cls, !!val)` | Skipped when `!(prop in data)`; key present with `undefined` removes `cls` | Removes `cls` | Removes `cls` |

### Three Crucial `fill()` Details (Verified in `template.js:44-127`)

1. **Root-Exclusion Nuance:** `fill(root, data)` uses `root.querySelectorAll(...)`, so it **never matches `root` itself**. When a template's root element (`<li>`) carries `data-ashlar-attr="class:type"`, pass the cloned `DocumentFragment` to `fill(fragment, data)` **before** extracting `fragment.firstElementChild`. If you also add a transient class like `.ashlar-enter`, add it **after** `fill()` so `setAttribute('class', type)` does not wipe it (verified in `toast.js:91-112`).
2. **Nested Ownership Boundary:** `fill()` automatically skips elements whose nearest `[data-ashlar-fillable], [data-ashlar-render-key]` ancestor sits strictly inside `root` (`_ownedByNested`). Other UI wrappers (`toggle`, `modal`, `dropdown`, `time`) do not block `fill()`.
3. **Input `.value` Sync & Security:** `data-ashlar-attr="value:note"` writes both the HTML attribute and live `.value` property only when changed (preserving caret on untouched inputs). Inline `on*` handlers, `srcdoc`, `javascript:`, `vbscript:`, `blob:`, and unsafe `data:` URLs are refused with a dev `warn()`.

---

## 3. Event-Driven Region & Form Fan-Out (`ashlarFill`)

`ashlarFill(container, record)` dispatches the colon-less bubbling event `ashlar-fill` to `[data-ashlar-form]` and `[data-ashlar-fillable]` (on `container` itself if it matches, plus matching descendants):

- A document-level listener in `template.js:149-162` handles `[data-ashlar-fillable]`: truthy `e.detail` runs `fill(e.target, e.detail)`; `null` clears every owned `[data-ashlar-field]` to `''`.
- `form.js:44-58` handles `[data-ashlar-form]`: truthy `e.detail` populates inputs and updates REST edit action/method; `null` calls `form.reset()` and restores captured hidden defaults.
- **Target Guard:** Any component listening to `ashlar-fill` that can contain nested `[data-ashlar-fillable]` elements **must** guard `if (e.target !== self.dom) return;` (`form.js:47`).
- **Declarative Trigger (`fill` component):** Click triggers use `data-ashlar-fill-form="form-id"` (or target region) plus `data-ashlar-fill-{key}="value"` attributes without custom JS (`components/fill/src/fill.js`).

---

## 4. Template Interpolation: `{{ key }}` vs. `data-ashlar-field`

| Context | `{{ key }}` Behavior | `data-ashlar-field` / `fill()` Behavior |
| --- | --- | --- |
| **`fillTemplate(clone, data)`** | One-shot replacement on text nodes & safe attributes (`null`/`undefined`/missing → `''`). Becomes plain text afterward. | Not run (call `fill()` separately). |
| **`renderList(...)`** | Runs `fillTemplate()` **once** at clone time only. | Re-runs on every render where caller's `fillFn` calls `fill()`. |
| **`list` with `<template>`** | Re-runnable via `compileTokens` / `applyTokens` (diffed against last written raw value). | Yes — full record on creation, changed keys on in-place reuse. |
| **`ashlar-table` with `<template>`** | Re-runnable via `compileTokens` / `applyTokens`. | **NO — Silent No-Op.** Use `{{ field }}` + `data-ashlar-table-cell-attr="field:attr"`. |

> **The Table Row Template Trap:** `ashlar-table` never invokes `fill()` on row templates. Putting `data-ashlar-field="name"` inside a table row `<template>` renders nothing silently. Always use `{{ name }}` and `data-ashlar-table-cell-attr="field:attr"` in `ashlar-table` templates (`docs-mcp/doctrine/data-flow.md` §3).

**Why `compileTokens` / `applyTokens` stores `last`:** Comparing the next raw value against `b.last` rather than `node.textContent` lets child formatters (`number`, `date`) own the formatted display text without triggering spurious rewrites when the raw value is unchanged (`template.js:220-283`).

---

## 5. Keyed Collection Reconciliation (`renderList` & `reorderChildren`)

For any repeating collection of items, use `renderList(container, items, templateName, keyFn, fillFn, componentTag)` (`components/core/template.js:362-394`):

```javascript
renderList(
	listBodyEl,
	this.state.items,
	'task-item',
	(item) => item.id,
	(el, item, index) => {
		el.setAttribute('aria-current', item.id === selectedId ? 'true' : 'false');
		fill(el, item);
	},
	'app-task-list'
);
```

### Guarantees & Edge Cases

- **`Map`-based O(1) Key Pool (`createKeyPool`):** Matches existing `[data-ashlar-render-key]` children safely even for `"constructor"`, `"__proto__"`, `"toString"`, `""`, or duplicate keys.
- **In-Place Reuse & Minimal Moves (`reorderChildren`):** Uses a Longest Increasing Subsequence (LIS) pass inside `withoutLifecycle` so already-ordered rows are never touched. Uses `Element.moveBefore` where supported (preserving focus/caret on moved rows) and falls back to `insertBefore`.
- **Duplicate Keys:** Every item still renders in production (the *n*-th item reuses the *n*-th existing node with that key), and dev mode logs a single `warnDuplicateKeys` warning.
- **Exception Safety:** Child order/membership commits only after all `keyFn` and `fillFn` calls succeed. If a callback throws, no children are added, removed, or reordered (though in-place edits already applied by `fillFn` on reused rows before the throw remain).
- **Empty-Key Hint:** `htmlRecordKey(record, idAttr)` resolves keys for server HTML-row records (`{ id, html }`) from `record.id` or the root tag's `idAttr` / `id`.

---

## 6. Zero JS Display Text & i18n Dictionaries

Hardcoded user-facing UI strings in JS are forbidden. Use HTML dictionaries or browser `Intl`:

```html
<div data-ashlar-upload>
	<ul hidden>
		<li data-ashlar-upload-dict="error-size">File exceeds maximum size</li>
		<li data-ashlar-upload-dict="unit-kb">KB</li>
	</ul>
</div>
```

```javascript
import { buildDict, getLocale } from '../../core';

const dict = buildDict(dom, 'data-ashlar-upload-dict');
// Returns { 'error-size': 'File exceeds maximum size', 'unit-kb': 'KB' } and removes the <li> nodes!
const fmt = new Intl.NumberFormat(getLocale(dom));
```

- **Note:** `buildDict(root, selector)` **removes** the matched dictionary elements from the DOM after reading them (`template.js:401-409`), keeping runtime DOM clean.
- **Locale fallback:** `registerLocaleFallback(langPrefix, dict)` supplies month/day names for locales lacking full browser `Intl` support; `ensureLocaleObserver(cb)` reacts dynamically when `<html lang>` changes.
- **Exceptions:** Standardized measurement unit symbols (`'B'`, `'KB'`, `'MB'`, `'GB'`, `'ms'`, `'s'`) may serve as fallbacks only *after* attempting dictionary lookup; `confirm` supports Two-Element Mode (`data-ashlar-confirm-idle` / `data-ashlar-confirm-active`).
