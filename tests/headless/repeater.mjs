import { run, assert, BASE_URL } from './_harness.mjs';

const PAGE_URL = BASE_URL + 'repeater.html';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

run('demo/admin/repeater.html', async ({ page }) => {
	const failures = [];

	async function check(title, fn) {
		console.log(`\n--- ${title} ---`);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
		}
	}

	async function load() {
		await page.goto(PAGE_URL, { waitUntil: 'load' });
		await page.waitForFunction(() => {
			const repeaters = document.querySelectorAll('[data-ashlar-repeater]');
			return repeaters.length >= 4 && Array.from(repeaters).every(r => r.ashlarRepeater);
		}, { timeout: 10000 });
	}

	await load();

	await check('Example 1: min=1 auto-seed, max=5 disable sync, add & remove', async () => {
		const init = await page.evaluate(() => {
			const root = document.querySelector('#repeater-basic-form [data-ashlar-repeater]');
			const addBtn = root.querySelector('[data-ashlar-repeater-add]');
			const remBtns = root.querySelectorAll('[data-ashlar-repeater-remove]');
			return {
				count: root.ashlarRepeater.count,
				addDisabled: addBtn.disabled,
				remDisabled: remBtns[0]?.disabled
			};
		});
		assert(init.count === 1, 'auto-seeds min=1 row on init');
		assert(init.addDisabled === false, 'add trigger enabled below max');
		assert(init.remDisabled === true, 'remove trigger disabled at min=1');

		const atMax = await page.evaluate(() => {
			const root = document.querySelector('#repeater-basic-form [data-ashlar-repeater]');
			const addBtn = root.querySelector('[data-ashlar-repeater-add]');
			for (let i = 0; i < 4; i++) addBtn.click();
			return {
				count: root.ashlarRepeater.count,
				addDisabled: addBtn.disabled,
				ariaDisabled: addBtn.getAttribute('aria-disabled')
			};
		});
		assert(atMax.count === 5, 'reaches max=5 rows');
		assert(atMax.addDisabled === true && atMax.ariaDisabled === 'true', 'add trigger disabled with aria-disabled at max');

		const afterRem = await page.evaluate(() => {
			const root = document.querySelector('#repeater-basic-form [data-ashlar-repeater]');
			root.querySelector('[data-ashlar-repeater-remove]').click();
			return {
				count: root.ashlarRepeater.count,
				addDisabled: root.querySelector('[data-ashlar-repeater-add]').disabled
			};
		});
		assert(afterRem.count === 4 && afterRem.addDisabled === false, 'removing row re-enables add trigger');
	});

	await check('Example 2: ashlar-repeater + ashlar-translations dynamic row composition', async () => {
		await load();
		const state = await page.evaluate(async () => {
			const form = document.getElementById('repeater-trans-form');
			const root = form.querySelector('[data-ashlar-repeater]');
			form.ashlarTranslations.addLanguage('en');
			const beforeAdd = root.querySelectorAll('[data-ashlar-translatable-lang="en"]').length;
			root.querySelector('[data-ashlar-repeater-add]').click();
			// Translations follow an added row in an observer.
			await new Promise(r => setTimeout(r, 50));
			const afterAdd = root.querySelectorAll('[data-ashlar-translatable-lang="en"]').length;
			const secondNames = Array.from(root.ashlarRepeater.items[1].querySelectorAll('input')).map(i => i.name);
			return { beforeAdd, afterAdd, secondNames };
		});
		assert(state.beforeAdd === 1, 'initial row receives en input on addLanguage');
		assert(state.afterAdd === 2, 'newly added repeater row auto-receives active en input');
		assert(same(state.secondNames, ['options[1][label]', 'options[1][trans][en][label]']),
			`nested repeater + translation names match (got ${JSON.stringify(state.secondNames)})`);
	});

	await check('Example 3: external add-for trigger & sequential reindex on remove/reorder', async () => {
		await load();
		const names = await page.evaluate(() => {
			const extBtn = document.querySelector('[data-ashlar-repeater-add-for="sacks-repeater"]');
			const root = document.getElementById('sacks-repeater');
			extBtn.click();
			extBtn.click();
			// Remove middle row (index 1) -> remaining rows must reindex to 0, 1
			root.ashlarRepeater.items[1].querySelector('[data-ashlar-repeater-remove]').click();
			const afterRemove = Array.from(root.querySelectorAll('select[name]')).map(s => s.name);
			// Simulate ashlar-sortable reorder by moving first row to end and dispatching reordered
			const list = root.querySelector('[data-ashlar-repeater-list]');
			list.appendChild(list.firstElementChild);
			list.dispatchEvent(new CustomEvent('ashlar-sortable:reordered', { bubbles: true }));
			const afterSort = Array.from(root.querySelectorAll('select[name]')).map(s => s.name);
			return { afterRemove, afterSort };
		});
		assert(same(names.afterRemove, ['sacks[0][type]', 'sacks[1][type]']), 'remove reindexes sequentially');
		assert(same(names.afterSort, ['sacks[0][type]', 'sacks[1][type]']), 'ashlar-sortable:reordered reindexes sequentially');
	});

	await check('Example 4: ashlar-fill Edit hydration & Create reset', async () => {
		await load();
		const edit = await page.evaluate(async () => {
			document.querySelector('[data-ashlar-fill-id="10"]').click();
			// Translations follow the added rows in an observer.
			await new Promise(r => setTimeout(r, 50));
			const form = document.getElementById('repeater-modal-form');
			const root = form.querySelector('[data-ashlar-repeater="options"]');
			return {
				count: root.ashlarRepeater.count,
				activeLangs: Array.from(form.ashlarTranslations.getActiveLanguages()).sort(),
				mkVals: Array.from(root.querySelectorAll('input[data-ashlar-translatable-lang="mk"]')).map(i => i.value),
				enVals: Array.from(root.querySelectorAll('input[data-ashlar-translatable-lang="en"]')).map(i => i.value)
			};
		});
		assert(edit.count === 3, 'Edit fill hydrates 3 option rows');
		assert(same(edit.activeLangs, ['de', 'en']), 'Edit fill activates de & en');
		assert(same(edit.mkVals, ['Линукс', 'Виндоус', 'macOS']), 'base option values hydrated');
		assert(same(edit.enVals, ['Linux', 'Windows', 'macOS']), 'translated option values hydrated');

		const reset = await page.evaluate(() => {
			document.querySelector('[data-ashlar-fill-form="repeater-modal-form"]:not([data-ashlar-fill-id])').click();
			const form = document.getElementById('repeater-modal-form');
			const root = form.querySelector('[data-ashlar-repeater="options"]');
			return {
				count: root.ashlarRepeater.count,
				activeLangs: Array.from(form.ashlarTranslations.getActiveLanguages()),
				firstVal: root.querySelector('input')?.value
			};
		});
		assert(reset.count === 1 && reset.activeLangs.length === 0 && reset.firstVal === '',
			'New fill resets repeater to 1 empty row and clears extra languages');
	});

	await check('Checkbox string coercion ("false"/"0") & destroy preserving authored disabled state', async () => {
		const mount = async () => {
			await page.evaluate(() => {
				document.getElementById('repeater-fx')?.remove();
				document.body.insertAdjacentHTML('beforeend', `
					<div id="repeater-fx" data-ashlar-fillable data-ashlar-repeater="items" data-ashlar-repeater-min="1" data-ashlar-repeater-max="2">
						<ul data-ashlar-repeater-list>
							<li data-ashlar-repeater-item>
								<input type="checkbox" name="items[0][active]" value="1">
								<button type="button" data-ashlar-repeater-remove disabled aria-disabled="true">Remove</button>
							</li>
						</ul>
						<button type="button" data-ashlar-repeater-add disabled aria-disabled="true">Add</button>
						<template data-ashlar-template="items">
							<li data-ashlar-repeater-item>
								<input type="checkbox" name="items[{index}][active]" value="1">
								<button type="button" data-ashlar-repeater-remove>Remove</button>
							</li>
						</template>
					</div>
				`);
			});
			await page.waitForFunction(() => !!document.getElementById('repeater-fx')?.ashlarRepeater, { timeout: 5000 });
		};

		await mount();
		const checked = await page.evaluate(() => {
			const fx = document.getElementById('repeater-fx');
			window.Ashlar.ashlarFill(fx, {
				items: [{ active: 'false' }, { active: '0' }]
			});
			return Array.from(fx.querySelectorAll('input[type="checkbox"]')).map(c => c.checked);
		});
		assert(same(checked, [false, false]), 'string "false" and "0" coerce to unchecked checkboxes');

		// A fill replaces the authored rows, so destroy is checked on a fresh mount.
		await mount();
		const res = await page.evaluate(() => {
			const fx = document.getElementById('repeater-fx');
			const addBtn = fx.querySelector('[data-ashlar-repeater-add]');
			const firstRem = fx.querySelector('[data-ashlar-repeater-remove]');
			fx.ashlarRepeater.destroy();
			const out = {
				addDisabled: addBtn.disabled,
				addAria: addBtn.getAttribute('aria-disabled'),
				firstRemDisabled: firstRem.disabled,
				firstRemAria: firstRem.getAttribute('aria-disabled'),
				hasInstance: !!fx.ashlarRepeater
			};
			fx.remove();
			return out;
		});
		assert(res.addDisabled === true && res.addAria === 'true', 'authored disabled/aria-disabled preserved on add trigger after destroy');
		assert(res.firstRemDisabled === true && res.firstRemAria === 'true', 'authored disabled/aria-disabled preserved on remove trigger after destroy');
		assert(res.hasInstance === false, 'instance deleted on destroy');
	});

	await check('Nested repeaters stay isolated & retargeted external trigger restores on destroy', async () => {
		await page.evaluate(() => {
			document.getElementById('nested-repeater-fx')?.remove();
			document.getElementById('nested-ext-add')?.remove();
			document.body.insertAdjacentHTML('beforeend', `
				<button type="button" id="nested-ext-add" data-ashlar-repeater-add-for="nested-parent" disabled aria-disabled="true">Add parent</button>
				<div id="nested-repeater-fx">
					<div id="nested-parent" data-ashlar-repeater="groups" data-ashlar-repeater-min="1" data-ashlar-repeater-max="3">
						<ul data-ashlar-repeater-list></ul>
						<button type="button" data-ashlar-repeater-add>Add group</button>
						<template data-ashlar-template="groups">
							<li data-ashlar-repeater-item>
								<input type="text" name="groups[{index}][title]">
								<div data-ashlar-repeater="sub" data-ashlar-repeater-min="1">
									<ul data-ashlar-repeater-list></ul>
									<button type="button" data-ashlar-repeater-add>Add sub</button>
									<template data-ashlar-template="sub">
										<li data-ashlar-repeater-item>
											<input type="text" name="sub[]">
											<button type="button" data-ashlar-repeater-remove>Remove sub</button>
										</li>
									</template>
								</div>
								<button type="button" data-ashlar-repeater-remove>Remove group</button>
							</li>
						</template>
					</div>
				</div>
			`);
		});
		await page.waitForFunction(() => {
			const p = document.getElementById('nested-parent');
			return p?.ashlarRepeater && p.querySelector('[data-ashlar-repeater="sub"]')?.ashlarRepeater;
		}, { timeout: 5000 });

		const state = await page.evaluate(() => {
			const parent = document.getElementById('nested-parent');
			const child = parent.querySelector('[data-ashlar-repeater="sub"]');
			const extBtn = document.getElementById('nested-ext-add');

			// Child add/remove should not mutate parent count
			child.querySelector('[data-ashlar-repeater-add]').click();
			const parentCountAfterChildAdd = parent.ashlarRepeater.count;
			const childCountAfterAdd = child.ashlarRepeater.count;

			// Retarget external button before destroying parent
			extBtn.setAttribute('data-ashlar-repeater-add-for', 'other-repeater');
			child.ashlarRepeater.destroy();
			const parentAliveAfterChildDestroy = !!parent.ashlarRepeater && parent.ashlarRepeater.count === 1;
			const parentAddDisabled = parent.querySelector(':scope > [data-ashlar-repeater-add]').disabled;

			parent.ashlarRepeater.destroy();
			const out = {
				parentCountAfterChildAdd,
				childCountAfterAdd,
				parentAliveAfterChildDestroy,
				parentAddDisabled,
				extDisabled: extBtn.disabled,
				extAria: extBtn.getAttribute('aria-disabled')
			};
			document.getElementById('nested-repeater-fx')?.remove();
			extBtn.remove();
			return out;
		});
		assert(state.parentCountAfterChildAdd === 1, 'adding child row keeps parent count at 1');
		assert(state.childCountAfterAdd === 2, 'child repeater adds its own row independently');
		assert(state.parentAliveAfterChildDestroy === true, 'destroying child repeater leaves parent intact');
		assert(state.parentAddDisabled === false, 'parent add trigger remains enabled after child destroy');
		assert(state.extDisabled === true && state.extAria === 'true', 'retargeted external trigger still restores initial disabled/aria-disabled on parent destroy');
	});

	await check('A fill syncs the controls once, with the same events', async () => {
		const r = await page.evaluate(async () => {
			document.body.insertAdjacentHTML('beforeend', `
				<div id="fill-fx" data-ashlar-repeater="rows" data-ashlar-repeater-min="2" data-ashlar-repeater-max="20">
					<ul data-ashlar-repeater-list></ul>
					<button type="button" data-ashlar-repeater-add>Add</button>
					<template data-ashlar-template="rows">
						<li data-ashlar-repeater-item><input name="rows[{index}][label]"><button type="button" data-ashlar-repeater-remove>Remove</button></li>
					</template>
				</div>`);
			const root = document.getElementById('fill-fx');
			while (!root.ashlarRepeater) await new Promise(resolve => setTimeout(resolve, 10));
			const repeater = root.ashlarRepeater;
			const addBtn = root.querySelector('[data-ashlar-repeater-add]');
			const removeDisabled = () => Array.from(root.querySelectorAll('[data-ashlar-repeater-remove]'), b => b.disabled);
			const events = [];
			for (const name of ['before-add', 'added', 'max-reached', 'removed']) {
				root.addEventListener('ashlar-repeater:' + name, e => events.push([name, e.detail.index, e.detail.count].join(' ')));
			}
			let syncs = 0;
			const original = repeater._syncControls;
			repeater._syncControls = function () { syncs++; return original.call(this); };
			const fill = n => {
				syncs = 0;
				events.length = 0;
				root.dispatchEvent(new CustomEvent('ashlar-fill', { detail: n === null ? null : { rows: Array.from({ length: n }, (_, i) => ({ label: 'L' + i })) } }));
				return { syncs, events: events.slice(), count: repeater.count, addDisabled: addBtn.disabled, removeDisabled: removeDisabled() };
			};
			const full = fill(20);
			const three = fill(3);
			const one = fill(1);
			const reset = fill(null);
			repeater.add({ label: 'x' });
			const afterAdd = removeDisabled();
			root.remove();
			return { full, three, one, reset, afterAdd };
		});
		const expected = n => Array.from({ length: n }, (_, i) => ['before-add ' + i + ' ' + i, 'added ' + i + ' ' + (i + 1)]).flat();
		assert(r.full.count === 20 && same(r.full.events, expected(20)), 'events of a fill of 20 rows: order, index and count');
		assert(r.full.addDisabled && r.full.removeDisabled.every(d => !d), 'at max: add is disabled, remove is enabled');
		assert(r.three.count === 3 && !r.three.addDisabled && same(r.three.events, expected(3)), 'a fill with fewer rows enables add again');
		assert(r.one.count === 2 && r.one.removeDisabled.every(d => d), 'a fill below min seeds the rest and disables remove');
		assert(r.reset.count === 2 && r.reset.removeDisabled.every(d => d), 'a reset seeds min rows and disables remove');
		assert(r.afterAdd.length === 3 && r.afterAdd.every(d => !d), 'add() still syncs at once');
		assert([r.full, r.three, r.one, r.reset].every(x => x.syncs === 1), `one sync per fill (got ${[r.full, r.three, r.one, r.reset].map(x => x.syncs).join(', ')})`);
	});

	if (failures.length) {
		console.error('\nFailed sections:');
		failures.forEach(f => console.error('  - ' + f));
		throw new Error(`${failures.length} section(s) failed`);
	}
});
