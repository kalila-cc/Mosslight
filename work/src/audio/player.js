import {landscape} from './landscape.js'

function minutes(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN
  const [h, m] = value.split(':').map(Number)
  return h * 60 + m
}

export function musicPeriod(sky, when) {
  const date = new Date(when)
  const now = date.getHours() * 60 + date.getMinutes()
  const rise = minutes(sky?.sunrise), set = minutes(sky?.sunset)
  const daylight = (set - rise + 1440) % 1440
  if (sky?.isPolar || !daylight) {
    return now < 300 || now >= 1200 ? 'night' : now < 600 ? 'morning' : now < 1020 ? 'day' : 'evening'
  }
  // Measure from sunrise so both the daylight arc and twilight can cross midnight.
  const elapsed = (now - rise + 1440) % 1440
  const darkness = 1440 - daylight
  if (elapsed >= 1440 - Math.min(60, darkness / 4) || elapsed < Math.min(240, daylight / 3)) return 'morning'
  if (elapsed < daylight - Math.min(60, daylight / 6)) return 'day'
  if (elapsed < daylight + Math.min(120, darkness / 3)) return 'evening'
  return 'night'
}

export function musicTrack(period) {
  return period === 'morning' ? 'day' : period
}

export function createMusic(onStatus) {
  let context, ambience, active, fading, request, closeTimer, status
  let wanted = '', level = 0, destroyed = false, failed = false

  function report() {
    if (destroyed) return
    const next = !wanted ? 'off' : failed ? 'error' : context?.state !== 'running' ? 'blocked'
      : active?.key === wanted ? 'playing' : 'loading'
    if (next !== status) {
      status = next
      onStatus(next)
    }
  }

  function unlock() {
    if (!wanted || destroyed || !context || context.state === 'running') return
    // An autoplay-blocked resume can remain pending until the next gesture.
    context.resume().then(report, report)
  }

  function ramp(track, value, seconds) {
    const param = track.gain.gain, now = context.currentTime
    param.cancelAndHoldAtTime(now)
    param.linearRampToValueAtTime(value, now + seconds)
  }

  function release(track) {
    track.source.onended = null
    track.source.stop()
    track.source.disconnect()
    track.gain.disconnect()
    if (fading === track) fading = null
  }

  function retire(seconds) {
    if (!active) return
    if (fading) release(fading)
    const old = fading = active
    active = null
    ramp(old, 0, seconds)
    old.source.onended = () => release(old)
    old.source.stop(context.currentTime + seconds)
  }

  function close() {
    clearTimeout(closeTimer)
    if (active) release(active)
    if (fading) release(fading)
    active = null
    ambience?.close()
    ambience = null
    if (context) {
      context.onstatechange = null
      context.close().catch(() => {})
      context = null
    }
  }

  function play(key, buffer) {
    const source = context.createBufferSource(), gain = context.createGain()
    source.buffer = buffer
    source.loop = true
    source.connect(gain)
    gain.connect(context.destination)
    gain.gain.value = 0
    // Keep the first notes audible. On a switch, let the previous phrase
    // recede first, then reach full level as the previous loop stops.
    const delay = active ? 0.65 : 0
    const attack = active ? 0.35 : 0.12
    retire(1)
    const start = context.currentTime + delay
    source.start(start)
    active = {key, source, gain}
    gain.gain.linearRampToValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + attack)
  }

  // decodeAudioData cannot be cancelled. Keep one worker and no decoded library.
  async function load() {
    if (request || !wanted || failed || active?.key === wanted) return
    const key = wanted
    request = new AbortController()
    const {signal} = request
    try {
      // Track names stay stable across releases. Read the installed mix even with a warm WebView profile.
      const response = await fetch('./music/' + key + '.ogg', {signal, cache: 'no-store'})
      if (!response.ok) throw new Error('Music unavailable')
      const bytes = await response.arrayBuffer()
      if (signal.aborted) return
      const buffer = await context.decodeAudioData(bytes)
      if (!signal.aborted) play(key, buffer)
    } catch {
      if (!signal.aborted) {
        failed = true
        retire(0.4)
      }
    } finally {
      request = null
      report()
      if (signal.aborted) load()
    }
  }

  function sync(season, period, volume) {
    if (destroyed) return
    const value = Number.isFinite(volume) ? Math.max(0, Math.min(volume, 100)) / 100 : 0
    const key = value ? season + '-' + musicTrack(period) : ''
    if (key === wanted && level === value) return report()
    const volumeChanged = level !== value
    level = value
    if (key !== wanted) {
      wanted = key
      failed = false
      request?.abort()
    }
    if (!wanted) {
      ambience?.update(0)
      retire(0.25)
      closeTimer = setTimeout(close, 350)
      return report()
    }
    clearTimeout(closeTimer)
    try {
      if (!context) {
        context = new AudioContext({sampleRate: 48000})
        context.onstatechange = report
        unlock()
      }
      if (active && volumeChanged) ramp(active, level, 0.12)
      load()
    } catch {
      failed = true
    }
    report()
  }

  function destroy() {
    destroyed = true
    wanted = ''
    request?.abort()
    close()
  }

  function retry() {
    if (!wanted || destroyed) return
    if (failed) {
      failed = false
      const [season, period] = wanted.split('-')
      wanted = ''
      sync(season, period, level * 100)
    } else unlock()
  }

  function surroundings(scene) {
    if (!wanted || destroyed || !context || failed) return
    if (!ambience && scene) ambience = landscape(context)
    ambience?.update(scene ? level : 0, scene)
  }

  return {sync, unlock, retry, destroy, surroundings}
}
