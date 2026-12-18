"use strict";

// Elements principals del DOM
const formulari = document.getElementById("formulari");
const resum = document.getElementById("resum");
const llistaResum = document.getElementById("llista-resum");
const botoEsborrar = document.getElementById("esborrar");
const botonsMostrar = document.querySelectorAll(".boto-mostrar");
const llistaEvents = document.getElementById("llista-events");

// Ordre dels camps: determina quin s'ha de completar abans de passar al següent
const ordreCamps = ["nom", "edat", "codiPostal", "correu", "contrasenya", "confirmacio", "privacitat"];
const camps = ordreCamps.map((id) => document.getElementById(id));

// Camps on l'usuari ja ha escrit o dels quals ja ha sortit (només aquests mostren error)
const campsTocats = new Set();

const DIGITS = "0123456789";
const SIGNES_ESPECIALS = "!@#$%&?";
const MAXIM_EVENTS = 10;

/* ---------- Funcions auxiliars ---------- */

// Indica si un caràcter és un dígit
function esDigit(caracter) {
  return DIGITS.includes(caracter);
}

// Una lletra és un caràcter que té versió majúscula i minúscula diferents (inclou à, ç, ñ...)
function esLletra(caracter) {
  return caracter.toLowerCase() !== caracter.toUpperCase();
}

// Posa en majúscula la primera lletra de cada paraula (i després d'un guionet)
function posarMajuscules(text) {
  let resultat = "";
  let iniciParaula = true;

  for (const caracter of text) {
    resultat += iniciParaula ? caracter.toLocaleUpperCase("ca") : caracter;
    iniciParaula = caracter === " " || caracter === "-";
  }

  return resultat;
}

// Elimina els espais sobrants a l'inici, al final i entre paraules
function netejarEspais(text) {
  return text.split(" ").filter((paraula) => paraula !== "").join(" ");
}

// Afegeix un event al principi del registre i conserva només els darrers
// (s'hi anota el nom del camp, mai el seu valor, per no exposar contrasenyes)
function registrarEvent(event) {
  const element = document.createElement("li");
  const hora = new Date().toLocaleTimeString("ca-ES");
  const origen = event.target.id || "botó";

  element.textContent = hora + " · " + event.type + " · " + origen;
  llistaEvents.prepend(element);

  while (llistaEvents.children.length > MAXIM_EVENTS) {
    llistaEvents.lastElementChild.remove();
  }
}

/* ---------- Validacions: retornen "" si és correcte, o el missatge d'error ---------- */

// Cal un nom i almenys un cognom, sense números ni símbols estranys
function validarNom(valor) {
  const text = netejarEspais(valor);
  if (text === "") return "Escriu el teu nom i cognoms.";

  for (const caracter of text) {
    if (!esLletra(caracter) && !" -'’·".includes(caracter)) {
      return "El nom només pot contenir lletres, espais, guionets i apòstrofs.";
    }
  }

  const paraules = text.split(" ").filter((paraula) => Array.from(paraula).some(esLletra));
  if (paraules.length < 2) return "Escriu el nom i, com a mínim, un cognom.";
  return "";
}

// Cal triar una opció diferent de "Selecciona una opció"
function validarEdat(valor) {
  return valor === "" ? "Selecciona un rang d'edats." : "";
}

// Exactament cinc dígits
function validarCodiPostal(valor) {
  const correcte = valor.length === 5 && Array.from(valor).every(esDigit);
  return correcte ? "" : "El codi postal ha de tenir exactament 5 dígits.";
}

// Una sola @ i com a mínim un punt després de l'arrova
function validarCorreu(valor) {
  if (valor === "") return "Escriu el correu electrònic.";
  if (valor.includes(" ")) return "El correu no pot tenir espais.";

  const parts = valor.split("@");
  if (parts.length !== 2) return "El correu ha de tenir una sola @.";

  const [usuari, domini] = parts;
  if (usuari === "") return "Falta el text abans de l'@.";
  if (!domini.includes(".")) return "Hi ha d'haver almenys un punt després de l'@.";

  // Cap tros entre punts pot estar buit (evita "a@.com", "a@web." o "a@web..com")
  if (domini.split(".").includes("")) return "Revisa els punts que hi ha després de l'@.";
  return "";
}

// Comprova tots els requisits i indica quins falten
function validarContrasenya(valor) {
  let majuscules = 0;
  let minuscules = 0;
  let digits = 0;
  let especials = 0;

  for (const caracter of valor) {
    if (esDigit(caracter)) {
      digits++;
    } else if (SIGNES_ESPECIALS.includes(caracter)) {
      especials++;
    } else if (esLletra(caracter)) {
      if (caracter === caracter.toUpperCase()) majuscules++;
      else minuscules++;
    }
  }

  const falta = [];
  if (valor.length < 8) falta.push("8 caràcters");
  if (majuscules < 1) falta.push("una majúscula");
  if (minuscules < 1) falta.push("una minúscula");
  if (digits < 2) falta.push("dos dígits");
  if (especials < 1) falta.push("un signe especial (! @ # $ % & ?)");

  return falta.length === 0 ? "" : "Falta: " + falta.join(", ") + ".";
}

// Ha de ser idèntica a la contrasenya
function validarConfirmacio(valor) {
  if (valor === "") return "Repeteix la contrasenya.";
  const contrasenya = document.getElementById("contrasenya").value;
  return valor === contrasenya ? "" : "Les contrasenyes no coincideixen.";
}

// Retorna el missatge d'error del camp indicat
function obtenirError(camp) {
  switch (camp.id) {
    case "nom": return validarNom(camp.value);
    case "edat": return validarEdat(camp.value);
    case "codiPostal": return validarCodiPostal(camp.value);
    case "correu": return validarCorreu(camp.value);
    case "contrasenya": return validarContrasenya(camp.value);
    case "confirmacio": return validarConfirmacio(camp.value);
    case "privacitat": return camp.checked ? "" : "Has d'acceptar la política de privacitat.";
    default: return "";
  }
}

/* ---------- Actualització de la pantalla ---------- */

// Mostra o esborra el missatge d'error d'un camp i en canvia l'estil
function mostrarEstat(camp, error, visible) {
  const contenidor = camp.closest(".camp");
  const missatge = document.getElementById("error-" + camp.id);
  const text = visible ? error : "";

  // Només es reescriu si canvia, perquè els lectors de pantalla no el repeteixin
  if (missatge.textContent !== text) missatge.textContent = text;

  contenidor.classList.toggle("invalid", visible && error !== "");
  contenidor.classList.toggle("valid", visible && error === "");
  camp.setAttribute("aria-invalid", String(visible && error !== ""));
}

// Revisa tots els camps en ordre i bloqueja els que van després del primer incorrecte
function actualitzarFormulari() {
  let anteriorsCorrectes = true;

  camps.forEach((camp) => {
    const error = obtenirError(camp);
    camp.disabled = !anteriorsCorrectes;

    const botoMostrar = camp.closest(".camp").querySelector(".boto-mostrar");
    if (botoMostrar) botoMostrar.disabled = !anteriorsCorrectes;

    // Comunica l'error al navegador perquè es pugui disparar l'event "invalid"
    camp.setCustomValidity(error);

    mostrarEstat(camp, error, anteriorsCorrectes && campsTocats.has(camp.id));

    if (error !== "") anteriorsCorrectes = false;
  });
}

// Canvia entre mostrar i ocultar el text d'un camp de contrasenya
function canviarVisibilitat(boto, mostrar) {
  const camp = document.getElementById(boto.dataset.camp);
  camp.type = mostrar ? "text" : "password";
  boto.textContent = mostrar ? "Ocultar" : "Mostrar";
}

// Mostra les dades enviades a la consola (sense les contrasenyes)
function escriureDadesConsola() {
  const dades = Object.fromEntries(new FormData(formulari));
  delete dades.contrasenya;
  delete dades.confirmacio;
  console.log("Dades enviades:", dades);
}

// Crea el resum amb les dades (les contrasenyes no s'hi inclouen mai)
function mostrarResum() {
  const edat = document.getElementById("edat");
  const dades = [
    ["Nom i cognoms", document.getElementById("nom").value],
    ["Rang d'edats", edat.options[edat.selectedIndex].text],
    ["Codi postal", document.getElementById("codiPostal").value],
    ["Correu electrònic", document.getElementById("correu").value],
    ["Política de privacitat", "Acceptada"]
  ];

  llistaResum.replaceChildren();

  dades.forEach(([titol, valor]) => {
    const terme = document.createElement("dt");
    const definicio = document.createElement("dd");
    terme.textContent = titol;
    definicio.textContent = valor; // textContent evita que s'interpreti com a HTML
    llistaResum.append(terme, definicio);
  });

  resum.hidden = false;
  resum.focus();
}

// Amaga i buida el resum
function amagarResum() {
  resum.hidden = true;
  llistaResum.replaceChildren();
}

/* ---------- Esdeveniments ---------- */

// Validació mentre s'escriu o es canvia una opció
function gestionarEntrada(event) {
  const camp = event.target;

  // Majúscules automàtiques sense moure el cursor
  if (camp.id === "nom" && !event.isComposing) {
    const inici = camp.selectionStart;
    const final = camp.selectionEnd;
    camp.value = posarMajuscules(camp.value);
    camp.setSelectionRange(inici, final);
  }

  campsTocats.add(camp.id);
  amagarResum();
  actualitzarFormulari();
}

// El registre s'activa en fase de captura: "invalid" no puja fins al formulari
["focusin", "input", "change", "invalid", "submit", "reset"].forEach((tipus) => {
  formulari.addEventListener(tipus, registrarEvent, true);
});

formulari.addEventListener("input", gestionarEntrada);
formulari.addEventListener("change", gestionarEntrada);

// En sortir d'un camp es mostra l'error, si n'hi ha
formulari.addEventListener("focusout", (event) => {
  const camp = event.target;
  if (!ordreCamps.includes(camp.id) || camp.disabled) return;

  // En clicar "Esborrar" o "Mostrar" no cal marcar l'error
  const desti = event.relatedTarget;
  if (desti && (desti === botoEsborrar || desti.dataset.camp === camp.id)) return;

  if (camp.id === "nom") camp.value = netejarEspais(camp.value);
  campsTocats.add(camp.id);
  actualitzarFormulari();
});

// Impedeix avançar amb Tab o Intro si el camp actual no és vàlid
formulari.addEventListener("keydown", (event) => {
  const camp = event.target;
  if (!ordreCamps.includes(camp.id)) return;

  const avanca = (event.key === "Tab" && !event.shiftKey) || event.key === "Enter";
  // Als camps de contrasenya es permet anar amb Tab al botó "Mostrar"
  const teBotoMostrar = camp.id === "contrasenya" || camp.id === "confirmacio";
  if (!avanca || (event.key === "Tab" && teBotoMostrar)) return;

  if (obtenirError(camp) !== "") {
    event.preventDefault();
    campsTocats.add(camp.id);
    actualitzarFormulari();
  }
});

// Botons per mostrar o ocultar les contrasenyes
botonsMostrar.forEach((boto) => {
  boto.addEventListener("click", () => {
    const camp = document.getElementById(boto.dataset.camp);
    canviarVisibilitat(boto, camp.type === "password");
  });
});

// Enviament: es comproven totes les dades
formulari.addEventListener("submit", (event) => {
  event.preventDefault(); // no hi ha servidor: tot es queda al navegador

  const nom = document.getElementById("nom");
  nom.value = posarMajuscules(netejarEspais(nom.value));

  ordreCamps.forEach((id) => campsTocats.add(id));
  actualitzarFormulari();
  formulari.checkValidity(); // dispara "invalid" al camp incorrecte

  const primerIncorrecte = camps.find((camp) => obtenirError(camp) !== "");

  if (primerIncorrecte) {
    amagarResum();
    primerIncorrecte.focus();
    return;
  }

  botonsMostrar.forEach((boto) => canviarVisibilitat(boto, false));
  escriureDadesConsola();
  mostrarResum();
});

// Esborrar: restableix camps, seleccions i missatges
// (l'event "reset" salta abans de buidar els camps, per això s'espera un instant)
formulari.addEventListener("reset", () => setTimeout(netejarFormulari, 0));

function netejarFormulari() {
  campsTocats.clear();
  botonsMostrar.forEach((boto) => canviarVisibilitat(boto, false));
  amagarResum();
  actualitzarFormulari();
  document.getElementById("nom").focus();
}

// Estat inicial: només el primer camp està actiu
actualitzarFormulari();
