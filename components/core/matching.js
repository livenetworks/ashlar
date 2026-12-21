/**
 * Normalizes a search query string for matching.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeSearchTerm(value) {
	return String(value || '').trim().toLowerCase();
}

/**
 * Splits query string into individual tokens for AND-based substring matching.
 * @param {unknown} term
 * @returns {string[]}
 */
export function tokenizeSearchQuery(term) {
	const normalized = normalizeSearchTerm(term);
	if (!normalized) return [];
	return normalized.split(/\s+/).filter(Boolean);
}

/**
 * Parses comma-separated field selectors forwarded to consumers.
 * @param {unknown} rawFields
 * @returns {string[]|null}
 */
export function parseSearchFields(rawFields) {
	if (rawFields === null || rawFields === undefined) return null;
	const fields = String(rawFields)
		.split(',')
		.map(f => f.trim())
		.filter(Boolean);
	return fields.length ? fields : null;
}

/**
 * Checks if text contains all tokens (AND-matching, order-independent).
 * @param {string} text
 * @param {string[]} tokens
 * @returns {boolean}
 */
export function matchesSearchTokens(text, tokens) {
	if (!tokens || tokens.length === 0) return true;
	if (!text) return false;
	const lower = String(text).toLowerCase();
	for (let i = 0; i < tokens.length; i++) {
		if (lower.indexOf(tokens[i]) === -1) return false;
	}
	return true;
}

/**
 * Collapses collected text parts into normalized search index text.
 * @param {string[]} parts
 * @returns {string}
 */
export function collapseSearchParts(parts) {
	if (!parts || parts.length === 0) return '';
	return parts.join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

const RANGE_KEY_RE = /^(.+)\[(min|max)\]$/;

/**
 * Splits a range filter key (`field[min]` / `field[max]`) into field and bound.
 * @param {unknown} key
 * @returns {{ field: string, bound: 'min'|'max' } | null}
 */
export function parseRangeFilterKey(key) {
	if (typeof key !== 'string') return null;
	const match = RANGE_KEY_RE.exec(key);
	return match ? { field: match[1], bound: match[2] } : null;
}

/**
 * Evaluates whether a cell or attribute value matches any of the filter's values (OR logic).
 * An array value matches when any of its elements matches.
 * @param {unknown} value
 * @param {string[]} filterValues
 * @returns {boolean}
 */
export function matchesFilterValues(value, filterValues) {
	if (!filterValues || filterValues.length === 0) return true;
	if (value === null || value === undefined) return false;
	if (Array.isArray(value)) return value.some(item => matchesFilterValues(item, filterValues));

	const lowerVal = String(value).trim().toLowerCase();
	for (let i = 0; i < filterValues.length; i++) {
		if (String(filterValues[i]).trim().toLowerCase() === lowerVal) {
			return true;
		}
	}
	return false;
}
