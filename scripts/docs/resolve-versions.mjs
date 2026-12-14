// git tags -> [{ id, ref, sha, latest, kind }]. Pure function of tags + docs-versions.json.
import { gitText, readConfig } from './lib.mjs';

const TAG = /^v(\d+)\.(\d+)\.(\d+)$/; // pre-release tags (v3.1.0-rc.1) never match

function tryRev(ref) {
	try { return gitText(['rev-parse', '--verify', '--quiet', ref + '^{commit}']); } catch { return null; }
}

export function resolveVersions({ working = false } = {}) {
	const cfg = readConfig();
	const groups = new Map();
	for (const tag of gitText(['tag', '--list', 'v*']).split('\n')) {
		const m = tag.match(TAG);
		if (!m || +m[1] < 3) continue; // documentation starts at 3.0
		const id = `${m[1]}.${m[2]}`;
		const patch = +m[3];
		if (!groups.has(id) || groups.get(id).patch < patch) groups.set(id, { id, ref: tag, patch });
	}
	for (const [id, ref] of Object.entries(cfg.overrides)) groups.set(id, { id, ref, patch: 0 });

	const versions = [...groups.values()]
		.map(({ id, ref }) => ({ id, ref, sha: tryRev(ref), kind: 'release' }))
		.filter((v) => v.sha)
		.sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }));
	if (versions.length) versions[0].latest = true;

	if (working) versions.push({ id: 'next', ref: 'working-copy', sha: 'working', kind: 'next', working: true });
	else if (cfg.next) {
		const sha = tryRev(cfg.next) || tryRev('HEAD');
		versions.push({ id: 'next', ref: cfg.next, sha, kind: 'next' });
	}
	return versions;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('resolve-versions.mjs')) {
	console.log(JSON.stringify(resolveVersions({ working: process.argv.includes('--working') }), null, 2));
}
