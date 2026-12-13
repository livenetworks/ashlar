<script>
	import { tally } from '../tally.js';

	let value = $state(0);

	export function burst(n) {
		for (let i = 0; i < n; i++) value++;
	}

	if (__COUNT__) $effect(() => { value; tally.effect++; });
</script>

<ul><li><b>value</b> <span>{value}</span></li></ul>
