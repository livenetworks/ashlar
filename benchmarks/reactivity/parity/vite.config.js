import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// mode is "production" or "development"; parity.mjs sets NODE_ENV to match, which is what
// selects the production or the development code of Vue and Svelte.
export default defineConfig(({ mode }) => ({
	root: import.meta.dirname,
	plugins: [
		vue(),
		// Box is also published as a custom element, which Svelte needs a compiler option for.
		svelte({ dynamicCompileOptions: ({ filename }) => filename.endsWith('Box.svelte') ? { customElement: true } : undefined })
	],
	define: {
		__VUE_OPTIONS_API__: 'false',
		__VUE_PROD_DEVTOOLS__: 'false',
		__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
	},
	build: {
		outDir: `../build/parity-${mode}`,
		emptyOutDir: true,
		modulePreload: false,
		rollupOptions: {
			input: { ashlar: 'ashlar/main.js', vue: 'vue/main.js', svelte: 'svelte/main.js' },
			output: { entryFileNames: '[name].js' }
		}
	}
}));
