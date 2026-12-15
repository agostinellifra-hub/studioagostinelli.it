// generato da strumenti/importa_forfettari.mjs dal portale forfettari: non modificare a mano
// Elenco di voci di costo che nascono e spariscono con un'animazione quando diventano dovute.
// righe = [{ k: "chiave", nome, valore, nota? }]; le voci a zero non compaiono.
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });

export function conto(ul, righe) {
  const fermo = false /* animazioni sempre attive, anche con «riduci animazioni» del sistema */;
  const vive = righe.filter((r) => r.valore > 0.5);
  const chiavi = new Set(vive.map((r) => r.k));
  for (const li of [...ul.children]) {
    if (!chiavi.has(li.dataset.k) && !li.classList.contains("muore")) {
      if (fermo) { li.remove(); continue; }
      li.classList.add("muore");
      li.addEventListener("animationend", () => li.remove(), { once: true });
    }
  }
  let prec = null;
  for (const r of vive) {
    let li = ul.querySelector(`li[data-k="${r.k}"]:not(.muore)`);
    if (!li) {
      li = document.createElement("li");
      li.dataset.k = r.k;
      li.innerHTML = `<span class="c-nome"></span><b class="c-val num"></b>`;
      if (ul.dataset.pronto && !fermo) li.classList.add("nasce");
      if (prec) prec.after(li); else ul.prepend(li);
    }
    li.querySelector(".c-nome").innerHTML = r.nome + (r.nota ? ` <small>${r.nota}</small>` : "");
    li.querySelector(".c-val").textContent = eur.format(r.valore);
    prec = li;
  }
  ul.dataset.pronto = "1";
}

/** Le voci che compongono il prelievo di uno scenario del motore. */
export function vociScenario(s, p) {
  const c = s.contributi, v = [];
  const sogliaInc = s.regime === "forfettario" && s.coefficiente && c.sogliaReddito ? `, cioè da ${eur.format(Math.ceil(c.sogliaReddito / s.coefficiente))} di incassi con coefficiente ${Math.round(s.coefficiente * 100)}%` : "";
  if (c.fissi && c.cassa) {
    v.push({ k: "inps-min", nome: `${c.nome}: minimi`, nota: "contributo minimo, maternità e quote fisse", valore: c.fissi });
    v.push({ k: "inps-ecc", nome: `${c.nome}: oltre il minimo`, nota: c.sogliaReddito ? `sul reddito sopra ${eur.format(Math.ceil(c.sogliaReddito))}${sogliaInc}` : "sul reddito professionale", valore: c.eccedenza });
  } else if (c.fissi) {
    v.push({ k: "inps-min", nome: "INPS sul minimale", nota: `fissi, fino a ${eur.format(p.inps.minimale)} di reddito`, valore: c.fissi });
    v.push({ k: "inps-ecc", nome: "INPS oltre il minimale", nota: `sul reddito sopra ${eur.format(p.inps.minimale)}${sogliaInc}`, valore: c.eccedenza });
  } else v.push({ k: "prev", nome: "Contributi previdenziali", valore: c.totale });
  v.push({ k: "enas", nome: "Enasarco", nota: "trattenuto dal preponente", valore: s.enasarco });
  v.push({ k: "imposta", nome: s.regime === "forfettario" ? `Imposta sostitutiva ${Math.round(s.aliquota * 100)}%` : "IRPEF", valore: s.imposta });
  v.push({ k: "addiz", nome: "Addizionali regionale e comunale", valore: s.addizionali });
  v.push({ k: "cciaa", nome: "Camera di Commercio", valore: s.cciaa });
  return v;
}
