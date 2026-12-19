const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../site/acc-weekly-events.js'), 'utf8');

function element() {
  return {
    children: [], classList: { add() {} }, setAttribute() {},
    append(...items) { this.children.push(...items); },
    replaceChildren() { this.children = []; },
    querySelectorAll() { return []; }
  };
}
function calendar() {
  const env = {document: {createElement: element}};
  vm.runInNewContext(source.replace('root.ACCWeeklyEvents={', 'root.ACCWeeklyEvents={appendTimes,'), env);
  return env.ACCWeeklyEvents;
}
test('Calendar uses the offset on the event date and labels local day changes', () => {
  const api = calendar();
  function local(date, time, zone='Europe/Rome') {
    const row = element();
    api.appendTimes(row, {server_time: time}, date, {zone:()=>zone, lang:()=>'it'}, {time:'Server'});
    const [server,converted] = row.children[0].children;
    assert.equal(server.children[1].textContent,time.slice(0,5));
    return converted.children[1].textContent;
  }
  assert.equal(local('2026-03-28','18:00:00'),'21:00');
  assert.equal(local('2026-03-29','18:00:00'),'22:00');
  assert.match(local('2026-12-31','21:30'),/^00:30 · 1 gen/);
  assert.match(local('2026-01-01','01:00','America/New_York'),/^22:00 · 31 dic/);
});
test('Switching month moves the selected event date across the year boundary', () => {
  const api = calendar(), host = element();
  api.selectDate('2098-12-31','a');
  api.renderCalendar(host,{allianceId:()=>'a',rank:()=>'R4',lang:()=>'it'});
  const navigate = i=>host.children[0].children[i].onclick();
  const heading = ()=>host.children[2].children[0].children[0].textContent;
  navigate(2);
  assert.match(heading(),/1 gennaio 2099/i);
  navigate(0);
  assert.match(heading(),/1 dicembre 2098/i);
});
