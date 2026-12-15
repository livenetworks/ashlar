# Phase 1 — P0.1 IndexedDB connection Promise caching

**Scope:** `components/data-store/src/data-store.js` only (+ one new src module and one new test file).
**Out of scope:** DB namespacing (Phase 5), anything else in data-store.

## 1. Verified context (baseline `0662cbfd`)

```js
// data-store.js:62-70, 169
function _openDatabase() {
    if (_dbReady) return _dbReady;
    _dbReady = new Promise(resolve => { /* probe open → optional upgrade open */ });
    return _dbReady;
}
// :172-178
function _setupVersionChangeHandler(db) {
    db.onversionchange = () => { db.close(); _db = null; _dbReady = null; };
}
// :180-184
function _getDb() {
    if (_db) return Promise.resolve(_db);
    _dbReady = null;          // ← defeats the cache while the first open is pending
    return _openDatabase();
}
```

Defects to confirm:

| # | Defect | Where |
|---|---|---|
| D1 | Concurrent `_getDb()` calls before the first open settles each start a **new** `indexedDB.open()`; when an upgrade is needed, two upgrade opens race (`currentVersion + 1` twice, `blocked` event, possible timeout → `null`). | `:180-184`, `:104` |
| D2 | `probe.onerror` (`:75-78`) and the `indexedDB === undefined` branch (`:66-69`) resolve `null` but leave `_dbReady` set → callers of `_openDatabase()` directly (`:479`, `:489`) get a cached `null` forever (no retry). `_getDb()` only "retries" because of D1's reset. | `:66-78` |
| D3 | No `db.onclose` handler: an abnormal close (storage eviction, user clears site data) leaves `_db` pointing to a closed connection → `db.transaction()` throws `InvalidStateError`. | `:172-178` |

Callers of the connection: `_tx()` `:212`, `:259`, `:479`, `:489`, `:713`.

## 2. Design

Keep the existing API (no public change). Fix the cache semantics:

1. One shared pending Promise. `_getDb()` must **not** reset `_dbReady`:
   ```js
   function _getDb() { return _db ? Promise.resolve(_db) : _openDatabase(); }
   ```
2. Failure clears the cache: every path that resolves `null` sets `_dbReady = null` **before** resolving, so the next call retries. (Keep resolve-with-`null` — callers already handle `null`; do not switch to reject.)
3. Unexpected close: in `_setupVersionChangeHandler` also set `db.onclose = () => { if (_db === db) { _db = null; _dbReady = null; } }`. Apply the same identity guard to `onversionchange` so a stale connection cannot clear a newer one.
4. Testability seam (recommended, keep it minimal): move the connection state machine into `components/data-store/src/db-connection.js`:
   ```js
   export function createDbConnection({ name, idb, getRequiredStores, metaStore, checkNeedsUpgrade, onBlocked, warn }) {
       // returns { get(): Promise<IDBDatabase|null>, close(): void }
   }
   ```
   `data-store.js` keeps `_getDb`/`_openDatabase` as thin wrappers (`const _conn = createDbConnection({...})`). This is not a rewrite: the upgrade logic moves verbatim; only cache handling changes. It also gives Phase 5 a `name` parameter for free.
   If the extraction turns out larger than ~120 lines of diff, stop and keep the fix in place, and test via headless instead (see 3b).

## 3. Tests

### 3a. Node unit test (preferred) — new `tests/data-store-connection.test.js`

Use `fake-indexeddb` (already a devDependency; see `tests/p0-data-integrity.test.js:3`). Wrap `idb.open` with a counting spy. Use a unique DB name per test.

| Test | Assertion |
|---|---|
| Concurrent calls | 5 × `get()` before the first resolves → all resolve to the **same** `IDBDatabase`; `open` called once (or twice if an upgrade is required: probe + upgrade — never more). |
| Concurrent calls with upgrade | Fresh DB with required stores → one upgrade only; final `db.version === 2`. |
| Failure then retry | Spy makes the first `open` fire `onerror` → `get()` resolves `null`; second `get()` calls `open` again and resolves a DB. |
| Normal reuse | After resolve, further `get()` calls do not call `open`. |
| Close + reconnect | Trigger `onversionchange` (open the same name with a higher version from a second connection) → next `get()` reopens. Simulate `onclose` by invoking `db.onclose()` → next `get()` reopens. |
| Stale close guard | `onclose` of an old connection does not clear a newer one. |

### 3b. Fallback — headless

If no extraction: add a case to `tests/headless/data-store-seed.mjs` (or a new `tests/headless/data-store-connection.mjs`) that wraps `indexedDB.open` in the page before the store boots and asserts the open count with several stores on one page.

### 3c. Regression

`node --test tests/p0-data-integrity.test.js tests/data-store.test.js tests/data-coordinator.test.js`, then `node tests/headless/data-store-seed.mjs`, `store.mjs`, `store-usecase.mjs`, `write-workflow.mjs` (record *pending* if no browser).

## 4. Done criteria

- [ ] D1–D3 each confirmed or rejected with evidence.
- [ ] Fix applied; no public API change; `ashlar-data-store:blocked` still dispatched.
- [ ] New tests pass; regression suites pass (exact counts in REPORT.md).
- [ ] `npm run build:dist` succeeds (regenerates `components/data-store/data-store.js`).
- [ ] REPORT.md → "Phase 1" filled for P0.1 (8 fields).
- [ ] Docs: none expected (internal). If `db-connection.js` is added, mention it in `components/data-store/README.md` only if the README documents internal files.
