/* 苔灯日和 · 天气与光照
 * Weather data by https://open-meteo.com/ (CC BY 4.0).
 * WMO codes are grouped into six scene effects. Sunrise/dusk are computed locally.
 */
(() => {
  'use strict';
  const MIN = 60000, DAY = 1440 * MIN, PERIOD = 30 * MIN;
  const RAD = Math.PI / 180;
  const KINDS = ['clear', 'cloud', 'rain', 'storm', 'snow', 'fog'];
  const CACHE = 'mosslight.weather.v1.';
  const labels = {system: '系统定位', ip: 'IP 近似定位', manual: '手动坐标', estimated: '本机时钟'};
  const round = n => Math.round(n * 100) / 100;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const smooth = (a, b, n) => {
    const f = clamp((n - a) / (b - a), 0, 1);
    return f*f*(3 - 2*f);
  };
  let geoRequestId = 0;

  function point(lat, lon, locSource, name) {
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    const city = typeof name === 'string' ? name.replace(/[^\p{L}\p{M} .-]/gu, '').trim().slice(0, 30) : '';
    return {lat: round(lat), lon: round(lon), locSource, city};
  }
  function manualPoint(coords) {
    if (coords == null) return null;
    const p = point(coords.lat, coords.lon, 'manual', coords.city);
    if (!p) throw new RangeError('纬度应在 -90 至 90 之间，经度应在 -180 至 180 之间');
    return p;
  }
  const same = (a, b) => !!(a && b && a.lat === b.lat && a.lon === b.lon);
  const hhmm = time => {
    const date = new Date(time + 30000);
    return [date.getHours(), date.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
  };

  // NOAA solar position approximation. Keep all orbital calculations in UTC.
  // Clock display uses the computer's local time, including DST at each event.
  // https://gml.noaa.gov/grad/solcalc/solareqns.PDF
  function solarTerms(ms) {
    const y = new Date(ms).getUTCFullYear(), start = Date.UTC(y, 0, 1);
    const g = 2 * Math.PI * (ms - start - DAY / 2) / (Date.UTC(y + 1, 0, 1) - start);
    const c = Math.cos(g), s = Math.sin(g), c2 = Math.cos(2*g), s2 = Math.sin(2*g);
    const eq = 229.18 * (0.000075 + 0.001868*c - 0.032077*s - 0.014615*c2 - 0.040849*s2);
    const dec = 0.006918 - 0.399912*c + 0.070257*s - 0.006758*c2 + 0.000907*s2
      - 0.002697*Math.cos(3*g) + 0.00148*Math.sin(3*g);
    return {eq, dec};
  }
  function solarDay(date, p) {
    const localNoon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12).getTime();
    const sinLat = Math.sin(RAD*p.lat), cosLat = Math.cos(RAD*p.lat);
    const noon0 = (720 - p.lon * 4) * MIN;
    const base = noon0 + Math.round((localNoon - noon0) / DAY) * DAY;
    const noon = base - solarTerms(base).eq * MIN;
    const ratio = dec => (Math.sin(-0.833 * RAD) - sinLat * Math.sin(dec)) / (cosLat * Math.cos(dec));
    const v = ratio(solarTerms(noon).dec);
    const isPolar = v < -1 ? 'day' : v > 1 ? 'night' : null;
    function crossing(direction) {
      if (isPolar) return '--:--';
      let event = noon;
      for (let i = 0; i < 3; i++) {
        const {eq, dec} = solarTerms(event);
        const arc = Math.acos(clamp(ratio(dec), -1, 1)) / RAD;
        event = base + (direction * 4 * arc - eq) * MIN;
      }
      return hhmm(event);
    }
    return {sunrise: crossing(-1), sunset: crossing(1), isPolar};
  }
  function light(date, p, daily) {
    let altitude;
    if (p) {
      const t = date.getTime(), {eq, dec} = solarTerms(t);
      const ha = ((t % DAY / MIN + eq) / 4 + p.lon - 180) * RAD;
      const lat = p.lat * RAD;
      altitude = Math.asin(clamp(Math.sin(lat)*Math.sin(dec) + Math.cos(lat)*Math.cos(dec)*Math.cos(ha), -1, 1)) / RAD;
    } else {
      // No usable coordinates yet. Use the wall clock without inventing a city.
      const hour = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
      altitude = -50 * Math.cos(hour * Math.PI / 12);
    }
    return {...daily, daylight: smooth(-8, 10, altitude), dusk: 1 - smooth(0, 12, Math.abs(altitude))};
  }

  function scene(code) {
    if (!Number.isInteger(code)) return null;
    if (code === 0 || code === 1) return 'clear';
    if (code === 2 || code === 3) return 'cloud';
    if (code === 45 || code === 48) return 'fog';
    if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return 'rain';
    if ([71,73,75,77,85,86].includes(code)) return 'snow';
    if ([95,96,97,99].includes(code)) return 'storm';
    return null;
  }
  function randomKind(prev, lat, season) {
    const month = (new Date().getMonth() + (lat < 0 ? 6 : 0)) % 12;
    const winter = season && season !== 'auto' ? season === 'winter' : month < 2 || month === 11;
    const weights = winter ? [33,26,12,2,20,7] : season === 'summer' ? [42,23,21,9,0,5] : [39,27,20,6,2,6];
    // Give a manual reroll a visible result, even if the first choice would repeat.
    if (prev) weights[KINDS.indexOf(prev)] = 0;
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    return KINDS.find((_, i) => (r -= weights[i]) < 0) || 'clear';
  }

  async function getJson(url, signal, timeout) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal.aborted) throw new Error('cancelled');
    signal.addEventListener('abort', abort, {once: true});
    const timer = setTimeout(abort, timeout);
    try {
      const result = await fetch(url, {signal: controller.signal, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer'});
      if (!result.ok) throw new Error('HTTP ' + result.status);
      return await result.json();
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  }
  function geolocate(signal) {
    return new Promise(resolve => {
      const webview = window.chrome?.webview;
      const requestId = ++geoRequestId;
      const cancel = () => finish(null);
      const timer = setTimeout(cancel, 6500);
      let done = false;
      function finish(result) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        webview?.removeEventListener?.('message', onGeo);
        signal.removeEventListener('abort', cancel);
        resolve(result);
      }
      function onGeo({data}) {
        if (data?.type !== 'geo' || (data.requestId != null && data.requestId !== requestId)) return;
        finish(data.error ? null : point(data.lat, data.lon, 'system'));
      }
      if (signal.aborted) return cancel();
      signal.addEventListener('abort', cancel, {once: true});
      try {
        if (webview) {
          webview.addEventListener('message', onGeo);
          webview.postMessage({type: 'geo', requestId});
        } else if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            pos => finish(point(pos.coords.latitude, pos.coords.longitude, 'system')),
            cancel, {enableHighAccuracy: false, maximumAge: 0, timeout: 5800}
          );
        } else cancel();
      } catch { cancel(); }
    });
  }
  async function locate(signal) {
    const sys = await geolocate(signal);
    if (sys || signal.aborted) return sys;
    try {
      const info = await getJson('https://api.country.is/?fields=city,location', signal, 5500);
      return point(info.location?.latitude, info.location?.longitude, 'ip', info.city);
    } catch { return null; }
  }
  async function current(p, signal) {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + p.lat + '&longitude=' + p.lon +
      '&current=temperature_2m,weather_code&forecast_days=1';
    const result = await getJson(url, signal, 8500);
    const kind = scene(result.current?.weather_code), temp = result.current?.temperature_2m;
    if (!kind || !Number.isFinite(temp) || temp < -100 || temp > 70) throw new Error('invalid weather');
    return {kind, temp: Math.round(temp), updatedAt: Date.now()};
  }
  // Store only the last coarsened automatic location and last manual query.
  // No IP address or raw high-precision location is written to this cache.
  function readCache(manual) {
    try {
      const data = JSON.parse(localStorage.getItem(CACHE + (manual ? 'manual' : 'auto')));
      if (!data || !Number.isFinite(data.updatedAt) || !KINDS.includes(data.kind) || !Number.isFinite(data.temp)) return null;
      const age = Date.now() - data.updatedAt;
      if (age < 0 || age > 7*DAY) return null;
      const p = point(data.lat, data.lon, manual ? 'manual' : data.locSource === 'ip' ? 'ip' : 'system', data.city);
      if (!p || (manual && !same(p, manual))) return null;
      return {p, weather: age < 6*60*MIN ? {kind: data.kind, temp: data.temp, updatedAt: data.updatedAt} : null};
    } catch { return null; }
  }
  function writeCache(p, weather) {
    try {
      localStorage.setItem(CACHE + (p.locSource === 'manual' ? 'manual' : 'auto'), JSON.stringify({...p, ...weather}));
    } catch { /* Storage may be disabled. Keep the current scene in memory. */ }
  }

  function create(options = {}) {
    let mode = options.mode === 'random' ? 'random' : 'real';
    let manual = manualPoint(options.coords);
    let cached = readCache(manual);
    let place = manual || cached?.p || null;
    const blank = () => ({kind: 'clear', temp: null, updatedAt: 0});
    let weather = cached?.weather || blank();
    let status = 'loading', lastPlace = false;
    let started = false, destroyed = false, active = null, interval = null, lastAttempt = 0;
    let lastKey, daily, lastSecond, sun;
    // An optional display instant (epoch ms or Date) affects only this snapshot's
    // sunlight. Never move the refresh clock, age the cache or reroll weather here.
    function get(displayTimestampMs = Date.now()) {
      let date = new Date(displayTimestampMs);
      if (!Number.isFinite(date.getTime())) date = new Date();
      const src = place?.locSource || 'estimated';
      const location = place ? place.city || (place.lat.toFixed(2) + '°, ' + place.lon.toFixed(2) + '°') : '本地时间';
      // Proxy exits can be many time zones away. Keep the user's clock plausible
      // and make the reduced source accuracy visible, without overriding manual locations.
      const delta = (place?.lon || 0) + date.getTimezoneOffset()/4;
      const remote = src === 'ip' && Math.abs(((delta + 540) % 360) - 180) > 60;
      const p = remote ? null : place;
      const dayKey = [date.getFullYear(), date.getMonth(), date.getDate(), date.getTimezoneOffset(), p?.lat, p?.lon].join('/');
      if (lastKey !== dayKey) {
        lastKey = dayKey;
        daily = p ? solarDay(date, p) : {sunrise: '06:00', sunset: '18:00', isPolar: null};
        lastSecond = null;
      }
      const second = Math.floor(date.getTime() / 1000);
      if (lastSecond !== second) {
        lastSecond = second;
        sun = light(date, p, daily);
      }
      const origin = lastPlace ? '上次位置' : labels[src];
      const source = {
        loading: '正在更新天气',
        cached: '上次天气 · ' + origin,
        offline: place ? '天气离线 · 暂用晴天' : '未能定位 · 暂用晴天',
        random: '随机天气',
        live: origin + ' · Open-Meteo'
      }[status] + (remote ? ' · 晨昏按本机' : '');
      return {mode, status, source, location, locSource: src, lat: place?.lat ?? null, lon: place?.lon ?? null,
        estimatedSun: !p, ...weather, ...sun};
    }
    function emit() {
      const snapshot = get();
      if (!destroyed && typeof options.onChange === 'function') options.onChange(snapshot);
      return snapshot;
    }
    async function refresh() {
      if (destroyed) return get();
      active?.abort();
      active = null;
      lastAttempt = Date.now();
      if (mode === 'random') {
        weather = {kind: randomKind(status === 'random' ? weather.kind : null, place?.lat, options.season?.()), temp: null, updatedAt: lastAttempt};
        status = 'random';
        return emit();
      }
      const controller = active = new AbortController();
      const {signal} = controller;
      cached = readCache(manual);
      if (status === 'random') weather = cached?.weather || blank();
      status = 'loading';
      emit();
      const located = manual || await locate(signal);
      if (signal.aborted) return get();
      lastPlace = !located;
      const next = located || place || cached?.p || null;
      const previous = same(place, next) && weather.updatedAt && Date.now() - weather.updatedAt < 6*60*MIN
        ? weather : (same(next, cached?.p) && cached?.weather) || null;
      place = next;
      if (place) {
        weather = previous || blank();
        emit();
        try {
          const fresh = await current(place, signal);
          if (signal.aborted) return get();
          weather = fresh;
          status = 'live';
          // Failed re-location should not renew a stale location indefinitely.
          if (located) writeCache(place, weather);
        } catch {
          if (signal.aborted) return get();
          status = previous ? 'cached' : 'offline';
        }
      } else {
        weather = blank();
        status = 'offline';
      }
      active = null;
      return emit();
    }
    function wake(event) {
      const elapsed = Date.now() - lastAttempt;
      if (elapsed < 0 || elapsed >= PERIOD || (event?.type === 'online' && ['offline','cached'].includes(status))) refresh();
    }
    function start() {
      if (started || destroyed) return Promise.resolve(get());
      started = true;
      interval = setInterval(wake, 30000);
      window.addEventListener('online', wake);
      window.addEventListener('pageshow', wake);
      document.addEventListener('visibilitychange', wake);
      return refresh();
    }
    function destroy() {
      destroyed = true;
      active?.abort();
      clearInterval(interval);
      window.removeEventListener('online', wake);
      window.removeEventListener('pageshow', wake);
      document.removeEventListener('visibilitychange', wake);
    }
    function setMode(value) {
      if (value !== 'real' && value !== 'random') throw new RangeError('无效的天气模式');
      if (destroyed || mode === value) return Promise.resolve(get());
      mode = value;
      return started ? refresh() : Promise.resolve(get());
    }
    function setCoords(value) {
      if (destroyed) return Promise.resolve(get());
      manual = manualPoint(value);
      cached = readCache(manual);
      place = manual || cached?.p || null;
      lastPlace = false;
      if (mode === 'random') return Promise.resolve(emit());
      weather = cached?.weather || blank();
      return started ? refresh() : Promise.resolve(get());
    }
    return Object.freeze({start, get, setMode, setCoords, refresh, destroy});
  }
  window.TownWeather = Object.freeze({create});
})();
