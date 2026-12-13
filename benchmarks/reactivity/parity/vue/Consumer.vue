<script setup>
import { onUpdated } from 'vue';
import { record } from './shared.js';
import { hit } from '../log.js';

const props = defineProps({ index: Number });

onUpdated(() => { hit(`consumer${props.index}`); });
</script>

<template>
	<p><span>{{ record.name }}</span> <span>{{ record.price }}</span></p>
</template>
