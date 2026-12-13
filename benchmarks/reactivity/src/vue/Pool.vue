<script setup>
import { ref } from 'vue';
import Cell from './Cell.vue';
import { source } from './source.js';

const ids = ref([]);

defineExpose({
	set: next => { ids.value = next; },
	changeSource: () => { source.value++; }
});
</script>

<template>
	<ul><Cell v-for="id in ids" :key="id" :id="id" /></ul>
</template>
