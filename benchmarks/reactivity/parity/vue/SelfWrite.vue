<script setup>
import { ref, watch, watchEffect } from 'vue';
import { hit, CAP } from '../log.js';

const on = ref(false);
const n = ref(0);
const watched = ref(0);

watchEffect(() => { if (on.value && hit('self') < CAP) n.value++; });
watch(watched, () => { if (hit('selfWatcher') < CAP) watched.value++; });

defineExpose({
	start: () => { on.value = true; },
	startWatcher: () => { watched.value++; }
});
</script>

<template>
	<p>{{ n }}</p>
</template>
