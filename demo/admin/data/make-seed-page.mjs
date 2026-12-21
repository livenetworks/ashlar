// Refreshes the injected JSON seed of demo/admin/src/pages/table-seed.html from documents.json.
// Run: node demo/admin/data/make-seed-page.mjs (after node demo/admin/data/generate.mjs)
// Only the embedded data changes. The page and all presentation belong to the author.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseFragment } from 'parse5';
import { parseSeedRecords } from '../../../components/data-store/src/data-store-model.js';

const outPath = fileURLToPath(new URL('../src/pages/table-seed.html', import.meta.url));
const page = readFileSync(outPath, 'utf8');
const { storeId, sizeUnits, statusBadges, defaultBadge } = JSON.parse(
	readFileSync(new URL('./seed-format.json', import.meta.url), 'utf8')
);

function* descendants(root) {
	for (const child of root.childNodes) {
		if (!child.tagName) continue;
		yield child;
		yield* descendants(child);
	}
}

const attr = (element, name) => element?.attrs.find(a => a.name === name)?.value;

// The marker identifies a store. Its id identifies this demo's instance.
const fragment = parseFragment(page, { sourceCodeLocationInfo: true });
const stores = [...descendants(fragment)].filter(el =>
	attr(el, 'data-ashlar-data-store') !== undefined && attr(el, 'id') === storeId
);
const [store] = stores;
const externalSeed = attr(store, 'data-ashlar-data-store-seed');
if (stores.length !== 1 || externalSeed) {
	console.error({ outPath, storeId, stores: stores.length, externalSeed });
	process.exit(1);
}

// Follow data-store's lookup order within this host. Only accept a fallback containing JSON records.
const scripts = [...descendants(store)].filter(el => el.tagName === 'script');
const typed = scripts.find(el => attr(el, 'type')?.toLowerCase() === 'application/json');
const seed = typed ?? scripts[0];
const location = seed?.sourceCodeLocation;
if (!location?.endTag || attr(seed, 'src') !== undefined) {
	console.error({ outPath, storeId, inlineSeed: false });
	process.exit(1);
}

const start = location.startTag.endOffset;
const body = page.slice(start, location.endTag.startOffset);
const payload = body.trim();
if (!typed && parseSeedRecords(payload) === null) {
	console.error({ outPath, storeId, seedRecords: false });
	process.exit(1);
}

const raw = JSON.parse(readFileSync(new URL('./documents.json', import.meta.url), 'utf8'));
const badges = new Map(Object.entries(statusBadges));
const records = raw.data.map(r => ({
	id: r.id,
	title: r.title,
	department: r.department,
	status: r.status,
	status_badge: badges.get(r.status) ?? defaultBadge,
	priority: r.priority,
	owner: r.owner,
	file_size: r.file_size,
	file_size_display: r.file_size >= 1048576
		? `${(r.file_size / 1048576).toFixed(1)} ${sizeUnits.megabyte}`
		: `${(r.file_size / 1024).toFixed(1)} ${sizeUnits.kilobyte}`,
	updated_at: r.updated_at,
	updated_display: new Date(r.updated_at * 1000).toISOString().slice(0, 10)
}));

// Keep script data inert and preserve the original document, including its line endings.
const jsonSeed = JSON.stringify(records).replace(/</g, '\\u003c');
const offset = start + body.indexOf(payload);
if (jsonSeed !== payload) {
	writeFileSync(outPath, page.slice(0, offset) + jsonSeed + page.slice(offset + payload.length), 'utf8');
}
console.log({ outPath, records: records.length });
