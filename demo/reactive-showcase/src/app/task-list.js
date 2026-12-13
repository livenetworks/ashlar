// Sits on the same element as ashlar-list. ashlar-list renders; this turns what happens in the rows into requests.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.Ashlar;

	const KEY = 'ashlarTaskList';

	const ATTRIBUTES = {
		'data-ashlar-task-list': { type: 'marker', description: 'Selection and inline note editing for the ashlar-list on the same element' },
		'data-ashlar-task-list-task': { prop: 'task', type: 'string', fallback: '', effect: mark, description: 'Id of the selected task, written by the task coordinator' },
		'data-ashlar-task-list-note': { type: 'marker', description: 'On an input in a row: its change becomes a note update' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function mark(el) {
		const task = el[KEY].task;
		for (const row of el.querySelectorAll('[data-ashlar-item]')) {
			if (task && row.getAttribute('data-ashlar-item-id') === task) row.setAttribute('aria-current', 'true');
			else row.removeAttribute('aria-current');
		}
	}

	function TaskList(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		this._onItemClick = e => dispatch(dom, 'ashlar-task-list:request-select', { id: e.detail.id });
		this._onChange = e => {
			const input = e.target.closest('[data-ashlar-task-list-note]');
			if (!input) return;
			const row = input.closest('[data-ashlar-item]');
			dispatch(dom, 'ashlar-task-list:request-update', { id: row.getAttribute('data-ashlar-item-id'), data: { note: input.value } });
		};
		this._onRendered = () => mark(dom);

		dom.addEventListener('ashlar-list:item-click', this._onItemClick);
		dom.addEventListener('change', this._onChange);
		dom.addEventListener('ashlar-list:rendered', this._onRendered);
		dispatch(dom, 'ashlar-task-list:request-data', {});
	}

	TaskList.prototype.destroy = function () {
		this.dom.removeEventListener('ashlar-list:item-click', this._onItemClick);
		this.dom.removeEventListener('change', this._onChange);
		this.dom.removeEventListener('ashlar-list:rendered', this._onRendered);
		for (const row of this.dom.querySelectorAll('[data-ashlar-item][aria-current]')) row.removeAttribute('aria-current');
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-list', KEY, TaskList, 'ashlar-task-list', { attributes: ATTRIBUTES });
})();
