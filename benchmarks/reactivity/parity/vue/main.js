import { createApp, defineCustomElement } from 'vue';
import { expose, settle } from '../probes.js';
import { record, source } from './shared.js';
import Mutation from './Mutation.vue';
import Fields from './Fields.vue';
import Derived from './Derived.vue';
import Effects from './Effects.vue';
import SelfWrite from './SelfWrite.vue';
import Rows from './Rows.vue';
import Box from './Box.vue';
import Consumer from './Consumer.vue';
import Input from './Input.vue';

const COMPONENTS = { mutation: Mutation, fields: Fields, derived: Derived, effects: Effects, selfWrite: SelfWrite, rows: Rows, input: Input };

function render(component, props) {
	const place = document.createElement('section');
	document.getElementById('app').append(place);
	const app = createApp(component, props);
	const instance = app.mount(place);
	return { app, instance, el: place.firstElementChild };
}

const changeSource = () => { source.value++; };

const special = {
	box() {
		const { app, el } = render(Box, { count: '0' });
		return { el, attribute: 'count', html: el.outerHTML, changeSource, remove: () => app.unmount() };
	},
	boxElement() {
		if (!customElements.get('par-box')) customElements.define('par-box', defineCustomElement(Box, { shadowRoot: false }));
		const el = document.createElement('par-box');
		el.setAttribute('count', '0');
		document.getElementById('app').append(el);
		return { el, attribute: 'count', html: '<par-box count="0"></par-box>', changeSource };
	},
	shared() {
		const consumers = [0, 1, 2].map(index => render(Consumer, { index }).el);
		return { consumers, write: patch => Object.assign(record, patch) };
	}
};

expose({
	has: name => name === 'boxElement',
	async mount(name) {
		let component;
		if (special[name]) component = special[name]();
		else {
			const { instance, el } = render(COMPONENTS[name]);
			component = new Proxy(instance, { get: (target, key) => key === 'el' ? el : target[key] });
		}
		await settle();
		return component;
	}
});
