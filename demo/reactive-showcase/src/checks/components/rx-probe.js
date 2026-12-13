import { attrSpec, defineAttrs, registerComponent } from '../../../../../components/core/index.js';
import { bump } from '../instruments.js';

const KEY = 'ashlarRxProbe';

// Counter key shared by all probes: totals must survive a removed element.
export const PROBES = {};

const ATTRIBUTES = {
	'data-ashlar-rx-probe':      { type: 'marker', description: 'Counts its own lifecycle' },
	'data-ashlar-rx-probe-tick': { prop: 'tick', type: 'integer', fallback: 0, effect: onTick, description: 'Write it to see whether the effect is alive' }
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
	document.addEventListener('ashlar-rx-probe:ping', this._onPing);
	bump(PROBES, 'created');
}

Probe.prototype.destroy = function () {
	document.removeEventListener('ashlar-rx-probe:ping', this._onPing);
	bump(PROBES, 'destroyed');
	delete this.dom[KEY];
};

registerComponent('data-ashlar-rx-probe', KEY, Probe, 'ashlar-rx-probe', { attributes: ATTRIBUTES });
