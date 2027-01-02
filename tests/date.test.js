import test from 'node:test';
import assert from 'node:assert/strict';

import {
	formatCustomDate,
	formatDateValue,
	getIntlDateOptions,
	parseTypedDate
} from '../components/date/src/date-model.js';

test('getIntlDateOptions resolves keyword formats and returns null for custom patterns', () => {
	assert.deepEqual(getIntlDateOptions('short'), { dateStyle: 'short' });
	assert.deepEqual(getIntlDateOptions('medium'), { dateStyle: 'medium' });
	assert.deepEqual(getIntlDateOptions('long'), { dateStyle: 'long' });
	assert.deepEqual(getIntlDateOptions('short datetime'), { dateStyle: 'short', timeStyle: 'short' });
	assert.deepEqual(getIntlDateOptions('long datetime'), { dateStyle: 'long', timeStyle: 'short' });
	assert.deepEqual(getIntlDateOptions(''), { dateStyle: 'medium' });
	assert.equal(getIntlDateOptions('dd.MM.yyyy'), null);
	assert.equal(getIntlDateOptions('yyyy-MM-dd HH:mm'), null);
});

test('parseTypedDate parses dots, slashes, and dashes with 2-digit/4-digit years', () => {
	// DD.MM.YYYY
	const d1 = parseTypedDate('25.07.2026');
	assert.ok(d1 instanceof Date);
	assert.equal(d1.getFullYear(), 2026);
	assert.equal(d1.getMonth(), 6);
	assert.equal(d1.getDate(), 25);

	// MM/DD/YYYY
	const d2 = parseTypedDate('07/25/2026');
	assert.ok(d2 instanceof Date);
	assert.equal(d2.getFullYear(), 2026);
	assert.equal(d2.getMonth(), 6);
	assert.equal(d2.getDate(), 25);

	// YYYY-MM-DD
	const d3 = parseTypedDate('2026-07-25');
	assert.ok(d3 instanceof Date);
	assert.equal(d3.getFullYear(), 2026);
	assert.equal(d3.getMonth(), 6);
	assert.equal(d3.getDate(), 25);

	// 2-digit year (26 -> 2026)
	const d4 = parseTypedDate('25.07.26');
	assert.ok(d4 instanceof Date);
	assert.equal(d4.getFullYear(), 2026);

	// Invalid dates (e.g. Feb 31)
	assert.equal(parseTypedDate('31.02.2026'), null);
	assert.equal(parseTypedDate('abc'), null);
	assert.equal(parseTypedDate(''), null);
});

test('formatCustomDate replaces custom date pattern tokens', () => {
	const d = new Date(2026, 6, 5, 14, 5); // 2026-07-05 14:05

	assert.equal(formatCustomDate(d, 'dd.MM.yyyy'), '05.07.2026');
	assert.equal(formatCustomDate(d, 'd.M.yy'), '5.7.26');
	assert.equal(formatCustomDate(d, 'yyyy-MM-dd HH:mm'), '2026-07-05 14:05');

	// Fallback dictionary support
	const fallback = {
		monthsLong: ['Јануари', 'Февруари', 'Март', 'Април', 'Мај', 'Јуни', 'Јули', 'Август', 'Септември', 'Октомври', 'Ноември', 'Декември'],
		monthsShort: ['Јан', 'Фев', 'Мар', 'Апр', 'Мај', 'Јун', 'Јул', 'Авг', 'Сеп', 'Окт', 'Ное', 'Дек']
	};
	const formattedWithFallback = formatCustomDate(d, 'dd MMMM yyyy', 'mk-MK', fallback);
	assert.ok(formattedWithFallback.includes('2026'));
	assert.ok(formattedWithFallback.includes('05'));
});

test('formatDateValue formats keywords and custom patterns safely', () => {
	const d = new Date(2026, 6, 25);
	const formatted = formatDateValue(d, 'dd.MM.yyyy', 'en-US');
	assert.equal(formatted, '25.07.2026');

	assert.equal(formatDateValue(null), '');
	assert.equal(formatDateValue(new Date(NaN)), '');
});

// The formatting as it was before the formatters were cached: one new formatter per call.
function uncachedFormat(date, format, locale, fallback) {
	const options = getIntlDateOptions(format);
	const resolved = f => f.resolvedOptions().locale.toLowerCase().split('-')[0];
	const wanted = (locale || '').toLowerCase().split('-')[0];
	if (options) {
		try {
			const formatter = new Intl.DateTimeFormat(locale, options);
			if (!fallback || resolved(formatter) === wanted) return formatter.format(date);
		} catch (e) { /* invalid locale */ }
		format = 'dd.MM.yyyy';
	}
	let needed = Boolean(fallback), long = String(date.getMonth() + 1), short = long;
	try {
		const formatter = new Intl.DateTimeFormat(locale, { month: 'long' });
		needed = Boolean(fallback && resolved(formatter) !== wanted);
		long = formatter.format(date);
		short = new Intl.DateTimeFormat(locale, { month: 'short' }).format(date);
	} catch (e) { /* invalid locale */ }
	if (needed) {
		long = fallback.monthsLong[date.getMonth()];
		short = fallback.monthsShort[date.getMonth()];
	}
	const two = n => String(n).padStart(2, '0');
	const tokens = { yyyy: String(date.getFullYear()), MMMM: long, MMM: short, MM: two(date.getMonth() + 1), dd: two(date.getDate()), d: String(date.getDate()), HH: two(date.getHours()), mm: two(date.getMinutes()) };
	return format.replace(/yyyy|MMMM|MMM|MM|dd|d|HH|mm/g, m => tokens[m]);
}

test('formatDateValue gives the same text with cached formatters, also for unknown and invalid locales', () => {
	const fallback = { monthsLong: Array.from({ length: 12 }, (_, i) => 'Long' + i), monthsShort: Array.from({ length: 12 }, (_, i) => 'S' + i) };
	const dates = [new Date(2026, 0, 5, 9, 7), new Date(2026, 6, 25, 18, 45)];
	const formats = ['short', 'medium', 'long', 'short datetime', 'medium datetime', 'long datetime', 'dd.MM.yyyy', 'd MMM yyyy', 'dd MMMM yyyy HH:mm'];
	for (const locale of [undefined, '', 'en-US', 'en-GB', 'de-DE', 'mk-MK', 'sr-Latn', 'ar-EG', 'xx-YY', 'not a locale']) {
		for (const format of formats) for (const fb of [undefined, fallback]) for (const date of dates) {
			const expected = uncachedFormat(date, format, locale, fb);
			assert.equal(formatDateValue(date, format, locale, fb), expected, `${locale} / ${format}`);
			assert.equal(formatDateValue(date, format, locale, fb), expected, `${locale} / ${format}, second call`);
		}
	}
});

test('formatDateValue builds one formatter per locale and format', t => {
	const Original = Intl.DateTimeFormat;
	let built = 0;
	t.mock.method(Intl, 'DateTimeFormat', function (locale, options) { built++; return new Original(locale, options); });
	for (let day = 1; day <= 20; day++) {
		formatDateValue(new Date(2026, 3, day), 'long', 'fr-CA');
		formatDateValue(new Date(2026, 3, day), 'd MMM yyyy', 'fr-CA');
	}
	assert.ok(built <= 3, `20 dates in 2 formats built ${built} formatters`);
});
