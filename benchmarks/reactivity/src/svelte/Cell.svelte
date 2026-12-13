<script>
	import { source } from './source.svelte.js';
	import { tally, sink } from '../tally.js';

	const { id } = $props();

	let count = $state(0);

	// Keeps `count` real state: the compiler turns a $state that is never written into a constant.
	export function increment() {
		count++;
	}

	$effect(() => {
		if (__COUNT__) tally.effect++;
		sink.last = source.value;
	});
</script>

<li><b>{id}</b> <span>{count}</span></li>
