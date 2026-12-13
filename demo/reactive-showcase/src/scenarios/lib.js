// Helpers shared by the scenarios. Everything here is public: the DOM, window.Ashlar, documented events.

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function until(test, label, timeout = 6000) {
	const end = performance.now() + timeout;
	for (;;) {
		const value = await test();
		if (value) return value;
		if (performance.now() > end) throw new Error('Timed out: ' + label);
		await sleep(15);
	}
}

export const one = (selector, root = document) => root.querySelector(selector);
export const all = (selector, root = document) => [...root.querySelectorAll(selector)];

export const app = () => one('#workspace-app');
export const tasksModule = () => one('#tasks-module');
export const storeOf = id => document.getElementById(id).ashlarDataStore;
export const tasksStore = () => storeOf('tasks-store');
export const taskById = id => tasksStore().getById(id);

export const request = (module, action, detail) => window.Ashlar.dispatch(module, 'ashlar-data-coordinator:request-' + action, detail);

export const rowOf = id => one('#task-list [data-ashlar-item][data-ashlar-item-id="' + id + '"]');
export const rowCount = () => all('#task-list [data-ashlar-item]').length;
export const shown = () => Number(one('#task-statistics [data-ashlar-field="shown"]').textContent);
export const computedCount = () => Number(one('#task-statistics').getAttribute('data-ashlar-task-statistics-computed') || 0);
export const newestEntryKey = root => one('ol > li', root)?.getAttribute('data-ashlar-render-key') ?? null;

// Resolves when `target` has stayed silent for `ms` after the last `eventName`.
export function quiet(target, eventName, ms = 120) {
	return new Promise(resolve => {
		let timer;
		const bump = () => {
			clearTimeout(timer);
			timer = setTimeout(() => {
				target.removeEventListener(eventName, bump);
				resolve();
			}, ms);
		};
		target.addEventListener(eventName, bump);
		bump();
	});
}

export const settled = () => quiet(one('#task-list'), 'ashlar-list:rendered');

// Counts events on a target; stop() detaches the listeners.
export function watch(target, names) {
	const counts = {};
	const listeners = names.map(name => {
		counts[name] = 0;
		const listener = () => { counts[name]++; };
		target.addEventListener(name, listener);
		return [name, listener];
	});
	return {
		counts,
		stop() {
			for (const [name, listener] of listeners) target.removeEventListener(name, listener);
		}
	};
}

// The same inputs a person uses.
export function typeSearch(term) {
	const input = one('input[data-ashlar-search-for="tasks-module"]');
	input.value = term;
	input.dispatchEvent(new Event('input', { bubbles: true }));
}

export function chooseFilter(key, value) {
	const list = one('[data-ashlar-filter="tasks-module"]:has(input[data-ashlar-filter-key="' + key + '"])');
	for (const box of all('[data-ashlar-filter-value]', list)) box.checked = false;
	const input = value === null ? one('[data-ashlar-filter-reset]', list) : one('[data-ashlar-filter-value="' + value + '"]', list);
	input.checked = true;
	input.dispatchEvent(new Event('change', { bubbles: true }));
}

export async function clearQuery() {
	chooseFilter('status', null);
	chooseFilter('priority', null);
	typeSearch('');
	await until(() => !tasksModule().getAttribute('data-ashlar-data-coordinator-filters') && !tasksModule().getAttribute('data-ashlar-data-coordinator-search'), 'query cleared');
	await settled();
}

export function fillForm(values) {
	const form = one('#task-form');
	for (const [name, value] of Object.entries(values)) {
		const radios = all('[type="radio"][name="' + name + '"]', form);
		if (radios.length) {
			for (const radio of radios) radio.checked = radio.value === value;
		} else {
			const control = form.elements[name];
			control.value = value;
			control.dispatchEvent(new Event('input', { bubbles: true }));
		}
	}
}

export const submitForm = () => one('#task-form').requestSubmit();

export async function startNewTask() {
	one('[data-ashlar-task-form-new]').click();
	await until(() => !app().hasAttribute('data-ashlar-task-coordinator-selected'), 'selection cleared');
}

export async function selectTask(id) {
	const row = await until(() => rowOf(id), 'row ' + id);
	one('[data-ashlar-field="title"]', row).click();
	const task = await taskById(id);
	await until(() => one('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === task.title
		&& one('#task-form [name="title"]').value === task.title, 'selection shown');
	return task;
}

export const stored = (id, expected) => until(async () => {
	const task = await taskById(id);
	return task && Object.entries(expected).every(([key, value]) => task[key] === value);
}, 'store ' + id);

export const sameList = (left, right) => left.length === right.length && left.every((item, index) => item === right[index]);
