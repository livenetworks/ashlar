import { toItem, PROP_KEYS, CELL_KEYS, IDS } from './data.js';

// A scenario mounts one component and runs its steps in order. The model is what the
// page must show: an array of { id, label }, one per <li>.
// step = { name, plan(model) -> [nextModel, ...args], act(component, ...args) }

const replaceAt = (model, index, label) => model.map((row, i) => i === index ? { id: row.id, label } : row);

function listSteps(gen, n) {
	const mid = n >> 1;
	return [
		{
			name: 'create',
			plan: () => { const next = gen.rows(n); return [next, next.map(toItem)]; },
			act: (c, items) => c.set(items)
		},
		{
			name: 'updateOne',
			plan: model => { const label = gen.label(); return [replaceAt(model, mid, label), mid, label]; },
			act: (c, index, label) => c.updateOne(index, label)
		},
		{
			name: 'updateEvery10',
			plan: model => {
				const next = model.map((row, i) => i % 10 ? row : { id: row.id, label: gen.label() });
				return [next, next.filter((_, i) => i % 10 === 0).map(row => row.label)];
			},
			act: (c, labels) => c.updateEvery10(labels)
		},
		{
			name: 'swap',
			plan: model => {
				const next = model.slice();
				[next[1], next[n - 2]] = [next[n - 2], next[1]];
				return [next, 1, n - 2];
			},
			act: (c, a, b) => c.swap(a, b)
		},
		{
			name: 'prepend',
			plan: model => { const row = gen.row(); return [[row, ...model], toItem(row)]; },
			act: (c, item) => c.prepend(item)
		},
		{
			name: 'removeMiddle',
			plan: model => [model.toSpliced(mid, 1), mid],
			act: (c, index) => c.removeAt(index)
		},
		{
			name: 'append100',
			plan: model => { const rows = gen.rows(100); return [[...model, ...rows], rows.map(toItem)]; },
			act: (c, items) => c.append(items)
		},
		{
			// A refetch: every object is new, ids are kept, only the last label differs.
			name: 'replaceAll',
			plan: model => { const next = replaceAt(model, model.length - 1, gen.label()); return [next, next.map(toItem)]; },
			act: (c, items) => c.set(items)
		},
		{
			name: 'clear',
			plan: () => [[], []],
			act: (c, items) => c.set(items)
		}
	];
}

const cellsModel = value => CELL_KEYS.map(key => ({ id: key, label: value }));

export const SCENARIOS = {
	burstState: {
		component: 'value',
		initial: () => [{ id: 'value', label: 0 }],
		steps: () => [{
			name: 'burst',
			plan: ([row]) => [[{ id: 'value', label: row.label + 10000 }], 10000],
			act: (c, n) => c.burst(n)
		}]
	},
	burstAttribute: {
		component: 'attribute',
		initial: () => [{ id: 'value', label: 0 }],
		steps: () => [{
			name: 'burst',
			plan: ([row]) => [[{ id: 'value', label: row.label + 10000 }], 10000],
			act: (c, n) => c.burst(n)
		}]
	},
	fanOut: {
		component: 'fan',
		initial: () => IDS.map(id => ({ id, label: 0 })),
		steps: () => [{
			name: 'changeSource',
			plan: model => { const value = model[0].label + 1; return [model.map(row => ({ id: row.id, label: value })), value]; },
			act: (c, value) => c.setSource(value)
		}]
	},
	cells: {
		component: 'cells',
		initial: () => cellsModel(0),
		steps: () => [{
			name: 'changeOne',
			plan: model => { const value = model[500].label + 1; return [replaceAt(model, 500, value), 'c500', value]; },
			act: (c, key, value) => c.setCell(key, value)
		}]
	},
	chain: {
		component: 'chain',
		initial: () => [{ id: 'd', label: -1 }, { id: 'z', label: 0 }],
		steps: () => [
			{
				name: 'changeA',
				plan: ([d, z]) => [[{ id: 'd', label: d.label + 2 }, z]],
				act: c => c.incrementA()
			},
			{
				name: 'changeZ',
				plan: ([d, z]) => [[d, { id: 'z', label: z.label + 1 }]],
				act: c => c.incrementZ()
			}
		]
	},
	mixed: {
		component: 'mixed',
		initial: () => [...PROP_KEYS.map(id => ({ id, label: 0 })), ...IDS.slice(0, 100).map(id => ({ id, label: 'start' }))],
		steps: gen => [
			{
				name: 'burst1000',
				plan: model => {
					const tag = gen.label();
					const next = model.map(row => ({ ...row }));
					for (let i = 0; i < 1000; i++) next[i % 2 ? 10 + (i >> 1) % 100 : (i >> 1) % 10].label = `${tag}-${i}`;
					return [next, tag];
				},
				act: (c, tag) => c.burst(tag)
			},
			{
				name: 'netZero',
				plan: model => [model],
				act: c => c.netZero()
			}
		]
	},
	list: {
		component: 'list',
		initial: () => [],
		steps: listSteps
	}
};
