import { log, CAP } from './log.js';

// Every probe is one procedure, run unchanged against each framework. fw.mount(name) returns
// { el, ...methods }; the method names are the same in every framework.
// A row a framework has no counterpart for is left out of the result and shown as a dash.

const settle = () => new Promise(resolve => setTimeout(resolve, 50));
const text = el => el.textContent.trim();

// Runs an action, waits, and returns how many times each named function ran because of it.
async function during(act, wait = settle) {
	const before = { ...log.runs };
	act();
	await wait();
	const after = { ...log.runs };
	return name => (after[name] ?? 0) - (before[name] ?? 0);
}

async function domWork(root, act) {
	const work = { textWrites: 0, rowsDetached: 0 };
	const observer = new MutationObserver(records => {
		for (const record of records) {
			if (record.type === 'characterData') work.textWrites++;
			for (const node of record.addedNodes) if (node.nodeType === 3) work.textWrites++;
			for (const node of record.removedNodes) if (node.nodeType === 1) work.rowsDetached++;
		}
	});
	observer.observe(root, { childList: true, subtree: true, characterData: true });
	act();
	await settle();
	observer.disconnect();
	return work;
}

const items = (n, label = i => `row ${i}`) => Array.from({ length: n }, (_, i) => ({ id: i, label: label(i) }));
const labels = el => [...el.querySelectorAll('li')].map(text).join(', ');

async function threeRenders(fw, ids) {
	const rows = await fw.mount('rows');
	const render = async (suffix, reversed) => {
		const next = ids.map((id, i) => ({ id, label: 'abc'[i] + suffix }));
		rows.set(reversed ? next.reverse() : next);
		await settle();
		return labels(rows.el);
	};
	return { first: await render('1'), second: await render('2'), third: await render('3', true) };
}

export const PROBES = [
	{
		id: 'mutation',
		title: 'JS state is mutated and nothing else is called. The page shows',
		rows: {
			primitive: 'number, 0 → 1',
			nested: 'nested property, ann → bob',
			push: 'array "a", push "b"',
			added: 'property added, value "new"',
			deleted: 'property deleted, value was "old"',
			refreshed: 'the same five, after the framework\'s refresh call'
		},
		async run(fw) {
			const c = await fw.mount('mutation');
			const shown = () => [...c.el.children].map(text);
			c.mutate();
			await settle();
			const [primitive, nested, push, added, deleted] = shown();
			const result = { primitive, nested, push, added, deleted };
			if (c.refresh) {
				c.refresh();
				await settle();
				result.refreshed = shown().map(value => value || '(empty)').join(' · ');
			}
			return result;
		}
	},
	{
		id: 'fields',
		title: 'Ten values on the page, one changes',
		rows: { textWrites: 'text nodes written' },
		async run(fw) {
			const c = await fw.mount('fields');
			const { textWrites } = await domWork(c.el, () => c.set('f4', 'changed'));
			return { textWrites };
		}
	},
	{
		id: 'derived',
		title: 'Derived values',
		rows: {
			unrelated: 'runs of a derived function when an unrelated value changes',
			chain: 'chain of three, runs when the source changes'
		},
		async run(fw) {
			const c = await fw.mount('derived');
			const unrelated = await during(() => c.changeUnrelated());
			const chain = await during(() => c.changeSource());
			return { unrelated: unrelated('single') + unrelated('chain'), chain: chain('chain') };
		}
	},
	{
		id: 'discovery',
		title: 'An effect reads a second value only while a flag is on',
		rows: {
			off: 'second value changes while the flag is off, runs',
			on: 'second value changes after the flag went on, runs'
		},
		async run(fw) {
			const c = await fw.mount('effects');
			const off = await during(() => c.setSecond('s1'));
			c.setFlag();
			await settle();
			const on = await during(() => c.setSecond('s2'));
			return { off: off('discovery'), on: on('discovery') };
		}
	},
	{
		id: 'coalescing',
		title: 'One effect, several writes in one block',
		rows: {
			abc: 'a → b → c, effect runs',
			abcSeen: 'a → b → c, values the effect saw',
			abcUpdates: 'a → b → c, page updates',
			aba: 'a → b → a, effect runs',
			abaCallback: 'a → b → a, callback watcher runs',
			same: 'same value written, effect runs'
		},
		async run(fw) {
			const c = await fw.mount('effects');
			log.seen.length = 0;
			const abc = await during(() => c.setN('b', 'c'));
			const abcSeen = log.seen.join(', ');
			const aba = await during(() => c.setN('x', 'c'));
			const same = await during(() => c.setN('c'));
			return {
				abc: abc('n'), abcSeen, abcUpdates: abc('update'),
				aba: aba('n'), ...(c.hasWatcher && { abaCallback: aba('watcher') }),
				same: same('n')
			};
		}
	},
	{
		id: 'stop',
		title: 'Stop one effect, keep the component',
		rows: {
			before: 'source changes before stopping, runs',
			after: 'source changes after stopping, runs',
			page: 'the component still updates the page'
		},
		async run(fw) {
			const c = await fw.mount('effects');
			const before = await during(() => c.setM('1'));
			c.stop();
			const after = await during(() => c.setM('2'));
			return { before: before('stoppable'), after: after('stoppable'), page: text(c.el.lastElementChild) === '2' };
		}
	},
	{
		id: 'selfWrite',
		title: `An effect that writes its own source (the probe gives up at ${CAP} runs)`,
		builds: ['production', 'development'],
		rows: { runs: 'runs', endedBy: 'ended by', message: 'console message' },
		async run(fw) {
			const c = await fw.mount('selfWrite');
			const runs = (await during(() => c.start()))('self');
			return { runs, endedBy: runs < CAP ? 'the framework' : 'the probe' };
		}
	},
	{
		id: 'selfWatch',
		title: `A callback watcher that writes its own source (the probe gives up at ${CAP} runs)`,
		builds: ['production', 'development'],
		rows: { runs: 'runs', endedBy: 'ended by', message: 'console message' },
		async run(fw) {
			const c = await fw.mount('selfWrite');
			if (!c.startWatcher) return null;
			const runs = (await during(() => c.startWatcher()))('selfWatcher');
			return { runs, endedBy: runs < CAP ? 'the framework' : 'the probe' };
		}
	},
	{
		id: 'list',
		title: 'Keyed list of 50 rows',
		rows: {
			detached: 'one item changes, rows detached',
			bindings: 'one item changes, value bindings evaluated',
			sameNodes: 'reversed, every row keeps its node',
			focusChange: 'focus in row 3 survives a change in another row',
			focusSwap: 'focus in row 3 survives a swap of two other rows',
			focusReverse: 'focus in row 3 survives reversing the list'
		},
		async run(fw) {
			const c = await fw.mount('rows');
			const rowOf = label => [...c.el.querySelectorAll('li')].find(li => text(li) === label);
			const focusSurvives = async act => {
				const button = rowOf('row 2').querySelector('button');
				button.focus();
				act();
				await settle();
				return document.activeElement === button;
			};
			let data = items(50);
			c.set(data);
			await settle();

			let work;
			const runs = await during(() => { work = domWork(c.el, () => c.setLabel(30, 'changed')); });
			const { rowsDetached } = await work;
			const focusChange = await focusSurvives(() => c.setLabel(30, 'row 30'));
			const focusSwap = await focusSurvives(() => c.swap(10, 20));
			const before = new Map([...c.el.querySelectorAll('li')].map(li => [text(li), li]));
			const focusReverse = await focusSurvives(() => c.reverse());
			const after = [...c.el.querySelectorAll('li')];
			if (text(after[0]) !== 'row 49') throw new Error('the list was not reversed');
			return {
				detached: rowsDetached,
				bindings: runs('binding'),
				sameNodes: after.every(li => before.get(text(li)) === li),
				focusChange, focusSwap, focusReverse
			};
		}
	},
	{
		id: 'duplicateKeys',
		title: 'Three rows, two share a key',
		builds: ['production', 'development'],
		rows: { first: 'first render', second: 'second render, new labels', third: 'third render, new labels, reversed', message: 'console message' },
		run: fw => threeRenders(fw, [1, 2, 2])
	},
	{
		id: 'constructorKey',
		title: 'Two rows, one key is "constructor"',
		builds: ['production', 'development'],
		rows: { first: 'first render', second: 'second render, new labels', third: 'third render, new labels, reversed', message: 'console message' },
		run: fw => threeRenders(fw, ['constructor', 'x'])
	},
	...[
		['externalData', 'Foreign code sets textNode.data of a bound text to "foreign"', span => { span.firstChild.data = 'foreign'; }],
		['externalContent', 'Foreign code sets textContent around a bound text to "foreign"', span => { span.textContent = 'foreign'; }]
	].map(([id, title, edit]) => ({
		id,
		title,
		rows: {
			state: 'state afterwards (was "f0")',
			unrelated: 'page after an unrelated value changes',
			bound: 'page after the bound value changes to "new"'
		},
		async run(fw) {
			const c = await fw.mount('fields');
			const span = c.el.children[0];
			edit(span);
			await settle();
			const state = c.get('f0');
			c.set('f1', 'other');
			await settle();
			const unrelated = text(span);
			c.set('f0', 'new');
			await settle();
			return { state, unrelated, bound: text(span) };
		}
	})),
	{
		id: 'rootAttribute',
		title: 'Foreign code changes an attribute of the component\'s root element from 0 to 5. The page shows',
		rows: { component: 'ordinary component', element: 'published as a custom element' },
		run: fw => eachForm(fw, async box => {
			box.el.setAttribute(box.attribute, '5');
			await settle();
			return text(box.el);
		})
	},
	{
		id: 'innerHTML',
		title: 'The component\'s HTML is inserted with innerHTML after load. New instances',
		rows: { component: 'ordinary component', element: 'published as a custom element' },
		run: fw => eachForm(fw, async box => {
			const place = document.createElement('section');
			document.getElementById('app').append(place);
			return (await during(() => { place.innerHTML = box.html; }))('instance');
		})
	},
	{
		id: 'removal',
		title: 'Foreign code calls el.remove(); then the same with the framework\'s own removal',
		rows: {
			foreignCleanup: 'el.remove(): cleanup runs',
			foreignEffect: 'el.remove(): effect runs on a later change',
			elementCleanup: 'el.remove() on the custom element: cleanup runs',
			elementEffect: 'el.remove() on the custom element: effect runs on a later change',
			ownCleanup: 'own removal: cleanup runs',
			ownEffect: 'own removal: effect runs on a later change'
		},
		async run(fw) {
			const after = async (box, remove) => {
				const cleanup = (await during(remove))('cleanup');
				const effect = (await during(() => box.changeSource()))('source');
				return [cleanup, effect];
			};
			const result = {};
			const foreign = await fw.mount('box');
			[result.foreignCleanup, result.foreignEffect] = await after(foreign, () => foreign.el.remove());
			foreign.remove();
			if (fw.has('boxElement')) {
				const element = await fw.mount('boxElement');
				[result.elementCleanup, result.elementEffect] = await after(element, () => element.el.remove());
			}
			const own = await fw.mount('box');
			[result.ownCleanup, result.ownEffect] = await after(own, () => own.remove());
			return result;
		}
	},
	{
		id: 'shared',
		title: 'One record shown by three independent components',
		rows: {
			unshown: 'a field nobody shows changes, updates per component',
			burst: 'ten writes in one block, updates per component',
			burstText: 'ten writes in one block, text in each component',
			writers: 'two writers change different fields, text in each component'
		},
		async run(fw) {
			const c = await fw.mount('shared');
			const updates = runs => [0, 1, 2].map(i => runs(`consumer${i}`)).join(', ');
			const shown = () => c.consumers.map(text).join(', ');
			const unshown = await during(() => c.write({ hidden: 'h1' }), c.settle);
			const burst = await during(() => { for (let i = 0; i < 10; i++) c.write({ name: `n${i}` }); }, c.settle);
			const burstText = shown();
			c.write({ name: 'first' });
			c.write({ price: 'second' });
			await (c.settle ?? settle)();
			return { unshown: updates(unshown), burst: updates(burst), burstText, writers: shown() };
		}
	},
	{
		id: 'input',
		title: 'A text input and a state value, no listener written by the author',
		rows: {
			typed: 'user types "typed", state is',
			pushed: 'state becomes "pushed", input shows',
			searchTyped: 'ready-made search field: user types "typed", attribute is',
			searchPushed: 'ready-made search field: attribute becomes "pushed", input shows'
		},
		async run(fw) {
			const exchange = async c => {
				const input = c.el.querySelector('input');
				input.value = 'typed';
				input.dispatchEvent(new Event('input', { bubbles: true }));
				await settle();
				const typed = c.get();
				c.set('pushed');
				await settle();
				return [typed, input.value];
			};
			const result = {};
			[result.typed, result.pushed] = await exchange(await fw.mount('input'));
			if (fw.has('search')) [result.searchTyped, result.searchPushed] = await exchange(await fw.mount('search'));
			return result;
		}
	}
];

// Vue and Svelte can publish the same component as a custom element; ask both forms.
async function eachForm(fw, ask) {
	const result = { component: await ask(await fw.mount('box')) };
	if (fw.has('boxElement')) result.element = await ask(await fw.mount('boxElement'));
	return result;
}

export function expose(fw) {
	globalThis.parity = { run: id => PROBES.find(probe => probe.id === id).run(fw) };
}

export { settle };
