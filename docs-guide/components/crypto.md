---
title: Crypto
summary: Client-side Web Crypto AES-GCM encryption, key derivation, Base64 conversion, and UUID utilities.
since: 3.0
category: Runtime Utilities
order: 17
---

# Crypto

> **Runtime utility (JavaScript API, not an HTML UI component)** — `components/core/crypto.js` wraps the browser's native Web Crypto API to derive 256-bit AES-GCM keys, encrypt and decrypt local records (such as [Data Store](./data-store.md) caches), and generate UUIDs.

## When to use it

- Protecting sensitive records stored locally in [Data Store](./data-store.md) or `localStorage` when a user supplies a passphrase or session secret.
- Never hardcode secrets in client JavaScript bundles — derive keys from runtime user input or authenticated session secrets.

## Quick start

```js
import { setCryptoKey, encryptData, decryptData, clearCryptoKey } from '@livenetworks/ashlar/components/core/index.js';

await setCryptoKey('user-passphrase', { method: 'pbkdf2' });

const sealed = await encryptData({ note: 'Confidential' });
// { v: 1, alg: 'AES-GCM', encrypted: true, iv: '...', data: '...' }

const plain = await decryptData(sealed);
// { note: 'Confidential' }

clearCryptoKey();
```

## How it works

`crypto.js` holds an optional module-scoped `CryptoKey` (`_cryptoKey`) in memory, invisible to `window` globals. Every call to `encryptData` generates a fresh random 12-byte IV via `crypto.getRandomValues()` and produces a versioned envelope `{ v: 1, alg: 'AES-GCM', encrypted: true, iv, data }`.

Both `encryptData` and `decryptData` are **fail-closed**: if no key is available (neither via `setCryptoKey` nor passed explicitly as a `CryptoKey` / `{ key }` argument) or decryption fails, they reject with an `Error`. Passing `{ silent: true }` to `decryptData` instead returns `{ ...encryptedObject, decryptionError: true }`.

Note the key derivation default difference (`v: 1` envelopes do not carry KDF metadata):
- `deriveCryptoKey(secret, options)` defaults `method` to `'pbkdf2'` (100,000 SHA-256 iterations, fixed default salt unless `options.salt` is supplied).
- `setCryptoKey(secret, options)` defaults `method` to `'sha256'` (unsalted SHA-256) for 3.x backward compatibility with existing caches; pass `{ method: 'pbkdf2', salt: '<app-salt>' }` for new deployments and password-derived keys.

## Examples

### Passing an explicit per-record key

Derive a standalone `CryptoKey` without setting the global in-memory key:

```js
import { deriveCryptoKey, encryptData, decryptData } from '@livenetworks/ashlar/components/core/index.js';

const key = await deriveCryptoKey('vault-passphrase', {
	method: 'pbkdf2',
	salt: 'my-app-vault-v1',
	iterations: 150000
});

const envelope = await encryptData({ secret: 42 }, key);
const restored = await decryptData(envelope, key, { silent: true });
if (restored.decryptionError) {
	// Wrong key or tampered payload
}
```

## Contract

### Attributes

None. `crypto` is a JavaScript module with no HTML attributes.

### Events

None. `crypto` emits no DOM events.

### JavaScript API

Exported from `components/core/index.js` and `components/core/crypto.js` (`uuid` is also attached to `window.Ashlar.uuid`).

| Member | Description |
|---|---|
| `deriveCryptoKey(secretString, options?)` | Returns `Promise<CryptoKey>` (`options`: `{ method: 'pbkdf2' \| 'sha256', salt?, iterations? }`). |
| `setCryptoKey(secretString, options?)` | Derives and stores the active in-memory `CryptoKey` (defaults `method` to `'sha256'`; falsy `secretString` clears it). |
| `getCryptoKey()` | Returns the active `CryptoKey` or `null`. |
| `clearCryptoKey()` | Clears the active `CryptoKey` from memory. |
| `hasCryptoKey()` | Returns `true` if an active `CryptoKey` is loaded. |
| `encryptData(plainData, keyOrOptions?, maybeOptions?)` | Encrypts strings or JSON-serializable values; returns `null`/`undefined` unchanged. |
| `decryptData(encryptedObject, keyOrOptions?, maybeOptions?)` | Decrypts a `v: 1` or legacy `{ encrypted: true, iv, data }` object. Pass `{ silent: true }` to return `{ ...obj, decryptionError: true }` on error. |
| `uint8ToBase64(bytes)` / `base64ToUint8(base64)` | Stack-safe Base64 encoding/decoding in 32 KB chunks. |
| `uuid()` | Generates a random v4 UUID using `crypto.randomUUID()`, falling back to `crypto.getRandomValues()` in non-secure contexts and throwing if no Web Crypto random source exists. |

## Accessibility

Background cryptographic module with no DOM output.

## Common mistakes

- Passing `{ silent: true }` without checking `result.decryptionError` → UI can end up displaying raw `{ encrypted: true, iv, data, decryptionError: true }` objects → always check `decryptionError`.
- Calling `setCryptoKey(password)` expecting PBKDF2 without passing `{ method: 'pbkdf2' }` → `setCryptoKey` defaults to `'sha256'` → pass `{ method: 'pbkdf2' }` for user passwords.
- Hardcoding encryption keys in frontend JS → anyone inspecting the bundle can read them → always obtain secrets from the user or server session.

## Related

- [Data Store](./data-store.md) — uses `crypto` when `window.Ashlar.setStorageKey()` is configured.
- [Core](./core.md) — re-exports all crypto helpers.
