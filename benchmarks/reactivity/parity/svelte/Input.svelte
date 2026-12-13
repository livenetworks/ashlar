<script>
	let text = $state('start');

	export const get = () => text;
	export function set(value) {
		text = value;
	}
</script>

<form><label for="par-text">Text</label> <input id="par-text" bind:value={text}></form>
