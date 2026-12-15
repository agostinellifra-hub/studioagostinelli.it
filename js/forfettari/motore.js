// generato da strumenti/importa_forfettari.mjs dal portale forfettari: non modificare a mano
// Motore fiscale deterministico. Nessuna dipendenza dall'interfaccia, nessuna IA.
// Ogni funzione riceve dati e parametri e restituisce numeri e note: testabile da Node e usabile nel browser.
import { PARAMETRI } from "./parametri.js";

const c2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const pos = (n) => (n > 0 ? n : 0);

export function parametri(anno) {
  const p = PARAMETRI[anno];
  if (!p) throw new Error(`Parametri non disponibili per il ${anno}`);
  return p;
}

/** Stato rispetto alle soglie. Un valore pari alla soglia NON la supera. */
export function statoSoglia(ricavi, p) {
  const { uscitaAnnoSuccessivo: s85, uscitaImmediata: s100 } = p.soglie;
  if (ricavi > s100) return { codice: "uscita-immediata", regimeAnno: "ordinario", regimeAnnoSuccessivo: "ordinario" };
  if (ricavi > s85) return { codice: "uscita-anno-successivo", regimeAnno: "forfettario", regimeAnnoSuccessivo: "ordinario" };
  return { codice: "entro-soglia", regimeAnno: "forfettario", regimeAnnoSuccessivo: "forfettario" };
}

/** Contributi previdenziali dell'anno su un reddito imponibile previdenziale. */
export function contributi(reddito, gestione, p, { riduzione = false, aliquotaCassa = 0, cassa = null } = {}) {
  const i = p.inps;
  const base = Math.min(pos(reddito), i.massimale);
  if (gestione === "nessuna") return { fissi: 0, eccedenza: 0, totale: 0 };
  if (gestione === "gestione-separata") {
    const tot = c2(base * i.gestioneSeparata.aliquota);
    return { fissi: 0, eccedenza: tot, totale: tot };
  }
  if (gestione === "cassa") {
    const k = cassa && p.casse?.[cassa];
    if (!k) { const tot = c2(pos(reddito) * aliquotaCassa); return { fissi: 0, eccedenza: tot, totale: tot }; }
    // Soggettivo: il minimo si paga comunque; oltre il reddito che lo copre si paga l'aliquota minima della cassa
    const fissi = c2(k.minimo + (k.fisso || 0) + k.maternita);
    const eccedenza = c2(pos(pos(reddito) * k.aliquota - k.minimo));
    return { fissi, eccedenza, totale: c2(fissi + eccedenza), cassa, nome: k.nome, sogliaReddito: k.minimo ? k.minimo / k.aliquota : 0 };
  }
  const g = i[gestione];
  if (!g) throw new Error(`Gestione sconosciuta: ${gestione}`);
  const k = riduzione ? 1 - i.riduzioneForfettari : 1;
  const fissi = c2(i.minimale * g.aliquota * k + g.maternita);
  const ecc = pos(base - i.minimale) * g.aliquota + pos(base - i.fasciaAggiuntiva) * 0.01;
  const eccedenza = c2(ecc * k);
  return { fissi, eccedenza, totale: c2(fissi + eccedenza), sogliaReddito: i.minimale };
}

export function irpef(imponibile, p) {
  let resto = pos(imponibile), prec = 0, tot = 0;
  for (const s of p.irpef.scaglioni) {
    const quota = Math.min(resto, s.fino - prec);
    if (quota <= 0) break;
    tot += quota * s.aliquota; resto -= quota; prec = s.fino;
  }
  return c2(tot);
}

const enasarco = (d, p) => (d.enasarco ? c2(d.ricavi * p.enasarco.aliquotaAgente) : 0);

/** Scenario forfettario. Le spese escono dal conto ma non si deducono. */
export function forfettario(d, p) {
  const coeff = d.coefficiente;
  const redditoLordo = c2(d.ricavi * coeff);
  const contr = contributi(redditoLordo, d.gestione, p, { riduzione: d.riduzione35, aliquotaCassa: d.aliquotaCassa, cassa: d.cassa });
  const enas = enasarco(d, p);
  // I contributi sono deducibili per cassa: la stima assume che quelli dell'anno siano versati nell'anno.
  const imponibile = c2(pos(redditoLordo - contr.totale - enas));
  const aliquota = d.startup ? p.sostitutiva.startup : p.sostitutiva.ordinaria;
  const imposta = c2(imponibile * aliquota);
  const prelievo = c2(imposta + contr.totale + enas + d.cciaa);
  return {
    regime: "forfettario", ricavi: d.ricavi, costi: d.costi, coefficiente: coeff,
    redditoLordo, contributi: contr, enasarco: enas, cciaa: d.cciaa, imponibile, aliquota, imposta, addizionali: 0,
    prelievo, netto: c2(d.ricavi - d.costi - prelievo)
  };
}

/** Scenario ordinario/semplificato: costi deducibili per la loro quota, IRPEF a scaglioni, addizionali, IVA a parte. */
export function ordinario(d, p) {
  const enas = enasarco(d, p);
  const redditoLordo = c2(pos(d.ricavi - d.costiDeducibili - enas - d.cciaa));
  const contr = contributi(redditoLordo, d.gestione, p, { riduzione: false, aliquotaCassa: d.aliquotaCassa, cassa: d.cassa });
  const imponibile = c2(pos(redditoLordo - contr.totale));
  const imposta = irpef(imponibile, p);
  const addizionali = c2(imponibile * (p.irpef.addizionaleRegionale + p.irpef.addizionaleComunale));
  const prelievo = c2(imposta + addizionali + contr.totale + enas + d.cciaa);
  // IVA: non è un costo. Si incassa dai clienti e si versa al netto di quella pagata sugli acquisti.
  const ivaDebito = c2(d.ricavi * p.iva.aliquotaOrdinaria);
  const ivaCredito = c2(d.costiConIva * p.iva.aliquotaOrdinaria);
  return {
    regime: "ordinario", ricavi: d.ricavi, costi: d.costi, costiDeducibili: d.costiDeducibili,
    redditoLordo, contributi: contr, enasarco: enas, cciaa: d.cciaa,
    imponibile, imposta, addizionali, prelievo, netto: c2(d.ricavi - d.costi - prelievo),
    iva: { debito: ivaDebito, credito: ivaCredito, daVersare: c2(pos(ivaDebito - ivaCredito)) },
    nota: "Senza detrazioni, oneri deducibili e altri redditi. Incassi e costi intesi senza IVA."
  };
}

function acconti(importo, p) {
  const a = p.acconti;
  if (importo <= a.sogliaMinima) return { prima: 0, seconda: 0 };
  if (importo <= a.sogliaUnica) return { prima: 0, seconda: c2(importo) };
  const prima = c2(importo * a.primaRata);
  return { prima, seconda: c2(importo - prima) };
}

const DATE_RATE = ["06-30", "07-16", "08-20", "09-16", "10-16", "11-16"];

/** Divide l'F24 di giugno in rate mensili con interessi. */
export function rateizza(importo, n, anno, p) {
  const k = Math.max(1, Math.min(n, p.rateizzazione.maxRate));
  const quota = c2(importo / k), out = [];
  for (let i = 0; i < k; i++) {
    const capitale = i === k - 1 ? c2(importo - quota * (k - 1)) : quota;
    const interessi = c2(capitale * p.rateizzazione.interesseMensile * i);
    out.push({ data: `${anno}-${DATE_RATE[i]}`, rata: i + 1, di: k, capitale, interessi, importo: c2(capitale + interessi) });
  }
  return out;
}

/** Calendario dei versamenti riferiti al reddito dell'anno simulato. */
export function calendario(s, d, anno, p) {
  const N = anno, N1 = anno + 1;
  let out = [];
  const add = (data, voce, importo, natura) => { if (importo > 0.004) out.push({ data, voce, importo: c2(importo), natura }); };
  const fissi = s.contributi.fissi;
  if (fissi > 0) {
    const q = c2(fissi / 4);
    add(`${N}-05-16`, "INPS contributi fissi, 1ª rata", q, "contributi");
    add(`${N}-08-20`, "INPS contributi fissi, 2ª rata", q, "contributi");
    add(`${N}-11-16`, "INPS contributi fissi, 3ª rata", q, "contributi");
    add(`${N1}-02-16`, "INPS contributi fissi, 4ª rata", c2(fissi - 3 * q), "contributi");
  }
  if (s.enasarco > 0) {
    const q = c2(s.enasarco / 4);
    add(`${N}-05-20`, "Enasarco trattenuto dal preponente, 1° trimestre", q, "trattenuta");
    add(`${N}-08-20`, "Enasarco trattenuto dal preponente, 2° trimestre", q, "trattenuta");
    add(`${N}-11-20`, "Enasarco trattenuto dal preponente, 3° trimestre", q, "trattenuta");
    add(`${N1}-02-20`, "Enasarco trattenuto dal preponente, 4° trimestre", c2(s.enasarco - 3 * q), "trattenuta");
  }
  const tasse = c2(s.imposta + s.addizionali);
  const voceTasse = s.regime === "forfettario" ? "Imposta sostitutiva" : "IRPEF e addizionali";
  const ecc = s.contributi.eccedenza;
  const gs = d.gestione === "gestione-separata" || d.gestione === "cassa";
  const voceEcc = gs ? "Contributi previdenziali" : "INPS contributi sul reddito eccedente";
  const at = acconti(tasse, p);
  let giugno;
  if (d.primoAnno) {
    // Nessun acconto nell'anno: tutto a saldo l'anno dopo, più gli acconti dell'anno successivo.
    giugno = `${N1}-06-30`;
    add(giugno, `${voceTasse}: saldo ${N}`, tasse, "imposte");
    add(giugno, `${voceTasse}: 1° acconto ${N1}`, at.prima, "imposte");
    add(`${N1}-11-30`, `${voceTasse}: 2° acconto ${N1}`, at.seconda, "imposte");
    const kE = gs ? 0.8 : 1;
    add(giugno, `${voceEcc}: saldo ${N}`, ecc, "contributi");
    add(giugno, `${voceEcc}: 1° acconto ${N1}`, c2(ecc * kE / 2), "contributi");
    add(`${N1}-11-30`, `${voceEcc}: 2° acconto ${N1}`, c2(ecc * kE / 2), "contributi");
  } else {
    // A regime: anno precedente uguale, quindi acconti nell'anno e saldo vicino a zero.
    giugno = `${N}-06-30`;
    add(giugno, `${voceTasse}: 1° acconto ${N}`, at.prima, "imposte");
    add(`${N}-11-30`, `${voceTasse}: 2° acconto ${N}`, at.seconda, "imposte");
    add(`${N1}-06-30`, `${voceTasse}: saldo ${N}`, c2(tasse - at.prima - at.seconda), "imposte");
    const kE = gs ? 0.4 : 0.5;
    add(giugno, `${voceEcc}: 1° acconto ${N}`, c2(ecc * kE), "contributi");
    add(`${N}-11-30`, `${voceEcc}: 2° acconto ${N}`, c2(ecc * kE), "contributi");
    add(`${N1}-06-30`, `${voceEcc}: saldo ${N}`, c2(ecc - 2 * c2(ecc * kE)), "contributi");
  }
  add(`${N}-06-30`, "Diritto annuale Camera di Commercio", s.cciaa, "cciaa");

  // Rateizzazione dell'F24 di giugno (saldo, 1° acconto e diritto camerale della stessa data).
  if (d.rate > 1) {
    const daRateizzare = out.filter((v) => v.data === giugno && v.natura !== "trattenuta");
    const tot = c2(daRateizzare.reduce((a, v) => a + v.importo, 0));
    if (tot > 0) {
      out = out.filter((v) => !daRateizzare.includes(v));
      const anno = Number(giugno.slice(0, 4));
      for (const r of rateizza(tot, d.rate, anno, p))
        out.push({ data: r.data, voce: `F24 di giugno, rata ${r.rata} di ${r.di}` + (r.interessi ? ` (interessi ${r.interessi.toFixed(2).replace(".", ",")} €)` : ""), importo: r.importo, natura: "rata", interessi: r.interessi });
    }
  }
  return out.sort((a, b) => a.data.localeCompare(b.data));
}

/**
 * Punto d'ingresso unico.
 * d = { anno, ricavi, costi, costiDeducibili, costiConIva, coefficiente, startup, gestione,
 *       riduzione35, aliquotaCassa, enasarco, cciaa, primoAnno, rate }
 */
export function simula(input) {
  const p = parametri(input.anno);
  const d = { costi: 0, startup: false, riduzione35: false, aliquotaCassa: 0, primoAnno: false, enasarco: false, cciaa: 0, rate: 1, ...input };
  if (!(d.ricavi >= 0)) throw new Error("Ricavi non validi");
  if (!(d.coefficiente > 0 && d.coefficiente <= 1)) throw new Error("Coefficiente non valido");
  if (d.costiDeducibili === undefined) d.costiDeducibili = d.costi;
  if (d.costiConIva === undefined) d.costiConIva = 0;
  const soglia = statoSoglia(d.ricavi, p);
  const forf = forfettario(d, p);
  const ord = ordinario(d, p);
  const effettivo = soglia.regimeAnno === "forfettario" ? forf : ord;
  const note = [];
  if (soglia.codice === "uscita-anno-successivo")
    note.push(`Ricavi oltre ${p.soglie.uscitaAnnoSuccessivo.toLocaleString("it-IT")} €: il ${d.anno} resta forfettario, dal ${d.anno + 1} si passa al regime ordinario.`);
  if (soglia.codice === "uscita-immediata")
    note.push(`Ricavi oltre ${p.soglie.uscitaImmediata.toLocaleString("it-IT")} €: il regime forfettario cessa già nel ${d.anno}. L'IVA è dovuta dall'operazione che fa superare la soglia; il reddito dell'anno si determina con le regole ordinarie (circ. AdE 32/E 2023). Il confronto mostrato è una stima.`);
  if (d.riduzione35 && !["artigiani", "commercianti"].includes(d.gestione))
    note.push("La riduzione del 35% spetta solo ad artigiani e commercianti: ignorata.");
  if (d.enasarco) note.push("Enasarco: quota dell'agente (8,5%) senza minimali e massimali; il preponente la trattiene dalle provvigioni.");
  if (d.rate > 1) note.push("Rateizzazione: interessi del 4% annuo calcolati in modo semplificato (0,33% al mese).");
  if (p.inps.stato !== "verificato") note.push("Contributi INPS calcolati con i valori 2025: saranno aggiornati con le circolari 2026.");
  return {
    anno: d.anno, soglia, effettivo, forfettario: forf, ordinario: ord,
    accantonamento: effettivo.prelievo,
    accantonamentoPercento: d.ricavi > 0 ? c2((effettivo.prelievo / d.ricavi) * 100) : 0,
    calendario: calendario(effettivo, d, d.anno, p),
    note, stima: true
  };
}
