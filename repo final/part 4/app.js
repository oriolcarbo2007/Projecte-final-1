/* Campus UAB 3D - lògica del mapa i del cercador lateral (ArcGIS Maps SDK for JavaScript 4.30) */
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
    faculty: { label: "Facultats i escoles", short: "Facultats", near: "Facultats més properes", color: "#00703c", size: 38,
      glyph: '<path d="M4 21V6l8-3 8 3v15"/><path d="M2 21h20"/><path d="M8.5 9h1.5M14 9h1.5M8.5 13h1.5M14 13h1.5"/><path d="M10.5 21v-4h3v4"/>' },
    parking: { label: "Pàrquings", short: "Pàrquings", near: "Pàrquings més propers", kind: "Pàrquing", color: "#2f5d9e", size: 32,
      glyph: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>' },
    bar: { label: "Restaurants i cafeteries", short: "Bars i restaurants", near: "Bars i restaurants més propers", kind: "Cafeteria", color: "#c2410c", size: 32,
      glyph: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>' }
  };

  var ITEMS = [];
  function add(type, id, name, dx, dy, kind) {
    ITEMS.push({ id: id, type: type, name: name, kind: kind || TYPES[type].kind, desc: "", pos: at(dx, dy) });
  }

  // FOTOS: cada element (facultat, pàrquing o bar) té un espai per a una foto al desplegable.
  // Dues maneres d'afegir-la:
  //   1) Enganxa l'enllaç de la imatge a FOTOS, al costat del seu identificador (p. ex. dret: "https://...jpg").
  //   2) O desa el fitxer a la carpeta img/ amb el nom de l'identificador (p. ex. img/dret.jpg).
  // Si no hi ha foto, el desplegable mostra un requadre "Foto pendent".
  var FOTOS_CARPETA = "img/", FOTOS_EXT = ".jpg";
  var FOTOS = {
    // Facultats
    ciencies: "", biociencies: "", medicina: "", veterinaria: "", enginyeria: "", filosofia: "", psicologia: "",
    educacio: "", traduccio: "", comunicacio: "", dret: "", economia: "", politiques: "",
    // Pàrquings
    "pk-escoleta": "", "pk-uni2": "", "pk-bib-educacio": "", "pk-estacio": "", "pk-turons": "",
    "pk-serragalliners": "", "pk-edifici-m": "", "pk-can-domenech": "",
    // Restaurants i cafeteries
    "caf-veterinaria": "", "rest-rectorat": "", "bar-dumas": "", "rest-placa": "", "bar-autoservei": "",
    "caf-lletres": "", "caf-dret": "", "bar-facultats": "", "caf-enginyeria": "", "rest-el-cau": "", "rest-frankfurt": ""
  };

  // Afegeix una edificació amb coordenades reals (latitud, longitud)
  function addLL(type, id, name, lat, lon, kind) {
    ITEMS.push({ id: id, type: type, name: name, kind: kind || TYPES[type].kind, desc: "", pos: { lon: lon, lat: lat },
      img: FOTOS[id] || FOTOS_CARPETA + id + FOTOS_EXT });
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

  Object.keys(TYPES).forEach(function (k) { TYPES[k].href = iconFor(TYPES[k]); });

  // Símbol 3D d'una icona; "big" s'usa per ressaltar l'element seleccionat o sota el ratolí
  function symbolFor(t, big) {
    return {
      type: "point-3d",
      symbolLayers: [{ type: "icon", resource: { href: t.href }, size: big ? Math.round(t.size * 1.45) : t.size, anchor: "bottom" }],
      verticalOffset: { screenLength: big ? 60 : 46, maxWorldLength: 250, minWorldLength: 12 },
      callout: { type: "line", size: big ? 2.5 : 1.5, color: t.color, border: { color: [255, 255, 255] } }
    };
  }

  var layer = new GraphicsLayer({ elevationInfo: { mode: "relative-to-scene" } });
  var byId = {};

  ITEMS.forEach(function (f) {
    var g = new Graphic({
      geometry: { type: "point", longitude: f.pos.lon, latitude: f.pos.lat, z: 0 },
      symbol: symbolFor(TYPES[f.type], false),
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
  // Foto de l'element dins d'un desplegable (només facultats)
  function setPhoto(fig, f) {
    var img = fig.querySelector("img");
    fig.hidden = !f.img;
    fig.classList.remove("missing");
    if (!f.img) { img.removeAttribute("src"); return; }
    fig.querySelector(".ph-name").textContent = f.name;
    img.alt = f.name;
    img.onerror = function () { fig.classList.add("missing"); };
    img.onload = function () { fig.classList.remove("missing"); };
    if (img.getAttribute("src") !== f.img) img.src = f.img;
    else if (img.complete && !img.naturalWidth) fig.classList.add("missing");
  }

  function showTip(f, x, y) {
    var kind = document.getElementById("tip-kind");
    kind.textContent = f.kind;
    kind.style.color = TYPES[f.type].color;
    document.getElementById("tip-name").textContent = f.name;
    var tdesc = document.getElementById("tip-desc");
    tdesc.textContent = f.desc || "";
    tdesc.classList.toggle("with-photo", !!f.img);
    setPhoto(document.getElementById("tip-photo"), f);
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
        if (f) { select(f, false); pinned = true; showTip(f, e.x, e.y); }
        else { pinned = false; hideTip(); }
      });
    });
  }

  /* ---------------------------------------------------------------
     Panell lateral: cercador, categories, llista i fitxa
  --------------------------------------------------------------- */
  var qEl = document.getElementById("q");
  var catsEl = document.getElementById("cats");
  var listEl = document.getElementById("list");
  var emptyEl = document.getElementById("empty");
  var listView = document.getElementById("list-view");
  var detailEl = document.getElementById("detail");
  var panelBody = document.getElementById("panel-body");
  var frameEl = document.getElementById("frame");
  var cat = "all", selectedId = null, hoverId = null, current = null;

  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }
  function byName(a, b) { return a.name.localeCompare(b.name, "ca"); }
  function inCat(f) { return cat === "all" || f.type === cat; }
  function words() { return norm(qEl.value).split(/\s+/).filter(Boolean); }
  function matches(f, ws) {
    var t = TYPES[f.type];
    var hay = norm([f.name, f.kind, t.label, t.short].join(" "));
    return ws.every(function (w) { return hay.indexOf(w) > -1; });
  }

  // Ressaltat de les icones al mapa
  function refreshSymbol(id) {
    var it = byId[id];
    if (it) it.g.symbol = symbolFor(TYPES[it.f.type], id === selectedId || id === hoverId);
  }
  function setSelected(id) {
    var prev = selectedId; selectedId = id;
    if (prev) refreshSymbol(prev);
    if (id) refreshSymbol(id);
    listEl.querySelectorAll(".item").forEach(function (b) {
      b.classList.toggle("is-selected", b.dataset.id === id);
    });
  }
  function setHover(id) {
    var prev = hoverId; hoverId = id;
    if (prev) refreshSymbol(prev);
    if (id) refreshSymbol(id);
  }

  // Botons de categoria (també filtren les icones del mapa)
  var catBtns = {};
  function makeCat(key, label, color) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "cat";
    b.innerHTML = (color ? '<span class="dot"></span>' : "") + '<span class="cname"></span><span class="ccount"></span>';
    if (color) { b.querySelector(".dot").style.background = color; b.style.setProperty("--c", color); }
    b.querySelector(".cname").textContent = label;
    b.addEventListener("click", function () { setCat(key); });
    catsEl.appendChild(b);
    catBtns[key] = b;
  }
  makeCat("all", "Tot", null);
  Object.keys(TYPES).forEach(function (k) { makeCat(k, TYPES[k].short, TYPES[k].color); });

  function setCat(k) {
    cat = k;
    Object.keys(catBtns).forEach(function (key) { catBtns[key].setAttribute("aria-pressed", String(key === k)); });
    ITEMS.forEach(function (f) { byId[f.id].g.visible = inCat(f); });
    if (current && !inCat(current)) closeDetail();
    pinned = false; hideTip();
    renderList();
  }

  function itemButton(f, extra) {
    var t = TYPES[f.type];
    var b = document.createElement("button");
    b.type = "button"; b.className = "item"; b.dataset.id = f.id;
    b.style.setProperty("--c", t.color);
    b.innerHTML = '<img alt="" width="30" height="30"><span class="iname"></span><span class="ikind"></span>' +
      (extra ? '<span class="idist"></span>' : "");
    b.querySelector("img").src = t.href;
    b.querySelector(".iname").textContent = f.name;
    b.querySelector(".ikind").textContent = f.kind;
    if (extra) b.querySelector(".idist").textContent = extra;
    b.addEventListener("click", function () { select(f, true); });
    b.addEventListener("mouseenter", function () { setHover(f.id); });
    b.addEventListener("mouseleave", function () { setHover(null); });
    return b;
  }

  function renderList() {
    var ws = words();
    var hits = ITEMS.filter(function (f) { return matches(f, ws); });
    catBtns.all.querySelector(".ccount").textContent = hits.length;
    Object.keys(TYPES).forEach(function (k) {
      catBtns[k].querySelector(".ccount").textContent = hits.filter(function (f) { return f.type === k; }).length;
    });
    var visible = hits.filter(inCat);
    listEl.innerHTML = "";
    Object.keys(TYPES).forEach(function (k) {
      var group = visible.filter(function (f) { return f.type === k; }).sort(byName);
      if (!group.length) return;
      var sec = document.createElement("section");
      sec.className = "group";
      sec.innerHTML = '<h3><span class="dot"></span><span class="gname"></span><span class="gcount"></span></h3><div class="items"></div>';
      sec.querySelector(".dot").style.background = TYPES[k].color;
      sec.querySelector(".gname").textContent = TYPES[k].label;
      sec.querySelector(".gcount").textContent = group.length;
      var grid = sec.querySelector(".items");
      group.forEach(function (f) { grid.appendChild(itemButton(f)); });
      listEl.appendChild(sec);
    });
    emptyEl.hidden = visible.length > 0;
    if (!visible.length) {
      emptyEl.textContent = "Cap resultat per «" + qEl.value.trim() + "»" +
        (hits.length && cat !== "all" ? ". Hi ha coincidències en altres categories: prova amb «Tot»." : ".");
    }
    setSelected(selectedId);
  }

  // Distàncies (aproximació plana, prou bona per a l'escala del campus)
  function dist(a, b) {
    var dx = (a.lon - b.lon) * 83400, dy = (a.lat - b.lat) * 111000;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function fmtDist(m) {
    var d = m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + " m" : (m / 1000).toFixed(1).replace(".", ",") + " km";
    return d + " · " + Math.max(1, Math.round(m / 80)) + " min";
  }

  function showDetail(f) {
    var t = TYPES[f.type];
    current = f;
    listView.hidden = true;
    detailEl.hidden = false;
    detailEl.style.setProperty("--c", t.color);
    document.getElementById("d-icon").src = t.href;
    var kind = document.getElementById("d-kind");
    kind.textContent = f.kind; kind.style.color = t.color;
    document.getElementById("d-name").textContent = f.name;
    var ddesc = document.getElementById("d-desc");
    ddesc.textContent = f.desc || "";
    ddesc.classList.toggle("with-photo", !!f.img);
    setPhoto(document.getElementById("d-photo"), f);
    document.getElementById("d-route").href = "https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=" +
      f.pos.lat + "," + f.pos.lon;
    var near = document.getElementById("d-near");
    near.innerHTML = "";
    Object.keys(TYPES).forEach(function (k) {
      if (k === f.type) return;
      var close = ITEMS.filter(function (o) { return o.type === k; })
        .map(function (o) { return { o: o, d: dist(f.pos, o.pos) }; })
        .sort(function (a, b) { return a.d - b.d; }).slice(0, 2);
      if (!close.length) return;
      var h = document.createElement("h3");
      h.textContent = TYPES[k].near;
      near.appendChild(h);
      var box = document.createElement("div");
      box.className = "items";
      close.forEach(function (c) { box.appendChild(itemButton(c.o, fmtDist(c.d))); });
      near.appendChild(box);
    });
    panelBody.scrollTop = 0;
  }
  function closeDetail() {
    current = null;
    setSelected(null);
    detailEl.hidden = true;
    listView.hidden = false;
    pinned = false; hideTip();
  }

  function select(f, fly) {
    if (!inCat(f)) setCat("all");
    setHover(null);
    setSelected(f.id);
    showDetail(f);
    if (fly) {
      if (window.matchMedia("(max-width: 900px)").matches) frameEl.scrollIntoView({ behavior: "smooth", block: "start" });
      openItem(f);
    }
  }

  function openItem(f) {
    if (!view || !view.ready) return;
    var geom = byId[f.id].g.geometry;
    pinned = false; hideTip();
    view.goTo({ target: geom, scale: 2500, tilt: 55 }, { duration: 1200 }).then(function () {
      if (!current || current.id !== f.id) return;
      var p = view.toScreen(geom);
      if (!p) return;
      pinned = true;
      showTip(f, p.x, p.y - 40);
    }).catch(function () {});
  }

  document.getElementById("back").addEventListener("click", function () { closeDetail(); qEl.focus(); });
  document.getElementById("d-zoom").addEventListener("click", function () { if (current) openItem(current); });

  qEl.addEventListener("input", function () {
    if (current) closeDetail();
    renderList();
  });
  qEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var first = listEl.querySelector(".item");
      if (first) { e.preventDefault(); first.click(); }
    } else if (e.key === "Escape") {
      if (qEl.value) { qEl.value = ""; renderList(); }
      else if (current) closeDetail();
    }
  });
  // Drecera: prem "/" per anar al cercador
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (e.key === "/" && tag !== "input" && tag !== "textarea" && tag !== "select") {
      e.preventDefault(); qEl.focus();
    }
  });

  setCat("all");

  // Precarrega les fotos perquè apareguin de seguida en passar el ratolí
  ITEMS.forEach(function (f) { if (f.img) { var im = new Image(); im.src = f.img; } });

  /* ---------------------------------------------------------------
     Mode edició (#editar): situar cada element fent clic al mapa
  --------------------------------------------------------------- */
  if (editMode) {
    var panel = document.getElementById("edit");
    var sel = document.getElementById("edit-select");
    var out = document.getElementById("edit-out");
    panel.hidden = false;
    document.getElementById("hint").hidden = true;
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
