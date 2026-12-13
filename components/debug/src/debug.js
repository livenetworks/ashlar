import { registerComponent } from '../../core/index.js';
import { verifyDOM, scheduleVerification } from './debug-verifier.js';
import { ensureDebugGate, refreshDebugHosts } from './gate.js';

(function () {
	const DOM_SELECTOR = 'data-ashlar-debug';
	const DOM_ATTRIBUTE = 'ashlarDebug';

	if (typeof window !== 'undefined' && window.Ashlar && window.Ashlar[DOM_ATTRIBUTE] !== undefined) return;

	// ─── Attribute Contract (SSOT) ──────────────────────────
	const ATTRIBUTES = {
		'data-ashlar-debug': { type: 'marker', description: 'Enables developer diagnostics overlay, live validation badges, and inspection logging' }
	};

	ensureDebugGate();

	function AshlarDebug(dom) {
		this.dom = dom;
		scheduleVerification(dom);
		refreshDebugHosts();
		return this;
	}

	AshlarDebug.prototype.verify = function (rootDom, options) {
		return verifyDOM(rootDom || (this.dom ? this.dom.ownerDocument || this.dom : document), options);
	};

	AshlarDebug.prototype.destroy = function () {
		delete this.dom[DOM_ATTRIBUTE];
		refreshDebugHosts();
	};

	const _ctor = registerComponent(DOM_SELECTOR, DOM_ATTRIBUTE, AshlarDebug, 'ashlar-debug', {
		attributes: ATTRIBUTES,
		onInit: (node) => scheduleVerification(node),
		onSubtreeChange: (host) => scheduleVerification(host)
	});

	// registerComponent assigns window.Ashlar[DOM_ATTRIBUTE] = constructor, so the
	// static API hangs off that constructor.
	_ctor.verify = function (rootDom, options) {
		return verifyDOM(rootDom || document, options);
	};

	_ctor.schedule = function (rootDom, delay, callback) {
		return scheduleVerification(rootDom || document, delay, callback);
	};
})();

export { verifyDOM, scheduleVerification };
