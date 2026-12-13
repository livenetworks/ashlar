<script setup>
import { watchEffect, onUnmounted } from 'vue';
import { source } from './shared.js';
import { hit, log } from '../log.js';

defineProps({ count: String });

hit('instance');
watchEffect(() => {
	hit('source');
	log.last = source.value;
});
onUnmounted(() => { hit('cleanup'); });
</script>

<template>
	<p>{{ count }}</p>
</template>
