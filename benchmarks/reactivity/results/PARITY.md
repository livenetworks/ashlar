# Behaviour parity: observed values

Ashlar 2.8.0, Vue 3.5.47, Svelte 5.60.2, Chrome/158.0.8127.108, 2026-12-13T17:20:07.089Z. Every probe ran 2 times; "a or b" means the runs differed. A dash means the framework has no counterpart to ask.

| Probe | Observed | Build | Ashlar | Vue | Svelte |
| --- | --- | --- | --- | --- | --- |
| JS state is mutated and nothing else is called. The page shows | number, 0 → 1 | production | 0 — _JS state is not observed; schedule() is the refresh call_ | 1 | 1 |
|  | nested property, ann → bob | production | ann | bob | bob |
|  | array "a", push "b" | production | a | a,b | a,b |
|  | property added, value "new" | production | (empty) | new | new |
|  | property deleted, value was "old" | production | old | (empty) | (empty) |
|  | the same five, after the framework's refresh call | production | 1 · bob · a,b · new · old — _fill() skips undefined_ | — | — |
| Ten values on the page, one changes | text nodes written | production | 1 | 1 | 1 |
| Derived values | runs of a derived function when an unrelated value changes | production | 4 — _no derived values; plain functions called by the render function_ | 0 | 0 |
|  | chain of three, runs when the source changes | production | 3 | 3 | 3 |
| An effect reads a second value only while a flag is on | second value changes while the flag is off, runs | production | 0 | 0 | 0 |
|  | second value changes after the flag went on, runs | production | 0 — _no discovery; an effect belongs to one declared attribute_ | 1 | 1 |
| One effect, several writes in one block | a → b → c, effect runs | production | 2 — _effect declared on an attribute_ | 1 | 1 |
|  | a → b → c, values the effect saw | production | c, c | c | c |
|  | a → b → c, page updates | production | 1 — _through createBatcher_ | 1 | 1 |
|  | a → b → a, effect runs | production | 1 | 1 | 1 |
|  | a → b → a, callback watcher runs | production | — | 0 | — |
|  | same value written, effect runs | production | 0 | 0 | 0 |
| Stop one effect, keep the component | source changes before stopping, runs | production | 1 | 1 | 1 |
|  | source changes after stopping, runs | production | 1 — _no stop call; the probe deleted the effect from the component's table_ | 0 | 0 |
|  | the component still updates the page | production | yes | yes | yes |
| An effect that writes its own source (the probe gives up at 5000 runs) | runs | production | 5000 | 1 | 1001 |
|  | ended by | production | the probe | the framework | the framework |
|  | console message | production | none | none | https://svelte.dev/e/effect_update_depth_exceeded |
| An effect that writes its own source (the probe gives up at 5000 runs) | runs | development | 5000 | 1 | 1001 |
|  | ended by | development | the probe | the framework | the framework |
|  | console message | development | [ln-core] par-self-write: the effect for "data-ln-par-self-write" ran 100 rounds in a row without the browser getting a turn. Likely a loop: an effect that writ… | none | updated at / Svelte error: effect_update_depth_exceeded Maximum update depth exceeded. This typically indicates that an effect reads and writes the same piece o… |
| A callback watcher that writes its own source (the probe gives up at 5000 runs) | runs | production | — | 5000 | — |
|  | ended by | production | — | the probe | — |
|  | console message | production | — | none | — |
| A callback watcher that writes its own source (the probe gives up at 5000 runs) | runs | development | — | 101 | — |
|  | ended by | development | — | the framework | — |
|  | console message | development | — | [Vue warn]: Unhandled error during execution of app errorHandler / Maximum recursive updates exceeded in component &lt;SelfWrite>. This means you have a reactive e… | — |
| Keyed list of 50 rows | one item changes, rows detached | production | 0 | 0 | 0 |
|  | one item changes, value bindings evaluated | production | 50 | 50 | 1 |
|  | reversed, every row keeps its node | production | yes | yes | yes |
|  | focus in row 3 survives a change in another row | production | yes | yes | yes |
|  | focus in row 3 survives a swap of two other rows | production | yes | yes | yes |
|  | focus in row 3 survives reversing the list | production | yes | no | no |
| Three rows, two share a key | first render | production | a1, b1, c1 | a1, b1, c1 | (empty) |
|  | second render, new labels | production | a2, b2, c2 | a2, b2, c2 | (empty) |
|  | third render, new labels, reversed | production | c3, b3, a3 | c3, b3, a3, b3 | (empty) |
|  | console message | production | none | none | https://svelte.dev/e/each_key_duplicate (3 times) |
| Three rows, two share a key | first render | development | a1, b1, c1 | a1, b1, c1 | (empty) |
|  | second render, new labels | development | a2, b2, c2 | a2, b2, c2 | (empty) |
|  | third render, new labels, reversed | development | c3, b3, a3 | c3, b3, a3, b3 | (empty) |
|  | console message | development | [par-rows] renderList "par-row": duplicate keys "2" [node HTMLUListElement] (3 times) | [Vue warn]: Duplicate keys found during update: 2 Make sure keys are unique. at &lt;Rows> | Svelte error: each_key_duplicate Keyed each block has duplicate key `2` at indexes 1 and 2 https://svelte.dev/e/each_key_duplicate in &lt;unknown> in Rows.svelte i… |
| Two rows, one key is "constructor" | first render | production | a1, b1 | a1, b1 | a1, b1 |
|  | second render, new labels | production | a2, b2 | a2, b2 | a2, b2 |
|  | third render, new labels, reversed | production | b3, a3 | b3, a3 | b3, a3 |
|  | console message | production | none | none | none |
| Two rows, one key is "constructor" | first render | development | a1, b1 | a1, b1 | a1, b1 |
|  | second render, new labels | development | a2, b2 | a2, b2 | a2, b2 |
|  | third render, new labels, reversed | development | b3, a3 | b3, a3 | b3, a3 |
|  | console message | development | none | none | none |
| Foreign code sets textNode.data of a bound text to "foreign" | state afterwards (was "f0") | production | f0 | f0 | f0 |
|  | page after an unrelated value changes | production | f0 | foreign | foreign |
|  | page after the bound value changes to "new" | production | new | new | new |
| Foreign code sets textContent around a bound text to "foreign" | state afterwards (was "f0") | production | f0 | f0 | f0 |
|  | page after an unrelated value changes | production | f0 | foreign | foreign |
|  | page after the bound value changes to "new" | production | new | new | foreign |
| Foreign code changes an attribute of the component's root element from 0 to 5. The page shows | ordinary component | production | 5 | 0 — _no mechanism_ | 0 — _no mechanism_ |
|  | published as a custom element | production | — | 5 | 5 |
| The component's HTML is inserted with innerHTML after load. New instances | ordinary component | production | 1 | 0 — _no mechanism_ | 0 — _no mechanism_ |
|  | published as a custom element | production | — | 1 | 1 |
| Foreign code calls el.remove(); then the same with the framework's own removal | el.remove(): cleanup runs | production | 1 | 0 | 0 |
|  | el.remove(): effect runs on a later change | production | 0 — _effect of an attribute_ | 1 | 1 |
|  | el.remove() on the custom element: cleanup runs | production | — | 1 | 1 |
|  | el.remove() on the custom element: effect runs on a later change | production | — | 0 | 0 |
|  | own removal: cleanup runs | production | 1 | 1 | 1 |
|  | own removal: effect runs on a later change | production | 0 — _effect of an attribute_ | 0 | 0 |
| One record shown by three independent components | a field nobody shows changes, updates per component | production | 1, 1, 1 — _ln-data-store, ln-data-coordinator, three ln-list_ | 0, 0, 0 | 0, 0, 0 |
|  | ten writes in one block, updates per component | production | 1, 1, 1 | 1, 1, 1 | 1, 1, 1 |
|  | ten writes in one block, text in each component | production | n9 p, n9 p, n9 p | n9 p, n9 p, n9 p | n9 p, n9 p, n9 p |
|  | two writers change different fields, text in each component | production | first second, first second, first second | first second, first second, first second | first second, first second, first second |
| A text input and a state value, no listener written by the author | user types "typed", state is | production | start — _no input binding for component state_ | typed | typed |
|  | state becomes "pushed", input shows | production | pushed — _through schedule() and lnFill()_ | pushed | pushed |
|  | ready-made search field: user types "typed", attribute is | production | typed — _ln-search_ | — | — |
|  | ready-made search field: attribute becomes "pushed", input shows | production | pushed — _ln-search_ | — | — |
