import { attrSpec, defineAttrs, registerComponent } from '../../../../../components/ln-core/index.js';
import { bump } from '../instruments.js';

const KEY = 'lnRxProbe';

// Counter key shared by all probes: totals must survive a removed element.
export const PROBES = {};

const ATTRIBUTES = {
	'data-ln-rx-probe':      { type: 'marker', description: 'Counts its own lifecycle' },
	'data-ln-rx-probe-tick': { prop: 'tick', type: 'integer', fallback: 0, effect: onTick, description: 'Write it to see whether the effect is alive' }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);

function onTick() {
	bump(PROBES, 'effects');
}

function Probe(dom) {
	this.dom = dom;
	defineAttrs(this, dom, ATTR_SPEC);
	this.memory = 0;
	this._onPing = () => bump(PROBES, 'pings');
	document.addEventListener('ln-rx-probe:ping', this._onPing);
	bump(PROBES, 'created');
}

Probe.prototype.destroy = function () {
	document.removeEventListener('ln-rx-probe:ping', this._onPing);
	bump(PROBES, 'destroyed');
	delete this.dom[KEY];
};

registerComponent('data-ln-rx-probe', KEY, Probe, 'ln-rx-probe', { attributes: ATTRIBUTES });
