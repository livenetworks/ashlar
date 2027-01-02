import { shownColumns } from '../../../core/column-lock.js';

/**
 * Stored column widths: comma-separated pixel numbers, one per column-header cell.
 * @param {string} raw - the attribute value
 * @param {number} count - number of column-header cells
 * @returns {number[] | null} null when the value is empty, the count differs, or an entry is not a number > 0
 */
export function parseColumnWidths(raw, count) {
	if (!raw) return null;
	const parts = raw.split(',').map(function (s) { return s.trim(); });
	if (parts.length !== count) return null;
	const widths = parts.map(function (s) { return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; });
	return widths.every(function (w) { return w > 0; }) ? widths : null;
}

/** The attribute value for a list of pixel widths. */
export function formatColumnWidths(widths) {
	return widths.map(Math.round).join(',');
}

/**
 * Limits of one column when its neighbour gives or takes the difference: the pair keeps its total.
 * @param {number} startA - size of the dragged column
 * @param {number} startB - size of the neighbour
 * @param {{min:number,max:number}} a
 * @param {{min:number,max:number}} b
 * @returns {{min:number,max:number}} no room left (limits contradict the total) = the dragged column stays at startA
 */
export function adjacentLimits(startA, startB, a, b) {
	const total = startA + startB;
	const min = Math.max(a.min, total - b.max);
	const max = Math.min(a.max, total - b.min);
	return min > max ? { min: startA, max: startA } : { min: min, max: max };
}

/**
 * How far column i can go, and the neighbour that gives or takes the difference.
 * @param {number} i
 * @param {number[]} widths - width of each column now; 0 = hidden
 * @param {{min:number,max:number}[]} limits - one per column
 * @param {'independent'|'adjacent'} mode
 * @returns {{j:number,min:number,max:number}} j -1 = no neighbour; in adjacent mode the column then stays as it is
 */
export function columnReach(i, widths, limits, mode) {
	if (mode !== 'adjacent') return { j: -1, min: limits[i].min, max: limits[i].max };
	const j = widths.findIndex(function (w, k) { return k > i && w > 0; });
	if (j === -1) return { j: -1, min: widths[i], max: widths[i] };
	const range = adjacentLimits(widths[i], widths[j], limits[i], limits[j]);
	return { j: j, min: range.min, max: range.max };
}

/**
 * The <col> widths for stored/dragged widths, one per column-header cell that has a box (same shape as columnLock).
 * independent: pixels, and the table is as wide as their sum. adjacent: percentages of their sum, so the
 * table keeps the width its host gives it.
 * @param {number[]} widths - one per column-header cell, pixels
 * @param {number[]} natural - offsetWidth of each cell now; 0 = hidden by CSS (no <col>)
 * @param {'independent'|'adjacent'} mode
 * @param {{min:number,max:number}[]} limits - one per cell; each shown width is clamped to its limits
 * @returns {{ columns: string, cols: string[], tableWidth: string } | null} tableWidth '' = leave to CSS; null when no cell has a box
 */
export function storedColumnLock(widths, natural, mode, limits) {
	const shown = [];
	natural.forEach(function (w, i) {
		if (w > 0) shown.push(Math.min(limits[i].max, Math.max(limits[i].min, widths[i])));
	});
	if (!shown.length) return null;
	const total = shown.reduce(function (sum, w) { return sum + w; }, 0);
	return {
		columns: shownColumns(natural),
		cols: shown.map(function (w) { return mode === 'adjacent' ? ((w / total) * 100).toFixed(3) + '%' : w + 'px'; }),
		tableWidth: mode === 'adjacent' ? '' : total + 'px'
	};
}
