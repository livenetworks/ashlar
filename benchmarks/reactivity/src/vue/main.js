import { createApp } from 'vue';
import { hit } from '../tally.js';
import { expose } from '../harness.js';
import Value from './Value.vue';
import Fan from './Fan.vue';
import Cells from './Cells.vue';
import Chain from './Chain.vue';
import Mixed from './Mixed.vue';
import List from './List.vue';
import Pool from './Pool.vue';

const COMPONENTS = { value: Value, fan: Fan, cells: Cells, chain: Chain, mixed: Mixed, list: List, pool: Pool };

expose({
	mount(name, host) {
		const app = createApp(COMPONENTS[name]);
		if (__COUNT__) app.config.globalProperties.__hit = hit;
		return app.mount(host);
	}
});
