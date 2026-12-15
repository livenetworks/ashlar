# Phase 5 — P1.3 Data Store DB namespace + P1.4 crypto key-derivation formats

**Prerequisite:** Phase 1 done (connection cache fixed; ideally `createDbConnection({ name, ... })` exists).

---

## Part A — P1.3 configurable IndexedDB name

### A1. Verified context

- `components/data-store/src/data-store.js:32` → `const DB_NAME = 'ashlar_data_store';` used by both opens (`:73`, `:104`) and the `blocked` event detail (`:110`).
- One module-level connection is shared by every `[data-ashlar-data-store]` element on the page; each element contributes object stores (`_getRequiredStores()`).
- IndexedDB is scoped per **origin**, not per path. Two apps on `https://corp.example/app-a` and `/app-b` share `ashlar_data_store`: same-named stores collide (one app reads the other's records) and schema upgrades bump each other's version (`blocked` events, 5 s timeouts at `:111-118`).
- Core has no global-config mechanism (`window.Ashlar.config`, `<meta name="ashlar-…">` are not used anywhere). Do not invent a framework-wide config system for one value.

### A2. Design (decide before coding; record the choice in REPORT)

Recommended: **element attribute, page-wide agreement**

- New declared attribute on the data-store element: `data-ashlar-data-store-db` — `type: 'string'`, `fallback: 'ashlar_data_store'`, description "IndexedDB database name (namespace). All data-store elements on a page must use the same value."
- The first store that opens the connection fixes the name. A later store with a different value: dev-mode `warn()` (Phase 4 helper) and it uses the already-open DB. This keeps the single-connection model (no refactor to a connection map — no speculative code).
- Alternative (only if the user wants per-element isolation on one page): a `Map<name, connection>` keyed cache. More code; not justified by the review. Mention as deferred.

Rules:

1. Default unchanged → existing users keep their data. **Never** rename or migrate the existing DB automatically.
2. Coexistence: a new name is a new empty DB; data reloads from the server through the existing seed / `fullReload` path. Document that switching the name does not delete the old DB (developer may call `indexedDB.deleteDatabase('ashlar_data_store')` themselves).
3. `clearAll()` / logout must operate on the configured DB (verify `:713`).
4. `ashlar-data-store:blocked` detail `db` reports the configured name.
5. Validate the value: non-empty string; trim; otherwise fallback + dev warning.
6. `npm run sync:schemas` after adding the attribute.

### A3. Tests

- Node (`tests/data-store-connection.test.js` from Phase 1): connection with name `x` creates DB `x`, not the default; default name when absent.
- Headless (`tests/headless/data-store-seed.mjs` or `store.mjs`): page with `data-ashlar-data-store-db="app_a"` → `indexedDB.databases()` contains `app_a`; no `ashlar_data_store` created; conflicting second store → dev warning, same DB.
- `tests/schemas.test.js` passes after `sync:schemas`.

### A4. Docs

`components/data-store/README.md` + `docs-mcp/components/data-store.md` §3 attribute table, §5 pitfalls (origin scope, page-wide agreement, no automatic migration).

---

## Part B — P1.4 key derivation and compatibility

### B1. Verified context

| Function | Default KDF | Details |
|---|---|---|
| `deriveCryptoKey(secret, opts)` `crypto.js:72-116` | `pbkdf2` | PBKDF2-SHA-256, `iterations = 100000`, `salt = opts.salt \|\| DEFAULT_SALT` (fixed library-wide salt — check the constant), AES-GCM-256, non-extractable |
| `setCryptoKey(secret, opts)` `:127-142` | `sha256` | `AES key = SHA-256(secret)`, unsalted, no stretching — "for backward compatibility with existing at-rest storage caches" |
| `encryptData` `:175-208` | — | envelope `{ v: 1, alg: 'AES-GCM', encrypted: true, iv, data }` — **KDF not recorded** |
| `decryptData` `:219-265` | — | accepts v1 and legacy unversioned `{ encrypted, iv, data }` |

Consequence: a ciphertext can be decrypted only with the same KDF; the envelope cannot tell which. Changing `setCryptoKey`'s default would make every existing encrypted record undecryptable (`decryptionError` / throw).

### B2. Decision (expected outcome: document + defer the default change)

1. Keep `setCryptoKey` default `sha256` in 3.x. Reason: no KDF marker in stored data → silent data loss otherwise.
2. Document both formats, the threat model (SHA-256 without salt is fast to brute-force for weak secrets; PBKDF2 with a fixed salt resists rainbow tables only partially) and the recommendation: new deployments pass `{ method: 'pbkdf2', salt: <app-specific> }`.
3. Optional dev-mode `warn()` when `setCryptoKey` is called without an explicit `method` — **ask the user** (it changes console output for every current user in dev mode).
4. Migration strategy for a future major (write it down, do not implement now): envelope `v: 2` with `kdf: 'pbkdf2' | 'sha256'` (+ iterations/salt id); decrypt v1 with the legacy key; re-encrypt on next write ("lazy migration"); keep v1 read support for one major.
5. If the user wants v2 now, that is a separate plan (needs both keys during migration, data-store re-encryption path, tests for mixed v1/v2 stores).

### B3. Tests — extend `tests/core-crypto.test.js` (check existing cases first)

| Test | Assertion |
|---|---|
| Default compatibility | `setCryptoKey('s')` then encrypt → decryptable with `deriveCryptoKey('s', { method: 'sha256' })`. |
| PBKDF2 | `setCryptoKey('s', { method: 'pbkdf2' })` round-trip. |
| Cross-KDF fails closed | data encrypted with sha256 key, decrypted with pbkdf2 key → throws; with `{ silent: true }` → `decryptionError: true`. |
| Legacy envelope | unversioned `{ encrypted: true, iv, data }` still decrypts. |
| Golden vector | fixed secret + fixed IV → stored base64 ciphertext decrypts (protects against accidental format change). Generate once, commit as a constant. |

### B4. Docs

`components/core/README.md` crypto section (or the docs-mcp page that documents `setCryptoKey`): formats table, compatibility, recommendation, future migration note.

---

## Done criteria (Phase 5)

- [ ] P1.3 implemented per the chosen design (or justified deferral), schemas synced, tests pass, docs updated.
- [ ] P1.4 documented; default unchanged; tests including a golden vector pass; migration strategy written in REPORT.
- [ ] `npm test`, `npm run build:dist`, headless `data-store-seed store store-usecase write-workflow` — exact results in REPORT.md "Phase 5".
