// generato da strumenti/importa_forfettari.mjs dal portale forfettari: non modificare a mano
import { simula, parametri } from "./motore.js";
import { ANNI } from "./parametri.js";
import { STUDIO, linkWhatsApp } from "./studio.js";
import { ciambella, linee } from "./grafici.js";
import { conto, vociScenario } from "./conto.js?v=7";
import { ESEMPI, PRIMI } from "./esempi-attivita.js";
import { torta } from "./torta.js?v=7";
const RADICE = document.getElementById("f-simulatore").shadowRoot;

// Scritte che si trasformano: la vecchia sfuma via, la nuova entra.
function trasforma(el, testo) {
  if (el.dataset.t === testo) return;
  const primo = el.dataset.t === undefined;
  el.dataset.t = testo;
  if (primo || false /* animazioni sempre attive, anche con «riduci animazioni» del sistema */) { el.textContent = testo; return; }
  el.classList.remove("entra"); el.classList.add("esce");
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.textContent = testo; el.classList.remove("esce"); void el.offsetWidth; el.classList.add("entra"); }, 200);
}

const $ = (s) => RADICE.querySelector(s);
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
const eur2 = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: 2, useGrouping: "always" });
const int = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" });
const dataIt = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("it-IT", { day: "2-digit", month: "short", year: "numeric" });
const ICONE = {
  ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>',
  att: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 1.8 13.2h12.4Z"/><path d="M8 6.5v3M8 11.6v.1"/></svg>',
  blocco: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M5.6 10.4l4.8-4.8"/></svg>',
  grigio: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 7.4v3.6M8 5v.1"/></svg>'
};
const pill = (tipo, testo) => `<span class="stato ${tipo}">${ICONE[tipo]}${testo}</span>`;
const ARTIGIANI_COMM = ["artigiani", "commercianti"];

const p0 = parametri(ANNI[ANNI.length - 1]);
$("#anno").innerHTML = ANNI.map((a) => `<option value="${a}">${a}</option>`).join("");
$("#anno").value = String(p0.anno);
$("#attivita").innerHTML = p0.coefficienti.map((c) => `<option value="${c.id}">${c.nome}</option>`).join("");
$("#attivita").value = "professioni";

// Passo 1: attività già aperta o da aprire (comanda i campi «fase» e «startup» del modulo sotto)
function scegliFase(f) {
  for (const b of RADICE.querySelectorAll(".fase-btn")) b.setAttribute("aria-checked", String(b.dataset.fase === f));
  RADICE.querySelector(`input[name="fase"][value="${f}"]`).checked = true;
  $("#fase-5").hidden = f !== "nuova";
  if (f !== "nuova") { $("#startup-eroe").checked = false; $("#startup").checked = false; }
  aggiorna();
}
RADICE.querySelectorAll(".fase-btn").forEach((b) => b.addEventListener("click", () => scegliFase(b.dataset.fase)));
$("#startup-eroe").addEventListener("change", (ev) => { $("#startup").checked = ev.target.checked; aggiorna(); });

// Passo 2: ricerca e al massimo 5 attività; scelta una, compaiono coefficiente e contributi proposti
let attScelta = null, cassaScelta = null;
const CONTR = [["commercianti", "INPS commercianti"], ["artigiani", "INPS artigiani"], ["gestione-separata", "Gestione separata INPS (professionista senza cassa)"],
  ...Object.entries(p0.casse).filter(([k]) => k !== "fonte" && k !== "stato").map(([k, v]) => ["cassa:" + k, v.nome])];
$("#contr-scelta").innerHTML = CONTR.map(([v, n]) => `<option value="${v}">${n}</option>`).join("");
const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
function disegnaChips() {
  const q = norm($("#att-cerca").value.trim());
  let lista = q ? ESEMPI.filter((e) => norm(e.nome).split(/[^a-z&]+/).some((w) => w.startsWith(q)) || norm(e.nome).includes(q)) : ESEMPI.filter((e) => PRIMI.includes(e.id));
  if (!q && attScelta && !PRIMI.includes(attScelta)) lista = [ESEMPI.find((e) => e.id === attScelta), ...lista];
  lista = lista.slice(0, 5);
  $("#att-chips").innerHTML = lista.length ? lista.map((e) => `<button type="button" role="radio" class="chip" data-att="${e.id}" aria-checked="${e.id === attScelta}">${e.nome}</button>`).join("")
    : `<p class="att-vuoto">Nessuna attività trovata: prova con un'altra parola o scegli la più simile.</p>`;
}
function scegliAtt(id) {
  const e = ESEMPI.find((x) => x.id === id); if (!e) return;
  attScelta = id;
  $("#attivita").value = e.gruppo;
  $("#gestione").value = e.gestione;
  cassaScelta = e.gestione === "cassa" ? (e.cassa || "altra") : null;
  $("#enasarco").checked = !!e.enasarco;
  vociToccate = false; $("#voci").innerHTML = "";
  disegnaChips();
  aggiorna();
}
$("#att-chips").addEventListener("click", (ev) => { const b = ev.target.closest("[data-att]"); if (b) scegliAtt(b.dataset.att); });
$("#att-cerca").addEventListener("input", disegnaChips);
$("#contr-scelta").addEventListener("change", (ev) => {
  const [g, k] = ev.target.value.split(":");
  $("#gestione").value = g; cassaScelta = k || null;
  aggiorna();
});

// Voci di costo per l'ordinario: proposte dal profilo dell'attività finché l'utente non le modifica.
let voci = null, vociToccate = false;
function vociTipiche(p, attId, ricavi) {
  const prof = p.profiliCosto[attId] || p.profiliCosto.altre;
  return p.vociCosto.map((v) => ({ ...v, importo: Math.round((prof[v.id] || 0) * ricavi / 100) * 100 }));
}
function disegnaVoci() {
  $("#voci").innerHTML = voci.map((v, i) => `
    <label class="voce"><span>${v.nome}${v.deducibile < 1 ? ` <small>deducibile ${int.format(v.deducibile * 100)}%</small>` : ""}</span>
      <input type="number" min="0" step="100" inputmode="numeric" data-voce="${i}" value="${v.importo}" aria-label="${v.nome} in euro"></label>`).join("");
}

function leggiRicavi() {
  const v = Number(String($("#ricavi-num").value).replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(v) ? Math.min(v, 5_000_000) : 0;
}

function dati(p, oltre) {
  const att = p.coefficienti.find((c) => c.id === $("#attivita").value);
  const gestione = $("#gestione").value;
  const ac = ARTIGIANI_COMM.includes(gestione);
  const d = {
    anno: p.anno, ricavi: leggiRicavi(), coefficiente: att.coeff, startup: $("#startup").checked, gestione,
    riduzione35: $("#riduzione35").checked && ac,
    enasarco: $("#enasarco").checked && gestione === "commercianti",
    aliquotaCassa: Math.max(0, Number($("#aliquotaCassa").value) || 0) / 100,
    cassa: gestione === "cassa" ? (cassaScelta || "altra") : null,
    primoAnno: RADICE.querySelector('input[name="fase"]:checked').value === "nuova",
    cciaa: ac ? p.cciaa.sezioneSpeciale : 0,
    rate: $("#rateizza").checked ? Number($("#rate").value) : 1,
    _att: att
  };
  if (oltre) {
    d.costi = voci.reduce((a, v) => a + v.importo, 0);
    d.costiDeducibili = voci.reduce((a, v) => a + v.importo * v.deducibile, 0);
    d.costiConIva = voci.reduce((a, v) => a + (v.iva ? v.importo : 0), 0);
  } else {
    d.costi = Math.max(0, Number($("#costi").value) || 0);
  }
  return d;
}

function righe(s, confronto) {
  const r = [["Incassi", eur.format(s.ricavi)]];
  if (s.regime === "forfettario") r.push([`Reddito (coefficiente ${int.format(s.coefficiente * 100)}%)`, eur.format(s.redditoLordo)]);
  else r.push(["Spese dedotte", "− " + eur.format(s.costiDeducibili)], ["Utile", eur.format(s.redditoLordo)]);
  if (s.contributi.fissi) {
    r.push(["INPS fissi sul minimale", eur.format(s.contributi.fissi)]);
    if (s.contributi.eccedenza > 0) r.push(["INPS oltre il minimale", eur.format(s.contributi.eccedenza)]);
  } else r.push(["Contributi previdenziali", eur.format(s.contributi.totale)]);
  if (s.enasarco) r.push(["Enasarco", eur.format(s.enasarco)]);
  r.push([s.regime === "forfettario" ? `Imposta sostitutiva ${int.format(s.aliquota * 100)}%` : "IRPEF", eur.format(s.imposta)]);
  if (s.addizionali) r.push(["Addizionali regionale e comunale", eur.format(s.addizionali)]);
  if (s.cciaa) r.push(["Camera di Commercio", eur.format(s.cciaa)]);
  r.push(["Tasse e contributi", eur.format(s.prelievo), "tot"]);
  r.push(["Ti resta", eur.format(s.netto), "tot" + (confronto && s.netto >= confronto.netto ? " meglio" : "")]);
  let html = `<dl>${r.map(([a, b, c]) => `<dt class="${c || ""}">${a}</dt><dd class="${c || ""}">${b}</dd>`).join("")}</dl>`;
  if (s.iva) html += `<div class="iva"><p><b>IVA</b>: non è un costo, la incassi dai clienti e la versi.</p><dl>
    <dt>IVA sulle fatture (22%)</dt><dd>${eur.format(s.iva.debito)}</dd>
    <dt>IVA sulle spese</dt><dd>− ${eur.format(s.iva.credito)}</dd>
    <dt class="tot">IVA da versare nell'anno</dt><dd class="tot">${eur.format(s.iva.daVersare)}</dd></dl></div>`;
  return html;
}

function disegnaProposta(regimeConsigliato) {
  const wa = linkWhatsApp("Buongiorno, ho usato il simulatore e vorrei una consulenza sulla mia attività.");
  $("#piani").innerHTML = STUDIO.prezzi.map((pr) => {
    const attivo = pr.id === regimeConsigliato;
    const giorno = (pr.anno / 365).toLocaleString("it-IT", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    return `<article class="piano${attivo ? " attivo" : ""}">
      <div class="piano-testa"><h3>${pr.nome}</h3>${attivo ? pill("ok", "Adatto ai tuoi numeri") : ""}</div>
      <p class="piano-prezzo"><b class="num">${eur.format(pr.mese)}</b> al mese con l'annuale</p>
      <p class="piano-pag">${eur.format(pr.trimestre)} a trimestre, ${eur.format(pr.semestre)} a semestre o ${eur.format(pr.anno)} l'anno in anticipo</p>
      <p class="piano-giorno">Circa ${giorno} € al giorno${pr.id === "forfettari" ? ": più o meno una colazione al bar" : ""}.</p>
    </article>`;
  }).join("") + `<p class="piano-nota">${STUDIO.notaPrezzi} L'area clienti è compresa.</p>`;
  if (wa && !$("#prop-wa")) $("#prop-azioni").insertAdjacentHTML("beforeend", `<a id="prop-wa" class="btn btn-vetro" href="${wa}" rel="noopener">Scrivici su WhatsApp</a>`);
}

function aggiorna() {
  const p = parametri(Number($("#anno").value));
  const ricavi = leggiRicavi();
  const oltre = ricavi > p.soglie.uscitaAnnoSuccessivo;
  const attId = $("#attivita").value;
  if (!voci || !vociToccate) { voci = vociTipiche(p, attId, ricavi); if (oltre) disegnaVoci(); }
  if (oltre && !$("#voci").children.length) disegnaVoci();

  const d = dati(p, oltre);
  const ac = ARTIGIANI_COMM.includes(d.gestione);
  $("#coeff-info").textContent = `ATECO ${d._att.ateco} · coefficiente di redditività ${int.format(d._att.coeff * 100)}%`;
  $("#riga-rid").hidden = !ac;
  $("#riga-enas").hidden = d.gestione !== "commercianti";
  $("#riga-cassa").hidden = true; // la cassa si sceglie in alto, con i suoi parametri
  $("#riga-rate").hidden = !$("#rateizza").checked;
  $("#riga-costi").hidden = oltre;
  $("#costi-pannello").hidden = !oltre;

  $("#ricavi").value = String(Math.min(ricavi, 130000));
  const pista = $("#pista");
  pista.style.setProperty("--v", (Math.min(ricavi, 130000) / 130000) * 100 + "%");
  // Tacca sul cursore: dove scatta la parte dei contributi oltre il minimo (in incassi = soglia di reddito ÷ coefficiente)
  const k = d.cassa ? p.casse[d.cassa] : null;
  const sogliaRed = ac ? p.inps.minimale : k && k.minimo ? k.minimo / k.aliquota : 0;
  const sogliaInc = sogliaRed ? Math.ceil(sogliaRed / d._att.coeff) : 0;
  const conTacca = sogliaInc > 0 && sogliaInc < 130000;
  $("#tacca-inps").hidden = !conTacca;
  if (conTacca) { pista.style.setProperty("--pinps", (sogliaInc / 130000) * 100 + "%"); $("#tacca-inps").classList.toggle("sx", sogliaInc / 130000 < 0.2); $("#tacca-inps").lastChild.textContent = `${ac ? "INPS" : "Cassa"} oltre il minimo · ${int.format(sogliaInc)}`; }
  // Scheda dell'attività scelta: coefficiente e contributi proposti
  $("#att-scheda").hidden = !attScelta;
  $("#contr-scelta").value = d.gestione === "cassa" ? "cassa:" + d.cassa : d.gestione;
  const es = ESEMPI.find((x) => x.id === attScelta);
  if (es) $("#att-info").innerHTML = `<b>${es.nome}</b> · coefficiente di redditività <b>${int.format(d._att.coeff * 100)}%</b>: su 100 € incassati, ${int.format(d._att.coeff * 100)} € sono reddito`;
  $("#att-nota").textContent = k ? `Aliquota minima ${String(k.aliquota * 100).replace(".", ",")}%${k.minimo ? `, contributo minimo ${eur.format(k.minimo)}` : ""}${k.fisso ? `, quota fissa ${eur.format(k.fisso)}` : ""}${k.maternita ? `, maternità ${eur2.format(k.maternita)}` : ""}. ${k.nota[0].toUpperCase() + k.nota.slice(1)}. Il contributo integrativo si addebita al cliente e non è un costo.`
    : ac ? `Contributi fissi sul minimale di ${eur.format(p.inps.minimale)} di reddito, poi ${String(p.inps[d.gestione].aliquota * 100).replace(".", ",")}% sul reddito oltre${conTacca ? ` (da ${eur.format(sogliaInc)} di incassi)` : ""}.`
    : `Gestione separata: ${String(p.inps.gestioneSeparata.aliquota * 100).replace(".", ",")}% sul reddito, senza minimi.`;

  let r;
  try { r = simula(d); }
  catch (e) { $("#esito-soglia").innerHTML = pill("blocco", "Dati non validi") + ` <span>${e.message}. Controlla i campi e riprova.</span>`; return; }
  pista.classList.toggle("oltre", oltre);
  RADICE.host.classList.toggle("oltre", oltre);

  const N = d.anno, N1 = d.anno + 1;
  const testi = {
    "entro-soglia": pill("ok", "Entro la soglia") + `<span>Fino a ${eur.format(p.soglie.uscitaAnnoSuccessivo)} resti in forfettario anche nel ${N1}. Mancano ${eur.format(p.soglie.uscitaAnnoSuccessivo - ricavi)}.</span>`,
    "uscita-anno-successivo": pill("att", `Forfettario nel ${N}, ordinario dal ${N1}`) + `<span>Sopra ${eur.format(p.soglie.uscitaAnnoSuccessivo)} il ${N} resta forfettario, ma dal ${N1} cambi regime: IVA sulle fatture e spese che si scaricano.</span>`,
    "uscita-immediata": pill("blocco", `Uscita dal forfettario già nel ${N}`) + `<span>Sopra ${eur.format(p.soglie.uscitaImmediata)} il forfettario cessa subito. Dall'incasso che supera la soglia si applica l'IVA.</span>`
  };
  $("#esito-soglia").innerHTML = testi[r.soglia.codice];

  // Le cifre principali mostrano lo scenario che conta: oltre 85.000 € quello ordinario del prossimo regime.
  const e = oltre ? r.ordinario : r.effettivo;
  $("#etichetta-netto").textContent = oltre ? "Ti resterebbe in regime ordinario" : (d.costi ? "Ti resta, tolte tasse, contributi e le tue spese" : "Ti resta, tolte tasse e contributi");
  anima($("#v-netto"), e.netto);
  $("#v-netto-mese").textContent = e.netto > 0 ? `circa ${eur.format(e.netto / 12)} al mese` : "Con questi numeri non resta nulla: controlla incassi e spese.";
  anima($("#v-acc"), e.prelievo);
  $("#v-acc-perc").textContent = ricavi > 0 ? `${int.format(e.prelievo / ricavi * 100)}% di ogni euro incassato · ${eur.format(e.prelievo / 12)} al mese` : "Inserisci gli incassi previsti";

  // Regime mostrato a parole, con trasformazione animata oltre la soglia.
  trasforma($("#h1-regime"), oltre ? "da ditta in semplificata" : "da forfettaria");
  trasforma($("#sei-regime"), r.soglia.codice === "entro-soglia" ? "un'attività in regime forfettario"
    : r.soglia.codice === "uscita-anno-successivo" ? `forfettario nel ${N}, ditta in semplificata dal ${N1}` : "una ditta in contabilità semplificata, non più forfettaria");
  $("#sei-regime").classList.toggle("verde", oltre);

  // Ciambella: verde, oro, magenta, blu (ordine validato per chi non distingue i colori).
  const segs = [
    { id: "netto", nome: "Ti resta", valore: Math.max(e.netto, 0) },
    { id: "tasse", nome: "Tasse", valore: e.imposta + e.addizionali + e.cciaa },
    { id: "spese", nome: "Spese", valore: Math.min(e.costi, ricavi) },
    { id: "contr", nome: "Contributi", valore: e.contributi.totale + e.enasarco }
  ];
  ciambella($("#ciambella"), segs, { num: ricavi > 0 ? `${Math.round(Math.max(e.netto, 0) / ricavi * 100)}%` : "–", lab: "ti resta" });
  $("#legenda").innerHTML = segs.map((s) => `<li><i class="k-${s.id}"></i>${s.nome} <b>${eur.format(s.valore)}</b></li>`).join("");
  const c = e.contributi;
  $("#inps-dett").innerHTML = c.cassa
    ? `<li>${c.nome}: minimi, maternità e quote fisse <b>${eur.format(c.fissi)}</b></li><li>Sul reddito oltre il minimo <b>${eur.format(c.eccedenza)}</b></li>`
    : c.fissi
    ? `<li>INPS fissi sul minimale di ${eur.format(p.inps.minimale)} <b>${eur.format(c.fissi)}</b></li><li>INPS sul reddito oltre il minimale <b>${eur.format(c.eccedenza)}</b></li>`
    : `<li>${d.gestione === "cassa" ? "Cassa professionale" : "Gestione separata INPS"}, nessun minimale fisso <b>${eur.format(c.totale)}</b></li>`;

  disegnaLinee(d, p, ricavi);
  conto($("#conto"), vociScenario(e, p));
  torta($("#torta"), [
    { k: "netto", nome: "Ti resta (netto)", valore: Math.max(e.netto, 0) },
    ...vociScenario(e, p).map((v) => ({ k: v.k, nome: v.nome, valore: v.valore })),
    { k: "spese", nome: e.regime === "forfettario" ? "Tue spese reali (non si scaricano)" : "Spese dell'attività", valore: Math.min(e.costi, ricavi) }
  ], attScelta);
  spieghiSpese(e, d, ricavi);

  if (oltre) {
    const ded = voci.reduce((a, v) => a + v.importo * v.deducibile, 0), totV = voci.reduce((a, v) => a + v.importo, 0);
    $("#costi-tot").innerHTML = `Spese totali <b>${eur.format(totV)}</b> · deducibili <b>${eur.format(ded)}</b> · utile stimato <b>${eur.format(r.ordinario.redditoLordo)}</b>`;
  }

  const conf = $("#confronto");
  conf.classList.toggle("acceso", oltre);
  const f = r.forfettario, o = r.ordinario;
  const effF = r.soglia.regimeAnno === "forfettario";
  $("#conf-stato").outerHTML = `<span id="conf-stato">${oltre ? pill("att", "Confronto rilevante") : pill("grigio", "Confronto ipotetico")}</span>`;
  $("#conf-spiega").textContent = r.soglia.codice === "entro-soglia"
    ? `Sei in forfettario: l'ordinario qui è solo un'ipotesi, utile se hai molte spese. Con ${eur.format(d.costi)} di spese l'ordinario ti lascerebbe ${eur.format(o.netto)}.`
    : r.soglia.codice === "uscita-anno-successivo"
      ? `Il ${N} resta forfettario. La colonna ordinario mostra, a parità di numeri, cosa ti aspetta dal ${N1}.`
      : `Nel ${N} il regime effettivo è l'ordinario. La colonna forfettario è solo un riferimento: non è applicabile.`;
  $("#col-forf").className = "col" + (effF ? " effettivo" : "");
  $("#col-ord").className = "col" + (!effF ? " effettivo" : "");
  $("#col-forf").innerHTML = `<h3>Forfettario ${effF ? pill("ok", `Regime del ${N}`) : pill("grigio", "Non applicabile")}</h3>` + righe(f, effF || r.soglia.codice === "uscita-anno-successivo" ? o : null);
  $("#col-ord").innerHTML = `<h3>Ordinario ${!effF ? pill("att", `Regime del ${N}`) : r.soglia.codice === "uscita-anno-successivo" ? pill("att", `Dal ${N1}`) : pill("grigio", "Ipotesi")}</h3>` + righe(o, f);

  $("#cal-ipotesi").textContent = (d.primoAnno
    ? `Primo anno: nel ${N} paghi solo i contributi fissi, se dovuti. Imposte e contributi sul reddito arrivano nel ${N1}, insieme agli acconti del ${N1}.`
    : `Ipotesi: incassi del ${N - 1} simili a quelli del ${N}, quindi acconti nel ${N} e saldo quasi a zero.`)
    + (r.soglia.codice === "uscita-immediata" ? " Regime ordinario: IVA a parte, con versamenti periodici." : "");
  const cal = r.calendario;
  $("#cal").innerHTML = cal.length
    ? cal.map((v) => `<li class="${v.natura}"><time datetime="${v.data}">${dataIt(v.data)}</time><span class="voce">${v.voce}</span><span class="imp">${eur2.format(v.importo)}</span></li>`).join("")
    : `<li class="vuoto">Con questi incassi non ci sono versamenti da fare.</li>`;

  const note = [...r.note, "Stima: non considera altri redditi, detrazioni, crediti d'imposta o contributi già versati."];
  if (oltre) note.push("Le spese proposte sono valori tipici per il tipo di attività, non dati reali: correggile con i tuoi.");
  $("#note").innerHTML = note.map((n) => `<li>${n}</li>`).join("");
  $("#aggiornato").textContent = `Parametri ${p.anno}: soglie e imposta da ${p.soglie.fonte}; INPS: ${p.inps.fonte}. Coefficienti ${p.coefficientiFonte.stato}. Camera di Commercio: ${p.cciaa.fonte}.`;

  disegnaProposta(r.soglia.regimeAnnoSuccessivo === "forfettario" ? "forfettari" : "semplificata");
}

// Curve da 0 a 130.000 €: fino a 85.000 € forfettario, oltre il regime ordinario che si applicherebbe.
function disegnaLinee(d, p, ricavi) {
  const xMax = 130000, netto = [], prel = [];
  const quote = voci.map((v) => ({ ...v, q: ricavi > 0 ? v.importo / ricavi : 0 }));
  let corr = null;
  for (let x = 0; x <= xMax; x += 2000) {
    const dx = { ...d, ricavi: x };
    let s;
    if (x > p.soglie.uscitaAnnoSuccessivo) {
      const vv = vociToccate ? quote.map((v) => ({ ...v, importo: v.q * x })) : vociTipiche(p, $("#attivita").value, x);
      dx.costi = vv.reduce((a, v) => a + v.importo, 0);
      dx.costiDeducibili = vv.reduce((a, v) => a + v.importo * v.deducibile, 0);
      dx.costiConIva = vv.reduce((a, v) => a + (v.iva ? v.importo : 0), 0);
      s = simula(dx).ordinario;
    } else {
      dx.costi = Math.max(0, Number($("#costi").value) || 0);
      s = simula(dx).forfettario;
    }
    netto.push({ x, y: Math.max(s.netto, 0) }); prel.push({ x, y: s.prelievo });
  }
  const i = Math.round(Math.min(ricavi, xMax) / 2000);
  corr = { x: netto[i].x, netto: netto[i].y, contr: prel[i].y };
  linee($("#linee"), [{ id: "netto", nome: "Ti resta", punti: netto }, { id: "contr", nome: "Tasse e contributi", punti: prel }],
    { soglie: [{ x: 85000, nome: "85.000" }, { x: 100000, nome: "100.000" }], corrente: corr, xMax });
}

// Le cifre principali scorrono verso il nuovo valore invece di saltare.
function anima(el, fine) {
  const inizio = Number(el.dataset.v ?? fine);
  el.dataset.v = fine;
  cancelAnimationFrame(el._raf);
  if (false /* animazioni sempre attive, anche con «riduci animazioni» del sistema */ || inizio === fine) { el.textContent = eur.format(fine); return; }
  const t0 = performance.now(), dur = 380;
  const passo = (t) => {
    const k = Math.min((t - t0) / dur, 1), q = 1 - Math.pow(1 - k, 3);
    el.textContent = eur.format(inizio + (fine - inizio) * q);
    if (k < 1) el._raf = requestAnimationFrame(passo);
  };
  el._raf = requestAnimationFrame(passo);
}

$("#ricavi").addEventListener("input", (ev) => { $("#ricavi-num").value = int.format(Number(ev.target.value)); aggiorna(); });
$("#ricavi-num").addEventListener("input", aggiorna);
$("#ricavi-num").addEventListener("blur", () => { $("#ricavi-num").value = int.format(leggiRicavi()); });
$("#dati").addEventListener("input", (ev) => {
  if (ev.target.id === "attivita") { vociToccate = false; $("#voci").innerHTML = ""; }
  if (ev.target.id === "gestione" && ev.target.value !== "cassa") cassaScelta = null;
  if (ev.target.name === "fase") { for (const b of RADICE.querySelectorAll(".fase-btn")) b.setAttribute("aria-checked", String(b.dataset.fase === ev.target.value)); $("#fase-5").hidden = ev.target.value !== "nuova"; }
  if (ev.target.id === "startup") $("#startup-eroe").checked = ev.target.checked;
  aggiorna();
});
$("#dati").addEventListener("submit", (e) => e.preventDefault());
$("#voci").addEventListener("input", (ev) => {
  const i = ev.target.dataset.voce; if (i === undefined) return;
  voci[i].importo = Math.max(0, Number(ev.target.value) || 0); vociToccate = true; aggiorna();
});
$("#costi-reset").addEventListener("click", () => { vociToccate = false; $("#voci").innerHTML = ""; aggiorna(); });
disegnaChips();
aggiorna();

// Spese nel forfettario: le riconosce la legge in percentuale fissa (coefficiente di redditività),
// non si documentano, non si deducono e non si indicano in dichiarazione. Art. 1, commi 64-65 L. 190/2014.
function spieghiSpese(e, d, ricavi) {
  const box = $("#forf-spese");
  if (e.regime !== "forfettario") {
    box.innerHTML = `<b>Spese nel regime ordinario</b><p>Oltre la soglia le spese contano davvero: si deducono quelle effettive, documentate e inerenti all'attività. Indicale nella sezione «Le tue spese nel regime ordinario».</p>`;
    return;
  }
  const k = d._att.coeff, forf = Math.round(ricavi * (1 - k)), reddito = Math.round(ricavi * k);
  box.innerHTML = `<div class="fs-testa"><b>Le spese sono già comprese: le stabilisce la legge</b><span class="fs-perc">${int.format((1 - k) * 100)}%</span></div>
    <div class="fs-barra" role="img" aria-label="Su ${eur.format(ricavi)} incassati, ${eur.format(forf)} sono spese riconosciute in modo forfettario e ${eur.format(reddito)} sono il reddito su cui si pagano imposta e contributi">
      <i class="fs-forf"><span>Spese forfettarie ${eur.format(forf)}</span></i><i class="fs-red"><span>Reddito tassato ${eur.format(reddito)}</span></i></div>
    <p>Nel regime forfettario il reddito non è «incassi meno spese»: è una percentuale fissa degli incassi, il <b>coefficiente di redditività</b> del tuo codice ATECO (${int.format(k * 100)}% per questa attività). Il restante ${int.format((1 - k) * 100)}% la legge lo considera già speso per l'attività, qualunque sia la spesa vera.</p>
    <ul><li>Le spese reali <b>non si deducono</b>: che tu spenda 500 € o 15.000 €, imposta e contributi restano uguali.</li>
      <li>Non si <b>documentano</b> e non si <b>comunicano</b> in dichiarazione: nel quadro LM del Modello Redditi si indicano gli incassi, il coefficiente e i contributi versati, non i costi.</li>
      <li>Dal reddito si tolgono soltanto i <b>contributi previdenziali obbligatori</b> versati nell'anno.</li>
      <li>Se le tue spese vere superano stabilmente il ${int.format((1 - k) * 100)}% degli incassi, il forfettario può non convenire: valutiamolo insieme.</li></ul>
    <p class="fs-fonte">Art. 1, commi 64 e 65, L. 190/2014 e allegato 4 (coefficienti). Gli incassi si contano quando li ricevi (principio di cassa).</p>`;
  box.querySelector(".fs-forf").style.flexGrow = String(1 - k);
  box.querySelector(".fs-red").style.flexGrow = String(k);
}
