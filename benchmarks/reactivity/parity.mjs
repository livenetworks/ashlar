// Asks Ashlar, Vue and Svelte the same behaviour questions and records what happens.
// npm run parity -> results/parity.json and results/PARITY.md. Questions: parity/probes.js.
import { build } from 'vite';
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { startServer, BUNDLE } from './server.mjs';
import { PROBES } from './parity/probes.js';
import { NOTES } from './parity/notes.js';

const HERE = import.meta.dirname;
const FRAMEWORKS = ['ashlar', 'vue', 'svelte'];
const REPEATS = 2;

const CHROME = [
	process.env.CHROME_PATH,
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/usr/bin/google-chrome'
].find(path => path && existsSync(path));
if (!CHROME) throw new Error('Chrome not found. Set CHROME_PATH.');
if (!existsSync(BUNDLE)) throw new Error(`Missing ${BUNDLE}. Run "npm run build:dist" in the repository root.`);

const versionOf = path => JSON.parse(readFileSync(join(HERE, path), 'utf8')).version;

// Each distinct message on one line, with a count.
function summarize(messages) {
	const counts = new Map();
	for (const message of messages) {
		const line = message.replace(/\s+/g, ' ').trim();
		counts.set(line, (counts.get(line) ?? 0) + 1);
	}
	return [...counts].map(([line, n]) => n > 1 ? `${line} (${n} times)` : line).join(' / ') || 'none';
}

// A fresh browser context per probe: a broken scheduler or a full store cannot affect the next one.
async function ask(browser, origin, mode, framework, probe) {
	const context = await browser.createBrowserContext();
	try {
		const page = await context.newPage();
		const messages = [];
		page.on('pageerror', error => messages.push(String(error?.message ?? error)));
		page.on('console', entry => { if (['warn', 'error'].includes(entry.type())) messages.push(entry.text()); });
		// Ashlar ships one bundle; this flag is what turns its warnings on.
		if (mode === 'development') await page.evaluateOnNewDocument(() => { globalThis.lnDebug = true; });
		await page.goto(`${origin}/page/parity-${mode}/${framework}`);
		await page.waitForFunction('globalThis.parity');
		const values = await page.evaluate(id => parity.run(id), probe.id);
		if (!values) return {};
		if (probe.rows.message) values.message = summarize(messages);
		else if (messages.length) throw new Error(`${framework}, ${probe.id}: ${summarize(messages)}`);
		const unknown = Object.keys(values).find(key => !(key in probe.rows));
		if (unknown) throw new Error(`${framework}, ${probe.id}: no row for "${unknown}"`);
		return values;
	} finally {
		await context.close();
	}
}

function cell(entry) {
	if (!entry) return '—';
	const words = entry.observed.map(value => {
		if (value === true) return 'yes';
		if (value === false) return 'no';
		const word = String(value);
		return word.length > 160 ? `${word.slice(0, 160)}…` : word || '(empty)'; // full text: parity.json
	});
	const note = entry.note ? ` — _${entry.note}_` : '';
	return (words.join(' or ') + note).replaceAll('|', '\\|').replaceAll('<', '&lt;');
}

function render({ environment, probes }) {
	const { versions } = environment;
	const lines = [
		'# Behaviour parity: observed values',
		'',
		`Ashlar ${versions.ashlar}, Vue ${versions.vue}, Svelte ${versions.svelte}, ${environment.chrome}, ${environment.date}. Every probe ran ${environment.repeats} times; "a or b" means the runs differed. A dash means the framework has no counterpart to ask.`,
		'',
		'| Probe | Observed | Build | Ashlar | Vue | Svelte |',
		'| --- | --- | --- | --- | --- | --- |'
	];
	for (const { title, build: mode, rows } of probes) {
		rows.forEach(({ label, values }, i) => {
			lines.push(`| ${i ? '' : title} | ${label} | ${mode} | ${FRAMEWORKS.map(framework => cell(values[framework])).join(' | ')} |`);
		});
	}
	return `${lines.join('\n')}\n`;
}

const MODES = ['production', 'development'];
for (const mode of MODES) {
	process.env.NODE_ENV = mode;
	await build({ configFile: join(HERE, 'parity/vite.config.js'), mode, logLevel: 'warn' });
}

const server = await startServer();
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-first-run', '--disable-extensions'] });
const result = {
	environment: {
		date: new Date().toISOString(),
		chrome: await browser.version(),
		repeats: REPEATS,
		versions: {
			ashlar: versionOf('../../package.json'),
			vue: versionOf('node_modules/vue/package.json'),
			svelte: versionOf('node_modules/svelte/package.json')
		}
	},
	probes: []
};

try {
	for (const probe of PROBES) {
		for (const mode of probe.builds ?? ['production']) {
			const rows = Object.entries(probe.rows).map(([key, label]) => ({ key, label, values: {} }));
			for (const framework of FRAMEWORKS) {
				const runs = [];
				for (let i = 0; i < REPEATS; i++) runs.push(await ask(browser, origin, mode, framework, probe));
				for (const row of rows) {
					if (!(row.key in runs[0])) continue;
					const note = NOTES[`${probe.id}.${row.key}`]?.[framework] ?? (row === rows[0] ? NOTES[probe.id]?.[framework] : undefined);
					row.values[framework] = { observed: [...new Set(runs.map(run => run[row.key]))], note };
				}
			}
			result.probes.push({ id: probe.id, title: probe.title, build: mode, rows });
			console.log(`${probe.id}, ${mode}`);
		}
	}
} finally {
	await browser.close();
	server.close();
}

mkdirSync(join(HERE, 'results'), { recursive: true });
writeFileSync(join(HERE, 'results/parity.json'), `${JSON.stringify(result, null, '\t')}\n`);
writeFileSync(join(HERE, 'results/PARITY.md'), render(result));
console.log('wrote results/parity.json\nwrote results/PARITY.md');
