'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const modUrl = pathToFileURL(path.resolve(__dirname, '../scripts/sync-servers.mjs')).href;

test('parseMonthDate and computeSeasonStart handle valid and invalid inputs', async () => {
  const { parseMonthDate, computeSeasonStart, serverTodayIso } = await import(modUrl);

  assert.equal(parseMonthDate('Opened Oct 5, 2023'), '2023-10-05');
  assert.equal(parseMonthDate('Jul 29, 2026'), '2026-07-29');
  assert.equal(parseMonthDate('no date here'), null);

  assert.equal(computeSeasonStart(1, '2026-12-16'), '2026-12-16');
  assert.equal(computeSeasonStart(15, '2026-12-16'), '2026-12-02');
  assert.equal(computeSeasonStart(0, '2026-12-16'), null);
  assert.equal(computeSeasonStart(999, '2026-12-16'), null);

  // 2026-12-16T01:30:00Z is still 2026-12-15 in UTC-2 server time
  assert.equal(serverTodayIso(Date.parse('2026-12-16T01:30:00Z')), '2026-12-15');
  assert.equal(serverTodayIso(Date.parse('2026-12-16T02:30:00Z')), '2026-12-16');
});

test('parseServerRow extracts server number, opened date, season, start date, and regions', async () => {
  const { parseServerRow } = await import(modUrl);

  const row = parseServerRow({
    text: '#1042\nMar 12, 2025\nS5: Day 21\nEurope',
    regions: ['Europe', 'Middle East', 'Europe'],
  }, '2026-12-16');

  assert.deepEqual(row, {
    server_number: 1042,
    opened_on: '2025-03-12',
    region: 'Europe, Middle East',
    current_season: 5,
    season_started_on: '2026-11-26',
  });

  const globalFallback = parseServerRow({
    text: '#2308\nJul 29, 2026\nSeason 1\nGlobal',
    regions: [],
  }, '2026-12-16');

  assert.deepEqual(globalFallback, {
    server_number: 2308,
    opened_on: '2026-07-29',
    region: 'Global',
    current_season: 1,
    season_started_on: null,
  });

  assert.equal(parseServerRow({ text: 'Header without server id', regions: [] }), null);
});

test('validateRows enforces fail-closed minimum count and DB constraints', async () => {
  const { validateRows } = await import(modUrl);

  const good = [
    { server_number: 3, opened_on: '2023-10-05', region: 'Global', current_season: 7, season_started_on: '2026-12-02' },
    { server_number: 5, opened_on: '2023-10-06', region: 'Asia', current_season: 7, season_started_on: '2026-12-02' },
  ];

  assert.equal(validateRows(good, 2).length, 2);

  // Fail-closed below threshold
  assert.throws(() => validateRows(good, 3), /Fail-closed/);

  // Duplicate server_number
  assert.throws(() => validateRows([good[0], good[0]], 2), /Duplicate server_number/);

  // season_started_on before opened_on violates DB check constraint
  assert.throws(() => validateRows([
    { ...good[0], opened_on: '2026-12-10', season_started_on: '2026-12-02' },
  ], 1), /season_started_on < opened_on/);

  // Missing region
  assert.throws(() => validateRows([
    { ...good[0], region: null },
  ], 1), /Missing region/);
});
