<script>
	import { hit } from '../log.js';

	let rows = $state([]);

	function show(label) {
		hit('binding');
		return label;
	}

	export function set(next) {
		rows = next;
	}
	export function setLabel(index, label) {
		rows[index].label = label;
	}
	export function swap(a, b) {
		[rows[a], rows[b]] = [rows[b], rows[a]];
	}
	export function reverse() {
		rows.reverse();
	}
</script>

<ul>{#each rows as row (row.id)}<li><button type="button">{show(row.label)}</button></li>{/each}</ul>
