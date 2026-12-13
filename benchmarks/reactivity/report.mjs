import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const LABELS = {
	ashlar: 'ashlar',
	'ashlar-core': 'ashlar-core',
	vue: 'vue',
	svelte: 'svelte',
	'ashlar-targeted': 'ashlar-targeted (hand-written)',
	'svelte-raw': 'svelte-raw (hand-tuned)',
	'ashlar-ln-list': 'ashlar-ln-list'
};
const WINDOWED = 'ashlar-ln-list';
const NONE = '—';
// What each target has no concept of; a zero there would read as a measurement.
const ABSENT = {
	ashlar: [], 'ashlar-core': [], 'ashlar-targeted': [],
	vue: [], svelte: ['render'], 'svelte-raw': ['render']
};

function quantile(values, q) {
	const sorted = values.slice().sort((a, b) => a - b);
	const position = (sorted.length - 1) * q;
	const low = Math.floor(position);
	return sorted[low] + (sorted[Math.ceil(position)] - sorted[low]) * (position - low);
}
const median = values => quantile(values, 0.5);

const ms = value => value < 10 ? value.toFixed(3) : value.toFixed(1);
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map(row => `| ${row.join(' | ')} |`).join('\n');

// Range of the per-round medians, as a share of the overall median.
function roundSpread(samples, pick) {
	const rounds = Map.groupBy(samples, sample => sample.round);
	const medians = [...rounds.values()].map(group => median(group.map(pick)));
	return `${Math.round((Math.max(...medians) - Math.min(...medians)) / median(samples.map(pick)) * 100)}%`;
}

function summary(samples, pick) {
	const values = samples.map(pick);
	return [ms(median(values)), ms(quantile(values, 0.95)), ms(Math.min(...values))];
}

function render({ environment, floor, timing, counting }) {
	const out = [];
	const section = (title, ...tables) => out.push(`## ${title}`, ...tables);
	const targetsWith = key => Object.keys(LABELS).filter(target => counting[target]?.[key]);
	const sizes = Object.keys(counting.ashlar).filter(key => key.startsWith('list')).map(key => Number(key.slice(4)));

	section('Environment', table(['Field', 'Value'], [
		...['date', 'cpu', 'logicalCores', 'ramGb', 'os', 'node', 'chrome', 'quick', 'rounds', 'durationSeconds'].map(key => [key, environment[key]]),
		...Object.entries(environment.versions).map(([name, version]) => [name, version]),
		['empty operation, script median (ms)', ms(median(floor.map(s => s.script)))],
		['empty operation, total median (ms)', ms(median(floor.map(s => s.total)))],
		...Object.entries(environment.lifecycleRegistrations).filter(([, n]) => n !== null).map(([target, n]) => [`lifecycle registrations, ${target}`, n])
	]));

	const failures = [];
	for (const [pass, targets] of Object.entries({ timing, counting })) {
		for (const [target, jobs] of Object.entries(targets)) {
			for (const [key, steps] of Object.entries(jobs)) {
				const failed = steps.failed ?? Object.values(steps).find(step => step.failed)?.failed;
				if (failed) failures.push([LABELS[target], pass, key, failed]);
			}
		}
	}
	if (failures.length) section('Failed', table(['Target', 'pass', 'scenario', 'reason'], failures));

	const timeRows = (key, step) => targetsWith(key).map(target => {
		const entry = timing[target][key][step];
		if (entry.failed) return [LABELS[target], `failed: ${entry.failed}`, ...Array(7).fill(NONE)];
		return [LABELS[target], ...summary(entry.samples, s => s.script), ...summary(entry.samples, s => s.total),
			roundSpread(entry.samples, s => s.script), entry.samples.length];
	});
	const TIME_HEAD = ['Target', 'script median (ms)', 'script p95', 'script min', 'total median (ms)', 'total p95', 'total min', 'round spread', 'samples'];

	const countRows = (key, step) => targetsWith(key).map(target => {
		const entry = counting[target][key][step];
		if (entry.failed) return [LABELS[target], `failed: ${entry.failed}`, ...Array(7).fill(NONE)];
		const c = entry.samples[0];
		return [LABELS[target], ABSENT[target].includes('render') ? NONE : c.render, c.effect, c.derived, c.binding, c.text, c.added, c.removed, c.attributes];
	});
	const COUNT_HEAD = ['Target', 'renders', 'effects', 'derived', 'value bindings', 'text writes', 'elements added', 'elements removed', 'attribute writes'];

	for (const [key, title] of [['burstState', 'S1 — 10,000 mutations of one value, held in state'], ['burstAttribute', 'S1 — 10,000 mutations of one value, held in an attribute']]) {
		section(title,
			table(['Target', 'ns per mutation median', 'ns per mutation p95', 'flush median (ms)', 'flush p95 (ms)', 'round spread', 'samples'],
				targetsWith(key).map(target => {
					const { samples, failed } = timing[target][key].burst;
					if (failed) return [LABELS[target], `failed: ${failed}`, ...Array(5).fill(NONE)];
					const ns = samples.map(s => s.sync / 10000 * 1e6);
					const flush = samples.map(s => s.script - s.sync);
					return [LABELS[target], median(ns).toFixed(1), quantile(ns, 0.95).toFixed(1), ms(median(flush)), ms(quantile(flush, 0.95)), roundSpread(samples, s => s.script), samples.length];
				})),
			table(COUNT_HEAD, countRows(key, 'burst')));
	}

	section('S2a — one source, 1,000 dependents', table(TIME_HEAD, timeRows('fanOut', 'changeSource')), table(COUNT_HEAD, countRows('fanOut', 'changeSource')));
	section('S2b — 1,000 independent cells, one changed', table(TIME_HEAD, timeRows('cells', 'changeOne')), table(COUNT_HEAD, countRows('cells', 'changeOne')));
	section('S3 — a → b → c → d, and an unrelated z',
		'### a changes', table(COUNT_HEAD, countRows('chain', 'changeA')),
		'### only z changes', table(COUNT_HEAD, countRows('chain', 'changeZ')));
	section('S5 — 1,000 mutations across 10 props and 100 rows', table(TIME_HEAD, timeRows('mixed', 'burst1000')), table(COUNT_HEAD, countRows('mixed', 'burst1000')));
	section('S5 — net-zero mutation (a → b → a)', table(COUNT_HEAD, countRows('mixed', 'netZero')));

	// One row per operation, one column per target.
	function matrix(source, key, targets, cell) {
		const steps = Object.keys(counting[targets[0]][key]);
		return table(['Operation', ...targets.map(target => LABELS[target])], steps.map(step => [step, ...targets.map(target => {
			const entry = source[target][key][step];
			// Targeted rows differ from "ashlar" only in the two update steps.
			if (!entry || (target === 'ashlar-targeted' && !step.startsWith('update'))) return NONE;
			return entry.failed ? 'failed' : cell(entry.samples);
		})]));
	}
	function listTables(size, targets) {
		const key = `list${size}`;
		const range = pick => samples => { const [mid, p95, min] = summary(samples, pick); return `${mid} (${min}–${p95})`; };
		const yes = value => value === null ? NONE : value ? 'yes' : 'no';
		return [
			'### script, ms: median (min–p95)', matrix(timing, key, targets, range(s => s.script)),
			'### total = script + style + layout, ms: median (min–p95)', matrix(timing, key, targets, range(s => s.total)),
			'### round spread of script', matrix(timing, key, targets, samples => roundSpread(samples, s => s.script)),
			'### value bindings evaluated / text writes / elements added / elements removed',
			matrix(counting, key, targets, ([c]) => [targets[0] === WINDOWED ? NONE : c.binding, c.text, c.added, c.removed].join(' / ')),
			'### surviving rows keep their node / focus in an unchanged row survives',
			matrix(counting, key, targets, ([c]) => `${yes(c.sameNode)} / ${yes(c.focusKept)}`)
		];
	}
	for (const size of sizes) section(`S4 — list of ${size.toLocaleString('en')}`, ...listTables(size, targetsWith(`list${size}`).filter(target => target !== WINDOWED)));
	for (const size of sizes.filter(size => counting[WINDOWED][`list${size}`])) {
		section(`S4 — list of ${size.toLocaleString('en')}, ln-list — not equivalent DOM: windowed`, ...listTables(size, [WINDOWED]));
	}

	const firstList = `list${sizes[0]}`;
	section(`Extra nodes and attributes after creating ${sizes[0]} rows`, table(['Target', 'comments', 'empty text nodes', 'attributes'],
		targetsWith(firstList).filter(target => target !== WINDOWED).map(target => {
			const { failed, samples } = counting[target][firstList].create;
			if (failed) return [LABELS[target], 'failed', NONE, NONE];
			const { markers } = samples[0];
			return [LABELS[target], markers.comments, markers.emptyTexts, markers.attributes];
		})));

	const kb = bytes => (bytes / 1024).toFixed(1);
	section('S6 — mount and unmount 1,000 components',
		...['mount', 'unmount'].flatMap(phase => [`### ${phase}`, table(TIME_HEAD, targetsWith('pool').map(target => {
			const { samples, failed } = timing[target].pool.cycles;
			if (failed) return [LABELS[target], `failed: ${failed}`, ...Array(7).fill(NONE)];
			return [LABELS[target], ...summary(samples, s => s[phase].script), ...summary(samples, s => s[phase].total), roundSpread(samples, s => s[phase].script), samples.length];
		}))]),
		'### heap retained by the measured cycles, after forced GC',
		table(['Target', 'JS median (KB)', 'JS max (KB)', 'DOM median (KB)', 'DOM max (KB)', 'visits'], targetsWith('pool').map(target => {
			const { samples, failed } = timing[target].pool.heap;
			if (failed) return [LABELS[target], `failed: ${failed}`, ...Array(4).fill(NONE)];
			const js = samples.map(s => s.after.js - s.before.js);
			const dom = samples.map(s => s.after.dom - s.before.dom);
			return [LABELS[target], kb(median(js)), kb(Math.max(...js)), kb(median(dom)), kb(Math.max(...dom)), samples.length];
		})),
		'### effect runs when the source changes',
		table(['Target', 'while 1,000 are mounted', 'after unmount'], targetsWith('pool').map(target => {
			const { failed, changeWhileMounted, changeAfterUnmount } = counting[target].pool;
			if (failed) return [LABELS[target], `failed: ${failed}`, NONE];
			return [LABELS[target], changeWhileMounted.effect, changeAfterUnmount.effect];
		})));

	return `# Reactivity benchmark results\n\n${out.join('\n\n')}\n`;
}

// results/latest.json -> results/RESULTS.md, results/quick.json -> results/QUICK.md
export function writeReport(jsonFile) {
	const target = jsonFile.replace(/latest\.json$/, 'RESULTS.md').replace(/quick\.json$/, 'QUICK.md');
	writeFileSync(target, render(JSON.parse(readFileSync(jsonFile, 'utf8'))));
	return target;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	const file = join(import.meta.dirname, 'results', process.argv.includes('--quick') ? 'quick.json' : 'latest.json');
	if (!existsSync(file)) throw new Error(`Missing ${file}. Run the benchmark first.`);
	console.log(`wrote ${writeReport(file)}`);
}
