import { chooseFilter, clearQuery, computedCount, fillForm, one, request, rowCount, rowOf, selectTask, settled, shown, startNewTask, stored, submitForm, taskById, tasksModule, tasksStore, typeSearch, until } from './lib.js';

// A. One write through the form reaches the list, the statistics and the activity timeline.
export async function a() {
	await clearQuery();
	await startNewTask();
	const before = { rows: rowCount(), shown: shown(), store: await tasksStore().count() };

	fillForm({ title: 'Scenario A task', description: 'Created by scenario A', priority: 'high', assignee: 'Sara Trajkovska', due: '2026-12-24' });
	submitForm();
	await until(() => rowCount() === before.rows + 1, 'the new row');
	await settled();

	const after = { rows: rowCount(), shown: shown(), store: await tasksStore().count() };
	const latest = one('#task-activity ol > li h4').textContent;
	const created = (await tasksStore().getAll({ search: 'Scenario A task' })).data[0];

	request(tasksModule(), 'delete', { id: created.id });
	await until(() => rowCount() === before.rows, 'cleanup of the new task');
	await settled();

	return {
		pass: after.rows === before.rows + 1 && after.shown === before.shown + 1 && after.store === before.store + 1
			&& latest.includes('created') && latest.includes('Scenario A task'),
		observed: {
			rowsBefore: before.rows, rowsAfter: after.rows,
			shownBefore: before.shown, shownAfter: after.shown,
			storeBefore: before.store, storeAfter: after.store,
			latestActivity: latest.replace(/\s+/g, ' ').trim()
		}
	};
}

// B. Two components write different fields of one task at the same time. Both writes survive.
export async function b() {
	await clearQuery();
	const id = 't-03';
	const original = await selectTask(id);
	const edited = original.title + ' (edited)';
	try {
		one('[data-ashlar-task-details-status="done"]').click();
		fillForm({ title: edited });
		submitForm();
		await stored(id, { status: 'done', title: edited });
		await until(() => one('[data-ashlar-field="status"]', rowOf(id)).textContent === 'done'
			&& one('[data-ashlar-field="title"]', rowOf(id)).textContent === edited
			&& one('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === edited
			&& one('[data-ashlar-task-details-status="done"]').getAttribute('aria-pressed') === 'true', 'both writes shown');

		const task = await taskById(id);
		return {
			pass: task.status === 'done' && task.title === edited,
			observed: {
				storeStatus: task.status, storeTitle: task.title,
				rowStatus: one('[data-ashlar-field="status"]', rowOf(id)).textContent,
				rowTitle: one('[data-ashlar-field="title"]', rowOf(id)).textContent,
				detailsTitle: one('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent,
				detailsDonePressed: one('[data-ashlar-task-details-status="done"]').getAttribute('aria-pressed')
			}
		};
	} finally {
		request(tasksModule(), 'update', { id, data: { title: original.title, status: original.status } });
		await stored(id, { title: original.title, status: original.status });
		await settled();
		await startNewTask();
	}
}

// C. The figures come from ordinary functions that run on every delivery. The counter says how often.
export async function c() {
	await clearQuery();
	const statistics = one('#task-statistics');
	const today = statistics.getAttribute('data-ashlar-task-statistics-today');
	const overdue = () => Number(one('[data-ashlar-field="overdue"]', statistics).textContent);
	await settled();
	const start = { computed: computedCount(), overdue: overdue() };

	try {
		request(tasksModule(), 'update', { id: 't-05', data: { note: 'scenario C' } });
		await stored('t-05', { note: 'scenario C' });
		await settled();
		const afterNote = { computed: computedCount() };

		statistics.setAttribute('data-ashlar-task-statistics-today', '2026-12-31');
		await until(() => computedCount() > afterNote.computed, 'recomputed for another date');
		await settled();
		const afterToday = { computed: computedCount(), overdue: overdue() };
		statistics.setAttribute('data-ashlar-task-statistics-today', today);
		await until(() => overdue() === start.overdue, 'date restored');
		await settled();

		const beforeBlock = computedCount();
		for (let index = 0; index < 10; index++) request(tasksModule(), 'update', { id: 't-06', data: { note: 'block ' + index } });
		await stored('t-06', { note: 'block 9' });
		await settled();
		const blockComputed = computedCount() - beforeBlock;

		const observed = {
			computedAtStart: start.computed,
			computedAfterNoteWrite: afterNote.computed,
			recomputesForOneNoteWrite: afterNote.computed - start.computed,
			overdueAtFixedDate: start.overdue,
			overdueAtLaterDate: afterToday.overdue,
			recomputesForDateChange: afterToday.computed - afterNote.computed,
			writesInBlock: 10,
			recomputesForBlock: blockComputed
		};
		return {
			pass: observed.recomputesForOneNoteWrite === 1 && afterToday.overdue > start.overdue
				&& observed.recomputesForDateChange === 1 && blockComputed === 1,
			observed
		};
	} finally {
		statistics.setAttribute('data-ashlar-task-statistics-today', today);
		request(tasksModule(), 'update', { id: 't-05', data: { note: '' } });
		request(tasksModule(), 'update', { id: 't-06', data: { note: '' } });
		await stored('t-05', { note: '' });
		await stored('t-06', { note: '' });
		await settled();
	}
}

// D. Search and filters narrow the list and the statistics together, and both match the store.
export async function d() {
	await clearQuery();
	const total = await tasksStore().count();
	const combos = [
		{ search: '', status: 'active', priority: null },
		{ search: 'api', status: 'active', priority: null },
		{ search: 'api', status: 'active', priority: 'high' },
		{ search: '', status: null, priority: 'urgent' }
	];
	const observed = { total };
	const triples = [];
	try {
		for (const [index, combo] of combos.entries()) {
			chooseFilter('status', combo.status);
			chooseFilter('priority', combo.priority);
			typeSearch(combo.search);
			const filters = {};
			if (combo.status) filters.status = [combo.status];
			if (combo.priority) filters.priority = [combo.priority];
			const expected = (await tasksStore().getAll({ search: combo.search, filters })).filtered;
			await until(() => rowCount() === expected && shown() === expected, 'combination ' + (index + 1)).catch(() => {});
			await settled();
			const triple = { rows: rowCount(), statistics: shown(), store: expected };
			triples.push(triple);
			observed['combination' + (index + 1)] = 'list ' + triple.rows + ', statistics ' + triple.statistics + ', store ' + triple.store;
		}
	} finally {
		await clearQuery();
	}
	const consistent = triples.every(triple => triple.rows === triple.statistics && triple.statistics === triple.store);
	return {
		pass: consistent && triples[1].store > 0 && triples[1].store < triples[0].store && triples[0].store < total,
		observed
	};
}
