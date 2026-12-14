// Machine-readable outputs per version: corpus.json, llms*.txt, search-index.json, changes.json.
import { gitText, isIncluded, pageUrl, SITE_URL, write } from './lib.mjs';
import path from 'node:path';

// corpus.json + changes.json describe the MCP corpus (docs-mcp/); llms*.txt + search-index.json describe the human guide (docs-guide/).
export function emitMcp({ outDir, version, docs, mcpDocs, prev }) {
	const entries = mcpDocs.map((d) => ({
		path: d.rel,
		title: d.title,
		frontmatter: d.meta,
		body: d.body,
	}));
	const guide = docs.map((d) => ({ path: d.rel, url: `/${version.id}/${pageUrl(d.rel)}`, title: d.title, frontmatter: d.meta, body: d.body }));
	write(path.join(outDir, 'corpus.json'), JSON.stringify({ version: version.id, ref: version.ref, sha: version.sha, docs: entries }));

	const md = guide;
	const abs = (e) => `${SITE_URL}${e.url}`;
	write(path.join(outDir, 'llms.txt'),
		`# Ashlar ${version.id}\n\n> Documentation for @livenetworks/ashlar ${version.id}.\n\n` +
		md.map((e) => `- [${e.title}](${abs(e)}): ${e.frontmatter.summary || ''}`).join('\n') + '\n');
	write(path.join(outDir, 'llms-full.txt'), md.map((e) => `# ${e.title}\nSource: ${abs(e)}\n\n${e.body}`).join('\n\n---\n\n'));
	write(path.join(outDir, 'search-index.json'), JSON.stringify(md.map((e) => ({
		title: e.title, url: e.url, summary: e.frontmatter.summary || '', tags: e.frontmatter.tags || [], domain: e.frontmatter.domain || '',
	}))));

	const changes = { from: prev ? prev.id : null, to: version.id, added: [], modified: [], removed: [] };
	if (prev && prev.sha) {
		const range = version.working ? [prev.sha] : [prev.sha, version.sha];
		const out = gitText(['diff', '--name-status', '--no-renames', ...range, '--', 'docs-mcp']);
		for (const line of out ? out.split('\n') : []) {
			const [st, file] = line.split('\t');
			const rel = file.replace(/^docs-mcp\//, '');
			if (!isIncluded(rel)) continue;
			(st === 'A' ? changes.added : st === 'D' ? changes.removed : changes.modified).push(rel);
		}
	}
	write(path.join(outDir, 'changes.json'), JSON.stringify(changes, null, 1));
}
