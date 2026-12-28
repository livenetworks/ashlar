import { shownColumns } from '../../core/column-lock.js';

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
 * Whether a lock no longer fits: the host's width or the set of column-header cells with a box changed since it
 * was measured. The widths themselves do not count, because the lock sets them.
 * @param {{ width: number, columns: string }} lockedFor - what the lock was measured for
 * @param {number} hostWidth - clientWidth of the table's host now
 * @param {number[]} widths - offsetWidth of each column-header cell now
 * @returns {boolean}
 */
export function isColumnLockStale(lockedFor, hostWidth, widths) {
	const columns = shownColumns(widths);
	// No cell has a box (stacked cards): nothing to measure, the lock stays until they are back.
	if (columns.indexOf('1') === -1) return false;
	return hostWidth !== lockedFor.width || columns !== lockedFor.columns;
}
