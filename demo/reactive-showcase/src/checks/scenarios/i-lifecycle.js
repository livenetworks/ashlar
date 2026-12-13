import { PROBES } from '../components/rx-probe.js';
import { count, measure, nextTask, pause } from '../instruments.js';
import { check, mount, rate } from '../runner.js';
import { scenario } from '../stage.js';

const SIZE = 20;
const probesIn = root => Array.from(root.querySelectorAll('[data-ashlar-rx-probe]'));
const ping = () => document.dispatchEvent(new CustomEvent('ashlar-rx-probe:ping'));

const mountMany = async () => {
	const probes = [];
	for (let i = 0; i < SIZE; i++) probes.push(await mount('rx-probe'));
	return probes;
};

let answers = 0;

scenario('i', {
	controls: {
		mount: stage => {
			const { content } = document.querySelector('[data-ashlar-template="rx-probe"]');
			for (let i = 0; i < SIZE; i++) stage.append(content.cloneNode(true));
		},
		remove: stage => probesIn(stage).forEach(el => el.remove()),
		move: stage => {
			const [first] = probesIn(stage);
			if (first) stage.append(first);
		},
		reinsert: async stage => {
			const [first] = probesIn(stage);
			if (!first) return;
			first.remove();
			await nextTask();
			stage.append(first);
		},
		ping: () => {
			const before = count(PROBES, 'pings');
			ping();
			answers = count(PROBES, 'pings') - before;
		}
	},
	read: stage => ({
		mounted: probesIn(stage).length,
		created: count(PROBES, 'created'),
		destroyed: count(PROBES, 'destroyed'),
		answers
	})
});

check('I1', () => measure(PROBES, ['created', 'destroyed'], async () => {
	(await mountMany()).forEach(el => el.remove());
}), o => rate(o.created === SIZE && o.destroyed === SIZE, o.created === SIZE));

check('I2', async () => {
	const idle = await measure(PROBES, ['pings'], ping);
	const probes = await mountMany();
	const mounted = await measure(PROBES, ['pings'], ping);
	probes.forEach(el => el.remove());
	await nextTask();
	const removed = await measure(PROBES, ['pings', 'effects'], () => {
		ping();
		probes.forEach(el => el.setAttribute('data-ashlar-rx-probe-tick', '1'));
	});
	// Probes a person left on the live stage answer too; they are not counted.
	return { mounted: mounted.pings - idle.pings, removed: removed.pings - idle.pings, effects: removed.effects };
}, o => rate(o.mounted === SIZE && o.removed === 0 && o.effects === 0));

check('I3', async () => {
	const el = await mount('rx-probe');
	const instance = el.ashlarRxProbe;
	const { destroyed } = await measure(PROBES, ['destroyed'], () => {
		const parent = el.parentElement;
		el.remove();
		parent.append(el);
	});
	return { same: el.ashlarRxProbe === instance, destroyed };
}, o => rate(o.same && o.destroyed === 0));

check('I4', async () => {
	const el = await mount('rx-probe');
	const parent = el.parentElement;
	const instance = el.ashlarRxProbe;
	instance.memory = 5;
	el.setAttribute('data-ashlar-rx-probe-tick', '5');
	await nextTask();
	el.remove();
	await nextTask();
	parent.append(el);
	await nextTask();
	return { same: el.ashlarRxProbe === instance, attribute: el.ashlarRxProbe.tick, memory: el.ashlarRxProbe.memory };
}, o => rate(o.attribute === 5 && o.memory === 5, o.attribute === 5));

// Returns weak references only, so no local variable keeps a probe alive.
async function weakProbes() {
	return (await mountMany()).flatMap(el => [new WeakRef(el), new WeakRef(el.ashlarRxProbe)]);
}

check('I5', async () => {
	if (typeof globalThis.gc !== 'function') return null;
	const refs = await weakProbes();
	document.getElementById('bench').replaceChildren();
	await nextTask();
	// Two passes: even on a blank page Chrome often frees removed elements only
	// in the second one.
	for (let pass = 0; pass < 2; pass++) {
		await globalThis.gc();
		await pause(50);
	}
	return { tracked: refs.length, alive: refs.filter(ref => ref.deref()).length };
}, o => rate(o.alive === 0, o.alive < o.tracked));

check('I6', async () => {
	const host = await mount('editable');
	const inside = document.querySelector('[data-ashlar-template="rx-probe"]').content.firstElementChild.cloneNode(true);
	const { created } = await measure(PROBES, ['created'], () => host.append(inside));
	// Initialised by hand, to see whether its removal is noticed.
	window.Ashlar.ashlarRxProbe(host);
	const { destroyed } = await measure(PROBES, ['destroyed'], () => inside.remove());
	if (inside.ashlarRxProbe) inside.ashlarRxProbe.destroy();
	return { created, destroyed };
}, o => rate(o.created === 1 && o.destroyed === 1, o.created + o.destroyed > 0));
