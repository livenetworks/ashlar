---
title: External Links
summary: Automatically secures outbound links with target="_blank" and rel="noopener noreferrer", adds a screen-reader hint, and emits click telemetry.
since: 3.0
category: UI Components
order: 23
---

# External Links

> Every `a[href]` and `area[href]` pointing to a different hostname automatically receives `target="_blank"`, `rel="noopener noreferrer"`, and a visually hidden screen-reader hint — and restores its original attributes if the URL changes back to internal.

## When to use it

- Content pages, articles, and apps where authors write plain `<a href="https://...">` links without adding security attributes or "opens in new tab" notices by hand.
- Always set `data-ashlar-external-links-label` on `<html>` when your page language is not English so screen readers announce the hint in the page's language.

## Quick start

```html
<html lang="en">
<body>
	<p>Read the <a href="https://example.org/spec">specification</a> or visit <a href="/docs">local docs</a>.</p>
</body>
</html>
```

On non-English pages, translate the hint once on `<html>`:

```html
<html lang="mk" data-ashlar-external-links-label="(се отвора во нов таб)">
```

## How it works

`external-links` runs automatically on all `a[href]` and `area[href]` elements (including those added later via AJAX or templates), watching `href` and `lang` changes:

1. **Scope:** Only `http:` and `https:` URLs whose `hostname` differs from `window.location.hostname` are decorated. Links inside `contenteditable` (such as [Editor](./editor.md)) and non-HTTP schemes (`mailto:`, `tel:`, obfuscated hrefs) are left untouched.
2. **Decoration:** Sets `target="_blank"`, adds missing `noopener` and `noreferrer` tokens to `rel`, appends `<span data-ashlar-external-links-hint>...</span>`, marks `data-ashlar-external-link="processed"`, and emits `ashlar-external-links:processed`.
3. **Reversibility:** It records only what it added; if `href` changes back to the current hostname (or `destroy()` runs), it removes the hint span, deletes the marker, and restores the author's original `target` and `rel`.
4. **Telemetry:** Clicking any processed link emits `ashlar-external-links:clicked` from `document.body`.

## Examples

### Per-section language override and opting out one link

The nearest `[data-ashlar-external-links-label]` ancestor wins. Pre-stamping `data-ashlar-external-link="processed"` opts a link out of automatic decoration.

```html
<blockquote lang="de" data-ashlar-external-links-label="(öffnet in neuem Tab)">
	<a href="https://example.de">Quelle</a>
</blockquote>

<a href="https://partner.example" data-ashlar-external-link="processed">Stay in same tab</a>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-external-links-label` | `<html>`, ancestor, or link | string (author) | `"(opens in new tab)"` | Screen-reader hint text; nearest ancestor wins. Re-evaluated on `lang` changes. |
| `data-ashlar-external-link` | `<a>`, `<area>` | `"processed"` (runtime / author opt-out) | — | Written by runtime when decorated; authoring it upfront prevents decoration. |
| `data-ashlar-external-links-hint` | injected `<span>` | presence (runtime) | — | Visually hidden hint appended inside decorated links (hidden via `ashlar-core.css`). |

### Events

All events bubble (`bubbles: true`).

| Event | Direction | Cancelable | `detail` | When |
|---|---|---|---|---|
| `ashlar-external-links:processed` | emits | no | `{ link, href }` | After an outbound link is decorated (not repeated when swapping one external URL for another). |
| `ashlar-external-links:clicked` | emits | no | `{ link, href, text }` | When a user clicks a `[data-ashlar-external-link="processed"]` element. |

### JavaScript API

Available on each link as `link.ashlarExternalLinks`, and statically on `window.Ashlar.ashlarExternalLinks`.

| Member | Description |
|---|---|
| `link.ashlarExternalLinks.sync()` | Re-evaluates whether `link` is external and decorates or restores it. |
| `link.ashlarExternalLinks.destroy()` | Restores original attributes/removes injected hint and detaches the instance. |
| `window.Ashlar.ashlarExternalLinks.process(container?)` | Synchronously processes all links inside `container` (defaults to `document.body`). |

## Accessibility

Because opening links in a new tab changes context unexpectedly for assistive technology, appending `[data-ashlar-external-links-hint]` (visually hidden with `@include sr-only`) announces the behavior before activation. Always set `data-ashlar-external-links-label` on non-English pages so screen readers do not switch to English mid-sentence.

## Common mistakes

- Loading Ashlar JS without `core.css` or `full.css` → `[data-ashlar-external-links-hint]` renders visibly inside every external link → load Ashlar's CSS.
- Forgetting `data-ashlar-external-links-label` on localized pages → English `"(opens in new tab)"` is read after localized link text → set it on `<html lang="...">`.
- Stripping `(opens in new tab)` via string replacement on `detail.text` → fails when localized → clone and remove `[data-ashlar-external-links-hint]` instead.

## Related

- [Link](./link.md) — makes an entire card or row clickable without breaking link semantics.
- [Core](./core.md) — observes `lang` changes and dispatches `ashlar-core:locale-change`.
