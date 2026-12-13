import { cloneTemplate, fill, renderList } from '../../../../components/core/index.js';
import { hold, nextTask } from './instruments.js';

const registry = new Map();
const summary = document.getElementById('summary');
const bench = document.getElementById('bench');
let running = null;

// `observe` returns the observed values, or null when this browser cannot
// measure them. `judge` sees only those values, so a verdict is always computed.
export function check(id, observe, judge) {
	registry.set(id, { observe, judge });
}

export function rate(full, some) {
	if (full) return 'supported';
	return some ? 'partial' : 'missing';
}

// Puts a fresh copy of a template on the bench and waits for the library to
// initialise it. The bench is emptied after every check.
export async function mount(template) {
	const root = cloneTemplate(template, 'reactive-showcase').firstElementChild;
	bench.append(root);
	await nextTask();
	return root;
}

const items = () => Array.from(document.querySelectorAll('[data-check]'));

async function runOne(id) {
	const { observe, judge } = registry.get(id);
	try {
		const observed = await observe();
		if (observed === null) return { id, state: 'unmeasured', verdict: null, observed: {} };
		return { id, state: 'measured', verdict: judge(observed), observed };
	} catch (error) {
		console.error('[reactive-showcase] check ' + id, error);
		return { id, state: 'failed', verdict: null, observed: {}, error: String(error) };
	} finally {
		bench.replaceChildren();
		await nextTask();
	}
}

function show(item, result) {
	// fill() leaves keys that are missing from the result alone, so old values are cleared by hand.
	item.querySelectorAll('dd [data-ashlar-field]').forEach(el => { el.textContent = ''; });
	const word = result.verdict || result.state;
	item.setAttribute('data-verdict', word);
	fill(item, { ...result.observed, verdict: word });
}

export function showSummary(results) {
	const rows = items().map(item => {
		const id = item.getAttribute('data-check');
		const result = results.find(r => r.id === id);
		return {
			id,
			title: item.querySelector('h4').textContent,
			verdict: result && (result.verdict || result.state)
		};
	});
	renderList(summary.querySelector('tbody'), rows, 'summary-row', row => row.id, (el, row) => {
		if (row.verdict) el.setAttribute('data-verdict', row.verdict);
		fill(el, row);
	}, 'reactive-showcase');
}

function showStatus(phase, results = []) {
	const total = word => results.filter(r => (r.verdict || r.state) === word).length;
	summary.setAttribute('aria-busy', String(phase === 'running'));
	summary.querySelectorAll('[data-phase]').forEach(el => {
		el.hidden = el.getAttribute('data-phase') !== phase;
	});
	fill(summary.querySelector('[role="status"]'), {
		total: results.length,
		supported: total('supported'),
		partial: total('partial'),
		missing: total('missing'),
		unmeasured: total('unmeasured'),
		failed: total('failed')
	});
}

async function runAll() {
	const focused = document.activeElement;
	const results = [];
	showStatus('running');
	hold(true);
	for (const item of items()) {
		const result = await runOne(item.getAttribute('data-check'));
		results.push(result);
		show(item, result);
	}
	hold(false);
	showSummary(results);
	showStatus('done', results);
	if (focused) focused.focus({ preventScroll: true });
	return results;
}

// A second call while a run is in progress joins that run.
export function run() {
	if (!running) running = runAll().finally(() => { running = null; });
	return running;
}
