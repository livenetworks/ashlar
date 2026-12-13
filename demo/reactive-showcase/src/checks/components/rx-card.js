import { attrSpec, createBatcher, defineAttrs, fill, registerComponent } from '../../../../../components/core/index.js';
import { bump } from '../instruments.js';

const KEY = 'ashlarRxCard';

const ATTRIBUTES = {
	'data-ashlar-rx-card':          { type: 'marker', description: 'Order card with both kinds of state' },
	'data-ashlar-rx-card-qty':      { prop: 'qty', type: 'integer', fallback: 0, effect: onAttribute, description: 'Quantity' },
	'data-ashlar-rx-card-price':    { prop: 'price', type: 'integer', fallback: 0, effect: onAttribute, description: 'Unit price' },
	// No effect on purpose: render() reads it, nothing reacts to it (check D2).
	'data-ashlar-rx-card-currency': { prop: 'currency', type: 'string', fallback: '', description: 'Currency code' }
};
const ATTR_SPEC = attrSpec(ATTRIBUTES);

function onAttribute(el) {
	bump(el, 'effects');
	el[KEY].schedule();
}

function Card(dom) {
	this.dom = dom;
	defineAttrs(this, dom, ATTR_SPEC);
	const text = field => dom.querySelector('[data-ashlar-field="' + field + '"]').textContent;
	this.state = {
		note: text('note'),
		owner: { name: text('owner'), city: text('city') },
		tags: text('tags').split(', ')
	};
	this.schedule = createBatcher(() => {
		if (dom[KEY]) this.render();
	});
	this.schedule();
}

// Derived values are plain functions: they run again on every render.
Card.prototype.subtotal = function () {
	bump(this.dom, 'subtotals');
	return this.qty * this.price;
};

Card.prototype.vat = function () {
	return this.subtotal() / 5;
};

Card.prototype.total = function () {
	return this.subtotal() + this.vat();
};

// fill() takes a flat object, so nested state is flattened here by hand.
Card.prototype.render = function () {
	bump(this.dom, 'renders');
	const { note, owner, tags } = this.state;
	fill(this.dom, {
		qty: this.qty,
		price: this.price,
		currency: this.currency,
		subtotal: this.subtotal(),
		vat: this.vat(),
		total: this.total(),
		note,
		owner: owner.name,
		city: owner.city,
		phone: owner.phone,
		tags: tags.join(', ')
	});
};

Card.prototype.setQty = function (qty) {
	this.dom.setAttribute('data-ashlar-rx-card-qty', qty);
};

Card.prototype.destroy = function () {
	delete this.dom[KEY];
};

registerComponent('data-ashlar-rx-card', KEY, Card, 'ashlar-rx-card', { attributes: ATTRIBUTES });
