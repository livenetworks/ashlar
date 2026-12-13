import { createBatcher, cloneTemplate, fillTemplate, defineAttrs, attrSpec, dispatch, fill, renderList, registerComponent } from '../../../../components/ln-core/index.js';
import { PROP_KEYS, CELL_KEYS, IDS } from '../data.js';
import { tally, hit, sink } from '../tally.js';
import { expose } from '../harness.js';

// ashlar, ashlar-core: every change goes through schedule() -> fill()/renderList().
// ashlar-targeted: the author writes the one affected row by hand.
const target = document.documentElement.dataset.target;
const targeted = target === 'ashlar-targeted';

const keyOf = item => item.id;
const fillRow = (el, item) => fill(el, { label: hit(item.data.label) });

// Stamp static template children once so outer fill() owns their fields
// (renderList() marks rows with data-ln-render-key, which outer fill() skips).
function stampStatic(container, items, templateName, after) {
	const frag = document.createDocumentFragment();
	for (let i = 0; i < items.length; i++) {
		const el = cloneTemplate(templateName, 'bench');
		fillTemplate(el, items[i]);
		if (after) after(el, items[i]);
		frag.appendChild(el);
	}
	container.appendChild(frag);
}

function batched(component) {
	return createBatcher(() => {
		if (__COUNT__) tally.render++;
		component.render();
	});
}

// ─── One value held in JS state ────────────────────────────
class BenchValue {
	constructor(dom) {
		this.dom = dom;
		this.value = 0;
		this.schedule = batched(this);
		this.render();
	}
	render() { fill(this.dom, { value: hit(this.value) }); }
	burst(n) {
		for (let i = 0; i < n; i++) {
			this.value++;
			this.schedule();
		}
	}
	destroy() { delete this.dom.benchValue; }
}

// ─── One value held in an attribute, with a declared effect ─
const ATTRIBUTE_TABLE = {
	'data-ln-bench-attribute': {
		prop: 'value', type: 'integer', fallback: 0,
		effect: el => {
			if (__COUNT__) tally.effect++;
			el.benchAttribute.schedule();
		}
	}
};

class BenchAttribute {
	constructor(dom) {
		this.dom = dom;
		defineAttrs(this, dom, attrSpec(ATTRIBUTE_TABLE));
		this.schedule = batched(this);
		this.render();
	}
	render() { fill(this.dom, { value: hit(this.value) }); }
	burst(n) {
		const start = this.value;
		for (let i = 1; i <= n; i++) this.dom.setAttribute('data-ln-bench-attribute', start + i);
	}
	destroy() { delete this.dom.benchAttribute; }
}

// ─── One source, 1,000 bound cells ─────────────────────────
class BenchFan {
	constructor(dom) {
		this.dom = dom;
		this.source = 0;
		this.schedule = batched(this);
		stampStatic(dom, IDS.map(id => ({ id })), 'bench-fan-row', el => fill(el, { source: 0 }));
	}
	render() { fill(this.dom, { source: hit(this.source) }); }
	setSource(value) {
		this.source = value;
		this.schedule();
	}
	destroy() { delete this.dom.benchFan; }
}

// ─── 1,000 independent cells ───────────────────────────────
class BenchCells {
	constructor(dom) {
		this.dom = dom;
		this.cells = Object.fromEntries(CELL_KEYS.map(key => [key, 0]));
		this.schedule = batched(this);
		stampStatic(dom, CELL_KEYS.map(key => ({ key })), 'bench-cells-row');
		this.render();
	}
	render() {
		if (__COUNT__) tally.binding += CELL_KEYS.length;
		fill(this.dom, this.cells);
	}
	setCell(key, value) {
		this.cells[key] = value;
		if (targeted) fill(this.dom.children[CELL_KEYS.indexOf(key)], { [key]: hit(value) });
		else this.schedule();
	}
	destroy() { delete this.dom.benchCells; }
}

// ─── a -> b -> c -> d, plus z. Plain functions: ln-core has no computed. ─
const derive = fn => value => {
	if (__COUNT__) tally.derived++;
	return fn(value);
};
const toB = derive(a => a + 1);
const toC = derive(b => b * 2);
const toD = derive(c => c - 3);

class BenchChain {
	constructor(dom) {
		this.dom = dom;
		this.a = 0;
		this.z = 0;
		this.schedule = batched(this);
		this.render();
	}
	render() { fill(this.dom, { d: hit(toD(toC(toB(this.a)))), z: hit(this.z) }); }
	incrementA() {
		this.a++;
		this.schedule();
	}
	incrementZ() {
		this.z++;
		this.schedule();
	}
	destroy() { delete this.dom.benchChain; }
}

// ─── 10 props and 100 rows in one component ────────────────
class BenchMixed {
	constructor(dom) {
		this.dom = dom;
		[this.propsEl, this.rowsEl] = dom.children;
		this.props = Object.fromEntries(PROP_KEYS.map(key => [key, 0]));
		this.rows = IDS.slice(0, 100).map(id => ({ id, data: { label: 'start' } }));
		this.schedule = batched(this);
		stampStatic(this.propsEl, PROP_KEYS.map(key => ({ key })), 'bench-cells-row');
		this.render();
	}
	render() {
		if (__COUNT__) tally.binding += PROP_KEYS.length;
		fill(this.propsEl, this.props);
		renderList(this.rowsEl, this.rows, 'bench-row', keyOf, fillRow, 'bench-mixed');
	}
	burst(tag) {
		for (let i = 0; i < 1000; i++) {
			if (i % 2) this.rows[(i >> 1) % 100].data.label = `${tag}-${i}`;
			else this.props[PROP_KEYS[(i >> 1) % 10]] = `${tag}-${i}`;
			this.schedule();
		}
	}
	netZero() {
		const before = this.props.p0;
		this.props.p0 = 'other';
		this.schedule();
		this.props.p0 = before;
		this.schedule();
	}
	destroy() { delete this.dom.benchMixed; }
}

// ─── Keyed list ────────────────────────────────────────────
class BenchList {
	constructor(dom) {
		this.dom = dom;
		this.rows = [];
		this.schedule = batched(this);
	}
	render() { renderList(this.dom, this.rows, 'bench-row', keyOf, fillRow, 'bench-list'); }
	set(items) {
		this.rows = items;
		this.schedule();
	}
	updateOne(index, label) {
		this.rows[index].data.label = label;
		if (targeted) fillRow(this.dom.children[index], this.rows[index]);
		else this.schedule();
	}
	updateEvery10(labels) {
		for (let i = 0; i < labels.length; i++) {
			this.rows[i * 10].data.label = labels[i];
			if (targeted) fillRow(this.dom.children[i * 10], this.rows[i * 10]);
		}
		if (!targeted) this.schedule();
	}
	swap(a, b) {
		[this.rows[a], this.rows[b]] = [this.rows[b], this.rows[a]];
		this.schedule();
	}
	prepend(item) {
		this.rows.unshift(item);
		this.schedule();
	}
	removeAt(index) {
		this.rows.splice(index, 1);
		this.schedule();
	}
	append(items) {
		this.rows.push(...items);
		this.schedule();
	}
	destroy() { delete this.dom.benchList; }
}

// ─── 1,000 small stateful components ───────────────────────
const CELL_TABLE = {
	'data-ln-bench-cell-source': {
		prop: 'source', type: 'integer', fallback: 0,
		effect: el => {
			if (__COUNT__) tally.effect++;
			sink.last = el.benchCell.source;
		}
	}
};
const CELL_SPEC = attrSpec(CELL_TABLE);

class BenchCell {
	constructor(dom) {
		this.dom = dom;
		defineAttrs(this, dom, CELL_SPEC);
		this.count = 0;
		this.schedule = batched(this);
		this.render();
	}
	render() { fill(this.dom, { count: hit(this.count) }); }
	increment() {
		this.count++;
		this.schedule();
	}
	destroy() { delete this.dom.benchCell; }
}

class BenchPool {
	constructor(dom) {
		this.dom = dom;
		this.ids = [];
		this.source = 0;
		this.schedule = batched(this);
	}
	render() { renderList(this.dom, this.ids.map(id => ({ id })), 'bench-cell', keyOf, () => {}, 'bench-pool'); }
	set(ids) {
		if (__COUNT__ && !ids.length) this.detached = [...this.dom.children];
		this.ids = ids;
		this.schedule();
	}
	// A parent pushes a value into its children by writing their attribute. The counting pass
	// keeps references to removed children, to see whether their effect still runs.
	changeSource() {
		this.source++;
		const cells = this.ids.length ? this.dom.children : this.detached;
		for (const el of cells) el.setAttribute('data-ln-bench-cell-source', this.source);
	}
	destroy() { delete this.dom.benchPool; }
}

// ─── The library's own list: same calls, fed through its data event ─
class WindowedFeed {
	constructor(dom) {
		this.dom = dom;
		this.rows = [];
	}
	push() { dispatch(this.dom, 'ln-list:set-data', { data: this.rows, total: this.rows.length, filtered: this.rows.length }); }
	set(items) {
		this.rows = items.map(item => ({ id: item.id, label: item.data.label }));
		this.push();
	}
	updateOne(index, label) {
		this.rows[index].label = label;
		this.push();
	}
	updateEvery10(labels) {
		labels.forEach((label, i) => { this.rows[i * 10].label = label; });
		this.push();
	}
	swap(a, b) {
		[this.rows[a], this.rows[b]] = [this.rows[b], this.rows[a]];
		this.push();
	}
	prepend(item) {
		this.rows.unshift({ id: item.id, label: item.data.label });
		this.push();
	}
	removeAt(index) {
		this.rows.splice(index, 1);
		this.push();
	}
	append(items) {
		this.rows.push(...items.map(item => ({ id: item.id, label: item.data.label })));
		this.push();
	}
}

// name -> [constructor, attribute table]
const COMPONENTS = {
	value: [BenchValue],
	attribute: [BenchAttribute, ATTRIBUTE_TABLE],
	fan: [BenchFan],
	cells: [BenchCells],
	chain: [BenchChain],
	mixed: [BenchMixed],
	list: [BenchList],
	pool: [BenchPool],
	cell: [BenchCell, CELL_TABLE]
};

// Registers only what the scenario needs: every registration adds work to each inserted node.
function register(name) {
	const [Component, attributes] = COMPONENTS[name];
	const key = 'bench' + name[0].toUpperCase() + name.slice(1);
	registerComponent(`data-ln-bench-${name}`, key, Component, `bench-${name}`, { attributes });
	return key;
}

// Inserting the markup is the mount: the lifecycle observer creates the instance.
async function insert(host, template) {
	host.append(cloneTemplate(template, 'bench'));
	await new Promise(resolve => setTimeout(resolve));
	return host.firstElementChild;
}

expose({
	async mount(name, host) {
		if (target === 'ashlar-ln-list') return new WindowedFeed(await insert(host, 'bench-windowed'));
		if (name === 'pool') register('cell');
		const key = register(name);
		return (await insert(host, `bench-${name}`))[key];
	}
});
