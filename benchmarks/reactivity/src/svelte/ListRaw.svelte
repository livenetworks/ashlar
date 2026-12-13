<script module>
	class Row {
		label = $state();

		constructor(item) {
			this.id = item.id;
			this.label = item.data.label;
		}
	}
</script>

<script>
	let rows = $state.raw([]);

	const toRows = items => items.map(item => new Row(item));

	export function set(items) {
		rows = toRows(items);
	}
	export function updateOne(index, label) {
		rows[index].label = label;
	}
	export function updateEvery10(labels) {
		for (let i = 0; i < labels.length; i++) rows[i * 10].label = labels[i];
	}
	export function swap(a, b) {
		const next = rows.slice();
		[next[a], next[b]] = [next[b], next[a]];
		rows = next;
	}
	export function prepend(item) {
		rows = [new Row(item), ...rows];
	}
	export function removeAt(index) {
		rows = rows.toSpliced(index, 1);
	}
	export function append(items) {
		rows = [...rows, ...toRows(items)];
	}
</script>

<ul>{#each rows as row (row.id)}<li><b>{row.id}</b> <span>{row.label}</span></li>{/each}</ul>
