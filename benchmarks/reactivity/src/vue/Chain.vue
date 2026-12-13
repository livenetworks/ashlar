<script setup>
import { ref, computed, onUpdated } from 'vue';
import { tally } from '../tally.js';

const a = ref(0);
const z = ref(0);
const b = computed(() => {
	if (__COUNT__) tally.derived++;
	return a.value + 1;
});
const c = computed(() => {
	if (__COUNT__) tally.derived++;
	return b.value * 2;
});
const d = computed(() => {
	if (__COUNT__) tally.derived++;
	return c.value - 3;
});

if (__COUNT__) onUpdated(() => { tally.render++; });

defineExpose({
	incrementA: () => { a.value++; },
	incrementZ: () => { z.value++; }
});
</script>

<template>
	<ul><li><b>d</b> <span>{{ d }}</span></li><li><b>z</b> <span>{{ z }}</span></li></ul>
</template>
