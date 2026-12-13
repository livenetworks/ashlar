<script>
	import { record } from './shared.svelte.js';
	import { hit } from '../log.js';

	const { index } = $props();

	// Runs when, and only when, one of the two bindings below has to update.
	$effect(() => {
		hit(`consumer${index}`);
		[record.name, record.price];
	});
</script>

<p><span>{record.name}</span> <span>{record.price}</span></p>
