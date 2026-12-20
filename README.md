# DereliTV

A free, open-source **live TV channel browser for Samsung Tizen smart TVs**. It reads the public
[iptv-org](https://github.com/iptv-org/iptv) playlists country by country and plays them with Samsung's
native AVPlay player. No server, no account, no ads, no subscription.

> **Status:** the interface and data handling are tested on a 2023 Samsung QE65S95C (Tizen 9). Live-stream
> playback with AVPlay is new and still being tested across channels. Expect rough edges and please report them.

## Features

- **191 countries**, grouped by continent, with flag images (bundled) and Turkish country names (`Intl.DisplayNames`)
- Channel grid with **logos** (retry chain: direct, plain, delayed retry, image proxy, then an initials tile).
  Light, transparent logos get a dark tile automatically so they stay readable
- Category chips per country (News, Sports, Movies, Kids ...), filters for geo-blocked / not-24/7 / below 720p
- **Favorites** ("Bizim kanallar": long-press OK on a channel) and recently watched
- AVPlay playback, remote-friendly (no colour or number keys needed):
  **◀ tap = channel list panel**, **▶ tap = options panel** (favorite, backup stream, buffer size, stream info),
  **hold ◀ / ▶ = skip back / forward 30 s** (keeps skipping while held, where the stream allows it),
  ▲ ▼ change channel, OK pause, **hold OK = favorite**, BACK exit
- **Backup streams** for 2,412 channels (4,226 extra streams from the iptv-org API): a stream that fails twice is replaced by the next one automatically
- **Buffer setting** (3 / 8 / 20 / 45 s) and an overlay that stays on screen until the buffer is full
- **Automatic reconnect** when a stream stalls for 25 s or drops (up to 2 tries)
- **Soft health marks**: `tools/validate-all.py` tests every stream and keeps a history. A channel is only
  labelled after a failed test and only hidden (optionally) after **3 failed tests in a row**. One bad day never hides a channel
- Bad certificates (VLC offers "accept", a TV cannot): the validator marks them and the app tries the plain-http address first
- **Today card** on the home screen: date, a proverb of the day with its meaning (bundled) and "on this day" events from
  Turkish Wikipedia (no API key)
- **"Bugün ne pişirsem?"**: 277 bundled Turkish recipes in 8 categories (ingredients and steps), a daily suggestion plus "suggest another"
- Rotating **weather card** (Open-Meteo, no API key) for the cities in `app/js/config.js`
- Rotating background photos (CC0) and an on-device diagnostics log (Settings > Tanı günlüğü)

## Not included (yet)

- **EPG (program guide).** iptv-org does not publish ready guides; the community guide I tried (`epgshare01`) matched only 18% of the Turkish channels and does not exist for some countries (e.g. China, USA). It would need a small companion server
- DASH (`.mpd`) streams are skipped; only HLS is played
- Streams that are geo-blocked from your location will not open. A VPN at router level is the only fix

## Install

See [docs/INSTALL.md](docs/INSTALL.md). You need a Samsung TV (2018+ with Tizen), a computer, and a free Samsung developer
certificate made for your TV. There is no ready-made download: a signed package only installs on the TV it was made for.

## Legal

DereliTV **does not host, provide or endorse any streams.** It only reads the publicly available playlists published by
[iptv-org](https://github.com/iptv-org/iptv) and plays what they point to. You are responsible for what you watch and for
following the laws and terms of service that apply to you. Not affiliated with Samsung, Tizen or iptv-org.

## Credits

See [CREDITS.md](CREDITS.md). Flags: flag-icons (MIT). Weather: Open-Meteo (CC BY 4.0). Photos: Wikimedia Commons (CC0).

## License

MIT, see [LICENSE](LICENSE).

## Stream health snapshot (Dec 2026, tested from Turkey with a VLC user agent)

11,386 distinct streams: 56% opened, 10% timed out, 7% answered 403, ~12% were dead (404 / broken lists),
9% (Pluto TV via jmp2.uk) were inconclusive, 72 had a bad TLS certificate. Run `python3 tools/validate-all.py <dir>` to
produce your own `app/js/health-data.js` (git-ignored); use `DEF_UA='VLC/3.0.21 LibVLC/3.0.21'` and `--retest` for a second pass.
