import test from 'node:test';
import assert from 'node:assert/strict';

import {
	isUnsafeAttrName,
	isUrlAttr,
	isSafeUrl,
	shouldInterceptLink,
	fill,
	fillTemplate,
	compileTokens,
	applyTokens
} from '../components/core/index.js';

function makeEl(attrsObj = {}, tagName = 'A') {
	const attrs = Object.assign(Object.create(null), attrsObj);
	const el = {
		nodeType: 1,
		tagName,
		textContent: '',
		attributes: [],
		childNodes: [],
		hasAttribute: k => k in attrs,
		getAttribute: k => (k in attrs ? attrs[k] : null),
		setAttribute: (k, v) => {
			attrs[k] = String(v);
			syncAttributesList();
		},
		removeAttribute: k => {
			delete attrs[k];
			syncAttributesList();
		},
		querySelector: () => null,
		querySelectorAll: () => [],
		closest: () => null
	};
	function syncAttributesList() {
		el.attributes = Object.keys(attrs).map(name => ({ name, value: attrs[name] }));
	}
	syncAttributesList();
	return el;
}

function makeRootFor(selectorMap) {
	return {
		nodeType: 1,
		attributes: [],
		querySelector: () => null,
		querySelectorAll: sel => selectorMap[sel] || []
	};
}

function makeTreeWalkerEnv(textNodes) {
	const origDoc = globalThis.document;
	const origNodeFilter = globalThis.NodeFilter;
	globalThis.NodeFilter = { SHOW_TEXT: 4 };
	globalThis.document = {
		createTreeWalker: () => {
			let idx = -1;
			return {
				currentNode: null,
				nextNode() {
					idx++;
					if (idx < textNodes.length) {
						this.currentNode = textNodes[idx];
						return true;
					}
					return false;
				}
			};
		}
	};
	return () => {
		globalThis.document = origDoc;
		globalThis.NodeFilter = origNodeFilter;
	};
}

test('isUnsafeAttrName blocks on* event handlers and srcdoc regardless of case', () => {
	for (const name of ['onclick', 'ONERROR', 'OnLoad', 'onmouseover', ' onfocus ', 'srcdoc', 'SRCDOC']) {
		assert.equal(isUnsafeAttrName(name), true, `expected unsafe: ${name}`);
	}
	for (const name of ['href', 'src', 'class', 'data-onclick', 'data-ashlar-action', 'title', 'value']) {
		assert.equal(isUnsafeAttrName(name), false, `expected safe: ${name}`);
	}
});

test('isUrlAttr identifies URL-bearing attributes without matching data-*', () => {
	for (const name of ['href', 'HREF', 'src', 'action', 'formaction', 'xlink:href', 'poster', 'data']) {
		assert.equal(isUrlAttr(name), true, `expected URL attr: ${name}`);
	}
	for (const name of ['data-href', 'data-src', 'class', 'title', 'value', 'id']) {
		assert.equal(isUrlAttr(name), false, `expected non-URL attr: ${name}`);
	}
});

test('isSafeUrl rejects javascript:, vbscript:, data:text/html, and SVG data URLs while preserving safe and relative URLs', () => {
	const unsafe = [
		'javascript:alert(1)',
		'JaVaScRiPt:alert(1)',
		' \t\njava\r\nscript:alert(1)',
		'\u0001javascript:alert(1)',
		'vbscript:msgbox(1)',
		'data:text/html,<script>alert(1)</script>',
		'data:image/svg+xml,<svg onload=alert(1)>'
	];
	for (const url of unsafe) {
		assert.equal(isSafeUrl(url, 'href'), false, `href should reject: ${JSON.stringify(url)}`);
		assert.equal(isSafeUrl(url, 'src'), false, `src should reject: ${JSON.stringify(url)}`);
	}
	for (const attr of ['href', 'src', 'poster']) {
		assert.equal(isSafeUrl(' \tBlOb:https://example.com/123', attr), false, `blob should be refused in ${attr}`);
	}
	assert.equal(isSafeUrl('data:image/png;base64,iVBORw0KGgo=', 'href'), false);

	const safe = [
		'',
		null,
		undefined,
		'/users/42',
		'tables.html',
		'./sub/page:1',
		'?q=a:b',
		'#section-1',
		'https://example.com/docs?id=1#top',
		'http://localhost/ln-ashlar/',
		'mailto:contact@example.com',
		'tel:+389-70-123-456'
	];
	for (const url of safe) {
		assert.equal(isSafeUrl(url, 'href'), true, `href should allow: ${JSON.stringify(url)}`);
	}
	assert.equal(isSafeUrl('data:image/png;base64,iVBORw0KGgo=', 'src'), true);
	assert.equal(isSafeUrl('data:image/webp;base64,UklGRg==', 'poster'), true);
});

test('shouldInterceptLink refuses javascript:, vbscript:, and data: hrefs', () => {
	const origWin = globalThis.window;
	globalThis.window = { location: { hostname: 'localhost' } };
	try {
		const clickEvent = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
		for (const href of ['javascript:alert(1)', ' \tJaVaScRiPt:void(0)', 'vbscript:msgbox(1)', 'data:text/html,<script>1</script>']) {
			const anchor = makeEl({ href });
			anchor.hostname = '';
			assert.equal(shouldInterceptLink(clickEvent, anchor), false, `should not intercept ${href}`);
		}
		const ok = makeEl({ href: '/users/1' });
		ok.hostname = 'localhost';
		assert.equal(shouldInterceptLink(clickEvent, ok), true);
	} finally {
		globalThis.window = origWin;
	}
});

test('shouldInterceptLink enforces case-insensitive non-HTTP, target, and full-origin checks', () => {
	const origWin = globalThis.window;
	globalThis.window = {
		location: {
			origin: 'http://localhost',
			href: 'http://localhost/app/page',
			hostname: 'localhost'
		}
	};
	try {
		const clickEvent = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
		for (const href of ['MAILTO:info@example.com', ' mailto:info@example.com', 'TEL:+38970123456']) {
			assert.equal(shouldInterceptLink(clickEvent, makeEl({ href })), false, `should not intercept ${href}`);
		}
		for (const target of ['_blank', '_BLANK', '_top', '_parent', 'preview-frame']) {
			assert.equal(shouldInterceptLink(clickEvent, makeEl({ href: '/users/1', target })), false, `should not intercept target=${target}`);
		}
		for (const target of ['_self', '_SELF']) {
			assert.equal(shouldInterceptLink(clickEvent, makeEl({ href: '/users/1', target })), true, `should intercept target=${target}`);
		}
		for (const href of ['//evil.com/path', 'https://localhost/path', 'http://localhost:8080/path']) {
			assert.equal(shouldInterceptLink(clickEvent, makeEl({ href })), false, `should not intercept cross-origin ${href}`);
		}
		assert.equal(shouldInterceptLink(clickEvent, makeEl({ href: '/users/1' })), true);
		assert.equal(shouldInterceptLink(clickEvent, makeEl({ href: 'http://localhost/users/1' })), true);
	} finally {
		globalThis.window = origWin;
	}
});

test('fill() blocks on* and srcdoc attributes and strips unsafe URLs in data-ashlar-attr', () => {
	const origWin = globalThis.window;
	const origWarn = console.warn;
	const warns = [];
	globalThis.window = { Ashlar: { debug: true } };
	console.warn = (msg) => warns.push(msg);

	try {
		const btn = makeEl({ 'data-ashlar-attr': 'onclick:handler, onmouseover:hover, srcdoc:doc, title:label' }, 'BUTTON');
		const link = makeEl({ 'data-ashlar-attr': 'href:url, data-id:id', href: 'https://safe.example/initial' }, 'A');
		const img = makeEl({ 'data-ashlar-attr': 'src:avatar' }, 'IMG');
		const root = makeRootFor({ '[data-ashlar-attr]': [btn, link, img] });

		fill(root, {
			handler: 'alert(1)',
			hover: 'alert(2)',
			doc: '<script>alert(3)</script>',
			label: 'Safe title',
			url: ' \tJaVaScRiPt:alert(1)',
			id: '42',
			avatar: 'data:image/svg+xml,<svg onload=alert(1)>'
		});

		assert.equal(btn.hasAttribute('onclick'), false);
		assert.equal(btn.hasAttribute('onmouseover'), false);
		assert.equal(btn.hasAttribute('srcdoc'), false);
		assert.equal(btn.getAttribute('title'), 'Safe title');
		assert.equal(link.hasAttribute('href'), false, 'stale href removed when unsafe URL provided');
		assert.equal(link.getAttribute('data-id'), '42');
		assert.equal(img.hasAttribute('src'), false, 'svg data URL blocked on img src');
		assert.ok(warns.length >= 4, 'dev warnings emitted for blocked bindings');

		// Restores safe URLs on subsequent fill
		fill(root, {
			url: 'https://safe.example/next',
			avatar: 'data:image/png;base64,iVBORw0KGgo='
		});
		assert.equal(link.getAttribute('href'), 'https://safe.example/next');
		assert.equal(img.getAttribute('src'), 'data:image/png;base64,iVBORw0KGgo=');
	} finally {
		console.warn = origWarn;
		globalThis.window = origWin;
	}
});

test('fillTemplate() refuses on* interpolation and removes unsafe URL attributes while keeping text nodes literal', () => {
	const link = makeEl({ href: '{{ url }}', title: '{{ title }}' }, 'A');
	const btn = makeEl({ onclick: 'handle({{ id }})', 'data-id': '{{ id }}' }, 'BUTTON');
	const textNode = { textContent: 'Hello {{ name }}', nodeValue: 'Hello {{ name }}', parentNode: { childNodes: [] } };
	const clone = {
		nodeType: 11,
		querySelectorAll: () => [link, btn]
	};
	const restore = makeTreeWalkerEnv([textNode], [link, btn]);
	try {
		fillTemplate(clone, {
			url: 'javascript:alert(1)',
			title: 'Item',
			id: '1);alert(1);//',
			name: '<img src=x onerror=alert(1)>'
		});
		assert.equal(link.hasAttribute('href'), false);
		assert.equal(link.getAttribute('title'), 'Item');
		assert.equal(btn.getAttribute('onclick'), 'handle({{ id }})', 'onclick attribute left uninterpolated');
		assert.equal(btn.getAttribute('data-id'), '1);alert(1);//');
		assert.equal(textNode.textContent, 'Hello <img src=x onerror=alert(1)>');
	} finally {
		restore();
	}
});

test('compileTokens() and applyTokens() skip on* attributes and remove/restore URLs safely across row reuse', () => {
	const link = makeEl({ href: '{{ url }}' }, 'A');
	const btn = makeEl({ onclick: 'run({{ id }})' }, 'BUTTON');
	const root = {
		nodeType: 1,
		attributes: [],
		querySelectorAll: () => [link, btn]
	};
	const restore = makeTreeWalkerEnv([], [link, btn]);
	try {
		const bindings = compileTokens(root);
		assert.equal(bindings.attrs.length, 1);
		assert.equal(bindings.attrs[0].name, 'href');

		applyTokens(bindings, { url: '/items/1', id: 1 });
		assert.equal(link.getAttribute('href'), '/items/1');

		applyTokens(bindings, { url: '\u0007javascript:alert(1)', id: 2 });
		assert.equal(link.hasAttribute('href'), false);
		assert.equal(btn.getAttribute('onclick'), 'run({{ id }})');

		// Reused row with a safe record restores href cleanly
		applyTokens(bindings, { url: '/items/3', id: 3 });
		assert.equal(link.getAttribute('href'), '/items/3');
	} finally {
		restore();
	}
});
