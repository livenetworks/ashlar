import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, assert, sleep } from './_harness.mjs';

// Runaway-loop diagnostics (ashlar-core loop-watch.js) and project attribute prefixes.
// Host page getting-started.html: <body data-ashlar-debug> and the IIFE bundle (which includes ashlar-debug),
// so a debug sink exists while the attribute is on the body. One native ES-module copy of ashlar-core is
// loaded next to the bundle; the bundle's observer runs the effects, the second copy only registers.

const failures = [];

run('loop diagnostics and project prefixes', async ({ page, baseUrl }) => {

	function section(title) {
		console.log(`\n--- ${title} ---`);
	}

	async function guarded(title, fn) {
		section(title);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
		}
	}

	const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
	await page.setRequestInterception(true);
	page.on('request', req => {
		const match = /\/(components\/core\/[\w-]+\.js)$/.exec(new URL(req.url()).pathname);
		if (!match) return req.continue();
		return req.respond({ status: 200, contentType: 'text/javascript', body: readFileSync(join(repoRoot, match[1])) });
	});

	const warnings = [];
	page.on('console', msg => {
		if (msg.type() === 'warning' || msg.type() === 'warn') {
			const text = msg.text();
			if (text.startsWith('[ashlar-core]')) warnings.push(text);
		}
	});

	await page.goto(new URL('getting-started.html', baseUrl).href, { waitUntil: 'load' });
	await page.waitForFunction(() => Boolean(window.Ashlar && window.Ashlar.registerComponent && window.Ashlar._debugSink));

	const count = needle => warnings.filter(w => w.includes(needle)).length;

	// ─── Bundle facts (before the second copy loads) ──────────

	await guarded('window.Ashlar carries createBatcher and dispatch', async () => {
		const bundle = await page.evaluate(async () => {
			const out = {
				createBatcher: typeof window.Ashlar.createBatcher,
				dispatch: typeof window.Ashlar.dispatch,
				observeAttributes: typeof window.Ashlar.observeAttributes
			};
			let renders = 0;
			const schedule = window.Ashlar.createBatcher(() => { renders++; });
			schedule(); schedule(); schedule();
			await Promise.resolve();
			await Promise.resolve();
			out.renders = renders;

			const el = document.createElement('i');
			document.body.appendChild(el);
			let got = null;
			document.body.addEventListener('x-test', e => { got = { bubbles: e.bubbles, a: e.detail && e.detail.a }; }, { once: true });
			window.Ashlar.dispatch(el, 'x-test', { a: 1 });
			out.event = got;
			el.remove();
			return out;
		});
		assert(bundle.createBatcher === 'function', 'window.Ashlar.createBatcher is a function');
		assert(bundle.dispatch === 'function', 'window.Ashlar.dispatch is a function');
		assert(bundle.renders === 1, 'three schedule() calls coalesce into one render');
		assert(bundle.event && bundle.event.bubbles === true && bundle.event.a === 1, 'dispatch delivers a bubbling CustomEvent with its detail');
		assert(bundle.observeAttributes === 'function', 'observeAttributes is exposed on window.Ashlar');
	});

	let nativeOk = false;
	await guarded('native import of ashlar-core', async () => {
		// The module URL is built from the site root. The demo server answers 404 for the component sources
		// (.htaccess rewrites every file to demo/), so they are read from disk.
		const coreUrl = new URL('../components/core/index.js', baseUrl).href;
		const facts = await page.evaluate(async url => {
			const core = await import(url);
			window.__core = core;
			return {
				nativeImport: typeof core.createBatcher === 'function',
				onWindow: { createBatcher: typeof window.Ashlar.createBatcher, dispatch: typeof window.Ashlar.dispatch, observeAttributes: typeof window.Ashlar.observeAttributes, fill: typeof window.Ashlar.fill }
			};
		}, coreUrl);
		console.log('  facts', JSON.stringify(facts));
		assert(facts.nativeImport, 'native ES-module import of ashlar-core works');
		nativeOk = true;
	});
	if (!nativeOk) throw new Error('the native import failed, the remaining cases cannot run');

	// Components used by cases 3, 5 and 6.
	await page.evaluate(() => {
		const core = window.__core;
		window.__lp = { runs: 0, limit: 300 };
		core.registerComponent('data-ashlar-lp', 'ashlarLp', function (dom) { this.dom = dom; }, 'ashlar-lp', {
			attributes: {
				'data-ashlar-lp': { type: 'marker' },
				'data-ashlar-lp-n': { type: 'integer', fallback: 0, effect: el => {
					const s = window.__lp;
					s.runs++;
					if (s.runs < s.limit) el.setAttribute('data-ashlar-lp-n', String(s.runs + 1));
				} }
			}
		});
		window.__prefix = { app: 0, crm: 0 };
		core.registerComponent('data-app-box', 'appBox', function (dom) { this.dom = dom; }, 'app-box', {
			attributes: { 'data-app-box': { type: 'marker' }, 'data-app-qty': { type: 'string', effect: () => { window.__prefix.app++; } } }
		});
		core.registerComponent('data-crm-box', 'crmBox', function (dom) { this.dom = dom; }, 'crm-box', {
			attributes: { 'data-crm-box': { type: 'marker' }, 'data-crm-qty': { type: 'string', effect: () => { window.__prefix.crm++; } } }
		});
	});

	const renderLoop = rounds => page.evaluate(n => new Promise(resolve => {
		let left = n;
		let ran = 0;
		const schedule = window.__core.createBatcher(() => {
			ran++;
			if (--left > 0) schedule();
			else resolve(ran);
		});
		schedule();
	}), rounds);

	const effectLoop = () => page.evaluate(() => new Promise(resolve => {
		window.__lp.runs = 0;
		const el = document.createElement('i');
		el.setAttribute('data-ashlar-lp', '');
		document.body.appendChild(el);
		const start = () => {
			if (!el.ashlarLp) { setTimeout(start, 5); return; }
			el.setAttribute('data-ashlar-lp-n', '1');
			const wait = () => { if (window.__lp.runs >= window.__lp.limit) { el.remove(); resolve(window.__lp.runs); } else setTimeout(wait, 5); };
			wait();
		};
		start();
	}));

	// ─── Cases 2 to 4: debug host on ──────────────────────────

	await guarded('case 2: batcher loop warns once and keeps running', async () => {
		const before = count('A render function ran 100 rounds');
		const ran = await renderLoop(300);
		await sleep(100);
		assert(ran === 300, 'the self-scheduling render ran 300 times');
		assert(count('A render function ran 100 rounds') - before === 1, 'exactly one render-loop warning');
	});

	await guarded('case 3: effect loop warns once and keeps running', async () => {
		const before = count('ashlar-lp: the effect for "data-ashlar-lp-n" ran 100 rounds');
		const runs = await effectLoop();
		await sleep(100);
		assert(runs === 300, 'the effect ran 300 times');
		assert(count('ashlar-lp: the effect for "data-ashlar-lp-n" ran 100 rounds') - before === 1, 'exactly one effect-loop warning');
	});

	await guarded('case 4: separate tasks never accumulate', async () => {
		const before = warnings.length;
		await page.evaluate(async () => {
			const schedule = window.__core.createBatcher(function renderOnce() {});
			for (let i = 0; i < 150; i++) {
				schedule();
				await new Promise(resolve => setTimeout(resolve, 0));
			}
		});
		await sleep(100);
		assert(warnings.length === before, 'no new warning after 150 flushes in separate tasks');
	});

	// ─── Cases 5 and 6: debug host off ────────────────────────

	await page.evaluate(() => { window.__debugAttr = document.body.getAttribute('data-ashlar-debug'); document.body.removeAttribute('data-ashlar-debug'); });
	await page.waitForFunction(() => !window.Ashlar._debugSink, { timeout: 5000 });

	await guarded('case 5: prefixes without any debug host', async () => {
		const out = await page.evaluate(async () => {
			const mk = attr => { const el = document.createElement('i'); el.setAttribute(attr, ''); document.body.appendChild(el); return el; };
			const app = mk('data-app-box');
			const crm = mk('data-crm-box');
			const lp = mk('data-ashlar-lp');
			await new Promise(resolve => setTimeout(resolve, 100));
			app.setAttribute('data-app-qty', '1');
			crm.setAttribute('data-crm-qty', '1');
			app.setAttribute('data-app-other', '1');
			window.__lp.runs = 0;
			window.__lp.limit = 1;
			lp.setAttribute('data-ashlar-lp-n', '1');
			await new Promise(resolve => setTimeout(resolve, 100));
			const result = { app: window.__prefix.app, crm: window.__prefix.crm, lp: window.__lp.runs };
			app.remove(); crm.remove(); lp.remove();
			window.__lp.limit = 300;
			return result;
		});
		assert(out.app === 1, 'the data-app- effect ran once');
		assert(out.crm === 1, 'the data-crm- effect ran once');
		assert(out.lp === 1, 'the data-ashlar- effect ran once');
	});

	await guarded('case 6: production runs to 300 with no warning', async () => {
		const before = warnings.length;
		const ran = await renderLoop(300);
		const runs = await effectLoop();
		await sleep(100);
		assert(ran === 300 && runs === 300, 'both loops ran to 300');
		assert(warnings.length === before, 'the warning list gained nothing');
	});

	// ─── Case 7: cost ─────────────────────────────────────────

	await guarded('case 7: cost of 10,000 scheduled renders', async () => {
		const before = warnings.length;
		const measure = () => page.evaluate(async () => {
			const core = window.__core;
			const channel = new MessageChannel();
			let wake = null;
			channel.port1.onmessage = () => wake();
			const hop = () => new Promise(resolve => { wake = resolve; channel.port2.postMessage(0); });
			const task = () => new Promise(resolve => setTimeout(resolve, 0));
			const schedule = core.createBatcher(() => {});
			const start = performance.now();
			for (let b = 0; b < 200; b++) {
				for (let i = 0; i < 50; i++) { schedule(); await hop(); }
				await task();
			}
			const total = performance.now() - start;
			const t0 = performance.now();
			for (let i = 0; i < 10000; i++) core.hasActiveDebug();
			const debugCall = performance.now() - t0;
			return { total, debugCall };
		});
		const median = list => list.slice().sort((a, b) => a - b)[1];
		const runs = async () => { const r = []; for (let i = 0; i < 3; i++) r.push(await measure()); return r; };

		const off = await runs();
		await page.evaluate(() => document.body.setAttribute('data-ashlar-debug', ''));
		await page.waitForFunction(() => Boolean(window.Ashlar._debugSink), { timeout: 5000 });
		const on = await runs();

		const report = (label, r) => {
			const total = median(r.map(x => x.total));
			const call = median(r.map(x => x.debugCall));
			console.log(`  ${label}: 10,000 flushes ${total.toFixed(1)} ms (${(total * 1000 / 10000).toFixed(2)} us per flush); hasActiveDebug() x10,000 ${call.toFixed(2)} ms (${(call * 1000 / 10000).toFixed(3)} us per call)`);
		};
		report('gate off (no host)', off);
		report('gate on (host + sink)', on);
		assert(warnings.length === before, 'no warning appeared during the six cost runs');
	});

	await page.evaluate(() => { if (window.__debugAttr !== null) document.body.setAttribute('data-ashlar-debug', window.__debugAttr); });

	if (failures.length) {
		console.error('\nFailed sections:');
		for (const f of failures) console.error('  - ' + f);
		throw new Error(`${failures.length} section(s) failed`);
	}
});
