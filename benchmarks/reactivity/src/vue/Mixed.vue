<script setup>
import { reactive, ref, watchEffect, onUpdated } from 'vue';
import { PROP_KEYS, IDS } from '../data.js';
import { tally } from '../tally.js';

const props = reactive(Object.fromEntries(PROP_KEYS.map(key => [key, 0])));
const rows = ref(IDS.slice(0, 100).map(id => ({ id, data: { label: 'start' } })));

function burst(tag) {
	for (let i = 0; i < 1000; i++) {
		if (i % 2) rows.value[(i >> 1) % 100].data.label = `${tag}-${i}`;
		else props[PROP_KEYS[(i >> 1) % 10]] = `${tag}-${i}`;
	}
}

function netZero() {
	const before = props.p0;
	props.p0 = 'other';
	props.p0 = before;
}

if (__COUNT__) {
	onUpdated(() => { tally.render++; });
	watchEffect(() => { props.p0; tally.effect++; });
}

defineExpose({ burst, netZero });
</script>

<template>
	<section>
		<ul><li v-for="key in PROP_KEYS" :key="key"><b>{{ key }}</b> <span>{{ props[key] }}</span></li></ul>
		<ul><li v-for="row in rows" :key="row.id"><b>{{ row.id }}</b> <span>{{ row.data.label }}</span></li></ul>
	</section>
</template>
