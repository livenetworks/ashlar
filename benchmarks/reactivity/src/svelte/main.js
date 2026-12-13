import { mount } from 'svelte';
import { expose } from '../harness.js';
import Value from './Value.svelte';
import Fan from './Fan.svelte';
import Cells from './Cells.svelte';
import Chain from './Chain.svelte';
import Mixed from './Mixed.svelte';
import List from './List.svelte';
import ListRaw from './ListRaw.svelte';
import Pool from './Pool.svelte';

const raw = document.documentElement.dataset.target === 'svelte-raw';
const COMPONENTS = { value: Value, fan: Fan, cells: Cells, chain: Chain, mixed: Mixed, list: raw ? ListRaw : List, pool: Pool };

expose({ mount: (name, host) => mount(COMPONENTS[name], { target: host }) });
