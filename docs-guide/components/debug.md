---
title: Debug
summary: Opt-in development diagnostics enabling Ashlar warnings, attribute/event tracing, and DOM contract verification.
since: 3.0
category: Runtime Utilities
order: 19
---

# Debug

> Add `data-ashlar-debug` to `<body>` (or a container inside `<body>`) during development to unlock `[ashlar-*]` console warnings, log attribute and event traffic, and verify cross-references and attribute spelling.

## When to use it

- During local development to catch broken `data-ashlar-*-for` ID targets, missing `[data-ashlar-data-store]` sources, duplicate stores, invalid attribute values, and typos in `data-ashlar-*` names.
- Never leave `data-ashlar-debug` or `ashlar-dev.css` / `ashlar-dev.js` enabled in production.

## Quick start

```html
<!doctype html>
<html lang="en">
<head>
	<link rel="stylesheet" href="/assets/ashlar.css">
	<link rel="stylesheet" href="/assets/ashlar-dev.css">
	<script src="/assets/ashlar.iife.js" defer></script>
</head>
<body data-ashlar-debug>
	<button type="button" data-ashlar-toggle-for="missing-panel">Broken target</button>
</body>
</html>
```

## How it works

Without `data-ashlar-debug` (and with `window.Ashlar.debug` unset), [Core](./core.md) suppresses `[ashlar-*]` library warnings and skips attribute validation so production runs with minimal overhead.

When `data-ashlar-debug` is present on `<body>` or a descendant element inside `<body>`:
1. **Scoped console gate:** Warnings, attribute changes, and CustomEvents dispatched inside an active `[data-ashlar-debug]` subtree are logged in grouped console output (`consoleSink`). Placing `data-ashlar-debug` on `<body>` also captures `window`/`document` events.
2. **Typed attribute validation:** Core checks attribute mutations and initial attributes against each component's declared `ATTRIBUTES` contract (`enum`, `integer`, `float`, `boolean`, `json`).
3. **Contract verifier (`verifyDOM`):** After [Include](./include.md) boot holds release and mutations settle (`50` ms debounce), the verifier scans:
   - `data-ashlar-*-for="id"` references for missing or empty element IDs.
   - `data-ashlar-*-source` / `data-ashlar-*-store` references for missing stores.
   - Duplicate `data-ashlar-data-store` names.
   - Unknown `data-ashlar-*` attribute names against the generated manifest, suggesting closest matches via Levenshtein distance.

## Examples

### Running a verification scan programmatically

Load `dist/ashlar-dev.js` (or the full bundle) and call `verify()` or `schedule()` on `window.Ashlar.ashlarDebug`:

```js
const report = window.Ashlar.ashlarDebug.verify(document.body, { silent: false });
console.log('Total issues:', report.total, report);
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-debug` | `<body>` or descendant container | presence (author) | — | Activates scoped console logs, contract verification, attribute validation, and dev stylesheet lint rules. |

### Events

None. `debug` observes events dispatched by other components and emits no CustomEvents of its own.

### JavaScript API

Available on the host as `el.ashlarDebug`, statically on `window.Ashlar.ashlarDebug`, and as named exports from `components/debug/src/debug.js`.

| Member | Description |
|---|---|
| `el.ashlarDebug.verify(rootDom?, options?)` | Runs `verifyDOM` and returns `{ idIssues, storeIssues, uniquenessIssues, spellingIssues, total }`. |
| `el.ashlarDebug.destroy()` | Detaches the instance and refreshes active debug hosts. |
| `window.Ashlar.ashlarDebug.verify(rootDom?, options?)` | Static helper running `verifyDOM(rootDom \|\| document, options)`. |
| `window.Ashlar.ashlarDebug.schedule(rootDom?, delay?, callback?)` | Schedules a debounced verification scan once boot holds clear (`delay` defaults to `50` ms). |
| `window.Ashlar.debug = true` | Optional global boolean enabling dev-mode warnings and attribute validation without an attribute host. |

## Accessibility

Checking `data-ashlar-*-for` references catches broken trigger-to-panel links before they break keyboard and screen reader behavior.

## Common mistakes

- Placing `data-ashlar-debug` on `<html>` → `gate.js` only observes `document.body` and its subtree, so `<html>` is not supported as a debug host → put `data-ashlar-debug` on `<body>` or an element inside `<body>`.
- Calling `window.Ashlar.debug.verify()` → `window.Ashlar.debug` is reserved for a boolean flag; the component API lives on `window.Ashlar.ashlarDebug` → call `window.Ashlar.ashlarDebug.verify(...)`.

## Related

- [Core](./core.md) — hosts the shared attribute/event observers and warning gate.
- [Include](./include.md) — `debug` waits for `include` boot holds before scanning.
