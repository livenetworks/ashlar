<script>
	import { tally } from '../tally.js';

	let a = $state(0);
	let z = $state(0);
	const b = $derived.by(() => {
		if (__COUNT__) tally.derived++;
		return a + 1;
	});
	const c = $derived.by(() => {
		if (__COUNT__) tally.derived++;
		return b * 2;
	});
	const d = $derived.by(() => {
		if (__COUNT__) tally.derived++;
		return c - 3;
	});

	export function incrementA() {
		a++;
	}
	export function incrementZ() {
		z++;
	}
</script>

<ul><li><b>d</b> <span>{d}</span></li><li><b>z</b> <span>{z}</span></li></ul>
