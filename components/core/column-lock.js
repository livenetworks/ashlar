// '1' for each column-header cell that has a box, '0' for one hidden by CSS.
export function shownColumns(widths) {
	return widths.map(function (w) { return w > 0 ? '1' : '0'; }).join('');
}

/**
 * The <col> widths that lock a table's columns where they are now, one per column-header cell that has a box.
 * Percentages when the cells fit the host, so a narrower host shrinks them without a horizontal scrollbar;
 * pixels when they overflow it, so wide columns stay readable and scroll.
 * @param {number[]} widths - offsetWidth of each column-header cell; 0 for a cell hidden by CSS
 * @param {number} hostWidth - clientWidth of the table's host
 * @returns {{ columns: string, cols: string[] } | null} which cells have a box, and their widths; null when none has one
 */
export function columnLock(widths, hostWidth) {
	const shown = widths.filter(function (w) { return w > 0; });
	if (!shown.length) return null;
	const total = shown.reduce(function (sum, w) { return sum + w; }, 0);
	const fitsHost = hostWidth > 0 && total <= hostWidth + 1;
	return {
		columns: shownColumns(widths),
		cols: shown.map(function (w) { return fitsHost ? ((w / total) * 100).toFixed(3) + '%' : w + 'px'; })
	};
}
