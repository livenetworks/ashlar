import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const svg = readFileSync(resolve(root, 'assets/brand/ashlar-logo.svg'), 'utf8');

const targets = [
	'assets/brand/favicon.svg',
	'demo/assets/favicon.svg',
	'favicon.svg',
	'demo/favicon.svg',
	'demo/admin/favicon.svg',
	'ashlar-logo.svg',
	'demo/assets/ashlar-logo.svg',
	'demo/admin/ashlar-logo.svg'
];

for (const target of targets) {
	writeFileSync(resolve(root, target), svg, 'utf8');
}

console.log(`Generated SVG favicons and logos across ${targets.length} targets.`);
