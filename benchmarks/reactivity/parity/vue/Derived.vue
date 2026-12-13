<script setup>
import { ref, computed } from 'vue';
import { hit } from '../log.js';

const x = ref(1);
const a = ref(1);
const other = ref(0);
const double = computed(() => { hit('single'); return x.value * 2; });
const b = computed(() => { hit('chain'); return a.value + 1; });
const c = computed(() => { hit('chain'); return b.value * 2; });
const d = computed(() => { hit('chain'); return c.value - 3; });

defineExpose({
	changeUnrelated: () => { other.value++; },
	changeSource: () => { a.value++; }
});
</script>

<template>
	<p><span>{{ double }}</span> <span>{{ d }}</span> <span>{{ other }}</span></p>
</template>
