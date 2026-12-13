import { fill } from '../../../../../components/ln-core/index.js';
import { count, measure, nextTask } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { cardIn, scenario, textOf } from '../stage.js';

const noteOf = el => el.querySelector('[data-ln-field="note"]');
const bindIn = root => root.querySelector('[data-ln-rx-bind]');

scenario('h', {
	controls: {
		outside: (stage, value) => cardIn(stage).setAttribute('data-ln-rx-card-qty', value),
		method: stage => cardIn(stage).lnRxCard.setQty(cardIn(stage).lnRxCard.qty + 1),
		edit: (stage, value) => { noteOf(cardIn(stage)).textContent = value; },
		schedule: stage => cardIn(stage).lnRxCard.schedule(),
		push: (stage, value) => bindIn(stage).setAttribute('data-ln-rx-bind-value', value)
	},
	read: stage => ({
		effects: count(cardIn(stage), 'effects') + count(bindIn(stage), 'effects'),
		renders: count(cardIn(stage), 'renders'),
		note: cardIn(stage).lnRxCard.state.note,
		attribute: bindIn(stage).getAttribute('data-ln-rx-bind-value')
	})
});

check('H1', async () => {
	const el = await mount('rx-card');
	el.setAttribute('data-ln-rx-card-qty', '8');
	await nextTask();
	const written = textOf(el, 'qty');
	el.removeAttribute('data-ln-rx-card-qty');
	await nextTask();
	return { written, removed: textOf(el, 'qty') };
}, o => rate(o.written === '8' && o.removed === '0', o.written === '8'));

check('H2', async () => {
	const el = await mount('rx-card');
	const { effects } = await measure(el, ['effects'], () => el.lnRxCard.setQty(4));
	return { attribute: el.getAttribute('data-ln-rx-card-qty'), getter: el.lnRxCard.qty, text: textOf(el, 'qty'), effects };
}, o => rate(o.attribute === '4' && o.getter === 4 && o.text === '4' && o.effects === 1));

check('H3', async () => {
	const el = await mount('rx-bind');
	const input = el.querySelector('input');
	fill(el, { value: 'filled' });
	const filled = input.value === 'filled';
	input.value = 'typed';
	input.dispatchEvent(new Event('input', { bubbles: true }));
	await nextTask();
	const typed = el.getAttribute('data-ln-rx-bind-value') === 'typed' && textOf(el, 'echo') === 'typed';
	el.setAttribute('data-ln-rx-bind-value', 'pushed');
	await nextTask();
	return { filled, typed, pushed: input.value === 'pushed' };
}, o => rate(o.filled && o.typed && o.pushed, o.typed && o.pushed));

check('H4', async () => {
	const el = await mount('rx-card');
	const { note } = el.lnRxCard.state;
	noteOf(el).textContent = 'edited outside';
	await nextTask();
	const noticed = el.lnRxCard.state.note === 'edited outside';
	el.lnRxCard.schedule();
	await nextTask();
	return { noticed, overwritten: textOf(el, 'note') === note };
}, o => rate(o.noticed));

check('H5', async () => {
	const el = await mount('rx-card');
	const parent = el.parentElement;
	el.remove();
	await nextTask();
	const { effects } = await measure(el, ['effects'], () => el.setAttribute('data-ln-rx-card-qty', '6'));
	const detached = textOf(el, 'qty');
	parent.append(el);
	await nextTask();
	return { effects, detached, returned: textOf(el, 'qty') };
}, o => rate(o.detached === '6', o.returned === '6'));
