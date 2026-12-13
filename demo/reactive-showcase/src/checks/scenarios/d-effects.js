import * as ashlarCore from '../../../../../components/core/index.js';
import { LOOP_LIMIT } from '../components/rx-chain.js';
import { count, measure } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { cardIn, scenario, textOf } from '../stage.js';

const write = (el, name, value) => el.setAttribute('data-ashlar-rx-card-' + name, value);

scenario('d', {
	controls: {
		one: (stage, value) => write(cardIn(stage), 'qty', value),
		both: (stage, value) => {
			write(cardIn(stage), 'qty', value);
			write(cardIn(stage), 'price', value);
		},
		currency: (stage, value) => write(cardIn(stage), 'currency', value),
		destroy: stage => {
			const card = cardIn(stage).ashlarRxCard;
			if (card) card.destroy();
		}
	},
	read: stage => ({
		effects: count(cardIn(stage), 'effects'),
		renders: count(cardIn(stage), 'renders'),
		alive: Boolean(cardIn(stage).ashlarRxCard)
	})
});

check('D1', async () => {
	const el = await mount('rx-card');
	const declared = await measure(el, ['effects'], () => write(el, 'qty', '3'));
	const other = await measure(el, ['effects'], () => write(el, 'colour', 'red'));
	return { declared: declared.effects, other: other.effects };
}, o => rate(o.declared === 1 && o.other === 0, o.declared > 0));

check('D2', async () => {
	const el = await mount('rx-card');
	const { effects } = await measure(el, ['effects'], () => write(el, 'currency', 'MKD'));
	const alone = textOf(el, 'currency');
	await measure(el, [], () => write(el, 'qty', '3'));
	return { effects, alone, later: textOf(el, 'currency') };
}, o => rate(o.alone === 'MKD'));

check('D3', async () => {
	const el = await mount('rx-card');
	const seen = await measure(el, ['effects', 'renders'], () => {
		write(el, 'qty', '3');
		write(el, 'price', '20');
	});
	return { total: textOf(el, 'total'), ...seen };
}, o => rate(o.total === '72' && o.effects === 1, o.total === '72'));

check('D4', async () => {
	const el = await mount('rx-card');
	const before = await measure(el, ['effects'], () => write(el, 'qty', '3'));
	el.ashlarRxCard.destroy();
	const after = await measure(el, ['effects'], () => write(el, 'qty', '4'));
	return { before: before.effects, after: after.effects };
}, o => rate(o.before === 1 && o.after === 0));

check('D5', async () => {
	const names = Object.keys(ashlarCore);
	return { functions: names.length, disposers: names.filter(name => /^(dispose|unobserve|unregister|stop)/.test(name)).length };
}, o => rate(o.disposers > 0));

check('D6', async () => {
	const el = await mount('rx-chain');
	const { loops } = await measure(el, ['loops'], () => el.setAttribute('data-ashlar-rx-chain-loop', '1'));
	return { loops, limit: LOOP_LIMIT };
}, o => rate(o.loops < o.limit));
