/* DereliTV - "Bugün" card: date, proverb of the day (bundled), "Tarihte bugün" from Turkish Wikipedia (CC BY-SA, no key) */
(function () {
  'use strict';
  var D = window.DTV;
  var PROVERBS = [
    ['Damlaya damlaya göl olur.', 'Küçük birikimler zamanla büyük sonuçlar doğurur.'],
    ['Sabreden derviş muradına ermiş.', 'Sabırla beklemek sonunda istenene ulaştırır.'],
    ['Ağaç yaşken eğilir.', 'İnsan ne kadar erken eğitilirse o kadar kolay şekillenir.'],
    ['Bir elin nesi var, iki elin sesi var.', 'Birlikte çalışmak tek başına çalışmaktan daha verimlidir.'],
    ['Acele işe şeytan karışır.', 'Aceleyle yapılan işte hata yapma ihtimali artar.'],
    ['Gülü seven dikenine katlanır.', 'Bir şeyi isteyen, onunla gelen zorluklara da katlanmalıdır.'],
    ['Her yokuşun bir inişi vardır.', 'Zor günler de sonunda biter.'],
    ['Komşu komşunun külüne muhtaçtır.', 'İnsanlar birbirine her zaman ihtiyaç duyar.'],
    ['Ne ekersen onu biçersin.', 'İnsan yaptığının karşılığını görür.'],
    ['Sakla samanı, gelir zamanı.', 'Bugün işe yaramayan bir şey ileride lazım olabilir.'],
    ['Üzüm üzüme baka baka kararır.', 'İnsan çevresindekilerden etkilenir.'],
    ['Dost acı söyler.', 'Gerçek dost doğruyu açıkça söyler.'],
    ['Yuvarlanan taş yosun tutmaz.', 'Sürekli yer değiştiren ya da işini değiştiren kişi birikim yapamaz.'],
    ['Aç ayı oynamaz.', 'Karnı doymayan insandan verim beklenmez.'],
    ['Bin düşün bir söyle.', 'Konuşmadan önce iyice düşünmek gerekir.'],
    ['Çok yaşayan bilmez, çok gezen bilir.', 'Bilgi yaştan değil, deneyimden gelir.'],
    ['Ayağını yorganına göre uzat.', 'Harcamanı gelirine göre ayarla.'],
    ['Su akar, yolunu bulur.', 'Engeller kararlı olanı durduramaz.'],
    ['Yalancının mumu yatsıya kadar yanar.', 'Yalan uzun süre saklanamaz.'],
    ['Ak akçe kara gün içindir.', 'Birikim zor günler için yapılır.'],
    ['Terzi kendi söküğünü dikemez.', 'İnsan bazen başkasına yardım ederken kendi sorununu çözemez.'],
    ['Tatlı dil yılanı deliğinden çıkarır.', 'Güzel konuşmak en zor kişiyi bile ikna eder.'],
    ['Taşıma su ile değirmen dönmez.', 'Geçici kaynaklarla kalıcı iş yürümez.'],
    ['Evdeki hesap çarşıya uymaz.', 'Planlar çoğu zaman gerçeklerle tutmaz.'],
    ['Rüzgâr eken fırtına biçer.', 'Kötülük yapan daha büyük kötülükle karşılaşır.'],
    ['Zararın neresinden dönülürse kârdır.', 'Yanlış bir işten vazgeçmek ne zaman olsa yararlıdır.'],
    ['Armut piş, ağzıma düş.', 'Hiç çaba göstermeden sonuç beklemek boşunadır.'],
    ['Kedi uzanamadığı ciğere pis der.', 'İnsan elde edemediği şeyi kötüler.'],
    ['Sütten ağzı yanan yoğurdu üfleyerek yer.', 'Bir kez zarar gören her şeyde ihtiyatlı davranır.'],
    ['Her işte bir hayır vardır.', 'Olumsuz görünen şeylerde de bir fayda olabilir.'],
    ['Göze görünen köy kılavuz istemez.', 'Açık olan şey için kanıt aramaya gerek yoktur.'],
    ['Eşek hoşaftan ne anlar.', 'Değerini bilmeyene değerli şeyin faydası olmaz.']
  ];
  var MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var timer = 0, items = [], idx = 0, box = null;

  function dayOfYear(d) { return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); }
  function draw(first) {
    if (!box || !document.body.contains(box)) { clearInterval(timer); timer = 0; return; }
    var d = new Date(), p = PROVERBS[dayOfYear(d) % PROVERBS.length], it = items.length ? items[idx % items.length] : null;
    var hist = it ? '<div class="td-h"><span class="td-k">' + D.esc(it.k) + '</span><b>' + (it.y ? it.y + ' · ' : '') + D.esc(it.t) + '</b></div>' : '<div class="td-h"><span class="td-k">Tarihte bugün</span><b>Yükleniyor…</b></div>';
    var html = '<div class="td-date"><b>' + d.getDate() + '</b><span>' + MONTHS[d.getMonth()] + '</span><em>' + DAYS[d.getDay()] + '</em></div>' +
      '<div class="td-q"><span class="td-k">Günün sözü</span><b>“' + D.esc(p[0]) + '”</b><em>' + D.esc(p[1]) + '</em></div>' +
      '<div class="td-hw">' + hist + '</div><i class="td-src">Tarihte bugün: Vikipedi (CC BY-SA)</i>';
    var inner = box.querySelector('.td-hw');
    if (first || !inner) { box.innerHTML = html; return; }
    inner.classList.add('out');
    setTimeout(function () { if (box) { var q = box.querySelector('.td-q'); box.innerHTML = html; box.querySelector('.td-hw').classList.add('out'); setTimeout(function () { var e = box && box.querySelector('.td-hw'); if (e) e.classList.remove('out'); }, 30); } }, 280);
  }
  function load() {
    var d = new Date(), key = d.getMonth() + 1 + '/' + d.getDate(), c = D.store.get('today', null);
    if (c && c.key === key) { items = c.items; return Promise.resolve(); }
    return fetch('https://tr.wikipedia.org/api/rest_v1/feed/onthisday/all/' + (d.getMonth() + 1) + '/' + d.getDate()).then(function (r) { return r.json(); }).then(function (j) {
      var out = [], ok = function (t) { return t && t.length > 8 && t.length < 190; };
      (j.holidays || []).forEach(function (x) { if (ok(x.text)) out.push({ k: 'Bugün', y: '', t: x.text }); });
      (j.selected || []).forEach(function (x) { if (ok(x.text)) out.push({ k: 'Tarihte bugün', y: x.year, t: x.text }); });
      (j.events || []).filter(function (x) { return ok(x.text); }).slice(0, 8).forEach(function (x) { out.push({ k: 'Tarihte bugün', y: x.year, t: x.text }); });
      items = out; D.store.set('today', { key: key, items: out });
    }).catch(function () { /* offline: proverb only */ });
  }
  D.mountToday = function (el) {
    box = el; clearInterval(timer); idx = 0; draw(true);
    load().then(function () { draw(true); });
    timer = setInterval(function () { idx++; draw(false); }, (window.DTV_CONFIG && window.DTV_CONFIG.todayRotateMs) || 9000);
  };
})();
