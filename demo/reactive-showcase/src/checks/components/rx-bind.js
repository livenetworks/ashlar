import { attrSpec, defineAttrs, fill, registerComponent } from '../../../../../components/core/index.js';
import { bump } from '../instruments.js';

const KEY = 'ashlarRxBind';

const ATTRIBUTES = {
	'data-ashlar-rx-bind':       { type: 'marker', description: 'Input bound to an attribute in both directions, by hand' },
	'data-ashlar-rx-bind-value': { prop: 'value', type: 'string', fallback: '', effect: onValue, description: 'The shared value' }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);

// State â†’ input. The comparison keeps the caret in place while typing.
function onValue(el) {
	bump(el, 'effects');
	const self = el[KEY];
	if (self.input.value !== self.value) self.input.value = self.value;
	fill(el, { echo: self.value });
}

function Bind(dom) {
	this.dom = dom;
	defineAttrs(this, dom, ATTR_SPEC);
	this.input = dom.querySelector('input');
	// Input â†’ state.
	this._onInput = () => dom.setAttribute('data-ashlar-rx-bind-value', this.input.value);
	this.input.addEventListener('input', this._onInput);
}

Bind.prototype.destroy = function () {
	this.input.removeEventListener('input', this._onInput);
	delete this.dom[KEY];
};

registerComponent('data-ashlar-rx-bind', KEY, Bind, 'ashlar-rx-bind', { attributes: ATTRIBUTES });
