import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Counting build only: wrap the value binding of a row, <span>{value}</span>, in __hit(), so
// "how many value bindings were evaluated" is measured the same way in Vue and Svelte.
// The timing build never uses this plugin.
function countBindings() {
	return {
		name: 'count-bindings',
		enforce: 'pre',
		transform(code, id) {
			if (!/\.(vue|svelte)$/.test(id)) return null;
			return code.replace(/<span>(\{\{?)(.+?)(\}\}?)<\/span>/g, '<span>$1 __hit($2) $3</span>');
		}
	};
}

export default defineConfig(({ mode }) => ({
	root: import.meta.dirname,
	plugins: [mode === 'counting' && countBindings(), vue(), svelte()],
	define: {
		__COUNT__: JSON.stringify(mode === 'counting'),
		__VUE_OPTIONS_API__: 'false',
		__VUE_PROD_DEVTOOLS__: 'false',
		__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
	},
	build: {
		outDir: `build/${mode}`,
		emptyOutDir: true,
		modulePreload: false,
		rollupOptions: {
			input: {
				ashlar: 'src/ashlar/main.js',
				vue: 'src/vue/main.js',
				svelte: 'src/svelte/main.js'
			},
			output: { entryFileNames: '[name].js' }
		}
	}
}));
