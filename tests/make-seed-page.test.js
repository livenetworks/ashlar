import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const fixtures = join(import.meta.dirname, 'fixtures', 'make-seed-page');
const data = join(import.meta.dirname, '..', 'demo', 'admin', 'data');
const documents = join(fixtures, 'documents.json');

// Keep the CLI's relative paths and package resolution intact, away from the real demo.
function runOn(t, fixture) {
	const root = mkdtempSync(join(import.meta.dirname, '.make-seed-page-'));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	const script = join(root, 'data', 'make-seed-page.mjs');
	const page = join(root, 'src', 'pages', 'table-seed.html');
	mkdirSync(join(root, 'data'));
	mkdirSync(join(root, 'src', 'pages'), { recursive: true });
	copyFileSync(join(data, 'make-seed-page.mjs'), script);
	copyFileSync(join(data, 'seed-format.json'), join(root, 'data', 'seed-format.json'));
	copyFileSync(documents, join(root, 'data', 'documents.json'));
	copyFileSync(join(fixtures, fixture), page);

	const before = readFileSync(page, 'utf8');
	const { status, stderr, error } = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
	assert.ifError(error);
	return { status, stderr, before, after: readFileSync(page, 'utf8') };
}

for (const fixture of ['nested.html', 'inline.html', 'fallback.html']) {
	test(`make-seed-page: refreshes only the active seed in ${fixture}`, (t) => {
		const { status, stderr, before, after } = runOn(t, fixture);
		assert.equal(status, 0, stderr);

		// The target is the only empty array in these fixtures.
		const [prefix, suffix] = before.split(/\[\s*\]/);
		assert.ok(after.startsWith(prefix));
		assert.ok(after.endsWith(suffix));
		const seed = after.slice(prefix.length, -suffix.length);
		assert.equal(seed.includes('<'), false);
		const records = JSON.parse(seed);
		const expected = JSON.parse(readFileSync(documents, 'utf8')).data;
		assert.equal(records.length, expected.length);
		for (const [i, input] of expected.entries()) {
			for (const [field, value] of Object.entries(input)) assert.deepEqual(records[i][field], value);
		}
	});
}

for (const fixture of ['no-store.html', 'duplicate-store.html', 'external.html', 'no-script.html', 'inert.html', 'executable.html', 'non-records.html']) {
	test(`make-seed-page: refuses to overwrite ${fixture}`, (t) => {
		const { status, stderr, before, after } = runOn(t, fixture);
		assert.equal(status, 1, stderr);
		assert.equal(after, before);
	});
}
