import { count, measure, nextTask, records } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { scenario, textOf } from '../stage.js';

const SIZE = 50;
const listIn = root => root.querySelector('[data-ashlar-rx-list]').ashlarRxList;
const make = id => ({ id: String(id), name: 'row ' + id, owner: { city: 'Ohrid' } });
const rowsOf = list => Array.from(list.dom.children);

let next = 100;
let error = '';

const change = act => stage => {
	const list = listIn(stage);
	error = '';
	act(list.items, list);
	list.schedule();
};

const reset = change((items, list) => { list.items = [1, 2, 3, 4, 5].map(make); });

const stage = scenario('f', {
	controls: {
		reset,
		add: change(items => items.push(make(next++))),
		remove: change(items => items.shift()),
		modify: change(items => { if (items[0]) items[0].name += ' *'; }),
		nested: change(items => { if (items[0]) items[0].owner.city += ' *'; }),
		reverse: change(items => items.reverse()),
		duplicate: change(items => { if (items[0]) items.push({ ...items[0] }); }),
		reserved: stage => {
			const list = listIn(stage);
			list.items.push(make('constructor'));
			try {
				list.render();
			} catch (caught) {
				error = String(caught);
				list.items.pop();
			}
		}
	},
	read: stage => ({
		items: listIn(stage).items.length,
		rows: rowsOf(listIn(stage)).length,
		renders: count(listIn(stage).dom, 'renders'),
		fills: count(listIn(stage).dom, 'fills'),
		error
	})
});

// The live list is initialised one microtask after it is cloned.
nextTask().then(() => reset(stage));

async function listOf(items) {
	const el = await mount('rx-list');
	el.ashlarRxList.items = items;
	el.ashlarRxList.schedule();
	await nextTask();
	return el.ashlarRxList;
}

const many = () => Array.from({ length: SIZE }, (_, i) => make(i + 1));

// Changes the items and reports how many of the earlier row elements remain.
async function keptAfter(act) {
	const list = await listOf(many());
	const before = new Set(rowsOf(list));
	act(list.items);
	list.schedule();
	await nextTask();
	const rows = rowsOf(list);
	return { rows: rows.length, kept: rows.filter(row => before.has(row)).length, first: textOf(rows[0], 'name') };
}

check('F1', async () => {
	const list = await listOf(many());
	let seen;
	const found = await records(list.dom, async () => {
		seen = await measure(list.dom, ['fills'], () => {
			list.items[0].name = 'changed';
			list.schedule();
		});
	});
	// Each row holds text nodes too, so only records on the list itself count.
	const detached = found.filter(record => record.target === list.dom)
		.reduce((all, record) => all + record.removedNodes.length, 0);
	return { text: textOf(list.dom, 'name'), changed: 1, ...seen, detached };
}, o => rate(o.text === 'changed' && o.fills === o.changed && o.detached === 0, o.text === 'changed'));

check('F2', () => keptAfter(items => items.push(make('new'))),
	o => rate(o.rows === SIZE + 1 && o.kept === SIZE, o.rows === SIZE + 1));

check('F3', () => keptAfter(items => items.shift()),
	o => rate(o.rows === SIZE - 1 && o.kept === SIZE - 1, o.rows === SIZE - 1));

check('F4', () => keptAfter(items => items.reverse()),
	o => rate(o.first === 'row ' + SIZE && o.kept === SIZE, o.first === 'row ' + SIZE));

check('F5', async () => {
	const list = await listOf(many());
	list.items[0].owner.city = 'Bitola';
	await nextTask();
	const alone = textOf(list.dom, 'city');
	list.schedule();
	await nextTask();
	return { alone, scheduled: textOf(list.dom, 'city') };
}, o => rate(o.alone === 'Bitola', o.scheduled === 'Bitola'));

check('F6', async () => {
	const list = await listOf(many());
	const input = list.dom.children[2].querySelector('input');
	input.value = 'typed';
	input.focus({ preventScroll: true });
	const before = document.activeElement === input;
	list.items[0].name = 'changed';
	list.schedule();
	await nextTask();
	return { before, after: document.activeElement === input, typed: list.dom.children[2].querySelector('input').value };
}, o => rate(o.before && o.after));

check('F7', async () => {
	const list = await listOf([make(1), make(2), make(2)]);
	const first = rowsOf(list).length;
	list.schedule();
	await nextTask();
	return { items: list.items.length, first, second: rowsOf(list).length };
}, o => rate(o.first === o.items && o.second === o.items));

check('F8', async () => {
	const list = await listOf([make(1)]);
	const before = rowsOf(list).length;
	list.items.push(make('constructor'));
	let thrown = '';
	try {
		list.render();
	} catch (caught) {
		thrown = caught.name;
	}
	return { before, thrown, after: rowsOf(list).length };
}, o => rate(o.thrown === '' && o.after === 2));
