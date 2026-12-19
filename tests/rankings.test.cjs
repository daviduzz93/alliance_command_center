const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../site/acc-trains.js'), 'utf8');

test('Rankings count distinct players, preserve positions on search and separate DS teams', () => {
  const env = {window: {}};
  vm.runInNewContext(source.replace('window.ACCTrains={', `
    window.fixture = (records, search) => {
      scores = records;
      allRoster = [{id:'a',game_name:'Anna'}, {id:'b',game_name:'Bob'}];
      getCtx = () => ({lang:'it',rank:'R3'});
      rankingSearch = search;
      return renderSavedScores();
    };
    window.ACCTrains={`), env);
  const records = ['2026-12-10', '2026-12-11'].flatMap(event_date =>
    ['a','b'].map((player_id,i) => ({player_id,event_date,event_type:'vs_daily',score:900-i})));
  const html = env.window.fixture(records, '');
  assert.match(html, /2 classifiche · 2 giocatori/);
  const filtered = env.window.fixture(records,'Bob');
  assert.match(filtered, /2 classifiche · 1 giocatore/);
  assert.equal((filtered.match(/<span>2\.<\/span>/g)||[]).length,2);
  assert.doesNotMatch(filtered,/Anna/);
  const teams = records.slice(0,2).map((r,i)=>({...r,event_type:'ds',slot:['A','B'][i],leaderboard_rank:7+i}));
  const ds = env.window.fixture(teams,'Bob');
  assert.match(ds,/Team B/);
  assert.doesNotMatch(ds,/Team A/);
  assert.match(ds,/<span>8\.<\/span>/);
});
