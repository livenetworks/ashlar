import { attrSpec, defineAttrs, dispatch, registerComponent } from '../../../../../components/core/index.js';

const KEY = 'ashlarRxWriter';

const ATTRIBUTES = {
	'data-ashlar-rx-writer': { prop: 'target', type: 'string', fallback: '', description: 'Id of the coordinator that receives the write requests' }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);

// Sends write requests and knows nothing about the views that will change.
function Writer(dom) {
	this.dom = dom;
	defineAttrs(this, dom, ATTR_SPEC);
	this._onSubmit = e => {
		e.preventDefault();
		const { id, ...data } = Object.fromEntries(new FormData(dom));
		if (id === undefined) this.request('create', { data });
		else if (id) this.request('update', { id, data });
	};
	dom.addEventListener('submit', this._onSubmit);
}

Writer.prototype.request = function (operation, detail) {
	dispatch(document.getElementById(this.target), 'ashlar-data-coordinator:request-' + operation, detail);
};

Writer.prototype.destroy = function () {
	this.dom.removeEventListener('submit', this._onSubmit);
	delete this.dom[KEY];
};

registerComponent('data-ashlar-rx-writer', KEY, Writer, 'ashlar-rx-writer', { attributes: ATTRIBUTES });
