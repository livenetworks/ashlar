const ADJECTIVES = ['amber', 'brisk', 'calm', 'dense', 'early', 'faint', 'grand', 'hollow', 'ivory', 'jolly'];
const NOUNS = ['anchor', 'bridge', 'copper', 'delta', 'engine', 'fabric', 'garden', 'harbor', 'island', 'jacket'];

// mulberry32: same seed, same data, in every target.
export function createGenerator(seed) {
	let state = seed;
	let nextId = 1;

	function random(max) {
		state = (state + 0x6D2B79F5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) % max;
	}

	let serial = 0;
	// The serial makes every label unique: an update always changes the text.
	const label = () => `${ADJECTIVES[random(10)]} ${NOUNS[random(10)]} ${++serial}`;
	const row = () => ({ id: nextId++, label: label() });
	const rows = n => Array.from({ length: n }, row);

	return { label, row, rows };
}

// The harness model is flat; a target gets its own nested objects, so no target shares memory with the model.
export const toItem = row => ({ id: row.id, data: { label: row.label } });

export const PROP_KEYS = Array.from({ length: 10 }, (_, i) => `p${i}`);
export const CELL_KEYS = Array.from({ length: 1000 }, (_, i) => `c${i}`);
export const IDS = Array.from({ length: 1000 }, (_, i) => i + 1);
