import { run, assert, BASE_URL, sleep } from './_harness.mjs';

const PAGE_URL = BASE_URL + 'validate.html';

run('Phase 1 — detached-DOM teardown & form delegation', async ({ page }) => {
	const failures = [];

	function section(title) {
		console.log(`\n--- ${title} ---`);
	}

	async function attempt(title, fn) {
		section(title);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
		}
	}

	// Install EventTarget add/remove spy before any Ashlar script boots.
	await page.evaluateOnNewDocument(() => {
		const origAdd = EventTarget.prototype.addEventListener;
		const origRemove = EventTarget.prototype.removeEventListener;
		const registry = new WeakMap();

		function normCapture(options) {
			return typeof options === 'boolean' ? options : Boolean(options && options.capture);
		}
		function ensureMap(target) {
			let map = registry.get(target);
			if (!map) {
				map = new Map();
				registry.set(target, map);
			}
			return map;
		}

		window.__spyPaused = false;
		EventTarget.prototype.addEventListener = function (type, listener, options) {
			if (!window.__spyPaused && listener) {
				const key = `${type}|${normCapture(options) ? '1' : '0'}`;
				const map = ensureMap(this);
				let set = map.get(key);
				if (!set) {
					set = new Set();
					map.set(key, set);
				}
				set.add(listener);
			}
			return origAdd.call(this, type, listener, options);
		};
		EventTarget.prototype.removeEventListener = function (type, listener, options) {
			if (!window.__spyPaused && listener) {
				const key = `${type}|${normCapture(options) ? '1' : '0'}`;
				const map = registry.get(this);
				const set = map && map.get(key);
				if (set) {
					set.delete(listener);
					if (set.size === 0) map.delete(key);
				}
			}
			return origRemove.call(this, type, listener, options);
		};

		window.__getListeners = function (target) {
			const map = registry.get(target);
			if (!map) {
				return { submitCapture: 0, submitBubble: 0, reset: 0, requestValidate: 0, total: 0, keys: {} };
			}
			const keys = {};
			let total = 0;
			for (const [k, set] of map.entries()) {
				keys[k] = set.size;
				total += set.size;
			}
			return {
				submitCapture: keys['submit|1'] || 0,
				submitBubble: keys['submit|0'] || 0,
				reset: (keys['reset|0'] || 0) + (keys['reset|1'] || 0),
				requestValidate: (keys['ashlar-validate:request-validate|0'] || 0) + (keys['ashlar-validate:request-validate|1'] || 0),
				total,
				keys
			};
		};
	});

	async function loadFresh() {
		await page.goto(PAGE_URL, { waitUntil: 'load' });
		await page.waitForFunction(() => window.Ashlar && window.Ashlar.ashlarValidate && window.Ashlar.ashlarNumber && window.Ashlar.ashlarDate && window.Ashlar.ashlarEditor && window.Ashlar.ashlarSlug, { timeout: 10000 });
		await page.evaluate(() => {
			window.__submits = [];
			window.__spyPaused = true;
			document.addEventListener('submit', (e) => {
				window.__submits.push({ id: e.target && e.target.id, prevented: e.defaultPrevented });
				e.preventDefault();
			});
			window.__spyPaused = false;
			window.__testHost = document.createElement('div');
			window.__testHost.id = 'phase1-test-host';
			document.body.appendChild(window.__testHost);
		});
	}

	async function flushTicks(ms = 30) {
		await page.evaluate((delay) => new Promise((resolve) => {
			queueMicrotask(() => setTimeout(resolve, delay));
		}), ms);
	}

	// 1. Remove required validated control
	await attempt('1. Remove required validated control', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.id = 'p1-s1';
			form.innerHTML = `
				<input id="p1-s1-a" name="a" required value="ok" data-ashlar-validate>
				<input id="p1-s1-b" name="b" required value="" data-ashlar-validate>
			`;
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const b = document.getElementById('p1-s1-b');
			b.remove();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			window.__submits.length = 0;
			form.requestSubmit();
			return {
				submits: window.__submits.slice(),
				listeners: window.__getListeners(form),
				bInstance: b.ashlarValidate
			};
		});
		assert(res.bInstance === undefined, 'removed input instance destroyed');
		assert(res.submits.length === 1 && res.submits[0].prevented === false, 'submit succeeds after removing empty required input');
		assert(res.listeners.total === 0, `zero per-form listeners (document delegation; got ${res.listeners.total})`);
	});

	// 2. Remove repeater row with validated controls
	await attempt('2. Remove repeater row with validated controls', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.id = 'p1-s2';
			form.innerHTML = `
				<div data-ashlar-repeater="p1-items" data-ashlar-repeater-min="1">
					<ul data-ashlar-repeater-list></ul>
					<button type="button" data-ashlar-repeater-add>Add</button>
					<template data-ashlar-template="p1-items">
						<li data-ashlar-repeater-item>
							<input type="text" name="items[{index}]" required data-ashlar-validate>
							<button type="button" data-ashlar-repeater-remove>Remove</button>
						</li>
					</template>
				</div>
			`;
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));
			const addBtn = form.querySelector('[data-ashlar-repeater-add]');
			addBtn.click();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));
			const rows = form.querySelectorAll('[data-ashlar-repeater-item]');
			const firstInput = rows[0].querySelector('input');
			firstInput.value = 'Row 1';
			firstInput.dispatchEvent(new Event('input', { bubbles: true }));
			rows[1].querySelector('[data-ashlar-repeater-remove]').click();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));
			window.__submits.length = 0;
			form.requestSubmit();
			return {
				rowCount: form.querySelectorAll('[data-ashlar-repeater-item]').length,
				submits: window.__submits.slice()
			};
		});
		assert(res.rowCount === 1, 'repeater has 1 remaining row');
		assert(res.submits.length === 1 && res.submits[0].prevented === false, 'submit succeeds after removing empty repeater row');
	});

	// 3. Remove subtree with multiple controls
	await attempt('3. Remove subtree with validate + number + date + editor + slug', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.id = 'p1-s3';
			const wrap = document.createElement('div');
			wrap.innerHTML = `
				<input id="s3-v1" name="title" required data-ashlar-validate>
				<input id="s3-v2" name="subtitle" required data-ashlar-validate>
				<input id="s3-slug" name="slug" data-ashlar-slug-from="title">
				<input id="s3-num" type="number" name="amount" value="1500" data-ashlar-number>
				<input id="s3-date" type="date" name="due" value="2026-06-15" data-ashlar-date>
				<div id="s3-ed" data-ashlar-editor><textarea name="body"><p>Hi</p></textarea></div>
			`;
			form.appendChild(wrap);
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));
			const v1 = document.getElementById('s3-v1');
			const v2 = document.getElementById('s3-v2');
			const slug = document.getElementById('s3-slug');
			const num = document.getElementById('s3-num');
			const date = document.getElementById('s3-date');
			const ed = document.getElementById('s3-ed');
			const mounted = {
				v1: Boolean(v1.ashlarValidate),
				v2: Boolean(v2.ashlarValidate),
				slug: Boolean(slug.ashlarSlug),
				num: Boolean(num.ashlarNumber),
				date: Boolean(date.ashlarDate),
				ed: Boolean(ed.ashlarEditor)
			};
			wrap.remove();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));
			return {
				mounted,
				after: {
					v1: v1.ashlarValidate,
					v2: v2.ashlarValidate,
					slug: slug.ashlarSlug,
					num: num.ashlarNumber,
					date: date.ashlarDate,
					ed: ed.ashlarEditor
				},
				listeners: window.__getListeners(form),
				novalidate: form.hasAttribute('novalidate')
			};
		});
		assert(Object.values(res.mounted).every(Boolean), 'all 5 component types mounted');
		assert(Object.values(res.after).every((v) => v === undefined), 'all component instances destroyed on subtree removal');
		assert(res.listeners.total === 0, `zero active form listeners remain (got ${res.listeners.total}: ${JSON.stringify(res.listeners.keys)})`);
		assert(res.novalidate === false, 'injected novalidate removed when subtree removed');
	});

	// 4. Immediate synchronous submit before MutationObserver microtask
	await attempt('4. Immediate submit before MutationObserver microtask cleanup', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.id = 'p1-s4';
			form.innerHTML = `
				<input id="s4-a" name="a" required value="ok" data-ashlar-validate>
				<input id="s4-b" name="b" required value="" data-ashlar-validate>
			`;
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const b = document.getElementById('s4-b');
			let bInvalidEvents = 0;
			b.addEventListener('ashlar-validate:invalid', () => { bInvalidEvents++; });
			window.__submits.length = 0;
			// Same tick: no await, no microtask yield.
			b.remove();
			form.requestSubmit();
			return {
				submits: window.__submits.slice(),
				bInvalidEvents,
				activeId: document.activeElement && document.activeElement.id
			};
		});
		assert(res.submits.length === 1 && res.submits[0].prevented === false, 'synchronous submit succeeds immediately after remove()');
		assert(res.bInvalidEvents === 0, 'detached input is not validated synchronously');
		assert(res.activeId !== 's4-b', 'detached input is not focused');
	});

	// 5. Dynamic form ownership change (form="id" and DOM reparenting)
	await attempt('5. Dynamic form ownership change (form attr & DOM reparenting)', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const formA = document.createElement('form');
			formA.id = 'p1-form-a';
			const formB = document.createElement('form');
			formB.id = 'p1-form-b';
			const input = document.createElement('input');
			input.id = 'p1-owner-input';
			input.name = 'owner';
			input.required = true;
			input.setAttribute('form', 'p1-form-a');
			input.setAttribute('data-ashlar-validate', '');
			window.__testHost.append(formA, formB, input);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));

			// Step A: attached to form-a
			window.__submits.length = 0;
			formA.requestSubmit();
			const stepA = {
				novalidateA: formA.hasAttribute('novalidate'),
				novalidateB: formB.hasAttribute('novalidate'),
				listenersA: window.__getListeners(formA),
				preventedA: window.__submits[0] && window.__submits[0].prevented,
				focusedA: document.activeElement && document.activeElement.id,
				invalidBeforeReset: input.classList.contains('ashlar-validate-invalid')
			};
			formA.reset();
			await new Promise((r) => setTimeout(r, 30));
			const resetCleared = !input.classList.contains('ashlar-validate-invalid') && !input.hasAttribute('aria-invalid');

			// Step B: switch form="p1-form-b"
			input.setAttribute('form', 'p1-form-b');
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));
			window.__submits.length = 0;
			formB.requestSubmit();
			const stepB = {
				novalidateA: formA.hasAttribute('novalidate'),
				novalidateB: formB.hasAttribute('novalidate'),
				listenersA: window.__getListeners(formA),
				listenersB: window.__getListeners(formB),
				preventedB: window.__submits[0] && window.__submits[0].prevented
			};

			// Step C: remove form attr and reparent directly into formA
			input.removeAttribute('form');
			formA.appendChild(input);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));
			window.__submits.length = 0;
			formA.requestSubmit();
			const stepC = {
				novalidateA: formA.hasAttribute('novalidate'),
				novalidateB: formB.hasAttribute('novalidate'),
				listenersA: window.__getListeners(formA),
				listenersB: window.__getListeners(formB),
				preventedA: window.__submits[0] && window.__submits[0].prevented
			};

			return { stepA, resetCleared, stepB, stepC };
		});

		assert(res.stepA.novalidateA === true && res.stepA.novalidateB === false, 'form-a acquires novalidate initially');
		assert(res.stepA.preventedA === true && res.stepA.focusedA === 'p1-owner-input', 'form-a blocks submit and focuses input');
		assert(res.stepA.invalidBeforeReset && res.resetCleared, 'form-a.reset() clears validation state');

		assert(res.stepB.listenersA.total === 0 && res.stepB.novalidateA === false, `form-a drops to 0 listeners & novalidate=false after form="form-b" (got ${res.stepB.listenersA.total})`);
		assert(res.stepB.listenersB.total === 0 && res.stepB.novalidateB === true && res.stepB.preventedB === true, 'form-b acquires novalidate and blocks invalid submit with 0 per-form listeners');

		assert(res.stepC.listenersB.total === 0 && res.stepC.novalidateB === false, `form-b drops to 0 listeners & novalidate=false after reparenting (got ${res.stepC.listenersB.total})`);
		assert(res.stepC.listenersA.total === 0 && res.stepC.novalidateA === true && res.stepC.preventedA === true, 'form-a re-acquires novalidate and blocks invalid submit with 0 per-form listeners');
	});

	// 6. Multiple validated controls sharing one <form>
	await attempt('6. Multiple validated controls share 1 delegated gate + coordinator contracts', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.id = 'p1-s6';
			const f2 = document.createElement('input');
			f2.id = 's6-2'; f2.name = 'f2'; f2.required = true; f2.setAttribute('data-ashlar-validate', '');
			const f3 = document.createElement('input');
			f3.id = 's6-3'; f3.name = 'f3'; f3.required = true; f3.setAttribute('data-ashlar-validate', '');
			const f4 = document.createElement('input');
			f4.id = 's6-4'; f4.name = 'f4'; f4.required = true; f4.setAttribute('data-ashlar-validate', '');
			form.append(f2, f3, f4);
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));

			// Insert f1 out-of-order BEFORE f2.
			const f1 = document.createElement('input');
			f1.id = 's6-1'; f1.name = 'f1'; f1.required = true; f1.setAttribute('data-ashlar-validate', '');
			form.insertBefore(f1, f2);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));

			const listeners = window.__getListeners(form);

			const counts = { 's6-1': 0, 's6-2': 0, 's6-3': 0, 's6-4': 0 };
			const record = (e) => {
				if (e.target && e.target.id in counts) counts[e.target.id]++;
			};
			window.__spyPaused = true;
			form.addEventListener('ashlar-validate:valid', record);
			form.addEventListener('ashlar-validate:invalid', record);
			window.__spyPaused = false;

			// Out-of-order invalid submit: focus f1, each emits at most once.
			window.__submits.length = 0;
			form.requestSubmit();
			const firstFocus = document.activeElement && document.activeElement.id;
			const firstPrevented = window.__submits[0] && window.__submits[0].prevented;
			const firstCounts = { ...counts };

			// Fill all 4 fields so they are natively valid and already touched.
			for (const el of [f1, f2, f3, f4]) {
				el.value = 'valid';
				el.dispatchEvent(new Event('input', { bubbles: true }));
			}
			Object.keys(counts).forEach((k) => { counts[k] = 0; });

			// Capture-phase coordinator: clear-custom then set-custom on touched field f2.
			const onCapture = () => {
				f2.dispatchEvent(new CustomEvent('ashlar-validate:clear-custom', { bubbles: true, detail: {} }));
				f2.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', { bubbles: true, detail: { error: 'serverErr' } }));
			};
			window.__spyPaused = true;
			form.addEventListener('ashlar-validate:request-validate', onCapture, true);
			window.__spyPaused = false;
			window.__submits.length = 0;
			form.requestSubmit();
			const capturePrevented = window.__submits[0] && window.__submits[0].prevented;
			const captureF2Count = counts['s6-2'];
			const captureF2Invalid = f2.classList.contains('ashlar-validate-invalid');
			form.removeEventListener('ashlar-validate:request-validate', onCapture, true);

			// Clear-custom OUTSIDE a request-validate cycle still emits immediately.
			counts['s6-2'] = 0;
			f2.dispatchEvent(new CustomEvent('ashlar-validate:clear-custom', { bubbles: true, detail: {} }));
			const outsideClearCount = counts['s6-2'];
			const outsideClearValid = f2.classList.contains('ashlar-validate-valid');

			// Bubble-phase coordinator: set-custom on valid field f3 blocks submit without duplicate event.
			counts['s6-3'] = 0;
			const onBubble = () => {
				f3.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', { bubbles: true, detail: { error: 'lateErr' } }));
			};
			window.__spyPaused = true;
			form.addEventListener('ashlar-validate:request-validate', onBubble, false);
			window.__spyPaused = false;
			window.__submits.length = 0;
			form.requestSubmit();
			const bubblePrevented = window.__submits[0] && window.__submits[0].prevented;
			const bubbleF3Count = counts['s6-3'];
			form.removeEventListener('ashlar-validate:request-validate', onBubble, false);

			return {
				listeners,
				firstFocus,
				firstPrevented,
				firstCounts,
				capturePrevented,
				captureF2Count,
				captureF2Invalid,
				outsideClearCount,
				outsideClearValid,
				bubblePrevented,
				bubbleF3Count
			};
		});

		assert(res.listeners.total === 0, `zero per-form listeners (document delegation; got ${res.listeners.total})`);
		assert(res.firstPrevented === true && res.firstFocus === 's6-1', `out-of-order submit focuses s6-1 (got ${res.firstFocus})`);
		assert(Object.values(res.firstCounts).every((c) => c === 1), `each field validated once per submit (got ${JSON.stringify(res.firstCounts)})`);
		assert(res.capturePrevented === true && res.captureF2Invalid === true, 'capture-phase set-custom blocks submit');
		assert(res.captureF2Count <= 1, `capture clear-custom + set-custom emits at most once (got ${res.captureF2Count})`);
		assert(res.outsideClearCount === 1 && res.outsideClearValid === true, 'clear-custom outside request-validate emits immediately');
		assert(res.bubblePrevented === true && res.bubbleF3Count <= 1, `bubble-phase set-custom blocks submit without duplicate event (prevented=${res.bubblePrevented}, count=${res.bubbleF3Count})`);
	});

	// 7. Removing last validated control restores novalidate and listeners
	await attempt('7. Removing last validated control removes novalidate and listeners', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.innerHTML = `
				<input id="s7-1" name="a" required data-ashlar-validate>
				<input id="s7-2" name="b" required data-ashlar-validate>
			`;
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			document.getElementById('s7-1').remove();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const mid = {
				novalidate: form.hasAttribute('novalidate'),
				listeners: window.__getListeners(form)
			};
			document.getElementById('s7-2').remove();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const end = {
				novalidate: form.hasAttribute('novalidate'),
				listeners: window.__getListeners(form)
			};
			return { mid, end };
		});
		assert(res.mid.novalidate === true && res.mid.listeners.total === 0, 'novalidate stays active with 1 control remaining and 0 per-form listeners');
		assert(res.end.novalidate === false && res.end.listeners.total === 0, 'novalidate and all listeners cleared when last control removed');
	});

	// 8. Preserve author-authored novalidate
	await attempt('8. Preserves author-authored novalidate after removing all validated controls', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.setAttribute('novalidate', '');
			form.innerHTML = '<input id="s8-1" name="a" required data-ashlar-validate>';
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			document.getElementById('s8-1').remove();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			return {
				novalidate: form.hasAttribute('novalidate'),
				listeners: window.__getListeners(form)
			};
		});
		assert(res.novalidate === true, 'author-authored novalidate preserved');
		assert(res.listeners.total === 0, 'all form listeners removed');
	});

	// 9. form.reset() immediately followed by destroy() and separately el.remove()
	await attempt('9. form.reset() immediately followed by destroy() / remove() fires 0 post-destroy work', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			async function runMode(mode) {
				const form = document.createElement('form');
				form.innerHTML = `
					<input id="s9-v" name="title" required value="abc" data-ashlar-validate>
					<input id="s9-slug" name="slug" data-ashlar-slug-from="title">
					<input id="s9-num" type="number" name="amount" value="1500" data-ashlar-number>
					<input id="s9-date" type="date" name="due" value="2026-06-15" data-ashlar-date>
					<div id="s9-ed" data-ashlar-editor><textarea name="body"><p>Hello</p></textarea></div>
				`;
				window.__testHost.appendChild(form);
				await new Promise((r) => queueMicrotask(() => setTimeout(r, 30)));

				const v = form.querySelector('#s9-v');
				const slug = form.querySelector('#s9-slug');
				const num = form.querySelector('#s9-num');
				const date = form.querySelector('#s9-date');
				const ed = form.querySelector('#s9-ed');

				const counts = { editorChanged: 0, dateChange: 0, numInput: 0, numChange: 0, dateInput: 0, dateNativeChange: 0, mutations: 0 };
				const targets = [v, slug, num, date, ed];
				const listeners = [];
				const watch = (el, ev, key) => {
					const fn = () => { counts[key]++; };
					window.__spyPaused = true;
					el.addEventListener(ev, fn);
					window.__spyPaused = false;
					listeners.push([el, ev, fn]);
				};
				watch(ed, 'ashlar-editor:changed', 'editorChanged');
				watch(date, 'ashlar-date:change', 'dateChange');
				watch(num, 'input', 'numInput');
				watch(num, 'change', 'numChange');
				watch(date, 'input', 'dateInput');
				watch(date, 'change', 'dateNativeChange');

				form.reset();
				if (mode === 'destroy') {
					v.ashlarValidate.destroy();
					slug.ashlarSlug.destroy();
					num.ashlarNumber.destroy();
					date.ashlarDate.destroy();
					ed.ashlarEditor.destroy();
				} else {
					targets.forEach((el) => el.remove());
					// Allow the central MutationObserver microtask to complete destroy() before watching for post-destroy mutations.
					await new Promise((r) => queueMicrotask(() => queueMicrotask(r)));
				}

				// Observe detached nodes for any post-destroy DOM mutations.
				const mo = new MutationObserver((recs) => { counts.mutations += recs.length; });
				targets.forEach((el) => mo.observe(el, { attributes: true, childList: true, subtree: true, characterData: true }));

				await new Promise((r) => setTimeout(r, 50));
				mo.disconnect();
				const formListeners = window.__getListeners(form);
				form.remove();
				return { mode, counts, formResetListeners: formListeners.reset, formTotalListeners: formListeners.total };
			}
			const rDestroy = await runMode('destroy');
			const rRemove = await runMode('remove');
			return [rDestroy, rRemove];
		});

		for (const r of res) {
			assert(r.counts.editorChanged === 0, `[${r.mode}] 0 ashlar-editor:changed after reset`);
			assert(r.counts.dateChange === 0, `[${r.mode}] 0 ashlar-date:change after reset`);
			assert(r.counts.numInput === 0 && r.counts.numChange === 0, `[${r.mode}] 0 synthetic input/change on destroyed number`);
			assert(r.counts.dateInput === 0 && r.counts.dateNativeChange === 0, `[${r.mode}] 0 synthetic input/change on destroyed date`);
			assert(r.counts.mutations === 0, `[${r.mode}] 0 post-destroy DOM mutations (got ${r.counts.mutations})`);
			assert(r.formResetListeners === 0 && r.formTotalListeners === 0, `[${r.mode}] 0 active form listeners remaining (got ${r.formTotalListeners})`);
		}
	});

	// 10. Repeated mount / destroy / remount cycles (10x)
	await attempt('10. 10x mount / destroy / remount cycles do not accumulate listeners', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			window.__testHost.appendChild(form);
			const mountedCounts = [];
			const teardownCounts = [];
			for (let i = 0; i < 10; i++) {
				const wrap = document.createElement('div');
				wrap.innerHTML = `
					<input name="title" required data-ashlar-validate>
					<input name="slug" data-ashlar-slug-from="title">
					<input type="number" name="amount" value="1500" data-ashlar-number>
					<input type="date" name="due" value="2026-06-15" data-ashlar-date>
					<div data-ashlar-editor><textarea name="body"><p>Cycle</p></textarea></div>
				`;
				form.appendChild(wrap);
				await new Promise((r) => queueMicrotask(() => setTimeout(r, 15)));
				const m = window.__getListeners(form);
				mountedCounts.push(m.total);
				wrap.remove();
				await new Promise((r) => queueMicrotask(() => setTimeout(r, 15)));
				const t = window.__getListeners(form);
				teardownCounts.push(t.total);
			}
			return { mountedCounts, teardownCounts };
		});
		assert(res.mountedCounts.every((c) => c === 0), `zero per-form listeners every mounted cycle (${res.mountedCounts.join(',')})`);
		assert(res.teardownCounts.every((c) => c === 0), `total listeners === 0 after every teardown (${res.teardownCounts.join(',')})`);
	});

	// 11. Number native value restored after destroy()
	await attempt('11. Number native value & descriptor restored after destroy()', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.innerHTML = '<input id="s11-num" type="number" name="amount" value="1500" data-ashlar-number>';
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const input = document.getElementById('s11-num');
			const enhancedType = input.type;
			const enhancedHasOwn = Object.getOwnPropertyDescriptor(input, 'value') !== undefined;
			input.ashlarNumber.destroy();

			let syntheticInputs = 0;
			input.addEventListener('input', () => { syntheticInputs++; });
			const rawAfterDestroy = input.value;
			input.value = '2500';
			const valueAfterSet = input.value;
			return {
				enhancedType,
				enhancedHasOwn,
				hiddenCount: form.querySelectorAll('input[type="hidden"]').length,
				name: input.name,
				type: input.type,
				hasInputmode: input.hasAttribute('inputmode'),
				ownValueDesc: Object.getOwnPropertyDescriptor(input, 'value'),
				rawAfterDestroy,
				valueAfterSet,
				syntheticInputs
			};
		});
		assert(res.enhancedType === 'text' && res.enhancedHasOwn === true, 'input was enhanced before destroy');
		assert(res.hiddenCount === 0, 'hidden sibling removed');
		assert(res.name === 'amount' && res.type === 'number' && res.hasInputmode === false, 'name/type/inputmode restored');
		assert(res.ownValueDesc === undefined, 'own value interceptor deleted');
		assert(res.rawAfterDestroy === '1500', `raw numeric value preserved (got "${res.rawAfterDestroy}")`);
		assert(res.valueAfterSet === '2500' && res.syntheticInputs === 0, `setting value='2500' produces '2500' with 0 synthetic inputs (got "${res.valueAfterSet}", ${res.syntheticInputs})`);
	});

	// 12. Date direct input removal without reinsertion + normal destroy()
	await attempt('12. Date direct input removal does not reinsert and cleans wrapper', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			// Part A: direct input.remove() while wrapper stays in form
			const formA = document.createElement('form');
			formA.innerHTML = '<input id="s12-a" type="date" name="due" value="2026-06-15" data-ashlar-date>';
			window.__testHost.appendChild(formA);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const dateA = document.getElementById('s12-a');
			const hadWrapperA = Boolean(formA.querySelector('[data-ashlar-date-field]'));
			dateA.remove();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const partA = {
				hadWrapperA,
				isConnected: dateA.isConnected,
				wrapperRemaining: formA.querySelector('[data-ashlar-date-field]') !== null
			};

			// Part B: normal destroy() while still inside wrapper
			const formB = document.createElement('form');
			formB.innerHTML = '<input id="s12-b" type="date" name="due" value="2026-06-15" data-ashlar-date>';
			window.__testHost.appendChild(formB);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));
			const dateB = document.getElementById('s12-b');
			dateB.ashlarDate.destroy();
			const partB = {
				isConnected: dateB.isConnected,
				inForm: formB.contains(dateB),
				type: dateB.type,
				name: dateB.name,
				value: dateB.value,
				wrapperRemaining: formB.querySelector('[data-ashlar-date-field]') !== null
			};
			return { partA, partB };
		});
		assert(res.partA.hadWrapperA === true, 'date wrapper was mounted');
		assert(res.partA.isConnected === false, 'directly removed date input is NOT reinserted');
		assert(res.partA.wrapperRemaining === false, 'orphaned date wrapper removed cleanly');
		assert(res.partB.isConnected === true && res.partB.inForm === true, 'normal destroy() keeps date input in form');
		assert(res.partB.type === 'date' && res.partB.name === 'due' && res.partB.value === '2026-06-15', 'normal destroy() restores type, name, value');
		assert(res.partB.wrapperRemaining === false, 'normal destroy() removes wrapper');
	});

	// 13. Clean teardown leaves zero retained listeners on persistent forms
	await attempt('13. Zero retained form listeners on final cleanup', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.innerHTML = `
				<input name="title" required data-ashlar-validate>
				<input name="slug" data-ashlar-slug-from="title">
				<input type="number" name="amount" value="100" data-ashlar-number>
				<input type="date" name="due" value="2026-01-01" data-ashlar-date>
				<div data-ashlar-editor><textarea name="body"><p>x</p></textarea></div>
			`;
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));
			while (form.firstChild) form.firstChild.remove();
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));
			return { listeners: window.__getListeners(form), novalidate: form.hasAttribute('novalidate') };
		});
		assert(res.listeners.total === 0, `zero retained form listeners (got ${res.listeners.total})`);
		assert(res.novalidate === false, 'novalidate restored on empty form');
	});

	// 14. Late bubble-phase set-custom (Scenario B)
	await attempt('14. Late bubble-phase set-custom keeps outcome, ARIA, events, and focus consistent', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.innerHTML = '<input id="s14-a" name="a" required value="ok" data-ashlar-validate>';
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));
			const el = document.getElementById('s14-a');
			let validCount = 0;
			let invalidCount = 0;
			window.__spyPaused = true;
			el.addEventListener('ashlar-validate:valid', () => { validCount++; });
			el.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });
			form.addEventListener('ashlar-validate:request-validate', () => {
				el.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', { bubbles: true, detail: { error: 'lateErr' } }));
			}, false);
			window.__spyPaused = false;
			window.__submits.length = 0;
			form.requestSubmit();
			return {
				prevented: window.__submits[0] && window.__submits[0].prevented,
				validCount,
				invalidCount,
				ariaInvalid: el.getAttribute('aria-invalid'),
				isValid: el.ashlarValidate.isValid,
				focusedId: document.activeElement && document.activeElement.id
			};
		});
		assert(res.prevented === true, 'submit blocked by late bubble set-custom');
		assert(res.validCount === 0 && res.invalidCount === 1, `expected 0 valid / 1 invalid (got valid=${res.validCount}, invalid=${res.invalidCount})`);
		assert(res.ariaInvalid === 'true', `aria-invalid must be "true" (got ${res.ariaInvalid})`);
		assert(res.isValid === false, 'isValid getter must be false');
		assert(res.focusedId === 's14-a', `focus must land on s14-a (got ${res.focusedId})`);
	});

	// 15. Late bubble-phase clear-custom (Scenario C)
	await attempt('15. Late bubble-phase clear-custom allows submit with consistent valid state', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.innerHTML = '<input id="s15-a" name="a" required value="ok" data-ashlar-validate>';
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));
			const el = document.getElementById('s15-a');
			el.dispatchEvent(new CustomEvent('ashlar-validate:set-custom', { bubbles: true, detail: { error: 'srv' } }));
			el.blur();
			document.body.focus();
			let validCount = 0;
			let invalidCount = 0;
			window.__spyPaused = true;
			el.addEventListener('ashlar-validate:valid', () => { validCount++; });
			el.addEventListener('ashlar-validate:invalid', () => { invalidCount++; });
			form.addEventListener('ashlar-validate:request-validate', () => {
				el.dispatchEvent(new CustomEvent('ashlar-validate:clear-custom', { bubbles: true, detail: { error: 'srv' } }));
			}, false);
			window.__spyPaused = false;
			window.__submits.length = 0;
			form.requestSubmit();
			return {
				prevented: window.__submits[0] && window.__submits[0].prevented,
				validCount,
				invalidCount,
				ariaInvalid: el.getAttribute('aria-invalid'),
				isValid: el.ashlarValidate.isValid,
				focusedId: document.activeElement && document.activeElement.id
			};
		});
		assert(res.prevented === false, 'submit must NOT be blocked after late bubble clear-custom');
		assert(res.validCount === 1 && res.invalidCount === 0, `expected 1 valid / 0 invalid (got valid=${res.validCount}, invalid=${res.invalidCount})`);
		assert(res.ariaInvalid === 'false', `aria-invalid must be "false" (got ${res.ariaInvalid})`);
		assert(res.isValid === true, 'isValid getter must be true');
		assert(res.focusedId !== 's15-a', `cleared field must not be focused (got ${res.focusedId})`);
	});

	// 16. Direct request-validate outside submit
	await attempt('16. Direct request-validate outside submit collects invalid fields with 1 event each', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.innerHTML = `
				<input id="s16-ok" name="ok" required value="filled" data-ashlar-validate>
				<input id="s16-bad" name="bad" required value="" data-ashlar-validate>
			`;
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));
			const okEl = document.getElementById('s16-ok');
			const badEl = document.getElementById('s16-bad');
			let okCount = 0;
			let badCount = 0;
			window.__spyPaused = true;
			okEl.addEventListener('ashlar-validate:valid', () => { okCount++; });
			okEl.addEventListener('ashlar-validate:invalid', () => { okCount++; });
			badEl.addEventListener('ashlar-validate:valid', () => { badCount++; });
			badEl.addEventListener('ashlar-validate:invalid', () => { badCount++; });
			window.__spyPaused = false;
			const detail = { invalidFields: [] };
			form.dispatchEvent(new CustomEvent('ashlar-validate:request-validate', { detail, bubbles: true }));
			return {
				invalidIds: detail.invalidFields.map((n) => n.id),
				okCount,
				badCount
			};
		});
		assert(res.invalidIds.length === 1 && res.invalidIds[0] === 's16-bad', `expected [s16-bad], got ${JSON.stringify(res.invalidIds)}`);
		assert(res.okCount === 1 && res.badCount === 1, `expected 1 event per field (got ok=${res.okCount}, bad=${res.badCount})`);
	});

	// 17. Number reset semantics (cancelled reset + coalesced double reset)
	await attempt('17. Number reset ignores cancelled reset and coalesces repeated resets', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const form = document.createElement('form');
			form.innerHTML = '<input id="s17-num" type="number" name="amount" value="1500" data-ashlar-number>';
			window.__testHost.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));
			const num = document.getElementById('s17-num');
			num.value = '2500';
			const beforeCancel = num.value;
			let inputs = 0;
			window.__spyPaused = true;
			num.addEventListener('input', () => { inputs++; });
			const cancelReset = (e) => { e.preventDefault(); };
			form.addEventListener('reset', cancelReset);
			window.__spyPaused = false;
			form.reset();
			await new Promise((r) => setTimeout(r, 50));
			const afterCancel = num.value;
			const inputsAfterCancel = inputs;
			form.removeEventListener('reset', cancelReset);

			inputs = 0;
			form.reset();
			form.reset();
			await new Promise((r) => setTimeout(r, 50));
			return {
				beforeCancel,
				afterCancel,
				inputsAfterCancel,
				afterDoubleReset: num.value,
				inputsAfterDoubleReset: inputs
			};
		});
		assert(res.afterCancel === res.beforeCancel, `cancelled reset must leave value unchanged (before="${res.beforeCancel}", after="${res.afterCancel}")`);
		assert(res.inputsAfterCancel === 0, `cancelled reset must emit 0 synthetic input events (got ${res.inputsAfterCancel})`);
		assert(res.inputsAfterDoubleReset === 1, `double reset burst must emit 1 synthetic input event (got ${res.inputsAfterDoubleReset})`);
		assert(res.afterDoubleReset === '1500' || res.afterDoubleReset === '1,500' || res.afterDoubleReset === '1.500', `value must return to default (got "${res.afterDoubleReset}")`);
	});

	// 18. Dynamically added ajax form obeys capture-phase validation gate
	await attempt('18. Dynamically added form inside [data-ashlar-ajax] validates before ajax submission', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const host = document.createElement('div');
			host.setAttribute('data-ashlar-ajax', '');
			window.__testHost.appendChild(host);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));

			const form = document.createElement('form');
			form.setAttribute('action', '/__phase1_noop__');
			form.setAttribute('method', 'post');
			form.innerHTML = '<input id="s18-x" name="x" required data-ashlar-validate>';
			host.appendChild(form);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));

			let beforeStartCount = 0;
			window.__spyPaused = true;
			host.addEventListener('ashlar-ajax:before-start', (e) => {
				beforeStartCount++;
				e.preventDefault();
			});
			window.__spyPaused = false;

			form.requestSubmit();
			const whenInvalid = beforeStartCount;

			const input = document.getElementById('s18-x');
			input.value = 'ok';
			input.dispatchEvent(new Event('input', { bubbles: true }));
			form.requestSubmit();
			const whenValid = beforeStartCount;
			return { whenInvalid, whenValid };
		});
		assert(res.whenInvalid === 0, `invalid dynamic ajax form must emit 0 before-start (got ${res.whenInvalid})`);
		assert(res.whenValid === 1, `valid dynamic ajax form must emit 1 before-start (got ${res.whenValid})`);
	});

	// 19. Synchronous submit before MutationObserver mounts new required fields
	await attempt('19. Synchronous submit before MutationObserver mounts dynamically added required fields', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			// Part A: append required [data-ashlar-validate] to an already-gated form and submit in the same tick.
			const gated = document.createElement('form');
			gated.id = 'p1-s19-a';
			gated.innerHTML = '<input id="s19-a1" name="a1" required value="ok" data-ashlar-validate>';
			window.__testHost.appendChild(gated);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));

			const a2 = document.createElement('input');
			a2.id = 's19-a2';
			a2.name = 'a2';
			a2.required = true;
			a2.setAttribute('data-ashlar-validate', '');
			let a2Invalid = 0;
			a2.addEventListener('ashlar-validate:invalid', () => { a2Invalid++; });
			window.__submits.length = 0;
			gated.appendChild(a2);
			gated.requestSubmit();
			const partA = {
				prevented: window.__submits[0] && window.__submits[0].prevented,
				hydrated: Boolean(a2.ashlarValidate),
				invalid: a2.classList.contains('ashlar-validate-invalid'),
				focusedId: document.activeElement && document.activeElement.id,
				invalidEvents: a2Invalid
			};

			// Part B: insert a brand-new <form novalidate> inside [data-ashlar-ajax] and submit in the same tick.
			const host = document.createElement('div');
			host.setAttribute('data-ashlar-ajax', '');
			window.__testHost.appendChild(host);
			await new Promise((r) => queueMicrotask(() => setTimeout(r, 20)));

			let beforeStartCount = 0;
			window.__spyPaused = true;
			host.addEventListener('ashlar-ajax:before-start', (e) => {
				beforeStartCount++;
				e.preventDefault();
			});
			window.__spyPaused = false;

			const ajaxForm = document.createElement('form');
			ajaxForm.setAttribute('novalidate', '');
			ajaxForm.setAttribute('action', '/__phase1_noop__');
			ajaxForm.setAttribute('method', 'post');
			ajaxForm.innerHTML = '<input id="s19-b1" name="b1" required data-ashlar-validate>';
			host.appendChild(ajaxForm);
			ajaxForm.requestSubmit();
			const partB = { beforeStartCount };

			return { partA, partB };
		});
		assert(res.partA.prevented === true, 'synchronous submit on gated form must be blocked');
		assert(res.partA.hydrated === true && res.partA.invalid === true, 'dynamically inserted field must be hydrated and marked invalid');
		assert(res.partA.focusedId === 's19-a2', `focus must move to s19-a2 (got ${res.partA.focusedId})`);
		assert(res.partA.invalidEvents === 1, `expected 1 invalid event on s19-a2 (got ${res.partA.invalidEvents})`);
		assert(res.partB.beforeStartCount === 0, `ajax before-start must be 0 on unmounted invalid form (got ${res.partB.beforeStartCount})`);
	});

	// 20. External form="id" ownership: mount before form, form added later, id changed, form replaced
	await attempt('20. External form="id" field reconciles across late form add, id change, and form replacement', async () => {
		await loadFresh();
		const res = await page.evaluate(async () => {
			const tick = () => new Promise((r) => queueMicrotask(() => setTimeout(r, 25)));
			const ext = document.createElement('input');
			ext.id = 's20-ext';
			ext.name = 'ext';
			ext.required = true;
			ext.setAttribute('form', 's20-target');
			ext.setAttribute('data-ashlar-validate', '');
			window.__testHost.appendChild(ext);
			await tick();
			const beforeForm = {
				mounted: Boolean(ext.ashlarValidate),
				owner: ext.form
			};

			// Case 1 & 2: Target form is inserted after the external field was initialized.
			const form1 = document.createElement('form');
			form1.id = 's20-target';
			window.__testHost.appendChild(form1);
			await tick();
			window.__submits.length = 0;
			form1.requestSubmit();
			const afterAdd = {
				novalidate: form1.hasAttribute('novalidate'),
				prevented: window.__submits[0] && window.__submits[0].prevented,
				focusedId: document.activeElement && document.activeElement.id,
				invalid: ext.classList.contains('ashlar-validate-invalid')
			};
			form1.reset();
			await tick();
			const clearedAfterAdd = !ext.classList.contains('ashlar-validate-invalid') && !ext.hasAttribute('aria-invalid');

			// Case 3: Form id changes from form1 to form2 while external field stays untouched.
			const form2 = document.createElement('form');
			window.__testHost.appendChild(form2);
			await tick();
			form1.id = 's20-old';
			form2.id = 's20-target';
			await tick();
			window.__submits.length = 0;
			form2.requestSubmit();
			const afterIdSwap = {
				novalidate1: form1.hasAttribute('novalidate'),
				novalidate2: form2.hasAttribute('novalidate'),
				prevented2: window.__submits[0] && window.__submits[0].prevented,
				focusedId: document.activeElement && document.activeElement.id,
				invalid: ext.classList.contains('ashlar-validate-invalid')
			};
			form2.reset();
			await tick();
			const clearedAfterIdSwap = !ext.classList.contains('ashlar-validate-invalid') && !ext.hasAttribute('aria-invalid');

			// Case 4: Form is replaced with a new DOM <form> element carrying the same id.
			const form3 = document.createElement('form');
			form3.id = 's20-target';
			form2.replaceWith(form3);
			await tick();
			window.__submits.length = 0;
			form3.requestSubmit();
			const afterReplace = {
				novalidate2: form2.hasAttribute('novalidate'),
				novalidate3: form3.hasAttribute('novalidate'),
				prevented3: window.__submits[0] && window.__submits[0].prevented,
				focusedId: document.activeElement && document.activeElement.id,
				invalid: ext.classList.contains('ashlar-validate-invalid')
			};
			form3.reset();
			await tick();
			const clearedAfterReplace = !ext.classList.contains('ashlar-validate-invalid') && !ext.hasAttribute('aria-invalid');

			// Cleanup: removing the external field removes injected novalidate from form3.
			ext.remove();
			await tick();
			const afterRemove = {
				novalidate3: form3.hasAttribute('novalidate')
			};

			return { beforeForm, afterAdd, clearedAfterAdd, afterIdSwap, clearedAfterIdSwap, afterReplace, clearedAfterReplace, afterRemove };
		});
		assert(res.beforeForm.mounted === true && res.beforeForm.owner === null, 'external field mounts without form initially');
		assert(res.afterAdd.novalidate === true && res.afterAdd.prevented === true && res.afterAdd.focusedId === 's20-ext' && res.afterAdd.invalid === true, `late form add acquires novalidate and blocks submit (${JSON.stringify(res.afterAdd)})`);
		assert(res.clearedAfterAdd === true, 'reset clears external field after late form add');
		assert(res.afterIdSwap.novalidate1 === false && res.afterIdSwap.novalidate2 === true && res.afterIdSwap.prevented2 === true && res.afterIdSwap.focusedId === 's20-ext', `id change migrates novalidate and gates new form (${JSON.stringify(res.afterIdSwap)})`);
		assert(res.clearedAfterIdSwap === true, 'reset clears external field after id change');
		assert(res.afterReplace.novalidate2 === false && res.afterReplace.novalidate3 === true && res.afterReplace.prevented3 === true && res.afterReplace.focusedId === 's20-ext', `form replacement migrates novalidate and gates new form (${JSON.stringify(res.afterReplace)})`);
		assert(res.clearedAfterReplace === true, 'reset clears external field after form replacement');
		assert(res.afterRemove.novalidate3 === false, 'removing external field removes injected novalidate');
	});

	await flushTicks(10);
	await sleep(10);

	if (failures.length) {
		throw new Error(`${failures.length} section(s) failed:\n  - ${failures.join('\n  - ')}`);
	}
});
