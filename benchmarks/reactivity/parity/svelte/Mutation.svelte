<script>
	let count = $state(0);
	const user = $state({ name: 'ann' });
	const tags = $state(['a']);
	const extra = $state({ removed: 'old' });

	export function mutate() {
		count = 1;
		user.name = 'bob';
		tags.push('b');
		extra.added = 'new';
		delete extra.removed;
	}
</script>

<ul><li>{count}</li><li>{user.name}</li><li>{tags.join(',')}</li><li>{extra.added}</li><li>{extra.removed}</li></ul>
