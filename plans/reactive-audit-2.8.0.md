# Ashlar 2.8.0: audit of the reactive system

Audited on 2026-12-11. No library file was changed.

## 1. Answer

This section is a judgement. The evidence follows in sections 3 to 7.

**Can Ashlar deliver the reactive capabilities developers expect from Vue and Svelte and stay DOM-first?**
Partly today. The gaps that hurt users can be closed without a reactive engine.

- **Complete and competitive:** state in attributes, component lifecycle, instances created from plain HTML, batching of renders, and shared data with several writers.
- **Deliberately absent:** automatic tracking of JavaScript state, memoised derived values, effects on JavaScript state. In Ashlar the author calls `schedule()`. That makes each change cheap, but a render then writes everything that is bound, not only what changed.
- **Weak, and fixable:** list updates. Changing one row detaches and re-inserts every row, so focus is lost and 10,000 rows take 824 ms against 31 ms in Vue and 10 ms in Svelte.
- **Broken:** a store that starts from inline seed records shows stale data after every write (BUG-1).

**Is it a complete reactive programming model for complex, long-lived enterprise applications?**
Not yet. For server-rendered or attribute-driven interfaces it is ready. For data-heavy screens, fix roadmap items 1 to 3 first. Items 1 to 5 change library code only and add no API.

The showcase ran 52 checks against the real library: **24 supported, 13 partial, 15 missing**.

## 2. How this was established

| Evidence | Where | Repeat with |
| --- | --- | --- |
| Showcase, scenarios A to I | `demo/reactive-showcase/` | open `index.html`; build with `node demo/reactive-showcase/build.mjs` |
| The same 52 checks, headless | `tests/headless/reactive-showcase.mjs` | `node tests/headless/reactive-showcase.mjs` |
| Benchmark | `benchmarks/reactivity/results/RESULTS.md` | `npm ci && npm run bench` in `benchmarks/reactivity/` |
| Behaviour comparison | `benchmarks/reactivity/results/PARITY.md` | `npm run parity` in the same folder |
| Source | cited as `file:line` | 2.8.0, commit `f402bb32` |

References from A1 to I6 are showcase checks. Findings are numbered BUG, LIM and DOC. The headless test fails when a check gets worse and also when it gets better, so a later fix has to update the recorded expectation.

## 3. Architecture

### 3.1 There is no Proxy engine

`deepReactive`, `reactiveState` and `new Proxy` do not exist in `components/` or `dist/`. Several documents still describe them (DOC-1). What exists is four separate mechanisms with different rules:

| Mechanism | Source of truth | How a change is noticed | When the page updates |
| --- | --- | --- | --- |
| Attribute state | The DOM attribute | Automatically, by one shared `MutationObserver` | Microtask |
| JavaScript state | The component instance | It is not. The author calls `schedule()` | Microtask, once per batch |
| Shared data | `ln-data-store` (IndexedDB) | Store events, received by `ln-data-coordinator` | After the database write |
| Lifecycle | Presence in the document | Automatically, by a second shared observer | Microtask |

### 3.2 Attribute state

```
el.setAttribute('data-ln-x', …)          anyone: component, coordinator, DevTools, server
  → shared observer on document.body      lifecycle.js:203
  → same value as before? stop            lifecycle.js:161
  → components registered for that name   lifecycle.js:179
  → effect(el, name, oldValue)            lifecycle.js:136
```

- The getter made by `defineAttrs` (`attrs.js:166`) reads the DOM on each access. There is no copy to get out of sync, and it is correct immediately, before the effect runs.
- Three writes `a → b → c` run the effect twice, and both runs see `c`. `c → x → c` runs it once. Effects are not coalesced; pairing them with `createBatcher` gives one render (E2, E3).
- Only names that start with `data-ln-` reach `effects` (`lifecycle.js:178`). Other names need `extraAttributes` and `onAttributeChange` (D2).

### 3.3 JavaScript state

```
this.items[3].label = 'x'      nothing happens
this.schedule()                createBatcher, reactive.js:3 (15 lines)
  → microtask → render()
  → fill(root, data)           template.js:30    writes every bound field
  → renderList(…)              template.js:152   re-inserts every row
```

The batcher knows *that* something changed, not *what*. So each render writes everything that is bound.

### 3.4 Shared data

```
ln-data-coordinator:request-update
  → store queues the write, saves to IndexedDB     writes run one after another
  → ln-data-store:updated
  → coordinator._refreshAll                        ln-data-coordinator.js:185, :280
  → set-data / set-count on every connected view   ln-list, ln-table, ln-options, ln-stat
```

Views never know each other. Two components that update different fields of one record both survive (G2). Delivery is neither selective nor batched: ten creates deliver ten times to each view (G3), and a change to a field nobody shows is delivered too (G4).

### 3.5 Lifecycle

Inserting a matching element creates an instance, however it was inserted. Removing it calls `destroy()` once and deletes the instance. Moving it within one task keeps the instance (I1 to I3). Every inserted and removed element is checked against every registration (`lifecycle.js:256`); the full bundle has 59.

## 4. Feature matrix

The verdict words are `supported`, `partial` and `missing`. The same procedure was run against each framework. "P" names a question in the behaviour comparison (`benchmarks/reactivity/parity/probes.js`), "S" a benchmark scenario, and the rest are showcase checks.

| Capability | Ashlar 2.8.0 | Vue 3.5 | Svelte 5 | Evidence |
| --- | --- | --- | --- | --- |
| **State and tracking** | | | | |
| JavaScript state reaches the page without a further call | missing | supported | supported | P mutation, A2 |
| Nested objects and arrays are tracked | missing | supported | supported | P mutation, A2 |
| Dependencies are found automatically | missing: an effect belongs to one named attribute | supported | supported | P discovery, D1 |
| Any code can change a component through its HTML attribute | supported | partial: custom elements only | partial: custom elements only | P rootAttribute, H1 |
| **Derived values** | | | | |
| Correct, also in a chain | supported: plain functions in the render | supported | supported | S3, C1, C4 |
| Not recalculated when an unrelated value changes | missing: 4 runs | supported: 0 | supported: 0 | P derived, C2 |
| **Effects** | | | | |
| Run when their source changes | partial: attributes only | supported | supported | P coalescing, D1 |
| Can be stopped separately | missing | supported | supported | P stop, D5 |
| An endless loop is stopped | missing | partial: `watch` has no limit in production | supported: error | P selfWrite, selfWatch, D6 |
| **Batching** | | | | |
| Many changes in one block, one page update | supported | supported | supported | S5, E1 |
| Two writes in one block, one effect run | partial: 2 runs | supported | supported | P coalescing, E2 |
| A value changed and changed back leaves the page alone | missing: 110 text writes | supported: 0 | supported: 0 | S5 |
| **Page updates** | | | | |
| Only the changed text is written | partial: right result, 10 writes for 1 | supported | supported | P fields, B1 |
| Keyed rows keep their elements | supported | supported | supported | P list, F2 to F4 |
| Focus survives a change in another row | missing | supported | supported | P list, F6 |
| Duplicate keys are reported | missing: a row is lost | partial: in development only, a stale row can remain | supported: error, nothing is rendered | P duplicateKeys, F7 |
| Text changed by foreign code is repaired | partial: on the next render | partial: when that value changes | partial: not after a `textContent` edit | P externalData, externalContent, H4 |
| **Communication** | | | | |
| Independent components stay in step on shared data | supported, except with a seeded store (BUG-1) | supported | supported | P shared, G1, G7 |
| Two writers on one record both survive | supported | supported | supported | P shared, G2 |
| A component updates only when data it shows changes | missing | supported | supported | P shared, G4 |
| Ten writes in one block, one update | partial: 10 updates | supported | supported | P shared, G3 |
| A text input is bound to state | partial: search fields only | supported | supported | P input, H3 |
| **Lifecycle** | | | | |
| Components start from HTML inserted later | supported | partial: custom elements only | partial: custom elements only | P innerHTML, I1 |
| Cleanup runs when foreign code removes the element | supported | partial: custom elements only | partial: custom elements only | P removal, I1 |
| Cleanup runs on the framework's own removal | supported | supported | supported | P removal, S6 |

**Reading the matrix.** Ashlar leads where the page is the starting point: HTML from a server, foreign scripts, elements that come and go. Vue and Svelte lead where JavaScript data is the starting point. Both sides are consistent with their design. The two rows that no design principle explains are lost focus and silent duplicate keys. Reversing a list loses focus in all three.

**Not the same thing.** In Ashlar the shared data goes through IndexedDB and events and survives a reload. In Vue and Svelte it was an object in memory. The update counts compare, the effort behind them does not.

**Developer experience** was not measured, apart from messages. In development, Svelte reports duplicate keys and endless loops, Vue reports them in some cases, and Ashlar reports neither. A forgotten `schedule()` is silent as well. In return, Ashlar markup needs no compiler, and any element can be inspected and driven from DevTools through its attributes.

## 5. Benchmark

Ashlar 2.8.0, Vue 3.5.47, Svelte 5.60.2. Intel i5-1250P, 32 GB, Windows 11, Chrome 158. Five rounds in changing order, none failed. Medians. Every target shows the same visible page. The choices that affect fairness are listed in the benchmark README.

### Where Ashlar is faster

Changing a JavaScript value takes 16 ns in Ashlar, 54 ns in Vue and 118 ns in Svelte (10,000 changes in one block, one page update in each). Nothing is tracked, so there is nothing to pay for.

### Where Ashlar is slower

Total time in ms, script plus style and layout.

| List operation | Rows | Ashlar | Ashlar, only the changed row filled by hand | Vue | Svelte |
| --- | --- | --- | --- | --- | --- |
| Change one row | 100 | 7.0 | 0.43 | 0.58 | 0.36 |
| Change one row | 1,000 | 69 | 1.1 | 3.0 | 1.0 |
| Change one row | 10,000 | 824 | 10 | 31 | 10 |
| Swap two rows | 10,000 | 741 | – | 40 | 129 |
| Append 100 rows | 10,000 | 700 | – | 40 | 104 |
| Replace all, one differs | 10,000 | 816 | – | 47 | 360 |
| Create all | 10,000 | 596 | – | 336 | 1,511 |

Svelte's large-list times depend on the state type. With `$state.raw`, its documented option for large data, create takes 345 ms and replace 35 ms.

| Other scenario, script time in ms | Ashlar | Vue | Svelte |
| --- | --- | --- | --- |
| One of 1,000 cells changes | 9.7 (1,000 text writes) | 1.6 (1 write) | 0.30 (1 write) |
| One source shown in 1,000 cells | 8.3 | 2.4 | 1.4 |
| Mount 1,000 components | 49 | 8.3 | 11 |
| Unmount 1,000 components | 34 | 5.7 | 4.8 |

### What it means

- **The DOM-first approach is not what is slow.** With only the changed row filled, Ashlar equals Svelte. The time goes into re-inserting rows that did not change.
- **About 40% of a large list update is the cost of the full bundle.** The same code without it takes 482 ms instead of 824 ms, and mounting takes 14 ms instead of 49 ms. A CPU profile points to the lifecycle observer, which checks each row against 59 registrations instead of one.
- **Not knowing what changed has a price outside lists too.** With 1,000 independent cells, Ashlar writes all of them when one changes.
- **Windowed lists avoid the problem.** `ln-list` in windowed mode takes 5.5 to 8 ms at both 1,000 and 10,000 rows. It renders about 81 rows, so it is not comparable with the table above.
- **No sign of a memory leak in any of the three.** After 20 rounds of mounting and unmounting 1,000 components, 58 KB of JavaScript memory was left in Ashlar, 210 KB in Vue and 83 KB in Svelte. No effect ran after unmounting.

### Limits of these numbers

- One laptop and one browser. Average CPU load before the run was about 13%.
- Not measured: paint, start-up time, input delay, pages with a real stylesheet.
- There are ten samples per cell at 10,000 rows. The spread between rounds was mostly small, but reached 119% for the 0.43 ms cell (100 rows filled by hand). `RESULTS.md` lists it for each cell.
- Vue has no hand-tuned version. Svelte and Ashlar do. A component per row, or `v-memo`, would make small updates in Vue cheaper.

## 6. Verified findings

Each bug and limitation was reproduced in Chrome against the real source, except where the text says otherwise. "Probe" means a one-off test page that was not kept; for those, the cited source line is the lasting evidence.

### Bugs

| | Finding | Source | Check |
| --- | --- | --- | --- |
| **BUG-1** | **A seeded store shows stale data after every write.** The seed records are kept in memory once and never updated. `getAll` and `count` read them, while `getById` and `aggregate` read the database. The write is saved, but lists and counters do not show it. A store without a seed works. | `ln-data-store.js:448, 616, 640` | G7 |
| **BUG-2** | **`renderList` loses focus on every call.** Every row is detached, even when one label changed. Text already typed in a row survives. | `template.js:160–182` | F6 |
| **BUG-3** | **`ln-list` and `ln-table` rebuild all rows on every delivery** up to 200 rows. Focus and element identity are lost each time any record changes. In the benchmark `ln-list` lost both above 200 rows as well. `ln-table` was confirmed by reading the source, not by a test. | `ln-list.js:617`, `ln-table.js:768` | G5 |
| **BUG-4** | **A row key named like an `Object` property breaks the list.** The key `constructor` throws a `TypeError`, and rows already moved disappear. | `template.js:153` | F8 |
| **BUG-5** | **Duplicate keys silently lose a row.** Three rows on the first render, two on the second, and no warning. | `template.js:153–178` | F7 |
| **BUG-6** | **A windowed `ln-list` sends `ln-list:rendered` once after `destroy()`** if an update was pending. | `ln-list.js:1152, 1273` | probe |
| **BUG-7** | **A replaced template is never picked up.** The first `<template>` found for a name is cached for the life of the page. This matters on pages that replace content without a reload. | `template.js:9` | probe |

### Limitations

| | Finding | Source | Check |
| --- | --- | --- | --- |
| **LIM-1** | `fill` skips `null` and `undefined`, so clearing a value leaves the old text on the page. | `template.js:37` | B3 and probe |
| **LIM-2** | `fill` writes unchanged values too, and it writes into fields that belong to nested components. | `template.js:33–40` | B1 |
| **LIM-3** | Store events are not batched. The coordinator batches query changes only. | `ln-data-coordinator.js:75, 280` | G3 |
| **LIM-4** | Every inserted element is matched against every registration. | `lifecycle.js:289–306` | benchmark |
| **LIM-5** | An effect that writes its own attribute, or a render that schedules itself, loops without a limit or a warning. The check stopped it after 500 runs, and nothing else on the page had run in between. | `reactive.js:3`, `lifecycle.js:136` | D6 |
| **LIM-6** | An effect cannot be stopped without destroying the component. | `lifecycle.js:136` | D5 |
| **LIM-7** | `createBatcher`, `dispatch` and `observeAttributes` are missing from `window.lnCore`, and `dist/ashlar.js` exports nothing. A project has to import `components/ln-core/index.js` as a module to get them. | `package.json` exports | probe |
| **LIM-8** | Changing JavaScript state before an attribute in the same block renders twice; the other order renders once. | microtask order | E6 |
| **LIM-9** | Nothing is initialised or destroyed inside `contenteditable`. This is deliberate. | `lifecycle.js:262` | I6 |

### Documentation that does not match the code

| | Finding | Where |
| --- | --- | --- |
| **DOC-1** | A Proxy engine is described that does not exist. | `docs/reactive.md:61, 313, 318`; `DOCTRINE.md:176`; `llms.txt:40`; `ashlar-js/SKILL.md:338–368`; `ashlar-architecture/SKILL.md:56` |
| **DOC-2** | The example declares an effect on `datetime`. It can never run, because the name does not start with `data-ln-`. `ln-time` itself uses another mechanism. | `docs/architecture/component-guide.md:152` |
| **DOC-3** | Projects are told to use their own prefix, such as `data-app-*`, without being told that declared effects never run for it. | `ashlar-architecture/coordinator-pattern.md:45` |
| **DOC-4** | The README gives two different fallbacks for an unnamed coordinator. Line 429 (the store's `id`) matches the code; line 110 does not. | `ln-data-coordinator/README.md:110, 429` |

## 7. Observations

These are not defects. They are measured facts that matter for decisions.

- **Nobody uses `renderList` inside the library.** `ln-list` and `ln-table` have their own rendering. Apart from the showcase built for this audit, the only caller is `demo/spa/src/dashboard/dashboard.js:44`. Fixing it is low risk, but does not fix `ln-list` or `ln-table`.
- **`ln-table` already skips unchanged writes** in its windowed rows (`ln-table.js:102`). The approach proposed for `fill` exists in the codebase.
- **A prototype shows the list cost can be removed.** Rows already in place are not detached, and unchanged values are not written. The signature is the same. It ran in a scratch page with the full bundle and is not part of the library. Code in the appendix.

| Change one row, total ms | 1,000 rows | 10,000 rows | Focus kept |
| --- | --- | --- | --- |
| `renderList` today | 73 | 750 | no |
| Rows stay in place | 23 | 278 | yes |
| Rows stay in place, unchanged values skipped | 2.6 | 33 | yes |

## 8. Roadmap

Ordered by value to applications against effort. Nothing here is implemented.

| | Change | Fixes | Effort | Why in this position |
| --- | --- | --- | --- | --- |
| **1** | Make a seeded store read current records after a write. | BUG-1 | Small | Users see wrong data |
| **2** | `renderList`: leave rows in place, and look keys up in a `Map`. `fill`: skip unchanged values. | BUG-2, BUG-4, LIM-2 in part | Small | About 20 times faster at 10,000 rows, and focus survives |
| **3** | `ln-list` and `ln-table`: update rows by key instead of rebuilding them. | BUG-3 | Medium | Focus inside a row is lost whenever any record changes |
| **4** | Deliver store events once per microtask, with the batcher the coordinator already has. | LIM-3 | Small | Ten writes cost ten full deliveries |
| **5** | Warn in development about duplicate keys and endless loops. | BUG-5, LIM-5 | Small | Silent failures become visible |
| **6** | Correct the documents. | DOC-1 to DOC-4 | Small | The documents can lead people and AI tools to write for an engine that does not exist |
| **7** | Reduce the cost per inserted element, for example with one combined selector check first. | LIM-4 | Medium | Measure again after item 2, which removes most of the traffic |
| **8** | Look a template up again when the cached one has left the page. Reset windowed state in `destroy()`. | BUG-6, BUG-7 | Small | Rare |

**Decisions needed from the owner**

1. **Should `null` clear a field in `fill`?** Today it keeps the old text, and existing pages may rely on that.
2. **Should `createBatcher` and `dispatch` be on `window.lnCore`?** This exposes existing functions and adds no new ones. The alternative is to document that custom components need the module import.
3. **Should declared effects work for a project's own prefix?** If not, the documentation should say so.

**Not recommended**

- **A Proxy or signal engine.** It would add a second source of truth next to the DOM. Speed is not a reason for it in lists, because the prototype in section 7 removes most of that cost. For many independent values on one page, tracking would still be faster. The way to handle that today is to fill only the changed element.
- **A memoised computed primitive.** Repeated calculation did not show up as a cost in any measured scenario. Revisit it when a real screen needs one.

## 9. What was not verified

- **The existing test suite was not run.** No existing file was changed, so there is nothing new for it to catch.
- No other browser and no mobile device was tested.
- `npm install` in the benchmark folder reported three high-severity advisories in development packages. They were not investigated, and nothing from that folder is shipped.

## Appendix: prototype used in section 7

`keep` is the set of keys in the new list. Rows without a key are not handled. This shows where the cost is; it is not a proposed implementation.

```javascript
function inPlace(container, items, tpl, keyFn, fillFn) {
	const keep = new Set(items.map(item => String(keyFn(item))));
	const byKey = new Map();
	for (const row of container.children) byKey.set(row.getAttribute('data-ln-render-key'), row);
	let cursor = container.firstElementChild;
	items.forEach((item, i) => {
		const key = String(keyFn(item));
		let el = byKey.get(key);
		if (el) byKey.delete(key);
		else {
			const clone = cloneTemplate(tpl);
			fillTemplate(clone, item);
			el = clone.firstElementChild;
			el.setAttribute('data-ln-render-key', key);
		}
		fillFn(el, item, i);
		while (cursor && cursor !== el && !keep.has(cursor.getAttribute('data-ln-render-key'))) {
			const next = cursor.nextElementSibling;
			cursor.remove();
			cursor = next;
		}
		if (el === cursor) cursor = cursor.nextElementSibling;
		else container.insertBefore(el, cursor);
	});
	byKey.forEach(el => el.remove());
}

// Skips unchanged values.
const guardedFill = (el, item) => {
	for (const field of el.querySelectorAll('[data-ln-field]')) {
		const value = String(item[field.getAttribute('data-ln-field')]);
		if (field.textContent !== value) field.textContent = value;
	}
};
```
