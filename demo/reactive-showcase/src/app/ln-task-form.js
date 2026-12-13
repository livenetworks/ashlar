// Create or edit one task. Submit becomes a request; the form never writes a record itself.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch, lnFill } = window.lnCore;

	const KEY = 'lnTaskForm';

	const ATTRIBUTES = {
		'data-ln-task-form': { type: 'marker', description: 'Create or edit form for one task' },
		'data-ln-task-form-task': { prop: 'task', type: 'string', fallback: '', description: 'Id of the task being edited; absent while composing a new one' },
		'data-ln-task-form-new': { type: 'marker', description: 'On a button: leave edit mode and clear the form' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function TaskForm(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);

		// ln-validate gates the submit first; an invalid form arrives here already prevented.
		this._onSubmit = e => {
			if (e.defaultPrevented) return;
			e.preventDefault();
			const data = Object.fromEntries(new FormData(dom));
			if (this.task) {
				dispatch(dom, 'ln-task-form:request-update', { id: this.task, data });
			} else {
				dispatch(dom, 'ln-task-form:request-create', { data });
				lnFill(dom, null);
			}
		};
		this._onClick = e => {
			if (!e.target.closest('[data-ln-task-form-new]')) return;
			lnFill(dom, null);
			dispatch(dom, 'ln-task-form:request-new', {});
		};
		this._onSet = e => lnFill(dom, e.detail.task);

		dom.addEventListener('submit', this._onSubmit);
		dom.addEventListener('click', this._onClick);
		dom.addEventListener('ln-task-form:set-task', this._onSet);
		dispatch(dom, 'ln-task-form:request-data', {});
	}

	TaskForm.prototype.destroy = function () {
		this.dom.removeEventListener('submit', this._onSubmit);
		this.dom.removeEventListener('click', this._onClick);
		this.dom.removeEventListener('ln-task-form:set-task', this._onSet);
		delete this.dom[KEY];
	};

	registerComponent('data-ln-task-form', KEY, TaskForm, 'ln-task-form', { attributes: ATTRIBUTES });
})();
