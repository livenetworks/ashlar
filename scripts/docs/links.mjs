// Link rewriting: markdown-relative links -> site URLs, out-of-corpus links -> GitHub at the version's own ref.
import path from 'node:path';
import { REPO_URL, pageUrl } from './lib.mjs';

export function rewriteHref(href, fromRel, version, included) {
	if (!href || /^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href)) return href;
	const [target, hash = ''] = href.split('#');
	if (!target) return href;
	const resolved = path.posix.normalize(path.posix.join(path.posix.dirname('docs-guide/' + fromRel), target));
	const frag = hash ? '#' + hash : '';
	if (resolved.startsWith('docs-guide/')) {
		const rel = resolved.slice('docs-guide/'.length);
		if (rel.endsWith('.md') && included.has(rel)) return `/${version.id}/${pageUrl(rel)}${frag}`;
	}
	if (resolved.startsWith('..')) return href;
	return `${REPO_URL}/blob/${version.ref === 'working-copy' ? 'HEAD' : version.ref}/${resolved}${frag}`;
}
