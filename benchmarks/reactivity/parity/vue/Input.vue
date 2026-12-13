<script setup>
import { ref } from 'vue';

const text = ref('start');

defineExpose({
	get: () => text.value,
	set: value => { text.value = value; }
});
</script>

<template>
	<form><label for="par-text">Text</label> <input id="par-text" v-model="text"></form>
</template>
