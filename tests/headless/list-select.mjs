import { run, assert } from './_harness.mjs';
import { serve, open } from './_store_fixture.mjs';

// Every fact below is read from the fixture markup below.

const FIXTURE_CSS = '<style>body{margin:0} .box{height:300px;overflow:auto} ul{margin:0;padding:0;list-style:none} li{height:30px;box-sizing:border-box;font:16px/22px sans-serif}</style>';

const ALL = '<input type="checkbox" data-ashlar-list-select-all aria-label="Select all">';
const FOOTER = '<footer><p>Selected: <span data-ashlar-list-selected></span></p></footer>';

// Items 1..other carry the word "other", the rest "keep".
function ssrMarkup(total, other = 0) {
	let items = '';
	for (let i = 1; i <= total; i++) {
		items += `<li data-ashlar-item data-ashlar-item-id="${i}"><input type="checkbox" data-ashlar-item-select aria-label="Select"> Item ${i} ${i <= other ? 'other' : 'keep'}</li>`;
	}
	return FIXTURE_CSS
		+ '<section id="v" class="box" data-ashlar-list="v" data-ashlar-list-selectable>'
		+ ALL
		+ `<ul data-ashlar-list-body>${items}</ul>`
		+ FOOTER
		+ '</section>';
}

function dataMarkup(extra = '') {
	return FIXTURE_CSS
		+ `<section id="v" class="box" data-ashlar-list="v" data-ashlar-list-source="v" data-ashlar-list-selectable${extra}>`
		+ ALL
		+ '<ul data-ashlar-list-body></ul>'
		+ FOOTER
		+ '<template data-ashlar-template="v-row"><li data-ashlar-item data-ashlar-item-id="{{ id }}"><input type="checkbox" data-ashlar-item-select aria-label="Select"> {{ name }}</li></template>'
		+ '</section>';
}

const BEFORE = 'window.__events = [];'
	+ '["select-all", "select"].forEach(function (name) {'
	+ ' document.addEventListener("ashlar-list:" + name, function (e) { window.__events.push({ name: name, count: e.detail.count }); });'
	+ '});';

run('list select-all', async ({ page }) => {
	await serve(page);

	const failures = [];

	async function section(title, fn) {
		console.log(`\n--- ${title} ---`);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
			console.error(`  [SECTION FAILED] ${title}`);
		}
	}

	const nextFrames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

	const load = async (markup) => {
		await open(page, { markup, before: BEFORE });
		await page.waitForFunction(() => !!document.getElementById('v').ashlarList, { timeout: 10000 });
		await nextFrames();
	};

	const deliver = async (total) => {
		await page.evaluate((n) => {
			const data = Array.from({ length: n }, (_, i) => ({ id: 'r' + i, name: 'Record ' + i }));
			document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-list:set-data', { detail: { data: data, total: n, filtered: n } }));
		}, total);
		await nextFrames();
	};

	const state = () => page.evaluate(() => {
		const host = document.getElementById('v');
		const items = Array.from(host.querySelectorAll('[data-ashlar-item]'));
		const ids = Array.from(host.ashlarList.selectedIds);
		return {
			size: ids.length,
			ids: ids,
			strings: ids.every((id) => typeof id === 'string'),
			all: host.querySelector('[data-ashlar-list-select-all]').checked,
			some: host.querySelector('[data-ashlar-list-select-all]').indeterminate,
			footer: host.querySelector('[data-ashlar-list-selected]').textContent.replace(/\D/g, ''),
			rendered: items.length,
			first: items.length ? items[0].getAttribute('data-ashlar-item-id') : null,
			unmarked: items.filter((li) => !li.classList.contains('ashlar-item-selected') || !li.querySelector('[data-ashlar-item-select]').checked).length
		};
	});

	const clickAll = async () => {
		await page.evaluate(() => document.querySelector('#v [data-ashlar-list-select-all]').click());
		await nextFrames();
	};

	const clickItem = async (id) => {
		await page.evaluate((i) => document.querySelector(`#v [data-ashlar-item-id="${i}"] [data-ashlar-item-select]`).click(), id);
		await nextFrames();
	};

	const scroll = async (ratio) => {
		await page.evaluate((r) => {
			const host = document.getElementById('v');
			host.scrollTop = (host.scrollHeight - host.clientHeight) * r;
		}, ratio);
		await nextFrames();
		await nextFrames();
	};

	const inDom = (id) => page.evaluate((i) => !!document.querySelector(`#v [data-ashlar-item-id="${i}"]`), id);

	const search = async (query) => {
		await page.evaluate((q) => {
			document.getElementById('v').dispatchEvent(new CustomEvent('ashlar-list:set-search', { detail: { query: q } }));
		}, query);
		await nextFrames();
	};

	const scrollCheck = async () => {
		for (const [ratio, label] of [[0.5, 'middle'], [1, 'end']]) {
			const before = (await state()).first;
			await scroll(ratio);
			const s = await state();
			assert(s.first !== before, `${label}: other items are rendered (first ${before} -> ${s.first})`);
			assert(s.rendered > 0 && s.unmarked === 0, `${label}: every rendered item is checked and selected (${s.unmarked} of ${s.rendered} are not)`);
			assert(s.all === true, `${label}: select-all stays checked`);
		}
	};

	await section('1. select-all covers all items (SSR virtual)', async () => {
		await load(ssrMarkup(300));
		await clickAll();
		const s = await state();
		assert(s.rendered < 300, `fewer than 300 items in the DOM (${s.rendered})`);
		assert(s.size === 300, `selectedIds holds 300 (got ${s.size})`);
		const events = await page.evaluate(() => window.__events);
		assert(events.length === 2 && events[0].name === 'select-all' && events[1].name === 'select', `select-all fires once before one select (${JSON.stringify(events)})`);
		assert(events[1].count === 300, `select count is 300 (got ${events[1].count})`);
		assert(s.footer === '300', `selected counter shows 300 (got ${s.footer})`);
	});

	await section('2. rows rendered by scrolling are selected (SSR virtual)', async () => {
		await load(ssrMarkup(300));
		await clickAll();
		await scrollCheck();
	});

	await section('3. an unchecked item outside the DOM keeps select-all unchecked', async () => {
		await load(ssrMarkup(300));
		await clickAll();
		await clickItem('1');
		await scroll(1);
		assert(!(await inDom('1')), 'item 1 is out of the DOM');
		let s = await state();
		assert(s.unmarked === 0, `every rendered item is selected (${s.unmarked} of ${s.rendered} are not)`);
		assert(s.all === false && s.some === true, `select-all stays indeterminate (checked=${s.all}, indeterminate=${s.some})`);
		await scroll(0);
		await clickItem('1');
		s = await state();
		assert(s.all === true && s.size === 300, `select-all is checked again (checked=${s.all}, size=${s.size})`);
		await scroll(1);
		s = await state();
		assert(s.all === true && s.unmarked === 0, `still checked at the end (checked=${s.all}, unmarked=${s.unmarked})`);
	});

	await section('4. select-all covers the filtered subset only (SSR)', async () => {
		await load(ssrMarkup(300, 50));
		await search('keep');
		await clickAll();
		let s = await state();
		const subset = Array.from({ length: 250 }, (_, i) => String(i + 51)).sort();
		assert(JSON.stringify(s.ids.slice().sort()) === JSON.stringify(subset), `exactly the 250 filtered ids are selected (got ${s.size})`);

		await load(ssrMarkup(300, 50));
		await clickItem('1');
		await search('keep');
		await clickAll();
		s = await state();
		assert(s.size === 251 && s.all === true, `subset added to the outside item (size=${s.size}, checked=${s.all})`);
		await clickAll();
		s = await state();
		assert(JSON.stringify(s.ids) === '["1"]', `unchecking leaves only the outside item (got ${s.size})`);

		await search('zzzz');
		s = await state();
		assert(s.all === false && s.some === false, `empty search clears select-all state (checked=${s.all}, indeterminate=${s.some})`);
	});

	await section('5. select-all covers all records (data-driven, row template)', async () => {
		await load(dataMarkup());
		await deliver(1000);
		await clickAll();
		const s = await state();
		assert(s.rendered < 1000, `fewer than 1000 items in the DOM (${s.rendered})`);
		assert(s.size === 1000 && s.strings, `selectedIds holds 1000 string ids (size=${s.size}, strings=${s.strings})`);
		await scrollCheck();
	});

	await section('6. short list and windowed list are unchanged', async () => {
		await load(ssrMarkup(50));
		await clickAll();
		let s = await state();
		assert(s.size === 50 && s.rendered === 50 && s.unmarked === 0 && s.all === true, `all 50 items selected (size=${s.size})`);
		await clickAll();
		s = await state();
		assert(s.size === 0 && s.all === false, `all unselected (size=${s.size})`);

		await load(dataMarkup(' data-ashlar-list-window="600" data-ashlar-list-window-page="200"'));
		const hidden = await page.evaluate(() => document.querySelector('#v [data-ashlar-list-select-all]').hidden);
		assert(hidden === true, 'select-all hidden in windowed mode');
	});

	assert(failures.length === 0, `all sections passed (${failures.join(' | ')})`);
});
