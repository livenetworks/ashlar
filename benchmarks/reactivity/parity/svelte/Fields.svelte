<script>
	import { KEYS } from '../log.js';

	const values = $state(Object.fromEntries(KEYS.map(key => [key, key])));

	export const get = key => values[key];
	export function set(key, value) {
		values[key] = value;
	}
</script>

<p>{#each KEYS as key (key)}<span>{values[key]}</span>{/each}</p>
