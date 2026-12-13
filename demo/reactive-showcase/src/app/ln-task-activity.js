// A timeline of what happened, newest first. It shows the entries it is given and keeps nothing else.
(function () {
	const { registerComponent, createBatcher, dispatch, fill, renderList } = window.lnCore;

	const KEY = 'lnTaskActivity';

	const ATTRIBUTES = {
		'data-ln-task-activity': { type: 'marker', description: 'Timeline of the entries it is given' }
	};

	function view(entry) {
		const at = new Date(entry.at * 1000);
		return { kind: entry.kind, title: entry.title, fields: entry.fields, clock: at.toLocaleTimeString(), at: at.toISOString() };
	}

	function TaskActivity(dom) {
		this.dom = dom;
		this.entries = [];
		this.draw = createBatcher(() => this.render());

		this._onSet = e => {
			this.entries = e.detail.entries;
			this.draw();
		};
		dom.addEventListener('ln-task-activity:set-entries', this._onSet);
		dispatch(dom, 'ln-task-activity:request-data', {});
	}

	TaskActivity.prototype.render = function () {
		if (!this.dom[KEY]) return;
		renderList(this.dom.querySelector('ol'), this.entries.slice().reverse(), 'task-activity-row', entry => entry.id, (row, entry) => fill(row, view(entry)), 'ln-task-activity');
	};

	TaskActivity.prototype.destroy = function () {
		this.dom.removeEventListener('ln-task-activity:set-entries', this._onSet);
		this.dom.querySelector('ol').replaceChildren();
		delete this.dom[KEY];
	};

	registerComponent('data-ln-task-activity', KEY, TaskActivity, 'ln-task-activity', { attributes: ATTRIBUTES });
})();
