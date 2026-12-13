import { all, newestEntryKey, one, request, sleep, tasksModule, until } from './lib.js';

const instances = () => all('[data-ashlar-task-activity]').filter(el => el.ashlarTaskActivity).length;
const extras = () => all('#task-extras > [data-ashlar-task-activity]');

function addConsumer() {
	one('#task-extras').append(document.getElementById('task-extra-consumer').content.cloneNode(true));
}

function removeConsumer() {
	extras().at(-1)?.remove();
}

// Keeps the live instance count in the panel and wires its two buttons.
export function bindConsumerControls() {
	const panel = document.getElementById('s-h');
	const show = () => { one('[data-ashlar-field="instancesNow"]', panel).textContent = String(instances()); };
	new MutationObserver(show).observe(document.getElementById('task-extras'), { childList: true });
	show();
	panel.addEventListener('click', e => {
		if (e.target.closest('[data-add-consumer]')) addConsumer();
		if (e.target.closest('[data-remove-consumer]')) removeConsumer();
	});
}

// H. A consumer added at run time is served; one that was removed receives nothing.
export async function h() {
	const main = one('#task-activity');
	const instancesAtStart = instances();
	const write = note => request(tasksModule(), 'update', { id: 't-05', data: { note } });

	try {
		addConsumer();
		const extra = await until(() => extras().find(el => el.ashlarTaskActivity), 'the added consumer initialised');
		const instancesAfterAdd = instances();
		write('scenario H add');
		await until(() => newestEntryKey(extra) !== null && newestEntryKey(extra) === newestEntryKey(main), 'the added consumer caught up');

		let receivedAfterRemoval = 0;
		extra.addEventListener('ashlar-task-activity:set-entries', () => { receivedAfterRemoval++; });
		extra.remove();
		await until(() => !extra.ashlarTaskActivity, 'the removed consumer destroyed');
		const instancesAfterRemove = instances();

		const keyBefore = newestEntryKey(main);
		write('scenario H remove');
		await until(() => newestEntryKey(main) !== keyBefore, 'the remaining consumer received the write');
		await sleep(250);

		return {
			pass: instancesAtStart === 1 && instancesAfterAdd === 2 && instancesAfterRemove === 1 && receivedAfterRemoval === 0,
			observed: { instancesAtStart, instancesAfterAdd, instancesAfterRemove, removedConsumerReceived: receivedAfterRemoval, remainingConsumerReceivedNextWrite: true }
		};
	} finally {
		for (const el of extras()) el.remove();
		write('');
		await sleep(150);
	}
}
