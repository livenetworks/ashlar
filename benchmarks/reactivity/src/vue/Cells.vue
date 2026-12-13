<script setup>
import { reactive, onUpdated } from 'vue';
import { CELL_KEYS } from '../data.js';
import { tally } from '../tally.js';

const cells = reactive(Object.fromEntries(CELL_KEYS.map(key => [key, 0])));

function setCell(key, value) {
	cells[key] = value;
}

if (__COUNT__) onUpdated(() => { tally.render++; });

defineExpose({ setCell });
</script>

<template>
	<ul><li v-for="key in CELL_KEYS" :key="key"><b>{{ key }}</b> <span>{{ cells[key] }}</span></li></ul>
</template>
