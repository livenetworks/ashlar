<script>
	import Cell from './Cell.svelte';
	import { source } from './source.svelte.js';

	let ids = $state([]);

	export function set(next) {
		ids = next;
	}
	export function changeSource() {
		source.value++;
	}
</script>

<ul>{#each ids as id (id)}<Cell {id} />{/each}</ul>
