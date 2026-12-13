import { a, b, c, d } from './a-d.js';
import { e, f } from './e-f.js';
import { g } from './g.js';
import { bindConsumerControls, h } from './h.js';
import { i } from './i.js';
import { bindInspectors } from './inspector.js';
import { j } from './j.js';
import { bindBench, k } from './k.js';

const { fill } = window.Ashlar;

const SCENARIOS = { a, b, c, d, e, f, g, h, i, j, k };
const results = {};

async function run(id) {
	const panel = document.getElementById('s-' + id);
	panel.setAttribute('data-verdict', 'running');
	let result;
	try {
		result = await SCENARIOS[id]();
	} catch (error) {
		result = { pass: false, observed: { error: error.message } };
	}
	fill(panel, result.observed);
	panel.setAttribute('data-verdict', result.pass ? 'pass' : 'fail');
	results[id] = result;
	return result;
}

async function runAll() {
	for (const id of Object.keys(SCENARIOS)) await run(id);
	return results;
}

document.getElementById('scenarios').addEventListener('click', e => {
	const button = e.target.closest('[data-run]');
	if (button) run(button.getAttribute('data-run'));
	else if (e.target.closest('#run-all')) runAll();
});

bindConsumerControls();
bindInspectors();
bindBench();
window.workspaceScenarios = { run, runAll, results };
