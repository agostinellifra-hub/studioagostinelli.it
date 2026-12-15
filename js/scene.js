// Scene animate in stile "carosello": piccoli palchi di vetro dove le cose succedono davvero.
// Un cursore preme il bottone e diventa una spunta, le barre salgono a molla, le notifiche arrivano,
// gli anelli si chiudono. Ogni scena parte quando entra nello schermo, ricomincia da sola finché
// resta visibile e riparte al clic. Con "riduci movimento" ogni scena si gioca una volta sola.
// Tutto è decorativo (aria-hidden): il contenuto vero è nel testo accanto.
(() => {
  const calmo = false /* animazioni sempre attive, anche con «riduci animazioni» del sistema */;
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attr = {}) => { const e = document.createElementNS(NS, tag); for (const k in attr) e.setAttribute(k, attr[k]); return e; };
  const varia = (e, k, v) => e.style.setProperty(k, String(v));
  const spunta = () => { const s = svg('svg', { viewBox: '0 0 24 24', class: 'sc-spunta' }); s.append(svg('path', { d: 'M5 12.5l4.2 4.2L19 7', pathLength: '1' })); return s; };
  const cursore = () => { const s = svg('svg', { viewBox: '0 0 24 24', class: 'sc-cursore' }); s.append(svg('path', { d: 'M5 3l13 8.5-6 1.2 3.6 7-2.6 1.3-3.5-7.1L5 18.6z' })); return s; };
  const conta = (nodo, a, dur, fmt) => { // numero che sale da 0 al valore, in sincronia con la scena
    const t0 = performance.now();
    const passo = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); nodo.textContent = fmt(a * e); if (p < 1 && nodo.isConnected) nodo._raf = requestAnimationFrame(passo); };
    cancelAnimationFrame(nodo._raf); nodo._raf = requestAnimationFrame(passo);
  };
  const euro = (n, dec = 0) => n.toLocaleString('it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' }) + ' €';

  // ---------- le scene: ognuna costruisce il suo palco e dice quanto dura un giro ----------
  const SCENE = {
    // Quota del socio: il cursore preme "Paga ora", il bottone gira e diventa "Pagata", esce la ricevuta
    carta(p, d) {
      const c = el('div', 'sc-carta');
      const testa = el('div', 'sc-carta-testa'); testa.append(el('span', 'sc-logo', d.sigla || 'SV'), el('span', null, d.titolo || 'Quota stagione 2026/27'));
      const cifra = el('b', 'sc-carta-cifra', d.importo || '30,00 €');
      const bot = el('span', 'sc-bottone'); bot.append(el('span', 'sc-bot-a', 'Paga ora'), el('span', 'sc-giro'), el('span', 'sc-bot-b')); bot.lastChild.append(spunta(), document.createTextNode(' Pagata'));
      c.append(testa, el('span', 'sc-carta-chi', d.chi || 'Socio n. 128 · rata unica'), cifra, bot, cursore());
      const ric = el('div', 'sc-ricevuta'); ric.append(el('b', null, 'Ricevuta n. 128'), el('span', null, 'inviata al socio · in prima nota'));
      p.append(ric, c);
      return 5200;
    },
    // Settimana del calendario: gli impegni cadono nei giorni giusti, l'ultimo con il timbro "Prenotato"
    calendario(p, d) {
      const g = el('div', 'sc-settimana');
      ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].forEach((x) => g.append(el('span', 'sc-giorno', x)));
      const voci = (d.voci || 'Under 14 · 17:30|Minivolley · 18:00|Under 16 · 19:00|Gara · 20:30').split('|').map((v) => v.replace(' · ', '\n'));
      const dove = [[1, 1], [3, 2], [5, 1], [6, 3]];
      voci.forEach((v, i) => { const c = el('span', 'sc-impegno', v); varia(c, '--col', dove[i % 4][0]); varia(c, '--rig', dove[i % 4][1] + 1); varia(c, '--i', i); g.append(c); });
      const t = el('span', 'sc-timbro'); t.append(spunta(), document.createTextNode(' Prenotato'));
      p.append(g, t);
      return 5000;
    },
    // Telefono con lo schermo bloccato: arrivano tre notifiche, il pallino conta
    avvisi(p, d) {
      const tel = el('div', 'sc-tel');
      tel.append(el('span', 'sc-ora', '9:41'), el('span', 'sc-data', 'lunedì 7 dicembre'));
      const voci = (d.voci || 'Nuovo F24 da pagare|Fattura registrata|Scadenza fra 7 giorni').split('|');
      voci.forEach((v, i) => { const n = el('div', 'sc-notifica'); varia(n, '--i', i); n.append(el('span', 'sc-app', d.app || 'ASA'), el('b', null, v), el('span', 'sc-adesso', 'adesso')); tel.append(n); });
      const b = el('span', 'sc-pallino'); b.append(...voci.map((_, i) => { const x = el('span', null, String(i + 1)); varia(x, '--i', i); return x; }));
      p.append(tel, b);
      return 5400;
    },
    // Barre a molla, poi la tendenza le attraversa e il valore salta fuori
    barre(p, d) {
      const alti = (d.alti || '34,48,42,58,52,70,66,84').split(',').map(Number);
      const g = el('div', 'sc-grafico');
      alti.forEach((h, i) => { const b = el('span', 'sc-barra'); varia(b, '--h', h); varia(b, '--i', i); g.append(b); });
      const s = svg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'sc-linea' });
      const pts = alti.map((h, i) => `${(i + .5) * (100 / alti.length)},${100 - h}`).join(' L');
      s.append(svg('path', { d: 'M' + pts, pathLength: '1' }));
      g.append(s);
      const pt = el('span', 'sc-punto'); varia(pt, '--x', (alti.length - .5) * (100 / alti.length)); varia(pt, '--y', 100 - alti.at(-1)); g.append(pt);
      const t = el('div', 'sc-testa'); t.append(el('span', null, d.titolo || 'Fatturato'), el('b', 'sc-valore', d.valore || '+18%'));
      p.append(t, g);
      return 4800;
    },
    // Un pagamento con un clic: importo, cursore, bottone che gira e diventa spunta
    clic(p, d) {
      const c = el('div', 'sc-carta sc-f24');
      const testa = el('div', 'sc-carta-testa'); testa.append(el('span', 'sc-logo', 'F24'), el('span', null, d.titolo || 'F24 IVA novembre'));
      const bot = el('span', 'sc-bottone'); bot.append(el('span', 'sc-bot-a', d.azione || 'Paga con un clic'), el('span', 'sc-giro'), el('span', 'sc-bot-b')); bot.lastChild.append(spunta(), document.createTextNode(' ' + (d.esito || 'Pagato')));
      c.append(testa, el('span', 'sc-carta-chi', d.chi || 'scade il 16 dicembre'), el('b', 'sc-carta-cifra', d.importo || '2.140,00 €'), bot, cursore());
      const ric = el('div', 'sc-ricevuta'); ric.append(el('b', null, 'Quietanza salvata'), el('span', null, d.dopo || 'nella tua area · OK ricevuto'));
      p.append(ric, c);
      return 5200;
    },
    // Tre anelli che si chiudono uno dopo l'altro: alla fine "Tutto in regola"
    anello(p, d) {
      const voci = (d.voci || 'F24|IVA|Dichiarazioni').split('|');
      const s = svg('svg', { viewBox: '0 0 120 120', class: 'sc-anelli' });
      voci.forEach((_, i) => { const r = 52 - i * 13; s.append(svg('circle', { cx: 60, cy: 60, r, class: 'sc-anello-fondo' })); const c = svg('circle', { cx: 60, cy: 60, r, class: 'sc-anello', pathLength: '1' }); varia(c, '--i', i); s.append(c); });
      const centro = el('div', 'sc-centro'); centro.append(spunta(), el('b', null, d.esito || 'Tutto in regola'));
      const leg = el('ul', 'sc-legenda'); voci.forEach((v, i) => { const li = el('li', null, v); varia(li, '--i', i); leg.append(li); });
      const w = el('div', 'sc-anello-box'); w.append(s, centro);
      p.append(w, leg);
      return 5000;
    },
    // Un numero grande che sale fino al valore, con l'etichetta che arriva a molla
    contatore(p, d) {
      const n = el('b', 'sc-numero', '0'); const v = Number(d.valore || 7520), dec = Number(d.decimali || 0);
      const t = el('span', 'sc-etichetta', d.titolo || 'Da mettere da parte');
      const chip = el('span', 'sc-chip', d.nota || 'aggiornato oggi');
      p.append(t, n, chip);
      p._avvio = () => conta(n, v, 1800, (x) => d.prefisso ? d.prefisso + euro(x, dec).replace(' €', '') : euro(x, dec));
      return 4600;
    },
    // Documenti che cadono nel vassoio e diventano registrazioni
    imbuto(p, d) {
      const v = el('div', 'sc-vassoio');
      for (let i = 0; i < 5; i++) { const f = el('span', 'sc-foglio'); varia(f, '--i', i); varia(f, '--x', [-34, 18, -8, 30, -22][i]); f.append(el('i'), el('i'), el('i')); v.append(f); }
      const fondo = el('div', 'sc-fondo'); const n = el('b', null, '0'); fondo.append(n, el('span', null, d.titolo || 'fatture registrate'));
      p.append(v, fondo);
      const tot = Number(d.valore || 48);
      p._avvio = () => conta(n, tot, 2600, (x) => String(Math.round(x)));
      return 5000;
    },
    // Un solo accesso: si scrive l'email e si entra nel portale giusto (a ogni giro un portale diverso)
    accesso(p) {
      const PORT = [['mario.rossi@email.it', 'Forfettari', '#12a866', '#1f3a5f'], ['ditta.bianchi@email.it', 'Ditte', '#ef4c8f', '#2a211d'], ['amministrazione@srl.it', 'Aziende', '#ffd23f', '#17553f'], ['presidente@asd.it', 'ASA · Associazioni', '#ffd23f', '#2f55e4']];
      const card = el('div', 'sc-login');
      const em = el('span', 'sc-campo sc-email'); const pw = el('span', 'sc-campo sc-pw', '••••••••');
      const bot = el('span', 'sc-bottone'); bot.append(el('span', 'sc-bot-a', 'Entra'), el('span', 'sc-giro'), el('span', 'sc-bot-b')); bot.lastChild.append(spunta());
      card.append(el('b', 'sc-login-t', 'Area clienti'), em, pw, bot);
      const dest = el('div', 'sc-portale'); const nome = el('b'); dest.append(el('span', null, 'Benvenuto nel portale'), nome);
      p.append(card, dest);
      let k = -1;
      p._avvio = () => {
        k = (k + 1) % PORT.length; const [mail, n, a, f] = PORT[k];
        nome.textContent = n; varia(dest, '--pa', a); varia(dest, '--pf', f);
        em.textContent = ''; let i = 0; clearInterval(em._t);
        em._t = setInterval(() => { em.textContent = mail.slice(0, ++i); if (i >= mail.length) clearInterval(em._t); }, 55);
      };
      return 5200;
    }
  };

  const scene = [...document.querySelectorAll('.scena[data-scena]')].filter((s) => SCENE[s.dataset.scena]);
  scene.forEach((s) => {
    const palco = el('div', 'sc-palco sc-tipo-' + s.dataset.scena);
    s._durata = SCENE[s.dataset.scena](palco, s.dataset);
    s.append(palco); s._palco = palco;
    s.setAttribute('aria-hidden', 'true');
  });

  const gioca = (s) => {
    clearTimeout(s._t); const p = s._palco;
    p.classList.add('riavvia'); void p.offsetWidth; p.classList.remove('riavvia', 'esce'); p.classList.add('va'); p._avvio?.();
    if (calmo) return; // una volta sola, poi resta ferma sul finale
    s._t = setTimeout(() => {
      p.classList.add('esce');
      s._t = setTimeout(() => { if (s._vista) gioca(s); else s._ferma = true; }, 520);
    }, s._durata);
  };
  if (!('IntersectionObserver' in window)) { scene.forEach((s) => s._palco.classList.add('va', 'fine')); return; }
  const io = new IntersectionObserver((voci) => voci.forEach((v) => {
    const s = v.target; s._vista = v.isIntersecting;
    if (s._vista && (!s._partita || s._ferma)) { s._partita = true; s._ferma = false; gioca(s); }
  }), { threshold: 0.4 });
  scene.forEach((s) => { io.observe(s); s.addEventListener('click', () => gioca(s)); s.title = 'Clicca per rivederla'; });
})();

// Associazioni che usano ASA: una alla volta, con frecce da tastiera
document.querySelectorAll('.asa-club').forEach((lista) => {
  const tab = [...lista.querySelectorAll('[role="tab"]')];
  const scegli = (t, fuoco) => {
    tab.forEach((x) => {
      const on = x === t, p = document.getElementById(x.getAttribute('aria-controls'));
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; p.hidden = !on;
      if (on) { p.classList.remove('entra'); void p.offsetWidth; p.classList.add('entra'); }
    });
    if (fuoco) t.focus();
  };
  tab.forEach((t, i) => {
    t.addEventListener('click', () => scegli(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); scegli(tab[(i + d + tab.length) % tab.length], true);
    });
  });
  tab.forEach((x) => { x.tabIndex = x.getAttribute('aria-selected') === 'true' ? 0 : -1; });
});
