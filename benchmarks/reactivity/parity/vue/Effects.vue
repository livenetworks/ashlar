<script setup>
import { ref, watch, watchEffect, onUpdated } from 'vue';
import { hit, log } from '../log.js';

const n = ref('a');
const flag = ref(false);
const second = ref('s0');
const m = ref('0');

watchEffect(() => {
	hit('n');
	log.seen.push(n.value);
});
watch(n, () => { hit('watcher'); });
watchEffect(() => {
	hit('discovery');
	if (flag.value) log.last = second.value;
});
const stop = watchEffect(() => {
	hit('stoppable');
	log.last = m.value;
});
onUpdated(() => { hit('update'); });

defineExpose({
	hasWatcher: true,
	setN: (...values) => { for (const value of values) n.value = value; },
	setFlag: () => { flag.value = true; },
	setSecond: value => { second.value = value; },
	setM: value => { m.value = value; },
	stop
});
</script>

<template>
	<p><span>{{ n }}</span> <span>{{ m }}</span></p>
</template>
