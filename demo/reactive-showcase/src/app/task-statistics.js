// Figures for the tasks it is given. Nothing is cached: every delivery recomputes, and the
// "computed" counter in the markup counts exactly that.
(function () {
	const { registerComponent, defineAttrs, attrSpec, createBatcher, dispatch, fill, renderList } = window.Ashlar;

	const KEY = 'ashlarTaskStatistics';
	const COMPUTED = 'data-ashlar-task-statistics-computed';
	const SUMMARY = ['shown', 'total', 'todo', 'active', 'review', 'done', 'overdue', 'percent', 'computed'];

	const ATTRIBUTES = {
		'data-ashlar-task-statistics': { type: 'marker', description: 'Counts, overdue, completion and workload for the tasks it is given' },
		'data-ashlar-task-statistics-today': { prop: 'today', type: 'string', fallback: '', effect: redraw, description: 'ISO date that overdue is measured against; the real date when absent' },
		'data-ashlar-task-statistics-computed': { prop: 'computed', type: 'integer', fallback: 0, description: 'How many times the figures were computed' },
		'data-ashlar-task-statistics-workload': { type: 'marker', description: 'The list that receives one row per person' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function redraw(el) {
		el[KEY].draw();
	}

	function countBy(tasks, key) {
		const counts = {};
		for (const task of tasks) counts[task[key]] = (counts[task[key]] || 0) + 1;
		return counts;
	}

	function isOverdue(task, today) {
		return task.status !== 'done' && task.due !== '' && task.due < today;
	}

	function workloadOf(tasks) {
		const open = countBy(tasks.filter(task => task.status !== 'done'), 'assignee');
		return Object.keys(open)
			.sort((a, b) => open[b] - open[a] || a.localeCompare(b))
			.map(name => ({ name, open: open[name] }));
	}

	function summarize(tasks, total, today) {
		const byStatus = countBy(tasks, 'status');
		const done = byStatus.done || 0;
		return {
			shown: tasks.length,
			total,
			todo: byStatus.todo || 0,
			active: byStatus.active || 0,
			review: byStatus.review || 0,
			done,
			overdue: tasks.filter(task => isOverdue(task, today)).length,
			percent: tasks.length ? Math.round(done * 100 / tasks.length) : 0
		};
	}

	function TaskStatistics(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.tasks = [];
		this.total = 0;
		this.draw = createBatcher(() => this.render());

		this._onSet = e => {
			this.tasks = e.detail.tasks;
			this.total = e.detail.total;
			this.draw();
		};
		dom.addEventListener('ashlar-task-statistics:set-tasks', this._onSet);
		dispatch(dom, 'ashlar-task-statistics:request-data', {});
	}

	TaskStatistics.prototype.render = function () {
		if (!this.dom[KEY]) return;
		const today = this.today || new Date().toISOString().slice(0, 10);
		const computed = this.computed + 1;
		this.dom.setAttribute(COMPUTED, String(computed));
		fill(this.dom, Object.assign(summarize(this.tasks, this.total, today), { computed }));
		renderList(this.dom.querySelector('[data-ashlar-task-statistics-workload]'), workloadOf(this.tasks), 'task-workload-row', row => row.name, (el, row) => fill(el, row), 'ashlar-task-statistics');
	};

	TaskStatistics.prototype.destroy = function () {
		this.dom.removeEventListener('ashlar-task-statistics:set-tasks', this._onSet);
		this.dom.removeAttribute(COMPUTED);
		renderList(this.dom.querySelector('[data-ashlar-task-statistics-workload]'), [], 'task-workload-row', row => row.name, () => {}, 'ashlar-task-statistics');
		const blank = {};
		for (const name of SUMMARY) blank[name] = null;
		fill(this.dom, blank);
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-statistics', KEY, TaskStatistics, 'ashlar-task-statistics', { attributes: ATTRIBUTES });
})();
