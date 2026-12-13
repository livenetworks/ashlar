import { createBatcher, fill, registerComponent, renderList } from '../../../../../components/core/index.js';
import { bump } from '../instruments.js';

const KEY = 'ashlarRxList';

const ATTRIBUTES = {
	'data-ashlar-rx-list': { type: 'marker', description: 'Keyed list rendered with renderList()' }
};

function List(dom) {
	this.dom = dom;
	this.items = [];
	this.schedule = createBatcher(() => {
		if (dom[KEY]) this.render();
	});
}

List.prototype.render = function () {
	bump(this.dom, 'renders');
	renderList(this.dom, this.items, 'rx-row', item => item.id, (row, item) => {
		bump(this.dom, 'fills');
		fill(row, { name: item.name, city: item.owner.city });
	}, 'ashlar-rx-list');
};

List.prototype.destroy = function () {
	this.dom.replaceChildren();
	delete this.dom[KEY];
};

registerComponent('data-ashlar-rx-list', KEY, List, 'ashlar-rx-list', { attributes: ATTRIBUTES });
