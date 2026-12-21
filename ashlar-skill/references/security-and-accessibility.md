# Security & Accessibility Reference

> **Verified against:** `components/core/dom.js`, `components/core/template.js`, `components/core/crypto.js`, `components/core/motion.js`, `components/data-store/src/data-store.js`, `components/ajax/src/ajax.js`, `components/icon/src/icon.js`, and `docs/architecture/security.md` (`v3.2.2`).

---

## 1. Strict Content Security Policy (CSP) Compliance

- **Zero dynamic evaluation:** Ashlar contains **no** `eval()`, `new Function()`, or inline JS expression parsing. Apps can deploy strict CSP without `'unsafe-eval'`.
- **Safe mapper registry:** Inline `<script data-ashlar-mapper>` tags are deprecated and disabled. Always register data mappers in compiled JS via `registerDataMapper`.
- **Icon CDN CSP directive:** When using dynamic `icon` fetching, allow only your chosen origin in `connect-src` (default: `https://cdn.jsdelivr.net`).

---

## 2. XSS Prevention & Safe DOM Binding (`components/core/dom.js` & `template.js`)

Ashlar's binding helpers (`fill()`, `fillTemplate()`, `compileTokens()`/`applyTokens()`) enforce three built-in guards:

1. **Literal text writes:** `data-ashlar-field` and `{{ key }}` text tokens assign to `textContent` / `nodeValue` — never invoking the HTML parser.
2. **Unsafe attribute blocking (`isUnsafeAttrName`):** Refuses all `on*` inline event handlers and `srcdoc`.
3. **URL scheme allowlist (`isUrlAttr` + `isSafeUrl`):** Validates `href`, `src`, `action`, `formaction`, `xlink:href`, `poster`, and `data`.
   - Allows empty strings, relative paths, `http:`, `https:`, `mailto:`, `tel:`.
   - Allows raster `data:image/(png|jpe?g|gif|webp|avif);` **only** on `src` and `poster`.
   - Rejects `javascript:`, `vbscript:`, `blob:`, `data:text/html`, and other unsafe schemes (strips the attribute and logs a dev `warn()`).

**Mandatory rule:** Never write route params, query strings, or user input via `innerHTML` or `outerHTML`. Always bind through `fill()`, `fillTemplate()`, or `textContent`.

---

## 3. Explicit HTML Trust Boundaries

Do **not** assume Ashlar sanitizes HTML fragments on the client — these three surfaces preserve HTML verbatim by design:

| Surface | Behavior | Who Owns Sanitization |
| --- | --- | --- |
| **`ajax` (`response.content[id]`)** | Inserted directly via `targetElement.innerHTML = data.content[targetId]` (`ajax.js:216`). | Server endpoint / template engine prior to emission (even for same-origin JSON-wrapped HTML). |
| **`table` / `list` (`record.html`)** | Parsed verbatim when rendering without a `<template>` (`table.js:174-178`). | Application producer before delivering `record.html`. Prefer `<template>` + `{{ }}` / `fill()` for ordinary structured data. |
| **`icon` (`#ashlar-icon-*`)** | Fetches SVG from pinned Tabler CDN (`window.Ashlar.iconCdn`, default `https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline`) or `window.Ashlar.iconCustomCdn`, caches in `localStorage` under `ashlar_icon:{id}`, injects into `<symbol>` via `innerHTML`. | Pin CDN or self-host same-origin assets (`window.Ashlar.iconCdn = '/assets/icons/tabler'`). For air-gapped / strict environments, compile a static SVG sprite sheet and reference `<use href="/assets/icons.svg#name">`. |

---

## 4. Client-Side Cryptography & Credential Hygiene (`components/core/crypto.js`)

| Helper | ES Module (`core/index.js`) | `window.Ashlar` | Behavior |
| --- | --- | --- | --- |
| `setCryptoKey(secret, opts?)` | Yes | Via `window.Ashlar.setStorageKey` *(installed by `data-store.js:680`)* | Derives 256-bit AES-GCM key (`method: 'sha256'` default for backward compatibility, or `{ method: 'pbkdf2', iterations: 100000, salt }`). Falsy clears key. |
| `deriveCryptoKey(secret, opts?)` | Yes | No | Standalone PBKDF2 (default) or SHA-256 derivation. |
| `getCryptoKey()` / `clearCryptoKey()` / `hasCryptoKey()` | Yes | No | Inspect or clear in-memory `CryptoKey`. |
| `encryptData(data, keyOrOpts?)` | Yes | No | AES-GCM-256 with unique 12-byte IV. Fail-closed (throws without key). Envelope: `{ v: 1, alg: 'AES-GCM', encrypted: true, iv, data }`. |
| `decryptData(envelope, keyOrOpts?)` | Yes | No | Fail-closed (throws on wrong key/tampering) unless `{ silent: true }` returns `{ ...envelope, decryptionError: true }`. |
| `uuid()` | Yes | Yes | Cryptographically secure v4 UUID (`crypto.randomUUID()` or `crypto.getRandomValues` fallback; throws if unavailable). |

*(Doc discrepancy noted in `../VERIFICATION-REPORT.md` §4: `docs/architecture/security.md` implies all crypto helpers live on `window.Ashlar`, whereas v3.2.2 exposes only `uuid` and `data-store`'s `setStorageKey` alias globally.)*

**Credential hygiene rules:**
- **Never** embed API keys, passwords, or bearer tokens in HTML attributes or `data-ashlar-api-headers` (connectors default to `credentials: 'same-origin'` with HttpOnly cookies).
- **Never** hardcode encryption secrets in client JS; derive/obtain them dynamically after authentication.
- **Never** put sensitive credentials in `autosave` forms (unencrypted `localStorage`).
- **Always** remember `obfuscator` (ROT/Base64/XOR) is anti-crawler scraping deterrence only — **never** cryptographic security.

---

## 5. Semantic HTML5 & WCAG 2.2 AA Accessibility

Ashlar targets **WCAG 2.2 Level AA** (with 1.4.6 Enhanced Contrast met on shipped color pairs — verify project overrides with `tests/contrast.test.js`).

### Mandatory HTML Pre-Flight Checklist

1. **Semantic HTML & Structural Wrappers:** Use semantic landmarks (`<section>`, `<article>`, `<header>`, `<footer>`, `<aside>`, `<main>`, `<nav>`, `<search>`) whenever their semantics fit. A neutral classed `<div class="...">` (e.g., `.form-element`, `.collapsible-body`) is valid when no landmark fits — avoid unclassed bare `<div>` soup and avoid misleading landmarks.
2. **`<ul>` / `<li>` Grouping Rule:** Repeating sibling items of the same type (cards, tags, chips, action buttons, radio/checkbox groups, tabs, filter options) **must** be wrapped in `<ul>`/`<li>` or `<ol>`/`<li>`.
3. **Interactive Elements Only:** Bind click behavior only to `<button type="button">` / `<button type="submit">` or `<a>` — never `<div>` or `<span>`.
4. **Accessible Icons:** Icon-only buttons require explicit `aria-label`; decorative `<svg>` icons require `aria-hidden="true"`.
5. **Semantic Data Elements:**
   - Dates/times: `<time datetime="2026-07-25" data-ashlar-date="long">2026-07-25</time>` (preserve `datetime`!).
   - Numbers/metrics: `<strong>`, `<b>`, `<data value="...">`, or `<td>` with `data-ashlar-number` (preserve `data-ashlar-value` / `value`!).
   - Form controls: explicit `<label for="...">`, `<fieldset>`, `<legend>`.
6. **Top-Layer Focus & Keyboard:** Use native `<dialog>` (`showModal()` traps focus + Esc cancel) and Popover API. On route navigation, `router` moves focus to the first `h1`–`h6` (or outlet).
7. **ARIA Lifecycle Hygiene:** Keep `aria-expanded`, `aria-selected`, `aria-current`, `aria-invalid`, and `aria-hidden` synchronized with state — and remove runtime ARIA added to foreign elements on `destroy()`.
8. **Reduced Motion:** JS motion components (`count`, `reveal`, `typewriter`, `marquee`, `router` View Transitions) check `prefersReducedMotion()` (`components/core/motion.js`) live on every call. Never animate layout properties.
