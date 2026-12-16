import { run, assert, BASE_URL } from './_harness.mjs';

const PAGE_URL = BASE_URL + 'theme.html';

run('demo/admin/theme.html', async ({ page }) => {
	function section(title) {
		console.log(`\n--- ${title} ---`);
	}

	async function loadClean() {
		await page.goto(PAGE_URL, { waitUntil: 'load' });
		await page.evaluate(() => localStorage.clear());
		await page.reload({ waitUntil: 'load' });
		await page.waitForFunction(() => Boolean(window.Ashlar && window.Ashlar._themeBound && window.Ashlar.ashlarTheme), { timeout: 10000 });
	}

	const rootAttr = (name) => page.evaluate((n) => document.documentElement.getAttribute(n), name);
	const stored = (key) => page.evaluate((k) => localStorage.getItem(k), key);
	const inspectorText = () => page.evaluate(() => document.getElementById('theme-inspector-output')?.textContent || '');

	await loadClean();

	section('1. Page loads with ashlar-theme bound before paint');
	assert(await page.evaluate(() => Boolean(window.Ashlar && window.Ashlar._themeBound)), 'window.Ashlar._themeBound is true');
	assert(await page.evaluate(() => typeof window.Ashlar?.ashlarTheme?.apply === 'function'), 'window.Ashlar.ashlarTheme.apply is exposed');
	assert(await page.evaluate(() => document.querySelector('#demo-nav a[href="theme.html"]')?.getAttribute('aria-current') === 'page'), 'Sidebar marks Theme link with aria-current="page"');

	section('2. Interactive axes persist and restore synchronously across reload');
	await page.click('#demo-theme-axes button[data-demo-mode="dark"]');
	await page.click('#demo-theme-axes button[data-demo-skin="enterprise-edge"]');
	await page.click('#demo-theme-axes button[data-demo-theme="aurora"]');
	await page.click('#demo-theme-axes button[data-demo-density="compact"]');

	assert(await rootAttr('data-ashlar-mode') === 'dark', '<html data-ashlar-mode="dark"> set');
	assert(await rootAttr('data-ashlar-skin') === 'enterprise-edge', '<html data-ashlar-skin="enterprise-edge"> set');
	assert(await rootAttr('data-ashlar-theme') === 'aurora', '<html data-ashlar-theme="aurora"> set');
	assert(await rootAttr('data-ashlar-density') === 'compact', '<html data-ashlar-density="compact"> set');

	await page.reload({ waitUntil: 'domcontentloaded' });
	assert(await rootAttr('data-ashlar-mode') === 'dark', 'mode restored on reload');
	assert(await rootAttr('data-ashlar-skin') === 'enterprise-edge', 'skin restored on reload');
	assert(await rootAttr('data-ashlar-theme') === 'aurora', 'aurora palette restored on reload');
	assert(await rootAttr('data-ashlar-density') === 'compact', 'density restored on reload');

	section('3. Runtime apply(), System mode reset, invalid rejection, and full reset');
	await page.evaluate(() => document.documentElement.removeAttribute('data-ashlar-theme'));
	assert(await rootAttr('data-ashlar-theme') === null, 'data-ashlar-theme explicitly removed before calling apply()');
	await page.click('#theme-reapply-btn');
	assert(await rootAttr('data-ashlar-theme') === 'aurora', 'apply() restores stripped root attributes from localStorage');
	assert((await inspectorText()).includes('restored 4 stored attribute(s)'), 'inspector logs 4 restored attributes');

	await page.click('#theme-test-invalid-btn');
	assert(!(await page.evaluate(() => document.documentElement.hasAttribute('onload'))), 'unsafe non-data-* attribute rejected');
	assert((await inspectorText()).includes('applied 0 entries (both rejected safely)'), 'inspector confirms invalid value and unsafe attr rejected');

	await page.click('#theme-mode-system-btn');
	assert(await rootAttr('data-ashlar-mode') === null && await stored('ashlar-demo-mode') === null, 'System (Auto) clears stored mode and root attribute');

	await page.click('#theme-reset-all-btn');
	assert(
		await rootAttr('data-ashlar-mode') === null
		&& await rootAttr('data-ashlar-skin') === null
		&& await rootAttr('data-ashlar-theme') === null
		&& await rootAttr('data-ashlar-density') === null
		&& await stored('ashlar-demo-mode') === null
		&& await stored('ashlar-demo-skin') === null
		&& await stored('ashlar-demo-theme') === null
		&& await stored('ashlar-demo-density') === null,
		'Reset all clears every theme attribute and stored key'
	);
});
