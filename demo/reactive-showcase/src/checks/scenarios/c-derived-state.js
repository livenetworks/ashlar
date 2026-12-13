import { count, measure, nextTask } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { live, reset, storeOf } from '../shared-store.js';
import { cardIn, scenario, textOf } from '../stage.js';

const chainIn = root => root.querySelector('[data-ashlar-rx-chain]');

scenario('c', {
	controls: {
		qty: stage => cardIn(stage).ashlarRxCard.setQty(cardIn(stage).ashlarRxCard.qty + 1),
		note: (stage, value) => {
			cardIn(stage).ashlarRxCard.state.note = value;
			cardIn(stage).ashlarRxCard.schedule();
		},
		chain: stage => chainIn(stage).setAttribute('data-ashlar-rx-chain-a', chainIn(stage).ashlarRxChain.a + 1)
	},
	read: stage => ({
		renders: count(cardIn(stage), 'renders'),
		subtotals: count(cardIn(stage), 'subtotals'),
		hops: count(chainIn(stage), 'hops')
	})
});

check('C1', async () => {
	const el = await mount('rx-card');
	el.setAttribute('data-ashlar-rx-card-qty', '3');
	await nextTask();
	return { subtotal: textOf(el, 'subtotal'), vat: textOf(el, 'vat'), total: textOf(el, 'total') };
}, o => rate(o.subtotal === '30' && o.vat === '6' && o.total === '36'));

check('C2', async () => {
	const el = await mount('rx-card');
	return measure(el, ['subtotals'], () => {
		el.ashlarRxCard.state.note = 'unrelated';
		el.ashlarRxCard.schedule();
	});
}, o => rate(o.subtotals === 0));

check('C3', async () => {
	const el = await mount('rx-card');
	const seen = await measure(el, ['renders', 'subtotals'], () => el.setAttribute('data-ashlar-rx-card-qty', '3'));
	return { total: textOf(el, 'total'), ...seen };
}, o => rate(o.total === '36' && o.subtotals === 1, o.total === '36'));

check('C4', async () => {
	const el = await mount('rx-chain');
	let sameTask = false;
	const { hops } = await measure(el, ['hops'], () => {
		// First callback of the next task: the whole chain must be done by then.
		setTimeout(() => { sameTask = textOf(el, 'c') === '7'; }, 0);
		el.setAttribute('data-ashlar-rx-chain-a', '5');
	});
	return { c: textOf(el, 'c'), hops, sameTask };
}, o => rate(o.c === '7' && o.sameTask, o.c === '7'));

check('C5', async () => {
	const el = await mount('rx-card');
	el.setAttribute('data-ashlar-rx-card-qty', '9');
	return { getter: el.ashlarRxCard.qty, total: el.ashlarRxCard.total(), text: textOf(el, 'qty') };
}, o => rate(o.getter === 9 && o.total === 108));

check('C6', async () => {
	await reset(3);
	const store = storeOf(live);
	let calls = 0;
	store.setPresenters({ computed: { label: record => { calls++; return record.name + ' / ' + record.status; } } });
	const { data } = await store.getAll();
	await store.getAll();
	store.setPresenters(null);
	return { right: data.every(record => record.label === record.name + ' / ' + record.status), records: data.length, reads: 2, calls };
}, o => rate(o.right && o.calls === o.records, o.right));
