import { attrSpec, cloneTemplate, createBatcher, defineAttrs, dispatch, fill, lnFill, registerComponent, renderList } from '../../../../components/ln-core/index.js';
import { CAP, KEYS, hit, log } from '../log.js';
import { expose, settle } from '../probes.js';
import templates from './templates.html?raw';

document.body.insertAdjacentHTML('beforeend', templates);
const app = document.getElementById('app');

class Mutation {
	constructor(dom) {
		this.el = dom;
		this.state = { count: 0, user: { name: 'ann' }, tags: ['a'], extra: { removed: 'old' } };
		this.refresh = createBatcher(() => this.render());
		this.render();
	}
	render() {
		const { count, user, tags, extra } = this.state;
		fill(this.el, { count, name: user.name, tags: tags.join(','), added: extra.added, removed: extra.removed });
	}
	mutate() {
		const { state } = this;
		state.count = 1;
		state.user.name = 'bob';
		state.tags.push('b');
		state.extra.added = 'new';
		delete state.extra.removed;
	}
	destroy() { delete this.el.parMutation; }
}

class Fields {
	constructor(dom) {
		this.el = dom;
		this.values = Object.fromEntries(KEYS.map(key => [key, key]));
		this.schedule = createBatcher(() => fill(this.el, this.values));
		renderList(dom, KEYS.map(key => ({ key })), 'par-field', item => item.key, () => {}, 'par-fields');
		fill(dom, this.values);
	}
	get(key) { return this.values[key]; }
	set(key, value) {
		this.values[key] = value;
		this.schedule();
	}
	destroy() { delete this.el.parFields; }
}

// ln-core has no computed value: plain functions called by the render function.
const derive = (name, fn) => value => {
	hit(name);
	return fn(value);
};
const double = derive('single', x => x * 2);
const toB = derive('chain', a => a + 1);
const toC = derive('chain', b => b * 2);
const toD = derive('chain', c => c - 3);

class Derived {
	constructor(dom) {
		this.el = dom;
		this.x = 1;
		this.a = 1;
		this.other = 0;
		this.schedule = createBatcher(() => this.render());
		this.render();
	}
	render() { fill(this.el, { double: double(this.x), d: toD(toC(toB(this.a))), other: this.other }); }
	changeUnrelated() {
		this.other++;
		this.schedule();
	}
	changeSource() {
		this.a++;
		this.schedule();
	}
	destroy() { delete this.el.parDerived; }
}

const EFFECTS_TABLE = {
	'data-ln-par-n': {
		prop: 'n', type: 'string',
		effect: el => {
			hit('n');
			log.seen.push(el.parEffects.n);
			el.parEffects.schedule();
		}
	},
	'data-ln-par-flag': { prop: 'flag', type: 'string', effect: el => discover(el.parEffects) },
	'data-ln-par-second': { prop: 'second', type: 'string' },
	'data-ln-par-m': {
		prop: 'm', type: 'string',
		effect: el => {
			hit('stoppable');
			el.parEffects.schedule();
		}
	}
};

function discover(instance) {
	hit('discovery');
	if (instance.flag === 'on') log.last = instance.second;
}

class Effects {
	constructor(dom) {
		this.el = dom;
		defineAttrs(this, dom, attrSpec(EFFECTS_TABLE));
		this.schedule = createBatcher(() => {
			hit('update');
			this.render();
		});
		this.render();
	}
	render() { fill(this.el, { n: this.n, m: this.m }); }
	setN(...values) { for (const value of values) this.el.setAttribute('data-ln-par-n', value); }
	setFlag() { this.el.setAttribute('data-ln-par-flag', 'on'); }
	setSecond(value) { this.el.setAttribute('data-ln-par-second', value); }
	setM(value) { this.el.setAttribute('data-ln-par-m', value); }
	// ln-core has no call that stops an effect. Removing it from the component's own table is all an author can try.
	stop() { delete EFFECTS_TABLE['data-ln-par-m'].effect; }
	destroy() { delete this.el.parEffects; }
}

const SELF_TABLE = {
	'data-ln-par-self-write': {
		prop: 'n', type: 'integer', fallback: 0,
		effect: el => { if (hit('self') < CAP) el.setAttribute('data-ln-par-self-write', el.parSelfWrite.n + 1); }
	}
};

class SelfWrite {
	constructor(dom) {
		this.el = dom;
		defineAttrs(this, dom, attrSpec(SELF_TABLE));
	}
	start() { this.el.setAttribute('data-ln-par-self-write', 1); }
	destroy() { delete this.el.parSelfWrite; }
}

class Rows {
	constructor(dom) {
		this.el = dom;
		this.rows = [];
		this.schedule = createBatcher(() => renderList(this.el, this.rows, 'par-row', item => item.id, (el, item) => {
			hit('binding');
			fill(el, item);
		}, 'par-rows'));
	}
	set(rows) {
		this.rows = rows;
		this.schedule();
	}
	setLabel(index, label) {
		this.rows[index].label = label;
		this.schedule();
	}
	swap(a, b) {
		[this.rows[a], this.rows[b]] = [this.rows[b], this.rows[a]];
		this.schedule();
	}
	reverse() {
		this.rows.reverse();
		this.schedule();
	}
	destroy() { delete this.el.parRows; }
}

const BOX_TABLE = {
	'data-ln-par-box': { prop: 'count', type: 'integer', fallback: 0, effect: el => el.parBox.schedule() },
	'data-ln-par-source': { type: 'integer', effect: () => hit('source') }
};

class Box {
	constructor(dom) {
		hit('instance');
		this.el = dom;
		this.attribute = 'data-ln-par-box';
		defineAttrs(this, dom, attrSpec(BOX_TABLE));
		this.schedule = createBatcher(() => this.render());
		this.render();
		this.html = dom.outerHTML;
	}
	render() { fill(this.el, { count: this.count }); }
	// Ashlar has no shared reactive source; a parent hands a value down by writing an attribute.
	changeSource() { this.el.setAttribute('data-ln-par-source', Date.now()); }
	// The owner's way to drop a child: render its list without it.
	remove() { if (this.el.parentElement) renderList(this.el.parentElement, [], 'par-box', item => item.id, () => {}, 'par-box'); }
	destroy() {
		hit('cleanup');
		delete this.el.parBox;
	}
}

class Input {
	constructor(dom) {
		this.el = dom;
		this.text = 'start';
		this.schedule = createBatcher(() => this.render());
		this.render();
	}
	render() { lnFill(this.el, { text: this.text }); }
	get() { return this.text; }
	set(value) {
		this.text = value;
		this.schedule();
	}
	destroy() { delete this.el.parInput; }
}

// name -> [template and attribute suffix, constructor, attribute table]
const COMPONENTS = {
	mutation: ['mutation', Mutation],
	fields: ['fields', Fields],
	derived: ['derived', Derived],
	effects: ['effects', Effects, EFFECTS_TABLE],
	selfWrite: ['self-write', SelfWrite, SELF_TABLE],
	rows: ['rows', Rows],
	box: ['box', Box, BOX_TABLE],
	input: ['input', Input]
};

async function insert(template) {
	const place = document.createElement('section');
	app.append(place);
	place.append(cloneTemplate(template, 'parity'));
	await settle();
	return place.firstElementChild;
}

// The real data layer: store, coordinator and three ln-list views. Records go in and out through events.
async function mountShared() {
	const el = await insert('par-shared');
	const coordinator = el.querySelector('[data-ln-data-coordinator]');
	const consumers = [...el.querySelectorAll('[data-ln-list]')];
	let lastEvent = 0;
	const touch = () => { lastEvent = performance.now(); };
	for (const name of ['ln-data-store:created', 'ln-data-store:updated', 'ln-list:rendered']) el.addEventListener(name, touch);
	consumers.forEach((list, i) => list.addEventListener('ln-list:rendered', () => hit(`consumer${i}`)));

	// IndexedDB takes an unknown time: wait until nothing has happened for 300 ms.
	async function quiet() {
		touch();
		while (performance.now() - lastEvent < 300) await settle();
	}

	await quiet();
	const created = new Promise(resolve => el.addEventListener('ln-data-store:created', e => resolve(e.detail.record.id), { once: true }));
	dispatch(coordinator, 'ln-data-coordinator:request-create', { data: { name: 'n', price: 'p', hidden: 'h0' } });
	const id = await created;
	await quiet();
	return {
		el, consumers, settle: quiet,
		write: data => dispatch(coordinator, 'ln-data-coordinator:request-update', { id, data })
	};
}

async function mountSearch() {
	const el = await insert('par-search');
	const host = el.querySelector('[data-ln-search]');
	return { el, get: () => host.getAttribute('data-ln-search'), set: value => host.setAttribute('data-ln-search', value) };
}

expose({
	has: name => name === 'search',
	async mount(name) {
		if (name === 'shared') return mountShared();
		if (name === 'search') return mountSearch();
		const [suffix, Component, attributes] = COMPONENTS[name];
		const key = 'par' + name[0].toUpperCase() + name.slice(1);
		if (!window[key]) registerComponent(`data-ln-par-${suffix}`, key, Component, `par-${suffix}`, { attributes });
		return (await insert(`par-${suffix}`))[key];
	}
});
