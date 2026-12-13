import { check, rate } from '../runner.js';
import { deliveriesTo, live, records, reset, seeded, storeOf, writersOf, writes } from '../shared-store.js';
import { scenario, textOf } from '../stage.js';

const [creator, updater] = writersOf(live);
const [seedWriter] = writersOf(seeded);
const viewOf = selector => live.views.find(el => el.matches(selector));
const views = {
	list: live.list,
	options: viewOf('[data-ashlar-options]'),
	total: viewOf('[data-ashlar-stat]:not([data-ashlar-stat-filter])'),
	open: viewOf('[data-ashlar-stat-filter]')
};
const eachView = read => Object.fromEntries(Object.entries(views).map(([name, el]) => [name, read(el)]));
const every = (o, n) => Object.keys(views).every(name => o[name] === n);
const rowsOf = target => Array.from(target.list.querySelectorAll('[data-ashlar-item]'));

const burst = () => {
	for (let i = 1; i <= 10; i++) creator.request('create', { data: { name: 'burst ' + i, status: 'open' } });
};

let renames = 0;

// Renames the first record, then reads it from the store and from the list.
async function rename(target, writer) {
	const [{ id }] = await records(target);
	const name = 'renamed ' + (++renames);
	await writes(target, 1, () => writer.request('update', { id, data: { name } }));
	const row = rowsOf(target).find(el => el.getAttribute('data-ashlar-item-id') === String(id));
	return { written: name, stored: (await storeOf(target).getById(id)).name, shown: textOf(row, 'name') };
}

const compared = { live: { stored: '', shown: '' }, seeded: { stored: '', shown: '' } };

scenario('g', {
	controls: {
		burst,
		hidden: async () => {
			const [first] = await records(live);
			if (first) updater.request('update', { id: first.id, data: { memo: String(Date.now()) } });
		},
		clear: async () => {
			const ids = (await records(live)).map(record => record.id);
			if (ids.length) creator.request('bulk-delete', { ids });
		},
		'rename-live': async () => {
			if ((await records(live)).length) compared.live = await rename(live, updater);
		},
		'rename-seeded': async () => { compared.seeded = await rename(seeded, seedWriter); }
	},
	read: () => ({
		...eachView(deliveriesTo),
		liveStored: compared.live.stored,
		liveShown: compared.live.shown,
		seededStored: compared.seeded.stored,
		seededShown: compared.seeded.shown
	})
});

async function deliveries(expected, act) {
	const before = eachView(deliveriesTo);
	await writes(live, expected, act);
	const after = eachView(deliveriesTo);
	return Object.fromEntries(Object.keys(views).map(name => [name, after[name] - before[name]]));
}

check('G1', async () => {
	await reset(0);
	await writes(live, 1, () => creator.request('create', { data: { name: 'first', status: 'open' } }));
	return {
		list: rowsOf(live).length,
		options: views.options.querySelectorAll('option:not([value=""])').length,
		total: Number(views.total.textContent),
		open: Number(views.open.textContent)
	};
}, o => rate(every(o, 1), o.list === 1));

check('G2', async () => {
	const [{ id }] = await reset(1);
	await writes(live, 2, () => {
		creator.request('update', { id, data: { name: 'from writer one' } });
		updater.request('update', { id, data: { status: 'done' } });
	});
	const { name, status } = await storeOf(live).getById(id);
	return { name, status };
}, o => rate(o.name === 'from writer one' && o.status === 'done'));

check('G3', async () => {
	await reset(0);
	const seen = await deliveries(10, burst);
	return { ...seen, rows: rowsOf(live).length };
}, o => rate(o.rows === 10 && every(o, 1), o.rows === 10));

check('G4', async () => {
	const [{ id }] = await reset(3);
	return deliveries(1, () => updater.request('update', { id, data: { memo: 'shown nowhere' } }));
}, o => rate(every(o, 0)));

check('G5', async () => {
	const [{ id }] = await reset(3);
	const before = new Set(rowsOf(live));
	await writes(live, 1, () => updater.request('update', { id, data: { memo: 'shown nowhere' } }));
	return { rows: rowsOf(live).length, kept: rowsOf(live).filter(row => before.has(row)).length };
}, o => rate(o.kept === o.rows, o.kept > 0));

const inStep = ({ written, stored, shown }) => ({ stored: stored === written, shown: shown === written });

check('G6', async () => {
	await reset(1);
	return inStep(await rename(live, updater));
}, o => rate(o.stored && o.shown));

check('G7', async () => inStep(await rename(seeded, seedWriter)), o => rate(o.stored && o.shown));
