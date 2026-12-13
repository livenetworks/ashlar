<script setup>
import { ref, onUpdated } from 'vue';
import { IDS } from '../data.js';
import { tally } from '../tally.js';

const source = ref(0);

function setSource(value) {
	source.value = value;
}

if (__COUNT__) onUpdated(() => { tally.render++; });

defineExpose({ setSource });
</script>

<template>
	<ul><li v-for="id in IDS" :key="id"><b>{{ id }}</b> <span>{{ source }}</span></li></ul>
</template>
