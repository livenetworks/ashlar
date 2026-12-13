import test from 'node:test';
import assert from 'node:assert/strict';

import { createWindowCache } from '../components/ln-core/window-cache.js';
import { setTimeout as wait } from 'node:timers/promises';

test('a small cache retains its rendered range across oversized pages and configuration changes', async () => {
	const requests = [];
	const rendered = [195, 255];
	const ingest = (offset, limit) => cache.ingest({
		data: Array.from({ length: limit }, (_, i) => offset + i),
		offset,
		total: 700,
		filtered: 700,
		queryGen: cache.queryGen
	});
	const cache = createWindowCache({
		windowSize: 100,
		pageSize: 200,
		threshold: 200,
		fetchDebounce: 0,
		requestPage(query, offset, limit) {
			requests.push([offset, limit]);
			ingest(offset, limit);
		}
	});
	try {
		cache.requestInitial();
		cache.ensure(0, 60);
		await wait(10);
		assert.deepEqual(requests, [[0, 200]]);

		for (let i = 0; i < 4; i++) {
			cache.ensure(...rendered);
			await wait(10);
		}
		assert.deepEqual(requests, [[0, 200], [0, 200], [200, 200]]);
		assert.equal(cache.size, 100);
		for (let i = rendered[0]; i < rendered[1]; i++) assert.equal(cache.get(i), i);

		cache.configure({ windowSize: 30, pageSize: 150, threshold: 300 });
		await wait(10);
		assert.equal(cache.size, 60);
		for (let i = rendered[0]; i < rendered[1]; i++) assert.equal(cache.get(i), i);
		assert.equal(requests.length, 3);

		// Move to a range crossing a page boundary in the new geometry.
		for (let i = 0; i < 4; i++) {
			cache.ensure(425, 475);
			await wait(10);
		}
		assert.deepEqual(requests.slice(3), [[300, 150], [450, 150]]);
		assert.equal(cache.size, 50);
		for (let i = 425; i < 475; i++) assert.equal(cache.get(i), i);
	} finally {
		cache.destroy();
	}
});

test('createWindowCache requests initial page, ingests records, and drops stale queryGen responses', () => {
	const requests = [];
	let changeCount = 0;

	const cache = createWindowCache({
		windowSize: 10,
		pageSize: 5,
		threshold: 2,
		fetchDebounce: 0,
		requestPage(query, offset, limit) {
			requests.push({ query, offset, limit, queryGen: cache.queryGen });
		},
		onChange() {
			changeCount++;
		}
	});

	cache.requestInitial({ sort: null, filters: {}, search: '' });
	assert.equal(requests.length, 1);
	assert.equal(requests[0].offset, 0);
	assert.equal(requests[0].limit, 5);
	assert.equal(requests[0].queryGen, 0);

	// Stale generation is ignored
	const rejectedStale = cache.ingest({
		data: [{ id: 99 }],
		offset: 0,
		total: 20,
		filtered: 20,
		queryGen: 999
	});
	assert.equal(rejectedStale, false);
	assert.equal(cache.size, 0);

	// Matching generation is ingested
	const accepted = cache.ingest({
		data: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
		offset: 0,
		total: 20,
		filtered: 15,
		queryGen: 0
	});
	assert.equal(accepted, true);
	assert.equal(cache.size, 5);
	assert.equal(cache.grandTotal, 20);
	assert.equal(cache.logicalTotal, 15);
	assert.deepEqual(cache.get(0), { id: 1 });
	assert.deepEqual(cache.get(4), { id: 5 });
	assert.equal(cache.has(5), false);
	assert.equal(changeCount, 1);
});

test('createWindowCache implements stale-while-revalidate on invalidate and LRU eviction over windowSize', () => {
	const requests = [];
	const cache = createWindowCache({
		windowSize: 4,
		pageSize: 2,
		threshold: 0,
		fetchDebounce: 0,
		requestPage(query, offset, limit) {
			requests.push({ query, offset, limit, queryGen: cache.queryGen });
		}
	});

	cache.requestInitial({ sort: null, filters: {}, search: '' });
	cache.ingest({
		data: [{ id: 1 }, { id: 2 }],
		offset: 0,
		total: 10,
		filtered: 10,
		queryGen: 0
	});
	cache.ingest({
		data: [{ id: 3 }, { id: 4 }],
		offset: 2,
		total: 10,
		filtered: 10,
		queryGen: 0
	});
	assert.equal(cache.size, 4);

	// Touch rows 0 and 1 via ensure(0, 2) so rows 2 and 3 become least-recently-used
	cache.ensure(0, 2);

	// Ingesting page at offset 4 exceeds windowSize (4) -> evicts indices 2 and 3
	cache.ingest({
		data: [{ id: 5 }, { id: 6 }],
		offset: 4,
		total: 10,
		filtered: 10,
		queryGen: 0
	});
	assert.equal(cache.size, 4);
	assert.equal(cache.has(0), true);
	assert.equal(cache.has(1), true);
	assert.equal(cache.has(2), false);
	assert.equal(cache.has(3), false);
	assert.equal(cache.has(4), true);
	assert.equal(cache.has(5), true);

	// Invalidate bumps queryGen and keeps old rows visible until first new response arrives
	cache.invalidate({ sort: null, filters: {}, search: 'new' });
	assert.equal(cache.queryGen, 1);
	assert.equal(cache.has(0), true); // Still resident during stale-while-revalidate

	cache.ingest({
		data: [{ id: 101 }, { id: 102 }],
		offset: 0,
		total: 10,
		filtered: 2,
		queryGen: 1
	});
	assert.equal(cache.size, 2);
	assert.deepEqual(cache.get(0), { id: 101 });
	assert.equal(cache.has(4), false); // Stale rows cleared on swap
});
