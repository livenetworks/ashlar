/**
 * Parses raw JSON seed string for a table into an array of records.
 * @param {string} raw
 * @returns {Array<Record<string, any>> | null}
 */
export function parseTableSeed(raw) {
	if (!raw || typeof raw !== 'string') return null;
	const trimmed = raw.trim();
	if (!trimmed) return null;
	try {
		const parsed = JSON.parse(trimmed);
		return Array.isArray(parsed) ? parsed : null;
	} catch (_) {
		return null;
	}
}

/**
 * Computes selection state metadata across a dataset.
 * @param {string[]|number[]} allIds
 * @param {Set<string|number>|Array<string|number>} selectedIds
 * @returns {{ totalCount: number, selectedCount: number, isAllSelected: boolean, isIndeterminate: boolean }}
 */
export function calculateSelectionState(allIds, selectedIds) {
	const totalCount = Array.isArray(allIds) ? allIds.length : 0;
	const selectedSet = selectedIds instanceof Set ? selectedIds : new Set(selectedIds || []);
	let selectedCount = 0;

	if (Array.isArray(allIds)) {
		for (let i = 0; i < allIds.length; i++) {
			if (selectedSet.has(allIds[i])) {
				selectedCount++;
			}
		}
	} else {
		selectedCount = selectedSet.size;
	}

	const isAllSelected = totalCount > 0 && selectedCount === totalCount;
	const isIndeterminate = selectedCount > 0 && selectedCount < totalCount;

	return { totalCount, selectedCount, isAllSelected, isIndeterminate };
}

/**
 * Toggles a row ID within a Set of selected IDs.
 * @param {Set<string|number>} selectedSet
 * @param {string|number} rowId
 * @param {boolean} [forceState]
 * @returns {Set<string|number>}
 */
export function toggleRowSelection(selectedSet, rowId, forceState) {
	const next = new Set(selectedSet);
	if (rowId == null) return next;

	const shouldSelect = forceState !== undefined ? forceState : !next.has(rowId);
	if (shouldSelect) {
		next.add(rowId);
	} else {
		next.delete(rowId);
	}
	return next;
}

/**
 * Selects or deselects all IDs.
 * @param {Set<string|number>} selectedSet
 * @param {Array<string|number>} allIds
 * @param {boolean} selectAll
 * @returns {Set<string|number>}
 */
export function toggleSelectAll(selectedSet, allIds, selectAll) {
	const next = new Set(selectedSet);
	if (!Array.isArray(allIds)) return next;

	if (selectAll) {
		for (let i = 0; i < allIds.length; i++) {
			if (allIds[i] != null) next.add(allIds[i]);
		}
	} else {
		for (let i = 0; i < allIds.length; i++) {
			next.delete(allIds[i]);
		}
	}
	return next;
}

// '1' for each column-header cell that has a box, '0' for one hidden by CSS.
function _shownColumns(widths) {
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
		columns: _shownColumns(widths),
		cols: shown.map(function (w) { return fitsHost ? ((w / total) * 100).toFixed(3) + '%' : w + 'px'; })
	};
}

/**
 * Whether a lock no longer fits: the host's width or the set of column-header cells with a box changed since it
 * was measured. The widths themselves do not count, because the lock sets them.
 * @param {{ width: number, columns: string }} lockedFor - what the lock was measured for
 * @param {number} hostWidth - clientWidth of the table's host now
 * @param {number[]} widths - offsetWidth of each column-header cell now
 * @returns {boolean}
 */
export function isColumnLockStale(lockedFor, hostWidth, widths) {
	const columns = _shownColumns(widths);
	// No cell has a box (stacked cards): nothing to measure, the lock stays until they are back.
	if (columns.indexOf('1') === -1) return false;
	return hostWidth !== lockedFor.width || columns !== lockedFor.columns;
}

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
		columns: _shownColumns(natural),
		cols: shown.map(function (w) { return mode === 'adjacent' ? ((w / total) * 100).toFixed(3) + '%' : w + 'px'; }),
		tableWidth: mode === 'adjacent' ? '' : total + 'px'
	};
}
