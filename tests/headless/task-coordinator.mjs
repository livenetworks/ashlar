import { run, assert, sleep } from './_harness.mjs';

// Verifies the eight custom-coordinator acceptance scenarios documented in
// docs/custom-coordinator.md §3 Step 11 against demo/reactive-showcase/index.html:
// 1. Initialization
// 2. Multiple consumers
// 3. Multiple writers
// 4. Data updates (create, update, delete)
// 5. Error handling
// 6. Dynamic consumer insertion
// 7. Consumer removal
// 8. Coordinator destruction (manual destroy() and DOM removal lifecycle)

const waitFor = (page, fn, ...args) => page.waitForFunction(fn, { timeout: 15000 }, ...args);

await run('task-coordinator', async ({ page, baseUrl }) => {
	const consoleErrors = [];
	page.on('console', msg => {
		if (msg.type() === 'error' && !msg.text().includes('Failed to load resource')) {
			consoleErrors.push(msg.text());
		}
	});

	await page.goto(new URL('../reactive-showcase/index.html', baseUrl).href, { waitUntil: 'load' });
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 24);

	console.log('\n--- 1. Initialization ---');
	const init = await page.evaluate(() => ({
		coordinator: !!document.getElementById('workspace-app').ashlarTaskCoordinator,
		list: !!document.getElementById('task-list').ashlarTaskList,
		details: !!document.getElementById('task-details').ashlarTaskDetails,
		form: !!document.getElementById('task-form').ashlarTaskForm,
		statistics: !!document.getElementById('task-statistics').ashlarTaskStatistics,
		activity: !!document.getElementById('task-activity').ashlarTaskActivity,
		rows: document.querySelectorAll('#task-list [data-ashlar-item]').length,
		shown: document.querySelector('#task-statistics [data-ashlar-field="shown"]').textContent.trim(),
		total: document.querySelector('#task-statistics [data-ashlar-field="total"]').textContent.trim(),
		overdue: document.querySelector('#task-statistics [data-ashlar-field="overdue"]').textContent.trim()
	}));
	assert(init.coordinator && init.list && init.details && init.form && init.statistics && init.activity, 'coordinator and all five consumers initialised');
	assert(init.rows === 24 && init.shown === '24' && init.total === '24', 'seeded store hydrated 24 tasks across list and statistics');
	assert(init.overdue === '4', 'derived statistics calculated 4 overdue tasks against 2026-12-14');

	console.log('\n--- 2. Multiple consumers & selection clearing ---');
	const readDetailsDom = () => page.evaluate(() => {
		const root = document.querySelector('#task-details [data-state="task"]');
		const fields = {};
		for (const name of ['title', 'description', 'status', 'priority', 'assignee', 'due', 'note']) {
			fields[name] = root.querySelector(`[data-ashlar-field="${name}"]`)?.textContent ?? '';
		}
		return {
			fields,
			statusAttr: root.querySelector('[data-ashlar-field="status"]').getAttribute('data-status'),
			priorityAttr: root.querySelector('[data-ashlar-field="priority"]').getAttribute('data-priority'),
			dueAttr: root.querySelector('[data-ashlar-field="due"]').getAttribute('datetime'),
			pressed: [...root.querySelectorAll('[data-ashlar-task-details-status]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-ashlar-task-details-status'))
		};
	});

	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-select', { id: 't-03' });
	});
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]')?.textContent === 'Write onboarding guide');
	const synced = await page.evaluate(() => ({
		selected: document.getElementById('workspace-app').getAttribute('data-ashlar-task-coordinator-selected'),
		listTask: document.getElementById('task-list').getAttribute('data-ashlar-task-list-task'),
		detailsTask: document.getElementById('task-details').getAttribute('data-ashlar-task-details-task'),
		formTask: document.getElementById('task-form').getAttribute('data-ashlar-task-form-task'),
		currentRows: document.querySelectorAll('#task-list [aria-current="true"]').length,
		formTitle: document.querySelector('#task-form [name="title"]').value
	}));
	const selectedDetails = await readDetailsDom();
	assert(synced.selected === 't-03', 'coordinator stored selection on data-ashlar-task-coordinator-selected');
	assert(synced.listTask === 't-03' && synced.detailsTask === 't-03' && synced.formTask === 't-03', 'coordinator mirrored selection attribute to list, details, and form');
	assert(synced.currentRows === 1 && synced.formTitle === 'Write onboarding guide', 'list row marked current and form prefilled');
	assert(
		selectedDetails.fields.title === 'Write onboarding guide'
		&& selectedDetails.fields.description === 'Step-by-step guide for new team members, with screenshots.'
		&& selectedDetails.fields.status === 'todo'
		&& selectedDetails.fields.priority === 'medium'
		&& selectedDetails.fields.assignee === 'Elena Stojanova'
		&& selectedDetails.fields.due === '2026-12-22'
		&& selectedDetails.statusAttr === 'todo'
		&& selectedDetails.priorityAttr === 'medium'
		&& selectedDetails.dueAttr === '2026-12-22'
		&& selectedDetails.pressed.join(',') === 'todo',
		'selecting a task populates all rendered detail fields, bound attributes, and aria-pressed'
	);

	// Clear selection and verify rendered fields + attributes are emptied (no stale DOM values)
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-form'), 'ashlar-task-form:request-new', {});
	});
	await waitFor(page, () => !document.getElementById('task-details').hasAttribute('data-ashlar-task-details-task') && document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === '');
	const clearedDetails = await readDetailsDom();
	assert(
		Object.values(clearedDetails.fields).every(v => v === '')
		&& clearedDetails.statusAttr === null
		&& clearedDetails.priorityAttr === null
		&& clearedDetails.dueAttr === null
		&& clearedDetails.pressed.length === 0,
		'clearing selection empties all rendered detail fields, removes bound attributes, and resets aria-pressed'
	);

	// Select another task after clearing, then re-select t-03 for the multi-writer step
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-select', { id: 't-02' });
	});
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]')?.textContent === 'Fix API rate limiter bug');
	const nextDetails = await readDetailsDom();
	assert(
		nextDetails.fields.title === 'Fix API rate limiter bug'
		&& nextDetails.fields.assignee === 'Marko Nikolov'
		&& nextDetails.priorityAttr === 'urgent'
		&& nextDetails.pressed.join(',') === 'active',
		'selecting another task after clearing renders its fields and status cleanly'
	);
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-select', { id: 't-03' });
	});
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]')?.textContent === 'Write onboarding guide');

	console.log('\n--- 3. Multiple writers ---');
	await page.evaluate(() => {
		const { dispatch } = window.Ashlar;
		dispatch(document.getElementById('task-details'), 'ashlar-task-details:request-update', { id: 't-03', data: { status: 'done' } });
		dispatch(document.getElementById('task-form'), 'ashlar-task-form:request-update', { id: 't-03', data: { title: 'Write onboarding guide (v2)' } });
		dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-update', { id: 't-03', data: { note: 'Reviewed by QA' } });
	});
	await waitFor(page, () => {
		const row = document.querySelector('#task-list [data-ashlar-item-id="t-03"]');
		return row
			&& row.querySelector('[data-ashlar-field="title"]').textContent === 'Write onboarding guide (v2)'
			&& row.querySelector('[data-ashlar-field="status"]').textContent === 'done'
			&& row.querySelector('[data-ashlar-task-list-note]').value === 'Reviewed by QA';
	});
	const merged = await page.evaluate(async () => {
		const rec = await document.getElementById('tasks-store').ashlarDataStore.getById('t-03');
		return {
			storeTitle: rec.title,
			storeStatus: rec.status,
			storeNote: rec.note,
			detailsTitle: document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent,
			detailsNote: document.querySelector('#task-details [data-state="task"] [data-ashlar-field="note"]').textContent,
			donePressed: document.querySelector('#task-details [data-ashlar-task-details-status="done"]').getAttribute('aria-pressed')
		};
	});
	assert(merged.storeTitle === 'Write onboarding guide (v2)' && merged.storeStatus === 'done' && merged.storeNote === 'Reviewed by QA', 'three concurrent writers merged cleanly in ashlar-data-store');
	assert(merged.detailsTitle === 'Write onboarding guide (v2)' && merged.detailsNote === 'Reviewed by QA' && merged.donePressed === 'true', 'details view reflects all three merged fields');

	// Restore t-03
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('tasks-module'), 'ashlar-data-coordinator:request-update', {
			id: 't-03',
			data: { title: 'Write onboarding guide', status: 'todo', note: '' }
		});
	});
	await waitFor(page, () => document.querySelector('#task-list [data-ashlar-item-id="t-03"] [data-ashlar-field="status"]')?.textContent === 'todo');

	console.log('\n--- 4. Data updates (create & delete selected) ---');
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-form'), 'ashlar-task-form:request-create', {
			data: {
				title: 'Coordinator tutorial task',
				description: 'Created during Step 11 verification.',
				priority: 'high',
				assignee: 'Ana Petrova',
				due: '2026-12-28'
			}
		});
	});
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 25 && document.querySelector('#task-statistics [data-ashlar-field="total"]').textContent === '25');
	const createdId = await page.evaluate(async () => {
		const all = (await document.getElementById('tasks-store').ashlarDataStore.getAll({})).data;
		const found = all.find(t => t.title === 'Coordinator tutorial task');
		return found ? { id: found.id, status: found.status, note: found.note } : null;
	});
	assert(createdId && createdId.status === 'todo' && createdId.note === '', 'coordinator added default status and empty note on create');

	await page.evaluate(id => {
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-select', { id });
	}, createdId.id);
	await waitFor(page, id => document.getElementById('task-details').getAttribute('data-ashlar-task-details-task') === id && document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === 'Coordinator tutorial task', createdId.id);

	await page.evaluate(id => {
		window.Ashlar.dispatch(document.getElementById('task-details'), 'ashlar-task-details:request-delete', { id });
	}, createdId.id);
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 24 && document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === '');
	const afterDelete = await page.evaluate(() => ({
		selected: document.getElementById('workspace-app').hasAttribute('data-ashlar-task-coordinator-selected'),
		detailsTask: document.getElementById('task-details').hasAttribute('data-ashlar-task-details-task'),
		latestLog: document.querySelector('#task-activity ol > li h4')?.textContent.replace(/\s+/g, ' ').trim() ?? ''
	}));
	const deletedDetails = await readDetailsDom();
	assert(!afterDelete.selected && !afterDelete.detailsTask, 'deleting the selected task cleared selection on coordinator and details');
	assert(
		Object.values(deletedDetails.fields).every(v => v === '')
		&& deletedDetails.statusAttr === null
		&& deletedDetails.priorityAttr === null
		&& deletedDetails.dueAttr === null
		&& deletedDetails.pressed.length === 0,
		'deleting the selected task cleared all rendered detail fields, attributes, and aria-pressed'
	);
	assert(afterDelete.latestLog.includes('deleted') && afterDelete.latestLog.includes('Coordinator tutorial task'), 'activity log captured title before store deletion');

	// Verify selecting another task and updating status after delete still works
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-select', { id: 't-04' });
	});
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]')?.textContent === 'Review API authentication flow');
	await page.evaluate(() => {
		document.querySelector('#task-details [data-ashlar-task-details-status="active"]').click();
	});
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="status"]')?.textContent === 'active');
	await page.evaluate(() => {
		document.querySelector('#task-details [data-ashlar-task-details-status="review"]').click();
	});
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="status"]')?.textContent === 'review');
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-form'), 'ashlar-task-form:request-new', {});
	});
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === '');

	console.log('\n--- 5. Error handling ---');
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('tasks-store'), 'ashlar-data-store:mutation-error', { operation: 'update', error: new Error('simulated failure') });
	});
	await waitFor(page, () => document.getElementById('workspace-app').hasAttribute('data-ashlar-task-coordinator-error'));
	assert(await page.evaluate(() => getComputedStyle(document.getElementById('task-error')).display !== 'none'), 'store mutation-error sets error attribute and shows alert');

	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-update', { id: 't-05', data: { note: 'recover' } });
	});
	await waitFor(page, () => !document.getElementById('workspace-app').hasAttribute('data-ashlar-task-coordinator-error'));
	assert(await page.evaluate(() => getComputedStyle(document.getElementById('task-error')).display === 'none'), 'next successful store write clears error attribute');
	await page.evaluate(() => {
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-update', { id: 't-05', data: { note: '' } });
	});
	await waitFor(page, () => document.querySelector('#task-list [data-ashlar-item-id="t-05"] [data-ashlar-task-list-note]')?.value === '');

	console.log('\n--- 6. Dynamic consumer insertion ---');
	await page.evaluate(() => {
		document.getElementById('task-extras').append(document.getElementById('task-extra-consumer').content.cloneNode(true));
	});
	await waitFor(page, () => {
		const extra = document.querySelector('#task-extras > [data-ashlar-task-activity]');
		return extra && extra.ashlarTaskActivity && extra.querySelectorAll('ol > li').length > 0;
	});
	const dynamicSync = await page.evaluate(() => {
		const mainCount = document.querySelectorAll('#task-activity ol > li').length;
		const extraCount = document.querySelectorAll('#task-extras > [data-ashlar-task-activity] ol > li').length;
		return { mainCount, extraCount };
	});
	assert(dynamicSync.extraCount > 0 && dynamicSync.extraCount === dynamicSync.mainCount, 'dynamically inserted consumer auto-mounted and received current entries');

	console.log('\n--- 7. Consumer removal ---');
	const postRemovalDeliveries = await page.evaluate(async () => {
		const extra = document.querySelector('#task-extras > [data-ashlar-task-activity]');
		let count = 0;
		extra.addEventListener('ashlar-task-activity:set-entries', () => { count++; });
		extra.remove();
		await new Promise(r => setTimeout(r, 50));
		const destroyedInstance = !extra.ashlarTaskActivity && extra.querySelectorAll('ol > li').length === 0;
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-update', { id: 't-05', data: { note: 'after remove' } });
		await new Promise(r => setTimeout(r, 200));
		window.Ashlar.dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-update', { id: 't-05', data: { note: '' } });
		await new Promise(r => setTimeout(r, 150));
		return { count, destroyedInstance };
	});
	assert(postRemovalDeliveries.destroyedInstance && postRemovalDeliveries.count === 0, 'removed consumer ran destroy() and received 0 updates afterwards');

	console.log('\n--- 8. Coordinator destruction ---');
	// Verify subtree-isolated DOM removal lifecycle on a dynamic coordinator instance first
	const domRemovalDestroyed = await page.evaluate(async () => {
		const host = document.createElement('section');
		host.setAttribute('data-ashlar-task-coordinator', '');
		document.body.appendChild(host);
		await new Promise(r => setTimeout(r, 50));
		const mounted = !!host.ashlarTaskCoordinator;
		host.remove();
		await new Promise(r => setTimeout(r, 50));
		return mounted && !host.ashlarTaskCoordinator;
	});
	assert(domRemovalDestroyed, 'removing a coordinator element from the DOM triggers destroy() via lifecycle observer');

	// Now arm selection + error state on #workspace-app, call destroy(), and confirm full teardown
	await page.evaluate(() => {
		const { dispatch } = window.Ashlar;
		dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-select', { id: 't-01' });
		dispatch(document.getElementById('tasks-module'), 'ashlar-data-coordinator:error', { operation: 'test', error: new Error('arm') });
	});
	await waitFor(page, () =>
		document.getElementById('workspace-app').getAttribute('data-ashlar-task-coordinator-selected') === 't-01'
		&& document.getElementById('workspace-app').hasAttribute('data-ashlar-task-coordinator-error')
		&& document.getElementById('task-details').getAttribute('data-ashlar-task-details-task') === 't-01'
	);

	const afterDestroy = await page.evaluate(async () => {
		const app = document.getElementById('workspace-app');
		const store = document.getElementById('tasks-store').ashlarDataStore;
		const beforeRecord = await store.getById('t-01');

		app.ashlarTaskCoordinator.destroy();

		// Dispatch requests and errors after destroy — none should be handled by the destroyed coordinator
		const { dispatch } = window.Ashlar;
		dispatch(document.getElementById('task-list'), 'ashlar-task-list:request-select', { id: 't-02' });
		dispatch(document.getElementById('task-details'), 'ashlar-task-details:request-update', { id: 't-01', data: { status: 'done' } });
		dispatch(document.getElementById('tasks-module'), 'ashlar-data-coordinator:error', { operation: 'post-destroy', error: new Error('ignored') });
		await new Promise(r => setTimeout(r, 150));

		const afterRecord = await store.getById('t-01');
		return {
			instanceDeleted: app.ashlarTaskCoordinator === undefined,
			errorCleared: !app.hasAttribute('data-ashlar-task-coordinator-error'),
			listFollowCleared: !document.getElementById('task-list').hasAttribute('data-ashlar-task-list-task'),
			detailsFollowCleared: !document.getElementById('task-details').hasAttribute('data-ashlar-task-details-task'),
			formFollowCleared: !document.getElementById('task-form').hasAttribute('data-ashlar-task-form-task'),
			selectedUnchanged: app.getAttribute('data-ashlar-task-coordinator-selected') === 't-01',
			storeUnchanged: beforeRecord.status === afterRecord.status
		};
	});
	assert(afterDestroy.instanceDeleted, 'destroy() deleted workspace.ashlarTaskCoordinator');
	assert(afterDestroy.errorCleared && afterDestroy.listFollowCleared && afterDestroy.detailsFollowCleared && afterDestroy.formFollowCleared, 'destroy() cleared error attribute and all consumer follow attributes');
	assert(afterDestroy.selectedUnchanged && afterDestroy.storeUnchanged, 'destroyed coordinator ignored subsequent select, write, and error events');

	// Verify ashlar-task-details destroy() removes set-task and click listeners and clears fields
	const detailsTeardown = await page.evaluate(() => {
		const details = document.getElementById('task-details');
		details.setAttribute('data-ashlar-task-details-task', 't-01');
		let outboundRequests = 0;
		details.addEventListener('ashlar-task-details:request-update', () => { outboundRequests++; });
		details.addEventListener('ashlar-task-details:request-delete', () => { outboundRequests++; });

		details.ashlarTaskDetails.destroy();

		window.Ashlar.dispatch(details, 'ashlar-task-details:set-task', {
			task: { title: 'Stale after destroy', description: 'Should not render', status: 'active', priority: 'high', assignee: 'Ana', due: '2026-12-18', note: 'x' }
		});
		details.querySelector('[data-ashlar-task-details-status="done"]').click();
		return {
			instanceDeleted: details.ashlarTaskDetails === undefined,
			titleAfterSet: details.querySelector('[data-ashlar-field="title"]').textContent,
			statusAttr: details.querySelector('[data-ashlar-field="status"]').getAttribute('data-status'),
			anyPressed: [...details.querySelectorAll('[data-ashlar-task-details-status]')].some(b => b.hasAttribute('aria-pressed')),
			outboundRequests
		};
	});
	assert(
		detailsTeardown.instanceDeleted
		&& detailsTeardown.titleAfterSet === ''
		&& detailsTeardown.statusAttr === null
		&& !detailsTeardown.anyPressed
		&& detailsTeardown.outboundRequests === 0,
		'destroying ashlar-task-details clears fields/ARIA and leaves no active set-task or click listeners'
	);

	assert(consoleErrors.length === 0, 'no console errors (' + consoleErrors.join(' | ') + ')');
});
