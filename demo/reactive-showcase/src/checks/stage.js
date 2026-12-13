import { cloneTemplate } from '../../../../components/core/index.js';
import { countRecords, panel, repaint } from './instruments.js';

// Wires one scenario section: clones the live component(s) named in
// data-stage, routes [data-do] clicks to `controls`, and feeds the panel.
export function scenario(id, { controls, read }) {
	const section = document.getElementById(id);
	const stage = section.querySelector('[data-stage]');
	stage.getAttribute('data-stage').split(' ').filter(Boolean)
		.forEach(name => stage.append(cloneTemplate(name, 'reactive-showcase')));
	section.addEventListener('click', async e => {
		const button = e.target.closest('[data-do]');
		if (!button) return;
		await controls[button.getAttribute('data-do')](stage, button.getAttribute('data-value'));
		repaint();
	});
	countRecords(stage);
	panel(section.querySelector('[data-panel]'), () => read(stage));
	return stage;
}

export const cardIn = root => root.querySelector('[data-ashlar-rx-card]');

export const textOf = (root, field) => root.querySelector('[data-ashlar-field="' + field + '"]').textContent;
