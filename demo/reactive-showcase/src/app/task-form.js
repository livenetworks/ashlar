// Create or edit one task. Submit becomes a request; the form never writes a record itself.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch, ashlarFill } = window.Ashlar;

	const KEY = 'ashlarTaskForm';

	const ATTRIBUTES = {
		'data-ashlar-task-form': { type: 'marker', description: 'Create or edit form for one task' },
		'data-ashlar-task-form-task': { prop: 'task', type: 'string', fallback: '', description: 'Id of the task being edited; absent while composing a new one' },
		'data-ashlar-task-form-new': { type: 'marker', description: 'On a button: leave edit mode and clear the form' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function TaskForm(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		// ashlar-validate gates the submit first; an invalid form arrives here already prevented.
		this._onSubmit = e => {
			if (e.defaultPrevented) return;
			e.preventDefault();
			const data = Object.fromEntries(new FormData(dom));
			if (this.task) {
				dispatch(dom, 'ashlar-task-form:request-update', { id: this.task, data });
			} else {
				dispatch(dom, 'ashlar-task-form:request-create', { data });
				ashlarFill(dom, null);
			}
		};
		this._onClick = e => {
			if (!e.target.closest('[data-ashlar-task-form-new]')) return;
			ashlarFill(dom, null);
			dispatch(dom, 'ashlar-task-form:request-new', {});
		};
		this._onSet = e => ashlarFill(dom, e.detail.task);

		dom.addEventListener('submit', this._onSubmit);
		dom.addEventListener('click', this._onClick);
		dom.addEventListener('ashlar-task-form:set-task', this._onSet);
		dispatch(dom, 'ashlar-task-form:request-data', {});
	}

	TaskForm.prototype.destroy = function () {
		this.dom.removeEventListener('submit', this._onSubmit);
		this.dom.removeEventListener('click', this._onClick);
		this.dom.removeEventListener('ashlar-task-form:set-task', this._onSet);
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-form', KEY, TaskForm, 'ashlar-task-form', { attributes: ATTRIBUTES });
})();
