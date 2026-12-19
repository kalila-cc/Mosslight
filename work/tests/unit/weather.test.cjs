// node --test tests/unit/weather.test.cjs
// Optional live CORS checks: set LIVE_WEATHER=1, then use node --use-env-proxy --use-system-ca --test ...
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const src = fs.readFileSync(path.join(__dirname, '../../src/simulation/weather.js'), 'utf8');
const shanghai = {lat: 31.23, lon: 121.47};
const reply = data => ({ok: true, json: async () => data});
const report = (code = 3) => reply({current: {temperature_2m: 3.5, weather_code: code}});
function setup() {
  const window = new EventTarget(), document = new EventTarget(), storage = new Map(), requests = [];
  let offset = 0;
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [Clock.now()])); }
    static now() { return Date.now() + offset; }
  }
  const context = {
    window, document, navigator: {}, Date: Clock, AbortController, setTimeout, clearTimeout, setInterval, clearInterval,
    localStorage: {getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v)},
    fetch: async url => { requests.push(url); return report(71); }
  };
  vm.runInNewContext(src, context);
  return {context, storage, requests, create: window.TownWeather.create, advance: t => {offset += t;}};
}
test('host location is re-read at startup and at 30 min; values are rounded', async () => {
  const {create, context, requests, storage, advance} = setup();
  const wv = new EventTarget();
  let geoCalls = 0;
  wv.postMessage = ({type, requestId}) => {
    assert.equal(type, 'geo');
    geoCalls++;
    for (const id of [requestId + 1, requestId]) {
      const data = {type:'geo', requestId:id, lat: id === requestId ? 31.231234567 : 0, lon: 121.47123456};
      wv.dispatchEvent(new MessageEvent('message', {data}));
    }
  };
  context.window.chrome = {webview:wv};
  const changes = [];
  const w = create({onChange: snap => changes.push(snap.status)});
  try {
    const state = await w.start();
    assert.equal(state.locSource,'system');
    assert.equal(state.lat,31.23);
    assert.equal(state.lon,121.47);
    assert.deepEqual([state.kind, state.temp], ['snow',4]);
    assert.equal(changes.at(-1), 'live');
    assert.equal(requests.length, 1);
    assert.match(requests[0], /latitude=31.23&longitude=121.47&/);
    assert(![...storage.values()][0].includes('3123456'));
    await w.start();
    const saved = [...storage.entries()];
    const preview = w.get(state.updatedAt + 23*3600000);
    assert.equal(preview.updatedAt, state.updatedAt);
    assert.deepEqual([...storage.entries()], saved);
    advance(29*60000);
    context.document.dispatchEvent(new Event('visibilitychange'));
    assert.equal(geoCalls,1);
    w.get(state.updatedAt - 23*3600000);
    advance(60000);
    context.document.dispatchEvent(new Event('visibilitychange'));
    await new Promise(setImmediate);
    assert.equal(geoCalls, 2);
    assert.equal(requests.length, 2);
  } finally {w.destroy();}
  const restarted = create();
  try {await restarted.start(); assert.equal(geoCalls,3);} finally {restarted.destroy();}
});
test('IP fallback, remote IP does not invert the local clock, no raw IP saved', async () => {
  const {create, context, storage} = setup();
  const date = new Date();
  const lon = ((-date.getTimezoneOffset()/4+360) % 360) - 180;
  context.fetch = async url => url.includes('country.is') ?
    reply({ip:'192.0.2.1',city:'New City',location:{latitude:52,longitude:lon}}) : report(95);
  const w = create();
  try {
    const s = await w.start();
    assert.equal(s.locSource, 'ip');
    assert.equal(s.location, 'New City');
    assert.equal(s.estimatedSun, true);
    assert.equal(s.kind, 'storm');
    assert.equal(w.get(new Date(2026,0,1,12)).daylight, 1);
    assert.equal(w.get(new Date(2026,0,1,0)).daylight, 0);
    assert(![...storage.values()][0].includes('192.0.2.1'));
  } finally {w.destroy();}
});
test('offline fallback and recovery on online event, no fictional city', async () => {
  const {create, context} = setup();
  context.fetch = async () => { throw new Error('offline'); };
  const w = create();
  try {
    const s = await w.start();
    assert.equal(s.status,'offline');
    assert.equal(s.lat,null);
    assert.equal(s.temp,null);
    context.navigator.geolocation = {getCurrentPosition: ok => ok({coords:{latitude:0,longitude:0}})};
    context.fetch = async () => report(48);
    context.window.dispatchEvent(new Event('online'));
    await new Promise(setImmediate);
    assert.equal(w.get().kind,'fog');
    assert.equal(w.get().status,'live');
    assert.equal(w.get().lat,0);
  } finally {w.destroy();}
});
test('cache isolation, cache expiry and invalid API response', async () => {
  const {create, context, advance} = setup();
  const w = create({coords: shanghai});
  try {
    await w.start();
    context.fetch = async () => reply({current:{temperature_2m:null,weather_code:null}});
    assert.equal((await w.refresh()).status, 'cached');
    assert.equal((await w.setCoords({lat:40,lon:41})).status, 'offline');
    assert.equal((await w.setCoords(shanghai)).status, 'cached');
    advance(7*3600000);
    assert.equal((await w.refresh()).status,'offline');
    assert.equal(w.get().temp,null);
    assert.throws(() => w.setCoords({lat:100,lon:0}), /纬度/);
    assert.throws(() => w.setCoords({lat:0,lon:'0'}), /纬度/);
  } finally {w.destroy();}
});
test('late response cannot overwrite random mode and random mode makes zero network calls', async () => {
  const {create, context} = setup();
  let release, count = 0;
  context.fetch = () => { count++; return new Promise(resolve => {release = resolve;}); };
  const w = create({coords:shanghai});
  try {
    const slow = w.start();
    const rng = await w.setMode('random');
    release(report(3));
    await slow;
    assert.equal(w.get().status,'random');
    assert.equal(w.get().temp,null);
    assert.notEqual((await w.refresh()).kind, rng.kind);
    assert.equal((await w.setCoords(null)).status, 'random');
    assert.equal(count, 1);
  } finally { w.destroy(); }
  const w2 = create({mode:'random'});
  try {await w2.start(); assert.equal(count, 1);} finally {w2.destroy();}
});
test('destroy cancels active geolocation, removes timers and ignores stale messages', async () => {
  const {create,context,requests} = setup();
  const wv = new EventTarget();
  wv.postMessage = () => {};
  context.window.chrome = {webview:wv};
  const changes = [];
  const w = create({onChange: s=>changes.push(s.status)});
  const pending = w.start();
  w.destroy();
  wv.dispatchEvent(new MessageEvent('message',{data:{type:'geo',lat:10,lon:20}}));
  await pending;
  assert.deepEqual(changes,['loading']);
  assert.equal(requests.length,0);
});
test('solar position, dusk, seasonal shift, polar day and night', () => {
  const {create} = setup();
  const w = create({coords:shanghai});
  const day = w.get(new Date('2026-06-21T04:00:00Z'));
  const dawn = w.get(new Date('2026-06-20T20:50:00Z'));
  const night = w.get(new Date('2026-06-21T16:00:00Z'));
  assert.equal(day.daylight,1);
  assert.equal(night.daylight,0);
  assert(dawn.dusk > .95 && dawn.daylight > .2 && dawn.daylight < .6);
  if (new Date('2026-06-20T20:50:00Z').getTimezoneOffset() === -480) {
    assert.match(day.sunrise,/^04:(4[89]|5[012])$/);
    assert.match(day.sunset,/^19:0[0123]$/);
    assert.match(w.get(new Date('2026-12-16T04:00:00Z')).sunrise,/^06:4[34567]$/);
  }
  for (const lat of [90, -90, 80, -80]) {
    const polar = create({coords:{lat,lon:0}});
    for (const month of [5,11]) {
      const t = polar.get(new Date(Date.UTC(2026,month,21,12)));
      assert.equal(t.isPolar, (lat > 0) === (month === 5) ? 'day' : 'night');
      assert.equal(t.sunrise,'--:--');
      assert(t.daylight >= 0 && t.daylight <= 1 && t.dusk >= 0 && t.dusk <= 1);
    }
  }
});
test('display milliseconds follow local calendar days without moving the live clock', async () => {
  const {create, context, storage, requests} = setup();
  const midnight = new Date(2026, 2, 21).getTime();
  context.Date.now = () => midnight - 1000;
  // Match the system's local meridian even on machines outside China.
  const lon = ((540 - new Date(midnight).getTimezoneOffset()/4) % 360) - 180;
  const w = create({coords:{lat:55,lon}});
  try {
    const actual = await w.start();
    const tomorrow = w.get(midnight);
    assert.notEqual(tomorrow.sunrise, actual.sunrise);
    assert.notEqual(tomorrow.sunset, actual.sunset);
    assert.equal(tomorrow.daylight, 0);
    const noon = w.get(new Date(2026, 2, 21, 12).getTime());
    assert.equal(noon.daylight, 1);
    assert.equal(noon.sunrise, tomorrow.sunrise);
    const [h,m] = tomorrow.sunrise.split(':').map(Number);
    assert(w.get(new Date(2026, 2, 21, h, m).getTime()).dusk > .95);
    assert.deepEqual(w.get(), actual);
    assert.deepEqual(w.get(NaN), actual);
    assert.equal(requests.length, 1);
    assert.equal(JSON.parse([...storage.values()][0]).updatedAt, midnight - 1000);
    assert.equal(create({coords:{lat:55,lon}}).get().kind, actual.kind);
  } finally {w.destroy();}
});
test('random weather follows displayed light without rerolling or writing storage', async () => {
  const {create, storage, requests} = setup();
  const w = create({mode:'random'});
  try {
    const actual = await w.start();
    for (const [hour, daylight, dusk] of [[0,0,0],[6,null,1],[12,1,0],[18,null,1]]) {
      const preview = w.get(new Date(2026, 11, 31, hour).getTime());
      assert.equal(preview.kind, actual.kind);
      assert.equal(preview.updatedAt, actual.updatedAt);
      assert.equal(preview.dusk, dusk);
      if (daylight !== null) assert.equal(preview.daylight, daylight);
    }
    assert.equal(storage.size, 0);
    assert.equal(requests.length, 0);
  } finally {w.destroy();}
});
test('live Open-Meteo and country.is responses support CORS', {skip:!process.env.LIVE_WEATHER}, async () => {
  const {create, context} = setup();
  context.fetch = async (url, opts) => {
    const resp = await fetch(url, {...opts, headers:{Origin:'https://moss.local'}});
    assert.equal(resp.status,200);
    assert.equal(resp.headers.get('access-control-allow-origin'), '*');
    return resp;
  };
  const ip = await context.fetch('https://api.country.is/?fields=city,location', {signal:AbortSignal.timeout(8000)});
  assert(Number.isFinite((await ip.json()).location.latitude));
  const w = create({coords: shanghai});
  try {
    const s = await w.start();
    assert.equal(s.status,'live');
    assert(Number.isFinite(s.temp));
    assert(s.updatedAt > Date.now() - 10000);
  } finally {w.destroy();}
});

test('the next random forecast uses the selected season without a live request',async()=>{
  for(const [season,expected] of [['winter','snow'],['summer','storm']]){
    const {create,context,requests}=setup()
    vm.runInNewContext('Math.random = () => .90',context)
    const w=create({mode:'random',season:()=>season})
    try{
      await w.start()
      assert.equal(w.get().kind,expected)
      assert.equal(requests.length,0)
    }finally{w.destroy()}
  }
})
