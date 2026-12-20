/* DereliTV - views, remote-control navigation, player overlay */
(function () {
  'use strict';
  var D = window.DTV, $ = D.$, esc = D.esc;
  /* desktop browser preview: scale the 1920x1080 stage to the window */
  if (!window.tizen) { var fit = function () { document.documentElement.style.zoom = Math.min(innerWidth / 1920, innerHeight / 1080); }; fit(); addEventListener('resize', fit); }
  var stack = [], curEl = null, lastFocusKey = {}, listState = null;
  var inPlayer = false, pl = { list: [], idx: 0, ret: null, hideT: 0, status: '', pct: 0, st: 'loading' };

  /* ---------- cards ---------- */
  function logoHTML(c) {
    var ini = '<div class="tile" style="background:hsl(' + D.hue(c.name) + ',45%,38%)">' + esc(D.initials(c.name)) + '</div>';
    return c.logo ? '<img class="logo-img" loading="lazy" crossorigin="anonymous" referrerpolicy="no-referrer" src="' + esc(c.logo) + '" alt="">' : ini;
  }
  function isFav(c) { return D.store.get('fav', []).some(function (f) { return f.url === c.url; }); }
  function chanCard(c, i, act) {
    var cn = D.country(c.cc);
    return '<div class="card chan f" data-act="' + act + '" data-i="' + i + '"><div class="logo" data-name="' + esc(c.name) + '">' + logoHTML(c) + '</div>' +
      '<div class="nm">' + esc(c.name) + '</div><div class="sub">' + (cn ? D.flag(c.cc, 'mini') : '') + (c.q ? c.q + 'p' : '') + (c.alts && c.alts.length ? ' · +' + c.alts.length + ' yedek' : '') + (c.bad ? ' · sorunlu olabilir' : (c.h === 'c' ? ' · sertifika hatalı' : (c.h === 'g' ? ' · bölge kısıtlı?' : (c.h === 'd' ? ' · son testte açılmadı' : (c.h === 'x' ? ' · günlerdir açılmıyor' : ''))))) + '</div>' +
      (isFav(c) ? '<span class="star">★</span>' : '') + '</div>';
  }
  function flagCard(c) {
    return '<div class="card flagc f" data-act="country" data-cc="' + c.c + '">' + D.flag(c.c, 'flag') +
      '<div class="nm">' + esc(c.t) + '</div><div class="sub">' + c.k + ' kanal</div></div>';
  }
  function row(title, cards, cls) {
    return '<section class="rowsec"><h2>' + title + '</h2><div class="row ' + (cls || '') + '">' + cards + '</div></section>';
  }
  var BRAND = '<div class="brand"><svg viewBox="0 0 78 66" fill="none"><defs><linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4f4ef"/><stop offset="1" stop-color="#4fb4ff"/></linearGradient></defs>' +
    '<path d="M24 4l15 14L54 4" stroke="url(#bg1)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="4" y="16" width="70" height="46" rx="12" fill="url(#bg1)"/><rect x="10" y="22" width="58" height="34" rx="8" fill="#0d2230"/>' +
    '<path d="M33 30v18l16-9z" fill="#c4f4ef"/></svg><span class="bt">Dereli<em>TV</em></span></div>';
  function head(title, sub) {
    return '<header class="bar">' + (title === 'DereliTV' ? BRAND : '<h1>' + title + '</h1>') + (sub ? '<span class="sub">' + sub + '</span>' : '') + '<span class="clock"></span></header>';
  }


  /* ---------- "Bugün ne pişirsem?" ---------- */
  var cookOff = 0;
  function dayIdx() { var d = new Date(); return (Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) + cookOff) % window.DTV_RECIPES.length; }
  function cookRow() {
    var R = window.DTV_RECIPES, i = dayIdx(), r = R[i];
    return '<div class="cookrow"><div class="card cook f" data-act="cook" data-i="' + i + '"><span class="td-k">Bugün ne pişirsem?</span><b>' + esc(r.n) + '</b><em>' + esc(r.d) + '</em><small>' + esc(r.c) + ' · ' + esc(r.t) + ' · ' + esc(r.p) + '</small></div>' +
      '<div class="card allc f" data-act="recipes"><b>Tüm tarifler</b><span>' + R.length + ' tarif</span></div></div>';
  }

  /* ---------- views ---------- */
  var views = {};
  views.home = function () {
    var o = D.orderCountries(), fav = D.store.get('fav', []), rec = D.store.get('recent', []);
    var tr = D.country('tr');
    var left = (tr ? flagCard(tr).replace('flagc', 'flagc home') : '') +
      (fav.length ? fav.map(function (c, i) { return chanCard(c, i, 'fav'); }).join('') :
        '<div class="hint">Bir kanalın üzerinde OK tuşuna uzun basarak<br>buraya ekleyebilirsiniz ★</div>');
    var html = head('DereliTV') +
      '<div class="scroller"><div class="hero"><section class="rowsec heroL"><h2>Bizim kanallar</h2><div class="row">' + left + '</div></section>' +
      '<div class="wx card f" data-act="none" id="wx"></div></div>' +
      '<div class="today" id="today"></div>' + cookRow() +
      (rec.length ? row('Son izlenenler', rec.map(function (c, i) { return chanCard(c, i, 'recent'); }).join('')) : '') +
      D.GROUPS.map(function (g) { return o.groups[g[0]].length ? row(g[1] + ' <small>' + o.groups[g[0]].length + ' ülke</small>', o.groups[g[0]].map(flagCard).join('')) : ''; }).join('') +
      row('Diğer', '<div class="card allc f" data-act="all"><b>Tüm ülkeler</b><span>' + o.all.length + ' ülke</span></div>' +
        '<div class="card allc f" data-act="settings"><b>Ayarlar</b><span>tampon · filtre</span></div>') +
      '</div>';
    $('#view').innerHTML = html; D.mountWeather($('#wx')); D.mountToday($('#today'));
  };

  views.all = function () {
    var o = D.orderCountries();
    $('#view').innerHTML = head('Tüm ülkeler', o.all.length + ' ülke') + '<div class="scroller"><div class="grid flags">' + o.all.map(flagCard).join('') + '</div></div>';
  };

  views.settings = function () {
    var s = D.settings;
    var opt = function (v, lbl) { return '<div class="card opt f' + (s.buffer === v ? ' on' : '') + '" data-act="buf" data-v="' + v + '">' + lbl + '</div>'; };
    var tog = function (k, lbl) { return '<div class="card opt wide f' + (s[k] ? ' on' : '') + '" data-act="toggle" data-k="' + k + '"><b>' + lbl + '</b><span>' + (s[k] ? 'Açık' : 'Kapalı') + '</span></div>'; };
    $('#view').innerHTML = head('Ayarlar') + '<div class="scroller">' +
      row('Tampon (canlı yayın gecikmesi artar, takılma azalır)', opt(3, 'Düşük · 3 sn') + opt(8, 'Normal · 8 sn') + opt(20, 'Yüksek · 20 sn') + opt(45, 'Maç modu · 45 sn')) +
      row('Filtreler', tog('hideBad', 'Sorunlu kanalları gizle (coğrafi engel, 7/24 değil)') + tog('q720', '720p altını gizle') + tog('hideDead', 'Günlerdir açılmayanları gizle (3 testte üst üste başarısız)')) +
      row('Veri', '<div class="card opt wide f" data-act="log"><b>Tanı günlüğü</b><span>yayın denemeleri ve hatalar</span></div><div class="card opt wide f" data-act="clear"><b>Favorileri ve geçmişi temizle</b><span>geri alınamaz</span></div>') +
      '<p class="about">DereliTV v1.0 · kanal listeleri iptv-org (github.com/iptv-org/iptv) · bayraklar flag-icons · hava durumu Open-Meteo</p></div>';
  };


  views.recipe = function (p) {
    var R = window.DTV_RECIPES, r = R[p.i];
    $('#view').innerHTML = head(esc(r.n), esc(r.c + ' · ' + r.t + ' · ' + r.p)) + '<div class="scroller"><div class="recipe">' +
      '<section class="rc-l"><h2>Malzemeler</h2><ul>' + r.i.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="rc-r"><h2>Yapılışı</h2><ol>' + r.s.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section></div>' +
      '<div class="chips rc-act"><div class="chip f" data-act="cookother" data-i="' + p.i + '">Başka tarif öner</div><div class="chip f" data-act="recipes">Tüm tarifler</div></div></div>';
  };
  views.recipes = function (p) {
    var R = window.DTV_RECIPES, cat = p.cat || '*', cats = [];
    R.forEach(function (r) { if (cats.indexOf(r.c) < 0) cats.push(r.c); });
    var chips = '<div class="chip f' + (cat === '*' ? ' on' : '') + '" data-act="rcat" data-v="*">Tümü ' + R.length + '</div>' + cats.map(function (c) {
      return '<div class="chip f' + (cat === c ? ' on' : '') + '" data-act="rcat" data-v="' + esc(c) + '">' + esc(c) + ' ' + R.filter(function (r) { return r.c === c; }).length + '</div>'; }).join('');
    var cards = R.map(function (r, i) { return cat === '*' || r.c === cat ? '<div class="card rec f" data-act="rec" data-i="' + i + '"><b>' + esc(r.n) + '</b><em>' + esc(r.d) + '</em><small>' + esc(r.c) + ' · ' + esc(r.t) + '</small></div>' : ''; }).join('');
    $('#view').innerHTML = head('Tarifler', 'bugün ne pişirsem?') + '<div class="scroller"><div class="chips">' + chips + '</div><div class="grid recs">' + cards + '</div></div>';
  };

  views.log = function () {
    var l = D.store.get('log', []), f = function (t) { var d = new Date(t); return D.pad(d.getHours()) + ':' + D.pad(d.getMinutes()) + ':' + D.pad(d.getSeconds()); };
    var cnt = {}; l.forEach(function (x) { if (x.s === 'error') cnt[x.e || '?'] = (cnt[x.e || '?'] || 0) + 1; });
    var sum = Object.keys(cnt).map(function (k) { return esc(k) + ' ×' + cnt[k]; }).join(' · ') || 'hata yok';
    var rows = l.slice(0, 18).map(function (x) {
      return '<div class="logrow ' + x.s + '"><span>' + f(x.t) + '</span><b>' + esc(x.ch || '') + '</b><i>' + esc(x.s) + '</i><em>' + esc((x.e || '') + (x.host ? ' · ' + x.host : '') + (x.ua ? ' · UA' : '') + (x.ref ? ' · Ref' : '')) + '</em></div>';
    }).join('') || '<div class="loading">Henüz kayıt yok. Bir kanal açınca burada görünür.</div>';
    $('#view').innerHTML = head('Tanı günlüğü', 'son 18 olay') + '<div class="scroller"><div class="logsum">Hatalar: ' + sum + '</div><div class="logs">' + rows + '</div></div>';
  };

  views.country = function (p) {
    var c = D.country(p.cc), title = D.flag(p.cc, 'hflag') + ' ' + esc(c ? c.t : p.cc);
    $('#view').innerHTML = head(title, c ? c.k + ' kanal' : '') + '<div class="scroller"><div class="loading">Kanallar yükleniyor…</div></div>';
    D.loadCountry(p.cc).then(function (all) {
      if (top().name !== 'country' || top().params.cc !== p.cc) return;
      var cat = p.cat || '*', list = D.filterChannels(all, cat);
      listState = { all: all, list: list, shown: 0, cat: cat, cc: p.cc };
      var sub = $('.bar .sub'); if (sub) sub.textContent = D.filterChannels(all, '*').length + ' kanal' + (all.length > D.filterChannels(all, '*').length ? ' (' + (all.length - D.filterChannels(all, '*').length) + ' gizli)' : '');
      var cats = D.categories(D.filterChannels(all, '*'));
      var chips = '<div class="chip f' + (cat === '*' ? ' on' : '') + '" data-act="cat" data-v="*">Tümü ' + D.filterChannels(all, '*').length + '</div>' +
        cats.map(function (k) { return '<div class="chip f' + (cat === k.k ? ' on' : '') + '" data-act="cat" data-v="' + esc(k.k) + '">' + esc(D.catName(k.k)) + ' ' + k.n + '</div>'; }).join('');
      $('#view .scroller').innerHTML = '<div class="chips">' + chips + '</div><div class="grid chans" id="chans"></div>' +
        (list.length ? '' : '<div class="loading">Bu filtrede kanal yok. Ayarlardan filtreleri gevşetebilirsiniz.</div>');
      more(); restoreFocus();
    }).catch(function () {
      $('#view .scroller').innerHTML = '<div class="loading">Liste yüklenemedi. İnternet bağlantısını kontrol edip tekrar deneyin.</div>';
    });
  };
  function more() {
    var g = $('#chans'); if (!g || !listState) return;
    var s = listState, end = Math.min(s.shown + 60, s.list.length), h = '';
    for (var i = s.shown; i < end; i++) h += chanCard(s.list[i], i, 'chan');
    g.insertAdjacentHTML('beforeend', h); s.shown = end;
  }

  /* ---------- navigation ---------- */
  function top() { return stack[stack.length - 1]; }
  function go(name, params, replace) {
    if (curEl && top()) lastFocusKey[top().name + (top().params.cc || '')] = focusKey(curEl);
    if (replace) stack.pop();
    stack.push({ name: name, params: params || {} });
    views[name](params || {}); tickClock();
    if (name !== 'country') restoreFocus();
  }
  function back() {
    if (stack.length <= 1) { try { tizen.application.getCurrentApplication().exit(); } catch (e) { /* browser */ } return; }
    stack.pop(); var t = stack.pop(); go(t.name, t.params);
  }
  function focusKey(el) { return el.dataset.act + '|' + (el.dataset.cc || el.dataset.i || el.dataset.v || el.dataset.k || ''); }
  function items() { return Array.prototype.slice.call(document.querySelectorAll((inPlayer ? '#player' : '#view') + ' .f')); }
  function setFocus(el) {
    if (curEl) curEl.classList.remove('focus');
    curEl = el; if (!el) return; el.classList.add('focus');
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* old engine */ }
    if (el.dataset.act === 'chan' && listState && +el.dataset.i > listState.shown - 12 && listState.shown < listState.list.length) more();
  }
  function restoreFocus() {
    var all = items(); if (!all.length) { curEl = null; return; }
    var key = top() && lastFocusKey[top().name + (top().params.cc || '')], hit = null;
    if (key) all.forEach(function (e) { if (!hit && focusKey(e) === key) hit = e; });
    setFocus(hit || all[0]);
  }
  function move(dir) {
    var all = items(); if (!curEl || all.indexOf(curEl) < 0) { setFocus(all[0]); return; }
    var r0 = curEl.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2, best = null, bs = 1e9;
    all.forEach(function (e) {
      if (e === curEl) return;
      var r = e.getBoundingClientRect(); if (!r.width) return;
      var dx = r.left + r.width / 2 - x0, dy = r.top + r.height / 2 - y0, hor = dir === 'left' || dir === 'right';
      if ((dir === 'left' && dx > -4) || (dir === 'right' && dx < 4) || (dir === 'up' && dy > -4) || (dir === 'down' && dy < 4)) return;
      var sc = hor ? Math.abs(dx) + Math.abs(dy) * 4 : Math.abs(dy) + Math.abs(dx) * 2;
      if (sc < bs) { bs = sc; best = e; }
    });
    if (best) setFocus(best);
  }

  /* ---------- actions ---------- */
  function activate(el, long) {
    var a = el.dataset.act, i = +el.dataset.i;
    if (a === 'country') go('country', { cc: el.dataset.cc });
    else if (a === 'cook' || a === 'rec') go('recipe', { i: i });
    else if (a === 'recipes') go('recipes', {});
    else if (a === 'rcat') go('recipes', { cat: el.dataset.v }, true);
    else if (a === 'cookother') { var n = window.DTV_RECIPES.length, j = (i + 1 + Math.floor(Math.random() * (n - 1))) % n; go('recipe', { i: j }, true); }
    else if (a === 'all') go('all'); else if (a === 'settings') go('settings'); else if (a === 'log') go('log');
    else if (a === 'cat') { lastFocusKey['country' + listState.cc] = focusKey(el); go('country', { cc: listState.cc, cat: el.dataset.v }, true); }
    else if (a === 'chan') { if (long) toggleFav(listState.list[i]); else openPlayer(listState.list, i); }
    else if (a === 'fav') { var f = D.store.get('fav', []); if (long) { f.splice(i, 1); D.store.set('fav', f); go('home', {}, true); } else openPlayer(f, i); }
    else if (a === 'recent') openPlayer(D.store.get('recent', []), i);
    else if (a === 'buf') { D.settings.buffer = +el.dataset.v; D.saveSettings(); go('settings', {}, true); }
    else if (a === 'toggle') { var k = el.dataset.k; D.settings[k] = !D.settings[k]; D.saveSettings(); go('settings', {}, true); }
    else if (a === 'clear') { D.store.set('fav', []); D.store.set('recent', []); D.toast('Temizlendi'); }
  }
  function toggleFav(c) {
    var f = D.store.get('fav', []), k = f.findIndex(function (x) { return x.url === c.url; });
    if (k >= 0) { f.splice(k, 1); D.toast('Favorilerden çıkarıldı'); } else { f.unshift(c); D.toast('★ Bizim kanallar\'a eklendi'); }
    D.store.set('fav', f.slice(0, 60));
    if (!inPlayer) { var t = top(); go(t.name, t.params, true); }
  }
  function addRecent(c) {
    var r = D.store.get('recent', []).filter(function (x) { return x.url !== c.url; }); r.unshift(c); D.store.set('recent', r.slice(0, 12));
  }

  /* ---------- player ---------- */
  function openPlayer(list, idx) {
    inPlayer = true; pl.list = list; pl.idx = idx; pl.ret = curEl;
    document.body.classList.add('playing'); $('#player').classList.remove('hidden');
    playIdx(idx);
  }
  function playIdx(i, retry, altI) {
    if (i < 0 || i >= pl.list.length) return;
    retry = retry || 0; altI = altI || 0; clearTimeout(pl.wd);
    pl.idx = i; pl.alt = altI; var main = pl.list[i], ch = altI ? main.alts[altI - 1] : main; pl.status = retry ? 'Yeniden bağlanılıyor… (' + retry + ')' : 'Yükleniyor…';
    if (!retry && !altI) addRecent(main);
    drawOverlay(); pokeOverlay();
    D.player.start(ch, { onState: function (s, x) {
      if (pl.idx !== i) return;
      pl.st = s; pl.pct = (s === 'buffering' && x) ? x : 0;
      if (s === 'loading' || s === 'buffering' || s === 'error' || s === 'ended') pokeOverlay(true); else if (s === 'playing') pokeOverlay();
      pl.status = { loading: 'Yükleniyor…', playing: 'Canlı', paused: 'Duraklatıldı', buffering: 'Tamponlanıyor' + (x ? ' %' + x : '…'), ended: 'Yayın bitti',
        error: 'Yayın açılamadı' + (x ? ' (' + x + ')' : '') }[s] || s;
      /* stuck buffering for 25 s: reconnect (max 2 tries) */
      if (s === 'buffering') { clearTimeout(pl.wd); pl.wd = setTimeout(function () {
        if (inPlayer && pl.idx === i && retry < 2) { D.toast('Yayın takıldı, yeniden bağlanılıyor…'); playIdx(i, retry + 1, altI); } }, 25000); }
      else if (s === 'playing' || s === 'paused') clearTimeout(pl.wd);
      if (s === 'error') {
        if (retry < 2) { pl.status = 'Bağlantı koptu, yeniden deneniyor…'; setTimeout(function () { if (inPlayer && pl.idx === i) playIdx(i, retry + 1, altI); }, 2000); }
        else if (main.alts && altI < main.alts.length) { D.toast('Yedek yayına geçiliyor (' + (altI + 1) + '/' + (main.alts.length + 1) + ')'); setTimeout(function () { if (inPlayer && pl.idx === i) playIdx(i, 0, altI + 1); }, 600); }
        else { ch.dead = true; pokeOverlay(true); pl.status = 'Yayın açılamadı' + (x ? ' (' + x + ')' : '') + ' · ▲ ▼ ile başka kanalı deneyin'; }
      }
      drawOverlay();
    } });
  }
  function drawOverlay() {
    var c = pl.list[pl.idx]; if (!c) return; var cn = D.country(c.cc);
    $('#player').innerHTML = '<div class="ov top"><div class="logo sm">' + logoHTML(c) + '</div><div><h1>' + (pl.idx + 1) + ' · ' + esc(c.name) + '</h1>' +
      '<div class="sub">' + (cn ? D.flag(c.cc, 'mini') + esc(cn.t) + ' · ' : '') + esc(c.cats.map(D.catName).join(', ')) + (c.q ? ' · ' + c.q + 'p' : '') + '</div></div><span class="clock"></span></div>' +
      (pl.st === 'loading' || pl.st === 'buffering' ? '<div class="ov mid"><div class="spin"></div><div class="pct">' + (pl.st === 'buffering' && pl.pct ? '%' + pl.pct : 'Bağlanıyor…') + '</div></div>' : '') +
      '<div class="ov bot"><div class="status">' + esc(pl.status) + '</div><div class="keys"><b>◀ kanal listesi</b> · <b>▶ seçenekler</b> · ◀ ▶ basılı tut: 30 sn atla · ▲ ▼ kanal · OK duraklat · OK uzun: ★ favori · GERİ çık</div></div>';
    tickClock();
  }
  function pokeOverlay(stay) {
    var p = $('#player'); p.classList.remove('ov-hide'); clearTimeout(pl.hideT);
    if (!stay) pl.hideT = setTimeout(function () { p.classList.add('ov-hide'); }, 4500);
  }
  function closePlayer() {
    D.player.stop(); inPlayer = false; clearTimeout(pl.hideT); clearTimeout(pl.wd); stopScrub(); panel.kind = ''; $('#pp').classList.add('hidden');
    document.body.classList.remove('playing'); $('#player').classList.add('hidden');
    var t = top(); if (t.name === 'home') go('home', {}, true); else restoreFocus();
  }
  function playerKey(k) {
    if (k === 38 || k === 427) { playIdx(pl.idx - 1); }
    else if (k === 40 || k === 428) { playIdx(pl.idx + 1); }
    else if (k === 415 || k === 19 || k === 10252) { D.player.toggle(); pokeOverlay(); }
    else if (k === 403) toggleFav(pl.list[pl.idx]);
    else if (k === 404) nextAlt();
    else if (k === 457 || k === 10133) pokeOverlay();
    else if (k === 10009 || k === 27 || k === 8 || k === 413) closePlayer();
  }

  /* ---------- keys ---------- */
  var enterT = 0, enterDown = false, enterLong = false;

  /* ---------- player side panels: LEFT = channel list, RIGHT = options ---------- */
  var panel = { kind: '', i: 0 };
  var BUFS = [3, 8, 20, 45];
  function curStream() { var m = pl.list[pl.idx]; return pl.alt ? m.alts[pl.alt - 1] : m; }
  function optItems() {
    var m = pl.list[pl.idx], cn = D.country(m.cc), cs = curStream(), host = (cs.url.match(/^https?:\/\/([^\/]+)/) || [])[1] || '', f = isFav(m);
    var it = [{ t: (f ? '★ Favorilerden çıkar' : '☆ Favorilere ekle'), s: '', a: function () { toggleFav(m); drawPanel(); } }];
    if (m.alts && m.alts.length) it.push({ t: '⇄ Diğer yayına geç', s: 'şu an ' + ((pl.alt || 0) + 1) + '/' + (m.alts.length + 1), a: function () { closePanel(); nextAlt(); } });
    it.push({ t: 'Tampon: ' + D.settings.buffer + ' sn', s: 'OK: değiştir ve yeniden bağlan', a: function () {
      D.settings.buffer = BUFS[(BUFS.indexOf(D.settings.buffer) + 1) % BUFS.length]; D.saveSettings(); D.toast('Tampon ' + D.settings.buffer + ' sn'); playIdx(pl.idx, 0, pl.alt || 0); drawPanel(); } });
    it.push({ t: 'Yayın bilgisi', s: (cn ? cn.t + ' · ' : '') + (cs.q ? cs.q + 'p · ' : '') + host + (cs.ua ? ' · UA' : '') + (cs.ref ? ' · Ref' : ''), a: null });
    return it;
  }
  function drawPanel() {
    var el = $('#pp'); if (!panel.kind) return;
    if (panel.kind === 'list') {
      var L = pl.list, i = panel.i, n = 11, from = Math.max(0, Math.min(i - 5, L.length - n)), to = Math.min(L.length, from + n), h = '';
      for (var j = from; j < to; j++) {
        var c = L[j];
        h += '<div class="prow' + (j === i ? ' sel' : '') + (j === pl.idx ? ' cur' : '') + '"><span class="pn">' + (j + 1) + '</span><div class="logo xs">' + logoHTML(c) + '</div><b>' + esc(c.name) + '</b><em>' + (c.q ? c.q + 'p' : '') + '</em></div>';
      }
      el.innerHTML = '<div class="panel left"><div class="ph">Kanallar <small>' + (i + 1) + ' / ' + L.length + '</small></div>' + h + '<div class="pf">▲ ▼ gez · OK izle · GERİ kapat</div></div>';
    } else {
      var items = optItems(), h2 = items.map(function (x, j) {
        return '<div class="prow opt' + (j === panel.i ? ' sel' : '') + (x.a ? '' : ' info') + '"><b>' + esc(x.t) + '</b><em>' + esc(x.s) + '</em></div>'; }).join('');
      el.innerHTML = '<div class="panel right"><div class="ph">Seçenekler</div>' + h2 + '<div class="pf">▲ ▼ gez · OK seç · GERİ kapat</div></div>';
    }
  }
  function openPanel(kind) { panel.kind = kind; panel.i = kind === 'list' ? pl.idx : 0; clearTimeout(pl.hideT); $('#player').classList.add('ov-hide'); $('#pp').classList.remove('hidden'); drawPanel(); }
  function closePanel() { panel.kind = ''; $('#pp').classList.add('hidden'); pokeOverlay(); }
  function panelKey(k) {
    var max = panel.kind === 'list' ? pl.list.length - 1 : optItems().length - 1;
    if (k === 38) panel.i = Math.max(0, panel.i - 1);
    else if (k === 40) panel.i = Math.min(max, panel.i + 1);
    else if (k === 13) {
      if (panel.kind === 'list') { var i = panel.i; closePanel(); playIdx(i); return; }
      var x = optItems()[panel.i]; if (x && x.a) x.a(); return;
    }
    else if (k === 10009 || k === 27 || k === 8 || (k === 37 && panel.kind === 'list') || (k === 39 && panel.kind === 'opts')) { closePanel(); return; }
    drawPanel();
  }
  var scrubT = 0;
  function startScrub(ms) { var go = function () { D.player.seek(ms); D.toast((ms < 0 ? '⏪ ' : '⏩ ') + '30 sn'); pokeOverlay(); }; go(); scrubT = setInterval(go, 800); }
  function stopScrub() { clearInterval(scrubT); scrubT = 0; }
  var pkDown = {}, pkT = {}, pkFired = {};          /* player: remote keys with a long-press action (OK, right arrow) */
  function nextAlt() {
    var m = pl.list[pl.idx]; if (!m || !m.alts || !m.alts.length) { D.toast('Bu kanalın yedek yayını yok'); return; }
    D.toast('Diğer yayına geçiliyor'); playIdx(pl.idx, 0, ((pl.alt || 0) + 1) % (m.alts.length + 1));
  }
  document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (inPlayer) {
      e.preventDefault();
      if (panel.kind) { panelKey(k); return; }
      if (k === 13 || k === 37 || k === 39) {         /* OK: pause, hold = favorite. LEFT/RIGHT: tap = panels, hold = skip back/forward */
        if (pkDown[k]) return; pkDown[k] = true; pkFired[k] = false;
        pkT[k] = setTimeout(function () { pkFired[k] = true; if (k === 13) { toggleFav(pl.list[pl.idx]); pokeOverlay(); } else startScrub(k === 39 ? 30000 : -30000); }, k === 13 ? 650 : 900);
        return;
      }
      playerKey(k); return;
    }
    if (k === 37) move('left'); else if (k === 39) move('right'); else if (k === 38) move('up'); else if (k === 40) move('down');
    else if (k === 13) {
      e.preventDefault(); if (enterDown || !curEl) return; enterDown = true; enterLong = false;
      enterT = setTimeout(function () { enterLong = true; activate(curEl, true); }, 650); return;
    }
    else if (k === 10009 || k === 27 || k === 8) back();
    else return;
    e.preventDefault();
  });
  document.addEventListener('keyup', function (e) {
    var k = e.keyCode;
    if (inPlayer) {
      if (pkDown[k]) {
        pkDown[k] = false; clearTimeout(pkT[k]); if (k !== 13) stopScrub();
        if (!pkFired[k]) { if (k === 13) { D.player.toggle(); pokeOverlay(); } else openPanel(k === 37 ? 'list' : 'opts'); }
      }
      return;
    }
    if (k !== 13) return;
    clearTimeout(enterT); var was = enterDown; enterDown = false;
    if (was && !enterLong && curEl) activate(curEl, false);
  });
  document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('.f'); if (el && !inPlayer) { setFocus(el); activate(el, false); } });
  /* logo chain: CORS load (lets us read pixels) -> plain load -> delayed retry (rate limits) -> image proxy -> initials tile */
  var PROXY = 'https://wsrv.nl/?w=240&h=150&fit=contain&output=png&url=';
  function tileFor(t) {
    var p = t.parentNode; if (!p) return;
    p.classList.remove('dark');
    p.innerHTML = '<div class="tile" style="background:hsl(' + D.hue(p.dataset.name || '') + ',45%,38%)">' + esc(D.initials(p.dataset.name)) + '</div>';
  }
  document.addEventListener('error', function (e) {
    var t = e.target; if (!(t && t.classList && t.classList.contains('logo-img'))) return;
    var n = +t.dataset.try || 0, orig = t.dataset.orig || t.getAttribute('src'); t.dataset.orig = orig; t.dataset.try = n + 1;
    if (n === 0) { t.removeAttribute('crossorigin'); t.src = orig; }
    else if (n === 1) { setTimeout(function () { t.src = orig + (orig.indexOf('?') < 0 ? '?' : '&') + 'r=' + (Date.now() % 997); }, 1200 + Math.random() * 1800); }
    else if (n === 2) { t.setAttribute('crossorigin', 'anonymous'); t.src = PROXY + encodeURIComponent(orig.replace(/^https?:\/\//, '')); }
    else tileFor(t);
  }, true);
  /* transparent logos that are mostly light would vanish on the white tile: give them a dark one */
  document.addEventListener('load', function (e) {
    var t = e.target; if (!(t && t.classList && t.classList.contains('logo-img')) || !t.hasAttribute('crossorigin')) return;
    try {
      var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d');
      x.drawImage(t, 0, 0, 32, 32); var d = x.getImageData(0, 0, 32, 32).data, n = 0, light = 0, clear = 0;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 250) clear++;
        if (d[i + 3] > 40) { n++; if (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] > 200) light++; }
      }
      /* transparent background and a big share of near-white pixels: needs a dark tile */
      if (n > 12 && clear > 120 && light / n > 0.4) t.parentNode.classList.add('dark');
    } catch (err) { /* tainted: keep the light tile */ }
  }, true);

  /* ---------- background photos ---------- */
  var BG = ['08', '01', '04', '11', '06', '12', '03', '07', '10', '05', '02', '09'].map(function (n) { return 'img/bg/nature-' + n + '.jpg'; });
  var bgI = 0, bgOn = 0;
  function showBg() {
    var layers = document.querySelectorAll('#bg .bgl'); if (!layers.length) return;
    var next = layers[1 - bgOn], url = BG[bgI % BG.length], im = new Image();
    im.onload = function () {
      next.style.backgroundImage = 'url(' + url + ')'; next.classList.add('on'); layers[bgOn].classList.remove('on');
      bgOn = 1 - bgOn; bgI++;
    };
    im.src = url;
  }
  showBg(); setInterval(showBg, 45000);

  /* ---------- clock + boot ---------- */
  function tickClock() {
    var d = new Date(), s = D.pad(d.getHours()) + ':' + D.pad(d.getMinutes());
    Array.prototype.forEach.call(document.querySelectorAll('.clock'), function (c) { c.textContent = s; });
  }
  setInterval(tickClock, 15000);
  try {
    if (window.tizen && tizen.tvinputdevice) ['MediaPlay', 'MediaPause', 'MediaPlayPause', 'MediaStop', 'MediaFastForward', 'MediaRewind', 'ChannelUp', 'ChannelDown', 'Info', 'ColorF0Red', 'ColorF1Green']
      .forEach(function (n) { try { tizen.tvinputdevice.registerKey(n); } catch (e) { /* unsupported */ } });
  } catch (e) { /* browser */ }
  go('home', {});
})();
