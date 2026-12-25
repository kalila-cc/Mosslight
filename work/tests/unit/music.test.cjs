const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const vm = require('node:vm')
const code = require('esbuild').buildSync({
  entryPoints: [path.resolve(__dirname, '../../src/audio/player.js')],
  bundle: true, format: 'iife', globalName: 'music', write: false
}).outputFiles[0].text
const {musicPeriod} = vm.runInNewContext(code + '\nmusic')
const at = (h, m = 0) => new Date(2026, 5, 18, h, m).getTime()
const tick = () => new Promise(resolve => setImmediate(resolve))

test('missing, polar and invalid events follow local clock boundaries', () => {
  for (const sky of [null, {sunrise:'24:00', sunset:'15:00'}, {sunrise:'05:00', sunset:'05:00'},
    {isPolar:'day', sunrise:'03:00', sunset:'23:00'}]) {
    assert.deepEqual([4,5,10,17,20].map(h => musicPeriod(sky, at(h))),
      ['night','morning','day','evening','night'])
  }
})

test('solar transitions follow local minutes, including a daylight arc across midnight', () => {
  const sky = {sunrise:'21:30', sunset:'09:30'}
  assert.deepEqual([at(20,29), at(20,30), at(0), at(1,30), at(8,30), at(11,30)]
    .map(t => musicPeriod(sky,t)), ['night','morning','morning','day','evening','night'])
  assert.equal(musicPeriod({sunrise:'06:00', sunset:'23:30'}, at(0)), 'evening')
})

function setup(state = 'running') {
  const requests = [], sources = [], events = [], contexts = [], decoding = []
  class AudioContext {
    constructor() { contexts.push(this); this.state = state; this.currentTime = 0 }
    async resume() { this.resumes = (this.resumes || 0) + 1 }
    async close() { this.state = 'closed' }
    decodeAudioData() {
      const task = Promise.withResolvers()
      decoding.push(task)
      return task.promise
    }
    createBufferSource() {
      const source = {
        connect(node) { this.output = node }, disconnect() { this.disconnected = true },
        start(time) { this.started = time }, stop(time) { this.stopped = time }
      }
      sources.push(source)
      return source
    }
    createGain() {
      return {connect() {}, disconnect() {}, gain: {
        cancelAndHoldAtTime() {}, linearRampToValueAtTime(value, time) { this.target = value; this.end = time }
      }}
    }
  }
  const fetch = async (url, {signal, cache}) => {
    requests.push({url, signal, cache})
    return {ok:true, arrayBuffer: async () => new ArrayBuffer(4)}
  }
  const api = vm.runInNewContext(code + '\nmusic', {AudioContext, fetch, AbortController, setTimeout, clearTimeout})
  const player = api.createMusic(s => events.push(s))
  return {player, requests, sources, events, contexts, decoding}
}

test('morning and daytime share the same pending download and playing loop in every season', async () => {
  const {player, requests, sources, decoding, events} = setup()
  for (const [i, season] of ['spring','summer','autumn','winter'].entries()) {
    player.sync(season,'morning',35)
    await tick()
    assert.equal(requests[i].url,'./music/'+season+'-day.ogg')
    assert.equal(requests[i].cache,'no-store')
    player.sync(season,'day',35)
    assert.equal(requests[i].signal.aborted,false)
    decoding[i].resolve({})
    await tick()
    assert.equal(events.at(-1),'playing')
    const loop = sources[i]
    assert.equal(loop.output.gain.target,.35)
    if (!i) {
      assert.equal(loop.started,0)
      assert.ok(loop.output.gain.end > 0 && loop.output.gain.end <= .25)
    } else {
      assert.equal(loop.output.gain.end,sources[i-1].stopped)
    }
    player.sync(season,'morning',35)
    player.sync(season,'day',35)
    await tick()
    assert.equal(requests.length,i+1)
    assert.equal(sources.length,i+1)
    assert.equal(loop.stopped,undefined)
    assert.equal(events.at(-1),'playing')
  }
  player.destroy()
})

test('single decode in flight, latest track wins, volume updates never restart a loop', async () => {
  const {player, requests, sources, events, contexts, decoding} = setup()
  player.sync('spring','day',0)
  player.unlock()
  assert.equal(contexts.length,0)
  player.sync('spring','day',25)
  await tick()
  player.sync('winter','night',25)
  player.sync('summer','morning',45)
  assert.equal(requests.length,1)
  assert.ok(requests[0].signal.aborted)
  decoding[0].resolve({})
  await tick()
  assert.equal(sources.length,0)
  assert.equal(requests[1].url,'./music/summer-day.ogg')
  const buffer = {}
  decoding[1].resolve(buffer)
  await tick()
  player.sync('summer','morning',70)
  assert.equal(sources[0].buffer,buffer)
  assert.ok(sources[0].loop)
  assert.equal(sources[0].output.gain.target,.7)
  assert.equal(requests.length,2)
  assert.deepEqual(events,['off','loading','playing'])
  player.sync('autumn','evening',50)
  await tick()
  decoding[2].resolve({})
  await tick()
  assert.ok(sources[0].stopped > sources[1].started && sources[1].started > 0)
  player.sync('autumn','evening',0)
  assert.equal(events.at(-1),'off')
  player.destroy()
  assert.equal(contexts[0].state,'closed')
  assert.ok(sources.every(s => s.disconnected))
})

test('gesture resumes a blocked context, decode errors wait for retry, mute cancels pending work', async () => {
  const {player, events, contexts, requests, decoding, sources} = setup('suspended')
  player.sync('winter','night',40)
  await tick()
  assert.equal(events.at(-1),'blocked')
  player.unlock()
  assert.equal(contexts[0].resumes,2)
  contexts[0].state = 'running'
  contexts[0].onstatechange()
  assert.equal(events.at(-1),'loading')
  decoding[0].reject(new Error())
  await tick()
  player.sync('winter','night',40)
  assert.equal(events.at(-1),'error')
  assert.equal(requests.length,1)
  player.retry()
  await tick()
  assert.equal(requests.length,2)
  assert.equal(requests[1].url,'./music/winter-night.ogg')
  player.sync('winter','night',0)
  player.sync('winter','night',50)
  await tick()
  player.sync('winter','night',0)
  decoding[1].resolve({})
  await tick()
  assert.equal(sources.length,0)
  assert.equal(events.at(-1),'off')
  player.destroy()
})

test('obsolete downloads skip decoding and destroy prevents late playback', async () => {
  const {player, requests, events, decoding, sources} = setup()
  player.sync('spring','morning',50)
  player.sync('spring','evening',50)
  await tick()
  assert.equal(requests.length,2)
  assert.ok(requests[0].signal.aborted)
  assert.equal(decoding.length,1)
  player.destroy()
  assert.ok(requests[1].signal.aborted)
  decoding[0].resolve({})
  player.sync('summer','night',50)
  player.unlock()
  await tick()
  assert.equal(requests.length,2)
  assert.equal(sources.length,0)
  assert.deepEqual(events,['loading'])
})
