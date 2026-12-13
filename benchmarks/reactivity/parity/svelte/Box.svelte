<svelte:options customElement={{ tag: 'par-box', shadow: 'none' }} />

<script>
	import { onDestroy } from 'svelte';
	import { source } from './shared.svelte.js';
	import { hit, log } from '../log.js';

	const { count } = $props();

	hit('instance');
	$effect(() => {
		hit('source');
		log.last = source.value;
	});
	onDestroy(() => { hit('cleanup'); });
</script>

<p>{count}</p>
