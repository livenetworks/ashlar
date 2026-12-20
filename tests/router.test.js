import test from 'node:test';
import assert from 'node:assert/strict';

import { planRegions, normalizeBase, stripBase, toAbsoluteUrl, resolveNavigationTarget } from '../components/router/src/router-model.js';

function makeMatch(templateNode) {
	return { route: { templateNode }, params: {} };
}

test('planRegions: only an auxiliary region matches', () => {
	const tpl = {};
	const el = {};
	const descriptors = [
		{ regionKey: '__primary__', match: null, targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null },
		{ regionKey: 'side', match: makeMatch(tpl), targetEl: el, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null }
	];
	const plan = planRegions(descriptors, { hasPrimaryRegion: false });
	assert.equal(plan.notFound, false);
	assert.equal(plan.swaps.length, 1);
	assert.equal(plan.swaps[0].regionKey, 'side');
});

test('planRegions: primary missing match when primary region exists → notFound', () => {
	const descriptors = [
		{ regionKey: '__primary__', match: null, targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null },
		{ regionKey: 'side', match: makeMatch({}), targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null }
	];
	const plan = planRegions(descriptors, { hasPrimaryRegion: true, primaryMatch: null });
	assert.equal(plan.notFound, true);
});

test('planRegions: unmatched region without keep clears', () => {
	const el = {};
	const descriptors = [
		{ regionKey: 'side', match: makeMatch({}), targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null },
		{ regionKey: 'aux', match: null, targetEl: el, hasKeep: false, hasHydrate: false, hasChildren: true, mountedTemplate: null }
	];
	const plan = planRegions(descriptors);
	assert.equal(plan.clears.length, 1);
	assert.equal(plan.clears[0].targetEl, el);
});

test('planRegions: unmatched region with keep does not clear', () => {
	const el = {};
	const descriptors = [
		{ regionKey: 'side', match: makeMatch({}), targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null },
		{ regionKey: 'aux', match: null, targetEl: el, hasKeep: true, hasHydrate: false, hasChildren: true, mountedTemplate: null }
	];
	const plan = planRegions(descriptors);
	assert.deepEqual(plan.clears, []);
});

test('planRegions: keep region with same template already mounted → neither swap nor clear', () => {
	const tpl = {};
	const el = {};
	const descriptors = [
		{ regionKey: 'side', match: makeMatch(tpl), targetEl: el, hasKeep: true, hasHydrate: false, hasChildren: true, mountedTemplate: tpl }
	];
	const plan = planRegions(descriptors);
	assert.deepEqual(plan.swaps, []);
	assert.deepEqual(plan.clears, []);
});

test('planRegions: primary region with keep and same template already mounted → kept', () => {
	const tpl = {};
	const el = {};
	const descriptors = [
		{ regionKey: '__primary__', match: makeMatch(tpl), targetEl: el, hasKeep: true, hasHydrate: false, hasChildren: true, mountedTemplate: tpl },
		{ regionKey: 'side', match: makeMatch({}), targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null }
	];
	const plan = planRegions(descriptors, { hasPrimaryRegion: true, primaryMatch: descriptors[0].match });
	assert.equal(plan.swaps.length, 1);
	assert.equal(plan.swaps[0].regionKey, 'side');
	assert.equal(plan.owner.regionKey, 'side');
});

test('planRegions: primary region always sorted first in swaps', () => {
	const descriptors = [
		{ regionKey: 'side', match: makeMatch({}), targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null },
		{ regionKey: '__primary__', match: makeMatch({}), targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null }
	];
	const plan = planRegions(descriptors, { hasPrimaryRegion: true, primaryMatch: descriptors[1].match });
	assert.equal(plan.swaps[0].regionKey, '__primary__');
	assert.equal(plan.swaps[1].regionKey, 'side');
	assert.equal(plan.owner.regionKey, '__primary__');
});

test('planRegions: auxiliary region with isPending is included in swaps', () => {
	const descriptors = [
		{ regionKey: '__primary__', match: makeMatch({}), targetEl: {}, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null },
		{ regionKey: 'side', match: makeMatch({}), targetEl: null, isPending: true, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null }
	];
	const plan = planRegions(descriptors, { hasPrimaryRegion: true, primaryMatch: descriptors[0].match });
	assert.equal(plan.swaps.length, 2);
	assert.equal(plan.swaps[0].regionKey, '__primary__');
	assert.equal(plan.swaps[1].regionKey, 'side');
});

test('planRegions: descriptor without targetEl and not pending is excluded from swaps and clears', () => {
	const descriptors = [
		{ regionKey: 'side', match: makeMatch({}), targetEl: null, isPending: false, hasKeep: false, hasHydrate: false, hasChildren: false, mountedTemplate: null },
		{ regionKey: 'aux', match: null, targetEl: null, isPending: false, hasKeep: false, hasHydrate: false, hasChildren: true, mountedTemplate: null }
	];
	const plan = planRegions(descriptors);
	assert.deepEqual(plan.swaps, []);
	assert.deepEqual(plan.clears, []);
});

test('planRegions: hydration + hasHydrate + hasChildren skips mount without clearing', () => {
	const el = {};
	const descriptors = [
		{ regionKey: '__primary__', match: makeMatch({}), targetEl: el, hasKeep: false, hasHydrate: true, hasChildren: true, mountedTemplate: null }
	];
	const plan = planRegions(descriptors, { isHydration: true });
	assert.deepEqual(plan.clears, []);
	assert.equal(plan.swaps.length, 1);
	assert.equal(plan.swaps[0].skipMount, true);
});

test('normalizeBase: handles trailing slash, leading slash, empty, root', () => {
	assert.equal(normalizeBase(''), '');
	assert.equal(normalizeBase(null), '');
	assert.equal(normalizeBase('/'), '');
	assert.equal(normalizeBase('/spa/'), '/spa');
	assert.equal(normalizeBase('/spa'), '/spa');
	assert.equal(normalizeBase('spa/'), '/spa');
	assert.equal(normalizeBase('spa'), '/spa');
	assert.equal(normalizeBase('/my/sub/app/'), '/my/sub/app');
});

test('stripBase: strips base prefix from pathname to relative route', () => {
	assert.equal(stripBase('/spa/packages', '/spa'), '/packages');
	assert.equal(stripBase('/spa/packages/', '/spa'), '/packages');
	assert.equal(stripBase('/spa', '/spa'), '/');
	assert.equal(stripBase('/spa/', '/spa'), '/');
	assert.equal(stripBase('/packages', '/spa'), '/packages');
	assert.equal(stripBase('/', '/spa'), '/');
	assert.equal(stripBase('/packages', ''), '/packages');
	assert.equal(stripBase('/packages', null), '/packages');
	assert.equal(stripBase('/my/sub/app/tenants/42', '/my/sub/app'), '/tenants/42');
});

test('toAbsoluteUrl: prepends base URL preserving query and hash', () => {
	assert.equal(toAbsoluteUrl('/packages', '/spa'), '/spa/packages');
	assert.equal(toAbsoluteUrl('packages', '/spa'), '/spa/packages');
	assert.equal(toAbsoluteUrl('/', '/spa'), '/spa/');
	assert.equal(toAbsoluteUrl('', '/spa'), '/spa/');
	assert.equal(toAbsoluteUrl('/spa/packages', '/spa'), '/spa/packages');
	assert.equal(toAbsoluteUrl('/spa/', '/spa'), '/spa/');
	assert.equal(toAbsoluteUrl('/packages?sort=name#modal', '/spa'), '/spa/packages?sort=name#modal');
	assert.equal(toAbsoluteUrl('/packages?sort=name', ''), '/packages?sort=name');
	assert.equal(toAbsoluteUrl('/packages', ''), '/packages');
});

test('resolveNavigationTarget: rejects cross-origin, non-HTTP, unsafe, and opaque-origin URLs', () => {
	assert.deepEqual(resolveNavigationTarget('https://evil.com/users/42', 'http://localhost'), { ok: false, reason: 'cross-origin' });
	assert.deepEqual(resolveNavigationTarget('//evil.com/users/42', 'http://localhost'), { ok: false, reason: 'cross-origin' });
	assert.deepEqual(resolveNavigationTarget('/\t/evil.com/users/42', 'http://localhost'), { ok: false, reason: 'cross-origin' });
	assert.deepEqual(resolveNavigationTarget('http://localhost:8080/users/42', 'http://localhost'), { ok: false, reason: 'cross-origin' });
	assert.deepEqual(resolveNavigationTarget('https://localhost/users/42', 'http://localhost'), { ok: false, reason: 'cross-origin' });
	assert.deepEqual(resolveNavigationTarget('https://localhost/users/42', 'null'), { ok: false, reason: 'cross-origin' });
	assert.deepEqual(resolveNavigationTarget('//evil.com/users/42', 'null'), { ok: false, reason: 'cross-origin' });
	assert.deepEqual(resolveNavigationTarget('javascript:alert(1)', 'http://localhost'), { ok: false, reason: 'unsafe' });
	assert.deepEqual(resolveNavigationTarget('MAILTO:user@example.com', 'http://localhost'), { ok: false, reason: 'non-http' });
	assert.deepEqual(resolveNavigationTarget('TEL:+38970123456', 'http://localhost'), { ok: false, reason: 'non-http' });
});

test('resolveNavigationTarget: normalizes same-origin absolute and relative URLs safely for toAbsoluteUrl', () => {
	const abs = resolveNavigationTarget('http://localhost/spa/packages?sort=asc#top', 'http://localhost');
	assert.deepEqual(abs, { ok: true, relativeUrl: '/spa/packages?sort=asc#top' });
	assert.equal(toAbsoluteUrl(abs.relativeUrl, '/spa'), '/spa/packages?sort=asc#top');

	assert.deepEqual(resolveNavigationTarget('packages', 'http://localhost'), { ok: true, relativeUrl: '/packages' });
	assert.deepEqual(resolveNavigationTarget('/packages', 'http://localhost'), { ok: true, relativeUrl: '/packages' });
	assert.deepEqual(resolveNavigationTarget('', 'http://localhost'), { ok: true, relativeUrl: '/' });
	assert.deepEqual(resolveNavigationTarget('packages', 'null'), { ok: true, relativeUrl: '/packages' });
});
