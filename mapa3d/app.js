/* Campus UAB 3D - lògica del mapa (ArcGIS Maps SDK for JavaScript 4.30) */
require(["esri/WebScene", "esri/Map", "esri/views/SceneView", "esri/layers/GraphicsLayer", "esri/Graphic"],
function (WebScene, EsriMap, SceneView, GraphicsLayer, Graphic) {

  /* ---------------------------------------------------------------
     CONFIGURACIÓ
  --------------------------------------------------------------- */
  var SCENE_ITEM_ID = "ec29cf29463f4f70957b0f94a0befb57"; // Escena Base 3D Campus UAB

  // POSICIONS: estimades a partir de captures de Google Maps i coordenades oficials de la UAB (error d'uns 25-50 m).
  // Si cal afinar-ne alguna, obre aquest fitxer amb #editar al final de la URL i situa-la al mapa.
  var CENTRE = { lat: 41.5008, lon: 2.1070 };
  function at(dx, dy) { // metres cap a l'est i cap al nord des del centre
    return { lon: +(CENTRE.lon + dx / 83400).toFixed(6), lat: +(CENTRE.lat + dy / 111000).toFixed(6) };
  }

  /* Tipus d'edificació: etiqueta del filtre, color, mida i dibuix de la icona */
  var TYPES = {
    faculty: { label: "Facultats i escoles", color: "#00703c", size: 38,
      glyph: '<path d="M4 21V6l8-3 8 3v15"/><path d="M2 21h20"/><path d="M8.5 9h1.5M14 9h1.5M8.5 13h1.5M14 13h1.5"/><path d="M10.5 21v-4h3v4"/>' },
    parking: { label: "Pàrquings", kind: "Pàrquing", color: "#2f5d9e", size: 32,
      glyph: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>' },
    bar: { label: "Restaurants i cafeteries", kind: "Cafeteria", color: "#c2410c", size: 32,
      glyph: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>' }
  };

  var ITEMS = [];
  function add(type, id, name, dx, dy, kind) {
    ITEMS.push({ id: id, type: type, name: name, kind: kind || TYPES[type].kind, desc: "", pos: at(dx, dy) });
  }

  // Afegeix una edificació amb coordenades reals (latitud, longitud)
  function addLL(type, id, name, lat, lon, kind) {
    ITEMS.push({ id: id, type: type, name: name, kind: kind || TYPES[type].kind, desc: "", pos: { lon: lon, lat: lat } });
  }

  // Facultats (coordenades estimades a partir de captures de Google Maps; Dret i Veterinària, oficials de la UAB)
  addLL("faculty", "ciencies", "Facultat de Ciències", 41.500296, 2.108226, "Facultat");
  addLL("faculty", "biociencies", "Facultat de Biociències", 41.500060, 2.107988, "Facultat");
  addLL("faculty", "medicina", "Facultat de Medicina", 41.498480, 2.105515, "Facultat");
  addLL("faculty", "veterinaria", "Facultat de Veterinària", 41.505944, 2.099031, "Facultat");
  addLL("faculty", "enginyeria", "Escola d'Enginyeria", 41.500249, 2.112042, "Escola");
  addLL("faculty", "filosofia", "Facultat de Filosofia i Lletres", 41.503124, 2.107500, "Facultat");
  addLL("faculty", "psicologia", "Facultat de Psicologia", 41.502784, 2.106704, "Facultat");
  addLL("faculty", "educacio", "Facultat de Ciències de l'Educació", 41.505243, 2.105788, "Facultat");
  addLL("faculty", "traduccio", "Facultat de Traducció i d'Interpretació", 41.504713, 2.104992, "Facultat");
  addLL("faculty", "comunicacio", "Facultat de Ciències de la Comunicació", 41.499880, 2.103886, "Facultat");
  addLL("faculty", "dret", "Facultat de Dret", 41.500627, 2.105144, "Facultat");
  addLL("faculty", "economia", "Facultat d'Economia i Empresa", 41.502471, 2.106407, "Facultat");
  addLL("faculty", "politiques", "Facultat de Ciències Polítiques i de Sociologia", 41.502642, 2.105812, "Facultat");

  // Pàrquings (cotxes; els pàrquings de bicicletes BiciUAB no s'hi inclouen)
  addLL("parking", "pk-escoleta", "Pàrquing Carrer de l'Escoleta", 41.507346, 2.101878);
  addLL("parking", "pk-uni2", "Pàrquing Uni 2", 41.506666, 2.104580);
  addLL("parking", "pk-bib-educacio", "Pàrquing Biblioteca d'Educació", 41.505595, 2.106233);
  addLL("parking", "pk-estacio", "Pàrquing de l'Estació (zona Rectorat)", 41.502751, 2.103012);
  addLL("parking", "pk-turons", "Pàrquing Travessera dels Turons", 41.503105, 2.099118);
  addLL("parking", "pk-serragalliners", "Pàrquing Avinguda de Serragalliners", 41.500835, 2.113505);
  addLL("parking", "pk-edifici-m", "Pàrquing Edifici M", 41.497989, 2.105813);
  addLL("parking", "pk-can-domenech", "Pàrquing Avinguda de Can Domènech", 41.497788, 2.106905);

  // Restaurants i cafeteries
  addLL("bar", "caf-veterinaria", "Cafeteria de Veterinària", 41.504235, 2.097886, "Cafeteria");
  addLL("bar", "rest-rectorat", "Restaurant Rectorat", 41.504458, 2.100925, "Restaurant");
  addLL("bar", "bar-dumas", "UAB Bar by Dumas", 41.503264, 2.102592, "Bar");
  addLL("bar", "rest-placa", "Restaurant de la Plaça", 41.502227, 2.103642, "Restaurant");
  addLL("bar", "bar-autoservei", "Bar Autoservei", 41.505194, 2.104510, "Bar");
  addLL("bar", "caf-lletres", "Cafeteria de Lletres i Psicologia", 41.503666, 2.106597, "Cafeteria");
  addLL("bar", "caf-dret", "Cafeteria de la Facultat (zona Dret)", 41.501368, 2.105533, "Cafeteria");
  addLL("bar", "bar-facultats", "Bar Cafeteria de les Facultats (zona Ciències)", 41.500286, 2.107829, "Bar");
  addLL("bar", "caf-enginyeria", "Cafeteria de l'Escola d'Enginyeria", 41.500152, 2.111498, "Cafeteria");
  addLL("bar", "rest-el-cau", "El Cau (Vila Universitària)", 41.499595, 2.098405, "Restaurant");
  addLL("bar", "rest-frankfurt", "Frankfurt de la Vila", 41.499628, 2.099497, "Restaurant");

  /* ---------------------------------------------------------------
     Icones d'edifici (SVG), una per tipus
  --------------------------------------------------------------- */
  function iconFor(t) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
      '<circle cx="32" cy="32" r="29" fill="' + t.color + '" stroke="#ffffff" stroke-width="4"/>' +
      '<g transform="translate(14 14) scale(1.5)" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      t.glyph + '</g></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  var layer = new GraphicsLayer({ elevationInfo: { mode: "relative-to-scene" } });
  var byId = {};

  ITEMS.forEach(function (f) {
    var t = TYPES[f.type];
    if (!t.href) t.href = iconFor(t);
    var g = new Graphic({
      geometry: { type: "point", longitude: f.pos.lon, latitude: f.pos.lat, z: 0 },
      symbol: {
        type: "point-3d",
        symbolLayers: [{ type: "icon", resource: { href: t.href }, size: t.size, anchor: "bottom" }],
        verticalOffset: { screenLength: 46, maxWorldLength: 250, minWorldLength: 12 },
        callout: { type: "line", size: 1.5, color: t.color, border: { color: [255, 255, 255] } }
      },
      attributes: { id: f.id }
    });
    layer.add(g);
    byId[f.id] = { f: f, g: g };
  });

  /* ---------------------------------------------------------------
     Vista 3D: escena original d'OpenData UAB (amb mapa base de reserva)
  --------------------------------------------------------------- */
  var view;
  var tip = document.getElementById("tip");
  var warn = document.getElementById("warn");
  var editMode = location.hash === "#editar";
  window.addEventListener("hashchange", function () {
    if ((location.hash === "#editar") !== editMode) location.reload();
  });

  // L'escena és només una maqueta: cap element del mapa obre desplegables.
  function lockScene(map) {
    view.popupEnabled = false;
    if (view.popup) { view.popup.autoOpenEnabled = false; view.popup.close(); }
    map.allLayers.forEach(function (l) {
      if (l !== layer && "popupEnabled" in l) l.popupEnabled = false;
    });
  }

  function start(map, isFallback) {
    var opts = { container: "view", map: map, qualityProfile: "medium", popupEnabled: false };
    if (isFallback) {
      opts.camera = { position: { longitude: CENTRE.lon, latitude: CENTRE.lat - 0.007, z: 900 }, tilt: 62, heading: 0 };
      warn.hidden = false;
      warn.textContent = "No s'ha pogut carregar l'escena 3D de la UAB; es mostra un mapa base de reserva.";
    }
    view = new SceneView(opts);
    map.add(layer);
    view.when(function () { lockScene(map); wire(); });
  }

  var scene = new WebScene({ portalItem: { id: SCENE_ITEM_ID } });
  scene.load().then(function () { start(scene, false); })
    .catch(function () { start(new EsriMap({ basemap: "satellite", ground: "world-elevation" }), true); });

  /* ---------------------------------------------------------------
     Desplegable en passar el ratolí (o tocar en mòbil)
  --------------------------------------------------------------- */
  function showTip(f, x, y) {
    var kind = document.getElementById("tip-kind");
    kind.textContent = f.kind;
    kind.style.color = TYPES[f.type].color;
    document.getElementById("tip-name").textContent = f.name;
    document.getElementById("tip-desc").textContent = f.desc || "";
    tip.hidden = false;
    var w = 260, h = tip.offsetHeight || 170;
    var fr = document.getElementById("frame");
    var vw = fr.clientWidth, vh = fr.clientHeight;
    var left = Math.min(Math.max(x - w / 2, 10), vw - w - 10);
    var top = y + 22;
    if (top + h > vh - 10) top = Math.max(10, y - h - 50);
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  function hideTip() { tip.hidden = true; }

  function hitItem(e) {
    return view.hitTest(e, { include: layer }).then(function (r) {
      var hit = r.results.filter(function (x) { return x.graphic && x.graphic.layer === layer; })[0];
      return hit ? byId[hit.graphic.attributes.id].f : null;
    });
  }

  var pinned = false, dragging = false;
  function wire() {
    view.on("drag", function (e) {
      dragging = e.action !== "end";
      if (dragging) { pinned = false; hideTip(); }
    });
    view.on("pointer-move", function (e) {
      if (editMode || pinned || dragging) return;
      hitItem(e).then(function (f) {
        if (f) { view.container.style.cursor = "pointer"; showTip(f, e.x, e.y); }
        else { view.container.style.cursor = "default"; hideTip(); }
      });
    });
    view.on("click", function (e) {
      if (editMode) { place(e); return; }
      hitItem(e).then(function (f) {
        if (f) { pinned = true; showTip(f, e.x, e.y); }
        else { pinned = false; hideTip(); }
      });
    });
  }

  /* ---------------------------------------------------------------
     Filtre d'edificacions (panell dret)
  --------------------------------------------------------------- */
  var shown = {}, boxes = {};
  var filterEl = document.getElementById("filter");
  var filterList = document.getElementById("filter-list");
  if (window.innerWidth < 700) filterEl.open = false;

  Object.keys(TYPES).forEach(function (k) {
    var t = TYPES[k];
    var n = ITEMS.filter(function (f) { return f.type === k; }).length;
    var row = document.createElement("label");
    row.className = "frow";
    row.innerHTML = '<input type="checkbox" checked><span class="dot"></span><span class="fname"></span><span class="fcount">' + n + '</span>';
    var box = row.querySelector("input");
    box.style.accentColor = t.color;
    row.querySelector(".dot").style.background = t.color;
    row.querySelector(".fname").textContent = t.label;
    box.addEventListener("change", function () { shown[k] = box.checked; applyFilter(); });
    filterList.appendChild(row);
    shown[k] = true;
    boxes[k] = box;
  });

  function applyFilter() {
    ITEMS.forEach(function (f) { byId[f.id].g.visible = shown[f.type]; });
    pinned = false;
    hideTip();
  }
  function setAll(v) {
    Object.keys(boxes).forEach(function (k) { boxes[k].checked = v; shown[k] = v; });
    applyFilter();
  }
  document.getElementById("f-all").addEventListener("click", function () { setAll(true); });
  document.getElementById("f-none").addEventListener("click", function () { setAll(false); });

  /* ---------------------------------------------------------------
     Cercador de la capçalera: obre el desplegable de l'element trobat
  --------------------------------------------------------------- */
  var searchEl = document.getElementById("search");
  var searchMsg = document.getElementById("search-msg");
  var searchList = document.getElementById("search-list");
  ITEMS.forEach(function (f) {
    var o = document.createElement("option");
    o.value = f.name;
    o.label = f.kind;
    searchList.appendChild(o);
  });

  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }
  function findItem(q) {
    q = norm(q);
    if (!q) return null;
    return ITEMS.filter(function (f) { return norm(f.name) === q; })[0] ||
           ITEMS.filter(function (f) { return norm(f.name).indexOf(q) > -1; })[0] || null;
  }
  function openItem(f) {
    if (!view || !view.ready) return;
    if (!shown[f.type]) { boxes[f.type].checked = true; shown[f.type] = true; applyFilter(); }
    var geom = byId[f.id].g.geometry;
    view.goTo({ target: geom, scale: 2500, tilt: 55 }, { duration: 1200 }).then(function () {
      var p = view.toScreen(geom);
      if (!p) return;
      pinned = true;
      showTip(f, p.x, p.y - 40);
    }).catch(function () {});
  }
  function runSearch() {
    var f = findItem(searchEl.value);
    searchMsg.hidden = !!f || !searchEl.value.trim();
    if (f) { searchEl.value = f.name; searchEl.blur(); openItem(f); }
  }
  searchEl.addEventListener("change", runSearch);
  searchEl.addEventListener("keydown", function (e) { if (e.key === "Enter") runSearch(); });
  searchEl.addEventListener("input", function () { searchMsg.hidden = true; });

  /* ---------------------------------------------------------------
     Mode edició (#editar): situar cada element fent clic al mapa
  --------------------------------------------------------------- */
  if (editMode) {
    var panel = document.getElementById("edit");
    var sel = document.getElementById("edit-select");
    var out = document.getElementById("edit-out");
    panel.hidden = false;
    Object.keys(TYPES).forEach(function (k) {
      var og = document.createElement("optgroup");
      og.label = TYPES[k].label;
      ITEMS.forEach(function (f) {
        if (f.type !== k) return;
        var o = document.createElement("option"); o.value = f.id; o.textContent = f.name; og.appendChild(o);
      });
      sel.appendChild(og);
    });
    document.getElementById("edit-copy").addEventListener("click", function () {
      out.select();
      try { navigator.clipboard.writeText(out.value); } catch (err) { document.execCommand("copy"); }
    });
  }
  function refreshOut() {
    var rows = ITEMS.map(function (f) {
      return '{ id: "' + f.id + '", lon: ' + f.pos.lon + ", lat: " + f.pos.lat + " }";
    });
    document.getElementById("edit-out").value = rows.join(",\n");
  }
  function place(e) {
    var p = view.toMap(e);
    if (!p) return;
    var id = document.getElementById("edit-select").value;
    var item = byId[id];
    item.f.pos = { lon: +p.longitude.toFixed(6), lat: +p.latitude.toFixed(6) };
    item.g.geometry = { type: "point", longitude: item.f.pos.lon, latitude: item.f.pos.lat, z: 0 };
    refreshOut();
  }
  if (editMode) refreshOut();
});
