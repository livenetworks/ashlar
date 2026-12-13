// Run: node demo/reactive-showcase/build.mjs
// The output in dist/ is committed: the server only pulls, it never builds.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import * as sass from 'sass-embedded';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'dist');

await build({
	configFile: false,
	root: here,
	logLevel: 'warn',
	build: {
		outDir: out,
		emptyOutDir: true,
		lib: {
			entry: join(here, 'src/main.js'),
			name: 'ReactiveShowcaseBundle',
			formats: ['iife'],
			fileName: () => 'showcase.js'
		}
	}
});

writeFileSync(join(out, 'showcase.css'), sass.compile(join(here, 'showcase.scss'), { style: 'compressed' }).css);
console.log('[reactive-showcase] built → dist/showcase.js, dist/showcase.css');
