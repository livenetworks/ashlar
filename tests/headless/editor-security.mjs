import { run, assert, sleep, BASE_URL } from './_harness.mjs';

const PAGE_URL = BASE_URL + 'editor.html';
const PAYLOAD = '<p>ok</p><img src=x onerror="__xss++"><script>__xss++</script>';

run('demo/admin/editor.html (security)', async ({ page }) => {
	const failures = [];
	const editorWarnings = [];

	page.on('console', msg => {
		if (msg.type() === 'warning' || msg.type() === 'warn') {
			const text = msg.text();
			if (text.includes('[ashlar-editor]')) {
				editorWarnings.push(text);
			}
		}
	});

	function section(title) {
		console.log(`\n--- ${title} ---`);
	}

	async function check(title, fn) {
		section(title);
		try {
			await fn();
		} catch (err) {
			failures.push(`${title}: ${err.message}`);
		}
	}

	async function ready() {
		await page.waitForFunction(() => {
			const els = document.querySelectorAll('[data-ashlar-editor]');
			return els.length > 0 && Array.from(els).every(el => el.ashlarEditor && el.ashlarEditor._surface);
		}, { timeout: 10000 });
	}

	async function resetXss() {
		await page.evaluate(() => { window.__xss = 0; });
	}

	async function readXss() {
		await sleep(350);
		return page.evaluate(() => window.__xss);
	}

	// Builds <div data-ashlar-editor><textarea id></textarea></div> via DOM APIs only
	async function mount(id, value, inForm = false) {
		await page.evaluate((taId, val, wrapForm) => {
			const host = document.createElement('div');
			host.setAttribute('data-ashlar-editor', '');
			host.setAttribute('data-test-sec-mount', taId);
			const ta = document.createElement('textarea');
			ta.id = taId;
			ta.name = taId;
			ta.textContent = val;
			host.appendChild(ta);

			if (wrapForm) {
				const form = document.createElement('form');
				form.id = taId + '-form';
				form.appendChild(host);
				document.body.appendChild(form);
			} else {
				document.body.appendChild(host);
			}
		}, id, value, inForm);

		await page.waitForFunction((taId) => {
			const ta = document.getElementById(taId);
			const host = ta && ta.closest('[data-ashlar-editor]');
			return !!(host && host.ashlarEditor && host.ashlarEditor._surface);
		}, { timeout: 5000 }, id);
	}

	async function unmount(id) {
		await page.evaluate((taId) => {
			const form = document.getElementById(taId + '-form');
			if (form) { form.remove(); return; }
			const host = document.querySelector('[data-test-sec-mount="' + taId + '"]');
			if (host) host.remove();
		}, id);
	}

	async function getSurfaceAndTextarea(id) {
		return page.evaluate((taId) => {
			const ta = document.getElementById(taId);
			const host = ta.closest('[data-ashlar-editor]');
			return {
				surface: host.ashlarEditor._surface.innerHTML,
				textarea: ta.value,
				getHTML: host.ashlarEditor.getHTML()
			};
		}, id);
	}

	await page.goto(PAGE_URL, { waitUntil: 'load' });
	await ready();

	// 1. Initial content
	await check('1. Initial textarea content is sanitized', async () => {
		await resetXss();
		await mount('sec-init', PAYLOAD);
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-init');
		await unmount('sec-init');
		assert(xss === 0, '__xss === 0 after 350ms');
		assert(res.surface === '<p>ok</p>', 'surface contains only <p>ok</p>');
		assert(res.textarea === '<p>ok</p>', 'textarea contains only <p>ok</p>');
	});

	// 2. setHTML()
	await check('2. setHTML() sanitizes payload', async () => {
		await mount('sec-sethtml', '');
		await resetXss();
		await page.evaluate((payload) => {
			document.getElementById('sec-sethtml').closest('[data-ashlar-editor]').ashlarEditor.setHTML(payload);
		}, PAYLOAD);
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-sethtml');
		await unmount('sec-sethtml');
		assert(xss === 0, '__xss === 0 after 350ms');
		assert(res.surface === '<p>ok</p>', 'surface contains only <p>ok</p>');
		assert(res.textarea === '<p>ok</p>', 'textarea contains only <p>ok</p>');
	});

	// 3. set-content event
	await check('3. ashlar-editor:set-content event sanitizes payload', async () => {
		await mount('sec-setcontent', '');
		await resetXss();
		await page.evaluate((payload) => {
			const host = document.getElementById('sec-setcontent').closest('[data-ashlar-editor]');
			host.dispatchEvent(new CustomEvent('ashlar-editor:set-content', { detail: { html: payload } }));
		}, PAYLOAD);
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-setcontent');
		await unmount('sec-setcontent');
		assert(xss === 0, '__xss === 0 after 350ms');
		assert(res.surface === '<p>ok</p>', 'surface contains only <p>ok</p>');
		assert(res.textarea === '<p>ok</p>', 'textarea contains only <p>ok</p>');
	});

	// 4. Textarea input
	await check('4. Textarea input sanitizes payload and emits changed once', async () => {
		await mount('sec-tainput', '');
		await resetXss();
		await page.evaluate((payload) => {
			const ta = document.getElementById('sec-tainput');
			const host = ta.closest('[data-ashlar-editor]');
			window.__secChanged = [];
			host.addEventListener('ashlar-editor:changed', e => window.__secChanged.push(e.detail.html));
			ta.value = payload;
			ta.dispatchEvent(new Event('input', { bubbles: true }));
		}, PAYLOAD);
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-tainput');
		const changed = await page.evaluate(() => window.__secChanged);
		await unmount('sec-tainput');
		assert(xss === 0, '__xss === 0 after 350ms');
		assert(res.surface === '<p>ok</p>', 'surface contains only <p>ok</p>');
		assert(res.textarea === '<p>ok</p>', 'textarea contains only <p>ok</p>');
		assert(changed.length === 1 && changed[0] === '<p>ok</p>', 'exactly one changed event with sanitized html');
	});

	// 5. Form reset
	await check('5. Form reset sanitizes default textarea value', async () => {
		await resetXss();
		await mount('sec-reset', PAYLOAD, true);
		await page.evaluate(() => {
			const ta = document.getElementById('sec-reset');
			ta.value = '<p>x</p>';
			ta.dispatchEvent(new Event('input', { bubbles: true }));
			document.getElementById('sec-reset-form').reset();
		});
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-reset');
		await unmount('sec-reset');
		assert(xss === 0, '__xss === 0 after 350ms');
		assert(res.surface === '<p>ok</p>', 'surface restored to sanitized <p>ok</p>');
		assert(res.textarea === '<p>ok</p>', 'textarea restored to sanitized <p>ok</p>');
	});

	// 6. Paste (proves inert parse)
	await check('6. Paste parses inertly and sanitizes payload', async () => {
		await mount('sec-paste', '');
		await resetXss();
		await page.evaluate((payload) => {
			const surface = document.getElementById('sec-paste').closest('[data-ashlar-editor]').ashlarEditor._surface;
			surface.focus();
			const dt = new DataTransfer();
			dt.setData('text/html', payload);
			surface.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
		}, PAYLOAD);
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-paste');
		await unmount('sec-paste');
		assert(xss === 0, '__xss === 0 (inert template parse prevents img onerror)');
		assert(!/<img|<script/i.test(res.surface) && res.surface.includes('ok'), 'surface has no <img> or <script>');
		assert(!/<img|<script/i.test(res.textarea), 'textarea has no <img> or <script>');
	});

	await check('Rich text drop sanitizes markup and inserts at the drop point', async () => {
		await mount('sec-drop', '<p>beforeafter</p>');
		const result = await page.evaluate(() => {
			const ta = document.getElementById('sec-drop');
			const host = ta.closest('[data-ashlar-editor]');
			const surface = host.ashlarEditor._surface;
			Object.assign(host.style, {
				position: 'fixed',
				top: '120px',
				left: '120px',
				width: '320px',
				zIndex: '10000'
			});
			const caret = document.createRange();
			caret.setStart(surface.firstChild.firstChild, 'before'.length);
			caret.collapse(true);
			const rect = caret.getBoundingClientRect();
			const dt = new DataTransfer();
			dt.setData('text/html', '<span><strong class="discard">middle</strong></span>');
			dt.setData('text/plain', 'unused fallback');
			const options = { dataTransfer: dt, bubbles: true, cancelable: true, clientX: rect.x, clientY: rect.y + rect.height / 2 };
			const dragOver = new DragEvent('dragover', options);
			const drop = new DragEvent('drop', options);
			const changes = [];
			host.addEventListener('ashlar-editor:changed', e => changes.push(e.detail.html));
			surface.firstChild.dispatchEvent(dragOver);
			surface.firstChild.dispatchEvent(drop);
			return {
				accepted: dragOver.defaultPrevented && drop.defaultPrevented,
				text: surface.textContent,
				formatted: surface.querySelector('strong')?.outerHTML,
				html: surface.innerHTML,
				textarea: ta.value,
				changes
			};
		});
		await unmount('sec-drop');
		assert(result.accepted, 'dragover accepts text and drop cancels native insertion');
		assert(result.text === 'beforemiddleafter', `safe content is inserted at the drop point (got ${JSON.stringify(result.text)})`);
		assert(result.formatted === '<strong>middle</strong>', 'formatting survives while unsupported attributes are stripped');
		assert(result.textarea === result.html, 'textarea contains the cleaned editor HTML');
		assert(result.changes.length === 1 && result.changes[0] === result.html, 'one changed event carries the cleaned HTML');
	});

	await check('Plain text drop inserts literal text', async () => {
		await mount('sec-drop-text', '');
		const result = await page.evaluate(() => {
			const ta = document.getElementById('sec-drop-text');
			const surface = ta.closest('[data-ashlar-editor]').ashlarEditor._surface;
			const dt = new DataTransfer();
			dt.setData('text/plain', '<strong>literal</strong>');
			const drop = new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true });
			surface.dispatchEvent(drop);
			return { canceled: drop.defaultPrevented, text: surface.textContent, formatted: !!surface.querySelector('strong') };
		});
		await unmount('sec-drop-text');
		assert(result.canceled && result.text === '<strong>literal</strong>' && !result.formatted, 'plain text stays literal');
	});

	// 7. Nested unwrap bypass
	await check('7. Nested children of unwrapped tags are sanitized', async () => {
		await mount('sec-nested', '');
		await resetXss();
		await page.evaluate(() => {
			const ed = document.getElementById('sec-nested').closest('[data-ashlar-editor]').ashlarEditor;
			ed.setHTML('<span><img src=x onerror="__xss++"><p onclick="__xss++">n</p></span>');
		});
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-nested');
		await unmount('sec-nested');
		assert(xss === 0, '__xss === 0');
		assert(res.surface === '<p>n</p>', 'nested <img> and onclick stripped -> <p>n</p>');
	});

	// 8. Event attributes stripped
	await check('8. Event-handler attributes stripped on allowed tags', async () => {
		await mount('sec-attrs', '');
		await resetXss();
		await page.evaluate(() => {
			const ed = document.getElementById('sec-attrs').closest('[data-ashlar-editor]').ashlarEditor;
			ed.setHTML('<p onclick="__xss++" onmouseover="__xss++">x</p>');
			const p = ed._surface.querySelector('p');
			p.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
			p.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		});
		const xss = await readXss();
		const res = await getSurfaceAndTextarea('sec-attrs');
		await unmount('sec-attrs');
		assert(xss === 0, '__xss === 0 after mouseover/click');
		assert(res.surface === '<p>x</p>', 'surface is <p>x</p>');
	});

	// 9. Unsafe URL schemes removed
	await check('9. Unsafe URL schemes stripped from a[href]', async () => {
		await mount('sec-badurls', '');
		await resetXss();
		const hrefs = await page.evaluate(() => {
			const ed = document.getElementById('sec-badurls').closest('[data-ashlar-editor]').ashlarEditor;
			ed.setHTML([
				'<a href="javascript:__xss++">1</a>',
				'<a href="JaVaScRiPt:__xss++">2</a>',
				'<a href=" javascript:__xss++">3</a>',
				'<a href="java&#9;script:__xss++">4</a>',
				'<a href="data:text/html,<script>__xss++</script>">5</a>',
				'<a href="vbscript:msgbox(1)">6</a>'
			].join(''));
			return Array.from(ed._surface.querySelectorAll('a')).map(a => ({
				text: a.textContent,
				hasHref: a.hasAttribute('href'),
				rel: a.getAttribute('rel')
			}));
		});
		const xss = await readXss();
		await unmount('sec-badurls');
		assert(xss === 0, '__xss === 0');
		assert(hrefs.length === 6 && hrefs.every(item => !item.hasHref && item.rel === 'noopener noreferrer'), 'all 6 unsafe hrefs removed and rel enforced');
	});

	// 10. Allowed URLs kept
	await check('10. Allowed URL schemes preserved with rel="noopener noreferrer"', async () => {
		await mount('sec-goodurls', '');
		const urls = [
			'https://example.com/',
			'http://example.com/',
			'mailto:a@example.com',
			'/path',
			'#frag',
			'//example.com/x',
			'HTTPS://EXAMPLE.COM/'
		];
		const links = await page.evaluate((list) => {
			const ed = document.getElementById('sec-goodurls').closest('[data-ashlar-editor]').ashlarEditor;
			ed.setHTML(list.map((u, i) => '<a href="' + u + '">u' + i + '</a>').join(''));
			return Array.from(ed._surface.querySelectorAll('a')).map(a => ({
				href: a.getAttribute('href'),
				rel: a.getAttribute('rel')
			}));
		}, urls);
		await unmount('sec-goodurls');
		assert(links.length === urls.length, 'all 7 links present');
		for (let i = 0; i < urls.length; i++) {
			assert(links[i].href === urls[i] && links[i].rel === 'noopener noreferrer', `kept ${urls[i]} with rel`);
		}
	});

	// 11. Formatting preserved
	await check('11. All allowlisted tags and nesting preserved losslessly', async () => {
		await mount('sec-allowlist', '');
		const input = '<p>text<br><strong>a</strong> <b>b</b> <em>c</em> <i>d</i> <u>e</u> <s>f</s></p><div><h2>h2</h2><h3>h3</h3><h4>h4</h4><blockquote><p>q</p></blockquote><pre><code>code</code></pre><ul><li>u</li></ul><ol><li>o</li></ol><p><a href="https://example.com/" rel="noopener noreferrer">link</a></p></div>';
		const output = await page.evaluate((html) => {
			const ed = document.getElementById('sec-allowlist').closest('[data-ashlar-editor]').ashlarEditor;
			ed.setHTML(html);
			return ed.getHTML();
		}, input);
		await unmount('sec-allowlist');
		assert(output === input, 'getHTML() === input across all allowlisted tags');
	});

	// 12. Round-trip on demo-full
	await check('12. Toolbar round-trip (bold, h2, ul, link) is lossless through setHTML(getHTML())', async () => {
		await page.evaluate(() => {
			const ed = document.getElementById('demo-full').closest('[data-ashlar-editor]').ashlarEditor;
			ed.setHTML('');
			ed._surface.focus();
		});
		await page.keyboard.type('hello');
		await page.keyboard.down('Control');
		await page.keyboard.press('a');
		await page.keyboard.up('Control');
		await page.click('[data-ashlar-editor]:has(#demo-full) [data-ashlar-editor-action="bold"]');
		await page.click('[data-ashlar-editor]:has(#demo-full) [data-ashlar-editor-action="heading-2"]');
		await page.click('[data-ashlar-editor]:has(#demo-full) [data-ashlar-editor-action="unordered-list"]');
		await page.keyboard.down('Control');
		await page.keyboard.press('a');
		await page.keyboard.up('Control');
		await page.click('[data-ashlar-editor]:has(#demo-full) [data-ashlar-editor-action="link"]');
		await page.waitForSelector('[data-ashlar-editor]:has(#demo-full) .ashlar-editor__link-popover', { timeout: 3000 });
		await page.type('[data-ashlar-editor]:has(#demo-full) .ashlar-editor__link-popover input[type="url"]', 'https://example.org/rt');
		await page.click('[data-ashlar-editor]:has(#demo-full) [data-ashlar-editor-action="confirm-link"]');

		const rt = await page.evaluate(() => {
			const ed = document.getElementById('demo-full').closest('[data-ashlar-editor]').ashlarEditor;
			const before = ed.getHTML();
			ed.setHTML(before);
			const after = ed.getHTML();
			return { before, after };
		});
		assert(rt.before.includes('https://example.org/rt') && rt.before === rt.after, 'round-trip getHTML() === setHTML(getHTML())');
	});

	// 13. changed detail
	await check('13. ashlar-editor:changed detail.html is sanitized', async () => {
		await mount('sec-detail', '');
		const detailHtml = await page.evaluate((payload) => {
			const host = document.getElementById('sec-detail').closest('[data-ashlar-editor]');
			let captured = null;
			host.addEventListener('ashlar-editor:changed', e => { captured = e.detail.html; }, { once: true });
			host.ashlarEditor.setHTML(payload);
			return captured;
		}, PAYLOAD);
		await unmount('sec-detail');
		assert(detailHtml === '<p>ok</p>', 'detail.html === "<p>ok</p>"');
	});

	// 14. Dev warning
	await check('14. Dev warning emitted only when debug mode is on', async () => {
		await mount('sec-warn', '');

		try {
			editorWarnings.length = 0;
			await page.evaluate((payload) => {
				window.Ashlar = window.Ashlar || {};
				window.Ashlar.debug = true;
				document.getElementById('sec-warn').closest('[data-ashlar-editor]').ashlarEditor.setHTML(payload);
			}, PAYLOAD);
			await sleep(50);
			assert(editorWarnings.length === 1, 'exactly 1 [ashlar-editor] warning when debug=true');

			await page.evaluate(() => {
				window.Ashlar.debug = false;
				window.__removedDebugHosts = [];
				document.querySelectorAll('[data-ashlar-debug]').forEach(el => {
					window.__removedDebugHosts.push({ el, val: el.getAttribute('data-ashlar-debug') });
					el.removeAttribute('data-ashlar-debug');
				});
			});
			await sleep(100);

			const noDebugHostLeft = await page.evaluate(() => !document.querySelector('[data-ashlar-debug]'));
			assert(noDebugHostLeft, 'all [data-ashlar-debug] hosts removed for off check');

			editorWarnings.length = 0;
			await page.evaluate((payload) => {
				document.getElementById('sec-warn').closest('[data-ashlar-editor]').ashlarEditor.setHTML(payload);
			}, PAYLOAD);
			await sleep(50);
			assert(editorWarnings.length === 0, '0 [ashlar-editor] warnings when debug=false');
		} finally {
			await page.evaluate(() => {
				if (Array.isArray(window.__removedDebugHosts)) {
					window.__removedDebugHosts.forEach(({ el, val }) => {
						if (el && el.isConnected) el.setAttribute('data-ashlar-debug', val);
					});
					delete window.__removedDebugHosts;
				}
			});
			await unmount('sec-warn');
		}
	});

	// 15. Popover rejects javascript: URL
	await check('15. Link popover rejects javascript: URL', async () => {
		await resetXss();
		await page.evaluate(() => {
			const ed = document.getElementById('demo-minimal').closest('[data-ashlar-editor]').ashlarEditor;
			ed.setHTML('<p>clickme</p>');
			ed._surface.focus();
			const range = document.createRange();
			range.selectNodeContents(ed._surface.querySelector('p'));
			const sel = getSelection();
			sel.removeAllRanges();
			sel.addRange(range);
		});
		await page.click('[data-ashlar-editor]:has(#demo-minimal) [data-ashlar-editor-action="link"]');
		await page.waitForSelector('[data-ashlar-editor]:has(#demo-minimal) .ashlar-editor__link-popover', { timeout: 3000 });
		await page.type('[data-ashlar-editor]:has(#demo-minimal) .ashlar-editor__link-popover input[type="url"]', 'javascript:__xss++');
		await page.click('[data-ashlar-editor]:has(#demo-minimal) [data-ashlar-editor-action="confirm-link"]');
		const xss = await readXss();
		const hasAnchor = await page.evaluate(() => {
			const ed = document.getElementById('demo-minimal').closest('[data-ashlar-editor]').ashlarEditor;
			return ed._surface.querySelector('a') !== null || ed._textarea.value.includes('<a');
		});
		assert(xss === 0, '__xss === 0');
		assert(!hasAnchor, 'no <a> added when popover receives javascript: URL');
	});

	// 16. Initial load syncs rel="noopener noreferrer" to textarea without false sanitizer warning
	await check('16. Initial link syncs rel="noopener noreferrer" to textarea without dev warning', async () => {
		const prevDebug = await page.evaluate(() => {
			const prev = window.Ashlar && window.Ashlar.debug;
			window.Ashlar = window.Ashlar || {};
			window.Ashlar.debug = true;
			return prev;
		});
		try {
			editorWarnings.length = 0;
			await mount('sec-rel-sync', '<p><a href="https://example.com">Example</a></p>');
			await sleep(50);
			const res = await getSurfaceAndTextarea('sec-rel-sync');
			await unmount('sec-rel-sync');
			assert(res.surface.includes('rel="noopener noreferrer"'), 'surface has rel="noopener noreferrer"');
			assert(res.textarea.includes('rel="noopener noreferrer"'), 'textarea synced with rel="noopener noreferrer"');
			assert(!editorWarnings.some(w => w.includes('Sanitizer removed:')), 'no false Sanitizer removed warning emitted');
		} finally {
			await page.evaluate((prev) => {
				if (window.Ashlar) window.Ashlar.debug = prev;
			}, prevDebug);
		}
	});

	console.log('');
	if (failures.length > 0) {
		console.error('Failed sections:');
		failures.forEach(f => console.error('  - ' + f));
		throw new Error(`${failures.length} section(s) failed`);
	}
});
