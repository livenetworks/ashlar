export const DEFAULT_THEME_AXES = [
	{ axis: 'mode', attr: 'data-ashlar-mode', valid: ['light', 'dark'] },
	{ axis: 'skin', attr: 'data-ashlar-skin', valid: ['glass', 'outline', 'hairline', 'enterprise-edge'] },
	{ axis: 'theme', attr: 'data-ashlar-theme', valid: ['ocean', 'sunset', 'midnight', 'glass', 'aurora', 'violet', 'cyber', 'navy'] },
	{ axis: 'density', attr: 'data-ashlar-density', valid: ['compact', 'comfortable', 'spacious'] }
];

export function isSafeThemeAttr(attr) {
	return typeof attr === 'string' && /^data-[a-z0-9-]+$/i.test(attr.trim());
}

export function normalizePrefix(prefix) {
	if (typeof prefix !== 'string') return 'ashlar';
	const cleaned = prefix.trim().replace(/-+$/, '');
	return cleaned || 'ashlar';
}

function buildDefaultEntries(cleanPrefix) {
	return DEFAULT_THEME_AXES.map((item) => ({
		key: cleanPrefix + '-' + item.axis,
		attr: item.attr,
		valid: item.valid.slice()
	}));
}

function normalizeArray(arr) {
	const out = [];
	for (let i = 0; i < arr.length; i++) {
		const entry = arr[i];
		if (!entry || typeof entry !== 'object') continue;
		const key = typeof entry.key === 'string' ? entry.key.trim() : '';
		if (!key) continue;
		const attr = typeof entry.attr === 'string' ? entry.attr.trim() : '';
		if (!isSafeThemeAttr(attr)) continue;
		if (!Array.isArray(entry.valid)) continue;
		const valid = entry.valid.filter((v) => typeof v === 'string' && v.length > 0);
		if (valid.length === 0) continue;
		out.push({ key, attr, valid });
	}
	return out;
}

export function normalizeThemeConfig(rawConfig, prefix) {
	const cleanPrefix = normalizePrefix(prefix);
	if (typeof rawConfig === 'string' && rawConfig.trim() !== '') {
		try {
			const parsed = JSON.parse(rawConfig);
			if (Array.isArray(parsed)) return normalizeArray(parsed);
		} catch (e) { /* fall back */ }
		return buildDefaultEntries(cleanPrefix);
	}
	if (Array.isArray(rawConfig)) {
		return normalizeArray(rawConfig);
	}
	return buildDefaultEntries(cleanPrefix);
}

export function isValidThemeValue(entry, value) {
	return Boolean(entry && typeof value === 'string' && value.length > 0 && Array.isArray(entry.valid) && entry.valid.indexOf(value) !== -1);
}

export function resolveStoredAttributes(entries, readStorage) {
	if (!Array.isArray(entries) || typeof readStorage !== 'function') return [];
	const applied = [];
	for (let i = 0; i < entries.length; i++) {
		const entry = entries[i];
		if (!entry || typeof entry.key !== 'string' || !isSafeThemeAttr(entry.attr)) continue;
		let stored;
		try {
			stored = readStorage(entry.key);
		} catch (e) {
			continue;
		}
		if (isValidThemeValue(entry, stored)) {
			applied.push({ key: entry.key, attr: entry.attr, value: stored });
		}
	}
	return applied;
}
