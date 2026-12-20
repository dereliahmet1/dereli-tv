/* DereliTV - playback through Samsung AVPlay (HTML5 <video> fallback for desktop preview) */
(function () {
  'use strict';
  var D = window.DTV;
  var av = window.webapis && window.webapis.avplay;
  var vid = null, ev = {}, state = 'idle', fb = 0;
  var cur = null;
  function errText(e) { try { return typeof e === 'string' ? e : (e && (e.name || e.message || e.code)) ? String(e.name || e.message || e.code) : JSON.stringify(e); } catch (x) { return String(e); } }
  function set(s, extra) {
    state = s;
    if (cur && (s === 'error' || s === 'playing' || s === 'loading' || s === 'ended')) {
      D.log({ ch: cur.name, cc: cur.cc, host: (cur.url.match(/^https?:\/\/([^\/]+)/) || [])[1] || '', s: s, e: s === 'error' ? errText(extra) : '', ua: !!cur.ua, ref: !!cur.ref });
    }
    if (ev.onState) ev.onState(s, s === 'error' ? errText(extra) : extra);
  }
  function setProp(k, v) { try { av.setStreamingProperty(k, v); } catch (e) { /* not supported on this model */ } }

  D.player = {
    native: !!av,
    state: function () { return state; },
    start: function (ch, handlers) {
      ev = handlers || {}; cur = ch;
      D.player.stop(true); clearTimeout(fb);
      set('loading');
      if (av) {
        try {
          av.open(ch.url);
          av.setListener({
            onbufferingstart: function () { set('buffering', 0); },
            onbufferingprogress: function (p) { set('buffering', p); },
            onbufferingcomplete: function () { clearTimeout(fb); set('playing'); },
            onstreamcompleted: function () { set('ended'); },
            onevent: function (t, d) { if (t === 'PLAYER_MSG_BITRATE_CHANGE' || t === 'PLAYER_MSG_RESOLUTION_CHANGED') return; D.log({ ch: cur && cur.name, s: 'event', e: String(t) + (d ? ' ' + String(d).slice(0, 60) : '') }); },
            onerror: function (e) { set('error', e); },
            oncurrentplaytime: function () {}
          });
          av.setDisplayRect(0, 0, 1920, 1080);
          try { av.setDisplayMethod('PLAYER_DISPLAY_MODE_LETTER_BOX'); } catch (e) { /* default */ }
          if (ch.ua) setProp('USER_AGENT', ch.ua);
          if (ch.ref) setProp('CUSTOM_MESSAGE_HEADER', 'Referer: ' + ch.ref);
          var sec = D.settings.buffer;
          try {
            av.setBufferingParam('PLAYER_BUFFER_FOR_PLAY', 'PLAYER_BUFFER_SIZE_IN_SECOND', sec);
            av.setBufferingParam('PLAYER_BUFFER_FOR_RESUME', 'PLAYER_BUFFER_SIZE_IN_SECOND', sec);
          } catch (e) { /* ignore */ }
          av.prepareAsync(function () { try { av.play(); set('buffering', 0); clearTimeout(fb); fb = setTimeout(function () { if (state === 'buffering') set('playing'); }, 15000); } catch (e) { set('error', e); } },
            function (e) { set('error', e); });
        } catch (e) { set('error', e); }
      } else {
        vid = vid || D.$('#html5video'); vid.style.display = 'block';
        vid.onplaying = function () { set('playing'); }; vid.onwaiting = function () { set('buffering', 0); };
        vid.onerror = function () { set('error', vid.error); };
        vid.src = ch.url; vid.play().catch(function () {});
      }
    },
    toggle: function () {
      try {
        if (av) { if (state === 'paused') { av.play(); set('playing'); } else { av.pause(); set('paused'); } }
        else if (vid) { if (vid.paused) { vid.play(); set('playing'); } else { vid.pause(); set('paused'); } }
      } catch (e) { D.toast('Bu yayında duraklatma desteklenmiyor'); }
    },
    seek: function (ms) {
      try {
        if (av) { ms < 0 ? av.jumpBackward(-ms) : av.jumpForward(ms); }
        else if (vid) { vid.currentTime += ms / 1000; }
      } catch (e) { D.toast('Bu canlı yayında ileri/geri sarma yok'); }
    },
    stop: function (keep) {
      try { if (av) { av.stop(); av.close(); } } catch (e) { /* not open */ }
      if (vid) { vid.pause(); vid.removeAttribute('src'); if (!keep) vid.style.display = 'none'; }
      if (!keep) state = 'idle';
    }
  };
})();
