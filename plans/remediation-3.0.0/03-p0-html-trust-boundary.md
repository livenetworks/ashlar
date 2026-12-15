# Phase 3 — P0.2 HTML trust boundary (editor + include) + P0 regression gate

**Scope:** `components/editor/src/editor.js`, `components/include/src/include.js` (docs/tests only unless a defect is proven), their READMEs + `docs-mcp` pages, headless tests.
**Out of scope:** other `innerHTML` sinks (`ajax`, `date`, `icon`, `list`, `table`, `upload`) → inventoried in Phase 6.

## 1. Trust policy (to be written into the docs)

| Source | Trust | Policy |
|---|---|---|
| `<template data-ashlar-include="url">` — URL authored by the application developer, same as `<script src>` | **Trusted application template** | Inserted as-is. Not sanitized (sanitizing would strip `data-ashlar-*`, forms, tables, etc.). Docs must say: never point include at a user-controlled URL or at HTML containing unescaped user data; the server must escape. |
| Editor content (textarea value from server, `setHTML()`, `ashlar-editor:set-content`, textarea `input`, form reset, paste) | **Untrusted user content** (stored rich text is the classic stored-XSS vector) | Every entry point goes through **one** sanitizer: `_sanitizeHTML()`. |

There is only one sanitizer consumer (editor) → it stays inside the editor (2-consumer lifting rule). Do not create a core sanitizer.

## 2. Editor — verified context

Raw `innerHTML` sinks (baseline line numbers):

| Line | Entry point | Sanitized? |
|---|---|---|
| `:99-101` | initial `textarea.value` | no |
| `:195-197` | textarea `input` (`_onTextareaInput`) | no |
| `:219-223` | `ashlar-editor:set-content` request event | no |
| `:236-238` | parent form `reset` | no |
| `:357-360` | `setHTML(html)` | no |
| `:484-486` | paste → `_sanitizeHTML` → `insertHTML` | **yes** |

`_sanitizeHTML()` (`:493-498`) parses into `document.createElement('div')`. A detached `<div>` owned by the live document **starts image loads**, so `<img src=x onerror=alert(1)>` can fire `onerror` before the walker removes it. Verify in headless; if confirmed, this is a second defect (the paste sanitizer itself is exploitable).

Allowlist (`:18-23`): `P BR STRONG B EM I U S A UL OL LI H2 H3 H4 BLOCKQUOTE PRE CODE DIV`; attributes: only `href` on `A` (regex `/^(https?:|mailto:|\/|#)/`), `rel="noopener noreferrer"` forced on `A`.
What the editor itself produces (`:271-289`, `:631-657`): those tags via `execCommand` + `href`/`rel` on links. So a round-trip of editor-produced content is lossless — confirm with a test.

## 3. Editor — correction

1. Inert parsing: `_sanitizeHTML` parses with `const t = document.createElement('template'); t.innerHTML = html;` and walks `t.content`. Serialize via a container `div` built from the cleaned fragment (or `Array.from(t.content.childNodes)` → `XMLSerializer`/`innerHTML` of a detached div **after** cleaning; cleaned markup contains no loadable resources).
2. One private setter used by all six entry points:
   ```js
   AshlarEditor.prototype._setSurfaceHTML = function (html) { // private
       const clean = _sanitizeHTML(html == null ? '' : String(html));
       this._surface.innerHTML = clean;
       return clean;
   };
   ```
   - For `:197` the comparison `surface.innerHTML !== textarea.value` must compare against the **sanitized** value, otherwise it loops/dispatches on every input.
   - After sanitizing initial/programmatic content, `_syncToTextarea()` writes the clean HTML back, so the submitted form value is clean too.
3. `href` check hardening (keep the same allowed schemes):
   - Strip ASCII whitespace/control characters before testing (`java\tscript:` / leading spaces).
   - Case-insensitive.
   - Decide `//host` (protocol-relative, currently allowed by `\/`): keep (it is http/https) but document it.
   - `data:`, `javascript:`, `vbscript:`, `blob:` → removed.
4. Do not silently destroy valid content: in dev mode (`isDevMode(dom)`), when sanitizing changed initial or programmatic content, emit one `console.warn('[ashlar-editor] ...', dom)` listing removed tag names (no display text concerns — dev warning). Do **not** add an opt-out attribute unless the user asks (no speculative API).
5. Events: `ashlar-editor:changed` detail `html` is the sanitized value.

## 4. Include — correction

1. Re-verify: content lands in `template.content` (inert). `<script>` parsed via `innerHTML` is marked "already started" and stays non-executing after cloning; event-handler attributes **do** run once cloned into the document. This is acceptable only under the trusted-template policy.
2. No sanitization added. Documentation-only change unless the user decides otherwise:
   - `components/include/README.md` + `docs-mcp/components/include.md` §5 "Accessibility & Common Pitfalls": trust boundary paragraph; CSP note (deployment concern, no runtime subsystem).
3. Optional (ask the user before doing it): dev-mode warning when the include URL is cross-origin.

## 5. Tests

Editor security needs a real browser (image loading, `contenteditable`). Add a new headless suite `tests/headless/editor-security.mjs` using `_harness.mjs` (run-all picks it up automatically: every non-underscore `.mjs`). If a fixture page is needed, follow the pattern of existing editor demo/fixture pages used by `tests/headless/editor.mjs`.

Each case installs `window.__xss = 0` and payloads call `window.__xss++`. Assert `__xss === 0` after a settle delay (≥ 300 ms for image errors).

| Case | Payload / action | Expectation |
|---|---|---|
| Initial content | textarea value `<p>ok</p><img src=x onerror="__xss++"><script>__xss++</script>` | `__xss === 0`; surface + textarea contain `<p>ok</p>` only |
| `setHTML()` | same payload | same |
| `set-content` event | same payload | same |
| Textarea `input` | same payload | same |
| Form reset | textarea default value with payload | same |
| Paste | synthetic `ClipboardEvent` with `text/html` payload | same; proves the inert-parse fix |
| Event attributes | `<p onclick="__xss++" onmouseover=...>` | attributes removed |
| URL schemes | `<a href="javascript:__xss++">`, `JaVaScRiPt:`, `" javascript:"`, `java&#9;script:`, `data:text/html,...`, `vbscript:` | `href` removed |
| Allowed URLs | `https:`, `http:`, `mailto:`, `/path`, `#frag`, `//host` | kept, `rel="noopener noreferrer"` |
| Formatting preserved | every allowlisted tag with nesting, a link | output equal to input (+ `rel`) |
| Round-trip | apply bold/italic/list/heading/link via toolbar, `getHTML()` → `setHTML()` | identical |
| `changed` detail | listen during `setHTML(payload)` | `detail.html` is sanitized |
| Dev warning | debug on, payload | one `[ashlar-editor]` warning; debug off → none |

Include (extend `tests/headless/include.mjs`, documentation contract only):

| Case | Expectation |
|---|---|
| Included `<script>` | not executed after the template is cloned (`__xss === 0`) |
| Trusted markup preserved | `data-ashlar-*` attributes and table rows survive inclusion |

Unit-level: if `_sanitizeHTML` can be imported in Node (it currently cannot — it is closure-scoped and needs a DOM), do not force it; headless is the authoritative test.

## 6. P0 regression gate (end of the P0 block)

Run and paste exact results into REPORT.md:

1. `npm test`
2. `npm run build:dist`
3. `npm run test:headless` (or at minimum: `editor editor-security include data-store-seed store write-workflow toggle modal load-order`)

## 7. Done criteria

- [x] All six editor entry points sanitized via one function; paste sanitizer parses inertly.
- [x] Include trust boundary documented; behaviour unchanged unless the user approved more.
- [x] Editor README + `docs-mcp/components/editor.md` §3/§5 updated (sanitization contract, allowlist, URL policy, `changed` detail).
- [x] New/extended headless suites pass (exact counts) or are recorded as *pending* with reason.
- [x] REPORT.md "Phase 3" filled (P0.2 editor and P0.2 include as separate entries) + gate results.
