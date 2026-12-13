import { attrSpec, createBatcher, defineAttrs, fill, registerComponent } from '../../../../../components/core/index.js';
import { bump } from '../instruments.js';

const KEY = 'ashlarRxChain';

// The library only warns about a loop (in development); it never stops one. Without this limit the page would freeze.
export const LOOP_LIMIT = 500;

const ATTRIBUTES = {
	'data-ashlar-rx-chain':      { type: 'marker', description: 'Attribute effects that write other attributes' },
	'data-ashlar-rx-chain-a':    { prop: 'a', type: 'integer', fallback: 0, effect: onA, description: 'First link' },
	'data-ashlar-rx-chain-b':    { prop: 'b', type: 'integer', fallback: 0, effect: onB, description: 'Second link, written by the effect of a' },
	'data-ashlar-rx-chain-c':    { prop: 'c', type: 'integer', fallback: 0, effect: onC, description: 'Third link, written by the effect of b' },
	'data-ashlar-rx-chain-loop': { prop: 'loop', type: 'integer', fallback: 0, effect: onLoop, description: 'Written again by its own effect' }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);

function onA(el) {
	bump(el, 'hops');
	el.setAttribute('data-ashlar-rx-chain-b', el[KEY].a + 1);
}

function onB(el) {
	bump(el, 'hops');
	el.setAttribute('data-ashlar-rx-chain-c', el[KEY].b + 1);
}

function onC(el) {
	bump(el, 'hops');
	el[KEY].schedule();
}

function onLoop(el) {
	bump(el, 'loops');
	if (el[KEY].loop < LOOP_LIMIT) el.setAttribute('data-ashlar-rx-chain-loop', el[KEY].loop + 1);
}

function Chain(dom) {
	this.dom = dom;
	defineAttrs(this, dom, ATTR_SPEC);
	this.schedule = createBatcher(() => {
		if (dom[KEY]) fill(dom, { a: this.a, b: this.b, c: this.c });
	});
	this.schedule();
}

Chain.prototype.destroy = function () {
	delete this.dom[KEY];
};

registerComponent('data-ashlar-rx-chain', KEY, Chain, 'ashlar-rx-chain', { attributes: ATTRIBUTES });
