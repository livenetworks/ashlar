<script>
	import { hit, log } from '../log.js';

	let n = $state('a');
	let flag = $state(false);
	let second = $state('s0');
	let m = $state('0');

	function show(value) {
		hit('update');
		return value;
	}

	$effect(() => {
		hit('n');
		log.seen.push(n);
	});
	$effect(() => {
		hit('discovery');
		if (flag) log.last = second;
	});
	export const stop = $effect.root(() => {
		$effect(() => {
			hit('stoppable');
			log.last = m;
		});
	});

	export function setN(...values) {
		for (const value of values) n = value;
	}
	export function setFlag() {
		flag = true;
	}
	export function setSecond(value) {
		second = value;
	}
	export function setM(value) {
		m = value;
	}
</script>

<p><span>{show(n)}</span> <span>{m}</span></p>
