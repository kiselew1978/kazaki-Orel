// Карты раздела «Места». Если в assets/map-config.js задан window.YMAPS_KEY — Яндекс Карты (JS API 3.0),
// иначе — OpenStreetMap через Leaflet. Если Яндекс не загрузился (неверный ключ, лимит), карта переключается на OSM.
(function () {
  var maps = [].slice.call(document.querySelectorAll('.lmap'));
  if (!maps.length) return;
  var DARK = '#7a2e1d', FILL = '#b5532f';

  function load(src, css) {
    return new Promise(function (ok, bad) {
      var t = document.createElement(css ? 'link' : 'script');
      if (css) { t.rel = 'stylesheet'; t.href = src; } else { t.src = src; }
      t.onload = ok; t.onerror = bad; document.head.appendChild(t);
    });
  }
  function pts(el) { return JSON.parse(el.dataset.pts); }
  function href(u) { return u ? new URL(u, location.href).href : null; }
  function center(ps) {
    var a = 0, o = 0; ps.forEach(function (p) { a += p.a; o += p.o; });
    return [o / ps.length, a / ps.length];
  }
  function yaLink(ps, z) {
    var c = center(ps);
    return 'https://yandex.ru/maps/?ll=' + c[0].toFixed(5) + ',' + c[1].toFixed(5) + '&z=' + z +
      (ps.length === 1 ? '&pt=' + ps[0].o + ',' + ps[0].a : '');
  }
  function note(el, html) {
    var n = el.nextElementSibling;
    if (n && n.classList.contains('lmap-note')) { var s = n.querySelector('.lmap-src'); if (s) s.innerHTML = html; }
  }

  // ---------- OpenStreetMap (Leaflet) ----------
  function osm() {
    return Promise.all([
      load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css', true),
      load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js')
    ]).then(function () {
      maps.forEach(function (el) {
        el.innerHTML = '';
        var ps = pts(el), m = L.map(el, { scrollWheelZoom: false });
        m.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap' }).addTo(m);
        var b = [];
        ps.forEach(function (p) {
          var c = L.circleMarker([p.a, p.o], { radius: 8, weight: 2, color: DARK, fillColor: p.x ? '#fff' : FILL, fillOpacity: .9 }).addTo(m);
          c.bindTooltip(p.n); if (p.u) c.on('click', function () { location.href = href(p.u); });
          b.push([p.a, p.o]);
        });
        var z = el.dataset.zoom;
        if (b.length === 1) m.setView(b[0], z !== 'null' ? +z : 13); else m.fitBounds(b, { padding: [30, 30] });
      });
    });
  }

  // ---------- Яндекс Карты (JS API 3.0) ----------
  function yandex(key) {
    return load('https://api-maps.yandex.ru/v3/?apikey=' + encodeURIComponent(key) + '&lang=ru_RU')
      .then(function () { return ymaps3.ready; })
      .then(function () {
        var Y = ymaps3;
        maps.forEach(function (el) {
          el.innerHTML = '';
          var ps = pts(el), z = el.dataset.zoom, loc;
          if (ps.length === 1) loc = { center: [ps[0].o, ps[0].a], zoom: z !== 'null' ? +z : 13 };
          else {
            var lo = ps.map(function (p) { return p.o; }), la = ps.map(function (p) { return p.a; });
            var dx = (Math.max.apply(null, lo) - Math.min.apply(null, lo)) * 0.08 + 0.01, dy = (Math.max.apply(null, la) - Math.min.apply(null, la)) * 0.08 + 0.01;
            loc = { bounds: [[Math.min.apply(null, lo) - dx, Math.max.apply(null, la) + dy], [Math.max.apply(null, lo) + dx, Math.min.apply(null, la) - dy]] };
          }
          var m = new Y.YMap(el, { location: loc, behaviors: ['drag', 'pinchZoom', 'dblClick'] });
          m.addChild(new Y.YMapDefaultSchemeLayer());
          m.addChild(new Y.YMapDefaultFeaturesLayer());
          ps.forEach(function (p) {
            var d = document.createElement('div');
            d.title = p.n;
            d.style.cssText = 'width:16px;height:16px;border-radius:50%;border:2px solid ' + DARK + ';background:' + (p.x ? '#fff' : FILL) +
              ';transform:translate(-50%,-50%);cursor:' + (p.u ? 'pointer' : 'default') + ';box-sizing:border-box';
            if (p.u) d.addEventListener('click', function () { location.href = href(p.u); });
            m.addChild(new Y.YMapMarker({ coordinates: [p.o, p.a] }, d));
          });
          // кнопки масштаба (необязательный пакет; если не загрузится — карта работает без них)
          Y.import('@yandex/ymaps3-controls@0.0.1').then(function (c) {
            m.addChild(new Y.YMapControls({ position: 'right' }).addChild(new c.YMapZoomControl({})));
          }).catch(function () {});
          note(el, 'Карта © <a href="https://yandex.ru/maps/" target="_blank" rel="noopener">Яндекс</a>. ' +
            '<a href="' + yaLink(ps, ps.length === 1 ? 14 : 10) + '" target="_blank" rel="noopener">Открыть в Яндекс Картах</a>.');
        });
      });
  }

  var key = (window.YMAPS_KEY || '').trim();
  (key ? yandex(key).catch(function (e) { console.log('Яндекс Карты не загрузились, показываю OpenStreetMap', e); return osm(); }) : osm());
})();
