// Materialise docs-mcp/ (MCP corpus) and docs-guide/ (human corpus) of every version into .docs-cache/<id>/ — no checkout, no worktree.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { CACHE, ROOT, git, isGuideIncluded, isIncluded, parseDoc, walk } from './lib.mjs';

const DIRS = ['docs-mcp', 'docs-guide'];

function load(base, filter) {
	if (!fs.existsSync(base)) return [];
	return walk(base).filter(filter).sort().map((rel) => {
		const raw = fs.readFileSync(path.join(base, rel), 'utf8');
		return rel.endsWith('.md') ? { rel, raw, ...parseDoc(raw) } : { rel, raw, meta: {}, body: raw };
	});
}

export function collect(version) {
	const dir = path.join(CACHE, version.id);
	fs.rmSync(dir, { recursive: true, force: true });
	fs.mkdirSync(dir, { recursive: true });
	if (version.working) {
		for (const d of DIRS) if (fs.existsSync(path.join(ROOT, d))) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true });
	} else {
		const tar = path.join(CACHE, `${version.id}.tar`);
		// a ref may predate docs-guide/ — archive only the directories that exist there
		const present = DIRS.filter((d) => git(['ls-tree', '--name-only', version.sha, d], { encoding: 'utf8' }).trim());
		if (present.length) {
			fs.writeFileSync(tar, git(['archive', '--format=tar', version.sha, ...present]));
			execFileSync('tar', ['-xf', tar, '-C', dir]);
			fs.rmSync(tar);
		}
	}
	return { mcp: load(path.join(dir, 'docs-mcp'), isIncluded), guide: load(path.join(dir, 'docs-guide'), isGuideIncluded) };
}
