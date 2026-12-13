<script setup>
import { ref } from 'vue';
import { hit } from '../log.js';

const rows = ref([]);

function show(label) {
	hit('binding');
	return label;
}

defineExpose({
	set: next => { rows.value = next; },
	setLabel: (index, label) => { rows.value[index].label = label; },
	swap: (a, b) => { [rows.value[a], rows.value[b]] = [rows.value[b], rows.value[a]]; },
	reverse: () => { rows.value.reverse(); }
});
</script>

<template>
	<ul><li v-for="row in rows" :key="row.id"><button type="button">{{ show(row.label) }}</button></li></ul>
</template>
