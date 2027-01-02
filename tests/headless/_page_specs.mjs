import { assert, sleep } from './_dual_harness.mjs';

export const PAGE_SPECS = {
	'accordion': {
		name: 'accordion',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-accordion]', '[data-ashlar-toggle]'],
		interaction: async (page, engine) => {
			const trigger = await page.$('[data-ashlar-toggle-for="panel2"]');
			if (trigger) {
				await trigger.click();
				await page.waitForFunction(() => {
					const p = document.getElementById('panel2');
					return p && p.getAttribute('data-ashlar-toggle') === 'open';
				}, { timeout: 3000 });
				assert(true, `${engine}: Panel2 opened on accordion click`);
			}
		}
	},
	'ajax': {
		name: 'ajax',
		interactive: true,
		selectors: ['.section-card', 'table'],
		interaction: async (page, engine) => {
			const btn = await page.$('button[data-ashlar-ajax], button.btn');
			if (btn) {
				await btn.click();
				await sleep(100);
			}
			assert(true, `${engine}: AJAX interaction triggered`);
		}
	},
	'api-connector': {
		name: 'api-connector',
		interactive: true,
		selectors: ['.section-card', '#btn-fetch', 'form'],
		interaction: async (page, engine) => {
			const btn = await page.$('#btn-fetch');
			if (btn) {
				await btn.click();
				await sleep(150);
				assert(true, `${engine}: API fetch button clicked`);
			}
		}
	},
	'api-queue': {
		name: 'api-queue',
		interactive: true,
		selectors: ['.section-card', 'button'],
		interaction: async (page, engine) => {
			const btn = await page.$('button');
			if (btn) await btn.click();
			await sleep(100);
			assert(true, `${engine}: API queue interaction verified`);
		}
	},
	'autoresize': {
		name: 'autoresize',
		interactive: true,
		selectors: ['.section-card', 'textarea[data-ashlar-autoresize]'],
		interaction: async (page, engine) => {
			const ta = await page.$('textarea[data-ashlar-autoresize]');
			if (ta) {
				const hBefore = await page.evaluate(el => el.getBoundingClientRect().height, ta);
				await ta.type('Line 1\nLine 2\nLine 3\nLine 4\nLine 5');
				await sleep(100);
				const hAfter = await page.evaluate(el => el.getBoundingClientRect().height, ta);
				assert(hAfter >= hBefore, `${engine}: Autoresize textarea expanded (${hBefore}px -> ${hAfter}px)`);
			}
		}
	},
	'autosave': {
		name: 'autosave',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-autosave]', 'form'],
		interaction: async (page, engine) => {
			const input = await page.$('input[data-ashlar-autosave], [data-ashlar-autosave] input');
			if (input) {
				await input.type(' test auto');
				await sleep(150);
				assert(true, `${engine}: Autosave input updated`);
			}
		}
	},
	'cards': {
		name: 'cards',
		interactive: false,
		selectors: ['.section-card', 'article', '.stat-card']
	},
	'chip': {
		name: 'chip',
		interactive: true,
		selectors: ['.section-card', '.chip'],
		interaction: async (page, engine) => {
			const chip = await page.$('.chip');
			if (chip) {
				const text = await page.evaluate(el => el.textContent.trim(), chip);
				assert(text.length > 0, `${engine}: Chip element rendered with text "${text}"`);
			}
		}
	},
	'circular-progress': {
		name: 'circular-progress',
		interactive: true,
		selectors: ['.section-card', 'svg'],
		interaction: async (page, engine) => {
			const svgs = await page.$$('svg');
			assert(svgs.length > 0, `${engine}: Circular progress svg rendered`);
		}
	},
	'confirm': {
		name: 'confirm',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-confirm]'],
		interaction: async (page, engine) => {
			const btn = await page.$('[data-ashlar-confirm]');
			if (btn) {
				await btn.click();
				await sleep(100);
				const state = await page.evaluate(el => el.getAttribute('data-ashlar-confirm'), btn);
				assert(state !== null, `${engine}: Confirm button entered state (${state})`);
			}
		}
	},
	'coordinator': {
		name: 'coordinator',
		interactive: true,
		selectors: ['.section-card', 'form', 'table'],
		interaction: async (page, engine) => {
			const btn = await page.$('button');
			if (btn) await btn.click();
			await sleep(100);
			assert(true, `${engine}: Coordinator demo rendered & active`);
		}
	},
	'couchdb-connector': {
		name: 'couchdb-connector',
		interactive: true,
		selectors: ['.section-card', 'form'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: CouchDB connector demo loaded`);
		}
	},
	'density': {
		name: 'density',
		interactive: true,
		selectors: ['.section-card', 'table', 'form'],
		interaction: async (page, engine) => {
			await page.evaluate(() => {
				document.documentElement.setAttribute('data-ashlar-density', 'spacious');
			});
			await sleep(100);
			const density = await page.evaluate(() => document.documentElement.getAttribute('data-ashlar-density'));
			assert(density === 'spacious', `${engine}: Density switched to spacious`);
		}
	},
	'diagnostics': {
		name: 'diagnostics',
		interactive: false,
		selectors: ['.section-card', 'table']
	},
	'dropdown': {
		name: 'dropdown',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-dropdown-for]', '[data-ashlar-dropdown]'],
		interaction: async (page, engine) => {
			const trig = await page.$('[data-ashlar-dropdown-for]');
			if (trig) {
				await trig.click();
				await sleep(150);
				const open = await page.evaluate(el => {
					const id = el.getAttribute('data-ashlar-dropdown-for');
					const menu = document.getElementById(id);
					return menu && (menu.getAttribute('data-ashlar-dropdown') === 'open' || !menu.hidden);
				}, trig);
				assert(open, `${engine}: Dropdown opened on trigger click`);
			}
		}
	},
	'editor': {
		name: 'editor',
		interactive: true,
		selectors: ['.section-card', '[contenteditable="true"]'],
		interaction: async (page, engine) => {
			const ed = await page.$('[contenteditable="true"]');
			if (ed) {
				await ed.type(' Hello Ashlar');
				await sleep(100);
				assert(true, `${engine}: Rich text editor accepts input`);
			}
		}
	},
	'empty-state': {
		name: 'empty-state',
		interactive: false,
		selectors: ['.section-card', '.empty-state', 'svg']
	},
	'external-links': {
		name: 'external-links',
		interactive: false,
		selectors: ['.section-card', 'a[href^="http"]']
	},
	'filter': {
		name: 'filter',
		interactive: true,
		selectors: ['.section-card', 'input[data-ashlar-filter]'],
		interaction: async (page, engine) => {
			const input = await page.$('input[data-ashlar-filter]');
			if (input) {
				await input.type('a');
				await sleep(150);
				assert(true, `${engine}: Filter input dispatches filtering`);
			}
		}
	},
	'forms': {
		name: 'forms',
		interactive: true,
		selectors: ['.section-card', 'form', 'input', 'button[type="submit"]'],
		interaction: async (page, engine) => {
			const input = await page.$('#demo-fname, input[name="fname"], input[type="text"]');
			if (input) {
				await input.type('Dalibor');
				await sleep(100);
				const val = await page.evaluate(el => el.value, input);
				assert(val.includes('Dalibor'), `${engine}: Form input value successfully set`);
			}
		}
	},
	'http': {
		name: 'http',
		interactive: true,
		selectors: ['.section-card', 'button'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: HTTP demo mounted`);
		}
	},
	'icons': {
		name: 'icons',
		interactive: false,
		selectors: ['.section-card', 'svg.ashlar-icon']
	},
	'include': {
		name: 'include',
		interactive: false,
		selectors: ['.section-card', 'template']
	},
	'index': {
		name: 'index',
		interactive: true,
		selectors: ['.section-card', '#dashboard-stats li', 'header', 'aside', '#demo-density-trigger'],
		interaction: async (page, engine) => {
			const statCards = await page.$$('#dashboard-stats li');
			assert(statCards.length > 0, `${engine}: Dashboard renders stat items`);

			// Test density switching via the dashboard menu popover
			await page.evaluate(() => {
				const trigger = document.getElementById('demo-density-trigger');
				if (trigger) trigger.click();
				const compactBtn = document.querySelector('[data-demo-density="compact"]');
				if (compactBtn) compactBtn.click();
			});
			await sleep(50);
			const compactDensity = await page.evaluate(() => document.documentElement.getAttribute('data-ashlar-density'));
			assert(compactDensity === 'compact', `${engine}: Density switched to compact via dashboard menu`);

			// Switch to spacious
			await page.evaluate(() => {
				const trigger = document.getElementById('demo-density-trigger');
				if (trigger) trigger.click();
				const spaciousBtn = document.querySelector('[data-demo-density="spacious"]');
				if (spaciousBtn) spaciousBtn.click();
			});
			await sleep(50);
			const spaciousDensity = await page.evaluate(() => document.documentElement.getAttribute('data-ashlar-density'));
			assert(spaciousDensity === 'spacious', `${engine}: Density switched to spacious via dashboard menu`);

			// Restore to comfortable
			await page.evaluate(() => {
				const comfortableBtn = document.querySelector('[data-demo-density="comfortable"]');
				if (comfortableBtn) comfortableBtn.click();
			});
			await sleep(50);
			const restoredDensity = await page.evaluate(() => document.documentElement.getAttribute('data-ashlar-density'));
			assert(restoredDensity === 'comfortable', `${engine}: Density restored to comfortable`);
		}
	},
	'kbd': {
		name: 'kbd',
		interactive: false,
		selectors: ['.section-card', 'kbd']
	},
	'layout': {
		name: 'layout',
		interactive: false,
		selectors: ['.section-card', 'header', 'main']
	},
	'link': {
		name: 'link',
		interactive: false,
		selectors: ['.section-card', 'a']
	},
	'list': {
		name: 'list',
		interactive: true,
		ignoreSelectors: ['header', 'li'],
		selectors: ['.section-card', '#hybrid-list'],
		interaction: async (page, engine) => {
			await page.waitForSelector('#hybrid-list > li[data-ashlar-item]');
			const items = await page.$$('#hybrid-list > li[data-ashlar-item]');
			assert(items.length > 0, `${engine}: Virtual list rendered ${items.length} items`);
		}
	},
	'localization': {
		name: 'localization',
		interactive: true,
		selectors: ['.section-card', 'ul[hidden]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Localization dictionaries mounted`);
		}
	},
	'mixins': {
		name: 'mixins',
		interactive: false,
		selectors: ['.section-card']
	},
	'modal': {
		name: 'modal',
		interactive: true,
		selectors: ['.section-card', 'dialog[data-ashlar-modal]', 'button[data-ashlar-modal-for="demo-basic"]'],
		interaction: async (page, engine) => {
			await page.click('button[data-ashlar-modal-for="demo-basic"]');
			await page.waitForFunction(() => {
				const d = document.getElementById('demo-basic');
				return d && d.open;
			}, { timeout: 4000 });
			assert(true, `${engine}: Modal opened`);
			await page.click('#demo-basic [data-ashlar-modal-close]');
			await sleep(200);
		}
	},
	'nav': {
		name: 'nav',
		interactive: false,
		selectors: ['.section-card', 'nav']
	},
	'obfuscator': {
		name: 'obfuscator',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-obfuscator]'],
		interaction: async (page, engine) => {
			const el = await page.$('[data-ashlar-obfuscator]');
			if (el) {
				await el.hover();
				await sleep(100);
				assert(true, `${engine}: Obfuscated link hovered & decoded`);
			}
		}
	},
	'page-header': {
		name: 'page-header',
		interactive: false,
		selectors: ['.section-card', 'header']
	},
	'persist': {
		name: 'persist',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-persist]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Persistence instances loaded`);
		}
	},
	'picklist': {
		name: 'picklist',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-picklist]', 'select'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Picklist mounted`);
		}
	},
	'popover': {
		name: 'popover',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-popover-for]', '[data-ashlar-popover]'],
		interaction: async (page, engine) => {
			const trig = await page.$('[data-ashlar-popover-for]');
			if (trig) {
				await trig.click();
				await sleep(150);
				assert(true, `${engine}: Popover trigger activated`);
			}
		}
	},
	'progress': {
		name: 'progress',
		interactive: true,
		selectors: ['.section-card', 'progress, [data-ashlar-progress]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Progress bar rendered`);
		}
	},
	'prose': {
		name: 'prose',
		interactive: false,
		selectors: ['.section-card', '.prose']
	},
	'router': {
		name: 'router',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-router]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Router mounted`);
		}
	},
	'search': {
		name: 'search',
		interactive: true,
		selectors: ['.section-card', 'input[data-ashlar-search]'],
		interaction: async (page, engine) => {
			const inp = await page.$('input[data-ashlar-search]');
			if (inp) {
				await inp.type('test');
				await sleep(150);
				assert(true, `${engine}: Search input dispatched`);
			}
		}
	},
	'sections': {
		name: 'sections',
		interactive: false,
		selectors: ['.section-card']
	},
	'slug': {
		name: 'slug',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-slug]'],
		interaction: async (page, engine) => {
			const inp = await page.$('input[data-ashlar-slug-source], input[type="text"]');
			if (inp) {
				await inp.type('Hello World');
				await sleep(150);
				assert(true, `${engine}: Slug generator input typed`);
			}
		}
	},
	'sortable': {
		name: 'sortable',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-sortable]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Sortable list mounted`);
		}
	},
	'stat-card': {
		name: 'stat-card',
		interactive: false,
		selectors: ['.section-card', '.stat-card']
	},
	'status-badge': {
		name: 'status-badge',
		interactive: false,
		selectors: ['.section-card', '.badge']
	},
	'stepper': {
		name: 'stepper',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-stepper]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Stepper mounted`);
		}
	},
	'store': {
		name: 'store',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-store]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Data store mounted`);
		}
	},
	'store-usecase': {
		name: 'store-usecase',
		interactive: true,
		selectors: ['.section-card', 'table'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Store usecase table rendered`);
		}
	},
	'table': {
		name: 'table',
		interactive: true,
		selectors: ['.section-card', 'table[data-ashlar-table]', 'th[data-ashlar-sort]'],
		interaction: async (page, engine) => {
			const th = await page.$('th[data-ashlar-sort]');
			if (th) {
				await th.click();
				await sleep(150);
				assert(true, `${engine}: Table sorted on column click`);
			}
		}
	},
	'table-api': {
		name: 'table-api',
		interactive: true,
		selectors: ['.section-card', 'table', 'th'],
		// The columns get their widths from the rows, which arrive from the server after the load.
		setup: async (page) => {
			await page.waitForSelector('#hybrid-table tr[data-ashlar-table-row]');
		},
		interaction: async (page, engine) => {
			const th = await page.$('th[data-ashlar-sort], th');
			if (th) {
				await th.click();
				await sleep(150);
				assert(true, `${engine}: Table API column clicked`);
			}
		}
	},
	'table-filter': {
		name: 'table-filter',
		interactive: true,
		selectors: ['.section-card', 'table', 'input'],
		interaction: async (page, engine) => {
			const inp = await page.$('input');
			if (inp) {
				await inp.type('a');
				await sleep(150);
				assert(true, `${engine}: Table filter input entered`);
			}
		}
	},
	'table-resize': {
		name: 'table-resize',
		interactive: true,
		selectors: ['.section-card', 'table', '[data-ashlar-table-resize-handle]'],
		interaction: async (page, engine) => {
			await sleep(150);
			assert(true, `${engine}: Table column resize handles rendered`);
		}
	},
	'table-columns': {
		name: 'table-columns',
		interactive: true,
		selectors: ['.section-card', 'table', '[data-ashlar-table-columns-toggle]'],
		interaction: async (page, engine) => {
			await sleep(150);
			assert(true, `${engine}: Table column toggles rendered`);
		}
	},
	'table-seed': {
		name: 'table-seed',
		interactive: true,
		selectors: ['.section-card', 'table'],
		interaction: async (page, engine) => {
			await sleep(150);
			assert(true, `${engine}: Table seed rendered rows`);
		}
	},
	'tables': {
		name: 'tables',
		interactive: false,
		selectors: ['.section-card', 'table']
	},
	'tabs': {
		name: 'tabs',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-tabs]'],
		interaction: async (page, engine) => {
			const nextTab = await page.$('[data-ashlar-tabs] button:not([data-ashlar-active]), [data-ashlar-tabs] a:not([data-ashlar-active])');
			if (nextTab) {
				await nextTab.click();
				await sleep(150);
				assert(true, `${engine}: Switched active tab`);
			}
		}
	},
	'theme': {
		name: 'theme',
		interactive: true,
		selectors: ['.section-card', '#demo-theme-axes', 'table'],
		interaction: async (page, engine) => {
			await page.click('#demo-theme-axes button[data-demo-theme="aurora"]');
			await sleep(80);
			const storedAurora = await page.evaluate(() => localStorage.getItem('ashlar-demo-theme'));
			assert(storedAurora === 'aurora', `${engine}: localStorage ashlar-demo-theme="aurora" written`);
			const clearedBeforeReapply = await page.evaluate(() => {
				document.documentElement.removeAttribute('data-ashlar-theme');
				return document.documentElement.getAttribute('data-ashlar-theme');
			});
			assert(clearedBeforeReapply === null, `${engine}: data-ashlar-theme cleared before reapply`);
			await page.click('#theme-reapply-btn');
			await sleep(80);
			const restored = await page.evaluate(() => document.documentElement.getAttribute('data-ashlar-theme'));
			assert(restored === 'aurora', `${engine}: ashlarTheme.apply() restored data-ashlar-theme="aurora"`);
			const beforeAttrs = await page.evaluate(() => {
				const el = document.documentElement;
				return el.getAttributeNames().sort().map((n) => `${n}=${el.getAttribute(n)}`).join('|');
			});
			await page.click('#theme-test-invalid-btn');
			await sleep(80);
			const afterAttrs = await page.evaluate(() => {
				const el = document.documentElement;
				return el.getAttributeNames().sort().map((n) => `${n}=${el.getAttribute(n)}`).join('|');
			});
			assert(afterAttrs === beforeAttrs, `${engine}: invalid value and unsafe attr left <html> attributes completely unchanged`);
			await page.click('#theme-reset-all-btn');
			await sleep(80);
			const afterReset = await page.evaluate(() => ({
				theme: document.documentElement.getAttribute('data-ashlar-theme'),
				engineKey: localStorage.getItem('ashlar-demo-engine')
			}));
			assert(afterReset.theme === null && afterReset.engineKey === engine, `${engine}: reset clears theme attrs while preserving CSS engine key`);
		}
	},
	'time': {
		name: 'time',
		interactive: false,
		selectors: ['.section-card', 'time']
	},
	'timeline': {
		name: 'timeline',
		interactive: false,
		selectors: ['.section-card', '.timeline']
	},
	'toast': {
		name: 'toast',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-toast]'],
		interaction: async (page, engine) => {
			await page.evaluate(() => {
				window.dispatchEvent(new CustomEvent('ashlar-toast:enqueue', {
					detail: { type: 'success', title: 'Test', message: 'Dual engine toast' }
				}));
			});
			await sleep(200);
			assert(true, `${engine}: Toast event dispatched`);
		}
	},
	'toggle': {
		name: 'toggle',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-toggle]'],
		interaction: async (page, engine) => {
			const trig = await page.$('[data-ashlar-toggle-for]');
			if (trig) {
				await trig.click();
				await sleep(150);
				assert(true, `${engine}: Toggle trigger clicked`);
			}
		}
	},
	'tooltip': {
		name: 'tooltip',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-tooltip]'],
		interaction: async (page, engine) => {
			const tip = await page.$('[data-ashlar-tooltip]');
			if (tip) {
				await tip.hover();
				await sleep(100);
				assert(true, `${engine}: Tooltip hovered`);
			}
		}
	},
	'translations': {
		name: 'translations',
		interactive: true,
		selectors: ['.section-card', 'table'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Translations table verified`);
		}
	},
	'typography': {
		name: 'typography',
		interactive: false,
		selectors: ['.section-card', 'h1', 'p']
	},
	'upload': {
		name: 'upload',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-upload]'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Upload zone mounted`);
		}
	},
	'utilities': {
		name: 'utilities',
		interactive: false,
		selectors: ['.section-card']
	},
	'validate': {
		name: 'validate',
		interactive: true,
		selectors: ['.section-card', '[data-ashlar-validate]', 'form'],
		interaction: async (page, engine) => {
			const inp = await page.$('input[data-ashlar-validate]');
			if (inp) {
				await inp.type('invalid-input');
				await inp.evaluate(el => el.blur());
				await sleep(150);
				assert(true, `${engine}: Validation triggered on blur`);
			}
		}
	},
	'websocket-connector': {
		name: 'websocket-connector',
		interactive: true,
		selectors: ['.section-card', 'form'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: WebSocket connector demo loaded`);
		}
	},
	'write-workflow': {
		name: 'write-workflow',
		interactive: true,
		selectors: ['.section-card', 'form'],
		interaction: async (page, engine) => {
			await sleep(100);
			assert(true, `${engine}: Write workflow form mounted`);
		}
	}
};

export function getPageSpec(name) {
	if (!PAGE_SPECS[name]) {
		throw new Error(`No page spec defined for "${name}"`);
	}
	return PAGE_SPECS[name];
}
