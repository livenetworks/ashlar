<script>
	import { CELL_KEYS } from '../data.js';

	const cells = $state(Object.fromEntries(CELL_KEYS.map(key => [key, 0])));

	export function setCell(key, value) {
		cells[key] = value;
	}
</script>

<ul>{#each CELL_KEYS as key (key)}<li><b>{key}</b> <span>{cells[key]}</span></li>{/each}</ul>
