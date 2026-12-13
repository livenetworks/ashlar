<script>
	import { PROP_KEYS, IDS } from '../data.js';
	import { tally } from '../tally.js';

	const props = $state(Object.fromEntries(PROP_KEYS.map(key => [key, 0])));
	const rows = $state(IDS.slice(0, 100).map(id => ({ id, data: { label: 'start' } })));

	export function burst(tag) {
		for (let i = 0; i < 1000; i++) {
			if (i % 2) rows[(i >> 1) % 100].data.label = `${tag}-${i}`;
			else props[PROP_KEYS[(i >> 1) % 10]] = `${tag}-${i}`;
		}
	}

	export function netZero() {
		const before = props.p0;
		props.p0 = 'other';
		props.p0 = before;
	}

	if (__COUNT__) $effect(() => { props.p0; tally.effect++; });
</script>

<section>
	<ul>{#each PROP_KEYS as key (key)}<li><b>{key}</b> <span>{props[key]}</span></li>{/each}</ul>
	<ul>{#each rows as row (row.id)}<li><b>{row.id}</b> <span>{row.data.label}</span></li>{/each}</ul>
</section>
