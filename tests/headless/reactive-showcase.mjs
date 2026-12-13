import { run, assert, sleep } from './_harness.mjs';

// Opens demo/reactive-showcase, runs every check and compares it with what
// Ashlar 2.8.0 does today. "missing" and "partial" are expected results here:
// the page shows limits. A difference means a regression OR an improvement.
// Read the printed table, then update this map on purpose.
const EXPECTED = {
	A1: ['supported', { text: '7', effects: 1, renders: 1 }],
	A2: ['missing', { primitive: false, nested: false, array: false, renders: 0 }],
	A3: ['supported', { primitive: true, nested: true, array: true, renders: 1 }],
	B1: ['supported', { text: 'Bitola', changed: 1, written: 1 }],
	B2: ['supported', { text: '070' }],
	B3: ['missing', { property: false, text: '070' }],
	B4: ['supported', { text: 'urgent, paid' }],
	B5: ['missing', { flat: 'Bitola', dotted: '' }],
	C1: ['supported', { subtotal: '30', vat: '6', total: '36' }],
	C2: ['missing', { subtotals: 4 }],
	C3: ['partial', { total: '36', renders: 1, subtotals: 4 }],
	C4: ['supported', { c: '7', hops: 3, sameTask: true }],
	C5: ['supported', { getter: 9, total: 108, text: '2' }],
	C6: ['partial', { right: true, records: 3, reads: 2, calls: 6 }],
	D1: ['supported', { declared: 1, other: 0 }],
	D2: ['missing', { effects: 0, alone: 'EUR', later: 'MKD' }],
	D3: ['partial', { total: '72', effects: 2, renders: 1 }],
	D4: ['supported', { before: 1, after: 0 }],
	// The number of exported functions is shown on the page but may change freely.
	D5: ['missing', { disposers: 0 }],
	D6: ['missing', { loops: 500, limit: 500 }],
	E1: ['supported', { changes: 100, renders: 1, text: 'change 100' }],
	E2: ['partial', { effects: 2, renders: 1, text: '6' }],
	E3: ['partial', { effects: 1, text: '2' }],
	E4: ['supported', { effects: 0 }],
	E5: ['supported', { before: 'sync render effect render', after: 'frame task' }],
	E6: ['partial', { attributeFirst: 1, stateFirst: 2 }],
	F1: ['partial', { text: 'changed', changed: 1, fills: 50, detached: 0 }],
	F2: ['supported', { rows: 51, kept: 50, first: 'row 1' }],
	F3: ['supported', { rows: 49, kept: 49, first: 'row 2' }],
	F4: ['supported', { rows: 50, kept: 50, first: 'row 50' }],
	F5: ['partial', { alone: 'Ohrid', scheduled: 'Bitola' }],
	F6: ['supported', { before: true, after: true, typed: 'typed' }],
	F7: ['supported', { items: 3, first: 3, second: 3 }],
	F8: ['supported', { before: 1, thrown: '', after: 2 }],
	G1: ['supported', { list: 1, options: 1, total: 1, open: 1 }],
	G2: ['supported', { name: 'from writer one', status: 'done' }],
	G3: ['supported', { list: 1, options: 1, total: 1, open: 1, rows: 10 }],
	G4: ['missing', { list: 1, options: 1, total: 1, open: 1 }],
	G5: ['supported', { rows: 3, kept: 3 }],
	G6: ['supported', { stored: true, shown: true }],
	G7: ['supported', { stored: true, shown: true }],
	H1: ['supported', { written: '8', removed: '0' }],
	H2: ['supported', { attribute: '4', getter: 4, text: '4', effects: 1 }],
	H3: ['partial', { filled: false, typed: true, pushed: true }],
	H4: ['missing', { noticed: false, overwritten: true }],
	H5: ['partial', { effects: 0, detached: '2', returned: '6' }],
	I1: ['supported', { created: 20, destroyed: 20 }],
	I2: ['supported', { mounted: 20, removed: 0, effects: 0 }],
	I3: ['supported', { same: true, destroyed: 0 }],
	I4: ['partial', { same: false, attribute: 5, memory: 0 }],
	I5: ['supported', { tracked: 40, alive: 0 }],
	I6: ['missing', { created: 0, destroyed: 0 }]
};

const pick = (observed, keys) => JSON.stringify(Object.fromEntries(keys.map(key => [key, observed[key]])));

function differences(results) {
	return results.flatMap(({ id, state, verdict, observed, error }) => {
		if (!EXPECTED[id]) return [`${id}: not in EXPECTED`];
		const [word, values] = EXPECTED[id];
		const now = pick(observed, Object.keys(values));
		if (verdict === word && now === JSON.stringify(values)) return [];
		return [`${id}: expected ${word} ${JSON.stringify(values)}, got ${verdict || state} ${now} ${error || ''}`];
	});
}

run('demo/reactive-showcase (all checks, live controls, narrow layout)', async ({ page, baseUrl }) => {
	// Gives the page a real garbage collector, so check I5 is measured.
	const client = await page.createCDPSession();
	await page.exposeFunction('gc', () => client.send('HeapProfiler.collectGarbage'));

	await page.goto(new URL('../reactive-showcase/checks.html', baseUrl).href, { waitUntil: 'load' });
	await page.waitForFunction(() => Boolean(window.reactiveShowcase));

	// ─── Checks, twice: the second run starts from a used store ───
	for (const label of ['first run', 'second run']) {
		const results = await page.evaluate(() => window.reactiveShowcase.run());
		console.log(`\n${label}`);
		console.table(results.map(({ id, state, verdict, observed }) => ({ id, verdict: verdict || state, observed: JSON.stringify(observed) })));

		const found = differences(results);
		found.forEach(line => console.error(`  ${line}`));
		assert(results.length === Object.keys(EXPECTED).length, `${label}: ${Object.keys(EXPECTED).length} checks ran (got ${results.length})`);
		assert(found.length === 0, `${label}: every check matches EXPECTED (${found.length} differ)`);
	}

	const shown = await page.$$eval('[data-check]', items => items.map(el => el.getAttribute('data-verdict')));
	const table = await page.$$eval('#summary tbody tr', rows => rows.map(el => el.getAttribute('data-verdict')));
	const words = Object.values(EXPECTED).map(([word]) => word);
	assert(JSON.stringify(shown) === JSON.stringify(words), 'Each check shows its computed verdict');
	assert(JSON.stringify(table) === JSON.stringify(words), 'The summary table shows the same verdicts');

	// ─── Live controls: every button works, in page order ───
	const buttons = await page.$$('[data-do]');
	for (const button of buttons) {
		await button.evaluate(el => el.click());
		await sleep(60);
	}
	await sleep(1500);
	assert(buttons.length > 0, `${buttons.length} live controls clicked`);

	await page.waitForFunction(() => {
		const text = name => document.querySelector(`#g [data-panel] [data-ashlar-field="${name}"]`).textContent;
		return text('seededStored') !== '' && text('seededStored') === text('seededShown');
	});
	assert(true, 'Seeded panel shows the store and the list together');

	await page.type('#writer-name', 'typed by hand');
	await page.$eval('#writer-name', el => el.form.requestSubmit());
	await page.waitForFunction(() => document.querySelector('[data-ashlar-list="rx-live"]').textContent.includes('typed by hand'));
	assert(true, 'The writer form creates a record and the list shows it');

	await page.evaluate(() => document.querySelector('[data-do="rename-live"]').click());
	await page.waitForFunction(() => {
		const text = name => document.querySelector(`#g [data-panel] [data-ashlar-field="${name}"]`).textContent;
		return text('liveStored') !== '' && text('liveStored') === text('liveShown');
	});
	assert(true, 'Empty-start panel shows the store and the list together');

	// ─── Layout ───
	for (const width of [375, 1280]) {
		await page.setViewport({ width, height: 900 });
		await sleep(200);
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		assert(overflow === 0, `No sideways scroll at ${width}px`);
	}
});
