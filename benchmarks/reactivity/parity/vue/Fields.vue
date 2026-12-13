<script setup>
import { reactive } from 'vue';
import { KEYS } from '../log.js';

const values = reactive(Object.fromEntries(KEYS.map(key => [key, key])));

defineExpose({
	get: key => values[key],
	set: (key, value) => { values[key] = value; }
});
</script>

<template>
	<p><span v-for="key in KEYS" :key="key">{{ values[key] }}</span></p>
</template>
