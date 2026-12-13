<script>
	import { hit } from '../log.js';

	let x = $state(1);
	let a = $state(1);
	let other = $state(0);
	const double = $derived.by(() => { hit('single'); return x * 2; });
	const b = $derived.by(() => { hit('chain'); return a + 1; });
	const c = $derived.by(() => { hit('chain'); return b * 2; });
	const d = $derived.by(() => { hit('chain'); return c - 3; });

	export function changeUnrelated() {
		other++;
	}
	export function changeSource() {
		a++;
	}
	// Keeps x real state: the compiler turns a $state that is never written into a constant.
	export function changeX() {
		x++;
	}
</script>

<p><span>{double}</span> <span>{d}</span> <span>{other}</span></p>
