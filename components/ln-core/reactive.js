import { beginRound, noteRound } from './loop-watch.js';

// ─── Render Batcher ────────────────────────────────────────

export function createBatcher(renderFn, afterRender) {
	let pending = false;

	return function schedule() {
		if (pending) return;
		pending = true;
		queueMicrotask(function () {
			pending = false;
			const round = beginRound();
			if (round) noteRound(round, renderFn, '');
			renderFn();
			if (afterRender) afterRender();
		});
	};
}

if (typeof window !== 'undefined') {
	window.lnCore = window.lnCore || {};
	window.lnCore.createBatcher = createBatcher;
}
