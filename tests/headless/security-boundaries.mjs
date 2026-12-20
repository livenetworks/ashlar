import { run, assert, BASE_URL } from './_harness.mjs';

const PAGE_URL = BASE_URL + 'getting-started.html';

run('Security boundaries (fill, templates, table, list, link, router)', async ({ page }) => {
	const failures = [];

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

	await page.goto(PAGE_URL, { waitUntil: 'load' });
	await page.waitForFunction(() => (
		window.Ashlar &&
		typeof window.Ashlar.fill === 'function' &&
		typeof window.Ashlar.renderList === 'function' &&
		window.Ashlar.ashlarTable &&
		window.Ashlar.ashlarList &&
		window.Ashlar.ashlarLink &&
		window.Ashlar.router
	), { timeout: 10000 });

	await check('1. fill() and renderList/fillTemplate block on* attrs and unsafe URL schemes', async () => {
		const res = await page.evaluate(() => {
			window.__secXss = 0;
			const host = document.createElement('div');
			host.innerHTML =
				'<button id="sec-btn" data-ashlar-attr="onclick:fn, srcdoc:doc, title:title">Btn</button>' +
				'<a id="sec-link" data-ashlar-attr="href:url" href="https://example.com/ok">Link</a>' +
				'<img id="sec-img" data-ashlar-attr="src:img">' +
				'<ul id="sec-rl"></ul>' +
				'<template data-ashlar-template="sec-rl-row">' +
				'<li><a href="{{ url }}" onclick="window.__secXss++">{{ label }}</a></li>' +
				'</template>';
			document.body.appendChild(host);

			window.Ashlar.fill(host, {
				fn: 'window.__secXss++',
				doc: '<script>window.__secXss++</script>',
				title: 'Safe',
				url: ' \tJaVaScRiPt:window.__secXss++',
				img: 'data:text/html,<script>window.__secXss++</script>'
			});

			const ul = document.getElementById('sec-rl');
			window.Ashlar.renderList(
				ul,
				[
					{ id: '1', url: 'javascript:window.__secXss++', label: '<img src=x onerror="window.__secXss++">' },
					{ id: '2', url: 'https://example.com/item/2', label: 'Safe item' }
				],
				'sec-rl-row',
				it => it.id,
				() => {},
				'ashlar-core'
			);

			const btn = document.getElementById('sec-btn');
			const link = document.getElementById('sec-link');
			const img = document.getElementById('sec-img');
			const rlLinks = ul.querySelectorAll('a');

			const out = {
				btnOnclick: btn.hasAttribute('onclick'),
				btnSrcdoc: btn.hasAttribute('srcdoc'),
				btnTitle: btn.getAttribute('title'),
				linkHref: link.getAttribute('href'),
				imgSrc: img.getAttribute('src'),
				rl0Href: rlLinks[0].getAttribute('href'),
				rl0Text: rlLinks[0].textContent,
				rl0Onclick: rlLinks[0].getAttribute('onclick'),
				rl1Href: rlLinks[1].getAttribute('href'),
				xss: window.__secXss
			};
			host.remove();
			return out;
		});

		assert(res.btnOnclick === false, 'fill() did not set onclick');
		assert(res.btnSrcdoc === false, 'fill() did not set srcdoc');
		assert(res.btnTitle === 'Safe', 'fill() still sets safe attributes');
		assert(res.linkHref === null, 'fill() removed unsafe href');
		assert(res.imgSrc === null, 'fill() blocked data:text/html on img src');
		assert(res.rl0Href === null, 'fillTemplate() removed javascript: href');
		assert(res.rl0Text === '<img src=x onerror="window.__secXss++">', 'fillTemplate() keeps text literal');
		assert(res.rl0Onclick === 'window.__secXss++', 'fillTemplate() did not interpolate onclick');
		assert(res.rl1Href === 'https://example.com/item/2', 'fillTemplate() preserves safe https: href');
		assert(res.xss === 0, '__secXss remained 0');
	});

	await check('2. ashlar-table blocks on* cell-attr and unsafe URLs across row reuse', async () => {
		const res = await page.evaluate(async () => {
			const wrap = document.createElement('section');
			wrap.id = 'sec-table';
			wrap.setAttribute('data-ashlar-table', 'sectbl');
			wrap.setAttribute('data-ashlar-table-source', 'sectbl');
			wrap.innerHTML =
				'<table><thead><tr><th data-ashlar-table-col="name">Name</th></tr></thead>' +
				'<tbody data-ashlar-table-body></tbody></table>' +
				'<template data-ashlar-template="sectbl-row">' +
				'<tr data-ashlar-table-row data-ashlar-table-cell-attr="url:href, bad:onclick">' +
				'<td><a href="{{ url }}" data-ashlar-table-cell-attr="cellUrl:href, bad:onmouseover">{{ name }}</a></td>' +
				'</tr></template>';
			document.body.appendChild(wrap);
			while (!wrap.ashlarTable) await new Promise(r => setTimeout(r, 10));

			wrap.dispatchEvent(new CustomEvent('ashlar-table:set-data', {
				bubbles: true,
				detail: {
					data: [
						{ id: 1, name: 'Row1', url: 'https://example.com/1', cellUrl: 'javascript:alert(1)', bad: 'alert(1)' },
						{ id: 2, name: 'Row2', url: 'vbscript:msgbox(1)', cellUrl: '/safe/2', bad: 'alert(2)' }
					]
				}
			}));
			await new Promise(r => setTimeout(r, 50));

			const rows = Array.from(wrap.querySelectorAll('tbody tr'));
			const first = {
				trHref: rows[0].getAttribute('href'),
				trOnclick: rows[0].hasAttribute('onclick'),
				aHref: rows[0].querySelector('a').getAttribute('href'),
				aOnmouseover: rows[0].querySelector('a').hasAttribute('onmouseover'),
				r2TrHref: rows[1].getAttribute('href'),
				r2AHref: rows[1].querySelector('a').getAttribute('href')
			};

			// Reuse row 1 with swapped safety
			wrap.dispatchEvent(new CustomEvent('ashlar-table:set-data', {
				bubbles: true,
				detail: {
					data: [
						{ id: 1, name: 'Row1', url: 'javascript:alert(9)', cellUrl: '/restored/1', bad: 'alert(9)' }
					]
				}
			}));
			await new Promise(r => setTimeout(r, 50));

			const rowsAfter = Array.from(wrap.querySelectorAll('tbody tr'));
			const second = {
				trHref: rowsAfter[0].getAttribute('href'),
				aHref: rowsAfter[0].querySelector('a').getAttribute('href')
			};

			wrap.remove();
			return { first, second };
		});

		assert(res.first.trHref === 'https://example.com/1', 'safe cell-attr href written');
		assert(res.first.trOnclick === false, 'cell-attr refuses onclick');
		assert(res.first.aHref === null, 'unsafe cell-attr/token href removed on row 1');
		assert(res.first.aOnmouseover === false, 'cell-attr refuses onmouseover');
		assert(res.first.r2TrHref === null, 'vbscript: removed on row 2');
		assert(res.first.r2AHref === '/safe/2', 'safe relative href written on row 2');
		assert(res.second.trHref === null, 'reused row removes newly unsafe href');
		assert(res.second.aHref === '/restored/1', 'reused row restores safe href');
	});

	await check('3. ashlar-list blocks unsafe URLs in {{ url }} and data-ashlar-attr', async () => {
		const res = await page.evaluate(async () => {
			const wrap = document.createElement('section');
			wrap.id = 'sec-list';
			wrap.setAttribute('data-ashlar-list', 'seclist');
			wrap.setAttribute('data-ashlar-list-source', 'seclist');
			wrap.innerHTML =
				'<ul data-ashlar-list-body></ul>' +
				'<template data-ashlar-template="seclist-row">' +
				'<li data-ashlar-item><a href="{{ url }}">{{ title }}</a><img data-ashlar-attr="src:img"></li>' +
				'</template>';
			document.body.appendChild(wrap);
			while (!wrap.ashlarList) await new Promise(r => setTimeout(r, 10));

			wrap.dispatchEvent(new CustomEvent('ashlar-list:set-data', {
				bubbles: true,
				detail: {
					data: [
						{ id: 1, title: 'Bad', url: 'javascript:alert(1)', img: 'data:text/html,hi' },
						{ id: 2, title: 'Good', url: 'mailto:ok@example.com', img: '/img/ok.png' }
					]
				}
			}));
			await new Promise(r => setTimeout(r, 50));

			const items = Array.from(wrap.querySelectorAll('[data-ashlar-list-body] > li'));
			const out = {
				a0: items[0].querySelector('a').getAttribute('href'),
				i0: items[0].querySelector('img').getAttribute('src'),
				a1: items[1].querySelector('a').getAttribute('href'),
				i1: items[1].querySelector('img').getAttribute('src')
			};
			wrap.remove();
			return out;
		});

		assert(res.a0 === null, 'list item 0 javascript: href removed');
		assert(res.i0 === null, 'list item 0 data:text/html src removed');
		assert(res.a1 === 'mailto:ok@example.com', 'list item 1 mailto: href allowed');
		assert(res.i1 === '/img/ok.png', 'list item 1 relative src allowed');
	});

	await check('4. ashlar-link refuses to click or window.open javascript: href', async () => {
		const res = await page.evaluate(async () => {
			window.__secLinkNav = 0;
			window.__secWinOpen = 0;
			window.__secJsExec = 0;
			const origOpen = window.open;
			window.open = () => { window.__secWinOpen++; };

			const art = document.createElement('article');
			art.setAttribute('data-ashlar-link', '');
			art.innerHTML = '<a href="javascript:window.__secJsExec++">Go</a><p>Click target</p>';
			art.addEventListener('ashlar-link:navigate', () => { window.__secLinkNav++; });
			document.body.appendChild(art);
			await new Promise(r => setTimeout(r, 50));

			const p = art.querySelector('p');
			p.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));
			p.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0, ctrlKey: true }));
			await new Promise(r => setTimeout(r, 50));

			const out = {
				nav: window.__secLinkNav,
				open: window.__secWinOpen,
				jsExec: window.__secJsExec
			};
			window.open = origOpen;
			art.remove();
			return out;
		});

		assert(res.nav === 0, 'ashlar-link:navigate not dispatched for javascript: href');
		assert(res.open === 0, 'window.open not called for Ctrl+click on javascript: href');
		assert(res.jsExec === 0, 'javascript: href never executed');
	});

	await check('5. ashlar-router refuses javascript:, mailto:, and cross-origin URLs in router.navigate()', async () => {
		const res = await page.evaluate(() => {
			const before = location.href;
			let threw = null;
			try {
				window.Ashlar.router.navigate('javascript:alert(1)');
				window.Ashlar.router.navigate(' \tJaVaScRiPt:alert(1)');
				window.Ashlar.router.navigate('mailto:test@example.com');
				window.Ashlar.router.navigate('https://evil.example/phish');
				window.Ashlar.router.navigate('//evil.example/phish');
			} catch (err) {
				threw = String(err);
			}
			return {
				before,
				after: location.href,
				current: window.Ashlar.router.current(),
				threw
			};
		});

		assert(res.threw === null, `router.navigate() threw unexpectedly: ${res.threw}`);
		assert(res.before === res.after, 'location.href unchanged after unsafe router.navigate()');
		assert(res.current === null, 'router.current() remains null (no routes mounted / no navigation occurred)');
	});

	if (failures.length) {
		throw new Error(`${failures.length} section(s) failed:\n- ` + failures.join('\n- '));
	}
});
