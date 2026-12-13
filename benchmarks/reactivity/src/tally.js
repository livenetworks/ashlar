// Counters for the counting pass. With __COUNT__ === false every increment is removed by the minifier.
export const tally = { render: 0, effect: 0, derived: 0, binding: 0 };

export function hit(value) {
	if (__COUNT__) tally.binding++;
	return value;
}

// Where user effects write, so a compiler cannot drop them.
export const sink = { last: null };

if (__COUNT__) globalThis.__hit = hit;
