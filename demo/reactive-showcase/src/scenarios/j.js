import { clearQuery, one, request, rowOf, settled, stored, taskById, tasksModule, until, watch } from './lib.js';

// J. Focus, typed text, selection and the row element survive other rows changing.
export async function j() {
	await clearQuery();
	const focusedId = 't-10';
	const otherId = 't-12';
	const thirdId = 't-14';
	const typed = 'typing in progress';
	const row = rowOf(focusedId);
	const input = one('input', row);
	const original = { third: (await taskById(thirdId)).status, focused: (await taskById(focusedId)).status };
	const renders = watch(one('#task-list'), ['ashlar-list:rendered']);

	try {
		input.focus();
		input.value = typed;
		input.setSelectionRange(2, 8);

		request(tasksModule(), 'update', { id: otherId, data: { note: 'changed elsewhere' } });
		request(tasksModule(), 'update', { id: thirdId, data: { status: 'review' } });
		await stored(otherId, { note: 'changed elsewhere' });
		await stored(thirdId, { status: 'review' });
		await until(() => one('input', rowOf(otherId)).value === 'changed elsewhere'
			&& one('[data-ashlar-field="status"]', rowOf(thirdId)).textContent === 'review', 'the other rows show their changes');
		await settled();
		const afterOtherRows = {
			sameRow: rowOf(focusedId) === row,
			focused: document.activeElement === input,
			text: input.value,
			selection: input.selectionStart + '-' + input.selectionEnd,
			otherRowUpdated: one('input', rowOf(otherId)).value === 'changed elsewhere'
		};

		// The focused row's own record changes in another field: the typed text must still stay.
		request(tasksModule(), 'update', { id: focusedId, data: { status: 'review' } });
		await stored(focusedId, { status: 'review' });
		await until(() => one('[data-ashlar-field="status"]', rowOf(focusedId)).textContent === 'review', 'the focused row shows its new status');
		await settled();
		const afterOwnChange = { focused: document.activeElement === input, text: input.value, sameRow: rowOf(focusedId) === row };

		return {
			pass: renders.counts['ashlar-list:rendered'] >= 1
				&& afterOtherRows.sameRow && afterOtherRows.focused && afterOtherRows.text === typed
				&& afterOtherRows.selection === '2-8' && afterOtherRows.otherRowUpdated
				&& afterOwnChange.sameRow && afterOwnChange.focused && afterOwnChange.text === typed,
			observed: {
				listRendersDuringTheScenario: renders.counts['ashlar-list:rendered'],
				rowElementKept: afterOtherRows.sameRow,
				inputStillFocused: afterOtherRows.focused,
				typedText: afterOtherRows.text,
				selectedRange: afterOtherRows.selection,
				otherRowShowsItsChange: afterOtherRows.otherRowUpdated,
				typedTextAfterOwnRecordChanged: afterOwnChange.text,
				focusAfterOwnRecordChanged: afterOwnChange.focused
			}
		};
	} finally {
		renders.stop();
		// Back to the value the input had when it received focus, so leaving it fires no change event.
		input.value = '';
		input.blur();
		request(tasksModule(), 'update', { id: otherId, data: { note: '' } });
		request(tasksModule(), 'update', { id: thirdId, data: { status: original.third } });
		request(tasksModule(), 'update', { id: focusedId, data: { status: original.focused } });
		await stored(otherId, { note: '' });
		await stored(thirdId, { status: original.third });
		await stored(focusedId, { status: original.focused });
		await settled();
	}
}
