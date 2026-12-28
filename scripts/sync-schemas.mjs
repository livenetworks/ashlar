#!/usr/bin/env node

/**
 * scripts/sync-schemas.mjs
 *
 * Генерира per-component JSON шеми (components/X/X.schema.json), IDE метаподатоци и
 * збирниот MCP каталог (docs-mcp/schemas/ashlar-attributes-schema.json) од изворниот код на Ashlar.
 *
 * Неразорен: генераторот поседува точно 5 клуча ($comment, component, generator, attributes.<name>.direction,
 * attributes.<name>.sources). Сите други постоечки клучеви се зачувуваат.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');

const GENERATOR_NAME = 'scripts/sync-schemas.mjs';
const GENERATOR_COMMENT = 'This file is partly generated. The $comment, component, generator, and each attribute\'s direction, sources, type, values, fallback, and description keys are owned by the generator and synchronized from JS source code. All other keys are preserved and safe to hand-author. Regenerate with `npm run sync:schemas`.';
const OWNED_ATTR_KEYS = new Set(['direction', 'sources', 'type', 'values', 'fallback', 'min', 'max', 'description']);
const ATTR_RE = /data-ashlar-[a-z0-9-]+/g;
const ALIAS_RE = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*['"](data-ashlar-[a-z0-9-]+)['"]/g;
const METHOD_RE = /\.(setAttribute|removeAttribute|toggleAttribute|getAttribute|hasAttribute|closest|matches|querySelector|querySelectorAll)\s*\(/g;
const WRITE_METHODS = new Set(['setAttribute', 'removeAttribute', 'toggleAttribute']);
const READ_METHODS = new Set(['getAttribute', 'hasAttribute', 'closest', 'matches', 'querySelector', 'querySelectorAll']);
export const KNOWN_CSS_ONLY_ATTRS = new Set([
	'data-ashlar-badge',
	'data-ashlar-empty-state',
	'data-ashlar-filter-options',
	'data-ashlar-filter-search',
	'data-ashlar-fluid',
	'data-ashlar-label',
	'data-ashlar-popular',
	'data-ashlar-stat-card',
	'data-ashlar-stat-label',
	'data-ashlar-stat-trend',
	'data-ashlar-stat-value',
	'data-ashlar-step',
	'data-ashlar-step-label',
	'data-ashlar-stepper',
	'data-ashlar-table-col-filter'
]);

/**
 * Отстранува еднолиниски и повеќелиниски коментари од JS/SCSS код
 * со зачувување на стрингови (quote-aware).
 * @param {string} code
 * @returns {string}
 */
export function stripComments(code) {
	let result = '';
	let i = 0;
	const len = code.length;
	let state = 'default';

	while (i < len) {
		const ch = code[i];
		const next = i + 1 < len ? code[i + 1] : '';

		if (state === 'default') {
			if (ch === '/' && next === '/') {
				state = 'line_comment';
				i += 2;
			} else if (ch === '/' && next === '*') {
				state = 'block_comment';
				i += 2;
			} else if (ch === "'") {
				state = 'single_quote';
				result += ch;
				i++;
			} else if (ch === '"') {
				state = 'double_quote';
				result += ch;
				i++;
			} else if (ch === '`') {
				state = 'template';
				result += ch;
				i++;
			} else {
				result += ch;
				i++;
			}
		} else if (state === 'single_quote') {
			result += ch;
			if (ch === '\\' && next) {
				result += next;
				i += 2;
			} else if (ch === "'") {
				state = 'default';
				i++;
			} else {
				i++;
			}
		} else if (state === 'double_quote') {
			result += ch;
			if (ch === '\\' && next) {
				result += next;
				i += 2;
			} else if (ch === '"') {
				state = 'default';
				i++;
			} else {
				i++;
			}
		} else if (state === 'template') {
			result += ch;
			if (ch === '\\' && next) {
				result += next;
				i += 2;
			} else if (ch === '`') {
				state = 'default';
				i++;
			} else {
				i++;
			}
		} else if (state === 'line_comment') {
			if (ch === '\n' || ch === '\r') {
				state = 'default';
				result += ch;
			}
			i++;
		} else if (state === 'block_comment') {
			if (ch === '*' && next === '/') {
				state = 'default';
				i += 2;
			} else {
				if (ch === '\n' || ch === '\r') {
					result += ch;
				}
				i++;
			}
		}
	}
	return result;
}

/**
 * Извлекува аргументи од повик на функција/метод со броење загради (quote-aware).
 * @param {string} code
 * @param {number} openParenIndex
 * @returns {{ args: string, endIndex: number }}
 */
function extractArgs(code, openParenIndex) {
	let depth = 1;
	let i = openParenIndex;
	const len = code.length;
	let state = 'default';

	while (i < len && depth > 0) {
		const ch = code[i];
		const next = i + 1 < len ? code[i + 1] : '';

		if (state === 'default') {
			if (ch === "'") {
				state = 'single_quote';
			} else if (ch === '"') {
				state = 'double_quote';
			} else if (ch === '`') {
				state = 'template';
			} else if (ch === '(') {
				depth++;
			} else if (ch === ')') {
				depth--;
				if (depth === 0) {
					return {
						args: code.substring(openParenIndex, i),
						endIndex: i + 1
					};
				}
			}
			i++;
		} else if (state === 'single_quote') {
			if (ch === '\\' && next) i += 2;
			else {
				if (ch === "'") state = 'default';
				i++;
			}
		} else if (state === 'double_quote') {
			if (ch === '\\' && next) i += 2;
			else {
				if (ch === '"') state = 'default';
				i++;
			}
		} else if (state === 'template') {
			if (ch === '\\' && next) i += 2;
			else {
				if (ch === '`') state = 'default';
				i++;
			}
		}
	}
	return { args: code.substring(openParenIndex), endIndex: len };
}

/**
 * Претвора camelCase dataset својство во kebab-case data-ashlar-* атрибут.
 * ashlarModalMode -> data-ashlar-modal-mode
 * @param {string} prop
 * @returns {string|null}
 */
function camelToKebabAshlar(prop) {
	const rest = prop.slice(6);
	if (!rest) return null;
	const kebab = rest.replace(/([A-Z])/g, (m, c, offset) =>
		(offset === 0 ? c.toLowerCase() : '-' + c.toLowerCase())
	);
	return `data-ashlar-${kebab}`;
}

/**
 * Рекурзивно пронаоѓање на фајлови со дадени екстензии.
 * @param {string} dir
 * @param {string[]} exts
 * @param {string[]} [acc]
 * @returns {string[]}
 */
function walk(dir, exts, acc = []) {
	let entries;
	try {
		entries = fs.readdirSync(dir, { withFileTypes: true });
	} catch {
		return acc;
	}
	for (const entry of entries) {
		if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full, exts, acc);
		else if (exts.includes(path.extname(entry.name))) acc.push(full);
	}
	return acc;
}

function matchQuotedProp(body, propName) {
	const re = new RegExp(`\\b${propName}\\s*:\\s*(?:'((?:\\\\.|[^'\\\\])*)'|"((?:\\\\.|[^"\\\\])*)")`);
	const m = body.match(re);
	if (!m) return null;
	const raw = m[1] !== undefined ? m[1] : m[2];
	return raw.replace(/\\(['"\\])/g, '$1');
}

/**
 * Екстрахира ATTRIBUTES дефиниции од кодот со brace matching.
 * Ги фаќа сите `const [A-Za-z0-9_]*ATTRIBUTES = { ... }`
 * @param {string} cleaned - comment-stripped JS код
 * @returns {Record<string, { type?: string, values?: string[], fallback?: any, description?: string, min?: number, max?: number }>}
 */
export function extractAttributeTables(cleaned) {
	const result = {};
	const tableRegex = /\bconst\s+([A-Za-z0-9_$]*ATTRIBUTES)\s*=\s*\{/g;
	let match;

	while ((match = tableRegex.exec(cleaned)) !== null) {
		const openBraceIdx = match.index + match[0].length - 1;
		let depth = 0;
		let closeBraceIdx = -1;
		let inSingle = false;
		let inDouble = false;
		let inTemplate = false;

		for (let i = openBraceIdx; i < cleaned.length; i++) {
			const ch = cleaned[i];
			const next = i + 1 < cleaned.length ? cleaned[i + 1] : '';

			if (inSingle) {
				if (ch === '\\' && next) i++;
				else if (ch === "'") inSingle = false;
			} else if (inDouble) {
				if (ch === '\\' && next) i++;
				else if (ch === '"') inDouble = false;
			} else if (inTemplate) {
				if (ch === '\\' && next) i++;
				else if (ch === '`') inTemplate = false;
			} else {
				if (ch === "'") inSingle = true;
				else if (ch === '"') inDouble = true;
				else if (ch === '`') inTemplate = true;
				else if (ch === '{') depth++;
				else if (ch === '}') {
					depth--;
					if (depth === 0) {
						closeBraceIdx = i;
						break;
					}
				}
			}
		}

		if (closeBraceIdx === -1) continue;

		const tableBody = cleaned.slice(openBraceIdx + 1, closeBraceIdx);
		const entryRegex = /['"](data-ashlar-[a-z0-9-]+)['"]\s*:\s*\{/g;
		let entryMatch;

		while ((entryMatch = entryRegex.exec(tableBody)) !== null) {
			const attrName = entryMatch[1];
			const entryOpenIdx = entryMatch.index + entryMatch[0].length - 1;
			let eDepth = 0;
			let eCloseIdx = -1;
			let sQuote = false;
			let dQuote = false;
			let tQuote = false;

			for (let j = entryOpenIdx; j < tableBody.length; j++) {
				const c = tableBody[j];
				const n = j + 1 < tableBody.length ? tableBody[j + 1] : '';
				if (sQuote) {
					if (c === '\\' && n) j++;
					else if (c === "'") sQuote = false;
				} else if (dQuote) {
					if (c === '\\' && n) j++;
					else if (c === '"') dQuote = false;
				} else if (tQuote) {
					if (c === '\\' && n) j++;
					else if (c === '`') tQuote = false;
				} else {
					if (c === "'") sQuote = true;
					else if (c === '"') dQuote = true;
					else if (c === '`') tQuote = true;
					else if (c === '{') eDepth++;
					else if (c === '}') {
						eDepth--;
						if (eDepth === 0) {
							eCloseIdx = j;
							break;
						}
					}
				}
			}

			if (eCloseIdx === -1) continue;
			const entryBody = tableBody.slice(entryOpenIdx + 1, eCloseIdx);
			const meta = {};

			const typeVal = matchQuotedProp(entryBody, 'type');
			if (typeVal) meta.type = typeVal;

			const valuesM = entryBody.match(/\bvalues\s*:\s*\[([^\]]*)\]/);
			if (valuesM) {
				const rawVals = valuesM[1];
				const items = [];
				const itemRegex = /(?:'((?:\\.|[^'\\])+)'|"((?:\\.|[^"\\])+)")/g;
				let im;
				while ((im = itemRegex.exec(rawVals)) !== null) {
					const rawItem = im[1] !== undefined ? im[1] : im[2];
					items.push(rawItem.replace(/\\(['"\\])/g, '$1'));
				}
				if (items.length) meta.values = items;
			}

			const fallbackStr = matchQuotedProp(entryBody, 'fallback');
			const fallbackNumM = entryBody.match(/\bfallback\s*:\s*(-?\d+(?:\.\d+)?)/);
			const fallbackBoolM = entryBody.match(/\bfallback\s*:\s*(true|false)/);
			if (fallbackStr !== null) meta.fallback = fallbackStr;
			else if (fallbackNumM) meta.fallback = Number(fallbackNumM[1]);
			else if (fallbackBoolM) meta.fallback = fallbackBoolM[1] === 'true';

			const minM = entryBody.match(/\bmin\s*:\s*(-?\d+(?:\.\d+)?)/);
			if (minM) meta.min = Number(minM[1]);
			const maxM = entryBody.match(/\bmax\s*:\s*(-?\d+(?:\.\d+)?)/);
			if (maxM) meta.max = Number(maxM[1]);

			const descVal = matchQuotedProp(entryBody, 'description');
			if (descVal !== null) meta.description = descVal;

			result[attrName] = meta;
		}
	}

	return result;
}

/**
 * Анализира поединечен фајл (JS или SCSS) за атрибути, насока и релативна патека.
 * @param {string} filePath
 * @param {string} compDir
 * @param {Set<string>} constructedTokens
 * @returns {{ relPath: string, fileAttrs: Map<string, { read: boolean, written: boolean }> }}
 */
function analyzeFile(filePath, compDir, constructedTokens) {
	const raw = fs.readFileSync(filePath, 'utf8');
	const ext = path.extname(filePath);
	const relPath = path.relative(compDir, filePath).replace(/\\/g, '/');
	const cleaned = stripComments(raw);

	const fileAttrs = new Map(); // attrName -> { read: bool, written: bool }

	function ensureAttr(attr) {
		if (attr.endsWith('-')) {
			constructedTokens.add(attr);
			return null;
		}
		if (!fileAttrs.has(attr)) {
			fileAttrs.set(attr, { read: false, written: false });
		}
		return fileAttrs.get(attr);
	}

	// 1. Собери data-ashlar-* токени за присуство
	for (const m of cleaned.matchAll(ATTR_RE)) {
		ensureAttr(m[0]);
	}

	if (ext === '.js') {
		// 2. Алијас-мапа по фајл
		const aliasMap = new Map();
		for (const m of cleaned.matchAll(ALIAS_RE)) {
			if (!m[2].endsWith('-')) {
				aliasMap.set(m[1], m[2]);
			}
		}

		// 3. Скенирај dataset појави
		const datasetRegex = /\bdataset\.ashlar([A-Za-z0-9_$]+)/g;
		let match;
		while ((match = datasetRegex.exec(cleaned)) !== null) {
			const fullMatch = match[0];
			const propName = 'ashlar' + match[1];
			const attr = camelToKebabAshlar(propName);
			if (!attr) continue;
			const entry = ensureAttr(attr);
			if (!entry) continue;

			const matchEnd = match.index + fullMatch.length;
			const after = cleaned.slice(matchEnd);
			const assignMatch = after.match(/^\s*(=(?!=))/);
			if (assignMatch) {
				entry.written = true;
			} else {
				entry.read = true;
			}
		}

		// 4. Скенирај API повици
		while ((match = METHOD_RE.exec(cleaned)) !== null) {
			const method = match[1];
			const openParenIdx = match.index + match[0].length;
			const { args } = extractArgs(cleaned, openParenIdx);

			// Директни литерали/селектори во аргументите
			for (const am of args.matchAll(ATTR_RE)) {
				const entry = ensureAttr(am[0]);
				if (entry) {
					if (WRITE_METHODS.has(method)) entry.written = true;
					if (READ_METHODS.has(method)) entry.read = true;
				}
			}

			// Идентификатори што се совпаѓаат со алијас-мапата
			const identRegex = /\b([A-Za-z_$][\w$]*)\b/g;
			for (const idm of args.matchAll(identRegex)) {
				const id = idm[1];
				if (aliasMap.has(id)) {
					const attr = aliasMap.get(id);
					const entry = ensureAttr(attr);
					if (entry) {
						if (WRITE_METHODS.has(method)) entry.written = true;
						if (READ_METHODS.has(method)) entry.read = true;
					}
				}
			}
		}
	}

	return { relPath, fileAttrs };
}

/**
 * Серијализира шема детерминистички со зачувување на човечки полиња и редослед на клучеви.
 * @param {string} compName
 * @param {Record<string, { direction: string|null, sources: string[] }>} newAttrs
 * @param {object|null} existingObj
 * @returns {string}
 */
function serializeSchema(compName, newAttrs, existingObj = null) {
	const result = {};
	result.$comment = GENERATOR_COMMENT;
	result.component = compName;
	result.generator = GENERATOR_NAME;
	result.attributes = {};

	const existingAttrs = (existingObj && typeof existingObj.attributes === 'object' && existingObj.attributes !== null)
		? existingObj.attributes
		: {};

	const allAttrNames = Array.from(new Set([...Object.keys(newAttrs), ...Object.keys(existingAttrs)])).sort();

	for (const attrName of allAttrNames) {
		const isScanned = Object.prototype.hasOwnProperty.call(newAttrs, attrName);
		const existingAttrObj = (typeof existingAttrs[attrName] === 'object' && existingAttrs[attrName] !== null)
			? existingAttrs[attrName]
			: {};

		const attrObj = {};
		if (isScanned) {
			const scanned = newAttrs[attrName];
			attrObj.direction = scanned.direction;
			attrObj.sources = scanned.sources;

			if (scanned.type) attrObj.type = scanned.type;
			else if (existingAttrObj.type) attrObj.type = existingAttrObj.type;

			if (scanned.values) attrObj.values = scanned.values;
			else if (existingAttrObj.values) attrObj.values = existingAttrObj.values;

			if (scanned.fallback !== undefined && scanned.fallback !== null) attrObj.fallback = scanned.fallback;
			else if (existingAttrObj.fallback !== undefined && existingAttrObj.fallback !== null) attrObj.fallback = existingAttrObj.fallback;

			if (scanned.min !== undefined && scanned.min !== null) attrObj.min = scanned.min;
			else if (existingAttrObj.min !== undefined && existingAttrObj.min !== null) attrObj.min = existingAttrObj.min;

			if (scanned.max !== undefined && scanned.max !== null) attrObj.max = scanned.max;
			else if (existingAttrObj.max !== undefined && existingAttrObj.max !== null) attrObj.max = existingAttrObj.max;

			if (scanned.description) attrObj.description = scanned.description;
			else if (existingAttrObj.description) attrObj.description = existingAttrObj.description;
		} else {
			// Застарен запис: човечките полиња остануваат, генераторските се ресетираат
			attrObj.direction = null;
			attrObj.sources = [];
		}

		// Зачувај ги сите други човечки клучеви во нивниот постоечки редослед
		for (const key of Object.keys(existingAttrObj)) {
			if (!OWNED_ATTR_KEYS.has(key)) {
				attrObj[key] = existingAttrObj[key];
			}
		}

		result.attributes[attrName] = attrObj;
	}

	// Зачувај ги сите други врвни човечки клучеви во нивниот постоечки редослед
	if (existingObj) {
		for (const key of Object.keys(existingObj)) {
			if (key !== '$comment' && key !== 'component' && key !== 'generator' && key !== 'attributes') {
				result[key] = existingObj[key];
			}
		}
	}

	return JSON.stringify(result, null, '\t') + '\n';
}

/**
 * Генерира VS Code / W3C HTML Custom Data формат (ashlar.html-data.json).
 * @param {Map<string, object>} globalAttrMetadata
 * @returns {string}
 */
export function generateHtmlCustomData(globalAttrMetadata) {
	const sortedNames = [...globalAttrMetadata.keys()].sort();
	const globalAttributes = [];

	for (const name of sortedNames) {
		const meta = globalAttrMetadata.get(name);
		let desc = '';
		if (meta.descriptions && meta.descriptions.size > 0) {
			const descs = [];
			for (const [, d] of meta.descriptions) {
				if (!descs.includes(d)) descs.push(d);
			}
			desc = descs.join(' ');
		}
		if (!desc) desc = `${name} attribute`;

		const entry = {
			name,
			description: desc
		};

		if (meta.type === 'marker') {
			entry.valueSet = 'v';
		} else if (meta.type === 'boolean') {
			entry.valueSet = 'b';
		} else if (meta.type === 'enum' && meta.values && meta.values.size > 0) {
			const sortedValues = [...meta.values].sort();
			entry.values = sortedValues.map((v) => ({ name: v }));
		}
		globalAttributes.push(entry);
	}

	const data = {
		version: 1.1,
		globalAttributes
	};

	return JSON.stringify(data, null, '\t') + '\n';
}

/**
 * Генерира JetBrains Web-Types формат (web-types.json) за PhpStorm/WebStorm.
 * @param {Map<string, object>} globalAttrMetadata
 * @param {string} version
 * @returns {string}
 */
export function generateWebTypes(globalAttrMetadata, version = '1.7.0') {
	const sortedNames = [...globalAttrMetadata.keys()].sort();
	const attributes = [];

	for (const name of sortedNames) {
		const meta = globalAttrMetadata.get(name);
		let desc = '';
		if (meta.descriptions && meta.descriptions.size > 0) {
			const descs = [];
			for (const [, d] of meta.descriptions) {
				if (!descs.includes(d)) descs.push(d);
			}
			desc = descs.join(' ');
		}
		if (!desc) desc = `${name} attribute`;

		const entry = {
			name,
			description: desc
		};

		switch (meta.type) {
			case 'marker':
			case 'boolean':
				entry.value = { type: 'boolean' };
				break;
			case 'integer':
			case 'float':
				entry.value = { type: 'number' };
				break;
			case 'enum':
				if (meta.values && meta.values.size > 0) {
					entry.value = {
						type: 'enum',
						items: [...meta.values].sort()
					};
				} else {
					entry.value = { type: 'string' };
				}
				break;
			case 'list':
				entry.value = { type: 'string[]' };
				break;
			case 'json':
				entry.value = { type: 'JSON' };
				break;
			case 'trigger':
			case 'string':
			default:
				entry.value = { type: 'string' };
				break;
		}

		attributes.push(entry);
	}

	const data = {
		$schema: 'https://json.schemastore.org/web-types',
		name: '@livenetworks/ashlar',
		version,
		framework: 'html',
		contributions: {
			html: {
				attributes
			}
		}
	};

	return JSON.stringify(data, null, '\t') + '\n';
}

/**
 * Генерира обединет MCP каталог на сите реални data-ashlar-* атрибути
 * (docs-mcp/schemas/ashlar-attributes-schema.json) од per-component шемите и CSS-only листата,
 * зачувувајќи ги рачно уредените element и role/read_by/consumed_by метаподатоци и отстранувајќи
 * непостоечки/фантом атрибути.
 */
export function generateMcpAttributesSchema(compEntries, unplacedCss, totalScanUniverse, existingMcpObj = null) {
	const existingComps = (existingMcpObj && typeof existingMcpObj.components === 'object' && existingMcpObj.components !== null)
		? existingMcpObj.components
		: {};

	const componentsMap = new Map();

	for (const { comp, rendered } of compEntries) {
		const compSchema = JSON.parse(rendered);
		const compAttrs = compSchema.attributes || {};
		const prevComp = existingComps[comp] || {};
		const prevAttrs = (prevComp && typeof prevComp.attributes === 'object' && prevComp.attributes !== null)
			? prevComp.attributes
			: {};

		const mergedAttrs = {};
		const attrNames = Object.keys(compAttrs).sort();

		for (const attrName of attrNames) {
			if (attrName === 'data-ashlar-debug' && comp !== 'core' && comp !== 'debug') continue;
			const srcMeta = compAttrs[attrName];
			if (!srcMeta || !Array.isArray(srcMeta.sources) || srcMeta.sources.length === 0) continue;
			if (!totalScanUniverse.has(attrName)) continue;

			const prevAttr = prevAttrs[attrName] || {};
			const hasJs = srcMeta.sources.some((s) => s.endsWith('.js'));
			const hasScss = srcMeta.sources.some((s) => s.endsWith('.scss'));
			const consumedBy = hasJs && hasScss ? 'both' : (hasScss ? 'css' : 'js');

			const outAttr = {
				type: srcMeta.type || prevAttr.type || 'string'
			};

			if (Array.isArray(srcMeta.values) && srcMeta.values.length > 0) {
				outAttr.enum = srcMeta.values;
			}
			if (srcMeta.fallback !== undefined && srcMeta.fallback !== null) {
				outAttr.fallback = srcMeta.fallback;
			}
			if (srcMeta.min !== undefined && srcMeta.min !== null) {
				outAttr.min = srcMeta.min;
			}
			if (srcMeta.max !== undefined && srcMeta.max !== null) {
				outAttr.max = srcMeta.max;
			}
			if (srcMeta.direction) {
				outAttr.direction = srcMeta.direction;
			}

			outAttr.read_by = (hasJs && prevAttr.read_by === `${comp} (SCSS)`)
				? comp
				: (prevAttr.read_by || (hasJs ? comp : `${comp} (SCSS)`));
			outAttr.consumed_by = consumedBy;
			outAttr.role = prevAttr.role || (srcMeta.direction === 'runtime' ? 'state' : (outAttr.type === 'marker' ? 'marker' : 'input'));
			outAttr.description = srcMeta.description || prevAttr.description || `${attrName} attribute`;

			mergedAttrs[attrName] = outAttr;
		}

		// Зачувај валидни cross-component атрибути рачно додадени за контекст (на пр. data-ashlar-persist),
		// но отстрани фантом атрибути што не постојат во кодот.
		for (const prevName of Object.keys(prevAttrs).sort()) {
			if (Object.prototype.hasOwnProperty.call(mergedAttrs, prevName)) continue;
			if (!totalScanUniverse.has(prevName)) continue;
			if (prevName === 'data-ashlar-debug' && comp !== 'core' && comp !== 'debug') continue;
			mergedAttrs[prevName] = prevAttrs[prevName];
		}

		const sortedMergedAttrs = {};
		for (const k of Object.keys(mergedAttrs).sort()) {
			sortedMergedAttrs[k] = mergedAttrs[k];
		}

		const element = prevComp.element || {
			recommended_tag: 'any',
			tag_enforced: false
		};

		componentsMap.set(comp, {
			element,
			attributes: sortedMergedAttrs
		});
	}

	// Pure-CSS компонента (autoresize) нема папка во components/
	if (existingComps.autoresize && totalScanUniverse.has('data-ashlar-autoresize')) {
		componentsMap.set('autoresize', existingComps.autoresize);
	}

	// CSS-only визуелни/тематски атрибути од theme/
	if (Array.isArray(unplacedCss) && unplacedCss.length > 0) {
		const prevTheme = existingComps.theme || {};
		const prevThemeAttrs = prevTheme.attributes || {};
		const existingTheme = componentsMap.get('theme');
		const mergedThemeAttrs = existingTheme ? { ...existingTheme.attributes } : {};
		for (const u of unplacedCss) {
			const prevAttr = prevThemeAttrs[u.attr] || {};
			mergedThemeAttrs[u.attr] = {
				type: prevAttr.type || 'string',
				...(Array.isArray(prevAttr.enum) ? { enum: prevAttr.enum } : {}),
				read_by: prevAttr.read_by || 'theme (SCSS)',
				consumed_by: 'css',
				role: prevAttr.role || 'input',
				description: prevAttr.description || `Visual / CSS styling attribute (${u.sources.join(', ')})`
			};
		}
		const sortedThemeAttrs = {};
		for (const k of Object.keys(mergedThemeAttrs).sort()) {
			sortedThemeAttrs[k] = mergedThemeAttrs[k];
		}
		componentsMap.set('theme', {
			element: {
				recommended_tag: 'html, script, section, div, table',
				tag_enforced: false,
				note: 'Root and scoped theming attributes (polarity, palette, skin, density), early pre-paint theme initialization config, and CSS-only visual hooks.'
			},
			attributes: sortedThemeAttrs
		});
	}

	const sortedComponents = {};
	for (const compName of [...componentsMap.keys()].sort()) {
		sortedComponents[compName] = componentsMap.get(compName);
	}

	const result = {
		$schema: 'http://json-schema.org/draft-07/schema#',
		title: 'Ashlar Declarative Attributes Schema Catalog',
		description: 'Machine-readable JSON schema catalog of all real data-ashlar-* attributes across Ashlar components for AI models. Synchronized by scripts/sync-schemas.mjs.',
		generator: GENERATOR_NAME,
		components: sortedComponents
	};

	return JSON.stringify(result, null, '\t') + '\n';
}

/**
 * Резолвирај корени од CLI аргументите.
 * @param {string[]} argv
 * @returns {string}
 */
function resolveRoot(argv) {
	const explicit = argv
		.filter((a) => a.startsWith('--root='))
		.map((a) => a.slice('--root='.length).trim())
		.filter(Boolean);
	if (explicit.length) return path.resolve(explicit[0]);
	return DEFAULT_REPO_ROOT;
}

function main() {
	const argv = process.argv.slice(2);
	const checkOnly = argv.includes('--check');
	const root = resolveRoot(argv);
	const compDir = path.join(root, 'components');
	const themeDir = path.join(root, 'theme');

	if (!fs.existsSync(compDir)) {
		console.error(`sync-schemas: не постои components/ папка во root: ${root}`);
		process.exit(1);
	}

	const compDirs = fs.readdirSync(compDir).filter((f) => {
		const p = path.join(compDir, f);
		return fs.statSync(p).isDirectory() && f !== 'assets';
	}).sort();

	// Sub-components live one level down: components/<parent>/<sub>/src/<parent>-<sub>.js is the component "<parent>-<sub>".
	const nestedUnits = [];
	for (const parent of compDirs) {
		const parentPath = path.join(compDir, parent);
		for (const entry of fs.readdirSync(parentPath, { withFileTypes: true })) {
			if (!entry.isDirectory() || entry.name === 'src') continue;
			const name = `${parent}-${entry.name}`;
			if (fs.existsSync(path.join(parentPath, entry.name, 'src', `${name}.js`))) {
				nestedUnits.push({ comp: name, compPath: path.join(parentPath, entry.name) });
			}
		}
	}
	nestedUnits.sort((a, b) => a.comp.localeCompare(b.comp));
	const units = [
		...compDirs.map((comp) => ({ comp, compPath: path.join(compDir, comp) })),
		...nestedUnits
	];

	const constructedTokens = new Set();
	let totalBundlesSkipped = 0;
	const allComponentAttrs = new Set();
	const globalAttrMetadata = new Map();
	const staleAttributesReport = [];
	const pendingWrites = [];

	// Скенирај го коренскиот theme/ за несместливи атрибути
	const rootThemeFiles = fs.existsSync(themeDir) ? walk(themeDir, ['.scss']) : [];
	const rootThemeAttrs = new Map();

	for (const file of rootThemeFiles) {
		const rel = path.relative(root, file).replace(/\\/g, '/');
		const cleaned = stripComments(fs.readFileSync(file, 'utf8'));
		for (const m of cleaned.matchAll(ATTR_RE)) {
			const attr = m[0];
			if (attr.endsWith('-')) {
				constructedTokens.add(attr);
				continue;
			}
			if (!rootThemeAttrs.has(attr)) rootThemeAttrs.set(attr, new Set());
			rootThemeAttrs.get(attr).add(rel);
		}
	}

	for (const { comp, compPath } of units) {
		const srcPath = path.join(compPath, 'src');
		const hasSrc = fs.existsSync(srcPath) && fs.statSync(srcPath).isDirectory();

		let filesToScan = [];
		let skippedBundles = 0;

		if (hasSrc) {
			const jsFiles = walk(srcPath, ['.js']).filter((f) => !path.basename(f).startsWith('generated-'));
			const nestedPaths = nestedUnits.map((n) => n.compPath).filter((p) => p.startsWith(compPath + path.sep));
			const scssFiles = walk(compPath, ['.scss']).filter((f) => !nestedPaths.some((p) => f.startsWith(p + path.sep)));
			filesToScan = [...jsFiles, ...scssFiles];

			const topJs = fs.readdirSync(compPath).filter((f) =>
				f.endsWith('.js') && fs.statSync(path.join(compPath, f)).isFile()
			);
			skippedBundles = topJs.length;
		} else {
			// core или компонента без src/
			filesToScan = walk(compPath, ['.js', '.scss']).filter((f) => !path.basename(f).startsWith('generated-'));
		}

		totalBundlesSkipped += skippedBundles;

		const compAttrs = new Map(); // attrName -> { read: bool, written: bool, sources: Set<string> }
		const compAttrMetadata = {};

		for (const file of filesToScan) {
			const { relPath, fileAttrs } = analyzeFile(file, compPath, constructedTokens);
			if (file.endsWith('.js')) {
				const cleaned = stripComments(fs.readFileSync(file, 'utf8'));
				const tableMeta = extractAttributeTables(cleaned);
				Object.assign(compAttrMetadata, tableMeta);
			}
			for (const [attr, { read, written }] of fileAttrs.entries()) {
				if (!compAttrs.has(attr)) {
					compAttrs.set(attr, { read: false, written: false, sources: new Set() });
				}
				const entry = compAttrs.get(attr);
				if (read) entry.read = true;
				if (written) entry.written = true;
				entry.sources.add(relPath);
				allComponentAttrs.add(attr);
			}
		}

		if (comp === 'theme') {
			for (const [attrName, entry] of compAttrs.entries()) {
				if (rootThemeAttrs.has(attrName)) {
					for (const scssRel of rootThemeAttrs.get(attrName)) {
						const relToComp = path.relative(compPath, path.join(root, scssRel)).replace(/\\/g, '/');
						entry.sources.add(relToComp);
					}
				}
			}
		}

		// Прочитај постоечки фајл ако има (пред globalAttrMetadata за да се пропагираат зачуваните метаподатоци)
		const schemaPath = path.join(compPath, `${comp}.schema.json`);
		let existingObj = null;
		let previousContent = null;
		if (fs.existsSync(schemaPath)) {
			try {
				const raw = fs.readFileSync(schemaPath, 'utf8');
				previousContent = raw.replace(/\r\n/g, '\n');
				existingObj = JSON.parse(raw);
			} catch {
				existingObj = null;
			}
		}
		const existingAttrs = (existingObj && typeof existingObj.attributes === 'object' && existingObj.attributes !== null)
			? existingObj.attributes
			: {};

		// Изгради атрибути за шемата
		const scannedAttrs = {};
		const sortedAttrNames = [...compAttrs.keys()].sort();
		for (const name of sortedAttrNames) {
			const { read, written, sources } = compAttrs.get(name);
			let direction = null;
			if (read && written) direction = 'both';
			else if (read && !written) direction = 'author';
			else if (!read && written) direction = 'runtime';

			const meta = compAttrMetadata[name] || {};
			const existingAttr = (typeof existingAttrs[name] === 'object' && existingAttrs[name] !== null)
				? existingAttrs[name]
				: {};
			const effType = meta.type || existingAttr.type || null;
			const effValues = meta.values || (Array.isArray(existingAttr.values) && existingAttr.values.length ? existingAttr.values : null);
			const effFallback = meta.fallback !== undefined ? meta.fallback : (existingAttr.fallback !== undefined ? existingAttr.fallback : null);
			const effMin = meta.min !== undefined ? meta.min : (existingAttr.min !== undefined ? existingAttr.min : null);
			const effMax = meta.max !== undefined ? meta.max : (existingAttr.max !== undefined ? existingAttr.max : null);
			const effDesc = meta.description || existingAttr.description || null;

			scannedAttrs[name] = {
				direction,
				sources: [...sources].sort(),
				type: meta.type || null,
				values: meta.values || null,
				fallback: meta.fallback !== undefined ? meta.fallback : null,
				min: meta.min !== undefined ? meta.min : null,
				max: meta.max !== undefined ? meta.max : null,
				description: meta.description || null
			};

			if (!globalAttrMetadata.has(name)) {
				globalAttrMetadata.set(name, {
					type: effType,
					values: new Set(effValues || []),
					fallback: effFallback,
					min: effMin,
					max: effMax,
					descriptions: new Map(),
					components: new Set()
				});
			}
			const g = globalAttrMetadata.get(name);
			g.components.add(comp);
			if (effDesc) {
				g.descriptions.set(comp, effDesc);
			}
			if (effValues) {
				for (const v of effValues) g.values.add(v);
			}
			if (effType) {
				if (!g.type) {
					g.type = effType;
				} else if (g.type !== effType) {
					// Type reconciliation: widen to string if incompatible
					if ((g.type === 'marker' && effType === 'string') || (g.type === 'string' && effType === 'marker')) {
						g.type = 'string';
					} else {
						console.warn(`sync-schemas: reconciliation on ${name}: [${[...g.components].join(',')}] has type '${g.type}' vs [${comp}] has type '${effType}'. Widening to 'string'.`);
						g.type = 'string';
					}
				}
			}
			if (effFallback !== undefined && effFallback !== null && g.fallback === null) {
				g.fallback = effFallback;
			}
			if (effMin !== undefined && effMin !== null) {
				g.min = g.min !== null ? Math.min(g.min, effMin) : effMin;
			}
			if (effMax !== undefined && effMax !== null) {
				g.max = g.max !== null ? Math.max(g.max, effMax) : effMax;
			}
		}

		// Провери за застарени атрибути
		if (existingObj && existingObj.attributes) {
			for (const oldAttr of Object.keys(existingObj.attributes)) {
				if (!Object.prototype.hasOwnProperty.call(scannedAttrs, oldAttr)) {
					staleAttributesReport.push({ comp, attr: oldAttr });
				}
			}
		}

		const rendered = serializeSchema(comp, scannedAttrs, existingObj);
		const changed = previousContent !== rendered;

		pendingWrites.push({
			comp,
			schemaPath,
			rendered,
			changed
		});
	}

	const unplaced = [];
	for (const [attr, sources] of rootThemeAttrs.entries()) {
		if (!allComponentAttrs.has(attr)) {
			unplaced.push({ attr, sources: [...sources].sort() });
		}
	}
	unplaced.sort((a, b) => a.attr.localeCompare(b.attr));

	// Вградена гаранција: union(компоненти) ∪ несместливи == целото скен-множество
	const totalScanUniverse = new Set([...allComponentAttrs, ...rootThemeAttrs.keys()]);
	const combinedUnion = new Set([...allComponentAttrs, ...unplaced.map((u) => u.attr)]);

	let guaranteeValid = totalScanUniverse.size === combinedUnion.size;
	if (guaranteeValid) {
		for (const a of totalScanUniverse) {
			if (!combinedUnion.has(a)) {
				guaranteeValid = false;
				break;
			}
		}
	}

	if (!guaranteeValid) {
		console.error('sync-schemas: ГРЕШКА — вградената гаранција за покриеност не важи!');
		console.error(`  универзум: ${totalScanUniverse.size}, унија: ${combinedUnion.size}`);
		process.exit(1);
	}

	// Додади ги несместливите CSS атрибути во globalAttrMetadata ако ги нема
	for (const u of unplaced) {
		if (!globalAttrMetadata.has(u.attr)) {
			const descs = new Map();
			descs.set('theme', `Visual / CSS styling attribute (${u.sources.join(', ')})`);
			globalAttrMetadata.set(u.attr, {
				type: 'marker',
				values: new Set(),
				fallback: null,
				min: null,
				max: null,
				descriptions: descs,
				components: new Set(['theme'])
			});
		}
	}

	// Генерирање на речник за debug (generated-attributes.js)
	const sortedUniverse = [...totalScanUniverse].sort();
	const manifestContent = `// This file is generated by scripts/sync-schemas.mjs. Do not edit manually.\nexport const VALID_ATTRIBUTES = new Set([\n${sortedUniverse.map((a) => `\t'${a}'`).join(',\n')}\n]);\n`;
	const manifestPath = path.resolve(root, 'components/debug/src/generated-attributes.js');
	let manifestChanged = false;
	if (!fs.existsSync(manifestPath) || fs.readFileSync(manifestPath, 'utf8') !== manifestContent) {
		manifestChanged = true;
	}

	// Генерирање на HTML Custom Data (ashlar.html-data.json)
	const htmlDataContent = generateHtmlCustomData(globalAttrMetadata);
	const htmlDataPath = path.resolve(root, 'ashlar.html-data.json');
	let htmlDataChanged = false;
	if (!fs.existsSync(htmlDataPath) || fs.readFileSync(htmlDataPath, 'utf8') !== htmlDataContent) {
		htmlDataChanged = true;
	}

	// Генерирање на JetBrains Web-Types (web-types.json)
	let pkgVersion = '1.7.0';
	try {
		const pkgJson = JSON.parse(fs.readFileSync(path.resolve(root, 'package.json'), 'utf8'));
		if (pkgJson.version) pkgVersion = pkgJson.version;
	} catch (_) {}

	const webTypesContent = generateWebTypes(globalAttrMetadata, pkgVersion);
	const webTypesPath = path.resolve(root, 'web-types.json');
	let webTypesChanged = false;
	if (!fs.existsSync(webTypesPath) || fs.readFileSync(webTypesPath, 'utf8') !== webTypesContent) {
		webTypesChanged = true;
	}

	// Генерирање/синхронизација на MCP каталогот (docs-mcp/schemas/ashlar-attributes-schema.json)
	const mcpSchemaPath = path.resolve(root, 'docs-mcp/schemas/ashlar-attributes-schema.json');
	let existingMcpObj = null;
	let previousMcpContent = null;
	if (fs.existsSync(mcpSchemaPath)) {
		try {
			const rawMcp = fs.readFileSync(mcpSchemaPath, 'utf8');
			previousMcpContent = rawMcp.replace(/\r\n/g, '\n');
			existingMcpObj = JSON.parse(rawMcp);
		} catch {
			existingMcpObj = null;
		}
	}
	const mcpSchemaContent = generateMcpAttributesSchema(pendingWrites, unplaced, totalScanUniverse, existingMcpObj);
	const mcpSchemaChanged = previousMcpContent !== mcpSchemaContent;

	// Печати извештај
	const changedFiles = pendingWrites.filter((p) => p.changed);
	const knownCssOnly = unplaced.filter((u) => KNOWN_CSS_ONLY_ATTRS.has(u.attr));
	const unknownCssOnly = unplaced.filter((u) => !KNOWN_CSS_ONLY_ATTRS.has(u.attr));
	console.log(`sync-schemas: root: ${root}`);
	console.log(`  обработени папки: ${units.length}`);
	console.log(`  прескокнати папки: 0`);
	console.log(`  прескокнати compiled bundles: ${totalBundlesSkipped}`);
	console.log(`  атрибути во компонентите: ${allComponentAttrs.size}`);
	console.log(`  CSS-only визуелни атрибути (намерни): ${knownCssOnly.length}`);
	console.log(`  несместливи CSS атрибути (потребна проверка): ${unknownCssOnly.length}`);

	if (knownCssOnly.length) {
		console.log('\n  CSS-only визуелни атрибути (намерни):');
		for (const u of knownCssOnly) {
			console.log(`    - ${u.attr} (${u.sources.join(', ')})`);
		}
	}

	if (unknownCssOnly.length) {
		console.log('\n  Несместливи атрибути (потребна проверка):');
		for (const u of unknownCssOnly) {
			console.log(`    - ${u.attr} (${u.sources.join(', ')})`);
		}
	}

	if (constructedTokens.size) {
		console.log(`\n  Конструирани токени (отфрлени): ${[...constructedTokens].join(', ')}`);
	}

	if (staleAttributesReport.length) {
		console.log(`\n  ⚠ Застарени атрибути (${staleAttributesReport.length}):`);
		for (const { comp, attr } of staleAttributesReport) {
			console.log(`    - [${comp}] ${attr}`);
		}
	}

	const hasAnyChanges = changedFiles.length > 0 || manifestChanged || htmlDataChanged || webTypesChanged || mcpSchemaChanged;

	if (checkOnly) {
		if (staleAttributesReport.length) {
			console.error(`\nsync-schemas --check: ${staleAttributesReport.length} застарени атрибути — шемата тврди атрибут што кодот веќе го нема:`);
			for (const { comp, attr } of staleAttributesReport) {
				console.error(`  - [${comp}] ${attr}`);
			}
			console.error('\nСекој бара одлука: врати го во кодот, или избриши го клучот од components/<comp>/<comp>.schema.json.');
			process.exit(1);
		}

		if (hasAnyChanges) {
			console.error(`\nsync-schemas --check: бара ажурирање:`);
			for (const f of changedFiles) {
				console.error(`  - ${path.relative(root, f.schemaPath)}`);
			}
			if (manifestChanged) {
				console.error(`  - ${path.relative(root, manifestPath)}`);
			}
			if (htmlDataChanged) {
				console.error(`  - ${path.relative(root, htmlDataPath)}`);
			}
			if (webTypesChanged) {
				console.error(`  - ${path.relative(root, webTypesPath)}`);
			}
			if (mcpSchemaChanged) {
				console.error(`  - ${path.relative(root, mcpSchemaPath)}`);
			}
			console.error('\nПушти `npm run sync:schemas` за да ги ажурираш.');
			process.exit(1);
		}
		console.log('\nsync-schemas --check: свеж ✓ (сите шеми, IDE метаподатоци и речникот се ажурирани)');
		return;
	}

	if (!hasAnyChanges) {
		console.log('\nsync-schemas: без промени ✓ (сите шеми се синхронизирани)');
		return;
	}

	for (const item of changedFiles) {
		fs.writeFileSync(item.schemaPath, item.rendered, 'utf8');
	}

	if (manifestChanged) {
		fs.writeFileSync(manifestPath, manifestContent, 'utf8');
		console.log(`  ✓ Генериран ${path.relative(root, manifestPath)}`);
	}
	if (htmlDataChanged) {
		fs.writeFileSync(htmlDataPath, htmlDataContent, 'utf8');
		console.log(`  ✓ Генериран ${path.relative(root, htmlDataPath)}`);
	}
	if (webTypesChanged) {
		fs.writeFileSync(webTypesPath, webTypesContent, 'utf8');
		console.log(`  ✓ Генериран ${path.relative(root, webTypesPath)}`);
	}
	if (mcpSchemaChanged) {
		fs.mkdirSync(path.dirname(mcpSchemaPath), { recursive: true });
		fs.writeFileSync(mcpSchemaPath, mcpSchemaContent, 'utf8');
		console.log(`  ✓ Генериран ${path.relative(root, mcpSchemaPath)}`);
	}

	const totalWrites = changedFiles.length +
		(manifestChanged ? 1 : 0) +
		(htmlDataChanged ? 1 : 0) +
		(webTypesChanged ? 1 : 0) +
		(mcpSchemaChanged ? 1 : 0);

	console.log(`\nsync-schemas: запишани ${totalWrites} фајлови.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
	main();
}
