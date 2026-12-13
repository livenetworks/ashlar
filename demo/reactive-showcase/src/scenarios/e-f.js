import { all, one, request, sameList, settled, storeOf, until } from './lib.js';

const START = ['Alpha', 'Beta', 'Gamma'];
const FINAL = ['Alpha', 'Beta (edited)', 'Burst 1', 'Burst 2', 'Burst 3', 'Burst 4', 'Burst 5', 'Delta'];

const namesOf = async store => (await store.getAll({})).data.map(record => record.name).sort();
const listNames = prefix => all('[data-ashlar-list="' + prefix + '"] [data-ashlar-item] [data-ashlar-field="name"]').map(el => el.textContent).sort();

// The same script runs against a store that started from an inline seed and one that started empty.
async function crud(prefix) {
	const module = document.getElementById(prefix + '-module');
	const store = storeOf(prefix + '-store');
	await store.ready;

	let started = 'seed';
	if (!sameList(await namesOf(store), START)) {
		started = 'created';
		for (const record of (await store.getAll({})).data) request(module, 'delete', { id: record.id });
		await until(async () => (await namesOf(store)).length === 0, prefix + ' emptied');
		for (const name of START) request(module, 'create', { data: { name, status: 'open' } });
		await until(async () => sameList(await namesOf(store), START), prefix + ' started');
	}
	await settled().catch(() => {});

	const find = async name => (await store.getAll({})).data.find(record => record.name === name);
	request(module, 'update', { id: (await find('Beta')).id, data: { name: 'Beta (edited)' } });
	request(module, 'delete', { id: (await find('Gamma')).id });
	request(module, 'create', { data: { name: 'Delta', status: 'open' } });
	for (let index = 1; index <= 5; index++) request(module, 'create', { data: { name: 'Burst ' + index, status: 'open' } });
	request(module, 'update', { id: (await find('Alpha')).id, data: { status: 'done' } });

	await until(async () => sameList(await namesOf(store), FINAL), prefix + ' final names');
	await until(() => sameList(listNames(prefix), FINAL) && one('[data-ashlar-stat="' + prefix + '"]').textContent === String(FINAL.length), prefix + ' list and counter');

	return {
		started,
		finalNames: (await namesOf(store)).join(', '),
		listNames: listNames(prefix).join(', '),
		counter: one('[data-ashlar-stat="' + prefix + '"]').textContent,
		alphaStatus: (await find('Alpha')).status
	};
}

const verdict = result => sameList(result.finalNames.split(', '), FINAL) && sameList(result.listNames.split(', '), FINAL)
	&& result.counter === String(FINAL.length) && result.alphaStatus === 'done';

// E. Store seeded from inline JSON.
export async function e() {
	const result = await crud('compare-seeded');
	return { pass: verdict(result), observed: result };
}

// F. Store that started empty. Same script, same expected result.
export async function f() {
	const result = await crud('compare-empty');
	return { pass: verdict(result), observed: result };
}
