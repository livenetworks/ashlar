import { htmlRecordKey } from './template.js';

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

/**
 * Resolves the selection ID for a single record without falling back to a plain HTML `id` attribute.
 * @param {Object|null} record
 * @param {string} idAttr
 * @param {boolean} [seeded=false]
 * @returns {string|null}
 */
export function recordSelectionId(record, idAttr, seeded = false) {
	if (!record) return null;
	if (seeded) return record.el ? record.el.getAttribute(idAttr) : null;
	return htmlRecordKey(record, idAttr, false);
}

/**
 * Resolves all non-null selection IDs from a list of records.
 * @param {Array<Object>} records
 * @param {string} idAttr
 * @param {boolean} [seeded=false]
 * @returns {string[]}
 */
export function recordSelectionIds(records, idAttr, seeded = false) {
	const ids = [];
	if (!Array.isArray(records)) return ids;
	for (let i = 0; i < records.length; i++) {
		const id = recordSelectionId(records[i], idAttr, seeded);
		if (id !== null) ids.push(id);
	}
	return ids;
}
