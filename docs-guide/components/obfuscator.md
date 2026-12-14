---
title: Obfuscator
summary: Protects email addresses, phone numbers, and text from raw HTML crawlers by decoding ROT, Base64, or XOR cipher content transparently at runtime.
since: 3.0
category: UI Components
order: 63
---

# Obfuscator

> Author email links, phone numbers, or text encoded with ROT13, Base64, or XOR and add `data-ashlar-obfuscator`—Ashlar decodes all text nodes and `href` attributes into clean, clickable text as soon as the DOM loads.

## When to use it

- Protecting `mailto:` email links, `tel:` numbers, or contact details in public footers, cards, and templates from automated HTML scrapers.
- Encoding non-Latin text (Cyrillic, Arabic, CJK) using UTF-8-safe `base64` or keyed `xor`.
- **Never** use obfuscator to hide passwords, API keys, or private credentials—anyone executing JavaScript in a browser can read the decoded DOM.

## Quick start

Encode an email address with ROT13 (`mailto:contact@example.com` → `znvygb:pbagnpg@rknzcyr.pbz`) and place `data-ashlar-obfuscator` on the anchor:

```html
<a data-ashlar-obfuscator href="znvygb:pbagnpg@rknzcyr.pbz">pbagnpg@rknzcyr.pbz</a>
```

## How it works

On mount (and when observed obfuscator attributes mutate), `obfuscator` snapshots the element's initial raw `href` (on `<a>` or `<area>`) and raw child text nodes via `TreeWalker`—explicitly skipping `[data-ashlar-external-links-hint]` elements injected by [`external-links`](./external-links.md) so screen-reader hints stay untouched.

It reads the cipher configuration in this order:
- **ROT-N (`"rot"`, default):** Used when no `base64` or `xor` codec is specified. The shift offset is parsed as an integer from `data-ashlar-obfuscator` (defaults to `13` when blank or non-numeric, e.g. `data-ashlar-obfuscator="5"`). ROT rotates ASCII letters mod 26 and digits mod 10 while leaving `@`, `.`, `:`, and punctuation unchanged.
- **UTF-8 Base64 (`data-ashlar-obfuscator-codec="base64"`):** Decodes arbitrary Unicode text from Base64.
- **Keyed XOR (`data-ashlar-obfuscator-codec="xor"` or whenever `data-ashlar-obfuscator-key` is present):** XORs UTF-8 bytes with `data-ashlar-obfuscator-key` (falling back to `"ashlar-ashlar"` if omitted) and transports them as Base64.

After writing decoded text nodes and updating `href`, it dispatches `ashlar-obfuscator:deobfuscated`. Calling `destroy()` restores the original captured raw text and `href`.

## Examples

### Base64 for Unicode and Cyrillic text

Use `data-ashlar-obfuscator-codec="base64"` when encoding localized contact strings or symbols:

```html
<p data-ashlar-obfuscator data-ashlar-obfuscator-codec="base64">
	VW5pY29kZSBOb3RlOiBjb250YWN0QGV4YW1wbGUuY29tIChUZWw6ICsxLTgwMC01NTUtMDE5OSk=
</p>
```

### Keyed XOR cipher and static authoring helpers

Use `window.Ashlar.ashlarObfuscator` helpers during build scripts or client rendering to generate obfuscated strings:

```html
<span
	data-ashlar-obfuscator
	data-ashlar-obfuscator-codec="xor"
	data-ashlar-obfuscator-key="team-footer">
	MAoNFAwQSAUREBIJWVIGG0MfBBoHJQYKBBldBwBXEAoOUk0gSAdfWVhUTkpVRABeUExeVVJLXF0=
</span>

<script>
	const encoded = window.Ashlar.ashlarObfuscator.obfuscate('support@example.com', 13);
	console.log(encoded);
</script>
```

## Contract

### Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ashlar-obfuscator` *(author, observable)* | Any element (`<a>`, `<area>`, `<span>`, `<p>`, `<td>`) | Integer shift string (`1`–`25`) or bare presence | `"13"` | Activates deobfuscation; integer values set the ROT shift offset. *(Note: schema enum lists `rot13`/`base64`/`xor`, while runtime parses numeric ROT shifts here and reads codec from `-codec`.)* |
| `data-ashlar-obfuscator-codec` *(author, observable)* | `[data-ashlar-obfuscator]` | `"rot"` \| `"base64"` \| `"xor"` | `"rot"` | Selects the decoder algorithm (`base64` and `xor` preserve full UTF-8 Unicode). |
| `data-ashlar-obfuscator-key` *(author, observable)* | `[data-ashlar-obfuscator]` | String | `"ashlar-ashlar"` | Secret mask key for `xor`; setting this attribute automatically enables `"xor"` when `-codec` is unset. |

### Events

| Event | Cancelable | `detail` | When it fires |
|---|---|---|---|
| `ashlar-obfuscator:deobfuscated` | No | `{ target, codec, shift, key }` | Immediately after text nodes and `href` have been decoded (`key` is `null` unless `codec === 'xor'`). |

### JavaScript API

Instances are stored at `el.ashlarObfuscator`; static codec helpers live on `window.Ashlar.ashlarObfuscator`.

| Member | Description |
|---|---|
| `deobfuscate()` *(instance)* | Re-decodes from the initially captured raw text nodes and `href` using current attributes. |
| `destroy()` *(instance)* | Restores original obfuscated text nodes and `href` and clears `el.ashlarObfuscator`. |
| `Ashlar.ashlarObfuscator.obfuscate(text, options)` | Static helper returning encoded string (`options` may be shift number or `{ codec, shift, key }`). |
| `Ashlar.ashlarObfuscator.deobfuscate(text, options)` | Static helper returning decoded string. |
| `Ashlar.ashlarObfuscator.utf8ToBase64(text)` / `base64ToUtf8(b64)` | UTF-8-safe Base64 utilities. |
| `Ashlar.ashlarObfuscator.xorObfuscate(text, key)` / `xorDeobfuscate(b64, key)` | Keyed XOR-over-Base64 helpers. |

## Accessibility

- Because decoding runs synchronously on initialization, screen readers read normal contact labels and activate real `mailto:` and `tel:` links.
- Child hints marked `data-ashlar-external-links-hint` are automatically skipped by the text walker so accessible link annotations never scramble.

## Common mistakes

- Passing `data-ashlar-obfuscator="base64"` expecting Base64 decoding without `data-ashlar-obfuscator-codec="base64"` → the runtime only inspects `data-ashlar-obfuscator` for a numeric ROT shift, so `"base64"` falls back to shift `13` → always specify `data-ashlar-obfuscator-codec="base64"`.
- Passing non-ASCII characters (for example Cyrillic) through ROT13 expecting them to scramble → ROT only shifts `[A-Za-z0-9]` and leaves non-ASCII characters unchanged → use `data-ashlar-obfuscator-codec="base64"` or `"xor"` for non-Latin scripts.

## Related

- [External Links](./external-links.md) — safely annotates external links decoded at runtime.
- [Crypto](./crypto.md) — Web Crypto AES-GCM encryption for actual client-side secrets.
