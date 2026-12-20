/* DereliTV settings. Copy overrides to js/local-config.js (git-ignored) instead of editing this file. */
window.DTV_CONFIG = {
  todayRotateMs: 9000,
  /* Cities rotated on the home screen weather card (Open-Meteo, no API key). sub = optional second label. */
  weather: {
    rotateMs: 7000,
    places: [
      { name: 'İstanbul', sub: '', lat: 41.0138, lon: 28.9497 },
      { name: 'Ankara', sub: '', lat: 39.9208, lon: 32.8541 },
      { name: 'İzmir', sub: '', lat: 38.4237, lon: 27.1428 },
      { name: 'Antalya', sub: '', lat: 36.8969, lon: 30.7133 }
    ]
  }
};
