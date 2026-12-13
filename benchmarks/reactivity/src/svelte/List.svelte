<script>
	let rows = $state([]);

	export function set(items) {
		rows = items;
	}
	export function updateOne(index, label) {
		rows[index].data.label = label;
	}
	export function updateEvery10(labels) {
		for (let i = 0; i < labels.length; i++) rows[i * 10].data.label = labels[i];
	}
	export function swap(a, b) {
		[rows[a], rows[b]] = [rows[b], rows[a]];
	}
	export function prepend(item) {
		rows.unshift(item);
	}
	export function removeAt(index) {
		rows.splice(index, 1);
	}
	export function append(items) {
		rows.push(...items);
	}
</script>

<ul>{#each rows as row (row.id)}<li><b>{row.id}</b> <span>{row.data.label}</span></li>{/each}</ul>
