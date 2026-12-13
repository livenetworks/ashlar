// What the components report about themselves while a probe runs.
export const log = { runs: {}, seen: [] };

export function hit(name) {
	log.runs[name] = (log.runs[name] ?? 0) + 1;
	return log.runs[name];
}

// A self-writing effect gives up here, so an unguarded framework cannot hang the page.
export const CAP = 5000;

export const KEYS = ['f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9'];
