/** The attribute value for a list of hidden column names: names in order, duplicates dropped, '' when none (the caller removes the attribute). */
export function formatHiddenColumns(names) {
	return names.filter(function (name, i) { return names.indexOf(name) === i; }).join(',');
}

/**
 * The hidden list after one column is shown or hidden; every other name is kept.
 * @param {string[]} hidden - names currently hidden
 * @param {string} name - the toggled column
 * @param {boolean} visible - true removes the name, false adds it
 * @returns {string[]}
 */
export function toggleHiddenColumn(hidden, name, visible) {
	const rest = hidden.filter(function (n) { return n !== name; });
	return visible ? rest : rest.concat(name);
}

/**
 * Header positions of the hidden columns.
 * @param {string[]} hidden - hidden names
 * @param {(string|null)[]} headerNames - data-ashlar-table-col of each column-header cell (null = unnamed, never hidden)
 * @returns {Set<number>}
 */
export function hiddenColumnIndexes(hidden, headerNames) {
	const indexes = new Set();
	headerNames.forEach(function (name, i) {
		if (name && hidden.indexOf(name) !== -1) indexes.add(i);
	});
	return indexes;
}
