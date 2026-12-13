import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(readFileSync(resolve(__dirname, 'documents.json'), 'utf8'));

const records = raw.data.map(r => {
	const b = r.file_size;
	const file_size_display = b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(1) + ' KB';
	const dateObj = new Date(r.updated_at * 1000);
	const updated_display = dateObj.toISOString().slice(0, 10);
	let status_badge = 'secondary';
	if (r.status === 'Approved') status_badge = 'success';
	else if (r.status === 'Draft') status_badge = 'info';
	else if (r.status === 'Pending') status_badge = 'warning';
	else if (r.status === 'Rejected') status_badge = 'danger';
	return {
		id: r.id,
		title: r.title,
		department: r.department,
		status: r.status,
		status_badge,
		priority: r.priority,
		owner: r.owner,
		file_size: r.file_size,
		file_size_display,
		updated_at: r.updated_at,
		updated_display
	};
});

// Minified JSON for compact embedding
const jsonSeed = JSON.stringify(records);

const html = `<!-- ashlar-page: title="Table — Injected JSON Seed — Ashlar" h1="Table — Injected JSON Seed" -->

<!-- 3 Table Architectures Comparison Banner -->
<section class="section-card">
	<header><h3>3 Architectural Modes for ashlar-table</h3></header>
	<main>
		<p>Ashlar provides three distinct architectural paradigms for data grids, allowing you to choose the exact trade-off between SEO/initial paint, client memory, and network throughput:</p>
		<ul id="table-modes">
			<li>
				<header><h4>1. SSR Pre-Rendered Table</h4></header>
				<main>
					<p><small>HTML <code>&lt;tr&gt;</code> DOM elements emitted by backend (PHP/Node). Instant initial paint &amp; SEO. Zero client template compile. In-memory DOM sorting &amp; filtering.</small></p>
					<a href="table.html" class="btn btn-sm">View SSR Demo &rarr;</a>
				</main>
			</li>
			<li>
				<header><h4>2. Remote API &amp; Virtual Window</h4></header>
				<main>
					<p><small>Paginates infinite backend data on-demand via <code>ashlar-api-connector</code>. Ideal for huge databases (100k+ records) with server-side SQL/querying.</small></p>
					<a href="table-api.html" class="btn btn-sm">View Remote API Demo &rarr;</a>
				</main>
			</li>
			<li aria-current="page">
				<header><h4>3. Injected JSON Seed (Active)</h4></header>
				<main>
					<p><small>Backend injects 10,000 JSON records directly into <code>&lt;script type="application/json"&gt;</code>. Ingested into <code>ashlar-data-store</code> in 0ms. Rendered via Cheetah/Glide virtual DOM row recycling pool (~35 recycled rows).</small></p>
					<span class="badge success">Active Demo</span>
				</main>
			</li>
		</ul>
	</main>
</section>

<!-- Overview / Philosophy -->
<section class="section-card">
	<header><h3>How Injected Seed + Virtual Row Recycling Works</h3></header>
	<main>
		<p>Unlike traditional client-side SPAs that display loading spinners while fetching remote JSON after mount, the <strong>Injected Seed pattern</strong> allows backend engines (Laravel, Symfony, Django, Rails, Go, ASP.NET) to embed datasets directly into HTML:</p>
		<ol style="margin-bottom: var(--size-md); line-height: 1.7;">
			<li><strong>Zero Network Roundtrip (0ms latency):</strong> 10,000 enterprise records arrive embedded inside <code>&lt;script type="application/json"&gt;</code> nested directly inside <code>&lt;li data-ashlar-data-store&gt;</code> (or externally referenced via <code>data-ashlar-data-store-seed</code>). Zero secondary fetch requests.</li>
			<li><strong>Instant ashlar-data-store Ingestion:</strong> <code>ashlar-data-store</code> automatically parses the JSON, builds query indexes, and immediately serves read queries from memory or IndexedDB.</li>
			<li><strong>Cheetah / Glide-Style DOM Pool:</strong> Instead of creating 10,000 <code>&lt;tr&gt;</code> elements (which consumes 150MB+ of DOM heap and causes catastrophic browser freezing), <code>ashlar-table</code> creates a fixed pool of ~35-60 recycled rows. As the user scrolls, cell texts and attributes update in-place with zero element allocation.</li>
			<li><strong>Sub-Millisecond Search &amp; Sort:</strong> Search keywords and popover filters run against local indices with 0ms network latency.</li>
		</ol>
	</main>
</section>

<!-- Live Telemetry Panel -->
<section class="section-card">
	<header><h3>Live Engine Telemetry</h3></header>
	<main>
		<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--size-sm); text-align: center;">
			<div style="padding: var(--size-sm); background: var(--bg-sunken); border-radius: var(--radius-sm);">
				<div style="font-size: 1.8rem; font-weight: bold; color: var(--color-primary);" id="stat-total-seed">10,000</div>
				<small style="color: var(--fg-muted);">Total Injected Records</small>
			</div>
			<div style="padding: var(--size-sm); background: var(--bg-sunken); border-radius: var(--radius-sm);">
				<div style="font-size: 1.8rem; font-weight: bold; color: var(--color-success);" id="stat-pool-size">~38</div>
				<small style="color: var(--fg-muted);">DOM <code>&lt;tr&gt;</code> Pool Nodes</small>
			</div>
			<div style="padding: var(--size-sm); background: var(--bg-sunken); border-radius: var(--radius-sm);">
				<div style="font-size: 1.8rem; font-weight: bold; color: var(--color-info);" id="stat-network-reqs">0</div>
				<small style="color: var(--fg-muted);">HTTP API Requests</small>
			</div>
			<div style="padding: var(--size-sm); background: var(--bg-sunken); border-radius: var(--radius-sm);">
				<div style="font-size: 1.8rem; font-weight: bold; color: var(--color-warning);" id="stat-query-time">&lt; 1 ms</div>
				<small style="color: var(--fg-muted);">Filter/Search Latency</small>
			</div>
		</div>
	</main>
</section>

<!-- Interactive Table Demo -->
<section data-ashlar-table-coordinator>
	<section class="section-card" data-demo-html>
		<header><h3>Interactive Grid — 10,000 Records with Instant Search, Sort &amp; Filter</h3></header>
		<main>
			<!-- Declarative Injected Data Layer (NO API CONNECTOR) -->
			<ul data-ashlar-data-coordinator="seed-docs" id="seed-table-coordinator" hidden>
				<li data-ashlar-data-store="seed-docs"
				    data-ashlar-data-store-indexes="department,status,priority"
				    data-ashlar-data-store-search-fields="title,department,owner,status,priority"
				    data-ashlar-search=""
				    id="seed-docs">
					<!-- Injected JSON Dataset (10,000 records) nested directly in data-store -->
					<script type="application/json">
${jsonSeed}
					</script>
				</li>
			</ul>

			<section data-ashlar-table="seed-docs"
			         data-ashlar-table-source="seed-docs"
			         data-ashlar-table-selectable
			         id="seed-table"
			         class="data-table-demo"
			         style="max-height: 540px; overflow-y: auto;">
				<table>
					<thead>
						<tr>
							<th colspan="8">
								<div class="ashlar-table__toolbar" style="display: flex; gap: var(--size-md); align-items: center; justify-content: space-between;">
									<div>
										<h4 style="margin: 0;">Injected Documents Grid</h4>
									</div>
									<search aria-label="Search injected records">
										<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
										<input type="search" placeholder="Search 10,000 records instantly (0ms)..." data-ashlar-search-for="seed-docs" data-ashlar-query="search">
										<button type="button" data-ashlar-search-clear aria-label="Clear search">
											<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
										</button>
									</search>
								</div>
							</th>
						</tr>
						<tr>
							<th data-ashlar-table-col-select style="width: 40px;"></th>
							<th data-ashlar-table-col="title">
								Title
								<ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="title" data-ashlar-sort-state="none" data-ashlar-query="sort">
									<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
								</ul>
							</th>
							<th data-ashlar-table-col="department" data-ashlar-table-filter-col="department">
								Department
								<button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="filter-seed-dept" aria-label="Filter department">
									<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
								</button>
								<ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="department" data-ashlar-sort-state="none" data-ashlar-query="sort">
									<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
								</ul>
							</th>
							<th data-ashlar-table-col="status" data-ashlar-table-filter-col="status">
								Status
								<button type="button" data-ashlar-table-col-filter data-ashlar-popover-for="filter-seed-status" aria-label="Filter status">
									<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-filter"></use></svg>
								</button>
								<ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="status" data-ashlar-sort-state="none" data-ashlar-query="sort">
									<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
								</ul>
							</th>
							<th data-ashlar-table-col="priority">
								Priority
								<ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="priority" data-ashlar-sort-state="none" data-ashlar-query="sort">
									<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
								</ul>
							</th>
							<th data-ashlar-table-col="owner">
								Owner
								<ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="owner" data-ashlar-sort-state="none" data-ashlar-query="sort">
									<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
								</ul>
							</th>
							<th data-ashlar-table-col="file_size">
								Size
								<ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="file_size" data-ashlar-sort-state="none" data-ashlar-query="sort">
									<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
								</ul>
							</th>
							<th data-ashlar-table-col="updated_at">
								Updated
								<ul data-ashlar-sort="seed-docs" data-ashlar-sort-field="updated_at" data-ashlar-sort-state="none" data-ashlar-query="sort">
									<li><button type="button" data-ashlar-sort-dir="asc" aria-label="Sort ascending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrows-sort"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="desc" aria-label="Sort descending"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-up"></use></svg></button></li>
									<li><button type="button" data-ashlar-sort-dir="none" aria-label="Remove sort"><svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-arrow-down"></use></svg></button></li>
								</ul>
							</th>
						</tr>
					</thead>
					<tbody data-ashlar-table-body>
					</tbody>
				</table>

				<footer class="ashlar-table__footer" style="display: flex; justify-content: space-between; align-items: center; padding: var(--size-sm) var(--size-md);">
					<p style="margin: 0;">
						<span class="hidden"><span data-ashlar-table-filtered></span> / </span>
						<span data-ashlar-table-total data-ashlar-number></span> items
						<span class="hidden">(<span data-ashlar-table-selected></span> selected)</span>
					</p>
					<span class="badge success" style="font-size: 0.8rem;">0ms In-Memory Engine</span>
				</footer>

				<!-- Row Template for Pool -->
				<template data-ashlar-template="seed-docs-row" data-ashlar-table-row>
					<tr data-ashlar-table-row data-ashlar-table-row-id="{{ id }}">
						<td><input type="checkbox" data-ashlar-table-row-select></td>
						<td><strong>{{ title }}</strong></td>
						<td><span>{{ department }}</span></td>
						<td><span class="badge {{ status_badge }}">{{ status }}</span></td>
						<td><span>{{ priority }}</span></td>
						<td><span>{{ owner }}</span></td>
						<td data-ashlar-value="{{ file_size }}"><span>{{ file_size_display }}</span></td>
						<td data-ashlar-value="{{ updated_at }}"><time datetime="{{ updated_at }}">{{ updated_display }}</time></td>
					</tr>
				</template>

				<!-- Empty State template -->
				<template data-ashlar-table-empty>
					<section data-ashlar-empty-state="no-results" style="padding: var(--size-xl); text-align: center;">
						<svg class="ashlar-icon ashlar-icon--xl" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
						<h3>No matching records found</h3>
						<p>Try refining your search keyword or clearing active popover filters.</p>
						<button type="button" data-ashlar-table-clear-all class="btn">Clear Filters</button>
					</section>
				</template>
			</section>

			<!-- Department filter popover -->
			<div data-ashlar-popover id="filter-seed-dept">
				<ul id="filter-seed-dept-list" data-ashlar-filter="seed-docs" data-ashlar-query="department">
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-reset checked> All</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="IT"> IT</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Finance"> Finance</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Legal"> Legal</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Marketing"> Marketing</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="HR"> HR</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Sales"> Sales</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="department" data-ashlar-filter-value="Operations"> Operations</label></li>
				</ul>
			</div>

			<!-- Status filter popover -->
			<div data-ashlar-popover id="filter-seed-status">
				<ul id="filter-seed-status-list" data-ashlar-filter="seed-docs" data-ashlar-query="status">
					<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-reset checked> All</label>
					<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="Approved"> Approved</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="Draft"> Draft</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="Pending"> Pending</label></li>
					<li><label><input type="checkbox" data-ashlar-filter-key="status" data-ashlar-filter-value="Archived"> Archived</label></li>
				</ul>
			</div>
		</main>
	</section>
</section>

<script>
(function() {
	const table = document.getElementById('seed-table');
	const poolStat = document.getElementById('stat-pool-size');
	const queryStat = document.getElementById('stat-query-time');

	function updateTelemetry() {
		if (!table) return;
		const tbody = table.querySelector('tbody[data-ashlar-table-body]');
		if (tbody) {
			const rows = tbody.querySelectorAll('tr:not(.ashlar-table__spacer)');
			if (poolStat && rows.length > 0) poolStat.textContent = rows.length + ' rows';
		}
	}

	table.addEventListener('ashlar-table:rendered', function(e) {
		updateTelemetry();
	});

	let queryStart = 0;
	document.addEventListener('input', function(e) {
		if (e.target && e.target.matches('[data-ashlar-search-for="seed-docs"]')) {
			queryStart = performance.now();
		}
	});

	table.addEventListener('ashlar-table:rendered', function() {
		if (queryStart > 0) {
			const duration = (performance.now() - queryStart).toFixed(1);
			if (queryStat) queryStat.textContent = duration + ' ms';
			queryStart = 0;
		}
	});

	setTimeout(updateTelemetry, 250);
})();
</script>
`;

const outPath = resolve(__dirname, '..', 'src', 'pages', 'table-seed.html');
writeFileSync(outPath, html, 'utf8');
console.log('Successfully wrote 10,000 records to', outPath);
