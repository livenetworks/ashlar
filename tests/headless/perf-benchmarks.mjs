import { run, BASE_URL } from './_harness.mjs';

run('Performance Benchmarks (Baseline Evaluation)', async ({ page }) => {
	console.log('\n========================================');
	console.log('   STARTING PERFORMANCE BENCHMARKS');
	console.log('========================================\n');

	await page.goto(BASE_URL + 'search.html', { waitUntil: 'load' });

	const results = await page.evaluate(async () => {
		const suiteResults = {};

		const waitFrames = (n = 2) => new Promise(resolve => {
			let count = 0;
			function step() {
				if (++count >= n) resolve();
				else requestAnimationFrame(step);
			}
			requestAnimationFrame(step);
		});

		// ═════════════════════════════════════════════════════════
		// GROUP 1: DOM WRITE GUARDS
		// ═════════════════════════════════════════════════════════

		// 1.1: ashlar-search (500 items, 5 search queries)
		{
			const container = document.createElement('div');
			container.innerHTML = `
				<input id="bench-search-input" data-ashlar-search-for="bench-search-target" />
				<div id="bench-search-target" data-ashlar-search></div>
			`;
			document.body.appendChild(container);

			const target = document.getElementById('bench-search-target');
			const input = document.getElementById('bench-search-input');

			for (let i = 0; i < 500; i++) {
				const item = document.createElement('div');
				item.className = 'search-item';
				item.textContent = `User ${i} item with role ${i % 3 === 0 ? 'admin' : (i % 2 === 0 ? 'editor' : 'viewer')} department ${i % 5}`;
				target.appendChild(item);
			}

			window.Ashlar.ashlarSearch && window.Ashlar.ashlarSearch(target);
			window.Ashlar.ashlarSearchControl && window.Ashlar.ashlarSearchControl(input);

			let mutationCount = 0;
			const observer = new MutationObserver(records => {
				for (const r of records) {
					if (r.attributeName === 'data-ashlar-search-hide') mutationCount++;
				}
			});
			observer.observe(target, { attributes: true, subtree: true, attributeFilter: ['data-ashlar-search-hide'] });

			const queries = ['admin', 'editor', 'user 1', 'viewer', ''];
			const start = performance.now();

			for (const q of queries) {
				input.value = q;
				input.dispatchEvent(new Event('input', { bubbles: true }));
				await waitFrames(1);
				mutationCount += observer.takeRecords().length;
			}

			const duration = performance.now() - start;
			observer.disconnect();
			target.ashlarSearch && target.ashlarSearch.destroy && target.ashlarSearch.destroy();
			input.ashlarSearchControl && input.ashlarSearchControl.destroy && input.ashlarSearchControl.destroy();
			container.remove();

			suiteResults.search = {
				name: 'ashlar-search (500 items, 5 queries)',
				mutations: mutationCount,
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// 1.2: ashlar-filter (500 table rows, 4 filter changes)
		{
			const container = document.createElement('div');
			container.innerHTML = `
				<div id="bench-filter" data-ashlar-filter="bench-filter-table">
					<input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="active" id="f-active">
					<input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="pending" id="f-pending">
				</div>
				<table id="bench-filter-table">
					<thead>
						<tr>
							<th data-ashlar-filter-key="status">Status</th>
							<th>Role</th>
						</tr>
					</thead>
					<tbody></tbody>
				</table>
			`;
			document.body.appendChild(container);

			const tbody = container.querySelector('tbody');
			for (let i = 0; i < 500; i++) {
				const tr = document.createElement('tr');
				const st = i % 2 === 0 ? 'active' : (i % 3 === 0 ? 'pending' : 'archived');
				tr.setAttribute('data-status', st);
				tr.innerHTML = `<td>${st}</td><td>User ${i}</td>`;
				tbody.appendChild(tr);
			}

			const filterEl = document.getElementById('bench-filter');
			window.Ashlar.ashlarFilter && window.Ashlar.ashlarFilter(filterEl);

			let mutationCount = 0;
			const observer = new MutationObserver(records => {
				for (const r of records) {
					if (r.attributeName === 'data-ashlar-filter-hide') mutationCount++;
				}
			});
			observer.observe(tbody, { attributes: true, subtree: true, attributeFilter: ['data-ashlar-filter-hide'] });

			const start = performance.now();
			const cbActive = document.getElementById('f-active');
			const cbPending = document.getElementById('f-pending');

			cbActive.checked = true;
			cbActive.dispatchEvent(new Event('change', { bubbles: true }));
			await waitFrames(1);
			mutationCount += observer.takeRecords().length;

			cbPending.checked = true;
			cbPending.dispatchEvent(new Event('change', { bubbles: true }));
			await waitFrames(1);
			mutationCount += observer.takeRecords().length;

			cbActive.checked = false;
			cbActive.dispatchEvent(new Event('change', { bubbles: true }));
			await waitFrames(1);
			mutationCount += observer.takeRecords().length;

			cbPending.checked = false;
			cbPending.dispatchEvent(new Event('change', { bubbles: true }));
			await waitFrames(1);
			mutationCount += observer.takeRecords().length;

			const duration = performance.now() - start;
			observer.disconnect();
			filterEl.ashlarFilter && filterEl.ashlarFilter.destroy && filterEl.ashlarFilter.destroy();
			container.remove();

			suiteResults.filter = {
				name: 'ashlar-filter (500 rows, 4 filter changes)',
				mutations: mutationCount,
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// 1.3: ashlar-validate (Typing 30 keystrokes into touched field)
		{
			const container = document.createElement('div');
			container.innerHTML = `
				<form id="bench-val-form">
					<div class="form-element">
						<input id="bench-val-input" data-ashlar-validate required minlength="5" value="initial" />
						<div data-ashlar-errors><span data-ashlar-error="valueMissing" class="hidden">Required</span><span data-ashlar-error="tooShort" class="hidden">Too short</span></div>
					</div>
				</form>
			`;
			document.body.appendChild(container);

			const input = document.getElementById('bench-val-input');
			window.Ashlar.ashlarValidate && window.Ashlar.ashlarValidate(input);

			let attrMutations = 0;
			let customEvents = 0;
			const observer = new MutationObserver(records => {
				for (const r of records) {
					if (r.attributeName === 'aria-invalid') attrMutations++;
				}
			});
			observer.observe(input, { attributes: true, attributeFilter: ['aria-invalid'] });

			input.addEventListener('ashlar-validate:valid', () => customEvents++);
			input.addEventListener('ashlar-validate:invalid', () => customEvents++);

			const text = 'testing_validation_perf_speed';
			const start = performance.now();

			for (let i = 0; i < text.length; i++) {
				input.value += text[i];
				input.dispatchEvent(new Event('input', { bubbles: true }));
				attrMutations += observer.takeRecords().length;
			}

			const duration = performance.now() - start;
			observer.disconnect();
			input.ashlarValidate && input.ashlarValidate.destroy && input.ashlarValidate.destroy();
			container.remove();

			suiteResults.validate = {
				name: 'ashlar-validate (30 keystrokes typing)',
				ariaInvalidMutations: attrMutations,
				dispatchedEvents: customEvents,
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// 1.4: ashlar-tabs (10 tabs/panels, 10 tab switches)
		{
			const container = document.createElement('div');
			let tabsHtml = '<section id="bench-tabs" data-ashlar-tabs><nav>';
			let panelsHtml = '';
			for (let i = 0; i < 10; i++) {
				tabsHtml += `<button type="button" data-ashlar-tab="t${i}">Tab ${i}</button>`;
				panelsHtml += `<div data-ashlar-panel="t${i}">Panel ${i}</div>`;
			}
			tabsHtml += '</nav>' + panelsHtml + '</section>';
			container.innerHTML = tabsHtml;
			document.body.appendChild(container);

			const tabsEl = document.getElementById('bench-tabs');
			window.Ashlar.ashlarTabs && window.Ashlar.ashlarTabs(tabsEl);

			let tabMutations = 0;
			const observer = new MutationObserver(records => {
				for (const r of records) {
					if (['aria-selected', 'data-ashlar-active', 'aria-hidden', 'hidden'].includes(r.attributeName)) {
						tabMutations++;
					}
				}
			});
			observer.observe(tabsEl, { attributes: true, subtree: true, attributeFilter: ['aria-selected', 'data-ashlar-active', 'aria-hidden', 'hidden'] });

			const start = performance.now();
			const buttons = tabsEl.querySelectorAll('button[data-ashlar-tab]');
			for (let i = 0; i < buttons.length; i++) {
				buttons[i].click();
				tabMutations += observer.takeRecords().length;
			}

			const duration = performance.now() - start;
			observer.disconnect();
			tabsEl.ashlarTabs && tabsEl.ashlarTabs.destroy && tabsEl.ashlarTabs.destroy();
			container.remove();

			suiteResults.tabs = {
				name: 'ashlar-tabs (10 tabs, 10 switches)',
				tabMutations: tabMutations,
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// ═════════════════════════════════════════════════════════
		// GROUP 2: HIGH-FREQUENCY / RAF BATCHING
		// ═════════════════════════════════════════════════════════

		// 2.1: ashlar-autoresize (50 rapid keystrokes into textarea)
		{
			const container = document.createElement('div');
			container.innerHTML = `<textarea id="bench-textarea" data-ashlar-autoresize rows="2" style="overflow:hidden;"></textarea>`;
			document.body.appendChild(container);

			const ta = document.getElementById('bench-textarea');
			window.Ashlar.ashlarAutoresize && window.Ashlar.ashlarAutoresize(ta);

			const start = performance.now();
			for (let i = 0; i < 50; i++) {
				ta.value += `Line ${i} of text in autoresize test\n`;
				ta.dispatchEvent(new Event('input', { bubbles: true }));
			}
			await waitFrames(2);
			const duration = performance.now() - start;

			ta.ashlarAutoresize && ta.ashlarAutoresize.destroy && ta.ashlarAutoresize.destroy();
			container.remove();

			suiteResults.autoresize = {
				name: 'ashlar-autoresize (50 keystrokes)',
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// 2.2: ashlar-dropdown (50 scroll events while open)
		{
			const container = document.createElement('div');
			container.innerHTML = `
				<div id="bench-dropdown" data-ashlar-dropdown style="position:relative; margin: 100px 0;">
					<button id="bench-drop-btn" data-ashlar-dropdown-trigger>Menu</button>
					<div data-ashlar-dropdown-menu class="hidden" style="position:absolute;">
						<a href="#1">Item 1</a>
						<a href="#2">Item 2</a>
					</div>
				</div>
			`;
			document.body.appendChild(container);

			const dropEl = document.getElementById('bench-dropdown');
			window.Ashlar.ashlarDropdown && window.Ashlar.ashlarDropdown(dropEl);

			const btn = document.getElementById('bench-drop-btn');
			btn.click(); // Open dropdown

			let placementWrites = 0;
			const observer = new MutationObserver(records => {
				for (const r of records) {
					if (r.attributeName === 'data-ashlar-dropdown-placement') placementWrites++;
				}
			});
			observer.observe(dropEl, { attributes: true, subtree: true, attributeFilter: ['data-ashlar-dropdown-placement'] });

			const start = performance.now();
			for (let i = 0; i < 50; i++) {
				window.dispatchEvent(new Event('scroll'));
				placementWrites += observer.takeRecords().length;
			}
			await waitFrames(2);
			const duration = performance.now() - start;

			observer.disconnect();
			dropEl.ashlarDropdown && dropEl.ashlarDropdown.destroy && dropEl.ashlarDropdown.destroy();
			container.remove();

			suiteResults.dropdown = {
				name: 'ashlar-dropdown (50 scroll ticks while open)',
				placementAttrWrites: placementWrites,
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// 2.3: ashlar-popover (50 scroll events while open)
		{
			const container = document.createElement('div');
			container.innerHTML = `
				<button id="bench-pop-btn" data-ashlar-popover-trigger="bench-pop">Popover</button>
				<div id="bench-pop" popover data-ashlar-popover style="position:fixed;">
					Popover Content
				</div>
			`;
			document.body.appendChild(container);

			const popEl = document.getElementById('bench-pop');
			const btn = document.getElementById('bench-pop-btn');
			window.Ashlar.ashlarPopover && window.Ashlar.ashlarPopover(popEl);

			btn.click(); // Open popover

			let placementWrites = 0;
			const observer = new MutationObserver(records => {
				for (const r of records) {
					if (r.attributeName === 'data-ashlar-popover-placement') placementWrites++;
				}
			});
			observer.observe(popEl, { attributes: true, subtree: true, attributeFilter: ['data-ashlar-popover-placement'] });

			const start = performance.now();
			for (let i = 0; i < 50; i++) {
				window.dispatchEvent(new Event('scroll'));
				placementWrites += observer.takeRecords().length;
			}
			await waitFrames(2);
			const duration = performance.now() - start;

			observer.disconnect();
			popEl.ashlarPopover && popEl.ashlarPopover.close && popEl.ashlarPopover.close();
			popEl.ashlarPopover && popEl.ashlarPopover.destroy && popEl.ashlarPopover.destroy();
			container.remove();

			suiteResults.popover = {
				name: 'ashlar-popover (50 scroll ticks while open)',
				placementAttrWrites: placementWrites,
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// 2.4: ashlar-sortable (50 pointermove events while dragging)
		{
			const container = document.createElement('ul');
			container.setAttribute('data-ashlar-sortable', '');
			for (let i = 0; i < 20; i++) {
				const li = document.createElement('li');
				li.textContent = `Sortable Item ${i}`;
				container.appendChild(li);
			}
			document.body.appendChild(container);
			window.Ashlar.ashlarSortable && window.Ashlar.ashlarSortable(container);

			const first = container.children[0];
			first.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 10, pointerId: 1 }));

			let classMutations = 0;
			const observer = new MutationObserver(records => {
				for (const r of records) {
					if (r.attributeName === 'class') classMutations++;
				}
			});
			observer.observe(container, { attributes: true, subtree: true, attributeFilter: ['class'] });

			const start = performance.now();
			for (let i = 0; i < 50; i++) {
				first.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 10, clientY: 15 + i * 2, pointerId: 1 }));
				classMutations += observer.takeRecords().length;
			}
			await waitFrames(2);
			const duration = performance.now() - start;

			first.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 10, clientY: 115, pointerId: 1 }));
			observer.disconnect();
			container.ashlarSortable && container.ashlarSortable.destroy && container.ashlarSortable.destroy();
			container.remove();

			suiteResults.sortable = {
				name: 'ashlar-sortable (50 pointermoves over 20 items)',
				classMutations: classMutations,
				timeMs: Math.round(duration * 100) / 100
			};
		}

		// ═════════════════════════════════════════════════════════
		// GROUP 3: GLOBAL LISTENER POOLING
		// ═════════════════════════════════════════════════════════

		// 3.1: ashlar-date / ashlar-number / ashlar-time (300 micro-instances mounting)
		{
			const container = document.createElement('div');
			let html = '';
			for (let i = 0; i < 100; i++) {
				html += `<time data-ashlar-date="short" datetime="2026-10-12">2026-10-12</time>`;
				html += `<strong data-ashlar-number="currency" data-ashlar-currency="EUR">1250</strong>`;
				html += `<time data-ashlar-time="relative" datetime="2026-10-12T10:00:00Z"></time>`;
			}
			container.innerHTML = html;

			const start = performance.now();
			document.body.appendChild(container);
			await waitFrames(1);

			const testStart = performance.now();
			document.dispatchEvent(new CustomEvent('ashlar-core:locale-change'));
			const dispatchDuration = performance.now() - testStart;

			const totalDuration = performance.now() - start;
			container.remove();

			suiteResults.microInstances = {
				name: 'ashlar-date/ashlar-number/ashlar-time (300 micro-components)',
				localeDispatchMs: Math.round(dispatchDuration * 100) / 100,
				totalMountMs: Math.round(totalDuration * 100) / 100
			};
		}

		// ═════════════════════════════════════════════════════════
		// GROUP 4: LIFECYCLE SUBTREE WATCHERS
		// ═════════════════════════════════════════════════════════

		// 4.1: 500 childList mutations on document
		{
			const container = document.createElement('div');
			document.body.appendChild(container);

			const start = performance.now();
			for (let i = 0; i < 500; i++) {
				const span = document.createElement('span');
				span.textContent = `Node ${i}`;
				container.appendChild(span);
			}
			await waitFrames(1);
			container.innerHTML = '';
			await waitFrames(1);
			const duration = performance.now() - start;

			container.remove();

			suiteResults.lifecycle = {
				name: 'ashlar-core lifecycle (500 childList DOM additions)',
				timeMs: Math.round(duration * 100) / 100
			};
		}

		return suiteResults;
	});

	// ═════════════════════════════════════════════════════════
	// GROUP 5: SHARED ATTRIBUTE OBSERVER (HOST-APP CHURN VS CONTROL)
	// ═════════════════════════════════════════════════════════
	await page.evaluate(async () => {
		document.body.removeAttribute('data-ashlar-debug');
		if (window.Ashlar) window.Ashlar.debug = false;

		const root = document.createElement('div');
		root.id = 'bench-attr-churn-root';
		const frag = document.createDocumentFragment();
		for (let i = 0; i < 2000; i++) {
			const el = document.createElement('div');
			el.className = 'churn-node';
			el.setAttribute('aria-expanded', 'false');
			el.textContent = 'Item ' + i;
			frag.appendChild(el);
		}
		root.appendChild(frag);
		document.body.appendChild(root);

		let controlHits = 0;
		const disposeBenchAttr = window.Ashlar && window.Ashlar.observeAttributes
			? window.Ashlar.observeAttributes(['data-ashlar-bench'], () => { controlHits++; })
			: null;

		window.__benchAttrChurn = {
			root,
			targets: Array.from(root.children).slice(0, 1000),
			disposeBenchAttr,
			getControlHits: () => controlHits,
			resetControlHits: () => { controlHits = 0; }
		};

		await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
	});

	async function runAttrPass(mode, kind) {
		await page.evaluate(m => {
			if (window.Ashlar && window.Ashlar._setAttrFilter) {
				window.Ashlar._setAttrFilter(m === 'filtered');
			}
			window.__benchAttrChurn.resetControlHits();
		}, mode);

		const before = await page.metrics();
		const inPage = await page.evaluate(async k => {
			const targets = window.__benchAttrChurn.targets;
			const longTasks = [];
			let obs = null;
			if (typeof PerformanceObserver !== 'undefined') {
				try {
					obs = new PerformanceObserver(list => {
						for (const entry of list.getEntries()) {
							longTasks.push(Math.round(entry.duration * 100) / 100);
						}
					});
					obs.observe({ type: 'longtask', buffered: false });
				} catch {}
			}

			let scriptMs = 0;
			const nextFrame = () => new Promise(r => requestAnimationFrame(r));
			for (let f = 0; f < 50; f++) {
				await nextFrame();
				const t0 = performance.now();
				if (k === 'churn') {
					const expanded = f % 2 === 0 ? 'true' : 'false';
					const opacity = f % 2 === 0 ? '0.9' : '1';
					for (let i = 0; i < targets.length; i++) {
						const el = targets[i];
						el.classList.toggle('is-active');
						el.style.opacity = opacity;
						el.setAttribute('aria-expanded', expanded);
					}
				} else {
					const val = f % 2 === 0 ? 'on' : 'off';
					for (let i = 0; i < targets.length; i++) {
						targets[i].setAttribute('data-ashlar-bench', val);
					}
				}
				// Wait one microtask turn so MutationObserver delivers records inside the measured slice
				await Promise.resolve();
				scriptMs += performance.now() - t0;
			}
			// Let any final observer/longtask settle
			await new Promise(r => setTimeout(r, 50));
			if (obs) obs.disconnect();
			return {
				inPageScriptMs: Math.round(scriptMs * 100) / 100,
				longTaskCount: longTasks.length,
				longTaskMaxMs: longTasks.length ? Math.max(...longTasks) : 0,
				controlHits: window.__benchAttrChurn.getControlHits()
			};
		}, kind);
		const after = await page.metrics();

		return {
			mode,
			kind,
			cdpScriptMs: Math.round((after.ScriptDuration - before.ScriptDuration) * 1000 * 100) / 100,
			cdpTaskMs: Math.round((after.TaskDuration - before.TaskDuration) * 1000 * 100) / 100,
			...inPage
		};
	}

	const hasFilterSwitch = await page.evaluate(() => !!(window.Ashlar && window.Ashlar._setAttrFilter));
	if (hasFilterSwitch) {
		// Warm up once, then run both orders to control for JIT/GC drift
		await runAttrPass('unfiltered', 'churn');
		const unfilteredChurn1 = await runAttrPass('unfiltered', 'churn');
		const filteredChurn1 = await runAttrPass('filtered', 'churn');
		const filteredChurn2 = await runAttrPass('filtered', 'churn');
		const unfilteredChurn2 = await runAttrPass('unfiltered', 'churn');

		const unfilteredControl = await runAttrPass('unfiltered', 'control');
		const filteredControl = await runAttrPass('filtered', 'control');

		const avg = (a, b, key) => Math.round(((a[key] + b[key]) / 2) * 100) / 100;
		const ufScript = avg(unfilteredChurn1, unfilteredChurn2, 'cdpScriptMs');
		const fScript = avg(filteredChurn1, filteredChurn2, 'cdpScriptMs');
		const savingsPct = ufScript > 0 ? Math.round(((ufScript - fScript) / ufScript) * 1000) / 10 : 0;

		results.attrObserver = {
			name: 'shared attribute observer: 2000 elements, 1000 mutated x 50 frames',
			unfilteredChurn: [unfilteredChurn1, unfilteredChurn2],
			filteredChurn: [filteredChurn1, filteredChurn2],
			avgUnfilteredChurnCdpScriptMs: ufScript,
			avgFilteredChurnCdpScriptMs: fScript,
			churnScriptSavingsPercent: savingsPct,
			unfilteredControl,
			filteredControl
		};
	} else {
		results.attrObserver = {
			name: 'shared attribute observer: 2000 elements, 1000 mutated x 50 frames',
			churn: await runAttrPass('filtered', 'churn'),
			control: await runAttrPass('filtered', 'control')
		};
	}

	await page.evaluate(() => {
		if (window.__benchAttrChurn) {
			if (window.__benchAttrChurn.disposeBenchAttr) window.__benchAttrChurn.disposeBenchAttr();
			window.__benchAttrChurn.root.remove();
			delete window.__benchAttrChurn;
		}
	});

	console.log('\nBENCHMARK RESULTS (BASELINE):');
	console.log(JSON.stringify(results, null, 2));
});
