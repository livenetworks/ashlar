// Shows the selected task. It never reads the store and never knows another consumer:
// it is told what to show and it says what the user asked for.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch, fill } = window.Ashlar;

	const KEY = 'ashlarTaskDetails';
	const FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];
	const BLANK = {};
	for (const name of FIELDS) BLANK[name] = null;

	const ATTRIBUTES = {
		'data-ashlar-task-details': { type: 'marker', description: 'Shows the selected task and turns its buttons into requests' },
		'data-ashlar-task-details-task': { prop: 'task', type: 'string', fallback: '', description: 'Id of the task shown, written by the task coordinator' },
		'data-ashlar-task-details-status': { type: 'string', description: 'On a button: the status it sets' },
		'data-ashlar-task-details-delete': { type: 'marker', description: 'On a confirm button: deletes the task shown' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function TaskDetails(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		this._onClick = e => {
			const button = e.target.closest('button');
			if (!button || !this.task) return;
			if (button.hasAttribute('data-ashlar-task-details-delete')) {
				dispatch(dom, 'ashlar-task-details:request-delete', { id: this.task });
			} else if (button.hasAttribute('data-ashlar-task-details-status')) {
				dispatch(dom, 'ashlar-task-details:request-update', { id: this.task, data: { status: button.getAttribute('data-ashlar-task-details-status') } });
			}
		};
		this._onSet = e => {
			if (!e.detail || !('task' in e.detail)) return;
			const task = e.detail.task;
			fill(dom, task ? Object.assign({}, BLANK, task) : BLANK);
			for (const button of dom.querySelectorAll('[data-ashlar-task-details-status]')) {
				button.setAttribute('aria-pressed', String(Boolean(task) && button.getAttribute('data-ashlar-task-details-status') === task.status));
			}
		};

		dom.addEventListener('click', this._onClick);
		dom.addEventListener('ashlar-task-details:set-task', this._onSet);
		dispatch(dom, 'ashlar-task-details:request-data', {});
	}

	TaskDetails.prototype.destroy = function () {
		this.dom.removeEventListener('click', this._onClick);
		this.dom.removeEventListener('ashlar-task-details:set-task', this._onSet);
		for (const button of this.dom.querySelectorAll('[data-ashlar-task-details-status]')) button.removeAttribute('aria-pressed');
		fill(this.dom, BLANK);
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-details', KEY, TaskDetails, 'ashlar-task-details', { attributes: ATTRIBUTES });
})();
