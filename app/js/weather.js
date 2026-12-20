/* DereliTV - weather card (Open-Meteo, no key) */
(function () {
  'use strict';
  var D = window.DTV;
  var PLACES = window.DTV_CONFIG.weather.places;
  var url = function (pl) { return 'https://api.open-meteo.com/v1/forecast?latitude=' + pl.lat + '&longitude=' + pl.lon +
    '&timezone=Europe%2FIstanbul&wind_speed_unit=kmh&forecast_days=6' +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day' +
    '&hourly=temperature_2m,weather_code,precipitation_probability' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max'; };

  var S = function (inner, c) { return '<svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; };
  var SUN = '<circle cx="32" cy="32" r="11" fill="#ffd166" stroke="#ffd166"/><g stroke="#ffd166" stroke-width="4"><path d="M32 7v6M32 51v6M7 32h6M51 32h6M14 14l4 4M46 46l4 4M14 50l4-4M46 18l4-4"/></g>';
  var MOON = '<path d="M42 40a16 16 0 1 1-18-26 13 13 0 0 0 18 26z" fill="#cfe4ff" stroke="#cfe4ff"/>';
  var CLOUD = '<path d="M20 46h24a10 10 0 0 0 1-20 14 14 0 0 0-27 4 8 8 0 0 0 2 16z" fill="#dbe7ee" stroke="#dbe7ee"/>';
  var DARK = '<path d="M20 44h24a10 10 0 0 0 1-20 14 14 0 0 0-27 4 8 8 0 0 0 2 16z" fill="#9fb2bf" stroke="#9fb2bf"/>';
  var ICON = {
    clear: S(SUN), clearn: S(MOON),
    part: S('<g transform="translate(-8 -8) scale(.8)">' + SUN + '</g><g transform="translate(6 8) scale(.85)">' + CLOUD + '</g>'),
    partn: S('<g transform="translate(-6 -8) scale(.8)">' + MOON + '</g><g transform="translate(6 8) scale(.85)">' + CLOUD + '</g>'),
    cloud: S(CLOUD), dark: S(DARK),
    fog: S('<g stroke="#b9cad3" stroke-width="5"><path d="M12 24h40M8 34h44M14 44h38"/></g>'),
    rain: S(DARK + '<g stroke="#5dade2" stroke-width="4"><path d="M22 50l-3 8M32 50l-3 8M42 50l-3 8"/></g>'),
    snow: S(DARK + '<g stroke="#ffffff" stroke-width="4"><path d="M22 52v.1M32 56v.1M42 52v.1M27 57v.1M37 51v.1"/></g>'),
    storm: S(DARK + '<path d="M34 42l-8 12h7l-3 9 11-14h-7z" fill="#ffd166" stroke="#ffd166"/>')
  };
  function kind(code, day) {
    if (code === 0) return day ? 'clear' : 'clearn';
    if (code <= 2) return day ? 'part' : 'partn';
    if (code === 3) return 'dark';
    if (code <= 48) return 'fog';
    if (code <= 67 || (code >= 80 && code <= 82)) return 'rain';
    if (code <= 77 || code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'storm';
    return 'cloud';
  }
  function label(code) {
    if (code === 0) return 'Açık'; if (code <= 2) return 'Az bulutlu'; if (code === 3) return 'Kapalı';
    if (code <= 48) return 'Sisli'; if (code <= 57) return 'Çise'; if (code <= 67) return 'Yağmurlu';
    if (code <= 77) return 'Karlı'; if (code <= 82) return 'Sağanak'; if (code <= 86) return 'Kar sağanağı';
    return 'Fırtına';
  }
  var DIRS = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  var R = function (n) { return Math.round(n); };
  var wd = function (iso) { return new Date(iso + 'T12:00').toLocaleDateString('tr-TR', { weekday: 'short' }); };
  var hm = function (iso) { return iso.slice(11, 16); };

  D.weatherHTML = function (w, pl) {
    if (!w) return '<div class="wx-empty">Hava durumu yükleniyor…</div>';
    var c = w.current, d = w.daily, h = w.hourly;
    var now = c.time.slice(0, 13), start = h.time.findIndex(function (t) { return t.slice(0, 13) >= now; });
    if (start < 0) start = 0;
    var hours = '';
    for (var i = 0; i < 6; i++) {
      var j = start + i * 2, t = h.time[j]; if (!t) break;
      var hr = +t.slice(11, 13), day = hr >= 6 && hr < 20;
      hours += '<div class="wx-h"><span>' + hm(t) + '</span><i>' + ICON[kind(h.weather_code[j], day)] + '</i><b>' + R(h.temperature_2m[j]) + '°</b><em>' + (h.precipitation_probability[j] || 0) + '%</em></div>';
    }
    var days = '';
    for (var k = 1; k < 6 && d.time[k]; k++) {
      days += '<div class="wx-d"><span>' + wd(d.time[k]) + '</span><i>' + ICON[kind(d.weather_code[k], 1)] + '</i><b>' + R(d.temperature_2m_max[k]) + '°</b><u>' + R(d.temperature_2m_min[k]) + '°</u></div>';
    }
    return '<div class="wx-top"><i class="wx-big">' + ICON[kind(c.weather_code, c.is_day)] + '</i>' +
      '<div><div class="wx-place"><b>' + pl.name + '</b>' + (pl.sub ? ' · ' + pl.sub : '') + '</div><div class="wx-temp">' + R(c.temperature_2m) + '°</div>' +
      '<div class="wx-cond">' + label(c.weather_code) + ' · hissedilen ' + R(c.apparent_temperature) + '°</div></div>' +
      '<div class="wx-hl"><b>' + R(d.temperature_2m_max[0]) + '°</b><u>' + R(d.temperature_2m_min[0]) + '°</u></div></div>' +
      '<div class="wx-stats">' +
        '<div><span>Nem</span><b>%' + R(c.relative_humidity_2m) + '</b></div>' +
        '<div><span>Rüzgar</span><b>' + R(c.wind_speed_10m) + ' km/s ' + DIRS[Math.round(c.wind_direction_10m / 45) % 8] + '</b></div>' +
        '<div><span>Yağış</span><b>%' + (d.precipitation_probability_max[0] || 0) + '</b></div>' +
        '<div><span>UV</span><b>' + R(d.uv_index_max[0]) + '</b></div>' +
        '<div><span>Gün doğumu</span><b>' + hm(d.sunrise[0]) + '</b></div>' +
        '<div><span>Gün batımı</span><b>' + hm(d.sunset[0]) + '</b></div></div>' +
      '<div class="wx-hours">' + hours + '</div><div class="wx-days">' + days + '</div>';
  };

  var cached = D.store.get('wx2', null), box = null, idx = 0, timer = 0;
  function draw(first) {
    if (!box || !document.body.contains(box)) { clearInterval(timer); timer = 0; return; }
    var data = cached && cached.data, n = PLACES.length, k = 0;
    if (data) { while (k < n && !data[idx % n]) { idx++; k++; } }
    var cur = idx % n, html = data && data[cur] ? D.weatherHTML(data[cur], PLACES[cur]) : D.weatherHTML(null);
    var dots = '<div class="wx-dots">' + PLACES.map(function (_, j) { return '<i class="' + (j === cur ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    var inner = box.querySelector('.wx-in');
    if (!inner || first) { box.innerHTML = '<div class="wx-in">' + html + '</div>' + dots; return; }
    inner.classList.add('out');
    setTimeout(function () { if (!box) return; box.innerHTML = '<div class="wx-in out">' + html + '</div>' + dots; var e = box.querySelector('.wx-in'); setTimeout(function () { e.classList.remove('out'); }, 30); }, 260);
  }
  D.mountWeather = function (el) {
    box = el; clearInterval(timer); draw(true);
    timer = setInterval(function () { idx++; draw(false); }, window.DTV_CONFIG.weather.rotateMs || 3600);
    if (!cached || Date.now() - cached.at > 20 * 60 * 1000) {
      Promise.all(PLACES.map(function (pl) { return fetch(url(pl)).then(function (r) { return r.json(); }).then(function (d) { return d.current ? d : null; }).catch(function () { return null; }); }))
        .then(function (data) { if (!data.some(Boolean)) return; cached = { at: Date.now(), data: data }; D.store.set('wx2', cached); draw(true); });
    }
  };
})();
