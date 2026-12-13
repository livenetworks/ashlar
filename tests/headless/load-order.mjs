import { readFileSync } from 'node:fs';
import { run, assert } from './_harness.mjs';

// Components shipped as separate files can be loaded in any order, so the result must not
// depend on it. ashlar-external-links and ashlar-obfuscator act on the same <a>: one decorates it,
// the other rewrites its href. Runs the built standalone files on a blank page.

const PAGE_URL = 'http://localhost/ln-load-order-probe.html';
const COMPONENTS = ['ashlar-external-links', 'ashlar-obfuscator'];
const HINT = '(opens in new tab)';

const script = name => '<script>'
	+ readFileSync(new URL(`../../components/${name}/${name}.js`, import.meta.url), 'utf8').replace(/<\/script/g, '<\\/script')
	+ '</script>';

// ROT13: http://localhost/report.pdf, https://example.org/site
const MARKUP = `
<script>
	window.__processed = [];
	document.addEventListener('ashlar-external-links:processed', e => window.__processed.push(e.detail.href));
</script>
<a id="internal" href="uggc://ybpnyubfg/ercbeg.cqs" target="_blank" rel="noopener" data-ashlar-obfuscator>ercbeg</a>
<a id="external" href="uggcf://rknzcyr.bet/fvgr" data-ashlar-obfuscator>fvgr</a>
<p data-ashlar-obfuscator><a id="nested" href="https://example.org/nested">arfgrq</a></p>`;

run('components as separate files, in both orders', async ({ page }) => {
	let order = COMPONENTS;
	await page.setRequestInterception(true);
	page.on('request', request => request.url() === PAGE_URL
		? request.respond({ contentType: 'text/html', body: '<!doctype html><html lang="en"><body>' + MARKUP + order.map(script).join('') + '</body></html>' })
		: request.respond({ status: 204 }));

	for (order of [COMPONENTS, [...COMPONENTS].reverse()]) {
		console.log(`\n--- ${order.join(', then ')} ---`);
		await page.goto(PAGE_URL, { waitUntil: 'load' });
		await page.evaluate(() => new Promise(r => setTimeout(r, 100)));
		const result = await page.evaluate(() => {
			const read = id => {
				const a = document.getElementById(id);
				return { target: a.getAttribute('target'), rel: a.getAttribute('rel'), text: a.textContent };
			};
			return { internal: read('internal'), external: read('external'), nested: read('nested'), processed: window.__processed };
		});
		assert(result.internal.target === '_blank' && result.internal.rel === 'noopener' && result.internal.text === 'report',
			'Obfuscated internal link keeps the target and rel its author wrote');
		assert(result.external.target === '_blank' && result.external.text === 'site' + HINT, 'Obfuscated external link is decorated once');
		assert(result.nested.text === 'nested' + HINT, 'The hint stays readable inside an obfuscated container');
		assert(result.processed.length === 2 && result.processed.every(href => href.startsWith('https://example.org/')),
			'processed fires once per external link and never with an encoded URL');
	}
});
