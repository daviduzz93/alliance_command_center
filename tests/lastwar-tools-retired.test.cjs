const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
test('LastWar Tools is not callable by ACC; Excel and OCR remain without manual UID', () => {
  const app = fs.readFileSync('site/app.js', 'utf8');
  const html = fs.readFileSync('site/index.html', 'utf8');
  assert.doesNotMatch(app + html, /acc-lastwar-preview|lastwar\\.tools|acc-lastwar-(status|health|rankings|members)/i);
  for (const id of ['roster-import', 'roster-export', 'acc-vision-import.js']) assert.ok(html.includes(id), id);
  assert.doesNotMatch(app + html, /acc_set_member_lastwar_uid|acc-sync-uid|acc-lastwar-panel/);
});
test('retired LastWar Tools endpoint responds without processing request data', async () => {
  const code = fs.readFileSync('deployment/retired-acc-lastwar-preview.ts', 'utf8');
  let handler;
  vm.runInNewContext(code, { Deno: { serve: h => { handler = h; } }, Response });
  const result = handler({ method: 'POST', json() { throw new Error('must not read payload'); } });
  assert.equal(result.status, 410);
  assert.deepEqual(await result.json(), { ok: false, error: 'integration_retired' });
  assert.equal(handler({ method: 'OPTIONS' }).status, 204);
});
