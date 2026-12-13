import { buildDict, fill, renderList } from '../../../../../components/core/index.js';
import { count, measure, nextFrame, nextTask, trace } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { cardIn, scenario, textOf } from '../stage.js';

const section = document.getElementById('e');
const labels = buildDict(section, 'data-step-label');
const write = (el, value) => el.setAttribute('data-ashlar-rx-card-qty', value);

const hundred = card => {
	for (let i = 1; i <= 100; i++) {
		card.state.note = 'change ' + i;
		card.schedule();
	}
};

const netZero = el => {
	const { qty } = el.ashlarRxCard;
	write(el, qty + 1);
	write(el, qty);
};

// Runs one synchronous block and writes down what happens, in real order.
async function recordOrder(el) {
	const steps = [];
	const start = performance.now();
	const mark = kind => steps.push({ kind, at: (performance.now() - start).toFixed(2) });
	trace((key, name) => {
		if (key === el && name === 'renders') mark('render');
		if (key === el && name === 'effects') mark('effect');
	});
	const task = nextTask().then(() => mark('task'));
	const frame = nextFrame().then(() => mark('frame'));
	el.ashlarRxCard.schedule();
	write(el, el.ashlarRxCard.qty + 1);
	mark('sync');
	await Promise.all([task, frame]);
	trace(null);
	return steps;
}

function showOrder(steps) {
	const rows = steps.map((step, i) => ({ id: i, label: labels[step.kind], at: step.at }));
	renderList(section.querySelector('[data-timeline]'), rows, 'timeline-step', row => row.id, fill, 'reactive-showcase');
}

scenario('e', {
	controls: {
		hundred: stage => hundred(cardIn(stage).ashlarRxCard),
		abc: stage => {
			write(cardIn(stage), '11');
			write(cardIn(stage), '12');
		},
		zero: stage => netZero(cardIn(stage)),
		order: async stage => showOrder(await recordOrder(cardIn(stage)))
	},
	read: stage => ({
		effects: count(cardIn(stage), 'effects'),
		renders: count(cardIn(stage), 'renders')
	})
});

check('E1', async () => {
	const el = await mount('rx-card');
	const seen = await measure(el, ['renders'], () => hundred(el.ashlarRxCard));
	return { changes: 100, ...seen, text: textOf(el, 'note') };
}, o => rate(o.renders === 1 && o.text === 'change 100', o.renders < o.changes));

check('E2', async () => {
	const el = await mount('rx-card');
	const seen = await measure(el, ['effects', 'renders'], () => {
		write(el, '5');
		write(el, '6');
	});
	return { ...seen, text: textOf(el, 'qty') };
}, o => rate(o.effects === 1 && o.text === '6', o.text === '6'));

check('E3', async () => {
	const el = await mount('rx-card');
	const seen = await measure(el, ['effects'], () => netZero(el));
	return { ...seen, text: textOf(el, 'qty') };
}, o => rate(o.effects === 0 && o.text === '2', o.text === '2'));

check('E4', async () => {
	const el = await mount('rx-card');
	return measure(el, ['effects'], () => write(el, el.ashlarRxCard.qty));
}, o => rate(o.effects === 0));

check('E5', async () => {
	const steps = await recordOrder(await mount('rx-card'));
	showOrder(steps);
	const kinds = steps.map(step => step.kind);
	const later = Math.min(kinds.indexOf('task'), kinds.indexOf('frame'));
	return { before: kinds.slice(0, later).join(' '), after: kinds.slice(later).sort().join(' ') };
}, o => rate(o.before.startsWith('sync') && o.before.includes('effect') && o.after === 'frame task'));

check('E6', async () => {
	const rendersOf = async act => {
		const el = await mount('rx-card');
		return (await measure(el, ['renders'], () => act(el))).renders;
	};
	return {
		attributeFirst: await rendersOf(el => { write(el, '5'); el.ashlarRxCard.schedule(); }),
		stateFirst: await rendersOf(el => { el.ashlarRxCard.schedule(); write(el, '5'); })
	};
}, o => rate(o.attributeFirst === 1 && o.stateFirst === 1, o.attributeFirst === 1 || o.stateFirst === 1));
