// Shared helpers for the versioned documentation build.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CACHE = path.join(ROOT, '.docs-cache');
export const OUT = path.join(ROOT, 'dist-docs');
export const REPO_URL = 'https://github.com/livenetworks/ln-ashlar';
export const SITE_URL = 'https://docs.ashlar.software';

export function git(args, opts = {}) {
	return execFileSync('git', args, { cwd: ROOT, maxBuffer: 256 * 1024 * 1024, ...opts });
}

export function gitText(args) {
	return git(args, { encoding: 'utf8' }).trim();
}

export function readConfig() {
	const file = path.join(ROOT, 'docs-versions.json');
	const cfg = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
	return { overrides: {}, next: 'main', ...cfg };
}

// Corpus inclusion rules (relative to docs-mcp/, posix separators).
export function isIncluded(rel) {
	const parts = rel.split('/');
	const name = parts[parts.length - 1];
	if (parts[0] === '_templates' || name.startsWith('_') || name.endsWith('-todo.md')) return false;
	if (rel === 'README.md') return false;
	if (rel === 'component-router.md') return true;
	if (parts[0] === 'schemas') return name.endsWith('.json');
	return name.endsWith('.md') && ['components', 'css', 'patterns', 'guides', 'doctrine', 'skills'].includes(parts[0]);
}

// Human guide corpus (docs-guide/): any markdown, minus templates, drafts and _-prefixed files.
export function isGuideIncluded(rel) {
	const parts = rel.split('/');
	const name = parts[parts.length - 1];
	return name.endsWith('.md') && !parts.some((p) => p.startsWith('_')) && !name.endsWith('-todo.md');
}

export function walk(dir, base = dir, out = []) {
	for (const name of fs.readdirSync(dir)) {
		const abs = path.join(dir, name);
		if (fs.statSync(abs).isDirectory()) walk(abs, base, out);
		else out.push(path.relative(base, abs).split(path.sep).join('/'));
	}
	return out;
}

// Tolerant frontmatter parser (`key: value`, `key: [a, b]`). Unknown fields are kept.
export function parseDoc(raw) {
	const text = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
	const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
	const meta = {};
	if (m) {
		for (const line of m[1].split('\n')) {
			const kv = line.match(/^([\w-]+):\s*(.*)$/);
			if (!kv) continue;
			let v = kv[2].trim();
			if (v.startsWith('[') && v.endsWith(']')) v = v.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
			else v = v.replace(/^["']|["']$/g, '');
			meta[kv[1]] = v;
		}
	}
	return { meta, body: m ? text.slice(m[0].length) : text };
}

// docs-mcp/components/modal.md -> components/modal/ ; component-router.md -> component-router/
export function pageUrl(rel) {
	return rel.replace(/\.md$/, '') + '/';
}

export function titleOf(meta, body, rel) {
	const h = body.match(/^#\s+(.+)$/m);
	const t = h ? h[1].replace(/^[^\p{L}\p{N}`]+/u, '').trim() : '';
	return t || meta.name || path.basename(rel, '.md');
}

export function esc(s) {
	return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function write(file, content) {
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, content);
}
