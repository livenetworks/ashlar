import test from 'node:test';
import assert from 'node:assert/strict';

import { extractManifestData, renderTextManifest } from '../scripts/extract-manifest.mjs';

const schemaMap = new Map([
	['filter', { compName: 'filter', rootAttr: 'data-ashlar-filter', attrs: new Set(['data-ashlar-filter', 'data-ashlar-filter-range', 'data-ashlar-filter-scale']) }],
	['popover', { compName: 'popover', rootAttr: 'data-ashlar-popover', attrs: new Set(['data-ashlar-popover']) }],
	['router', { compName: 'router', rootAttr: 'data-ashlar-router', attrs: new Set(['data-ashlar-router', 'data-ashlar-route']) }]
]);

const html = `
<div data-ashlar-popover id="p">
	<fieldset data-ashlar-filter="docs" data-ashlar-filter-range="number" data-ashlar-filter-scale="1048576" data-ashlar-label="x">
		<legend>Size</legend>
		<input type="number" name="size[min]">
		<input type="number" name="size[max]">
	</fieldset>
</div>
<a href="#docs" data-ashlar-route="/docs">Docs</a>
<template data-ashlar-template="row"><fieldset data-ashlar-filter="t" data-ashlar-filter-range="date"></fieldset></template>`;

test('records schema-declared attributes on a component root element', () => {
	const { componentMap, attrCounts } = extractManifestData([html], schemaMap, 4);

	assert.equal(componentMap.get('[data-ashlar-filter]').totalCount, 2);
	assert.equal(attrCounts.get('data-ashlar-filter-range'), 2);
	assert.equal(attrCounts.get('data-ashlar-filter-scale'), 1);
	assert.match(renderTextManifest(componentMap, attrCounts), /^ {2}data-ashlar-filter-range\s+×2$/m);
});

test('ignores data-ashlar-* attributes no schema declares', () => {
	const { attrCounts } = extractManifestData([html], schemaMap, 4);

	assert.equal(attrCounts.has('data-ashlar-label'), false);
	assert.equal(attrCounts.has('data-ashlar-template'), false);
});

test('lists the attributes under their header in code-unit order, including those of a component without a root', () => {
	const { componentMap, attrCounts } = extractManifestData([html], schemaMap, 4);
	const lines = renderTextManifest(componentMap, attrCounts).split('\n');
	const header = lines.indexOf('атрибути од шемите');
	const names = lines.slice(header + 1).filter(Boolean).map((line) => line.trim().split(/\s+/)[0]);

	assert.notEqual(header, -1);
	assert.deepEqual(names, [
		'data-ashlar-filter',
		'data-ashlar-filter-range',
		'data-ashlar-filter-scale',
		'data-ashlar-popover',
		'data-ashlar-route'
	]);
	assert.equal(componentMap.get('[data-ashlar-router]').totalCount, 0);
	assert.equal(attrCounts.get('data-ashlar-route'), 1);
});
