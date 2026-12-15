// generato da strumenti/importa_forfettari.mjs dal portale forfettari: non modificare a mano
// Grafici SVG senza librerie: ciambella della ripartizione e linee al variare degli incassi.
// Palette validata con lo script dataviz (ordine circolare: verde, oro, magenta, blu).
export const COLORI = { netto: "#1f8a5b", tasse: "#b8862a", spese: "#c2477a", contr: "#3a6fb0" };
const NS = "http://www.w3.org/2000/svg";
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });

function arco(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
}

/** Ciambella: segmenti [{id, nome, valore}], al centro la quota di "netto". */
export function ciambella(svg, segmenti, centro) {
  const tot = segmenti.reduce((a, s) => a + Math.max(s.valore, 0), 0) || 1;
  const R = 80, gap = 0.035;
  let a = -Math.PI / 2, html = "";
  for (const s of segmenti) {
    const ang = (Math.max(s.valore, 0) / tot) * Math.PI * 2;
    if (ang > gap * 1.5) {
      html += `<path class="fetta" d="${arco(100, 100, R, a + gap / 2, a + ang - gap / 2)}" stroke="${COLORI[s.id]}" data-id="${s.id}"><title>${s.nome}: ${eur.format(s.valore)} (${Math.round(s.valore / tot * 100)}%)</title></path>`;
    }
    a += ang;
  }
  html += `<text x="100" y="94" class="c-num">${centro.num}</text><text x="100" y="118" class="c-lab">${centro.lab}</text>`;
  svg.innerHTML = html;
}

/**
 * Linee: serie = [{id, nome, punti:[{x,y}]}], segni verticali alle soglie, punto corrente evidenziato.
 * Un solo asse y (euro). Restituisce una funzione per il passaggio del mouse.
 */
export function linee(box, serie, { soglie = [], corrente, xMax }) {
  const W = 640, H = 300, m = { l: 58, r: 16, t: 16, b: 34 };
  const yMax = Math.max(1, ...serie.flatMap((s) => s.punti.map((p) => p.y)));
  const passo = yMax > 60000 ? 20000 : yMax > 30000 ? 10000 : 5000;
  const yTop = Math.ceil(yMax / passo) * passo;
  const X = (x) => m.l + (x / xMax) * (W - m.l - m.r);
  const Y = (y) => H - m.b - (Math.max(y, 0) / yTop) * (H - m.t - m.b);
  let g = "";
  for (let v = 0; v <= yTop; v += passo)
    g += `<line class="griglia" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="asse" x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v / 1000}k</text>`;
  for (let v = 0; v <= xMax; v += 20000)
    g += `<text class="asse" x="${X(v)}" y="${H - 10}" text-anchor="middle">${v / 1000}k</text>`;
  for (const s of soglie)
    g += `<line class="soglia" x1="${X(s.x)}" x2="${X(s.x)}" y1="${m.t}" y2="${H - m.b}"/><text class="soglia-lab" x="${X(s.x) + 5}" y="${m.t + 10}">${s.nome}</text>`;
  for (const s of serie) {
    const d = s.punti.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(" ");
    g += `<path class="linea" d="${d}" stroke="${COLORI[s.id]}"/>`;
  }
  // Punto corrente e linea guida
  g += `<line class="guida" id="guida" x1="${X(corrente.x)}" x2="${X(corrente.x)}" y1="${m.t}" y2="${H - m.b}"/>`;
  for (const s of serie) g += `<circle class="punto" data-serie="${s.id}" r="5" fill="${COLORI[s.id]}" cx="${X(corrente.x)}" cy="${Y(corrente[s.id])}"/>`;
  box.querySelector("svg").innerHTML = g;

  const tip = box.querySelector(".tip");
  const svgEl = box.querySelector("svg");
  const mostra = (xv) => {
    const i = Math.round((xv / xMax) * (serie[0].punti.length - 1));
    const pt = serie.map((s) => s.punti[Math.max(0, Math.min(i, s.punti.length - 1))]);
    const xx = pt[0].x;
    svgEl.querySelector("#guida").setAttribute("x1", X(xx)); svgEl.querySelector("#guida").setAttribute("x2", X(xx));
    svgEl.querySelectorAll(".punto").forEach((c, k) => { c.setAttribute("cx", X(xx)); c.setAttribute("cy", Y(pt[k].y)); });
    tip.innerHTML = `<b>Incassi ${eur.format(xx)}</b>` + serie.map((s, k) => `<span><i class="k-${s.id}"></i>${s.nome} <b>${eur.format(pt[k].y)}</b></span>`).join("");
    const rect = svgEl.getBoundingClientRect();
    tip.style.left = Math.min(rect.width - 190, Math.max(0, (X(xx) / W) * rect.width + 12)) + "px";
    tip.hidden = false;
  };
  svgEl.onpointermove = (ev) => {
    const r = svgEl.getBoundingClientRect();
    const xs = ((ev.clientX - r.left) / r.width) * W;
    mostra(Math.max(0, Math.min(xMax, ((xs - m.l) / (W - m.l - m.r)) * xMax)));
  };
  svgEl.onpointerleave = () => { tip.hidden = true; mostra(corrente.x); tip.hidden = true; };
}
