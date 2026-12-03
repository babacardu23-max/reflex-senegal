/* Reflex Sénégal — « Nous trouver » : une vraie carte, de la Terre jusqu'au building Reflex, pilotée par le défilement. */
(function () {
  var REFLEX = [-17.4719813, 14.7168405];
  var PLACE_URL = 'https://www.google.com/maps/place/Reflex+S%C3%A9n%C3%A9gal/@14.7168405,-17.4719813,18z/data=!4m6!3m5!1s0xec173aa1097e881:0xabdf82d0f8936f2!8m2!3d14.7168405!4d-17.4719813';
  var BUILDING_H = 34;
  var WORLD = [['Paris', 2.35, 48.86], ['Londres', -0.13, 51.51], ['New York', -74.0, 40.71], ['Montréal', -73.57, 45.5], ['Casablanca', -7.59, 33.57],
    ['Abidjan', -4.01, 5.36], ['Lagos', 3.38, 6.52], ['Accra', -0.19, 5.6], ['Bamako', -8.0, 12.64], ['Dubaï', 55.27, 25.2], ['Johannesburg', 28.05, -26.2], ['Nouakchott', -15.98, 18.08]];
  var SENEGAL = [['Saint-Louis', -16.49, 16.03], ['Thiès', -16.93, 14.79], ['Touba', -15.88, 14.85], ['Kaolack', -16.07, 14.15], ['Mbour', -16.96, 14.42], ['Ziguinchor', -16.27, 12.57], ['Tambacounda', -13.67, 13.77]];
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var seg = function (p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); };
  var Z = ['interpolate', ['linear'], ['zoom']];
  var SN = ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]];

  // Emprise du building Reflex (~20 m × 16 m) autour du point exact
  function beam() {
    var mLat = 1 / 110574, mLng = 1 / (111320 * Math.cos(REFLEX[1] * Math.PI / 180)), w = 1.6 * mLng, h = 1.6 * mLat, x = REFLEX[0], y = REFLEX[1];
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h], [x - w, y - h]]] } };
  }
  function footprint() {
    var mLat = 1 / 110574, mLng = 1 / (111320 * Math.cos(REFLEX[1] * Math.PI / 180));
    var w = 10 * mLng, h = 8 * mLat, x = REFLEX[0], y = REFLEX[1];
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h], [x - w, y - h]]] } };
  }

  function style() {
    return {
      version: 8, projection: { type: 'globe' },
      sky: { 'sky-color': '#02070A', 'horizon-color': '#0A86A0', 'fog-color': '#02070A', 'atmosphere-blend': Z.concat([0, 1, 5, 0.8, 8, 0]) },
      sources: { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }, reflex: { type: 'geojson', data: footprint() }, beam: { type: 'geojson', data: beam() } },
      layers: [
        // la terre en teal profond, l'océan presque noir : aucun nom, aucune frontière étrangère
        { id: 'land', type: 'background', paint: { 'background-color': Z.concat([4, '#0B3A45', 12, '#0A2E36']) } },
        { id: 'ocean', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': '#03141A' } },
        // le Sénégal s'allume : contour jaune avec halo
        { id: 'sn-glow', type: 'line', source: 'omt', 'source-layer': 'boundary', filter: SN,
          paint: { 'line-color': '#FFB900', 'line-width': Z.concat([2, 6, 7, 14]), 'line-blur': Z.concat([2, 6, 7, 12]), 'line-opacity': Z.concat([3.8, 0, 5, 0.6, 9, 0.35, 11, 0]) } },
        { id: 'sn-line', type: 'line', source: 'omt', 'source-layer': 'boundary', filter: SN,
          paint: { 'line-color': '#FFD25A', 'line-width': Z.concat([2, 1.2, 7, 2.4]), 'line-opacity': Z.concat([3.8, 0, 5, 1, 9, 1, 11, 0]) } },
        // Dakar en lignes de lumière
        { id: 'roads', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 10,
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], '#2BB3CF', '#0F6E80'], 'line-width': Z.concat([10, 0.4, 14, 1.6, 18, 7]), 'line-opacity': Z.concat([10, 0, 11.5, 0.9]) } },
        { id: 'buildings', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14.5,
          paint: { 'fill-extrusion-color': '#0F4452', 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': 0.9 } },
        // le building Reflex et son faisceau
        { id: 'reflex-tower', type: 'fill-extrusion', source: 'reflex', minzoom: 13, paint: { 'fill-extrusion-color': '#FFB900', 'fill-extrusion-height': BUILDING_H, 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 1 } },
        { id: 'reflex-beam', type: 'fill-extrusion', source: 'beam', minzoom: 13, paint: { 'fill-extrusion-color': '#FFE08A', 'fill-extrusion-height': 900, 'fill-extrusion-base': BUILDING_H, 'fill-extrusion-opacity': 0 } }
      ]
    };
  }

  function init() {
    var sec = document.getElementById('nous-trouver'), box = document.getElementById('rxmap');
    if (!sec || !box || !window.maplibregl) return;
    var map = new maplibregl.Map({ container: box, style: style(), interactive: true, cooperativeGestures: true, attributionControl: false, fadeDuration: 0, center: [25, 12], zoom: 1.25, maxPitch: 70 });
    var handlers = ['dragPan', 'dragRotate', 'scrollZoom', 'touchZoomRotate', 'doubleClickZoom', 'keyboard'];
    var on = null;
    var toggle = function (v) { if (v === on) return; on = v; handlers.forEach(function (k) { if (map[k]) map[k][v ? 'enable' : 'disable'](); }); box.style.pointerEvents = v ? 'auto' : 'none'; };
    toggle(false);

    var dot = function (name, lnglat) {
      var el = document.createElement('div'), d = document.createElement('div'); d.className = 'rx-dot'; el.appendChild(d);
      d.style.animationDelay = (Math.random() * 1.6).toFixed(2) + 's';
      new maplibregl.Marker({ element: el }).setLngLat(lnglat).addTo(map);
      return d;
    };
    var world = WORLD.map(function (c) { return dot(c[0], [c[1], c[2]]); });
    var sn = SENEGAL.map(function (c) { return dot(c[0], [c[1], c[2]]); });

    // Point exact qui clignote (au pied du building) + logo 3D sur le toit — un clic ouvre la localisation Reflex
    var open = function () { window.open(PLACE_URL, '_blank', 'noopener'); };
    var pin = document.createElement('button'); pin.className = 'rx-home'; pin.type = 'button'; pin.setAttribute('aria-label', 'Ouvrir la localisation exacte de Reflex Sénégal');
    pin.innerHTML = '<i></i><i></i><b></b>'; pin.onclick = open;
    new maplibregl.Marker({ element: pin }).setLngLat(REFLEX).addTo(map);
    var logoWrap = document.createElement('div');
    var logo = document.createElement('button'); logo.className = 'rx-logo3d'; logoWrap.appendChild(logo); logo.type = 'button'; logo.setAttribute('aria-label', 'Reflex Sénégal : voir sur Google Maps');
    logo.innerHTML = '<span class="rx-cube"><img src="/assets/symbol-white.svg" alt=""></span><span class="rx-tag">Reflex Sénégal<small>Sacré-Cœur 3 · VDN</small></span>';
    logo.onclick = open;
    var logoMk = new maplibregl.Marker({ element: logoWrap, anchor: 'bottom' }).setLngLat(REFLEX).addTo(map);
    map.on('click', 'reflex-tower', open);

    var credit = document.getElementById('rxmap-credit');
    if (credit) credit.textContent = 'Carte © OpenFreeMap © OpenMapTiles © contributeurs OpenStreetMap';
    var hint = document.createElement('div'); hint.className = 'rx-hint'; hint.textContent = 'Explorez : glissez la carte, Ctrl + molette pour zoomer';
    box.appendChild(hint);

    // Lecture automatique : démarre quand la carte est à l'écran, dure 9,5 s, puis la carte devient libre
    var DUR = 6000, start = null, free = false, last = -1, beamOn = -1;
    var replay = document.getElementById('rxmap-replay');
    function play() {
      free = false; last = -1; sec.classList.remove('play', 'done'); void sec.offsetWidth; sec.classList.add('play');
      start = performance.now();
    }
    sec.classList.remove('play');
    if (replay) replay.onclick = play;
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && start === null) play(); }); }, { threshold: 0.55 }).observe(sec);
    map.on('dragstart', function () { free = true; });
    map.on('zoomstart', function (e) { if (e.originalEvent) free = true; });
    function frame(now) {
      var p = start === null ? 0 : Math.min(1, (now - start) / DUR);
      var end = p >= 1;
      toggle(end);
      if (end) sec.classList.add('done');
      hint.style.opacity = end && !free ? '1' : '0';
      var orbit = end ? (now - start - DUR) / 1000 * 4 : 0;
      if (!free && (p !== last || end || start === null)) {
        last = p;
        // un seul mouvement continu, sans arrêt entre les étapes
        var q = 0.5 - Math.cos(Math.PI * p) / 2;
        var a = seg(q, 0, 0.32), b = seg(q, 0.25, 0.5), c = seg(q, 0.5, 0.75), d = seg(q, 0.7, 1);
        var am = a * a * (3 - 2 * a);
        var zoom = lerp(1.25, 17.4, q);
        var spin = start === null ? (now / 1000) * 3 : 0;
        map.jumpTo({ center: [lerp(25, REFLEX[0], am) - spin % 360, lerp(12, REFLEX[1], am)], zoom: zoom, bearing: lerp(0, -32, d) - orbit, pitch: lerp(0, 62, d) });
        world.forEach(function (m) { m.style.opacity = String(1 - b); });
        sn.forEach(function (m) { m.style.opacity = String(Math.min(b * 2, 1 - c)); });
        var bo = seg(p, 0.9, 1) * 0.42; if (Math.abs(bo - beamOn) > 0.005 && map.getLayer('reflex-beam')) { beamOn = bo; map.setPaintProperty('reflex-beam', 'fill-extrusion-opacity', bo); }
      }
      // le logo flotte sur le toit : décalage = hauteur du building projetée à l'écran
      var z = map.getZoom(), lat = map.getCenter().lat * Math.PI / 180;
      var pxPerM = 512 * Math.pow(2, z) / (40075016.686 * Math.cos(lat));
      var lift = BUILDING_H * pxPerM * Math.sin(map.getPitch() * Math.PI / 180);
      logoMk.setOffset([0, -lift - 4]);
      logo.style.opacity = String(seg(z, 12.5, 14));
      logo.style.pointerEvents = z > 13 ? 'auto' : 'none';
      requestAnimationFrame(frame);
    }
    sec.classList.add('is-live');
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
