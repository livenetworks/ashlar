#!/usr/bin/env node
// Which human-guide component pages (docs-guide/components/) need writing or updating?
//   node scripts/docs/status.mjs                 report (new / stale / orphan / ok)
//   node scripts/docs/status.mjs --json          machine-readable
//   node scripts/docs/status.mjs --stamp a b     record "page is current as of HEAD" for components a, b
//   node scripts/docs/status.mjs --stamp-all     stamp every component that has a page
// State lives in docs-guide/_state.json ({ components: { name: { sha } } }); `_` files are not published.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, gitText } from './lib.mjs';

const STATE = path.join(ROOT, 'docs-guide', '_state.json');
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { components: {} };
const list = (dir) => (fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)) : []);

// The component set is the MCP corpus (docs-mcp/components/*.md): it is the contract list.
const components = list('docs-mcp/components').filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => f.slice(0, -3)).sort();
const pages = new Set(list('docs-guide/components').filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => f.slice(0, -3)));
const head = gitText(['rev-parse', 'HEAD']);

// Everything a page is derived from.
const sources = (n) => [`components/${n}`, `docs-mcp/components/${n}.md`, ...list('docs-mcp/schemas').filter((f) => f.startsWith(n + '.')).map((f) => `docs-mcp/schemas/${f}`)]
	.filter((p) => fs.existsSync(path.join(ROOT, p)));

function changed(n, sha) {
	const paths = sources(n);
	if (!paths.length) return [];
	const committed = gitText(['diff', '--name-only', sha, 'HEAD', '--', ...paths]);
	const dirty = gitText(['status', '--porcelain', '--', ...paths]).split('\n').filter(Boolean).map((l) => l.slice(3));
	return [...new Set([...committed.split('\n').filter(Boolean), ...dirty])];
}

const args = process.argv.slice(2);
if (args[0] === '--stamp' || args[0] === '--stamp-all') {
	const names = args[0] === '--stamp-all' ? components.filter((n) => pages.has(n)) : args.slice(1);
	for (const n of names) {
		if (!pages.has(n)) { console.error(`no page for "${n}"`); process.exitCode = 1; continue; }
		const dirty = gitText(['status', '--porcelain', '--', ...sources(n)]);
		if (dirty) console.warn(`! ${n}: uncommitted source changes — stamping HEAD ${head.slice(0, 7)} anyway`);
		state.components[n] = { sha: head };
	}
	fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
	console.log(`stamped ${names.length} component(s) at ${head.slice(0, 7)}`);
	process.exit();
}

const report = { new: [], stale: [], orphan: [], ok: [] };
for (const n of components) {
	if (!pages.has(n)) { report.new.push({ name: n, sources: sources(n) }); continue; }
	const sha = state.components[n]?.sha;
	if (!sha) { report.stale.push({ name: n, reason: 'never stamped', files: sources(n) }); continue; }
	const files = changed(n, sha);
	if (files.length) report.stale.push({ name: n, reason: `changed since ${sha.slice(0, 7)}`, files });
	else report.ok.push(n);
}
for (const p of pages) if (!components.includes(p)) report.orphan.push(p);

if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
	console.log(`NEW (${report.new.length}) — write from scratch:\n  ${report.new.map((x) => x.name).join(', ') || '-'}`);
	console.log(`STALE (${report.stale.length}) — update only what changed:`);
	for (const s of report.stale) console.log(`  ${s.name}  [${s.reason}]\n    ${s.files.join('\n    ')}`);
	console.log(`ORPHAN (${report.orphan.length}) — page without a component: ${report.orphan.join(', ') || '-'}`);
	console.log(`OK (${report.ok.length})`);
}
