import { fill } from '../../../../../components/core/index.js';
import { count, nextTask, records } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { cardIn, scenario, textOf } from '../stage.js';

const change = act => (stage, value) => {
	const card = cardIn(stage).ashlarRxCard;
	act(card.state, value);
	card.schedule();
};

scenario('b', {
	controls: {
		city: change((state, value) => { state.owner.city = value; }),
		phone: change((state, value) => { state.owner.phone = value; }),
		remove: change(state => { delete state.owner.phone; }),
		tag: change((state, value) => { state.tags[0] = value; })
	},
	read: stage => ({
		renders: count(cardIn(stage), 'renders'),
		records: count(stage, 'records'),
		property: 'phone' in cardIn(stage).ashlarRxCard.state.owner
	})
});

async function cardWith(act) {
	const el = await mount('rx-card');
	act(el.ashlarRxCard.state);
	el.ashlarRxCard.schedule();
	await nextTask();
	return el;
}

check('B1', async () => {
	const el = await mount('rx-card');
	const found = await records(el, () => {
		el.ashlarRxCard.state.owner.city = 'Bitola';
		el.ashlarRxCard.schedule();
	});
	return { text: textOf(el, 'city'), changed: 1, written: new Set(found.map(record => record.target)).size };
}, o => rate(o.text === 'Bitola' && o.written === o.changed, o.text === 'Bitola'));

check('B2', async () => {
	const el = await cardWith(state => { state.owner.phone = '070'; });
	return { text: textOf(el, 'phone') };
}, o => rate(o.text === '070'));

check('B3', async () => {
	const el = await cardWith(state => { state.owner.phone = '070'; });
	delete el.ashlarRxCard.state.owner.phone;
	el.ashlarRxCard.schedule();
	await nextTask();
	return { property: 'phone' in el.ashlarRxCard.state.owner, text: textOf(el, 'phone') };
}, o => rate(o.text === ''));

check('B4', async () => {
	const el = await cardWith(state => { state.tags[0] = 'urgent'; });
	return { text: textOf(el, 'tags') };
}, o => rate(o.text.startsWith('urgent')));

check('B5', async () => {
	const el = await mount('dotted');
	fill(el, { city: 'Bitola', owner: { city: 'Bitola' } });
	return { flat: textOf(el, 'city'), dotted: textOf(el, 'owner.city') };
}, o => rate(o.dotted === 'Bitola'));
