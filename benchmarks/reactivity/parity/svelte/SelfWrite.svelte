<script>
	import { hit, CAP } from '../log.js';

	let on = $state(false);
	let n = $state(0);

	$effect(() => { if (on && hit('self') < CAP) n++; });

	export function start() {
		on = true;
	}
</script>

<p>{n}</p>
