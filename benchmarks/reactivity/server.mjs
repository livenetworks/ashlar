import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const HERE = import.meta.dirname;
export const BUNDLE = join(HERE, '../../dist/ashlar.iife.js');

function page(build, target) {
	const entry = target.split('-')[0];
	const bundle = entry === 'ashlar' && target !== 'ashlar-core' ? '<script src="/ashlar.iife.js"></script>' : '';
	return readFile(join(HERE, 'src/ashlar/templates.html'), 'utf8').then(templates => `<!doctype html>
<html lang="en" data-target="${target}">
<head><meta charset="utf-8"><title>${target}</title><link rel="icon" href="data:,"></head>
<body>
<main id="app"></main>
${entry === 'ashlar' ? templates : ''}
${bundle}
<script type="module" src="/build/${build}/${entry}.js"></script>
</body>
</html>`);
}

// COOP + COEP make the page cross-origin isolated: performance.now() then has 5 µs resolution.
export function startServer() {
	const server = createServer(async (request, response) => {
		const path = new URL(request.url, 'http://localhost').pathname;
		const headers = {
			'Cross-Origin-Opener-Policy': 'same-origin',
			'Cross-Origin-Embedder-Policy': 'require-corp',
			'Cache-Control': 'no-store'
		};
		try {
			const [, kind, build, target] = path.split('/');
			const isPage = kind === 'page';
			const body = isPage ? await page(build, target)
				: await readFile(path === '/ashlar.iife.js' ? BUNDLE : join(HERE, path));
			response.writeHead(200, { ...headers, 'Content-Type': isPage ? 'text/html' : 'text/javascript' });
			response.end(body);
		} catch {
			response.writeHead(404, headers);
			response.end();
		}
	});
	return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}
