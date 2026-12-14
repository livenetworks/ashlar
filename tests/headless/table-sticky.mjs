import { run, assert, BASE_URL, sleep } from './_harness.mjs';

run('Sticky Table Headers — Live Admin Demo Integration', async ({ page }) => {
	function section(title) {
		console.log(`\n--- ${title} ---`);
	}

	async function switchEngineAndSkin(engine, skin) {
		await page.evaluate((eng, sk) => {
			localStorage.setItem('ashlar-demo-engine', eng);
			if (sk) localStorage.setItem('ashlar-demo-skin', sk);
			else localStorage.removeItem('ashlar-demo-skin');
		}, engine, skin);
		await page.reload({ waitUntil: 'load' });
		await sleep(300);
	}

	const assertClose = (actual, expected, msg, tol = 2) => {
		assert(Math.abs(actual - expected) <= tol, `${msg} (expected ~${expected}, got ${actual})`);
	};

	section('1. Plain tables in demo/admin/tables.html across engines & enterprise-edge');
	await page.goto(BASE_URL + 'tables.html', { waitUntil: 'load' });
	for (const { engine, skin } of [
		{ engine: 'ashlar', skin: '' },
		{ engine: 'ashlar', skin: 'enterprise-edge' },
		{ engine: 'relaxed', skin: '' },
		{ engine: 'tailwind', skin: '' },
		{ engine: 'tailwind', skin: 'enterprise-edge' }
	]) {
		await switchEngineAndSkin(engine, skin);
		const m = await page.evaluate(() => {
			const scroller = document.querySelector('.app-main > section');
			const table = document.querySelector('.app-main table');
			const tbody = table.tBodies[0];
			const templateRow = tbody.rows[0].cloneNode(true);
			for (let i = 0; i < 40; i++) tbody.appendChild(templateRow.cloneNode(true));
			const thead = table.tHead;
			const scrollerTop = scroller.getBoundingClientRect().top;
			const beforeTop = thead.getBoundingClientRect().top;
			scroller.scrollTop = 450;
			const afterTop = thead.getBoundingClientRect().top;
			const firstRowBottom = tbody.rows[0].getBoundingClientRect().bottom;
			return {
				scrollerTop,
				beforeTop,
				afterTop,
				firstRowBottom,
				pos: getComputedStyle(thead).position,
				thPos: getComputedStyle(thead.querySelector('th')).position
			};
		});
		assert(m.pos === 'sticky' && m.thPos !== 'sticky', `[${engine}/${skin || 'default'}] thead is sticky and th is not`);
		assert(m.beforeTop > m.scrollerTop + 50, `[${engine}/${skin || 'default'}] thead starts below scroller top`);
		assertClose(m.afterTop, m.scrollerTop, `[${engine}/${skin || 'default'}] thead pins flush at scroller top`);
		assert(m.firstRowBottom < m.scrollerTop, `[${engine}/${skin || 'default'}] body rows scroll past scroller top`);
	}

	section('2. Toolbar + table in demo/admin/table.html across engines & enterprise-edge');
	await page.goto(BASE_URL + 'table.html', { waitUntil: 'load' });
	for (const { engine, skin } of [
		{ engine: 'ashlar', skin: '' },
		{ engine: 'tailwind', skin: 'enterprise-edge' }
	]) {
		await switchEngineAndSkin(engine, skin);
		const m = await page.evaluate(() => {
			const scroller = document.querySelector('.app-main > section');
			const table = document.getElementById('demo-table');
			const toolbar = table.previousElementSibling;
			const tbody = table.tBodies[0];
			const templateRow = tbody.rows[0].cloneNode(true);
			for (let i = 0; i < 35; i++) tbody.appendChild(templateRow.cloneNode(true));
			const startY = toolbar.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
			scroller.scrollTop = startY + 250;
			return {
				scrollerTop: scroller.getBoundingClientRect().top,
				toolbarTop: toolbar.getBoundingClientRect().top,
				toolbarBottom: toolbar.getBoundingClientRect().bottom,
				theadTop: table.tHead.getBoundingClientRect().top
			};
		});
		assertClose(m.toolbarTop, m.scrollerTop, `[${engine}/${skin || 'default'}] toolbar pins at scroller top`);
		assertClose(m.theadTop, m.toolbarBottom, `[${engine}/${skin || 'default'}] thead pins flush below toolbar`);
	}

	section('3. Virtualized multi-row thead in demo/admin/table-seed.html under default & enterprise-edge');
	await page.goto(BASE_URL + 'table-seed.html', { waitUntil: 'load' });
	for (const { engine, skin } of [
		{ engine: 'ashlar', skin: '' },
		{ engine: 'ashlar', skin: 'enterprise-edge' }
	]) {
		await switchEngineAndSkin(engine, skin);
		await page.waitForFunction(() => !!document.querySelector('#seed-table .ashlar-table__spacer'), { timeout: 10000 });
		const m = await page.evaluate(async () => {
			const pageScroller = document.querySelector('.app-main > section');
			const host = document.getElementById('seed-table');
			const thead = host.querySelector('thead');
			const footer = host.querySelector('.ashlar-table__footer');
			const pageScrollBefore = pageScroller.scrollTop;
			pageScroller.scrollTop = 600;
			const pageScrolled = pageScroller.scrollTop - pageScrollBefore;
			const hostRect = host.getBoundingClientRect();
			host.scrollTop = 1000;
			await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
			const row0 = thead.rows[0].getBoundingClientRect();
			const row1 = thead.rows[1].getBoundingClientRect();
			return {
				pageScrolled,
				hostScrollTop: host.scrollTop,
				hostTop: hostRect.top,
				hostBottom: hostRect.bottom,
				row0Top: row0.top,
				row0Bottom: row0.bottom,
				row1Top: row1.top,
				footerBottom: footer.getBoundingClientRect().bottom
			};
		});
		assert(m.pageScrolled > 400, `[${engine}/${skin || 'default'}] page scrolls freely to #seed-table`);
		assert(m.hostScrollTop >= 900, `[${engine}/${skin || 'default'}] virtual #seed-table scrolls internally`);
		assertClose(m.row0Top, m.hostTop, `[${engine}/${skin || 'default'}] multi-row thead row 0 pins at host top`);
		assertClose(m.row1Top, m.row0Bottom, `[${engine}/${skin || 'default'}] multi-row thead row 1 stays stacked under row 0`);
		assertClose(m.footerBottom, m.hostBottom, `[${engine}/${skin || 'default'}] virtual footer pins at host bottom`);
	}
});
