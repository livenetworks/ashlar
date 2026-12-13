<script setup>
import { ref, watchEffect, onUpdated } from 'vue';
import { tally } from '../tally.js';

const value = ref(0);

function burst(n) {
	for (let i = 0; i < n; i++) value.value++;
}

if (__COUNT__) {
	onUpdated(() => { tally.render++; });
	watchEffect(() => { value.value; tally.effect++; });
}

defineExpose({ burst });
</script>

<template>
	<ul><li><b>value</b> <span>{{ value }}</span></li></ul>
</template>
