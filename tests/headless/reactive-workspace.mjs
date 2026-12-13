import { run, assert, sleep } from './_harness.mjs';

// Opens demo/reactive-showcase/index.html (the workspace). It uses the application like a person,
// runs scenarios A to K, and runs the data-changing scenarios a second time to prove they restore what they change.
const SCENARIOS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'];
const REPEATED = ['a', 'b', 'c', 'd', 'h', 'j'];

const waitFor = (page, fn, ...args) => page.waitForFunction(fn, { timeout: 15000 }, ...args);
const rowCount = page => page.evaluate(() => document.querySelectorAll('#task-list [data-ashlar-item]').length);
const text = (page, selector) => page.evaluate(sel => document.querySelector(sel)?.textContent.trim() ?? null, selector);
const clickLabel = (page, list, name) => page.evaluate((selector, label) => {
	[...document.querySelectorAll(selector + ' label')].find(el => el.textContent.trim() === label).click();
}, list, name);
const clickRowTitle = (page, title) => page.evaluate(value => {
	[...document.querySelectorAll('#task-list [data-ashlar-field="title"]')].find(el => el.textContent === value).click();
}, title);

const BENCHES = ['normal', 'windowed'];

// Loads 1,000 records the way a visitor does and waits until the button is free again.
async function loadBench(page, kind) {
	await page.evaluate(name => {
		const panel = document.querySelector('[data-bench="' + name + '"]');
		panel.querySelector('input[value="1000"]').click();
		panel.querySelector('[data-bench-load]').click();
	}, kind);
	await waitFor(page, name => !document.querySelector('[data-bench="' + name + '"] [data-bench-load]').disabled, kind);
}

// What the visitor sees of a benchmark list: its position, the rows on screen, and how many pixels have no row.
const benchView = (page, kind) => page.evaluate(name => {
	const box = document.querySelector('[data-bench="' + name + '"] [data-bench-mount]');
	const area = box.getBoundingClientRect();
	const rows = [...box.querySelectorAll('[data-ashlar-item]')].map(el => el.getBoundingClientRect()).filter(row => row.bottom > area.top && row.top < area.bottom);
	let hole = 0;
	for (let y = area.top + 4; y < area.bottom - 4; y += 4) if (!rows.some(row => row.top <= y && row.bottom >= y - 2)) hole += 4;
	return { at: box.scrollTop, page: scrollY, rows: rows.length, hole, inner: getComputedStyle(box.querySelector('[data-ashlar-list-body]')).overflowY };
}, kind);

const newestActivity = page => page.evaluate(() => document.querySelector('#task-activity ol > li h4')?.textContent.replace(/\s+/g, ' ').trim() ?? '');

await run('reactive-workspace', async ({ page, baseUrl }) => {
	const consoleErrors = [];
	page.on('console', msg => {
		if (msg.type() === 'error' && !msg.text().includes('Failed to load resource')) consoleErrors.push(msg.text());
	});

	await page.goto(new URL('../reactive-showcase/index.html', baseUrl).href, { waitUntil: 'load' });
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 24);

	console.log('\n--- application at start ---');
	assert(await rowCount(page) === 24, 'the list shows the 24 seeded tasks');
	assert(await text(page, '#task-statistics [data-ashlar-field="shown"]') === '24', 'statistics show 24 of 24');
	assert(await text(page, '#task-statistics [data-ashlar-field="overdue"]') === '4', 'statistics count 4 overdue tasks against the fixed date');
	assert(await text(page, '#task-statistics [data-ashlar-field="active"]') === '7', 'statistics count 7 active tasks');
	assert(await page.evaluate(() => ['ashlarTaskCoordinator', 'ashlarTaskList', 'ashlarTaskDetails', 'ashlarTaskForm', 'ashlarTaskStatistics', 'ashlarTaskActivity']
		.every(key => [...document.querySelectorAll('#workspace-app, #workspace-app *')].some(el => el[key]))), 'all six components are initialised');
	assert(await page.evaluate(() => !!document.querySelector('a[href="checks.html"]')), 'the page links to the reactive checks');
	assert(await page.evaluate(() => [...document.querySelectorAll('#workspace button')].every(button => button.textContent.trim() || button.getAttribute('aria-label'))), 'every button has a text or an aria-label');

	console.log('\n--- selecting ---');
	await clickRowTitle(page, 'Write onboarding guide');
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]')?.textContent === 'Write onboarding guide');
	assert(await page.evaluate(() => document.querySelector('#task-form [name="title"]').value) === 'Write onboarding guide', 'the form was told to edit the same task');
	assert(await page.evaluate(() => document.querySelectorAll('#task-list [aria-current="true"]').length) === 1, 'exactly one row is marked current');
	assert(await page.evaluate(() => document.querySelector('#workspace-app').getAttribute('data-ashlar-task-coordinator-selected')) === 't-03', 'the coordinator holds the selection as an attribute');

	console.log('\n--- search and filters ---');
	await page.type('#task-board input[type="search"]', 'api');
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 4 && document.querySelector('#task-statistics [data-ashlar-field="shown"]').textContent === '4');
	assert(true, 'typing "api" narrows the list and the statistics to 4 tasks together');
	await clickLabel(page, '#filter-status', 'Active');
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 3 && document.querySelector('#task-statistics [data-ashlar-field="shown"]').textContent === '3');
	assert(await page.evaluate(() => document.querySelector('#tasks-module').getAttribute('data-ashlar-data-coordinator-filters')) === 'status=active', 'the data coordinator holds the filter as an attribute');
	await page.click('#task-board [data-ashlar-search-clear]');
	await clickLabel(page, '#filter-status', 'All');
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 24 && document.querySelector('#task-statistics [data-ashlar-field="shown"]').textContent === '24');
	assert(true, 'clearing the search and the filter brings back all 24 tasks');

	console.log('\n--- creating, editing, changing status, deleting ---');
	await page.click('[data-ashlar-task-form-new]');
	await page.type('#task-title', 'Headless task');
	await page.$eval('#task-due', el => {
		el.value = '2026-12-30';
		el.dispatchEvent(new Event('input', { bubbles: true }));
	});
	await page.click('#task-form button[type="submit"]');
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 25 && document.querySelector('#task-statistics [data-ashlar-field="total"]').textContent === '25');
	assert(true, 'the form created a task: the list and the statistics both show 25');
	await waitFor(page, () => /created/.test(document.querySelector('#task-activity ol > li h4')?.textContent ?? ''));
	assert((await newestActivity(page)).includes('Headless task'), 'the activity timeline recorded the creation');
	assert(await page.evaluate(() => document.querySelector('#task-form [name="title"]').value) === '', 'the form was cleared after creating');

	await clickRowTitle(page, 'Headless task');
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]')?.textContent === 'Headless task');
	await page.$eval('#task-title', el => { el.focus(); el.select(); });
	await page.type('#task-title', 'Headless task v2');
	await page.click('#task-form button[type="submit"]');
	await waitFor(page, () => [...document.querySelectorAll('#task-list [data-ashlar-field="title"]')].some(el => el.textContent === 'Headless task v2'));
	assert(await page.evaluate(() => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent) === 'Headless task v2', 'the details show the edited title');

	await page.click('[data-ashlar-task-details-status="review"]');
	await waitFor(page, () => document.querySelector('#task-list [aria-current="true"] [data-ashlar-field="status"]')?.textContent === 'review');
	assert(await page.evaluate(() => document.querySelector('#task-form [name="title"]').value) === 'Headless task v2', 'a status change from the details left the typed form untouched');

	await page.click('[data-ashlar-task-details-delete]');
	await page.click('[data-ashlar-task-details-delete]');
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 24 && document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === '');
	assert(await page.evaluate(() => !document.querySelector('#workspace-app').hasAttribute('data-ashlar-task-coordinator-selected')), 'deleting the selected task cleared the selection');
	assert(await page.evaluate(() => {
		const details = document.querySelector('#task-details');
		const fieldsEmpty = [...details.querySelectorAll('[data-state="task"] [data-ashlar-field]')].every(el => el.textContent === '');
		const attrsCleared = !details.querySelector('[data-status]') && !details.querySelector('[data-priority]') && !details.querySelector('time[datetime]');
		const pressedCleared = !details.querySelector('[data-ashlar-task-details-status][aria-pressed="true"]');
		return !details.hasAttribute('data-ashlar-task-details-task') && fieldsEmpty && attrsCleared && pressedCleared;
	}), 'the details went back to the empty state and cleared all rendered fields and attributes');
	assert(/deleted/.test(await newestActivity(page)) && (await newestActivity(page)).includes('Headless task v2'), 'the activity timeline recorded the deletion with the title');

	console.log('\n--- inspector ---');
	await page.type('#inspect-selected', 't-02');
	await page.click('form[data-inspector="workspace-app"] button[type="submit"]');
	await waitFor(page, () => document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]')?.textContent === 'Fix API rate limiter bug');
	assert(true, 'editing the attribute in the inspector selected the task');
	await page.$eval('#inspect-selected', el => { el.focus(); el.select(); });
	await page.keyboard.press('Backspace');
	await page.click('form[data-inspector="workspace-app"] button[type="submit"]');
	await waitFor(page, () => !document.querySelector('#workspace-app').hasAttribute('data-ashlar-task-coordinator-selected') && document.querySelector('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent === '');
	assert(await page.evaluate(() => [...document.querySelectorAll('#task-details [data-state="task"] [data-ashlar-field]')].every(el => el.textContent === '')), 'emptying the value in the inspector removed the attribute and cleared rendered detail fields');

	console.log('\n--- error state ---');
	await page.evaluate(() => window.Ashlar.dispatch(document.getElementById('tasks-module'), 'ashlar-data-coordinator:error', { operation: 'test', error: new Error('test'), meta: null }));
	await waitFor(page, () => document.querySelector('#workspace-app').hasAttribute('data-ashlar-task-coordinator-error'));
	assert(await page.evaluate(() => getComputedStyle(document.querySelector('#task-error')).display !== 'none'), 'a failed write shows the alert');
	await page.evaluate(() => window.Ashlar.dispatch(document.getElementById('tasks-module'), 'ashlar-data-coordinator:request-update', { id: 't-05', data: { note: 'error test' } }));
	await waitFor(page, () => !document.querySelector('#workspace-app').hasAttribute('data-ashlar-task-coordinator-error'));
	assert(await page.evaluate(() => getComputedStyle(document.querySelector('#task-error')).display === 'none'), 'the next successful write hides the alert');
	await page.evaluate(() => window.Ashlar.dispatch(document.getElementById('tasks-module'), 'ashlar-data-coordinator:request-update', { id: 't-05', data: { note: '' } }));

	for (const id of SCENARIOS) {
		console.log(`\n--- scenario ${id.toUpperCase()} ---`);
		const result = await page.evaluate(scenario => window.workspaceScenarios.run(scenario), id);
		console.log('  observed:', JSON.stringify(result.observed));
		assert(result.pass === true, `scenario ${id.toUpperCase()} passes`);
		if (id === 'e') assert(result.observed.started === 'seed', 'scenario E began from the inline seed');
		if (id === 'f') assert(result.observed.started === 'created', 'scenario F began from an empty store');
		if (id === 'i') assert(result.observed.b100ListDeliveries < 100, 'a block of 100 writes reached the list in fewer than 100 deliveries');
		if (id === 'j') assert(result.observed.inputStillFocused === true, 'the focused input kept focus');
		if (id === 'k') {
			assert(result.observed.windowedRowsInDomAt10000 < 10000, 'the windowed list did not put 10,000 rows in the DOM');
			assert(result.observed.normalLastRecordOnScreen === true && result.observed.windowedLastRecordOnScreen === true, 'both lists scrolled to record 10,000');
		}
	}

	console.log('\n--- panels ---');
	assert(await page.evaluate(() => [...document.querySelectorAll('[data-scenario]')].filter(panel => panel.getAttribute('data-verdict') === 'pass').length) === SCENARIOS.length, 'every scenario panel shows a pass');
	assert(await page.evaluate(() => document.querySelectorAll('[data-scenario] [data-result] li:not(:has(> output:empty))').length > 0), 'the panels show their observed numbers');

	console.log('\n--- scenarios restore what they change ---');
	for (const id of REPEATED) {
		const result = await page.evaluate(scenario => window.workspaceScenarios.run(scenario), id);
		assert(result.pass === true, `scenario ${id.toUpperCase()} passes a second time`);
	}
	assert(await rowCount(page) === 24, 'the list is back to the 24 seeded tasks');
	assert(await page.evaluate(() => [...document.querySelectorAll('#task-list input')].every(input => input.value === '')), 'every note is empty again');

	console.log('\n--- the activity timeline ---');
	const activity = await page.evaluate(() => {
		const box = document.querySelector('#task-activity > section');
		return { entries: box.querySelectorAll('ol > li').length, height: box.clientHeight, content: box.scrollHeight };
	});
	assert(activity.entries > 10 && activity.height <= 400 && activity.content > activity.height, `${activity.entries} entries scroll inside ${activity.height}px`);

	console.log('\n--- the lists of scenario K, by hand ---');
	for (const kind of BENCHES) {
		await loadBench(page, kind);
		const box = await page.evaluate(name => {
			const el = document.querySelector('[data-bench="' + name + '"] [data-bench-mount]');
			el.scrollIntoView({ block: 'center', behavior: 'instant' });
			const area = el.getBoundingClientRect();
			return { x: area.left + area.width / 2, y: area.top + area.height / 2 };
		}, kind);
		const before = await benchView(page, kind);
		assert(before.rows > 3 && before.hole === 0 && before.inner === 'visible', `${kind}: the list is full of rows and only its frame scrolls`);
		await page.mouse.move(box.x, box.y);
		for (let i = 0; i < 25; i++) {
			await page.mouse.wheel({ deltaY: 120 });
			await sleep(25);
		}
		await sleep(600);
		const after = await benchView(page, kind);
		assert(Math.abs(after.at - 3000) <= 2 && after.page === before.page, `${kind}: a wheel of 3000px moves the list 3000px and not the page (${after.at})`);
		assert(after.rows > 3 && after.hole === 0, `${kind}: the list is full of rows after the wheel (${after.hole}px empty)`);
	}

	await page.reload({ waitUntil: 'load' });
	await waitFor(page, () => document.querySelectorAll('#task-list [data-ashlar-item]').length === 24);
	for (const kind of BENCHES) {
		await loadBench(page, kind);
		const view = await benchView(page, kind);
		const stored = await page.evaluate(async name => (await document.getElementById('bench-' + name + '-store').ashlarDataStore.getAll({})).data.length, kind);
		assert(stored === 1000 && view.rows > 3, `${kind}: after a reload, loading again gives 1,000 records (${stored}) and rows on screen (${view.rows})`);
	}

	const left = await page.evaluate(async kinds => {
		let count = 0;
		for (const name of kinds) {
			const store = document.getElementById('bench-' + name + '-store').ashlarDataStore;
			const ids = (await store.getAll({})).data.map(record => record.id);
			await store.applySync([], ids, Math.floor(Date.now() / 1000), {});
			count += (await store.getAll({})).data.length;
		}
		return count;
	}, BENCHES);
	assert(left === 0, 'the benchmark stores are empty again');

	console.log('\n--- the audit page ---');
	await page.goto(new URL('../reactive-showcase/checks.html', baseUrl).href, { waitUntil: 'load' });
	assert(await page.evaluate(() => !!document.getElementById('run') && !!document.querySelector('a[href="index.html"]')), 'the checks page loads and links back to the workspace');

	assert(consoleErrors.length === 0, 'no console errors (' + consoleErrors.join(' | ') + ')');
});
