#!/usr/bin/env node
/**
 * Syncs Last War server metadata from https://cpt-hedge.com/servers
 * into Supabase public.acc_server_registry.
 *
 * Zero npm dependencies: uses Node 22 built-in fetch/WebSocket + system Chrome/Chromium.
 * Fail-closed: aborts without writing if fewer than MIN_SERVERS valid rows are extracted.
 *
 * Usage:
 *   node scripts/sync-servers.mjs --dry-run
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/sync-servers.mjs
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SOURCE_URL = 'https://cpt-hedge.com/servers';
const SOURCE_NAME = 'Captain Hedge';
const MIN_SERVERS = Number(process.env.ACC_SYNC_MIN_SERVERS || 2300);
const BATCH_SIZE = 500;

const MONTHS = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

export function serverTodayIso(nowMs = Date.now()) {
  // Last War server day resets at UTC-2 (matching site/acc-trains.js trainToday).
  return new Date(nowMs - 2 * 3600 * 1000).toISOString().slice(0, 10);
}

export function parseMonthDate(text) {
  const m = String(text || '').match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),\s*(\d{4})\b/i);
  if (!m) return null;
  const mm = MONTHS[m[1].toLowerCase()];
  const dd = String(Number(m[2])).padStart(2, '0');
  return `${m[3]}-${mm}-${dd}`;
}

export function computeSeasonStart(seasonDay, refIsoDate) {
  const day = Number(seasonDay);
  if (!Number.isInteger(day) || day < 1 || day > 500) return null;
  const d = new Date(`${refIsoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() - (day - 1));
  return d.toISOString().slice(0, 10);
}

export function parseServerRow(raw, refIsoDate = serverTodayIso()) {
  const text = String(raw?.text || '');
  const numMatch = text.match(/#(\d{1,6})\b/);
  if (!numMatch) return null;
  const server_number = Number(numMatch[1]);
  const opened_on = parseMonthDate(text);

  let current_season = null;
  let season_started_on = null;
  const sdMatch = text.match(/\bS(\d{1,2}):\s*Day\s*(\d{1,3})\b/i);
  if (sdMatch) {
    current_season = Number(sdMatch[1]);
    season_started_on = computeSeasonStart(Number(sdMatch[2]), refIsoDate);
  } else {
    const sMatch = text.match(/\bSeason\s+(\d{1,2})\b/i);
    if (sMatch) current_season = Number(sMatch[1]);
  }

  const regions = [...new Set((raw?.regions || []).map(r => String(r || '').trim()).filter(Boolean))];
  const region = regions.length ? regions.join(', ') : (/\bGlobal\b/i.test(text) ? 'Global' : null);

  return { server_number, opened_on, region, current_season, season_started_on };
}

export function validateRows(rows, minCount = MIN_SERVERS) {
  if (!Array.isArray(rows) || rows.length < minCount) {
    throw new Error(`Fail-closed: extracted ${rows?.length ?? 0} servers, expected at least ${minCount}`);
  }
  const seen = new Set();
  for (const r of rows) {
    if (!Number.isInteger(r.server_number) || r.server_number < 1 || r.server_number > 999999) {
      throw new Error(`Invalid server_number: ${r.server_number}`);
    }
    if (seen.has(r.server_number)) throw new Error(`Duplicate server_number: ${r.server_number}`);
    seen.add(r.server_number);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(r.opened_on || ''))) {
      throw new Error(`Missing/invalid opened_on for server #${r.server_number}: ${r.opened_on}`);
    }
    if (!Number.isInteger(r.current_season) || r.current_season < 0 || r.current_season > 20) {
      throw new Error(`Missing/invalid current_season for server #${r.server_number}: ${r.current_season}`);
    }
    if (r.season_started_on) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r.season_started_on)) {
        throw new Error(`Invalid season_started_on for server #${r.server_number}: ${r.season_started_on}`);
      }
      if (r.season_started_on < r.opened_on) {
        throw new Error(`Constraint violation (season_started_on < opened_on) for #${r.server_number}`);
      }
    }
    if (!r.region) {
      throw new Error(`Missing region for server #${r.server_number}`);
    }
  }
  return rows;
}

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('No Chrome/Chromium binary found. Set CHROME_PATH or install chromium/google-chrome.');
}

async function scrapeServers() {
  const chromeBin = findChromeBinary();
  const debugPort = 9400 + Math.floor(Math.random() * 400);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'acc-server-sync-'));
  const chromeStderr = [];
  const chrome = spawn(chromeBin, [
    '--headless=new',
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-extensions',
    '--remote-debugging-address=127.0.0.1',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  chrome.stderr?.on('data', chunk => {
    if (chromeStderr.length < 20) chromeStderr.push(String(chunk));
  });

  let ws;
  try {
    let wsUrl = null;
    for (let i = 0; i < 100; i++) {
      if (chrome.exitCode !== null) break;
      try {
        const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
        wsUrl = list.find(t => t.type === 'page')?.webSocketDebuggerUrl;
        if (wsUrl) break;
      } catch {}
      await new Promise(r => setTimeout(r, 150));
    }
    if (!wsUrl) {
      const detail = chromeStderr.join('').trim().slice(0, 600);
      throw new Error(`Chrome DevTools Protocol did not start (exit=${chrome.exitCode})${detail ? `: ${detail}` : ''}`);
    }

    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

    let msgId = 0;
    const pending = new Map();
    ws.onmessage = ev => {
      const data = JSON.parse(ev.data);
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        data.error ? reject(new Error(data.error.message)) : resolve(data.result);
      }
    };
    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evalJS = async expression => {
      const res = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
      return res.result?.value;
    };

    await cdp('Page.enable');
    await cdp('Runtime.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1200, deviceScaleFactor: 1, mobile: false });
    await cdp('Page.navigate', { url: SOURCE_URL });

    // Wait for virtualized server list to render
    let ready = false;
    for (let i = 0; i < 60; i++) {
      ready = await evalJS(`!![...document.querySelectorAll('*')].find(el => el.scrollHeight > 10000 && getComputedStyle(el).overflowY !== 'visible') && /#\\d+/.test(document.body.innerText)`);
      if (ready) break;
      await new Promise(r => setTimeout(r, 300));
    }
    if (!ready) throw new Error(`Timed out waiting for server list on ${SOURCE_URL}`);

    // Scroll through the virtualized list and collect every row
    const collected = await evalJS(`(async () => {
      const scroller = [...document.querySelectorAll('*')].find(el => el.scrollHeight > 10000 && getComputedStyle(el).overflowY !== 'visible');
      const byNum = new Map();
      const collectVisible = () => {
        for (const leaf of scroller.querySelectorAll('span, div, a, p, strong, b')) {
          if (leaf.children.length > 0) continue;
          const m = (leaf.textContent || '').trim().match(/^#(\\d{1,6})$/);
          if (!m) continue;
          const num = Number(m[1]);
          if (byNum.has(num)) continue;
          let row = leaf.parentElement;
          while (row && row.parentElement && row.parentElement !== scroller) {
            const pText = row.parentElement.innerText || '';
            if ((pText.match(/^#\\d{1,6}\\b/gm) || []).length > 1) break;
            row = row.parentElement;
          }
          const text = (row?.innerText || '').trim();
          if (!text.includes('Day ')) continue;
          const regions = [];
          for (const el of row.querySelectorAll('img[src*="/flags/"], [title], [aria-label]')) {
            const rawLabel = (el.getAttribute('alt') || el.getAttribute('title') || el.getAttribute('aria-label') || '').trim();
            const label = rawLabel.replace(/\\s+flag$/i, '').trim();
            if (label && (el.tagName === 'IMG' || /^(Global|Africa|Asia|Europe|Japan|Korea|Maritime Southeast Asia|Middle East|North America|Oceania|South America|Turkey)$/i.test(label))) {
              regions.push(label);
            }
          }
          if (!regions.length && /\\bGlobal\\b/i.test(text)) regions.push('Global');
          byNum.set(num, { text, regions });
        }
      };
      const step = Math.max(250, Math.min(450, Math.floor(scroller.clientHeight * 0.55)));
      const maxTop = scroller.scrollHeight;
      const waitFrame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      collectVisible();
      for (let top = step; top <= maxTop + step; top += step) {
        scroller.scrollTop = Math.min(top, maxTop);
        scroller.dispatchEvent(new Event('scroll'));
        await waitFrame();
        collectVisible();
      }
      scroller.scrollTop = maxTop;
      scroller.dispatchEvent(new Event('scroll'));
      await waitFrame();
      collectVisible();
      return [...byNum.values()];
    })()`);

    const refIso = serverTodayIso();
    const parsed = collected
      .map(raw => parseServerRow(raw, refIso))
      .filter(Boolean)
      .sort((a, b) => a.server_number - b.server_number);
    return validateRows(parsed);
  } finally {
    try { ws?.close(); } catch {}
    chrome.kill('SIGKILL');
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

async function upsertSupabase(rows, supabaseUrl, serviceKey) {
  const verifiedAt = new Date().toISOString();
  const payload = rows.map(r => ({
    server_number: r.server_number,
    opened_on: r.opened_on,
    region: r.region,
    current_season: r.current_season,
    season_started_on: r.season_started_on,
    status: 'active',
    source_name: SOURCE_NAME,
    source_url: SOURCE_URL,
    verified_at: verifiedAt,
    updated_at: verifiedAt,
  }));

  const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/acc_server_registry?on_conflict=server_number`;
  for (let i = 0; i < payload.length; i += BATCH_SIZE) {
    const batch = payload.slice(i, i + BATCH_SIZE);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(batch),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Supabase upsert failed (HTTP ${res.status}, batch ${i}-${i + batch.length}): ${body}`);
    }
  }
}

async function main() {
  const dryRun = process.argv.includes('--dry-run') || !process.env.SUPABASE_SERVICE_ROLE_KEY;
  const rows = await scrapeServers();
  const seasons = {};
  for (const r of rows) seasons[r.current_season] = (seasons[r.current_season] || 0) + 1;
  console.log(JSON.stringify({
    mode: dryRun ? 'dry-run' : 'upsert',
    total: rows.length,
    minServer: rows[0].server_number,
    maxServer: rows[rows.length - 1].server_number,
    seasons,
    sampleNewest: rows[rows.length - 1],
  }, null, 2));

  if (dryRun) return;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for live sync');
  await upsertSupabase(rows, url, key);
  console.log(`Synced ${rows.length} servers to ${url}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(err => {
    console.error(err?.stack || err);
    process.exit(1);
  });
}
