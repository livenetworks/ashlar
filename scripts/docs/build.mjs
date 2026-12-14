#!/usr/bin/env node
// Versioned docs build: node scripts/docs/build.mjs [--working]   (--working: only the working copy, as /next/)
import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass-embedded';
import { CACHE, OUT, ROOT, esc, pageUrl, titleOf, write } from './lib.mjs';
import { resolveVersions } from './resolve-versions.mjs';
import { collect } from './collect.mjs';
import { renderPage, groupDocs } from './render.mjs';
import { emitMcp } from './emit-mcp.mjs';

const working = process.argv.includes('--working');
let versions = resolveVersions({ working });
if (working) versions = versions.filter((v) => v.working); // fast local loop: just /next/
else if (!versions.some((v) => v.kind === 'release')) console.warn('! no v3.* tags yet — only /next/ is built');
if (!versions.length) throw new Error('No versions to build');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(CACHE, { recursive: true });

// 1. collect every version first (menu needs to know which pages exist where)
const data = new Map();
const pagesByVersion = new Map();
for (const v of versions) {
	const { mcp, guide } = collect(v);
	const docs = guide.map((d) => ({ ...d, title: titleOf(d.meta, d.body, d.rel) }));
	const mcpDocs = mcp.map((d) => ({ ...d, title: d.rel.endsWith('.md') ? titleOf(d.meta, d.body, d.rel) : path.basename(d.rel) }));
	data.set(v.id, { docs, mcpDocs });
	pagesByVersion.set(v.id, new Set(['index', ...docs.map((d) => d.rel)]));
	console.log(`collected ${v.id} (${v.ref}) — ${docs.length} docs`);
}

// 2. shared stylesheet (docs.scss + Ashlar theme)
write(path.join(OUT, 'assets/docs.css'), sass.compile(path.join(ROOT, 'docs-site/docs.scss'), { loadPaths: [path.join(ROOT, 'theme')], style: 'compressed' }).css);

for (const [src, dest] of [['dist/ashlar.iife.js', 'assets/ashlar.iife.js'], ['favicon.svg', 'assets/favicon.svg']]) {
	if (fs.existsSync(path.join(ROOT, src))) write(path.join(OUT, dest), fs.readFileSync(path.join(ROOT, src)));
	else console.warn(`! ${src} missing (run npm run build:dist) — skipped`);
}

// 3. render each version
const releases = versions.filter((v) => v.kind === 'release');
for (const v of versions) {
	const { docs, mcpDocs } = data.get(v.id);
	const included = new Set(docs.map((d) => d.rel));
	const dir = path.join(OUT, v.id);
	const ctx = { version: v, versions, docs, included, pagesByVersion };

	for (const d of docs) {
		write(path.join(dir, d.rel), d.raw); // raw source ("View source")
		write(path.join(dir, pageUrl(d.rel), 'index.html'), renderPage({ ...ctx, doc: d, rel: d.rel }));
	}
	const groups = groupDocs(docs).map((g) => `<h2>${esc(g.label)}</h2><ul>${g.items.map((d) => `<li><a href="/${v.id}/${pageUrl(d.rel)}">${esc(d.title)}</a>${d.meta.summary ? ` — ${esc(d.meta.summary)}` : ''}</li>`).join('')}</ul>`).join('');
	write(path.join(dir, 'index.html'), renderPage({ ...ctx, doc: {}, rel: 'index', html: `<h1>Ashlar ${esc(v.id)}</h1>${groups || '<p>No guide pages in this version yet.</p>'}`, title: `Ashlar ${v.id}` }));

	const idx = releases.findIndex((r) => r.id === v.id);
	const prev = v.kind === 'next' ? releases[0] : releases[idx + 1];
	emitMcp({ outDir: dir, version: v, docs, mcpDocs, prev });
}

// 4. root files
const latest = versions.find((v) => v.latest) || versions[0];
write(path.join(OUT, 'versions.json'), JSON.stringify(versions.map(({ id, ref, sha, latest, kind }) => ({ id, ref, sha, kind, latest: !!latest })), null, 1));
write(path.join(OUT, 'index.html'), `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/${latest.id}/"><link rel="canonical" href="/${latest.id}/"><a href="/${latest.id}/">Ashlar ${latest.id}</a>`);
write(path.join(OUT, '404.html'), `<!doctype html><meta charset="utf-8"><title>Not found</title><link rel="stylesheet" href="/assets/docs.css"><main class="prose"><h1>Page not found</h1><p><a href="/${latest.id}/">Go to the documentation</a></p></main>`);
write(path.join(OUT, '_redirects'), `/latest /${latest.id}/ 302\n/latest/* /${latest.id}/:splat 302\n`);
const noindex = versions.filter((v) => !v.latest).map((v) => `/${v.id}/*\n  X-Robots-Tag: noindex`).join('\n');
write(path.join(OUT, '_headers'), `/assets/*\n  Cache-Control: public, max-age=3600\n/versions.json\n  Cache-Control: public, max-age=300\n/*/corpus.json\n  Access-Control-Allow-Origin: *\n/versions.json\n  Access-Control-Allow-Origin: *\n${noindex}\n`);
console.log(`built ${versions.length} version(s) → dist-docs/`);
