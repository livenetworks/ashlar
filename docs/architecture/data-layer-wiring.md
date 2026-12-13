# Data слој — топологија на закачување

Кој елемент на што се закачува. Проток на настани не е предмет на овој документ.

## Дијаграм

```mermaid
flowchart TB
	subgraph page["страница · видлив UI"]
		direction TB
		SEARCH["input<br/><b>data-ashlar-search='documents'</b>"]
		FILTER["div<br/><b>data-ashlar-filter='documents'</b>"]
		SORT["nav<br/><b>data-ashlar-sort='documents'</b>"]
		TABLE["table data-ashlar-table<br/><b>data-ashlar-table-source='documents'</b>"]
		LIST["ul data-ashlar-list<br/><b>data-ashlar-list-source='documents'</b>"]
		CHART["figure data-ashlar-chart<br/><b>data-ashlar-chart-source='documents'</b>"]
		SELECT["select<br/><b>data-ashlar-options='documents'</b>"]
		STAT["span<br/><b>data-ashlar-stat='documents'</b>"]
		FORM["form<br/><b>data-ashlar-data-coordinator-scope='documents-module'</b>"]
	end

	subgraph module["ul id='documents-module' · data-ashlar-data-coordinator · hidden"]
		direction LR
		STORE["li <b>id='documents'</b><br/>data-ashlar-data-store"]
		CONN["li data-ashlar-api-connector<br/>data-ashlar-api-endpoint='/api/documents'"]
		QUEUE["li id='documents-queue'<br/>data-ashlar-api-queue"]
	end

	SEARCH -. "getElementById" .-> STORE
	FILTER -. "getElementById" .-> STORE
	SORT   -. "getElementById" .-> STORE
	TABLE  -. "име на store" .-> STORE
	LIST   -. "име на store" .-> STORE
	CHART  -. "име на store" .-> STORE
	SELECT -. "име на store" .-> STORE
	STAT   -. "име на store" .-> STORE
	FORM   -. "име на координатор" .-> module

	CONN <-. "HTTP" .-> SRV[("сервер")]
```

## Три начина на закачување

Лесно се мешаат, па вредат да се раздвојат.

**1. `id`-то на store-от.** Таргет за `data-ashlar-search`, `data-ashlar-filter` и
`data-ashlar-sort` (сите три го наоѓаат со `getElementById`), и вредност во
`data-ashlar-table-source`, `data-ashlar-list-source`, `data-ashlar-chart-source`,
`data-ashlar-options` и `data-ashlar-stat`.

**2. `id`-то на координаторот.** Таргет само за именуван `data-ashlar-data-coordinator-scope`.
Празен `data-ashlar-data-coordinator-scope` не е референца туку содржување — координаторот
проверува дали формата е DOM потомок.

**3. Содржување.** Ги врзува трите деца — store, конектор, редица. Ниту едно од
нив не се именува меѓусебно; координаторот ги наоѓа со `querySelector` во
својот поддрвник.

## Минимален склоп

```html
<ul id="documents-module" data-ashlar-data-coordinator hidden>
	<li id="documents" data-ashlar-data-store
	    data-ashlar-data-store-search-fields="title,owner"></li>
	<li data-ashlar-api-connector data-ashlar-api-endpoint="/api/documents"></li>
	<li id="documents-queue" data-ashlar-api-queue></li>
</ul>

<search aria-label="Search documents">
	<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-search"></use></svg>
	<input type="search" placeholder="Search..." data-ashlar-search-for="documents">
	<button type="button" data-ashlar-search-clear aria-label="Clear search">
		<svg class="icon" aria-hidden="true"><use href="#ashlar-icon-x"></use></svg>
	</button>
</search>

<nav data-ashlar-sort="documents">
	<button type="button" data-ashlar-sort-field="title">...</button>
</nav>

<table data-ashlar-table
       data-ashlar-table-source="documents">
	…
</table>
```

## Решено — `-source` како единствен атрибут

Двојноста на `-source` и `-store` е целосно отстранета во корист на `-source`.
Самите view компоненти го користат `data-ashlar-*-source` како индикатор дека се data-driven, а координаторот го користи за поврзување и рефреш на прикази. Ова овозможува чиста и поедноставена декларативна конфигурација.

Конфигурацијата на лизгачкиот прозорец (sliding window) за виртуелизација е на view компонентата преку атрибутите `data-ashlar-table-window` / `data-ashlar-list-window` (големина на прозорецот) и `data-ashlar-table-window-page` / `data-ashlar-list-window-page` (големина на страницата).
