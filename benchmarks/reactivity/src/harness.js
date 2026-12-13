import { SCENARIOS } from './scenarios.js';
import { createGenerator, IDS } from './data.js';
import { tally } from './tally.js';

const SEED = 20261211;
// Far more turns than any batcher -> render -> MutationObserver -> init chain needs.
const MICROTASK_TURNS = 100;
const channel = new MessageChannel();

function macrotask() {
	return new Promise(resolve => {
		channel.port1.onmessage = resolve;
		channel.port2.postMessage(null);
	});
}

// Microtasks are first in, first out, so N turns outlast any chain of N queued callbacks.
// Control never returns to the event loop, so no frame can be rendered inside a measurement.
async function drainMicrotasks() {
	for (let i = 0; i < MICROTASK_TURNS; i++) await null;
}

// Let the frame owed to the previous op finish, then leave it.
async function settle() {
	await new Promise(resolve => requestAnimationFrame(resolve));
	await macrotask();
}

async function time(act) {
	await settle();
	const start = performance.now();
	act();
	const sync = performance.now();
	await drainMicrotasks();
	const script = performance.now();
	globalThis.__layout = document.body.offsetHeight; // forces style + layout
	const total = performance.now();
	return { sync: sync - start, script: script - start, total: total - start };
}

async function count(host, act) {
	const dom = { records: 0, added: 0, removed: 0, text: 0, attributes: 0 };
	const read = records => {
		for (const record of records) {
			dom.records++;
			if (record.type === 'characterData') dom.text++;
			if (record.type === 'attributes') dom.attributes++;
			for (const node of record.addedNodes) node.nodeType === 1 ? dom.added++ : dom.text++;
			for (const node of record.removedNodes) if (node.nodeType === 1) dom.removed++;
		}
	};
	await settle();
	for (const key in tally) tally[key] = 0;
	const observer = new MutationObserver(read);
	observer.observe(host, { childList: true, subtree: true, characterData: true, attributes: true });
	act();
	await drainMicrotasks();
	const measured = { ...dom, ...tally };
	await macrotask();
	read(observer.takeRecords());
	observer.disconnect();
	const late = Object.entries({ ...dom, ...tally }).some(([key, value]) => measured[key] !== value);
	if (late) throw new Error('work continued after the measured window');
	return measured;
}

// aria-hidden rows are the spacers of the windowed list.
const rowsIn = host => [...host.querySelectorAll('li:not([aria-hidden])')];
const idOf = li => li.firstElementChild.textContent;

// null when the page shows the model, otherwise the first difference.
function mismatch(host, model, windowed) {
	const shown = rowsIn(host).map(li => li.textContent);
	const wanted = model.map(row => `${row.id} ${row.label}`);
	const complete = windowed ? Boolean(shown.length) === Boolean(wanted.length) : shown.length === wanted.length;
	if (!complete) return `${shown.length} rows shown, ${wanted.length} expected`;
	const index = shown.findIndex((line, i) => line !== wanted[i]);
	return index < 0 ? null : `row ${index}: "${shown[index]}" shown, "${wanted[index]}" expected`;
}

// Row identity, and focus inside row 3, which no list step changes, moves or removes.
function watchRows(host) {
	const before = new Map(rowsIn(host).map(li => [idOf(li), li]));
	const focused = rowsIn(host)[3]?.lastElementChild;
	if (focused) {
		focused.tabIndex = -1;
		focused.focus();
	}
	return () => {
		const survivors = rowsIn(host).filter(li => before.has(idOf(li)));
		if (!survivors.length) return { sameNode: null, focusKept: null };
		return {
			sameNode: survivors.every(li => before.get(idOf(li)) === li),
			focusKept: document.activeElement === focused
		};
	};
}

// What a target leaves in the DOM besides the specified markup.
function markersIn(host) {
	const walker = document.createTreeWalker(host, NodeFilter.SHOW_ALL);
	const markers = { comments: 0, emptyTexts: 0, attributes: 0 };
	while (walker.nextNode()) {
		const node = walker.currentNode;
		if (node.nodeType === 8) markers.comments++;
		if (node.nodeType === 3 && !node.data) markers.emptyTexts++;
		if (node.nodeType === 1) markers.attributes += node.attributes.length;
	}
	return markers;
}

export function expose(adapter) {
	const host = document.getElementById('app');
	let pool;

	// Both passes walk the same steps and check the page after each one.
	async function walk({ scenario, size, only, windowed }, cycles, observe) {
		const spec = SCENARIOS[scenario];
		const component = await adapter.mount(spec.component, host);
		await settle();
		let model = spec.initial();
		const steps = spec.steps(createGenerator(SEED), size).filter(step => !only || only.includes(step.name));
		const results = Object.fromEntries(steps.map(step => [step.name, { samples: [] }]));

		for (let cycle = 0; cycle < cycles; cycle++) {
			globalThis.gc();
			for (const step of steps) {
				let failed = mismatch(host, model, windowed);
				if (!failed) {
					const [next, ...args] = step.plan(model);
					model = next;
					try {
						results[step.name].samples.push(await observe(() => step.act(component, ...args)));
						failed = mismatch(host, model, windowed);
					} catch (error) {
						failed = error.message;
					}
				}
				if (failed) {
					// Later steps would start from a wrong page, so the whole visit gets no numbers.
					for (const name in results) results[name] = { failed: `${step.name}: ${failed}`, samples: [] };
					return results;
				}
			}
		}
		return results;
	}

	function checkPool(expected) {
		const shown = rowsIn(host).length;
		if (shown !== expected) throw new Error(`${shown} components mounted, ${expected} expected`);
	}

	globalThis.bench = {
		async timing(options) {
			const results = await walk(options, options.warmup + options.samples, time);
			for (const name in results) results[name].samples.splice(0, options.warmup);
			return results;
		},

		counting(options) {
			return walk(options, 1, async act => {
				const rows = options.scenario === 'list' ? watchRows(host) : () => ({});
				const measured = await count(host, act);
				const identity = rows();
				host.querySelector('[tabindex]')?.removeAttribute('tabindex');
				return { ...measured, ...identity, markers: markersIn(host) };
			});
		},

		async poolTiming(cycles) {
			pool ??= await adapter.mount('pool', host);
			const samples = [];
			for (let i = 0; i < cycles; i++) {
				const mount = await time(() => pool.set(IDS));
				checkPool(IDS.length);
				const unmount = await time(() => pool.set([]));
				checkPool(0);
				samples.push({ mount, unmount });
			}
			return samples;
		},

		async poolCounting() {
			pool ??= await adapter.mount('pool', host);
			const mount = await count(host, () => pool.set(IDS));
			checkPool(IDS.length);
			const changeWhileMounted = await count(host, () => pool.changeSource());
			const unmount = await count(host, () => pool.set([]));
			checkPool(0);
			const changeAfterUnmount = await count(host, () => pool.changeSource());
			return { mount, changeWhileMounted, unmount, changeAfterUnmount };
		},

		// The cost of measuring an operation that does nothing.
		async floor(n) {
			const samples = [];
			for (let i = 0; i < n; i++) samples.push(await time(() => {}));
			return samples;
		},

		registrations: () => globalThis.lnCore?._lifecycleRegistry?.length ?? null
	};
}
