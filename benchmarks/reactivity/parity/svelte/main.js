import { mount, unmount } from 'svelte';
import { expose, settle } from '../probes.js';
import { record, source } from './shared.svelte.js';
import Mutation from './Mutation.svelte';
import Fields from './Fields.svelte';
import Derived from './Derived.svelte';
import Effects from './Effects.svelte';
import SelfWrite from './SelfWrite.svelte';
import Rows from './Rows.svelte';
import Box from './Box.svelte';
import Consumer from './Consumer.svelte';
import Input from './Input.svelte';

const COMPONENTS = { mutation: Mutation, fields: Fields, derived: Derived, effects: Effects, selfWrite: SelfWrite, rows: Rows, input: Input };

function render(component, props) {
	const place = document.createElement('section');
	document.getElementById('app').append(place);
	const instance = mount(component, { target: place, props });
	return { instance, el: place.firstElementChild };
}

const changeSource = () => { source.value++; };

const special = {
	box() {
		const { instance, el } = render(Box, { count: '0' });
		return { el, attribute: 'count', html: el.outerHTML, changeSource, remove: () => unmount(instance) };
	},
	// Importing Box registers <par-box>.
	boxElement() {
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
			component = Object.create(instance, { el: { value: el } });
		}
		await settle();
		return component;
	}
});
