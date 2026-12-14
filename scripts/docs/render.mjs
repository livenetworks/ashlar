// Markdown -> HTML inside the Ashlar docs shell (docs-site/layout.html, always taken from the current checkout).
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { ROOT, esc, pageUrl, titleOf } from './lib.mjs';
import { rewriteHref } from './links.mjs';

const layout = () => fs.readFileSync(path.join(ROOT, 'docs-site', 'layout.html'), 'utf8');
// Mermaid is a docs-site-only dependency, loaded only on pages that contain a diagram.
const MERMAID = `<script type="module">import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs'; mermaid.initialize({ startOnLoad: true });</script>`;
function slug(s) {
	return s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
}

function body(doc, version, included) {
	let html = marked.parse(doc.body, { gfm: true });
	const toc = [];
	const seen = new Set();
	html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, lvl, inner) => {
		let id = slug(inner) || 'section';
		while (seen.has(id)) id += '-2';
		seen.add(id);
		toc.push({ lvl: +lvl, id, text: inner.replace(/<[^>]+>/g, '') });
		return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
	});
	html = html.replace(/href="([^"]*)"/g, (_, h) => `href="${rewriteHref(h.replace(/&amp;/g, '&'), doc.rel, version, included)}"`);
	html = html.replace(/<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g, '<pre class="mermaid">$1</pre>');
	return { html, toc };
}

const GROUP_ORDER = ['Start', 'Tutorial', 'UI Components', 'Coordinators', 'Data & Network', 'Runtime Utilities'];

// Guide pages grouped by frontmatter `category` (falling back to top-level directory), ordered by `order` then title.
export function groupDocs(docs) {
	const groups = new Map();
	for (const d of docs.filter((x) => x.rel.endsWith('.md'))) {
		const parts = d.rel.split('/');
		const fallback = parts.length > 1 ? parts[0][0].toUpperCase() + parts[0].slice(1).replace(/-/g, ' ') : 'Start';
		const label = d.meta.category ? String(d.meta.category) : fallback;
		if (!groups.has(label)) groups.set(label, []);
		groups.get(label).push(d);
	}
	const ord = (d) => (d.meta.order !== undefined ? Number(d.meta.order) : 1000);
	for (const items of groups.values()) items.sort((a, b) => ord(a) - ord(b) || a.title.localeCompare(b.title));
	const rank = (label) => {
		const idx = GROUP_ORDER.indexOf(label);
		return idx === -1 ? GROUP_ORDER.length : idx;
	};
	return [...groups.entries()]
		.sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
		.map(([label, items]) => ({ label, items }));
}

// Sidebar list in the ashlar-nav vocabulary (.nav-section eyebrows, .nav-label); optional frontmatter `icon` → ashlar-icon.
function nav(docs, version) {
	const icon = (d) => (d.meta.icon ? `<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-${esc(d.meta.icon)}"></use></svg>` : '');
	return groupDocs(docs).map((g) => `<h2 class="nav-section">${esc(g.label)}</h2><ul>${g.items.map((d) => `<li><a href="/${version.id}/${pageUrl(d.rel)}">${icon(d)}<span class="nav-label">${esc(d.title)}</span></a></li>`).join('')}</ul>`).join('');
}
export function renderPage({ doc, rel, version, versions, docs, included, pagesByVersion, html: custom, title: customTitle }) {
	const isLatest = !!version.latest;
	const latest = versions.find((v) => v.latest);
	const title = customTitle || doc.title;
	const rendered = custom ? { html: custom, toc: [] } : body(doc, version, included);
	const url = rel === 'index' ? '' : pageUrl(rel);

	const menu = versions.map((v) => {
		const same = pagesByVersion.get(v.id)?.has(rel);
		const label = v.kind === 'next' ? 'next' : v.id + (v.latest ? ' (latest)' : '');
		return `<li><a href="/${v.id}/${same ? url : ''}"${v.id === version.id ? ' aria-current="true"' : ''}>${label}</a></li>`;
	}).join('');

	let banner = '';
	if (version.kind === 'next') banner = '<aside id="docs-banner" role="note">Unreleased version — documentation for the upcoming release.</aside>';
	else if (!isLatest && latest) banner = `<aside id="docs-banner" role="note">You are reading the documentation for ${version.id}. The latest is <a href="/${latest.id}/${pagesByVersion.get(latest.id)?.has(rel) ? url : ''}">${latest.id}</a> →</aside>`;

	const canonicalBase = latest ? `/${latest.id}/${pagesByVersion.get(latest.id)?.has(rel) ? url : ''}` : `/${version.id}/${url}`;
	const toc = rendered.toc.filter((t) => t.lvl === 2).map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('');
	const vars = {
		TITLE: esc(title), VERSION: esc(version.id), CANONICAL: `https://docs.ashlar.software${canonicalBase}`,
		ROBOTS: isLatest ? 'index,follow' : 'noindex,follow', VERSION_MENU: menu, BANNER: banner,
		NAV: nav(docs, version), TOC: toc ? `<h2>On this page</h2><ul>${toc}</ul>` : '',
		CONTENT: rendered.html, SCRIPTS: rendered.html.includes('<pre class="mermaid">') ? MERMAID : '', SOURCE: custom || doc.rel.endsWith('.json') ? '' : `<a href="/${version.id}/${rel}">View source (.md)</a>`,
	};
	return layout().replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '');
}

export { titleOf };
