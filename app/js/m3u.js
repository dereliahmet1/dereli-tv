/* DereliTV - M3U parsing, country lists, filters */
(function () {
  'use strict';
  var D = window.DTV;
  var BASE = 'https://iptv-org.github.io/iptv/countries/';
  var cache = {};
  var CAT_TR = { General: 'Genel', News: 'Haber', Entertainment: 'Eğlence', Sports: 'Spor', Movies: 'Film', Series: 'Dizi',
    Music: 'Müzik', Kids: 'Çocuk', Documentary: 'Belgesel', Religious: 'Dini', Education: 'Eğitim', Culture: 'Kültür',
    Lifestyle: 'Yaşam', Comedy: 'Komedi', Animation: 'Animasyon', Undefined: 'Diğer', Legislative: 'Meclis', Shop: 'Alışveriş',
    Business: 'Ekonomi', Classic: 'Klasik', Outdoor: 'Doğa', Travel: 'Seyahat', Cooking: 'Mutfak', Family: 'Aile',
    Weather: 'Hava', Auto: 'Otomobil', Public: 'Kamu', Relax: 'Rahatlama', Science: 'Bilim', Interactive: 'İnteraktif' };
  D.catName = function (c) { return CAT_TR[c] || c; };

  D.parseM3U = function (text, cc) {
    var lines = text.split(/\r?\n/), out = [], cur = null;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!l) continue;
      if (l.indexOf('#EXTINF') === 0) {
        var a = {}, re = /([\w-]+)="([^"]*)"/g, m;
        while ((m = re.exec(l))) a[m[1]] = m[2];
        var name = l.slice(l.lastIndexOf(',') + 1).trim();
        var q = /\((\d{3,4})p\)/.exec(name);
        cur = { cc: cc, id: a['tvg-id'] || '', logo: a['tvg-logo'] || '', cats: (a['group-title'] || 'Undefined').split(';'),
          raw: name, q: q ? +q[1] : 0, bad: /\[(Geo-blocked|Not 24\/7)\]/.test(name), h: '', ua: '', ref: '', url: '' };
        cur.name = name.replace(/\s*\(\d{3,4}p\)/g, '').replace(/\s*\[[^\]]*\]/g, '').trim() || name;
      } else if (cur && l.indexOf('#EXTVLCOPT:') === 0) {
        var kv = l.slice(11), eq = kv.indexOf('=');
        if (kv.slice(0, eq) === 'http-user-agent') cur.ua = kv.slice(eq + 1);
        if (kv.slice(0, eq) === 'http-referrer') cur.ref = kv.slice(eq + 1);
      } else if (cur && l.charAt(0) !== '#') {
        cur.url = l; cur.h = (window.DTV_HEALTH || {})[l] || '';
        if (/^https?:\/\//.test(l) && !/\.mpd(\?|$)/.test(l)) out.push(cur);   /* DASH is not played here */
        cur = null;
      }
    }
    return out;
  };

  /* Backup streams for a channel come from the iptv-org API (js/alts-data.js, see tools/gen-alts.py): c.alts = [stream, ...]. */
  function attachAlts(list) {
    var A = window.DTV_ALTS || {}, H = window.DTV_HEALTH || {};
    list.forEach(function (c) {
      var a = c.id && A[c.id], mk = function (url, q, ua, ref) {
        return { cc: c.cc, id: c.id, name: c.name, raw: c.raw, logo: c.logo, cats: c.cats, q: q, bad: c.bad, h: H[url] || '', ua: ua, ref: ref, url: url };
      };
      if (a) c.alts = a.map(function (x) { return mk(x[0], x[1], x[2], x[3]); });
      /* bad certificate: VLC asks "accept?", the TV cannot. Try the plain-http address of the same stream as the first backup. */
      if (c.h === 'c' && /^https:/.test(c.url)) c.alts = [mk(c.url.replace(/^https:/, 'http:'), c.q, c.ua, c.ref)].concat(c.alts || []);
    });
    return list;
  }
  D.loadCountry = function (cc) {
    if (cache[cc]) return Promise.resolve(cache[cc]);
    return fetch(BASE + cc + '.m3u').then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (t) {
      cache[cc] = attachAlts(D.parseM3U(t, cc));
      return cache[cc];
    });
  };

  var HW = { '': 0, g: 1, c: 2, d: 2, x: 3 };
  D.filterChannels = function (list, cat) {
    var s = D.settings;
    return list.filter(function (c) {
      if (s.hideBad && c.bad) return false;
      if (s.hideDead && c.h === 'x') return false;      /* 3+ failed tests in a row; a single bad day never hides a channel */
      if (s.q720 && c.q && c.q < 720) return false;
      if (cat && cat !== '*' && c.cats.indexOf(cat) < 0) return false;
      return true;
    }).map(function (c, i) { return [c, i]; }).sort(function (a, b) { return (HW[a[0].h] || 0) - (HW[b[0].h] || 0) || a[1] - b[1]; })
      .map(function (x) { return x[0]; });
  };
  D.categories = function (list) {
    var n = {};
    list.forEach(function (c) { c.cats.forEach(function (k) { n[k] = (n[k] || 0) + 1; }); });
    return Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).map(function (k) { return { k: k, n: n[k] }; });
  };

  /* Country ordering: continent rows, countries alphabetical (Turkish collation) inside each. */
  D.GROUPS = [['eu', 'Avrupa'], ['as', 'Asya'], ['na', 'Kuzey Amerika'], ['sa', 'Güney Amerika'], ['af', 'Afrika'], ['oc', 'Okyanusya']];
  D.orderCountries = function () {
    var all = window.DTV_COUNTRIES.filter(function (c) { return c.k > 0 && c.c !== 'int' && c.c !== 'tr'; });
    var groups = {}, flat = [];
    D.GROUPS.forEach(function (g) {
      groups[g[0]] = all.filter(function (c) { return c.g === g[0]; }).sort(function (a, b) { return a.t.localeCompare(b.t, 'tr'); });
      flat = flat.concat(groups[g[0]]);
    });
    return { groups: groups, all: flat };
  };
  D.country = function (cc) { return window.DTV_COUNTRIES.filter(function (c) { return c.c === cc; })[0]; };
})();
