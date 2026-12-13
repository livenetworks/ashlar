import { clearQuery, computedCount, one, request, rowOf, settled, taskById, tasksModule, until, watch } from './lib.js';

const SIZES = [1, 10, 100];
const IDS = Array.from({ length: 24 }, (_, index) => 't-' + String(index + 1).padStart(2, '0'));
let runs = 0;

const rowOfNode = node => (node.nodeType === 1 ? node : node.parentElement)?.closest('[data-ashlar-item]');

async function measure(size) {
	await clearQuery();
	runs++;
	const list = one('#task-list');
	const store = watch(one('#tasks-store'), ['ashlar-data-store:updated']);
	const listEvents = watch(list, ['ashlar-list:set-data', 'ashlar-list:rendered']);
	const statistics = watch(one('#task-statistics'), ['ashlar-task-statistics:set-tasks']);
	const activity = watch(one('#task-activity'), ['ashlar-task-activity:set-entries']);

	const dom = { created: 0, removed: 0, changed: 0 };
	const tally = records => {
		for (const record of records) {
			if (record.type === 'childList') {
				dom.created += [...record.addedNodes].filter(node => node.matches?.('[data-ashlar-item]')).length;
				dom.removed += [...record.removedNodes].filter(node => node.matches?.('[data-ashlar-item]')).length;
			} else if (rowOfNode(record.target)) {
				dom.changed++;
			}
		}
	};
	const observer = new MutationObserver(tally);
	observer.observe(one('[data-ashlar-list-body]', list), { childList: true, subtree: true, attributes: true, characterData: true });
	const computedBefore = computedCount();

	// N writes in one synchronous block, spread over the 24 tasks.
	const written = new Map();
	for (let index = 0; index < size; index++) {
		const id = IDS[index % IDS.length];
		const note = 'batch ' + runs + '.' + size + '.' + index;
		written.set(id, note);
		request(tasksModule(), 'update', { id, data: { note } });
	}

	const storeHolds = async () => {
		for (const [id, note] of written) if ((await taskById(id)).note !== note) return false;
		return true;
	};
	await until(storeHolds, 'every write stored');
	await settled();
	tally(observer.takeRecords());
	observer.disconnect();
	for (const watcher of [store, listEvents, statistics, activity]) watcher.stop();

	const domHolds = [...written].every(([id, note]) => one('input', rowOf(id)).value === note);
	const result = {
		['b' + size + 'Requests']: size,
		['b' + size + 'StoreWrites']: store.counts['ashlar-data-store:updated'],
		['b' + size + 'ListDeliveries']: listEvents.counts['ashlar-list:set-data'],
		['b' + size + 'Rendered']: listEvents.counts['ashlar-list:rendered'],
		['b' + size + 'StatisticsDeliveries']: statistics.counts['ashlar-task-statistics:set-tasks'],
		['b' + size + 'StatisticsRuns']: computedCount() - computedBefore,
		['b' + size + 'ActivityDeliveries']: activity.counts['ashlar-task-activity:set-entries'],
		['b' + size + 'RowsCreated']: dom.created,
		['b' + size + 'RowsRemoved']: dom.removed,
		['b' + size + 'RowMutations']: dom.changed,
		['b' + size + 'Correct']: (await storeHolds()) && domHolds
	};

	for (const id of written.keys()) request(tasksModule(), 'update', { id, data: { note: '' } });
	await until(async () => {
		for (const id of written.keys()) if ((await taskById(id)).note !== '') return false;
		return true;
	}, 'notes restored');
	await settled();
	return result;
}

// I. N writes in one block. Every counter counts exactly what its heading says.
export async function i() {
	const observed = {};
	let pass = true;
	for (const size of SIZES) {
		const result = await measure(size);
		Object.assign(observed, result);
		pass = pass
			&& result['b' + size + 'Correct'] === true
			&& result['b' + size + 'StoreWrites'] === size
			&& result['b' + size + 'RowsCreated'] === 0
			&& result['b' + size + 'RowsRemoved'] === 0
			&& (size === 1 || result['b' + size + 'ListDeliveries'] < size);
	}
	return { pass, observed };
}
