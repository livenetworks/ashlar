import { hasDebugFlag } from './events.js';

// ─── Runaway-Loop Diagnostics (development only) ───────────
//
// A loop made of microtask rounds (a render that schedules itself, an effect that writes its own
// attribute) never lets the browser run another task, so a key that completes LIMIT rounds before the
// next task starts is a loop. This reports it. It never stops or delays anything.

// Vue gives up a flush after 100 recursive updates. A real chain (a, b, c; a render that asks for one
// follow-up render) takes single digits per key, so 100 leaves a wide margin.
const LIMIT = 100;

const _rounds = new Map();   // key -> Map(slot -> { count, round })
let _armed = false;

function _clear() {
	_rounds.clear();
	_armed = false;
}

// One round is one batcher flush or one callback of the shared attribute observer.
// null outside development: production pays this gate and nothing else.
export function beginRound() {
	return hasDebugFlag() ? {} : null;
}

// `key` is what ran (a render function, or an element), `slot` the attribute name of an effect ('' for a render).
// Several records of one observer callback carry the same `round` and count once.
export function noteRound(round, key, slot, tag) {
	let slots = _rounds.get(key);
	if (!slots) _rounds.set(key, slots = new Map());
	let cell = slots.get(slot);
	if (!cell) slots.set(slot, cell = { count: 0, round: null });
	if (cell.round === round) return;
	cell.round = round;

	// The next task cannot start before this one ends, which is when the counts stop meaning anything.
	if (!_armed) {
		_armed = true;
		setTimeout(_clear, 0);
	}

	if (++cell.count !== LIMIT) return;
	console.warn(slot
		? '[ashlar-core] ' + tag + ': the effect for "' + slot + '" ran ' + LIMIT + ' rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute.'
		: '[ashlar-core] A render function ran ' + LIMIT + ' rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.',
	key);
}
