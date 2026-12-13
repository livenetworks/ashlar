import { all, one, request, storeOf, until } from './lib.js';

const SIZES = [100, 1000, 10000];
const KINDS = ['normal', 'windowed'];

const pad = number => String(number).padStart(5, '0');
const panelOf = kind => one('[data-bench="' + kind + '"]');
const moduleOf = kind => document.getElementById('bench-' + kind + '-module');

// The stores outlive the page, so an id must not come back after a reload: the old records are deleted by id.
function recordsOf(count) {
	const stamp = Date.now();
	return Array.from({ length: count }, (_, index) => ({ id: 'b' + stamp + '-' + pad(index), name: 'Record ' + pad(index), group: 'Group ' + (index % 10) }));
}

// Resolves with the time of the first ashlar-list:rendered after `from` whose total matches.
function renderedWith(list, total, timeout = 60000) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => { list.removeEventListener('ashlar-list:rendered', onRendered); reject(new Error('Timed out: list never reported ' + total)); }, timeout);
		function onRendered(e) {
			if (e.detail.total !== total) return;
			clearTimeout(timer);
			list.removeEventListener('ashlar-list:rendered', onRendered);
			resolve(performance.now());
		}
		list.addEventListener('ashlar-list:rendered', onRendered);
	});
}

// A new list first shows what its store already holds; that render is waited for, so it is not timed as the new one.
async function mount(kind) {
	const panel = panelOf(kind);
	const target = one('[data-bench-mount]', panel);
	if (!target.firstElementChild) {
		let served = false;
		target.addEventListener('ashlar-list:rendered', () => { served = true; }, { once: true });
		target.append(one('[data-bench-template]', panel).content.cloneNode(true));
		await until(() => served, 'first render of the ' + kind + ' list');
	}
	return one('[data-ashlar-list]', target);
}

// Scrolls the list to its end and back to the top; true when the last record came on screen.
async function reachesEnd(kind, count) {
	const box = one('[data-bench-mount]', panelOf(kind));
	const lastOnScreen = () => {
		box.scrollTop = box.scrollHeight;
		const name = all('[data-ashlar-item] [data-ashlar-field="name"]', box).pop();
		return name && name.textContent === 'Record ' + pad(count - 1) && name.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom;
	};
	const reached = await until(lastOnScreen, 'last record').catch(() => false);
	box.scrollTop = 0;
	return reached;
}

// Loads `count` generated records into the store of `kind` and times what a user waits for.
export async function load(kind, count) {
	const store = storeOf('bench-' + kind + '-store');
	await store.ready;
	const list = await mount(kind);
	const old = (await store.getAll({})).data.map(record => record.id);
	const records = recordsOf(count);

	const rendered = renderedWith(list, count);
	const start = performance.now();
	await store.applySync(records, old, Math.floor(Date.now() / 1000), {});
	const written = performance.now();
	const renderedAt = await rendered;
	await new Promise(resolve => setTimeout(resolve, 200));

	const domRows = all('[data-ashlar-item]', list).length;
	const update = renderedWith(list, count);
	const updateStart = performance.now();
	request(moduleOf(kind), 'update', { id: records[0].id, data: { name: 'Edited' } });
	const updatedAt = await update;

	return {
		records: count,
		storeMs: Math.round(written - start),
		renderMs: Math.round(renderedAt - start),
		domRows,
		updateMs: Math.round(updatedAt - updateStart)
	};
}

const shownRows = { normal: new Map(), windowed: new Map() };

// One row per size, kept in size order; a size that is measured again replaces its row.
export function showResult(kind, row) {
	shownRows[kind].set(row.records, row);
	const rows = [...shownRows[kind].values()].sort((left, right) => left.records - right.records);
	window.Ashlar.renderList(one('tbody', panelOf(kind)), rows, 'bench-result-row', item => item.records, (el, item) => window.Ashlar.fill(el, item), 'workspace-scenarios');
}

async function empty(kind) {
	const store = storeOf('bench-' + kind + '-store');
	const ids = (await store.getAll({})).data.map(record => record.id);
	await store.applySync([], ids, Math.floor(Date.now() / 1000), {});
	one('[data-bench-mount]', panelOf(kind)).replaceChildren();
}

// Wires the panel buttons so a visitor can load one size into one list.
export function bindBench() {
	document.getElementById('s-k').addEventListener('click', async e => {
		const button = e.target.closest('[data-bench-load]');
		if (!button) return;
		const kind = button.closest('[data-bench]').getAttribute('data-bench');
		const size = Number(one('input:checked', button.closest('[data-bench]')).value);
		button.disabled = true;
		try {
			showResult(kind, await load(kind, size));
		} finally {
			button.disabled = false;
		}
	});
}

// K. Two lists, two stores, three sizes. Timings are this browser, this run.
export async function k() {
	const observed = {};
	let pass = true;
	try {
		for (const kind of KINDS) {
			for (const size of SIZES) {
				const result = await load(kind, size);
				showResult(kind, result);
				observed[kind + size + 'StoreMs'] = result.storeMs;
				observed[kind + size + 'RenderMs'] = result.renderMs;
				observed[kind + size + 'DomRows'] = result.domRows;
				observed[kind + size + 'UpdateMs'] = result.updateMs;
				pass = pass && result.domRows > 0 && result.renderMs >= 0 && result.updateMs >= 0;
			}
			observed[kind + 'LastRecordOnScreen'] = await reachesEnd(kind, SIZES.at(-1));
			pass = pass && observed[kind + 'LastRecordOnScreen'];
		}
		pass = pass && observed.windowed10000DomRows < 10000;
		observed.normalRowsInDomAt10000 = observed.normal10000DomRows;
		observed.windowedRowsInDomAt10000 = observed.windowed10000DomRows;
		return { pass, observed };
	} finally {
		for (const kind of KINDS) await empty(kind);
	}
}
