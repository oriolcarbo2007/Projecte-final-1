/*
  Treballa amb la variable global obj, que conté un array d'objectes amb els
  accidents carregats. No modifiquis el contingut de js/script.js.

  Després de completar una funció, crea l'esdeveniment corresponent sobre
  l'enllaç del menú. Aquesta connexió també forma part de l'exercici.
*/

// Zona del document on es mostren les respostes
const zonaResultats = document.getElementById("resultats");

/* ---------- Funcions auxiliars ---------- */

// Crea un element HTML amb un text i, si cal, una classe
function creaElement(etiqueta, text, classe) {
  const element = document.createElement(etiqueta);
  element.textContent = text;
  if (classe) {
    element.className = classe;
  }
  return element;
}

// Comprova que hi hagi dades; si no n'hi ha, mostra un avís
function hiHaDades() {
  if (obj.length > 0) {
    return true;
  }
  zonaResultats.replaceChildren(
    creaElement("p", "Carrega primer el fitxer CSV.", "avis")
  );
  return false;
}

/* ---------- Exercicis ---------- */

// 2.1 Nombre total de registres d'accident
function exercici01() {
  if (!hiHaDades()) return;

  zonaResultats.replaceChildren(
    creaElement("h3", "Total de registres d'accident"),
    creaElement("p", obj.length.toLocaleString("ca-ES"), "xifra"),
    creaElement("p", "Un accident amb més d'una causa té més d'un registre.", "nota")
  );
}

// 2.2 Dia de la setmana amb més accidents
function exercici02() {
  if (!hiHaDades()) return;

  // Es compten els registres de cada dia
  const recompte = {};
  obj.forEach((accident) => {
    recompte[accident.diaSet] = (recompte[accident.diaSet] || 0) + 1;
  });

  // Es busca el valor màxim (si hi ha empat, surten tots els dies)
  const maxim = Math.max(...Object.values(recompte));
  const dies = Object.keys(recompte).filter((dia) => recompte[dia] === maxim);

  zonaResultats.replaceChildren(
    creaElement("h3", "Dia de la setmana amb més accidents"),
    creaElement("p", dies.join(" i "), "xifra"),
    creaElement("p", maxim.toLocaleString("ca-ES") + " registres", "nota")
  );
}

// 2.3 Llista d'accidents per districte
function exercici03() {
  if (!hiHaDades()) return;

  // El codi -1 (districte no identificat) es mostra sempre, encara que sigui 0
  const districtes = { "-1": { nom: "No identificat", total: 0 } };

  obj.forEach((accident) => {
    if (!districtes[accident.nDist]) {
      districtes[accident.nDist] = { nom: accident.districte, total: 0 };
    }
    districtes[accident.nDist].total++;
  });

  // Ordre: districtes de l'1 al 10 i, al final, el no identificat
  const codis = Object.keys(districtes)
    .map(Number)
    .filter((codi) => codi !== -1)
    .sort((a, b) => a - b);
  codis.push(-1);

  const llista = creaElement("ul", "", "llista-districtes");
  codis.forEach((codi) => {
    const element = document.createElement("li");
    element.append(
      creaElement("span", districtes[codi].nom),
      creaElement("strong", districtes[codi].total.toLocaleString("ca-ES"))
    );
    llista.appendChild(element);
  });

  zonaResultats.replaceChildren(
    creaElement("h3", "Accidents per districte"),
    llista
  );
}

// 2.4 Total del districte triat al selector
function exercici04() {
  creaFormulari(); // crea el selector (o mostra un avís si no hi ha dades)

  const selector = document.getElementById("districtes");
  if (!selector) return;

  const sortida = creaElement("p", "", "total-districte");
  zonaResultats.appendChild(sortida);

  // El valor de cada opció és el nom del districte
  function mostraTotal() {
    const total = obj.filter((accident) => accident.districte === selector.value).length;
    const nom = selector.options[selector.selectedIndex].textContent;
    sortida.textContent = nom + ": " + total.toLocaleString("ca-ES") + " registres";
  }

  selector.addEventListener("change", mostraTotal);
  mostraTotal(); // total del districte que surt seleccionat d'entrada
}

/* ---------- Esdeveniments del menú ---------- */

document.getElementById("exer01").addEventListener("click", exercici01);
document.getElementById("exer02").addEventListener("click", exercici02);
document.getElementById("exer03").addEventListener("click", exercici03);
document.getElementById("exer04").addEventListener("click", exercici04);
