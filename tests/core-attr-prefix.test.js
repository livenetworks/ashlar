import test from 'node:test';
import assert from 'node:assert/strict';

import { registerComponent } from '../components/core/index.js';
import { setupAttrObserver, makeHost } from './_attr-observer-env.js';

const Noop = function (dom) { this.dom = dom; };

test('two prefixes on one page: each declared effect runs for its own component only', () => {
	const env = setupAttrObserver();
	try {
		const log = [];
		registerComponent('data-app-box', 'appBox', Noop, 'app-box', {
			attributes: {
				'data-app-box': { type: 'marker' },
				'data-app-qty': { type: 'string', effect: el => log.push('app:' + el.getAttribute('data-app-qty')) }
			}
		});
		registerComponent('data-crm-box', 'crmBox', Noop, 'crm-box', {
			attributes: {
				'data-crm-box': { type: 'marker' },
				'data-crm-qty': { type: 'string', effect: el => log.push('crm:' + el.getAttribute('data-crm-qty')) }
			}
		});
		const app = makeHost({ 'data-app-box': '' }, 'appBox');
		const crm = makeHost({ 'data-crm-box': '' }, 'crmBox');

		env.fire([app.write('data-app-qty', '2'), crm.write('data-crm-qty', '3')]);
		assert.deepEqual(log, ['app:2', 'crm:3']);

		// A name declared by the other component, on a host that has no such instance, runs nothing.
		env.fire([app.write('data-crm-qty', '9'), crm.write('data-app-qty', '9')]);
		assert.deepEqual(log, ['app:2', 'crm:3']);
	} finally {
		env.restore();
	}
});

test('an undeclared project attribute runs nothing', () => {
	const env = setupAttrObserver();
	try {
		const log = [];
		registerComponent('data-app-box', 'appBox', Noop, 'app-box', {
			attributes: {
				'data-app-box': { type: 'marker' },
				'data-app-qty': { type: 'string', effect: () => log.push('qty') }
			}
		});
		const app = makeHost({ 'data-app-box': '' }, 'appBox');
		env.fire([app.write('data-app-other', '1')]);
		assert.deepEqual(log, []);
	} finally {
		env.restore();
	}
});

test('a data-ashlar effect still runs', () => {
	const env = setupAttrObserver();
	try {
		const log = [];
		registerComponent('data-ashlar-pfx', 'ashlarPfx', Noop, 'ashlar-pfx', {
			attributes: {
				'data-ashlar-pfx': { type: 'marker' },
				'data-ashlar-pfx-mode': { type: 'string', effect: () => log.push('mode') }
			}
		});
		const host = makeHost({ 'data-ashlar-pfx': '' }, 'ashlarPfx');
		env.fire([host.write('data-ashlar-pfx-mode', 'a')]);
		assert.deepEqual(log, ['mode']);
	} finally {
		env.restore();
	}
});

test('a native name never reaches an effect; extraAttributes plus onAttributeChange still serves it', () => {
	const env = setupAttrObserver();
	try {
		const calls = [];
		registerComponent('data-app-dt', 'appDt', Noop, 'app-dt', {
			attributes: {
				'data-app-dt': { type: 'marker' },
				'datetime': { type: 'string', effect: () => calls.push('effect') }
			},
			extraAttributes: ['datetime'],
			onAttributeChange: () => calls.push('legacy')
		});
		const host = makeHost({ 'data-app-dt': '' }, 'appDt');
		env.fire([host.write('datetime', '2026-01-01')]);
		assert.deepEqual(calls, ['legacy']);
	} finally {
		env.restore();
	}
});

test('a name declared as an effect and listed in extraAttributes runs each declared reaction once', () => {
	const env = setupAttrObserver();
	try {
		const calls = [];
		registerComponent('data-app-mix', 'appMix', Noop, 'app-mix', {
			attributes: {
				'data-app-mix': { type: 'marker' },
				'data-app-mode': { type: 'string', effect: () => calls.push('effect') }
			},
			extraAttributes: ['data-app-mode'],
			onAttributeChange: () => calls.push('legacy')
		});
		const host = makeHost({ 'data-app-mix': '' }, 'appMix');
		env.fire([host.write('data-app-mode', 'a')]);
		// Two reactions were declared, so two run. One function pointed at both runs twice (time, date, number do this).
		assert.deepEqual(calls, ['effect', 'legacy']);
	} finally {
		env.restore();
	}
});

test('an unscoped onAttrChange stays limited to data-ashlar names', () => {
	const env = setupAttrObserver();
	try {
		const seen = [];
		registerComponent('data-ashlar-wild', 'ashlarWild', Noop, 'ashlar-wild', { onAttrChange: (el, name) => seen.push(name) });
		const host = makeHost({ 'data-ashlar-wild': '' }, 'ashlarWild');
		env.fire([host.write('data-ashlar-wild-x', '1'), host.write('data-app-x', '1')]);
		assert.deepEqual(seen, ['data-ashlar-wild-x']);
	} finally {
		env.restore();
	}
});

test('onAttrChange with a table reaches the declared names of any data- prefix', () => {
	const env = setupAttrObserver();
	try {
		const seen = [];
		registerComponent('data-app-tab', 'appTab', Noop, 'app-tab', {
			attributes: {
				'data-app-tab': { type: 'marker' },
				'data-app-active': { type: 'string' }
			},
			onAttrChange: (el, name) => seen.push(name)
		});
		const host = makeHost({ 'data-app-tab': '' }, 'appTab');
		env.fire([host.write('data-app-active', '1'), host.write('data-app-undeclared', '1')]);
		assert.deepEqual(seen, ['data-app-active']);
	} finally {
		env.restore();
	}
});

test('the debug sink logs a declared project attribute and not an undeclared one', () => {
	const sunk = [];
	const env = setupAttrObserver({ sink: (kind, name) => sunk.push(kind + ':' + name) });
	try {
		registerComponent('data-app-box', 'appBox', Noop, 'app-box', {
			attributes: {
				'data-app-box': { type: 'marker' },
				'data-app-qty': { type: 'string', effect: () => {} }
			}
		});
		const app = makeHost({ 'data-app-box': '' }, 'appBox');
		env.fire([app.write('data-app-qty', '2'), app.write('data-app-other', '2')]);
		assert.deepEqual(sunk, ['attr:data-app-qty']);
	} finally {
		env.restore();
	}
});

test('1,000 irrelevant title mutations trigger zero body.querySelector or element.getAttribute calls', () => {
	const env = setupAttrObserver();
	try {
		let queryScans = 0;
		let attrReads = 0;
		globalThis.document.body.querySelector = () => {
			queryScans++;
			return null;
		};
		registerComponent('data-ashlar-probe', 'ashlarProbe', Noop, 'ashlar-probe', {
			attributes: {
				'data-ashlar-probe': { type: 'enum', values: ['a', 'b'], fallback: 'a' }
			}
		});
		queryScans = 0;
		const host = makeHost({ 'data-ashlar-probe': 'a' }, 'ashlarProbe');
		const origGet = host.getAttribute;
		host.getAttribute = name => {
			attrReads++;
			return origGet(name);
		};
		const records = [];
		for (let i = 0; i < 1000; i++) {
			records.push(host.write('title', 'tip-' + i));
		}
		env.fire(records);
		assert.equal(queryScans, 0, 'observer must not scan document.body for [data-ashlar-debug] on undeclared attributes');
		assert.equal(attrReads, 0, 'observer must bail out before reading DOM attributes on undeclared mutations');
	} finally {
		env.restore();
	}
});
