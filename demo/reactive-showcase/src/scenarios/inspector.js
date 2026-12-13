// A live view of attributes. Editing a value and applying it sets the attribute; any change to the
// attribute, from anywhere, updates the value. The forms are page glue, not library components.
export function bindInspectors() {
	for (const form of document.querySelectorAll('form[data-inspector]')) {
		const target = document.getElementById(form.getAttribute('data-inspector'));
		const inputs = [...form.querySelectorAll('input[name]')];

		const show = () => {
			for (const input of inputs) {
				const value = target.getAttribute(input.name) ?? '';
				if (input !== document.activeElement && input.value !== value) input.value = value;
			}
		};

		new MutationObserver(show).observe(target, { attributes: true, attributeFilter: inputs.map(input => input.name) });
		form.addEventListener('submit', e => {
			e.preventDefault();
			for (const input of inputs) {
				if (input.value) target.setAttribute(input.name, input.value);
				else target.removeAttribute(input.name);
			}
		});
		show();
	}
}
