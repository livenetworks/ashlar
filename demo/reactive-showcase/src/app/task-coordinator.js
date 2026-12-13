// The one component that knows several consumers. It listens on its own element, never on
// document, and writes only through the data coordinator it contains.
(function () {
	const { registerComponent, defineAttrs, attrSpec, dispatch } = window.Ashlar;

	const KEY = 'ashlarTaskCoordinator';
	const ERROR = 'data-ashlar-task-coordinator-error';
	const LOG_LIMIT = 50;
	const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note'];

	// One row per consumer: where to find it, what it asks with, what it is told.
	// `follows` mirrors the selection onto the consumer; `refresh` re-sends after every list render.
	const CONSUMERS = [
		{ selector: '[data-ashlar-task-list]', request: 'ashlar-task-list:request-data', follows: 'data-ashlar-task-list-task' },
		{ selector: '[data-ashlar-task-details]', request: 'ashlar-task-details:request-data', follows: 'data-ashlar-task-details-task', set: 'ashlar-task-details:set-task', detail: 'task', refresh: true },
		{ selector: '[data-ashlar-task-form]', request: 'ashlar-task-form:request-data', follows: 'data-ashlar-task-form-task', set: 'ashlar-task-form:set-task', detail: 'task' },
		{ selector: '[data-ashlar-task-statistics]', request: 'ashlar-task-statistics:request-data', set: 'ashlar-task-statistics:set-tasks', detail: 'tasks', refresh: true },
		{ selector: '[data-ashlar-task-activity]', request: 'ashlar-task-activity:request-data', set: 'ashlar-task-activity:set-entries', detail: 'entries', refresh: true }
	];

	const ATTRIBUTES = {
		'data-ashlar-task-coordinator': { type: 'marker', description: 'Coordinates the task consumers inside it' },
		'data-ashlar-task-coordinator-selected': { prop: 'selected', type: 'string', fallback: '', effect: follow, description: 'Id of the selected task' },
		'data-ashlar-task-coordinator-error': { type: 'boolean', description: 'Present from a failed write until the next successful one' }
	};
	const ATTR_SPEC = attrSpec(ATTRIBUTES);

	function follow(el) {
		el[KEY]._follow();
	}

	function TaskCoordinator(dom) {
		this.dom = dom;
		defineAttrs(this, dom, ATTR_SPEC);
		this.log = [];
		this._seq = 0;
		this._titles = new Map();
		this._listeners = [];

		this._on('ashlar-task-list:request-select', e => this._select(e.detail.id));
		this._on('ashlar-task-list:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ashlar-task-details:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ashlar-task-details:request-delete', e => this._remove(e.detail.id));
		this._on('ashlar-task-form:request-create', e => this._write('create', { data: Object.assign({ status: 'todo', note: '' }, e.detail.data) }));
		this._on('ashlar-task-form:request-update', e => this._write('update', { id: e.detail.id, data: e.detail.data }));
		this._on('ashlar-task-form:request-new', () => this._select(''));
		for (const consumer of CONSUMERS) this._on(consumer.request, e => this._serve(consumer, e.target));

		this._on('ashlar-list:rendered', () => this._refresh());
		this._on('ashlar-data-store:created', e => this._record('created', e.detail));
		this._on('ashlar-data-store:updated', e => this._record('updated', e.detail));
		this._on('ashlar-data-store:deleted', e => this._record('deleted', e.detail));
		this._on('ashlar-data-store:mutation-error', () => this._fail());
		this._on('ashlar-data-store:initialization-error', () => this._fail());
		this._on('ashlar-data-coordinator:error', () => this._fail());
	}

	// Only events from this coordinator's own subtree count, so a nested workspace stays separate.
	TaskCoordinator.prototype._on = function (name, handler) {
		const listener = e => {
			if (e.target.closest('[data-ashlar-task-coordinator]') === this.dom) handler(e);
		};
		this.dom.addEventListener(name, listener);
		this._listeners.push([name, listener]);
	};

	TaskCoordinator.prototype._store = function () {
		return this.dom.querySelector('[data-ashlar-data-store]').ashlarDataStore;
	};

	TaskCoordinator.prototype._select = function (id) {
		if (id) this.dom.setAttribute('data-ashlar-task-coordinator-selected', id);
		else this.dom.removeAttribute('data-ashlar-task-coordinator-selected');
	};

	TaskCoordinator.prototype._write = function (action, detail) {
		dispatch(this.dom.querySelector('[data-ashlar-data-coordinator]'), 'ashlar-data-coordinator:request-' + action, detail);
	};

	// The title is gone from the store once the record is deleted, so the activity log reads it first.
	TaskCoordinator.prototype._remove = function (id) {
		this._store().getById(id).then(task => {
			this._titles.set(id, task ? task.title : '');
			this._write('delete', { id });
		});
	};

	// The data coordinator exposes no read of its current query, so the documented attributes are parsed here.
	TaskCoordinator.prototype._query = function () {
		const module = this.dom.querySelector('[data-ashlar-data-coordinator]');
		const params = new URLSearchParams(module.getAttribute('data-ashlar-data-coordinator-filters') || '');
		const filters = {};
		for (const key of new Set(params.keys())) filters[key] = params.getAll(key);
		return { search: module.getAttribute('data-ashlar-data-coordinator-search') || '', filters };
	};

	TaskCoordinator.prototype._detail = function (kind) {
		if (kind === 'entries') return Promise.resolve({ entries: this.log.slice() });
		const store = this._store();
		return Promise.resolve(store.ready).then(() => {
			if (kind === 'tasks') return store.getAll(this._query()).then(r => ({ tasks: r.data, total: r.total, filtered: r.filtered }));
			if (!this.selected) return { task: null };
			return store.getById(this.selected).then(task => ({ task }));
		});
	};

	TaskCoordinator.prototype._serve = function (consumer, el) {
		if (consumer.follows) {
			if (this.selected) el.setAttribute(consumer.follows, this.selected);
			else el.removeAttribute(consumer.follows);
		}
		if (!consumer.set) return;
		this._detail(consumer.detail).then(detail => {
			// The consumer may have been removed while the read was running.
			if (this.dom[KEY] === this && this.dom.contains(el)) dispatch(el, consumer.set, detail);
		});
	};

	TaskCoordinator.prototype._each = function (consumer, fn) {
		for (const el of this.dom.querySelectorAll(consumer.selector)) fn(el);
	};

	TaskCoordinator.prototype._follow = function () {
		for (const consumer of CONSUMERS) {
			if (consumer.follows) this._each(consumer, el => this._serve(consumer, el));
		}
	};

	TaskCoordinator.prototype._refresh = function () {
		for (const consumer of CONSUMERS) {
			if (consumer.refresh) this._each(consumer, el => this._serve(consumer, el));
		}
	};

	TaskCoordinator.prototype._record = function (kind, detail) {
		this.dom.removeAttribute(ERROR);
		if (kind === 'deleted') {
			if (detail.missing) return;
			const ids = detail.ids || [detail.id];
			for (const id of ids) {
				this._push('deleted', this._titles.get(id) || '', []);
				this._titles.delete(id);
			}
			if (ids.includes(this.selected)) this._select('');
			return;
		}
		const previous = detail.previous || {};
		const fields = kind === 'created' ? [] : TASK_FIELDS.filter(name => detail.record[name] !== previous[name]);
		if (kind === 'updated' && !fields.length) return;
		this._push(kind, detail.record.title, fields);
	};

	TaskCoordinator.prototype._push = function (kind, title, fields) {
		this.log.push({ id: ++this._seq, at: Math.floor(Date.now() / 1000), kind, title, fields: fields.join(', ') });
		if (this.log.length > LOG_LIMIT) this.log.shift();
	};

	TaskCoordinator.prototype._fail = function () {
		this.dom.setAttribute(ERROR, '');
	};

	TaskCoordinator.prototype.destroy = function () {
		for (const [name, listener] of this._listeners) this.dom.removeEventListener(name, listener);
		this.dom.removeAttribute(ERROR);
		for (const consumer of CONSUMERS) {
			if (consumer.follows) this._each(consumer, el => el.removeAttribute(consumer.follows));
		}
		delete this.dom[KEY];
	};

	registerComponent('data-ashlar-task-coordinator', KEY, TaskCoordinator, 'ashlar-task-coordinator', { attributes: ATTRIBUTES });
})();
