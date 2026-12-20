import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SCAN_DIRS = ['scripts', 'spa-starter', 'components', 'tests'];
const SCAN_EXTS = new Set(['.js', '.mjs', '.ts']);
const IMPORT_RE = /from\s+['"]sass-embedded['"]|require\(\s*['"]sass-embedded['"]\s*\)/;

function walk(dir, acc = []) {
	if (!fs.existsSync(dir)) return acc;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full, acc);
		else if (SCAN_EXTS.has(path.extname(entry.name))) acc.push(full);
	}
	return acc;
}

test('sass consistency: package.json uses pure-JS sass without sass-embedded', () => {
	const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
	assert.ok(pkg.devDependencies && pkg.devDependencies.sass, 'package.json devDependencies must include pure-JS "sass"');
	assert.equal(pkg.devDependencies['sass-embedded'], undefined, 'package.json devDependencies must not include "sass-embedded"');
	assert.equal(pkg.dependencies && pkg.dependencies['sass-embedded'], undefined, 'package.json dependencies must not include "sass-embedded"');
});

test('sass consistency: zero scripts, tests, spa-starter, or components import sass-embedded', () => {
	const offenders = [];
	for (const relDir of SCAN_DIRS) {
		for (const file of walk(path.join(REPO_ROOT, relDir))) {
			if (path.resolve(file) === __filename) continue;
			const content = fs.readFileSync(file, 'utf8');
			if (IMPORT_RE.test(content)) {
				offenders.push(path.relative(REPO_ROOT, file).replace(/\\/g, '/'));
			}
		}
	}
	assert.deepEqual(offenders, [], `Found unexpected sass-embedded imports: ${offenders.join(', ')}`);
});
