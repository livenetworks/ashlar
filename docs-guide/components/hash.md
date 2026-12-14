---
title: Hash
summary: Namespaced URL fragment codec allowing independent components to share location.hash without overwriting each other.
since: 3.0
category: Runtime Utilities
order: 16
---

# Hash

> **Runtime utility (JavaScript codec)** — `components/core/hash.js` packs multiple `#namespace:value` segments into `location.hash` so tabs, modals, filters, search, and sorting can share the URL hash without overwriting each other.

## When to use it

- Reading or writing URL fragment state from a custom component or coordinator without clobbering other components' segments in `location.hash`.
- Driving [Tabs](./tabs.md), [Search](./search.md), [Filter](./filter.md), [Sort](./sort.md), or [UI Coordinator](./ui-coordinator.md) deep-links declaratively via `data-ashlar-hash`.
- For full pathname/history SPA page routing, use [Router](./router.md).

## Quick start

```js
import { hashGet, hashSet } from '@livenetworks/ashlar/components/core/index.js';

// URL starts as #tabs:billing
hashSet('user-modal', '42');
// URL becomes #tabs:billing&user-modal:42

const modalArg = hashGet('user-modal'); // "42"
hashSet('user-modal', null);            // removes segment; URL returns to #tabs:billing
```

## How it works

`hash.js` follows a three-state model per namespace (`#nsA:valA&nsB:valB`):

| Segment in `location.hash` | `hashGet(ns)` return value | Typical meaning |
|---|---|---|
| Absent | `null` | Closed / inactive |
| `#ns` (no colon) | `""` | Active with no argument (e.g. "new" modal) |
| `#ns:val` | decoded `'val'` | Active with argument (e.g. record ID) |

`hashSet(ns, value)` merges only `ns`, preserves every foreign namespace, encodes values with `encodeURIComponent`, skips assigning `location.hash` if the resulting fragment matches the current one (preventing loops), and never uses `history.pushState`.

`hashLinkClick(e)` guards `<a href="#...">` clicks: it returns `false` on modified or middle clicks (allowing new-tab navigation) and calls `e.preventDefault()` and returns `true` on ordinary clicks.

## Examples

### Encoding filter/sort values and guarding hash links

```js
import { hashLinkClick, hashSet, hashSortEncode, hashSortDecode } from '@livenetworks/ashlar/components/core/index.js';

const encoded = hashSortEncode('created_at', 'desc'); // "created_at.desc"
const decoded = hashSortDecode(encoded);              // { fieldOrColumn: "created_at", direction: "desc" }

document.getElementById('open-link').addEventListener('click', (e) => {
	if (!hashLinkClick(e)) return;
	hashSet('user-modal', '42');
});
```

## Contract

### Attributes

Controls supporting URL hash persistence accept `data-ashlar-hash` (resolved via `resolveHashNamespace(el, suffix)`), documented on [Tabs](./tabs.md), [Search](./search.md), [Filter](./filter.md), and [Sort](./sort.md).

### Events

None. Assigning `location.hash` fires the browser's native `hashchange` event.

### JavaScript API

Exported from `components/core/index.js` and `components/core/hash.js`, and exposed on `window.Ashlar`.

| Member | Description |
|---|---|
| `hashParse(str?)` | Parses `str` (defaults to `location.hash`) into a `{ [namespace]: decodedValue }` object. |
| `hashGet(ns)` | Returns `null` if absent, `""` for `#ns`, or decoded string for `#ns:value`. |
| `hashSet(ns, value)` | Updates/adds `ns` (pass `null` or `undefined` to remove) while preserving all other segments. |
| `hashLinkClick(e)` | Returns `false` for modifier/middle clicks; calls `e.preventDefault()` and returns `true` for normal clicks. |
| `resolveHashNamespace(el, defaultSuffix?)` | Reads `data-ashlar-hash` or derives `<targetId>-<defaultSuffix>` from `data-ashlar-sort`/`-search-for`/`-search`/`-filter`/`id`. |
| `hashSortEncode(fieldOrColumn, direction)` / `hashSortDecode(val)` | Encodes/decodes `<field>.asc` and `<field>.desc` (returns `null` for `'none'`). |
| `hashFilterEncode(key, values)` / `hashFilterDecode(val)` | Encodes/decodes `<key>:<v1>,<v2>` filter segments. |

## Accessibility

Because `hashLinkClick(e)` ignores modifier and middle clicks, `<a href="#...">` links continue to support browser "Open in new tab" behavior and keyboard activation.

## Common mistakes

- Writing `location.hash = '#my-tab'` directly → wipes out every other component's segment in the hash → always call `hashSet('my-tab', value)`.
- Calling `decodeURIComponent()` on the output of `hashGet()` → `hashParse` already decodes segments → use the returned string directly.

## Related

- [Core](./core.md) — re-exports the hash codec.
- [Tabs](./tabs.md) — uses `hashSet` / `hashGet` for tab deep-linking.
- [UI Coordinator](./ui-coordinator.md) — opens and closes modals from `#modal-id:recordId`.
- [Router](./router.md) — full pathname/hash SPA routing.
