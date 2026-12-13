<script setup>
import { ref, onUpdated } from 'vue';
import { tally } from '../tally.js';

const rows = ref([]);

function set(items) {
	rows.value = items;
}
function updateOne(index, label) {
	rows.value[index].data.label = label;
}
function updateEvery10(labels) {
	for (let i = 0; i < labels.length; i++) rows.value[i * 10].data.label = labels[i];
}
function swap(a, b) {
	const list = rows.value;
	[list[a], list[b]] = [list[b], list[a]];
}
function prepend(item) {
	rows.value.unshift(item);
}
function removeAt(index) {
	rows.value.splice(index, 1);
}
function append(items) {
	rows.value.push(...items);
}

if (__COUNT__) onUpdated(() => { tally.render++; });

defineExpose({ set, updateOne, updateEvery10, swap, prepend, removeAt, append });
</script>

<template>
	<ul><li v-for="row in rows" :key="row.id"><b>{{ row.id }}</b> <span>{{ row.data.label }}</span></li></ul>
</template>
