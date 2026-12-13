import { count, measure, nextTask } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { cardIn, scenario, textOf } from '../stage.js';

scenario('a', {
	controls: {
		qty: stage => {
			const el = cardIn(stage);
			el.setAttribute('data-ashlar-rx-card-qty', el.ashlarRxCard.qty + 1);
		},
		note: (stage, value) => { cardIn(stage).ashlarRxCard.state.note = value; },
		owner: (stage, value) => { cardIn(stage).ashlarRxCard.state.owner.name = value; },
		tag: (stage, value) => { cardIn(stage).ashlarRxCard.state.tags.push(value); },
		schedule: stage => cardIn(stage).ashlarRxCard.schedule()
	},
	read: stage => ({
		effects: count(cardIn(stage), 'effects'),
		renders: count(cardIn(stage), 'renders'),
		records: count(stage, 'records')
	})
});

const changeState = card => {
	card.state.note = 'changed note';
	card.state.owner.name = 'changed owner';
	card.state.tags.push('changed tag');
};

const shown = el => ({
	primitive: textOf(el, 'note') === 'changed note',
	nested: textOf(el, 'owner') === 'changed owner',
	array: textOf(el, 'tags').includes('changed tag')
});

const all = o => o.primitive && o.nested && o.array;
const some = o => o.primitive || o.nested || o.array;

check('A1', async () => {
	const el = await mount('rx-card');
	const seen = await measure(el, ['effects', 'renders'], () => el.setAttribute('data-ashlar-rx-card-qty', '7'));
	return { text: textOf(el, 'qty'), ...seen };
}, o => rate(o.text === '7'));

check('A2', async () => {
	const el = await mount('rx-card');
	const seen = await measure(el, ['renders'], () => changeState(el.ashlarRxCard));
	return { ...shown(el), ...seen };
}, o => rate(all(o), some(o)));

check('A3', async () => {
	const el = await mount('rx-card');
	changeState(el.ashlarRxCard);
	await nextTask();
	const seen = await measure(el, ['renders'], () => el.ashlarRxCard.schedule());
	return { ...shown(el), ...seen };
}, o => rate(all(o), some(o)));
