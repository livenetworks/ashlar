import { build } from 'vite';
import puppeteer from 'puppeteer-core';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { arch, cpus, platform, release, totalmem } from 'node:os';
import { join } from 'node:path';
import { startServer, BUNDLE } from './server.mjs';
import { writeReport } from './report.mjs';

const HERE = import.meta.dirname;
const QUICK = process.argv.includes('--quick');
const ROUNDS = QUICK ? 1 : 5;
const LIST_SIZES = QUICK ? [100, 1000] : [100, 1000, 10000];
// [warm-up cycles thrown away, cycles kept], per page
const CYCLES = QUICK
	? { micro: [2, 3], pool: [1, 3], 100: [1, 3], 1000: [1, 2] }
	: { micro: [5, 15], pool: [3, 20], 100: [5, 10], 1000: [3, 6], 10000: [1, 2] };

const MICRO = ['burstState', 'fanOut', 'cells', 'mixed'];
const TARGETS = {
	ashlar: { micro: [...MICRO, 'burstAttribute'], list: {}, pool: true },
	'ashlar-core': { micro: [...MICRO, 'burstAttribute'], list: {}, pool: true },
	vue: { micro: MICRO, list: {}, pool: true },
	svelte: { micro: MICRO, list: {}, pool: true },
	// Tuned by hand, only where the tuning applies.
	'ashlar-targeted': { micro: ['cells'], list: { only: ['create', 'updateOne', 'updateEvery10', 'clear'] } },
	'svelte-raw': { micro: [], list: {} },
	// Not equivalent DOM: windowed.
	'ashlar-ln-list': { micro: [], list: { windowed: true }, minSize: 1000 }
};

const CHROME = [
	process.env.CHROME_PATH,
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/usr/bin/google-chrome'
].find(path => path && existsSync(path));

// Every page visit this run needs, for one target.
function jobsOf(target) {
	const { micro, list, pool, minSize = 0 } = TARGETS[target];
	return [
		...micro.map(scenario => ({ target, key: scenario, cycles: CYCLES.micro, options: { scenario } })),
		...LIST_SIZES.filter(size => size >= minSize)
			.map(size => ({ target, key: `list${size}`, cycles: CYCLES[size], options: { scenario: 'list', size, ...list } })),
		...(pool ? [{ target, key: 'pool', cycles: CYCLES.pool, pool }] : [])
	];
}

async function heapAfterGc(session) {
	await session.send('HeapProfiler.collectGarbage');
	await session.send('HeapProfiler.collectGarbage');
	const { usedSize, embedderHeapUsedSize } = await session.send('Runtime.getHeapUsage');
	return { js: usedSize, dom: embedderHeapUsedSize };
}

// One failing target must not stop the others.
const failure = steps => error => Object.fromEntries(steps.map(step => [step, { failed: error.message, samples: [] }]));

// A fresh browser context per visit: no shared renderer, heap or compiled code.
async function visit(browser, origin, mode, target, work) {
	const context = await browser.createBrowserContext();
	try {
		const page = await context.newPage();
		const errors = [];
		page.on('pageerror', error => errors.push(error.message));
		await page.goto(`${origin}/page/${mode}/${target}`);
		await page.waitForFunction('globalThis.bench && crossOriginIsolated');
		const result = await work(page);
		if (errors.length) throw new Error(errors[0]);
		return result;
	} finally {
		await context.close();
	}
}

function timePool([warmup, samples]) {
	return async page => {
		const session = await page.createCDPSession();
		await page.evaluate(n => bench.poolTiming(n), warmup);
		const before = await heapAfterGc(session);
		const cycles = await page.evaluate(n => bench.poolTiming(n), samples);
		const after = await heapAfterGc(session);
		return { cycles: { samples: cycles }, heap: { samples: [{ before, after }] } };
	};
}

function versions() {
	const require = createRequire(import.meta.url);
	const read = path => JSON.parse(readFileSync(path, 'utf8')).version;
	const installed = name => read(join(HERE, 'node_modules', name, 'package.json'));
	return {
		ashlar: read(join(HERE, '../../package.json')),
		ashlarBundleSha256: createHash('sha256').update(readFileSync(BUNDLE)).digest('hex').slice(0, 16),
		...Object.fromEntries(Object.keys(require('./package.json').devDependencies).map(name => [name, installed(name)]))
	};
}

if (!CHROME) throw new Error('Chrome not found. Set CHROME_PATH.');
if (!existsSync(BUNDLE)) throw new Error(`Missing ${BUNDLE}. Run "npm run build:dist" in the repository root.`);

process.env.NODE_ENV = 'production';
for (const mode of ['timing', 'counting']) await build({ configFile: join(HERE, 'vite.config.js'), mode, logLevel: 'warn' });

const started = Date.now();
const server = await startServer();
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({
	executablePath: CHROME,
	headless: true,
	protocolTimeout: 300000,
	defaultViewport: { width: 1280, height: 900 },
	args: [
		'--js-flags=--expose-gc',
		'--no-first-run',
		'--disable-extensions',
		'--disable-background-timer-throttling',
		'--disable-renderer-backgrounding',
		'--disable-backgrounding-occluded-windows'
	]
});

const result = {
	environment: {
		date: new Date().toISOString(),
		quick: QUICK,
		cpu: cpus()[0].model.trim(),
		logicalCores: cpus().length,
		ramGb: Math.round(totalmem() / 2 ** 30),
		os: `${platform()} ${release()} ${arch()}`,
		node: process.version,
		chrome: await browser.version(),
		rounds: ROUNDS,
		cycles: CYCLES,
		versions: versions(),
		lifecycleRegistrations: {}
	},
	timing: {},
	counting: {}
};

const names = Object.keys(TARGETS);

try {
	for (const target of names) {
		const counting = result.counting[target] = {};
		for (const { key, pool, options } of [...jobsOf(target), ...(TARGETS[target].micro.includes('burstState') ? [{ key: 'chain', options: { scenario: 'chain' } }] : [])]) {
			counting[key] = await visit(browser, origin, 'counting', target, async page => {
				const counted = await page.evaluate((isPool, o) => isPool ? bench.poolCounting() : bench.counting(o), pool, options);
				result.environment.lifecycleRegistrations[target] ??= await page.evaluate(() => bench.registrations());
				return counted;
			}).catch(error => {
				if (!pool) throw error;
				return { failed: error.message };
			});
		}
		console.log(`counted ${target}`);
	}

	result.floor = await visit(browser, origin, 'timing', 'ashlar-core', page => page.evaluate(() => bench.floor(200)));

	for (let round = 0; round < ROUNDS; round++) {
		// Interleave: one job of every target at a time, and a different target first each round.
		const order = names.map((_, i) => names[(i + round) % names.length]);
		const queues = order.map(jobsOf);
		for (let i = 0; i < Math.max(...queues.map(queue => queue.length)); i++) {
			for (const job of queues.map(queue => queue[i]).filter(Boolean)) {
				const [warmup, samples] = job.cycles;
				const steps = job.pool
					? await visit(browser, origin, 'timing', job.target, timePool(job.cycles)).catch(failure(['cycles', 'heap']))
					: await visit(browser, origin, 'timing', job.target, page => page.evaluate(o => bench.timing(o), { ...job.options, warmup, samples }));
				const store = (result.timing[job.target] ??= {})[job.key] ??= {};
				for (const [step, { samples: kept, failed }] of Object.entries(steps)) {
					const entry = store[step] ??= { samples: [] };
					if (failed) entry.failed = failed;
					entry.samples.push(...kept.map(sample => ({ round, ...sample })));
				}
			}
		}
		console.log(`round ${round + 1}/${ROUNDS} done, ${Math.round((Date.now() - started) / 1000)} s`);
	}
} finally {
	await browser.close();
	server.close();
}

result.environment.durationSeconds = Math.round((Date.now() - started) / 1000);
mkdirSync(join(HERE, 'results'), { recursive: true });
const file = join(HERE, 'results', QUICK ? 'quick.json' : 'latest.json');
// The clock resolves 5 µs, so three decimals of a millisecond keep everything it measured.
writeFileSync(file, JSON.stringify(result, (_, value) => typeof value === 'number' ? Math.round(value * 1000) / 1000 : value));
console.log(`wrote ${file}\nwrote ${writeReport(file)}`);
