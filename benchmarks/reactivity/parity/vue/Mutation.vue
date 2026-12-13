<script setup>
import { ref } from 'vue';

const count = ref(0);
const user = ref({ name: 'ann' });
const tags = ref(['a']);
const extra = ref({ removed: 'old' });

function mutate() {
	count.value = 1;
	user.value.name = 'bob';
	tags.value.push('b');
	extra.value.added = 'new';
	delete extra.value.removed;
}

defineExpose({ mutate });
</script>

<template>
	<ul><li>{{ count }}</li><li>{{ user.name }}</li><li>{{ tags.join(',') }}</li><li>{{ extra.added }}</li><li>{{ extra.removed }}</li></ul>
</template>
