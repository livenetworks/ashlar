import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass-embedded';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

test('inline phrasing tokens: _tokens.scss defines relative em/unitless code, small, and step line-heights', () => {
	const tokensPath = path.join(REPO_ROOT, 'theme/config/_tokens.scss');
	const tokensScss = fs.readFileSync(tokensPath, 'utf8');

	assert.match(tokensScss, /--text-inline-code:\s*0\.875em;/);
	assert.match(tokensScss, /--lh-inline-code:\s*1;/);
	assert.match(tokensScss, /--code-padding-y:\s*0\.125em;/);
	assert.match(tokensScss, /--code-padding-x:\s*0\.3em;/);
	assert.match(tokensScss, /--text-inline-small:\s*0\.875em;/);

	for (const step of ['xs', 'sm', 'base', 'lg', 'xl', '2xl']) {
		assert.match(
			tokensScss,
			new RegExp(`--lh-${step}:\\s*[^;]+;`),
			`_tokens.scss must define --lh-${step}`
		);
	}
});

test('compiled ashlar-theme.scss: code uses relative primitives and .prose code preserves relative scaling', () => {
	const themeEntry = path.join(REPO_ROOT, 'theme/ashlar-theme.scss');
	const compiled = sass.compile(themeEntry, {
		loadPaths: [path.join(REPO_ROOT, 'theme')]
	});
	const css = compiled.css;

	const codeMatch = css.match(/(?:^|\n)code\s*\{([\s\S]*?)\n\}/);
	assert.ok(codeMatch, 'compiled CSS must contain top-level code rule');
	const codeRule = codeMatch[1];

	assert.match(codeRule, /--font-size:\s*var\(--text-inline-code\);/);
	assert.match(codeRule, /font-size:\s*var\(--font-size\);/);
	assert.match(codeRule, /--line-height:\s*var\(--lh-inline-code\);/);
	assert.match(codeRule, /line-height:\s*var\(--line-height\);/);
	assert.doesNotMatch(codeRule, /0\.875rem|1\.25rem/);

	const proseCodeMatch = css.match(/\.prose\s+code\s*\{([\s\S]*?)\n\}/);
	assert.ok(proseCodeMatch, 'compiled CSS must contain .prose code rule');
	const proseCodeRule = proseCodeMatch[1];

	assert.doesNotMatch(
		proseCodeRule,
		/var\(--text-body-sm\)|var\(--lh-body-sm\)|font-size:/,
		'.prose code must inherit relative font-size/line-height from base code'
	);
});
