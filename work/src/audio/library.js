// Each completed track is a single transaction. Neither the audio nor a pending
// download belongs in the world save. Reloading never initiates a transfer.
function openStore() {
  return new Promise((resolve,reject) => {
    const request = indexedDB.open('mosslight-music',1)
    request.onupgradeneeded = () => request.result.createObjectStore('tracks')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

function transaction(db, mode, action) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction('tracks',mode)
    const request = action(tx.objectStore('tracks'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = () => reject(tx.error)
  })
}

async function valid(bytes, track) {
  if (!bytes || bytes.byteLength !== track.size) return false
  const digest = await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(digest),n => n.toString(16).padStart(2,'0')).join('') === track.hash
}

// Both URLs point at the same recording at the same immutable Git revision.
// Limit each response before decoding or storing it, even without Content-Length.
async function downloadTrack(catalog,key,signal,progress) {
  const track = catalog.tracks[key]
  for (const endpoint of [catalog.raw,catalog.api]) {
    signal.throwIfAborted()
    const controller = new AbortController()
    const abort = () => controller.abort()
    signal.addEventListener('abort',abort,{once:true})
    let timer
    const resetTimeout = () => {
      clearTimeout(timer)
      timer = setTimeout(abort,18000)
    }
    try {
      const api = endpoint === catalog.api
      const url = endpoint + key + '.ogg' + (api ? '?ref=' + catalog.ref : '')
      resetTimeout()
      const response = await fetch(url,{
        signal:controller.signal, credentials:'omit', redirect:'error',
        cache:'no-store', referrerPolicy:'no-referrer',
        headers:api ? {Accept:'application/vnd.github.raw+json'} : {}
      })
      if (!response.ok || !response.body) throw new Error('Music unavailable')
      const reader = response.body.getReader()
      const bytes = new Uint8Array(track.size)
      let offset = 0
      for (;;) {
        const {done,value} = await reader.read()
        if (done) break
        resetTimeout()
        if (value.length > bytes.length - offset) throw new Error('Oversized track')
        bytes.set(value,offset)
        offset += value.length
        progress(offset)
      }
      if (offset !== track.size || !await valid(bytes.buffer,track)) throw new Error('Invalid recording')
      return bytes.buffer
    } catch (error) {
      if (signal.aborted || endpoint === catalog.api) throw error
      progress(0)
    } finally {
      clearTimeout(timer)
      signal.removeEventListener('abort',abort)
      controller.abort()
    }
  }
}

export function createLibrary(catalog,changed) {
  const entries = Object.entries(catalog.tracks)
  const complete = new Set()
  const total = entries.reduce((n,[,track]) => n+track.size,0)
  let db, job, closed = false, completedBytes = 0
  const state = {
    phase:'checking', count:0, length:entries.length, bytes:0, total, problem:'',
    init, download, pause, remove, read, dispose
  }
  function report(phase,problem='') {
    state.phase = phase
    state.count = complete.size
    state.bytes = completedBytes
    state.problem = problem
    if (!closed) changed()
  }

  async function init() {
    if (closed || job) return
    report('checking')
    try {
      db ||= await openStore()
      if (closed) return db.close()
      const hashes = new Set(await transaction(db,'readonly',store => store.getAllKeys()))
      complete.clear()
      completedBytes = 0
      for (const [key,track] of entries) {
        if (hashes.has(track.hash)) {
          complete.add(key)
          completedBytes += track.size
        }
      }
      report(complete.size === entries.length ? 'ready' : complete.size ? 'paused' : 'idle')
    } catch {
      db?.close()
      db = null
      report('error','storage')
    }
  }

  async function download() {
    if (closed || job || !['idle','paused','error'].includes(state.phase)) return false
    if (!db) {
      await init()
      if (!db || closed || job || state.phase === 'ready') return false
    }
    job = new AbortController()
    const {signal} = job
    let problem
    report('downloading')
    try {
      for (const [key,track] of entries) {
        if (complete.has(key)) continue
        signal.throwIfAborted()
        problem = 'network'
        const bytes = await downloadTrack(catalog,key,signal,received => {
          const next = completedBytes+received
          if (signal.aborted || Math.floor(next*100/total) === Math.floor(state.bytes*100/total)) return
          state.bytes = next
          changed()
        })
        signal.throwIfAborted()
        problem = 'storage'
        await transaction(db,'readwrite',store => store.put(bytes,track.hash))
        completedBytes += track.size
        complete.add(key)
        report('downloading')
      }
      report('ready')
      return !closed && !signal.aborted
    } catch {
      if (signal.aborted) report('paused')
      else report('error',problem)
      return false
    } finally { job = null }
  }

  function pause() { job?.abort() }

  async function read(key,signal) {
    const track = catalog.tracks[key]
    if (!db || !track || !complete.has(key)) throw new Error('Missing track')
    const bytes = await transaction(db,'readonly',store => store.get(track.hash))
    signal.throwIfAborted()
    if (!await valid(bytes,track)) {
      signal.throwIfAborted()
      await transaction(db,'readwrite',store => store.delete(track.hash))
      if (complete.delete(key)) completedBytes -= track.size
      report('error','damaged')
      throw new Error('Damaged track')
    }
    return bytes
  }

  async function remove() {
    if (closed || job || !db || !complete.size || state.phase === 'removing') return false
    report('removing')
    try {
      await transaction(db,'readwrite',store => store.clear())
      complete.clear()
      completedBytes = 0
      report('idle')
      return true
    } catch {
      report('error','storage')
      return false
    }
  }

  function dispose() {
    closed = true
    pause()
    db?.close()
  }
  return state
}
