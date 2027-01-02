// ─── Virtual Scroll ────────────────────────────────────────
//
// What scrolling means for a list and a table alike: which elements scroll the rows, which part
// of the rows is visible, when to render again, and which records belong in the DOM. Measuring a
// row, building rows, the spacers and the window cache stay in the component.

// Above this many records a component renders only the rows near the visible area.
export const VIRTUAL_THRESHOLD = 200;
// Rows kept on each side of the visible area.
export const BUFFER_ROWS = 15;

/**
 * Which records belong in the DOM, and the height of the rows left out above and below them.
 * The number of rows does not change with the position, except next to the end.
 * @param {number} offset - how far the first row is scrolled past the top of the visible area
 * @param {number} viewportHeight
 * @param {number} rowHeight - from the top of one row to the top of the next
 * @param {number} totalCount
 * @param {number} [bufferRows]
 * @param {number} [columns] - records in one row
 * @returns {{ start: number, end: number, topPadding: number, bottomPadding: number }}
 */
export function calculateVirtualWindow(offset, viewportHeight, rowHeight, totalCount, bufferRows = BUFFER_ROWS, columns = 1) {
	if (totalCount <= 0 || rowHeight <= 0) {
		return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
	}

	const totalRows = Math.ceil(totalCount / columns);
	const firstVisible = Math.min(totalRows, Math.floor(Math.max(0, offset) / rowHeight));
	const firstRow = Math.max(0, firstVisible - bufferRows);
	const lastRow = Math.min(totalRows, firstRow + Math.ceil(viewportHeight / rowHeight) + 2 * bufferRows);

	return {
		start: firstRow * columns,
		end: Math.min(totalCount, lastRow * columns),
		topPadding: firstRow * rowHeight,
		bottomPadding: (totalRows - lastRow) * rowHeight
	};
}

// The elements that can scroll `el` vertically, innermost first. The window is not among them.
function _findScrollers(el) {
	const scrollers = [];
	for (let p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
		const cs = getComputedStyle(p);
		if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') scrollers.push(p);
		// A fixed element, such as an open dialog, does not move with its DOM ancestors.
		if (cs.position === 'fixed') break;
	}
	return scrollers;
}

/**
 * Runs `write` and leaves every scroller of `el` where it was. For renders outside virtual
 * scrolling: the browser anchors to a row that stays in the DOM and would follow it to its new place.
 * @param {HTMLElement} el
 * @param {Function} write
 */
export function keepScrollPosition(el, write) {
	const scrollers = _findScrollers(el).concat(document.scrollingElement);
	const tops = scrollers.map(function (s) { return s.scrollTop; });
	write();
	scrollers.forEach(function (s, i) { s.scrollTo({ top: tops[i], behavior: 'instant' }); });
}

/**
 * Follows the scrolling and the size of everything the rows are seen through.
 * @param {Object} config
 * @param {HTMLElement} config.host - the component's element
 * @param {HTMLElement} config.body - the element that holds the rows
 * @param {HTMLElement} [config.from] - where the search for scrollers starts
 * @param {Function} config.onFrame - render; at most once per animation frame
 * @param {Function} config.onResize - the rows may have a new height; runs right before onFrame
 * @returns {{ metrics: Function, scrollBy: Function, schedule: Function, destroy: Function }}
 */
export function createVirtualScroll({ host, body, from = body, onFrame, onResize }) {
	let scrollers = [];
	let unanchored = [];
	let width = host.offsetWidth;
	let resized = false;
	let frameId = null;
	const observer = new ResizeObserver(_schedule);

	function _schedule() {
		if (frameId === null) frameId = requestAnimationFrame(_frame);
	}

	function _onWindowResize() {
		resized = true;
		_schedule();
	}

	function _frame() {
		frameId = null;
		const before = width;
		width = host.offsetWidth;
		// A hidden host has nothing to measure. When it is shown, its width has changed.
		if (!width) return;
		if (resized || width !== before) {
			resized = false;
			_unfollow();
			_follow();
			onResize();
		}
		onFrame();
	}

	function _follow() {
		scrollers = _findScrollers(from);
		scrollers.concat(window).forEach(function (s) { s.addEventListener('scroll', _schedule, { passive: true }); });
		scrollers.concat(host).forEach(function (el) { observer.observe(el); });

		// Rows stay in the DOM while the spacer above them changes height. The browser would anchor to
		// such a row and scroll by the difference, which moves the window again, without end.
		// Elements outside the host are not touched: another component may share them.
		unanchored = scrollers.filter(function (s) { return s !== host && host.contains(s); }).concat(host)
			.map(function (el) { return { el: el, value: el.style.overflowAnchor }; });
		unanchored.forEach(function (u) { u.el.style.overflowAnchor = 'none'; });
	}

	function _unfollow() {
		scrollers.concat(window).forEach(function (s) { s.removeEventListener('scroll', _schedule); });
		observer.disconnect();
		unanchored.forEach(function (u) { u.el.style.overflowAnchor = u.value; });
	}

	_follow();
	window.addEventListener('resize', _onWindowResize, { passive: true });

	return {
		// `offset`: how far the first row is scrolled past the top of the visible area; negative while
		// it is below that top. `height`: the height of the visible area.
		metrics: function () {
			const boxes = scrollers.map(function (s) {
				return { top: s.getBoundingClientRect().top + s.clientTop, height: s.clientHeight };
			});
			boxes.push({ top: 0, height: window.innerHeight });
			// An outer box shows at most its own height of the box inside it. Where the two do not meet,
			// the nearest part is taken: a scroller below the fold has its rows before it comes into view.
			const area = boxes.reduce(function (inner, outer) {
				const height = Math.min(inner.height, outer.height);
				const lowest = inner.top + inner.height - height;
				return { top: Math.max(inner.top, Math.min(outer.top, lowest)), height: height };
			});
			const firstRowTop = body.getBoundingClientRect().top + body.clientTop - body.scrollTop;
			return { offset: area.top - firstRowTop, height: area.height };
		},

		// Scrolls the innermost element that has something to scroll.
		scrollBy: function (delta) {
			const scroller = scrollers.find(function (s) { return s.scrollHeight > s.clientHeight; }) || window;
			scroller.scrollBy({ top: delta, behavior: 'instant' });
		},

		// Asks for a frame after a change that neither scrolls nor resizes a box, such as rows with a new height.
		schedule: _schedule,

		destroy: function () {
			_unfollow();
			window.removeEventListener('resize', _onWindowResize);
			if (frameId !== null) cancelAnimationFrame(frameId);
		}
	};
}
