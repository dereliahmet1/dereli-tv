/* DereliTV - small helpers */
(function () {
  'use strict';
  var D = window.DTV = window.DTV || {};
  D.$ = function (s, r) { return (r || document).querySelector(s); };
  D.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  D.store = {
    get: function (k, d) { try { var v = localStorage.getItem('dtv.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('dtv.' + k, JSON.stringify(v)); } catch (e) { /* full */ } }
  };
  D.settings = Object.assign({ buffer: 20, hideBad: true, hideDead: false, q720: false }, D.store.get('settings', {}));
  D.saveSettings = function () { D.store.set('settings', D.settings); };
  var toastT;
  D.toast = function (msg) {
    var t = D.$('#toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.add('hidden'); }, 3200);
  };
  /* diagnostic log: last 80 playback events, kept on the TV (Ayarlar > Tanı günlüğü) */
  D.log = function (ev) {
    var l = D.store.get('log', []); ev.t = Date.now(); l.unshift(ev); D.store.set('log', l.slice(0, 80));
  };
  D.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  D.flag = function (cc, cls) { return '<img class="' + (cls || 'flag') + '" src="img/flags/' + cc + '.svg" alt="">'; };
  /* initials tile when a logo is missing or broken */
  D.initials = function (name) {
    var stop = /^(tv|hd|sd|fhd|uhd|channel|kanal[ıi]?|tv[ıi]|türkiye|turkiye|the|plus|\+)$/i;
    var w = String(name || '?').replace(/\(.*?\)|\[.*?\]/g, ' ').split(/[\s\-_.]+/).filter(function (x) { return x && !stop.test(x); });
    if (!w.length) return String(name || '?').slice(0, 2).toUpperCase();
    return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, w[0].length <= 3 ? w[0].length : 2)).toUpperCase();
  };
  D.hue = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
})();
