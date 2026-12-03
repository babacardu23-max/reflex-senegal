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
  var NAME = ['coalesce', ['get', 'name:fr'], ['get', 'name']];
  var TXT = Z.concat([10.2, '#FFFFFF', 11.4, '#2E3436']);
  var HALO = Z.concat([10.2, 'rgba(0,0,0,0.75)', 11.4, '#FFFFFF']);

  // Emprise du building Reflex (~20 m × 16 m) autour du point exact
  function footprint() {
    var mLat = 1 / 110574, mLng = 1 / (111320 * Math.cos(REFLEX[1] * Math.PI / 180));
    var w = 10 * mLng, h = 8 * mLat, x = REFLEX[0], y = REFLEX[1];
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h], [x - w, y - h]]] } };
  }

  function style() {
    var roads = ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service']]];
    return {
      version: 8, projection: { type: 'globe' },
      glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
      sky: { 'sky-color': '#02070A', 'horizon-color': '#0A86A0', 'fog-color': '#02070A', 'atmosphere-blend': Z.concat([0, 1, 6, 0.6, 9, 0]) },
      sources: {
        s2: { type: 'raster', tileSize: 256, maxzoom: 14, tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'] },
        omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
        reflex: { type: 'geojson', data: footprint() }
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': Z.concat([9, '#02070A', 11, '#ECEDEA']) } },
        { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', minzoom: 9, paint: { 'fill-color': '#9FCBD8' } },
        { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', minzoom: 11, paint: { 'fill-color': '#D3E6CC' } },
        { id: 'landuse', type: 'fill', source: 'omt', 'source-layer': 'landuse', minzoom: 11, paint: { 'fill-color': '#E2E3DF', 'fill-opacity': 0.6 } },
        { id: 'sat', type: 'raster', source: 's2', paint: { 'raster-opacity': Z.concat([10.2, 1, 11.4, 0]), 'raster-contrast': 0.08, 'raster-fade-duration': 0 } },
        { id: 'road-case', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 11, filter: roads,
          layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#C9CDCC', 'line-width': Z.concat([11, 1, 14, 4, 18, 22]) } },
        { id: 'road', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 11, filter: roads,
          layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['match', ['get', 'class'], ['motorway', 'trunk'], '#FFE7A3', '#FFFFFF'], 'line-width': Z.concat([11, 0.5, 14, 2.6, 18, 18]) } },
        { id: 'border', type: 'line', source: 'omt', 'source-layer': 'boundary', filter: ['==', ['get', 'admin_level'], 2],
          paint: { 'line-color': Z.concat([9, 'rgba(255,255,255,0.55)', 11, 'rgba(46,52,54,0.35)']), 'line-width': 1, 'line-dasharray': [3, 2] } },
        { id: 'border-sn', type: 'line', source: 'omt', 'source-layer': 'boundary', filter: ['all', ['==', ['get', 'admin_level'], 2], ['any', ['==', ['get', 'adm0_l'], 'Senegal'], ['==', ['get', 'adm0_r'], 'Senegal']]],
          paint: { 'line-color': '#FFB900', 'line-width': Z.concat([2, 1.2, 7, 2.6]), 'line-opacity': Z.concat([10, 1, 12, 0]) } },
        { id: 'buildings', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14.5,
          paint: { 'fill-extrusion-color': '#DCDEDC', 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': 0.85 } },
        { id: 'reflex-tower', type: 'fill-extrusion', source: 'reflex', minzoom: 13, paint: { 'fill-extrusion-color': '#0A86A0', 'fill-extrusion-height': BUILDING_H, 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 0.96 } },
        { id: 'reflex-roof', type: 'fill-extrusion', source: 'reflex', minzoom: 13, paint: { 'fill-extrusion-color': '#FFB900', 'fill-extrusion-height': BUILDING_H + 1.2, 'fill-extrusion-base': BUILDING_H, 'fill-extrusion-opacity': 1 } },
        { id: 'road-name', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 14,
          layout: { 'symbol-placement': 'line', 'text-field': NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 12 }, paint: { 'text-color': '#4A4F50', 'text-halo-color': '#FFFFFF', 'text-halo-width': 1.5 } },
        { id: 'place', type: 'symbol', source: 'omt', 'source-layer': 'place', filter: ['in', ['get', 'class'], ['literal', ['continent', 'country', 'city', 'town', 'suburb', 'neighbourhood']]],
          layout: { 'text-field': NAME, 'text-font': ['Noto Sans Bold'], 'text-size': ['match', ['get', 'class'], 'continent', 18, 'country', 14, 'city', 15, 12],
            'text-transform': ['match', ['get', 'class'], ['continent', 'country'], 'uppercase', 'none'], 'text-letter-spacing': ['match', ['get', 'class'], ['continent', 'country'], 0.12, 0] },
          paint: { 'text-color': TXT, 'text-halo-color': HALO, 'text-halo-width': 1.6 } }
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
      var el = document.createElement('div'), d = document.createElement('div'); d.className = 'rx-dot'; el.title = name; el.appendChild(d);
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
    if (credit) credit.textContent = 'Imagerie Sentinel-2 cloudless © EOX IT Services (Copernicus 2016) · Carte © OpenFreeMap © OpenMapTiles © contributeurs OpenStreetMap';
    var hint = document.createElement('div'); hint.className = 'rx-hint'; hint.textContent = 'Carte interactive : glissez pour explorer, Ctrl + molette pour zoomer';
    box.appendChild(hint);

    var last = -1, free = false;
    map.on('dragstart', function () { free = true; });
    map.on('zoomstart', function (e) { if (e.originalEvent) free = true; });
    function frame() {
      var r = sec.getBoundingClientRect(), span = r.height - window.innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      var end = p > 0.985;
      if (!end) free = false;
      toggle(end);
      hint.style.opacity = end ? '1' : '0';
      if (!free && Math.abs(p - last) > 0.0004) {
        last = p;
        var a = ease(seg(p, 0, 0.26)), b = ease(seg(p, 0.26, 0.5)), c = ease(seg(p, 0.5, 0.72)), d = ease(seg(p, 0.72, 0.97));
        var zoom = lerp(1.25, 1.7, a) + lerp(0, 4.5, b) + lerp(0, 6.0, c) + lerp(0, 5.2, d);
        map.jumpTo({ center: [lerp(25, REFLEX[0], a), lerp(12, REFLEX[1], a)], zoom: zoom, bearing: lerp(0, -32, d), pitch: lerp(0, 62, d) });
        world.forEach(function (m) { m.style.opacity = String(1 - b); });
        sn.forEach(function (m) { m.style.opacity = String(Math.min(b * 2, 1 - c)); });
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
