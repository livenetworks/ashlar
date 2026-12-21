import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const BROWSER_CANDIDATES = [
	process.env.CHROME_PATH,
	'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
	'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
	'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
	'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);

const executablePath = BROWSER_CANDIDATES.find((p) => fs.existsSync(p));
let browser = null;
let page = null;
let runtimeBundle = '';

function readDist(relPath) {
	const full = path.join(REPO_ROOT, relPath);
	if (!fs.existsSync(full)) {
		throw new Error(`Missing dist bundle "${relPath}" — run "npm run build" first.`);
	}
	return fs.readFileSync(full, 'utf8');
}

const FIXTURE_HTML = `<!doctype html>
<html lang="en-US">
<body>
	<form id="f" data-ashlar-form action="/api/items" method="post" data-ashlar-form-action-edit="/api/items/:id">
		<input type="hidden" name="id" value="">
		<input type="hidden" name="tenant" value="acme">
		<div class="form-element">
			<input id="fname" name="fname" required data-ashlar-validate>
			<ul data-ashlar-validate-errors>
				<li class="hidden" data-ashlar-validate-error="required">Required</li>
				<li class="hidden" data-ashlar-validate-error="sku_taken">Taken</li>
			</ul>
		</div>
		<input type="number" id="budget" name="budget" value="1500000" data-ashlar-number>
		<input type="number" id="amount" name="amount" data-ashlar-number>
		<input type="date" id="due" name="due" value="2024-03-15" data-ashlar-date>
	</form>
</body>
</html>`;

async function mountFixture() {
	await page.goto('about:blank');
	await page.setContent(FIXTURE_HTML, { waitUntil: 'domcontentloaded' });
	await page.addScriptTag({ content: runtimeBundle });
	await page.waitForFunction(() => {
		const f = document.getElementById('f');
		const budget = document.getElementById('budget');
		const due = document.getElementById('due');
		return Boolean(f && f.ashlarForm && budget && budget.ashlarNumber && due && due.ashlarDate);
	});
}

before(async () => {
	if (!executablePath) return;
	runtimeBundle = readDist('dist/ashlar.iife.js');
	browser = await puppeteer.launch({
		executablePath,
		headless: true,
		args: ['--no-sandbox', '--disable-setuid-sandbox']
	});
	page = await browser.newPage();
});

after(async () => {
	if (browser) await browser.close();
});

test('native reset before first fill preserves pre-filled number and date values and formatting', async (t) => {
	if (!executablePath) return t.skip('No Chrome/Edge executable available');
	await mountFixture();

	const res = await page.evaluate(async () => {
		const f = document.getElementById('f');
		const budget = document.getElementById('budget');
		const due = document.getElementById('due');
		const budgetHidden = budget.nextElementSibling;
		const dueHidden = due.nextElementSibling;

		f.reset();
		await new Promise((r) => setTimeout(r, 30));

		const fd = new FormData(f);
		return {
			budgetVisible: budget.value,
			budgetHidden: budgetHidden.value,
			budgetProp: budget.ashlarNumber.value,
			budgetFormData: fd.get('budget'),
			budgetHasInitialAttr: budgetHidden.hasAttribute('data-ashlar-initial-value'),
			dueVisible: due.value,
			dueHidden: dueHidden.value,
			dueProp: due.ashlarDate.value,
			dueFormData: fd.get('due'),
			dueHasInitialAttr: dueHidden.hasAttribute('data-ashlar-initial-value')
		};
	});

	assert.equal(res.budgetVisible, '1,500,000');
	assert.equal(res.budgetHidden, '1500000');
	assert.equal(res.budgetProp, 1500000);
	assert.equal(res.budgetFormData, '1500000');
	assert.equal(res.budgetHasInitialAttr, false);

	assert.equal(res.dueVisible, 'Mar 15, 2024');
	assert.equal(res.dueHidden, '2024-03-15');
	assert.equal(res.dueProp, '2024-03-15');
	assert.equal(res.dueFormData, '2024-03-15');
	assert.equal(res.dueHasInitialAttr, false);
});

test('reset after dirty edit + ashlarFill + ashlarForm.fill restores defaults cleanly without stale values', async (t) => {
	if (!executablePath) return t.skip('No Chrome/Edge executable available');
	await mountFixture();

	const res = await page.evaluate(async () => {
		const f = document.getElementById('f');
		const budget = document.getElementById('budget');
		const amount = document.getElementById('amount');
		const due = document.getElementById('due');
		const fname = document.getElementById('fname');

		amount.ashlarNumber.value = 42;
		window.Ashlar.ashlarFill(f, {
			id: '7',
			tenant: 'beta',
			fname: 'Marko',
			budget: 2000000,
			amount: 500,
			due: '2025-06-01'
		});
		f.ashlarForm.fill({ id: '42', tenant: 'gamma' });

		f.reset();
		await new Promise((r) => setTimeout(r, 30));

		const fd = new FormData(f);
		return {
			id: fd.get('id'),
			tenant: fd.get('tenant'),
			action: f.getAttribute('action'),
			method: f.querySelector('[name="_method"]').value,
			budgetVisible: budget.value,
			budgetHidden: budget.nextElementSibling.value,
			budgetProp: budget.ashlarNumber.value,
			amountVisible: amount.value,
			amountHidden: amount.nextElementSibling.value,
			amountPropIsNaN: Number.isNaN(amount.ashlarNumber.value),
			dueVisible: due.value,
			dueHidden: due.nextElementSibling.value,
			dueProp: due.ashlarDate.value,
			fnameClasses: Array.from(fname.classList),
			fnameAriaInvalid: fname.getAttribute('aria-invalid')
		};
	});

	assert.equal(res.id, '');
	assert.equal(res.tenant, 'acme');
	assert.equal(res.action, '/api/items');
	assert.equal(res.method, '');
	assert.equal(res.budgetVisible, '1,500,000');
	assert.equal(res.budgetHidden, '1500000');
	assert.equal(res.budgetProp, 1500000);
	assert.equal(res.amountVisible, '');
	assert.equal(res.amountHidden, '');
	assert.equal(res.amountPropIsNaN, true);
	assert.equal(res.dueVisible, 'Mar 15, 2024');
	assert.equal(res.dueHidden, '2024-03-15');
	assert.equal(res.dueProp, '2024-03-15');
	assert.deepEqual(res.fnameClasses, []);
	assert.equal(res.fnameAriaInvalid, null);
});

test('synchronous reset followed by ashlarFill preserves filled number and date values after flush', async (t) => {
	if (!executablePath) return t.skip('No Chrome/Edge executable available');
	await mountFixture();

	const res = await page.evaluate(async () => {
		const f = document.getElementById('f');
		const budget = document.getElementById('budget');
		const due = document.getElementById('due');

		f.reset();
		window.Ashlar.ashlarFill(f, { id: '11', budget: 999, due: '2026-12-31' });
		await new Promise((r) => setTimeout(r, 30));

		const fd = new FormData(f);
		return {
			id: fd.get('id'),
			budgetVisible: budget.value,
			budgetProp: budget.ashlarNumber.value,
			dueVisible: due.value,
			dueProp: due.ashlarDate.value
		};
	});

	assert.equal(res.id, '11');
	assert.equal(res.budgetVisible, '999');
	assert.equal(res.budgetProp, 999);
	assert.equal(res.dueVisible, 'Dec 31, 2026');
	assert.equal(res.dueProp, '2026-12-31');
});

test('cancelled reset leaves action, _method, and authored hidden inputs intact', async (t) => {
	if (!executablePath) return t.skip('No Chrome/Edge executable available');
	await mountFixture();

	const res = await page.evaluate(async () => {
		const f = document.getElementById('f');
		window.Ashlar.ashlarFill(f, { id: '7', tenant: 'beta' });
		f.addEventListener('reset', (e) => e.preventDefault(), { once: true });

		f.dispatchEvent(new Event('reset', { bubbles: true, cancelable: true }));
		await new Promise((r) => setTimeout(r, 30));

		const fd = new FormData(f);
		return {
			id: fd.get('id'),
			tenant: fd.get('tenant'),
			action: f.getAttribute('action'),
			method: f.querySelector('[name="_method"]').value
		};
	});

	assert.equal(res.id, '7');
	assert.equal(res.tenant, 'beta');
	assert.equal(res.action, '/api/items/7');
	assert.equal(res.method, 'PUT');
});

test('Create/Edit modal flow: reset followed synchronously by ashlarFill or ashlarForm.fill clears stale custom error', async (t) => {
	if (!executablePath) return t.skip('No Chrome/Edge executable available');
	await mountFixture();

	const res = await page.evaluate(async () => {
		const f = document.getElementById('f');
		const fname = document.getElementById('fname');
		const skuLi = fname.closest('.form-element').querySelector('[data-ashlar-validate-error="sku_taken"]');

		fname.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', { bubbles: true, detail: { error: 'sku_taken' } }));
		const before = {
			invalid: fname.classList.contains('ashlar-validate-invalid'),
			liHidden: skuLi.classList.contains('hidden'),
			isValid: fname.ashlarValidate.isValid
		};

		f.ashlarForm.reset();
		window.Ashlar.ashlarFill(f, { fname: 'Marko' });
		await new Promise((r) => setTimeout(r, 30));

		const afterAshlarFill = {
			valid: fname.classList.contains('ashlar-validate-valid'),
			invalid: fname.classList.contains('ashlar-validate-invalid'),
			ariaInvalid: fname.getAttribute('aria-invalid'),
			isValid: fname.ashlarValidate.isValid,
			liHidden: skuLi.classList.contains('hidden')
		};

		fname.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', { bubbles: true, detail: { error: 'sku_taken' } }));
		f.reset();
		f.ashlarForm.fill({ fname: 'Ana' });
		await new Promise((r) => setTimeout(r, 30));

		const afterFormFill = {
			valid: fname.classList.contains('ashlar-validate-valid'),
			invalid: fname.classList.contains('ashlar-validate-invalid'),
			ariaInvalid: fname.getAttribute('aria-invalid'),
			isValid: fname.ashlarValidate.isValid,
			liHidden: skuLi.classList.contains('hidden')
		};

		return { before, afterAshlarFill, afterFormFill };
	});

	assert.deepEqual(res.before, { invalid: true, liHidden: false, isValid: false });
	assert.deepEqual(res.afterAshlarFill, { valid: true, invalid: false, ariaInvalid: 'false', isValid: true, liHidden: true });
	assert.deepEqual(res.afterFormFill, { valid: true, invalid: false, ariaInvalid: 'false', isValid: true, liHidden: true });
});

test('cancelled reset preserves ashlar-validate custom error', async (t) => {
	if (!executablePath) return t.skip('No Chrome/Edge executable available');
	await mountFixture();

	const res = await page.evaluate(async () => {
		const f = document.getElementById('f');
		const fname = document.getElementById('fname');
		const skuLi = fname.closest('.form-element').querySelector('[data-ashlar-validate-error="sku_taken"]');

		fname.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', { bubbles: true, detail: { error: 'sku_taken' } }));
		f.addEventListener('reset', (e) => e.preventDefault(), { once: true });
		f.dispatchEvent(new Event('reset', { bubbles: true, cancelable: true }));
		await new Promise((r) => setTimeout(r, 30));

		return {
			invalid: fname.classList.contains('ashlar-validate-invalid'),
			ariaInvalid: fname.getAttribute('aria-invalid'),
			isValid: fname.ashlarValidate.isValid,
			liHidden: skuLi.classList.contains('hidden')
		};
	});

	assert.deepEqual(res, { invalid: true, ariaInvalid: 'true', isValid: false, liHidden: false });
});
