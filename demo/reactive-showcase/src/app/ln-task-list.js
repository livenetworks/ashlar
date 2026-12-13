// Sits on the same element as ln-list. ln-list renders; this turns what happens in the rows into requests.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.lnCore;

	const KEY = 'lnTaskList';

	const ATTRIBUTES = {
		'data-ln-task-list': { type: 'marker', description: 'Selection and inline note editing for the ln-list on the same element' },
		'data-ln-task-list-task': { prop: 'task', type: 'string', fallback: '', effect: mark, description: 'Id of the selected task, written by the task coordinator' },
		'data-ln-task-list-note': { type: 'marker', description: 'On an input in a row: its change becomes a note update' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function mark(el) {
		const task = el[KEY].task;
		for (const row of el.querySelectorAll('[data-ln-item]')) {
			if (task && row.getAttribute('data-ln-item-id') === task) row.setAttribute('aria-current', 'true');
			else row.removeAttribute('aria-current');
		}
	}

	function TaskList(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		this._onItemClick = e => dispatch(dom, 'ln-task-list:request-select', { id: e.detail.id });
		this._onChange = e => {
			const input = e.target.closest('[data-ln-task-list-note]');
			if (!input) return;
			const row = input.closest('[data-ln-item]');
			dispatch(dom, 'ln-task-list:request-update', { id: row.getAttribute('data-ln-item-id'), data: { note: input.value } });
		};
		this._onRendered = () => mark(dom);

		dom.addEventListener('ln-list:item-click', this._onItemClick);
		dom.addEventListener('change', this._onChange);
		dom.addEventListener('ln-list:rendered', this._onRendered);
		dispatch(dom, 'ln-task-list:request-data', {});
	}

	TaskList.prototype.destroy = function () {
		this.dom.removeEventListener('ln-list:item-click', this._onItemClick);
		this.dom.removeEventListener('change', this._onChange);
		this.dom.removeEventListener('ln-list:rendered', this._onRendered);
		for (const row of this.dom.querySelectorAll('[data-ln-item][aria-current]')) row.removeAttribute('aria-current');
		delete this.dom[KEY];
	};

	registerComponent('data-ln-task-list', KEY, TaskList, 'ln-task-list', { attributes: ATTRIBUTES });
})();
