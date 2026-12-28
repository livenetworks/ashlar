import { run, assert } from './_harness.mjs';
import { open, serve } from './_store_fixture.mjs';

run('list and table switch sources and reject old deliveries', async ({ page }) => {
	await serve(page);
	for (const kind of ['list', 'table']) {
		const markup = kind === 'list'
			? `<ul id="view" data-ashlar-list="probe" data-ashlar-list-selectable>
				<li data-ashlar-item data-ashlar-item-id="42">authored</li>
				<template data-ashlar-item><li data-ashlar-item data-ashlar-item-id="template"><span data-ashlar-field="name"></span><button data-ashlar-item-action="inspect"></button><input type="checkbox" data-ashlar-item-select></li></template>
			</ul>`
			: `<div id="view" data-ashlar-table="probe" data-ashlar-table-select>
				<table><thead><tr><th data-ashlar-table-col="name">Name</th><th data-ashlar-table-select-all><input type="checkbox" class="hidden" hidden="until-found" checked></th></tr></thead>
				<tbody><tr data-ashlar-table-row data-ashlar-table-row-id="42"><td>authored</td></tr></tbody></table>
				<template data-ashlar-table-row><tr data-ashlar-table-row data-ashlar-table-row-id="template"><td>fallback</td><td><button data-ashlar-table-row-action="inspect"></button><input type="checkbox" data-ashlar-table-select-row></td></tr></template>
			</div>`;
		await open(page, { markup });
		const result = await page.evaluate(async kind => {
			const view = document.querySelector('#view');
			const namespace = 'ashlar-' + kind;
			const name = kind === 'list' ? 'ashlarList' : 'ashlarTable';
			const prefix = kind === 'list' ? 'data-ashlar-item' : 'data-ashlar-table-row';
			const sourceAttr = 'data-ashlar-' + kind + '-source';
			const requests = [];
			const actions = [];
			const clicks = [];
			const rowEvent = kind === 'list' ? 'item' : 'row';
			const send = (type, detail) => view.dispatchEvent(new CustomEvent(namespace + ':' + type, { detail }));
			const wait = ticks => new Promise(resolve => setTimeout(resolve, ticks));
			const row = () => view.querySelector('[' + prefix + ']:not(template)');
			const text = () => row()?.firstElementChild?.textContent ?? row()?.textContent;
			const selectAll = view.querySelector('thead input');
			const template = view.querySelector('template');
			const setData = (req, data) => send('set-data', { ...req, data, total: data.length, filtered: data.length });
			view.addEventListener(namespace + ':request-data', e => requests.push({ source: view.getAttribute(sourceAttr), ...e.detail }));
			view.addEventListener(namespace + ':' + rowEvent + '-action', e => actions.push(e.detail.id));
			view.addEventListener(namespace + ':' + rowEvent + '-click', e => clicks.push(e.detail.id));
			await until(() => view[name]);

			view.setAttribute(sourceAttr, 'first');
			await until(() => requests.length === 1);
			const first = requests[0];
			setData(first, [{ id: 0, name: 'first' }]);
			const firstRendered = text() === 'first' && row().getAttribute(prefix + '-id') === '0';
			row().querySelector('button').click();
			row().firstElementChild.click();
			row().querySelector('input').click();
			const firstSelected = (kind === 'list' ? view[name] : view.ashlarTableSelect).selectedIds.has('0');
			if (kind === 'list') send('request-clear-selection', {});
			else view.dispatchEvent(new CustomEvent('ashlar-table-select:request-clear', { detail: {} }));
			const clearedSelection = (kind === 'list' ? view[name] : view.ashlarTableSelect).selectedIds.size === 0 && !row().querySelector('input').checked;
			const emptyTerms = [];
			view.addEventListener(namespace + ':empty', e => emptyTerms.push(e.detail.term));
			send('set-data', { ...first, data: [], total: 5, filtered: 0, search: 'narrowed' });
			const effectiveEmptyTerm = emptyTerms[0] === 'narrowed';
			setData(first, [{ id: 0, name: 'first' }]);
			view.setAttribute(sourceAttr, 'second');
			setData(first, [{ id: 2, name: 'stale' }]);
			const ignoredBeforeObserver = text() === 'first';
			await until(() => requests.length === 2);
			const second = requests[1];
			setData(second, [{ name: 'current' }]);
			setData(first, [{ id: 2, name: 'stale' }]);
			row().querySelector('button').click();
			row().firstElementChild.click();
			row().querySelector('input').click();
			const idless = text() === 'current' && !row().hasAttribute(prefix + '-id')
				&& !row().querySelector('input').checked && (kind === 'list' ? view[name] : view.ashlarTableSelect).selectedIds.size === 0;

			view.removeAttribute(sourceAttr);
			await until(() => !view[name].isDataDriven);
			setData(second, [{ id: 2, name: 'stale' }]);
			const restored = text() === 'authored' && view.querySelector('template') === template;
			send('set-search', { query: 'nomatch' });
			const localSearch = row() == null;
			send('request-clear-filters', {});

			view.setAttribute(sourceAttr, 'window');
			view.setAttribute('data-' + namespace + '-window', '100');
			await until(() => requests.length === 3);
			const windowed = requests[2];
			setData(windowed, [{ name: 'window' }]);
			setData(second, [{ name: 'stale' }]);
			await until(() => text() === 'window');
			const nativeHidden = !selectAll || (selectAll.hidden === true && !selectAll.classList.contains('hidden'));
			if (kind === 'table') view.ashlarTableSelect?.destroy();
			view[name].destroy();
			await wait(30);
			const restoredCheckbox = !selectAll || (selectAll.checked && selectAll.getAttribute('hidden') === 'until-found' && selectAll.classList.contains('hidden'));
			return { firstRendered, firstSelected, clearedSelection, effectiveEmptyTerm, ignoredBeforeObserver, idless, restored, localSearch, nativeHidden, restoredCheckbox, actions, clicks, requests, destroyed: !view[name] };
		}, kind);
		for (const flag of ['firstRendered', 'firstSelected', 'clearedSelection', 'effectiveEmptyTerm', 'ignoredBeforeObserver', 'idless', 'restored', 'localSearch', 'nativeHidden', 'restoredCheckbox', 'destroyed']) {
			assert(result[flag], `${kind}: ${flag}`);
		}
		assert(result.actions.length === 2 && result.actions[0] === '0' && result.actions[1] === null, `${kind}: actions use current identity`);
		assert(result.clicks.length === 2 && result.clicks[0] === '0' && result.clicks[1] === null, `${kind}: clicks use current identity`);
		assert(result.requests.map(req => req.source).join() === 'first,second,window', `${kind}: one request for each active source`);
		assert(result.requests[0].queryGen < result.requests[1].queryGen && result.requests[1].queryGen < result.requests[2].queryGen, `${kind}: generations remain monotonic`);
	}

	await open(page, { markup: `
		<style>#scroll { height: 240px; overflow: auto } tbody td { height: 50px }</style>
		<div id="scroll"><div id="view" data-ashlar-table="probe" data-ashlar-table-source="source" data-ashlar-table-select>
			<table><thead><tr><th data-ashlar-table-col="name">Name</th><th>Actions</th></tr></thead><tbody></tbody></table>
			<template data-ashlar-table-row><tr data-ashlar-table-row><td><em>fallback</em></td><td><button data-ashlar-table-row-action="inspect"></button><input type="checkbox" data-ashlar-table-select-row></td></tr></template>
		</div></div>` });
	const recycled = await page.evaluate(async () => {
		const view = document.querySelector('#view');
		const send = data => view.dispatchEvent(new CustomEvent('ashlar-table:set-data', { detail: { data } }));
		const find = () => view.querySelector('tbody tr[data-ashlar-table-row]');
		await until(() => view.ashlarTable);
		send(Array.from({ length: 300 }, (_, id) => ({ id, name: 'old ' + id })));
		const original = find();
		let action;
		view.addEventListener('ashlar-table:row-action', e => { action = e.detail; });
		original.querySelector('input').click();
		send(Array.from({ length: 300 }, (_, i) => (i === 0 ? { name: 'fallback' } : {})));
		const literalFallback = find().querySelector('td em') === null && find().firstElementChild.textContent === 'fallback';
		send(Array.from({ length: 300 }, () => ({})));
		const current = find();
		current.querySelector('button').click();
		view.removeAttribute('data-ashlar-table-select');
		await until(() => !view.ashlarTableSelect);
		view.setAttribute('data-ashlar-table-select', '');
		await until(() => view.ashlarTableSelect);
		return view.ashlarTable._virtual && current === original && literalFallback && current.querySelector('td em')?.textContent === 'fallback'
			&& !current.hasAttribute('data-ashlar-table-row-id') && !current.querySelector('input').checked
			&& !current.hasAttribute('data-ashlar-table-select-checked') && action?.id === null && action.record.id === undefined;
	});
	assert(recycled, 'virtual table reuses the node and resets its ID, text, checkbox, and action');
});
