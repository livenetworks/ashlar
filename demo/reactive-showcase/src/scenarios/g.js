import { all, app, chooseFilter, clearQuery, one, rowCount, rowOf, settled, shown, taskById, tasksStore, typeSearch, until } from './lib.js';

const SEARCH = 'data-ashlar-data-coordinator-search';
const FILTERS = 'data-ashlar-data-coordinator-filters';
const SELECTED = 'data-ashlar-task-coordinator-selected';

const dataForm = () => one('form[data-inspector="tasks-module"]');
const appForm = () => one('form[data-inspector="workspace-app"]');
const dataInput = name => one('[name="' + name + '"]', dataForm());
const selectedInput = () => one('[name="' + SELECTED + '"]', appForm());
const detailsTitle = () => one('#task-details [data-state="task"] [data-ashlar-field="title"]').textContent;

// G. The application is driven by attributes, and the inspector shows them live.
export async function g() {
	await clearQuery();
	try {
		// A filter chosen with the mouse appears in the inspector.
		chooseFilter('status', 'done');
		await until(() => dataInput(FILTERS).value === 'status=done', 'the inspector shows the filter');
		const filterInInspector = dataInput(FILTERS).value;

		// A search typed into the inspector drives the list and the statistics.
		dataInput(SEARCH).value = 'review';
		dataForm().requestSubmit();
		const expected = (await tasksStore().getAll({ search: 'review', filters: { status: ['done'] } })).filtered;
		await until(() => rowCount() === expected && shown() === expected, 'the list follows the inspector');
		await settled();
		const driven = { rows: rowCount(), statistics: shown(), store: expected };

		dataInput(SEARCH).value = '';
		dataForm().requestSubmit();
		chooseFilter('status', null);
		await clearQuery();

		// A selection typed into the inspector reaches the details, the form and the list.
		const target = await taskById('t-07');
		selectedInput().value = 't-07';
		appForm().requestSubmit();
		await until(() => detailsTitle() === target.title
			&& one('#task-form [name="title"]').value === target.title
			&& rowOf('t-07')?.getAttribute('aria-current') === 'true', 'the selection follows the inspector');
		const currentRows = all('#task-list [aria-current="true"]').length;

		// A row clicked with the mouse appears in the inspector.
		one('[data-ashlar-field="title"]', rowOf('t-09')).click();
		await until(() => selectedInput().value === 't-09', 'the inspector shows the clicked row');
		const selectionInInspector = selectedInput().value;

		selectedInput().value = '';
		appForm().requestSubmit();
		await until(() => !one('#task-details').hasAttribute('data-ashlar-task-details-task'), 'the details empty out');
		const attributeRemoved = !app().hasAttribute(SELECTED);

		return {
			pass: filterInInspector === 'status=done'
				&& driven.rows === driven.statistics && driven.statistics === driven.store
				&& currentRows === 1 && selectionInInspector === 't-09' && attributeRemoved,
			observed: {
				filterShownInInspector: filterInInspector,
				listRowsFromInspectorSearch: driven.rows,
				statisticsFromInspectorSearch: driven.statistics,
				storeFromInspectorSearch: driven.store,
				rowsMarkedCurrentAfterInspectorSelection: currentRows,
				inspectorAfterRowClick: selectionInInspector,
				selectionAttributeRemovedByInspector: attributeRemoved
			}
		};
	} finally {
		dataInput(SEARCH).value = '';
		selectedInput().value = '';
		dataForm().requestSubmit();
		appForm().requestSubmit();
		typeSearch('');
		await clearQuery();
	}
}
