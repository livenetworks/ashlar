---
name: crypto
classification: service
status: stable
domain: frontend
summary: A client-side encryption and decryption utility wrapper around the Web Crypto API.
source: components/core/crypto.js
tags: [crypto, security, encryption, service]
---

# 🔒 crypto

> **Classification:** ⚛️ Service (Layer 3 - Client-side Encryption Wrapper)

---

## 1. Core Behavior & Responsibility

The `crypto` utility is a reusable client-side cryptographic service situated in the core utility layer. It provides a simplified wrapper around the browser's native **Web Crypto API** for secure data encryption and decryption. It is defined in [crypto.js](../../components/core/crypto.js).

*   **AES-GCM Encryption:** Uses Galois/Counter Mode (AES-GCM) symmetric encryption to provide high performance and integrity protection (authenticated encryption).
*   **Key Derivation (`sha256` / `pbkdf2`):** Supports PBKDF2-SHA-256 (`100 000` iterations, configurable salt) via `deriveCryptoKey` / `setCryptoKey(..., { method: 'pbkdf2', salt })` and unsalted SHA-256 (kept as `setCryptoKey` default in 3.x for backward compatibility with existing caches).
*   **Randomized IVs:** Generates a new 12-byte initialization vector (IV) via `crypto.getRandomValues()` for every encryption operation, preventing pattern analysis attacks.
*   **Memory Isolation:** Isolates the active cryptographic key inside a private module variable (`_cryptoKey`), preventing simple access via global browser console scope (`window`).

> [!IMPORTANT]
> **What the component does NOT do (Orthogonality Doctrine):**
> - **No Automatic Persistence:** Does not store keys or ciphertexts between page reloads on its own (use [`persist`](./persist.md) to save them in `localStorage`).
> - **No Interactive Prompts:** Does not handle UI credential forms or prompts for user secrets (use coordinators and [`form`](./form.md)).

---

## 2. Minimal HTML Markup & Usage Variants

Because `crypto` is a pure JS service, it has no HTML markup bindings. It is imported and called directly from other JavaScript modules or coordinators:

```javascript
import { setCryptoKey, encryptData, decryptData, getCryptoKey } from '../../core/crypto.js';

async function performSecureOperation() {
    // 1. Initialize the key with a secret
    await setCryptoKey('user-entered-password');
    
    // 2. Encrypt an object
    const sensitiveRecord = { ssn: '123-456-789', passcode: 4882 };
    const result = await encryptData(sensitiveRecord);
    console.log(result);
    // Returns: { encrypted: true, iv: "Base64String...", data: "Base64String..." }

    // 3. Decrypt the object
    const original = await decryptData(result);
    console.log(original);
    // Returns: { ssn: '123-456-789', passcode: 4882 }
}
```

---

## 3. Declarative API Contract (Attributes & Events)

### Programmatic JS API

| Helper | Signature | Returns | Description |
|---|---|---|---|
| `setCryptoKey` | `(secretString: String, options?: Object)` | `Promise<void>` | Derives a 256-bit AES-GCM key using SHA-256 (default in 3.x for backward compatibility) or PBKDF2 (`options.method: 'pbkdf2'`, recommended with app-specific `options.salt`). Passing empty/falsy clears the key. |
| `getCryptoKey` | `()` | `CryptoKey` \| `null` | Returns the currently active `CryptoKey` instance or `null`. |
| `clearCryptoKey`| `()` | `void` | Clears the active key from memory. |
| `hasCryptoKey` | `()` | `Boolean` | Returns whether an active cryptographic key is loaded. |
| `deriveCryptoKey` | `(secretString: String, options?: Object)` | `Promise<CryptoKey>` | Standalone key derivation defaulting to PBKDF2 (`100000` iterations, SHA-256, `salt` defaulting to `'ashlar:storage-salt:v1'`) or `'sha256'`. |
| `encryptData` | `(plainData: any, keyOrOptions?: CryptoKey\|Object)` | `Promise<Object>` | Encrypts serialized data. Returns versioned envelope `{ v: 1, alg: 'AES-GCM', encrypted: true, iv: Base64, data: Base64 }` (does not record KDF). Throws `Error` on missing key or failure (Fail-Closed). |
| `decryptData` | `(encryptedObject: Object, keyOrOptions?: CryptoKey\|Object)` | `Promise<any>` | Decrypts v1 and legacy v0 envelopes. Throws `Error` on failure, or returns `{ ...encryptedObject, decryptionError: true }` if `{ silent: true }` is specified. |

### Key Derivation Formats & Compatibility

| Function | Default `method` | Parameters | Threat Model & Compatibility |
|---|---|---|---|
| `setCryptoKey` | `'sha256'` | Unsalted `SHA-256(secret)` | Fast to brute-force on weak secrets. Default preserved in 3.x because `v: 1` envelopes do not record the KDF; changing it would break existing stored caches. |
| `deriveCryptoKey` | `'pbkdf2'` | PBKDF2-SHA-256, `100000` iterations, `salt \|\| 'ashlar:storage-salt:v1'` | Stretched KDF. Fixed library-wide default salt only partially resists rainbow tables; new deployments should pass `{ method: 'pbkdf2', salt: '<app-specific>' }`. |

- **Future migration strategy (4.x candidate, not implemented in 3.x):** Envelope `v: 2` recording `kdf` (`'pbkdf2' | 'sha256'`) and parameters, decrypting `v: 1` with the legacy key, lazily re-encrypting on next write, and keeping `v: 1` read support for one major version.

---

## 4. CSS Styling & Behavioral Concept

As a pure background JS logic service, `crypto` has no styling definitions or visual presentation layers.

---

## 5. Accessibility (ARIA) & Common Pitfalls

### ARIA & Keyboard

- As a logic utility, this service does not influence ARIA properties directly.

### Common Pitfalls & Anti-patterns

> [!CAUTION]
> 1. **Ignoring Decryption Errors:** Failing to check the `decryptionError: true` flag in the returned object of `decryptData` will result in your application trying to display raw ciphertext objects/strings to the user.
> 2. **Hardcoded Secrets:** Storing the initial secret password directly inside static client-side JavaScript bundle files makes the encryption obsolete. Ensure password secrets are derived from runtime user input fields or managed securely.
> 3. **KDF Mismatch Fails Closed:** Because `v: 1` envelopes do not store which KDF derived the key, encrypting with `sha256` and decrypting with `pbkdf2` (or vice versa) always fails closed (`Error` or `decryptionError: true`). Never change `method` or `salt` on an existing un-migrated cache.

---

## 6. Flow Diagram & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant App as Application Coordinator
    participant Crypto as crypto.js (window.Ashlar)
    participant WebCrypto as Web Crypto API (Browser)

    App->>Crypto: setCryptoKey('password')
    Crypto->>WebCrypto: digest('SHA-256', TextEncoder('password'))
    WebCrypto-->>Crypto: SHA-256 byte digest
    Crypto->>WebCrypto: importKey('raw', digest, 'AES-GCM')
    WebCrypto-->>Crypto: AES-GCM CryptoKey
    Crypto->>Crypto: Store in private memory _cryptoKey

    Note over App, Crypto: Data Encryption Phase
    
    App->>Crypto: encryptData({ pin: 1234 })
    Crypto->>WebCrypto: getRandomValues(12 bytes for IV)
    Crypto->>WebCrypto: encrypt('AES-GCM', iv, TextEncoder(JSON))
    WebCrypto-->>Crypto: Encrypted ArrayBuffer
    Crypto->>Crypto: Encode IV and Ciphertext to Base64
    Crypto-->>App: Return { encrypted: true, iv: 'Base64', data: 'Base64' }
```

---

## 7. Related Components

- [`persist`](./persist.md) — Uses `crypto` to secure localStorage values under secure mode.
- [`data-store`](./data-store.md) — Integrates with `crypto` for local database cache encryption.
