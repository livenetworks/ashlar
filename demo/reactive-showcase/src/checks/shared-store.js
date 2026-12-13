// Drives one coordinator + store pair through documented request events and
// counts what the coordinator delivers to each view.
import { bump, count, pause } from './instruments.js';

const DELIVERIES = ['ashlar-list:set-data', 'ashlar-options:set-data', 'ashlar-stat:set-count'];
const WRITTEN = ['ashlar-data-store:created', 'ashlar-data-store:updated', 'ashlar-data-store:deleted'];
const TIMEOUT = 5000;

function pair(name) {
	const module = document.getElementById(name + '-module');
	const views = Array.from(document.querySelectorAll(
		'[data-ashlar-list-source="' + name + '"], [data-ashlar-options="' + name + '"], [data-ashlar-stat="' + name + '"]'
	));
	views.forEach(view => DELIVERIES.forEach(type => {
		view.addEventListener(type, () => bump(view, 'deliveries'));
	}));
	return { name, module, views, list: views.find(view => view.matches('[data-ashlar-list-source]')) };
}

export const live = pair('rx-live');
export const seeded = pair('rx-seeded');

export const storeOf = target => document.getElementById(target.name + '-store').ashlarDataStore;
export const writersOf = target => Array.from(document.querySelectorAll('[data-ashlar-rx-writer="' + target.module.id + '"]'), el => el.ashlarRxWriter);
export const deliveriesTo = view => count(view, 'deliveries');

const sum = target => target.views.reduce((all, view) => all + deliveriesTo(view), 0);

// Resolves after `expected` writes are stored and the views have gone quiet.
export async function writes(target, expected, act) {
	await new Promise((resolve, reject) => {
		let left = expected;
		const stop = settle => {
			clearTimeout(timer);
			WRITTEN.forEach(type => target.module.removeEventListener(type, onWritten));
			target.module.removeEventListener('ashlar-data-store:mutation-error', onError);
			settle();
		};
		const onWritten = () => { if (--left === 0) stop(resolve); };
		const onError = e => stop(() => reject(e.detail.error));
		const timer = setTimeout(() => stop(() => reject(new Error('store did not answer'))), TIMEOUT);
		WRITTEN.forEach(type => target.module.addEventListener(type, onWritten));
		target.module.addEventListener('ashlar-data-store:mutation-error', onError);
		act();
	});
	let seen;
	do {
		seen = sum(target);
		await pause(100);
	} while (seen !== sum(target));
}

export const records = async target => (await storeOf(target).getAll()).data;

// Empties the live store through the coordinator, then creates `size` records.
export async function reset(size) {
	const [writer] = writersOf(live);
	const ids = (await records(live)).map(record => record.id);
	if (ids.length) await writes(live, 1, () => writer.request('bulk-delete', { ids }));
	if (!size) return [];
	await writes(live, size, () => {
		for (let i = 1; i <= size; i++) writer.request('create', { data: { name: 'record ' + i, status: 'open' } });
	});
	return records(live);
}
