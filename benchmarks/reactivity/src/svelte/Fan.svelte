<script>
	import { IDS } from '../data.js';

	let source = $state(0);

	export function setSource(value) {
		source = value;
	}
</script>

<ul>{#each IDS as id (id)}<li><b>{id}</b> <span>{source}</span></li>{/each}</ul>
