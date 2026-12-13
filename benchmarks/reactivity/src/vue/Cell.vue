<script setup>
import { ref, watchEffect } from 'vue';
import { source } from './source.js';
import { tally, sink } from '../tally.js';

defineProps({ id: Number });

const count = ref(0);

watchEffect(() => {
	if (__COUNT__) tally.effect++;
	sink.last = source.value;
});

defineExpose({ increment: () => { count.value++; } });
</script>

<template>
	<li><b>{{ id }}</b> <span>{{ count }}</span></li>
</template>
