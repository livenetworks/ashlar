// Counters and recorders. This module only observes; it never schedules a
// component render and never writes an attribute.
//
// Where it could disturb a measurement, and what prevents it:
// - bump() costs one WeakMap lookup per call. It adds time, not order.
// - Panels repaint inside an animation frame and that repaint makes DOM records
//   of its own. Panels sit outside the stages, and hold(true) stops them while
//   checks run.
// - Counters are keyed weakly, so a counted element can still be collected.
// - records() keeps node references only until its caller drops the result.
import { fill } from '../../../../components/ln-core/index.js';

const counts = new WeakMap();
const panels = [];
let tracer = null;
let held = false;
let queued = false;

export function bump(key, name, by = 1) {
	let own = counts.get(key);
	if (!own) counts.set(key, own = {});
	own[name] = (own[name] || 0) + by;
	if (tracer) tracer(key, name);
	repaint();
}

export function count(key, name) {
	const own = counts.get(key);
	return (own && own[name]) || 0;
}

// One macrotask later every microtask has run: batched renders, attribute
// effects, and whatever those two scheduled in turn.
export const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));
export const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
export const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

// How much each named counter grew while `act` ran and settled.
export async function measure(key, names, act) {
	const before = names.map(name => count(key, name));
	await act();
	await nextTask();
	return Object.fromEntries(names.map((name, i) => [name, count(key, name) - before[i]]));
}

// childList records produced under `target` while `act` ran and settled.
export async function records(target, act) {
	const list = [];
	const observer = new MutationObserver(found => list.push(...found));
	observer.observe(target, { childList: true, subtree: true });
	await act();
	await nextTask();
	observer.disconnect();
	return list;
}

// Calls `fn(key, name)` on every bump until it is called with null.
export function trace(fn) {
	tracer = fn;
}

// â”€â”€â”€ Live panels â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function panel(el, read) {
	panels.push({ el, read });
	repaint();
}

export function countRecords(stage) {
	new MutationObserver(found => bump(stage, 'records', found.length))
		.observe(stage, { childList: true, attributes: true, characterData: true, subtree: true });
}

export function hold(on) {
	held = on;
	if (!on) repaint();
}

export function repaint() {
	if (held || queued || !panels.length) return;
	queued = true;
	requestAnimationFrame(() => {
		queued = false;
		if (!held) panels.forEach(({ el, read }) => fill(el, read()));
	});
}
