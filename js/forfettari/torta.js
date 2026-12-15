// generato da strumenti/importa_forfettari.mjs dal portale forfettari: non modificare a mano
// Torta grande sotto il cursore: fette animate (interpolazione degli angoli), icona dell'attività al centro,
// legenda a destra con importo e percentuale per ogni voce. Nessuna libreria.
const NS = "http://www.w3.org/2000/svg";
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
const pct = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

// Colori delle voci: verde il netto, rosso i minimi, lilla oltre il minimo, poi tasse e altre voci
export const COLORI_TORTA = {
  netto: "#1fae6a", spese: "#8a9bb3", "inps-min": "#d9484f", "inps-ecc": "#9b7ede", prev: "#9b7ede",
  enas: "#2aa7a0", imposta: "#e0a12e", addiz: "#3f86d6", cciaa: "#c2477a"
};

// Icone (tratto, 24x24) per famiglia di attività
const ICONE = {
  valigetta: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  bilancia: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  salute: '<path d="M12 21s-7-4.5-9-9.5A5 5 0 0 1 12 6a5 5 0 0 1 9 5.5C19 16.5 12 21 12 21z"/><path d="M9 12h2v-2h2v2h2v2h-2v2h-2v-2H9z"/>',
  forbici: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>',
  attrezzi: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 1-5-5L13 2z"/><path d="M3 21l6-6"/>',
  casco: '<path d="M2 18h20M4 18v-3a8 8 0 0 1 16 0v3M10 7V4h4v3"/>',
  borsa: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  tazza: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1a3 3 0 0 1 0 6h-1M8 2v3M12 2v3"/>',
  piatto: '<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3"/><path d="M3 3v6M3 6h2M21 3v8"/>',
  casa: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-5h4v5"/>',
  furgone: '<path d="M2 7h11v9H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  stretta: '<path d="M2 12l4-4 4 2 4-3 4 3 4 2-4 5-3-2-3 2-4-3-2 2z"/>',
  schermo: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M8 9l-2 1.5L8 12M16 9l2 1.5L16 12"/>',
  macchina: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>'
};
const ICONA_ATT = {
  consulente: "valigetta", informatico: "schermo", grafico: "schermo", marketing: "schermo", traduttore: "valigetta", formatore: "valigetta",
  personal: "salute", fotografo: "macchina", avvocato: "bilancia", ingegnere: "casco", geometra: "casco", commercialista: "valigetta",
  ragioniere: "valigetta", odontoiatra: "salute", psicologo: "salute", medico: "salute", fisioterapista: "salute",
  parrucchiere: "forbici", estetista: "forbici", elettricista: "attrezzi", edile: "casco", meccanico: "attrezzi", falegname: "attrezzi",
  pasticcere: "piatto", pulizie: "casa", negozio: "borsa", ecommerce: "borsa", bar: "tazza", ristorante: "piatto", bnb: "casa",
  "ambulante-cibo": "furgone", ambulante: "furgone", agente: "stretta", mediatore: "casa"
};
const svgIcona = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[k] || ICONE.valigetta}</svg>`;

let attuali = {}, raf = 0;
const lenta = () => false /* animazioni sempre attive, anche con «riduci animazioni» del sistema */;

function arco(r, a0, a1) {
  const p = (a) => `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`;
  return `M${p(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`;
}

function disegna(svg, voci) {
  const tot = voci.reduce((a, v) => a + v.v, 0) || 1;
  let a = -Math.PI / 2, d = "";
  for (const x of voci) {
    const ang = (x.v / tot) * Math.PI * 2;
    if (ang > 0.004) d += `<path d="${ang >= Math.PI * 2 - 0.001 ? arco(74, a, a + Math.PI) + " " + arco(74, a + Math.PI, a + Math.PI * 2 - 0.0001) : arco(74, a, a + ang)}" stroke="${COLORI_TORTA[x.k]}" class="t-fetta"/>`;
    a += ang;
  }
  svg.querySelector(".t-fette").innerHTML = d;
}

/**
 * box: contenitore con .t-svg e .t-legenda; righe: [{k, nome, valore}] (netto e spese inclusi); attivita: id dell'esempio scelto.
 */
export function torta(box, righe, attivita) {
  const svg = box.querySelector(".t-svg");
  if (!svg.querySelector(".t-fette")) {
    svg.innerHTML = `<circle cx="100" cy="100" r="74" class="t-fondo"/><g class="t-fette"></g><circle cx="100" cy="100" r="50" class="t-centro"/>`;
  }
  const ic = box.querySelector(".t-icona");
  const chiave = ICONA_ATT[attivita] || "valigetta";
  if (ic.dataset.k !== chiave) { ic.dataset.k = chiave; ic.innerHTML = svgIcona(chiave); }

  const voci = righe.filter((r) => r.valore > 0.5);
  const tot = voci.reduce((a, r) => a + r.valore, 0);
  box.querySelector(".t-legenda").innerHTML = voci.map((r) => `
    <li class="k-${r.k}"><span class="t-pallino"></span><span class="t-nome">${r.nome}</span>
      <b>${eur.format(r.valore)}</b><small>${tot ? pct.format(r.valore / tot * 100) : "0,0"}%</small></li>`).join("");
  box.querySelector(".t-tot").textContent = eur.format(tot);

  // Animazione: dagli importi attuali ai nuovi in 450 ms
  const da = { ...attuali }, a = Object.fromEntries(righe.map((r) => [r.k, Math.max(r.valore, 0)]));
  const ordine = righe.map((r) => r.k);
  cancelAnimationFrame(raf);
  if (lenta() || !Object.keys(da).length) { attuali = a; disegna(svg, ordine.map((k) => ({ k, v: a[k] }))); return; }
  const t0 = performance.now();
  const passo = (t) => {
    const x = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - x, 3);
    attuali = Object.fromEntries(ordine.map((k) => [k, (da[k] || 0) + (a[k] - (da[k] || 0)) * e]));
    disegna(svg, ordine.map((k) => ({ k, v: attuali[k] })));
    if (x < 1) raf = requestAnimationFrame(passo);
  };
  raf = requestAnimationFrame(passo);
}
