/* Reflex Sénégal — « Nous trouver » : de la Terre jusqu'au studio, piloté par le défilement. */
(function () {
  var REFLEX = [-17.4719813, 14.7168405];
  var WORLD = [['Paris', 2.35, 48.86], ['Londres', -0.13, 51.51], ['New York', -74.0, 40.71], ['Montréal', -73.57, 45.5], ['Casablanca', -7.59, 33.57],
    ['Abidjan', -4.01, 5.36], ['Lagos', 3.38, 6.52], ['Accra', -0.19, 5.6], ['Bamako', -8.0, 12.64], ['Dubaï', 55.27, 25.2], ['Johannesburg', 28.05, -26.2], ['Nouakchott', -15.98, 18.08]];
  var SENEGAL = [['Saint-Louis', -16.49, 16.03], ['Thiès', -16.93, 14.79], ['Touba', -15.88, 14.85], ['Kaolack', -16.07, 14.15], ['Mbour', -16.96, 14.42], ['Ziguinchor', -16.27, 12.57], ['Tambacounda', -13.67, 13.77]];
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var seg = function (p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); };

  function init() {
    var sec = document.getElementById('nous-trouver'), box = document.getElementById('rxmap');
    if (!sec || !box || !window.maplibregl) return;
    var map = new maplibregl.Map({
      container: box, interactive: false, attributionControl: false, fadeDuration: 0,
      center: [25, 12], zoom: 1.25,
      style: { version: 8, projection: { type: 'globe' },
        sky: { 'sky-color': '#02070A', 'horizon-color': '#0A86A0', 'fog-color': '#02070A', 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 6, 0.6, 9, 0] },
        sources: { s2: { type: 'raster', tileSize: 256, maxzoom: 14, tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'] } },
        layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#02070A' } }, { id: 's2', type: 'raster', source: 's2', paint: { 'raster-saturation': -0.1, 'raster-contrast': 0.08 } }] }
    });
    var dot = function (name, lnglat, cls) {
      var el = document.createElement('div'); el.className = 'rx-dot ' + cls; el.title = name;
      el.style.animationDelay = (Math.random() * 1.6).toFixed(2) + 's';
      return new maplibregl.Marker({ element: el }).setLngLat(lnglat).addTo(map);
    };
    var world = WORLD.map(function (c) { return dot(c[0], [c[1], c[2]], 'w'); });
    var sn = SENEGAL.map(function (c) { return dot(c[0], [c[1], c[2]], 's'); });
    var home = document.createElement('div'); home.className = 'rx-home';
    home.innerHTML = '<i></i><i></i><b></b><span>Reflex Sénégal</span>';
    new maplibregl.Marker({ element: home }).setLngLat(REFLEX).addTo(map);
    var lab = home.querySelector('span'); lab.style.transition = 'opacity .3s';

    var g = document.createElement('iframe');
    g.title = 'Reflex Sénégal sur Google Maps'; g.loading = 'lazy'; g.referrerPolicy = 'no-referrer-when-downgrade';
    g.src = 'https://maps.google.com/maps?q=14.7168405,-17.4719813&t=k&z=18&hl=fr&output=embed';
    g.style.cssText = 'position:absolute;inset:-60px 0;width:100%;height:calc(100% + 120px);border:0;opacity:0;pointer-events:none;transition:opacity .2s';
    box.appendChild(g);
    var credit = document.getElementById('rxmap-credit');
    if (credit) credit.textContent = 'Imagerie : Sentinel-2 cloudless — © EOX IT Services (données Copernicus 2016) · Google Maps';

    var last = -1;
    function frame() {
      var r = sec.getBoundingClientRect(), span = r.height - window.innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      if (Math.abs(p - last) > 0.0005) {
        last = p;
        var a = ease(seg(p, 0, 0.3)), b = ease(seg(p, 0.3, 0.55)), c = ease(seg(p, 0.55, 0.8)), d = ease(seg(p, 0.8, 1));
        var zoom = lerp(1.25, 1.7, a) + lerp(0, 4.6, b) + lerp(0, 6.0, c) + lerp(0, 2.2, d);
        var lng = lerp(25, REFLEX[0], a), lat = lerp(12, REFLEX[1], a);
        map.jumpTo({ center: [lng, lat], zoom: zoom, bearing: lerp(0, -18, d), pitch: lerp(0, 50, d) });
        world.forEach(function (m) { m.getElement().style.opacity = String(1 - b); });
        sn.forEach(function (m) { m.getElement().style.opacity = String(Math.min(b * 2, 1 - c)); });
        g.style.opacity = String(seg(p, 0.86, 0.95));
        lab.style.opacity = String(seg(p, 0.45, 0.6));
      }
      requestAnimationFrame(frame);
    }
    map.on('load', function () { sec.classList.add('is-live'); });
    sec.classList.add('is-live');
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
