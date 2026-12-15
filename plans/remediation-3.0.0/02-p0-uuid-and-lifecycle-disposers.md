# Phase 2 — P0.3 secure UUID fallback + P0.4 lifecycle observer disposal

**Scope:** `components/core/crypto.js` (`uuid()` only), `components/core/lifecycle.js` (`observeAttributes`, `observeLifecycle`, registries), new/extended unit tests. Callers are updated **only** where a disposer fixes a real leak (see 2.4).

---

## Part A — P0.3 UUID fallback

### A1. Verified context

```js
// crypto.js:272-281
export function uuid() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0; ...
```

Why it matters: `crypto.randomUUID()` exists only in **secure contexts**. On plain-HTTP intranet deployments the `Math.random()` path is the live path. UUIDs are used as client IDs / idempotency keys: `api-queue.js:39`, `queue-storage.js:183`, `data-coordinator.js:124,126,135,149,161,166,242`. `crypto.getRandomValues()` is available in insecure contexts.

### A2. Correction

```js
export function uuid() {
    const c = typeof crypto !== 'undefined' ? crypto : null;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    if (!c || typeof c.getRandomValues !== 'function') {
        throw new Error('[ashlar-core/crypto] uuid(): no cryptographically secure random source (crypto.getRandomValues) is available');
    }
    const b = c.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;   // version 4
    b[8] = (b[8] & 0x3f) | 0x80;   // RFC 4122 variant
    const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
    return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
```

- Throwing (not falling back) is required by the review. Compatibility note for REPORT: every supported browser and Node ≥ 19 has `getRandomValues`, so the throw is reachable only in non-standard environments.
- Update the JSDoc ("resilient fallback" → "secure fallback; throws when no secure source exists").

### A3. Tests — extend `tests/core-crypto.test.js`

Stub with `Object.defineProperty(globalThis, 'crypto', { value: stub, configurable: true })` and restore in `finally`.

| Test | Assertion |
|---|---|
| Native path | Stub with `randomUUID` spy → called, value returned verbatim. |
| Secure fallback | Stub without `randomUUID`, real `getRandomValues` → matches `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/`. |
| No `Math.random` | Replace `Math.random` with a throwing function during the fallback call → still succeeds. |
| Uniqueness | 10 000 fallback UUIDs → `new Set().size === 10000`. |
| Unsupported env | `crypto` with neither function, and `crypto` undefined → throws with the `[ashlar-core/crypto]` message. |

Check first whether `tests/core-crypto.test.js:178-211` already covers part of this; do not duplicate.

---

## Part B — P0.4 lifecycle observer disposal

### B1. Verified context

```js
// lifecycle.js:392-410
export function observeAttributes(names, handler) {
    _registerAttrEntry({ observed: names, handler: handler });   // byAttr.get(name).push(entry)
    _ensureAttrObserver();
}
export function observeLifecycle(entry) {
    if (!entry || !entry.query) throw new Error(...);
    _lifecycleRegistry().push(entry);
    if (entry.onSubtreeChange) _subtreeRegistry().push(entry);
    _ensureLifecycleObserver();
}
```

Registries live on `window.Ashlar` (`_attrRegistry`, `_lifecycleRegistry`, `_subtreeRegistry`) and are **shared across standalone bundles** — mutate them in place, never replace the arrays/maps.

Callers to review: `debug/src/gate.js:93` (debug can be switched off at runtime → the strongest candidate for a real leak / ghost callback), `icon.js:150,157`, `link.js:154,176`, `persist.js:64`, `progress.js:72`, `ui-coordinator.js:124`.

### B2. Correction

1. Both functions **return a disposer** `() => void` (previously `undefined` → backward compatible).
2. Disposer is idempotent; it removes exactly that entry (identity match) from every list it was added to: `byAttr[name]` for each observed name (delete the key when the list becomes empty), `_lifecycleRegistry`, `_subtreeRegistry`.
3. No callbacks after disposal, even mid-dispatch: set `entry._disposed = true` in the disposer and skip disposed entries in `_handleAttrMutation` (`:188`) and `_handleChildListMutation` (`:274`, `:288`, `:310`). This covers the case where one callback disposes another during the same loop (splice + index iteration would otherwise skip or re-run an entry).
4. Duplicate registration: registering the **same entry object** twice in `observeLifecycle` is a no-op (return the existing disposer behaviour). For `observeAttributes` the entry is created internally, so the same `(names, handler)` pair may legitimately register twice — keep that, document it.
5. Observers themselves stay alive (shared, cheap); do **not** disconnect the global `MutationObserver` when a registry becomes empty (other bundles may register later).
6. Detached elements: registries hold entries, not elements. Confirm no entry closes over a DOM element in the callers above; if one does, its owner must call the disposer on `destroy()`.
7. Update callers only where a disposer is needed: `debug/src/gate.js` must dispose on gate-off. For component-level module registrations (icon, link, persist, progress, ui-coordinator) that live for the page lifetime, leave as is and say so in REPORT.

`registerComponent()` is **not** in scope (no confirmed defect).

### B3. Tests — new `tests/core-lifecycle-dispose.test.js`

Reuse `tests/_attr-observer-env.js` (`setupAttrObserver`) for attribute records; add a similar fake for childList records if none exists (check `tests/events-sync.test.js`, `tests/core-attrs.test.js` for an existing pattern first).

| Test | Assertion |
|---|---|
| Register + dispose | Handler called before, not after disposal. |
| Multiple registrations | Two handlers on the same attribute; dispose one → the other still runs. |
| Repeated disposal | Calling the disposer twice is harmless; other entries untouched. |
| Dispose during dispatch | Handler A disposes handler B in the same mutation batch → B not called. |
| Lifecycle entry | `observeLifecycle` → onInit runs; after dispose, added matching nodes do not call onInit/onDestroy/onSubtreeChange. |
| Same entry twice | `observeLifecycle(entry)` twice → callback runs once per node. |
| Empty key cleanup | After disposing the only handler for `data-x`, `byAttr.has('data-x') === false`. |
| Return type | Both functions return a function (compat: callers ignoring the value still work). |
| Debug gate | If `gate.js` is changed: debug off → no further attribute logging (check `tests/debug.test.js` for the harness). |

### B4. Docs

`components/core/README.md` (and `docs-mcp` core page if it documents these functions): document the returned disposer.

---

## Gate (end of phase)

- `node --test tests/core-crypto.test.js tests/core-lifecycle-dispose.test.js tests/core-attrs.test.js tests/events-sync.test.js tests/debug.test.js`
- `npm test`
- `npm run build:dist`
- Headless smoke (if browser available): `node tests/headless/run-all.mjs toggle modal icon link persist progress load-order`

## Done criteria

- [ ] P0.3 and P0.4 verified, fixed, tested; exact results in REPORT.md "Phase 2".
- [ ] No caller broken; `gate.js` disposes on switch-off (or justified why not).
- [ ] Core README updated.
